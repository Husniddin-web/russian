"use client";

import { useQuery } from "@tanstack/react-query";
import { Plus, Search, Trash2, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, buildQuery } from "@/lib/api-client";
import type { Paginated } from "@/types/api";
import type { FieldDef, RefSource } from "./types";

type Item = Record<string, unknown> & { id: string };

function useRefOptions(source: RefSource, q = "", ids?: string[]) {
  return useQuery({
    queryKey: ["ref-options", source.resource, source.filter, q, ids?.join(",")],
    queryFn: () =>
      apiFetch<Paginated<Item>>(
        `/api/content/${source.resource}${buildQuery({ pageSize: ids ? ids.length || 1 : 50, q, ids: ids?.join(","), ...source.filter })}`,
      ),
    enabled: ids ? ids.length > 0 : true,
    staleTime: 60_000,
  });
}

function RefSelect({ source, value, onChange, id }: { source: RefSource; value: string | null; onChange: (v: string | null) => void; id: string }) {
  const { data, isPending } = useRefOptions(source);
  return (
    <Select id={id} value={value ?? ""} onChange={(e) => onChange(e.target.value || null)} disabled={isPending}>
      <option value="">{isPending ? "Yuklanmoqda..." : "— Tanlanmagan —"}</option>
      {data?.items.map((item) => (
        <option key={item.id} value={item.id}>
          {String(item[source.labelField] ?? item.id)}
        </option>
      ))}
    </Select>
  );
}

