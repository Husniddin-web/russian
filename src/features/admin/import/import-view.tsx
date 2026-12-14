"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, ClipboardPaste, Copy, Download, FileJson, History, Loader2, Upload, XCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Segmented } from "@/components/ui/segmented";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { apiFetch } from "@/lib/api-client";
import {
  DUPLICATE_MODE_LABELS,
  DUPLICATE_MODES,
  IMPORT_DOCS,
  IMPORT_TYPE_LABELS,
  IMPORT_TYPES,
  importTemplate,
  type DuplicateMode,
  type ImportType,
} from "@/lib/import-formats";
import { cn } from "@/lib/utils";
import type { ImportHistoryItem, ImportPreview, ImportResult } from "@/types/import";
import { StarterPackButton } from "./starter-pack-button";

const MAX_SIZE = 2 * 1024 * 1024;

function Stat({ label, value, tone }: { label: string; value: number; tone?: "danger" | "primary" }) {
  return (
    <div className="rounded-xl border border-border px-4 py-3">
      <div className="text-xs text-muted">{label}</div>
      <div className={cn("text-xl font-semibold text-heading", tone === "danger" && value > 0 && "text-danger", tone === "primary" && "text-primary")}>
        {value}
      </div>
    </div>
  );
}

function ImportPanel({ initialType }: { initialType: ImportType }) {
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [source, setSource] = useState<"paste" | "file">("paste");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [mode, setMode] = useState<DuplicateMode>("skip");
  const [result, setResult] = useState<ImportResult | null>(null);

  const form = (withMode: boolean) => {
    const data = new FormData();
    if (source === "file") data.set("file", file!);
    else data.set("text", text);
    if (withMode) data.set("mode", mode);
    return data;
  };

  const preview = useMutation({
    mutationFn: () => apiFetch<ImportPreview>("/api/admin/import/preview", { method: "POST", body: form(false) }),
  });
  const commit = useMutation({
    mutationFn: () => apiFetch<ImportResult>("/api/admin/import/commit", { method: "POST", body: form(true) }),
    onSuccess: (res) => {
      setResult(res);
      toast.success("Import yakunlandi");
      queryClient.invalidateQueries();
    },
  });

  const resetResults = () => {
    setResult(null);
    preview.reset();
    commit.reset();
  };

  const pick = (f: File | undefined) => {
    resetResults();
    if (!f) return;
    if (!f.name.toLowerCase().endsWith(".json")) return setFileError("Faqat .json fayl tanlang"), setFile(null);
    if (f.size > MAX_SIZE) return setFileError("Fayl hajmi 2 MB dan oshmasligi kerak"), setFile(null);
    setFileError(null);
    setFile(f);
  };

  const data = preview.data;
  const ready = source === "file" ? Boolean(file) : text.trim().length > 0;
  const textTooBig = source === "paste" && new Blob([text]).size > MAX_SIZE;
  const importable = data ? data.valid - (mode === "skip" ? data.duplicates : 0) : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Import qilish</CardTitle>
        <CardDescription>
          Fayl avval tekshiriladi va ko&apos;rib chiqish uchun ko&apos;rsatiladi. Tasdiqlamaguningizcha bazaga hech narsa yozilmaydi.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <Segmented
          ariaLabel="Import usuli"
          value={source}
          onChange={(v) => {
            setSource(v);
            resetResults();
          }}
          options={[
            { value: "paste", label: <><ClipboardPaste /> JSON matnni qo&apos;yish</> },
            { value: "file", label: <><Upload /> Fayl yuklash</> },
          ]}
          className="self-start"
        />
        {source === "paste" ? (
          <div className="flex flex-col gap-1.5">
            <Textarea
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (preview.data || preview.isError || result) resetResults();
              }}
              placeholder='{ "type": "vocabulary", "items": [ ... ] }'
              spellCheck={false}
              className="min-h-56 font-mono text-xs"
            />
            <p className="text-xs text-muted">AI bergan JSON ni shu yerga to&apos;liq nusxalab qo&apos;ying. Tur &quot;type&quot; maydonidan olinadi.</p>
            {textTooBig && <p className="text-sm text-danger">Matn hajmi 2 MB dan oshmasligi kerak</p>}
          </div>
        ) : (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              pick(e.dataTransfer.files[0]);
            }}
            onClick={() => inputRef.current?.click()}
            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border-strong px-6 py-10 text-center hover:bg-subtle"
          >
            <Upload className="size-6 text-muted" />
            {file ? (
              <p className="text-sm font-medium text-heading">{file.name}</p>
            ) : (
              <p className="text-sm text-heading">JSON faylni shu yerga tashlang yoki tanlash uchun bosing</p>
            )}
            <p className="text-xs text-muted">Faqat .json, 2 MB gacha. Tur fayl ichidagi &quot;type&quot; maydonidan olinadi.</p>
            <input ref={inputRef} type="file" accept=".json,application/json" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
          </div>
        )}
        {source === "file" && fileError && <p className="text-sm text-danger">{fileError}</p>}

        {ready && !data && (
          <Button onClick={() => preview.mutate()} disabled={preview.isPending || textTooBig} className="self-start">
            {preview.isPending && <Loader2 className="animate-spin" />}
            Tekshirish va ko&apos;rib chiqish
          </Button>
        )}

        {preview.isError && (
          <div role="alert" className="rounded-xl bg-danger-soft p-4 text-sm">
            <p className="font-medium text-danger">{preview.error.message}</p>
            {Array.isArray((preview.error as { details?: unknown }).details) && (
              <ul className="mt-2 list-inside list-disc text-heading">
                {((preview.error as { details?: string[] }).details ?? []).map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        {data && !result && (
          <>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              Tur: <Badge variant="primary">{IMPORT_TYPE_LABELS[data.type]}</Badge>
              {data.type !== initialType && <span className="text-muted">(fayldan aniqlandi)</span>}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="Jami elementlar" value={data.total} />
              <Stat label="To'g'ri" value={data.valid} tone="primary" />
              <Stat label="Dublikatlar" value={data.duplicates} />
              <Stat label="Xatolar" value={data.invalid} tone="danger" />
            </div>

            <div className="max-h-96 overflow-y-auto rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-surface">
                  <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                    <th className="w-12 px-3 py-2 font-medium">#</th>
                    <th className="px-3 py-2 font-medium">Element</th>
                    <th className="px-3 py-2 font-medium">Holat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.items.map((item) => (
                    <tr key={item.index} className="align-top">
                      <td className="px-3 py-2 text-muted">{item.index + 1}</td>
                      <td className="px-3 py-2">
                        <span lang="ru" className="font-medium text-heading">
                          {item.label}
                        </span>
                        {item.errors.map((e) => (
                          <p key={e} className="mt-1 text-xs text-danger">
                            {e}
                          </p>
                        ))}
                        {item.warnings.map((w) => (
                          <p key={w} className="mt-1 text-xs text-muted">
                            {w}
                          </p>
                        ))}
                      </td>
                      <td className="px-3 py-2">
                        {item.status === "new" && <Badge variant="primary">Yangi</Badge>}
                        {item.status === "duplicate" && <Badge>{item.duplicateInFile ? "Faylda takror" : "Bazada bor"}</Badge>}
                        {item.status === "invalid" && <Badge className="bg-danger-soft text-danger">Xato</Badge>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="flex flex-col gap-1.5 sm:w-72">
                <Label htmlFor="dup-mode">Dublikatlar bilan nima qilinsin?</Label>
                <Select id="dup-mode" value={mode} onChange={(e) => setMode(e.target.value as DuplicateMode)}>
                  {DUPLICATE_MODES.map((m) => (
                    <option key={m} value={m}>
                      {DUPLICATE_MODE_LABELS[m]}
                    </option>
                  ))}
                </Select>
              </div>
              <Button onClick={() => commit.mutate()} disabled={commit.isPending || importable <= 0}>
                {commit.isPending && <Loader2 className="animate-spin" />}
                Tasdiqlash: {Math.max(0, importable)} ta elementni import qilish
              </Button>
              <Button variant="ghost" onClick={() => pick(undefined)}>
                Bekor qilish
              </Button>
            </div>
            {data.invalid > 0 && (
              <p className="flex items-center gap-2 text-sm text-muted">
                <AlertTriangle className="size-4" /> Xato elementlar import qilinmaydi.
              </p>
            )}
            {commit.isError && <ErrorState message={commit.error.message} />}
          </>
        )}

        {result && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 text-sm font-medium text-heading">
              <CheckCircle2 className="size-5 text-success" /> Import natijasi
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="Qo'shildi" value={result.created} tone="primary" />
              <Stat label="Yangilandi" value={result.updated} />
              <Stat label="O'tkazib yuborildi" value={result.skipped} />
              <Stat label="Xato" value={result.failed} tone="danger" />
            </div>
            {result.errors.length > 0 && (
              <ul className="flex flex-col gap-1 rounded-xl bg-danger-soft p-4 text-xs text-heading">
                {result.errors.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            )}
            <Button variant="secondary" className="self-start" onClick={() => { setFile(null); setText(""); pick(undefined); }}>
              Yana import qilish
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function DocsPanel({ type, setType }: { type: ImportType; setType: (t: ImportType) => void }) {
  const example = JSON.stringify(importTemplate(type), null, 2);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Shablonlar va hujjat</CardTitle>
        <CardDescription>AI yordamida fayl tayyorlash uchun shu formatdan foydalaning.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          {IMPORT_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={cn(
                "h-8 rounded-lg px-3 text-sm",
                t === type ? "bg-primary-soft font-medium text-primary" : "text-foreground hover:bg-subtle",
              )}
            >
              {IMPORT_TYPE_LABELS[t]}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`/api/admin/import/template?type=${type}`} className={buttonVariants({ variant: "secondary", size: "sm" })}>
            <Download /> Shablonni yuklab olish
          </a>
          <a href={`/api/admin/export?type=${type}`} className={buttonVariants({ variant: "secondary", size: "sm" })}>
            <FileJson /> Mavjud kontentni eksport qilish
          </a>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigator.clipboard.writeText(example).then(() => toast.success("Nusxalandi"))}
          >
            <Copy /> Misolni nusxalash
          </Button>
        </div>
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-3 py-2 font-medium">Maydon</th>
                <th className="px-3 py-2 font-medium">Izoh</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {IMPORT_DOCS[type].map((f) => (
                <tr key={f.field}>
                  <td className="whitespace-nowrap px-3 py-2 font-mono text-xs text-heading">
                    {f.field}
                    {f.required && <span className="text-danger"> *</span>}
                  </td>
                  <td className="px-3 py-2 text-muted">{f.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <details>
          <summary className="cursor-pointer text-sm font-medium text-primary">Namuna JSON faylni ko&apos;rish</summary>
          <pre className="mt-3 max-h-80 overflow-auto rounded-xl bg-subtle p-4 text-xs leading-relaxed text-heading">{example}</pre>
        </details>
        <p className="text-xs text-muted">
          Har bir fayl: <code className="font-mono">{`{ "type": "...", "version": 1, "items": [...] }`}</code>. Kategoriya, grammatika va so&apos;zlarga nomi yoki slug&apos;i
          orqali bog&apos;lanadi; topilmagan kategoriya yaratiladi.
        </p>
      </CardContent>
    </Card>
  );
}

function HistoryPanel() {
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["import-history"],
    queryFn: () => apiFetch<ImportHistoryItem[]>("/api/admin/import/history"),
  });
  return (
    <Card>
      <CardHeader>
        <CardTitle>Import tarixi</CardTitle>
      </CardHeader>
      <CardContent>
        {isPending ? (
          <Skeleton className="h-24 w-full" />
        ) : isError ? (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        ) : data.length === 0 ? (
          <EmptyState icon={History} title="Hali import qilinmagan" className="py-6" />
        ) : (
          <ul className="divide-y divide-border">
            {data.map((h) => (
              <li key={h.id} className="flex flex-col gap-1 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-2">
                  {h.failed > 0 ? <XCircle className="size-4 shrink-0 text-danger" /> : <CheckCircle2 className="size-4 shrink-0 text-success" />}
                  <span className="truncate font-medium text-heading">{h.fileName || "fayl"}</span>
                  <Badge>{IMPORT_TYPE_LABELS[h.type] ?? h.type}</Badge>
                </div>
                <div className="flex gap-3 text-xs text-muted">
                  <span>+{h.created}</span>
                  <span>↻{h.updated}</span>
                  <span>⤼{h.skipped}</span>
                  {h.failed > 0 && <span className="text-danger">✕{h.failed}</span>}
                  <span>{new Date(h.createdAt).toLocaleString("uz-UZ")}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

export function ImportView() {
  const params = useSearchParams();
  const fromUrl = params.get("type") as ImportType | null;
  const [type, setType] = useState<ImportType>(fromUrl && IMPORT_TYPES.includes(fromUrl) ? fromUrl : "vocabulary");
  return (
    <>
      <PageHeader
        title="JSON import / eksport"
        description="AI yordamida tayyorlangan kontentni xavfsiz yuklang yoki mavjud kontentni JSON sifatida saqlang."
        actions={<StarterPackButton />}
      />
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="flex flex-col gap-6">
          <ImportPanel initialType={type} />
          <HistoryPanel />
        </div>
        <DocsPanel type={type} setType={setType} />
      </div>
    </>
  );
}
