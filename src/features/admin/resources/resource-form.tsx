"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Sheet } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/state";
import { toast } from "@/components/ui/toast";
import { ClientApiError, apiFetch } from "@/lib/api-client";
import { slugify } from "@/lib/slug";
import { CONTENT_SCHEMAS } from "@/lib/validation/content";
import { FieldInput } from "./fields";
import type { AdminResourceConfig, FieldDef } from "./types";

type Values = Record<string, unknown>;

/** Bo'sh qatorlar va to'ldirilmagan misollarni olib tashlaydi. */
function clean(fields: FieldDef[], values: Values) {
  const out = { ...values };
  for (const f of fields) {
    const v = out[f.name];
    if (f.type === "lines") out[f.name] = ((v as string[]) ?? []).map((x) => x.trim()).filter(Boolean);
    if (f.type === "examples") out[f.name] = ((v as { ru: string }[]) ?? []).filter((x) => x.ru?.trim());
    if (f.type === "links") out[f.name] = ((v as { title: string; url: string }[]) ?? []).filter((x) => x.title?.trim() || x.url?.trim());
  }
  return out;
}

function FormBody({
  config,
  initial,
  editingId,
  onDone,
}: {
  config: AdminResourceConfig;
  initial: Values;
  editingId: string | null;
  onDone: () => void;
}) {
  const queryClient = useQueryClient();
  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [slugTouched, setSlugTouched] = useState(Boolean(editingId));
  const fields = config.sections.flatMap((s) => s.fields);

  const save = useMutation({
    mutationFn: (data: Values) =>
      apiFetch(editingId ? `/api/content/${config.key}/${editingId}` : `/api/content/${config.key}`, {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      toast.success(editingId ? "O'zgarishlar saqlandi" : "Qo'shildi");
      queryClient.invalidateQueries({ queryKey: ["admin-list", config.key] });
      queryClient.invalidateQueries({ queryKey: ["ref-options", config.key] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      onDone();
    },
    onError: (error) => {
      if (error instanceof ClientApiError && error.details && typeof error.details === "object") {
        setErrors(Object.fromEntries(Object.entries(error.details as Record<string, string[]>).map(([k, v]) => [k, v[0]])));
      }
    },
  });

  const setValue = (name: string, value: unknown) => {
    setValues((prev) => {
      const next = { ...prev, [name]: value };
      if (config.slugFrom === name && !slugTouched) next.slug = slugify(String(value ?? ""));
      return next;
    });
    if (name === "slug") setSlugTouched(true);
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = clean(fields, values);
    const parsed = CONTENT_SCHEMAS[config.key].safeParse(data);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0]);
        errs[key] ??= issue.message;
      }
      setErrors(errs);
      return;
    }
    save.mutate(data);
  };

  return (
    <form id="resource-form" onSubmit={submit} className="flex flex-col gap-8" noValidate>
      {config.sections.map((section, si) => (
        <fieldset key={si} className="flex flex-col gap-4">
          {section.title && <legend className="mb-1 text-sm font-semibold text-heading">{section.title}</legend>}
          <div className="grid gap-4 sm:grid-cols-2">
            {section.fields.map((field) => {
              const wide = ["textarea", "lines", "examples", "links", "tables", "refs"].includes(field.type);
              return (
                <div key={field.name} className={wide ? "flex flex-col gap-1.5 sm:col-span-2" : "flex flex-col gap-1.5"}>
                  <Label htmlFor={`field-${field.name}`}>{field.label}</Label>
                  <FieldInput field={field} value={values[field.name]} onChange={(v) => setValue(field.name, v)} invalid={!!errors[field.name]} />
                  {errors[field.name] ? (
                    <p className="text-xs text-danger">{errors[field.name]}</p>
                  ) : (
                    field.hint && <p className="text-xs text-muted">{field.hint}</p>
                  )}
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}
      {save.isError && (
        <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          {save.error.message}
        </p>
      )}
      <div className="sticky bottom-0 -mx-6 -mb-5 flex justify-end gap-2 border-t border-border bg-surface px-6 py-4">
        <Button type="button" variant="secondary" onClick={onDone}>
          Bekor qilish
        </Button>
        <Button type="submit" disabled={save.isPending}>
          {save.isPending && <Loader2 className="animate-spin" />}
          Saqlash
        </Button>
      </div>
    </form>
  );
}

export function ResourceFormSheet({
  config,
  open,
  editingId,
  onClose,
}: {
  config: AdminResourceConfig;
  open: boolean;
  editingId: string | null;
  onClose: () => void;
}) {
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["admin-item", config.key, editingId],
    queryFn: () => apiFetch<Values>(`/api/content/${config.key}/${editingId}?raw=1`),
    enabled: open && !!editingId,
    staleTime: 0,
  });

  const title = editingId ? `Tahrirlash: ${config.singular}` : `Yangi ${config.singular}`;
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      {editingId && isPending ? (
        <div className="flex flex-col gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : editingId && isError ? (
        <ErrorState message={error.message} onRetry={() => refetch()} />
      ) : (
        <FormBody
          key={editingId ?? "new"}
          config={config}
          editingId={editingId}
          initial={editingId ? (data as Values) : { ...config.defaults }}
          onDone={onClose}
        />
      )}
    </Sheet>
  );
}