function RefMulti({ source, value, onChange }: { source: RefSource; value: string[]; onChange: (v: string[]) => void }) {
  const [q, setQ] = useState("");
  const results = useRefOptions(source, q);
  const selected = useRefOptions(source, "", value);
  const labelOf = (id: string) => {
    const item = selected.data?.items.find((x) => x.id === id) ?? results.data?.items.find((x) => x.id === id);
    return item ? String(item[source.labelField]) : "...";
  };
  return (
    <div className="flex flex-col gap-2">
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {value.map((id) => (
            <span key={id} className="inline-flex items-center gap-1 rounded-md bg-primary-soft py-1 pl-2 pr-1 text-xs text-primary">
              {labelOf(id)}
              <button type="button" onClick={() => onChange(value.filter((v) => v !== id))} aria-label="Olib tashlash" className="rounded p-0.5 hover:bg-primary/10">
                <X className="size-3" />
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="rounded-lg border border-border">
        <div className="relative border-b border-border">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Qidirish..."
            className="h-9 w-full rounded-t-lg bg-transparent pl-9 pr-3 text-sm outline-none"
          />
        </div>
        <ul className="max-h-40 overflow-y-auto py-1">
          {results.data?.items.length === 0 && <li className="px-3 py-2 text-sm text-muted">Hech narsa topilmadi</li>}
          {results.data?.items.map((item) => {
            const checked = value.includes(item.id);
            return (
              <li key={item.id}>
                <label className="flex cursor-pointer items-center gap-2 px-3 py-1.5 text-sm hover:bg-subtle">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onChange(checked ? value.filter((v) => v !== item.id) : [...value, item.id])}
                    className="size-4 accent-primary"
                  />
                  {String(item[source.labelField])}
                </label>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

type Example = { ru: string; uz: string };
type Link = { title: string; url: string };
type Table = { title: string; headers: string[]; rows: string[][] };

function ExamplesEditor({ value, onChange }: { value: Example[]; onChange: (v: Example[]) => void }) {
  const update = (i: number, patch: Partial<Example>) => onChange(value.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  return (
    <div className="flex flex-col gap-2">
      {value.map((ex, i) => (
        <div key={i} className="flex gap-2">
          <Input lang="ru" placeholder="Ruscha" value={ex.ru} onChange={(e) => update(i, { ru: e.target.value })} />
          <Input placeholder="O'zbekcha" value={ex.uz} onChange={(e) => update(i, { uz: e.target.value })} />
          <Button type="button" variant="ghost" size="icon" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="O'chirish">
            <Trash2 />
          </Button>
        </div>
      ))}
      <Button type="button" variant="secondary" size="sm" className="self-start" onClick={() => onChange([...value, { ru: "", uz: "" }])}>
        <Plus /> Misol qo&apos;shish
      </Button>
    </div>
  );
}

function LinksEditor({ value, onChange }: { value: Link[]; onChange: (v: Link[]) => void }) {
  const update = (i: number, patch: Partial<Link>) => onChange(value.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  return (
    <div className="flex flex-col gap-2">
      {value.map((link, i) => (
        <div key={i} className="flex gap-2">
          <Input placeholder="Nomi" value={link.title} onChange={(e) => update(i, { title: e.target.value })} />
          <Input placeholder="https://..." value={link.url} onChange={(e) => update(i, { url: e.target.value })} />
          <Button type="button" variant="ghost" size="icon" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="O'chirish">
            <Trash2 />
          </Button>
        </div>
      ))}
      <Button type="button" variant="secondary" size="sm" className="self-start" onClick={() => onChange([...value, { title: "", url: "" }])}>
        <Plus /> Havola qo&apos;shish
      </Button>
    </div>
  );
}

const toTableText = (t: Table) => [t.headers.join(" | "), ...t.rows.map((r) => r.join(" | "))].join("\n");
const fromTableText = (text: string) => {
  const lines = text.split("\n").map((l) => l.split("|").map((c) => c.trim()));
  const [headers = [], ...rows] = lines;
  return { headers: headers.filter((h) => h !== ""), rows: rows.filter((r) => r.some((c) => c !== "")) };
};

function TablesEditor({ value, onChange }: { value: Table[]; onChange: (v: Table[]) => void }) {
  const [texts, setTexts] = useState(() => value.map(toTableText));
  const update = (i: number, patch: Partial<Table>) => onChange(value.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  return (
    <div className="flex flex-col gap-3">
      {value.map((table, i) => (
        <div key={i} className="flex flex-col gap-2 rounded-lg border border-border p-3">
          <div className="flex gap-2">
            <Input placeholder="Jadval nomi" value={table.title} onChange={(e) => update(i, { title: e.target.value })} />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => {
                onChange(value.filter((_, j) => j !== i));
                setTexts(texts.filter((_, j) => j !== i));
              }}
              aria-label="Jadvalni o'chirish"
            >
              <Trash2 />
            </Button>
          </div>
          <Textarea
            lang="ru"
            rows={5}
            className="font-mono text-xs"
            placeholder={"Rod | Oxiri | Misol\nон | undosh | стол\nона | -а, -я | книга"}
            value={texts[i] ?? ""}
            onChange={(e) => {
              const next = [...texts];
              next[i] = e.target.value;
              setTexts(next);
              update(i, fromTableText(e.target.value));
            }}
          />
          <p className="text-xs text-muted">Birinchi qator — sarlavhalar. Ustunlarni | belgisi bilan ajrating.</p>
        </div>
      ))}
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="self-start"
        onClick={() => {
          onChange([...value, { title: "", headers: [], rows: [] }]);
          setTexts([...texts, ""]);
        }}
      >
        <Plus /> Jadval qo&apos;shish
      </Button>
    </div>
  );
}

export function FieldInput({
  field,
  value,
  onChange,
  invalid,
}: {
  field: FieldDef;
  value: unknown;
  onChange: (v: unknown) => void;
  invalid?: boolean;
}) {
  const id = `field-${field.name}`;
  switch (field.type) {
    case "text":
    case "url":
      return (
        <Input
          id={id}
          type={field.type === "url" ? "url" : "text"}
          lang={field.lang}
          placeholder={field.placeholder}
          aria-invalid={invalid}
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case "textarea":
      return (
        <Textarea id={id} lang={field.lang} rows={field.rows ?? 4} aria-invalid={invalid} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />
      );
    case "number":
      return <Input id={id} type="number" aria-invalid={invalid} value={(value as number) ?? 0} onChange={(e) => onChange(Number(e.target.value))} />;
    case "select":
      return (
        <Select id={id} aria-invalid={invalid} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value || null)}>
          {field.allowEmpty && <option value="">— Tanlanmagan —</option>}
          {field.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      );
    case "ref":
      return <RefSelect id={id} source={field.source} value={(value as string) ?? null} onChange={onChange} />;
    case "refs":
      return <RefMulti source={field.source} value={(value as string[]) ?? []} onChange={onChange} />;
    case "lines":
      return (
        <Textarea
          id={id}
          lang={field.lang}
          rows={4}
          aria-invalid={invalid}
          value={((value as string[]) ?? []).join("\n")}
          onChange={(e) => onChange(e.target.value.split("\n"))}
          placeholder="Har bir qatorga bittadan"
        />
      );
    case "examples":
      return <ExamplesEditor value={(value as Example[]) ?? []} onChange={onChange} />;
    case "links":
      return <LinksEditor value={(value as Link[]) ?? []} onChange={onChange} />;
    case "tables":
      return <TablesEditor value={(value as Table[]) ?? []} onChange={onChange} />;
  }
}
