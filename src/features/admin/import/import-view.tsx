"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, ClipboardPaste, Copy, Download, FileJson, History, Loader2, RotateCcw, ScanSearch, Save, Upload, X, XCircle } from "lucide-react";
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
    <div className="rounded-xl border border-border px-3 py-2.5">
      <div className="text-xs text-muted">{label}</div>
      <div className={cn("text-lg font-semibold tabular-nums text-heading", tone === "danger" && value > 0 && "text-danger", tone === "primary" && "text-primary")}>
        {value}
      </div>
    </div>
  );
}

/** 1 → 2 → 3 qadam ko'rsatkichi. */
function Steps({ current }: { current: 1 | 2 | 3 }) {
  const steps = [
    { n: 1, label: "Qo'shish", icon: ClipboardPaste },
    { n: 2, label: "Tekshirish", icon: ScanSearch },
    { n: 3, label: "Saqlash", icon: Save },
  ] as const;
  return (
    <ol className="flex items-center gap-2 text-xs">
      {steps.map(({ n, label, icon: Icon }, i) => (
        <li key={n} className="flex items-center gap-2">
          <span
            className={cn(
              "flex items-center gap-1.5 rounded-full px-2.5 py-1 font-medium",
              n === current ? "bg-primary text-white" : n < current ? "bg-primary-soft text-primary" : "bg-subtle text-muted",
            )}
          >
            <Icon className="size-3.5" /> {label}
          </span>
          {i < steps.length - 1 && <span className="h-px w-4 bg-border-strong" />}
        </li>
      ))}
    </ol>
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
      toast.success("Saqlandi");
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
    if (!f.name.toLowerCase().endsWith(".json")) return setFileError("Faqat .json fayl"), setFile(null);
    if (f.size > MAX_SIZE) return setFileError("2 MB dan katta"), setFile(null);
    setFileError(null);
    setFile(f);
  };

  const data = preview.data;
  const ready = source === "file" ? Boolean(file) : text.trim().length > 0;
  const textTooBig = source === "paste" && new Blob([text]).size > MAX_SIZE;
  const importable = data ? data.valid - (mode === "skip" ? data.duplicates : 0) : 0;

  return (
    <Card>
      <CardHeader className="gap-3">
        <CardTitle>Import</CardTitle>
        <Steps current={result ? 3 : data ? 2 : 1} />
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <Segmented
          ariaLabel="Manba"
          value={source}
          onChange={(v) => {
            setSource(v);
            resetResults();
          }}
          options={[
            { value: "paste", label: <><ClipboardPaste /> Matn</> },
            { value: "file", label: <><Upload /> Fayl</> },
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
            <p className="text-xs text-muted">JSON ni to&apos;liq qo&apos;ying. Turi &quot;type&quot; dan olinadi.</p>
            {textTooBig && <p className="text-sm text-danger">2 MB dan katta</p>}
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
              <p className="text-sm text-heading">Faylni tashlang yoki bosing</p>
            )}
            <p className="text-xs text-muted">.json, 2 MB gacha</p>
            <input ref={inputRef} type="file" accept=".json,application/json" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
          </div>
        )}
        {source === "file" && fileError && <p className="text-sm text-danger">{fileError}</p>}

        {ready && !data && (
          <Button onClick={() => preview.mutate()} disabled={preview.isPending || textTooBig} className="self-start">
            {preview.isPending ? <Loader2 className="animate-spin" /> : <ScanSearch />}
            Tekshirish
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
              <Badge variant="primary">{IMPORT_TYPE_LABELS[data.type]}</Badge>
              {data.type !== initialType && <span className="text-xs text-muted">JSON dan aniqlandi</span>}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="Jami" value={data.total} />
              <Stat label="To'g'ri" value={data.valid} tone="primary" />
              <Stat label="Bazada bor" value={data.duplicates} />
              <Stat label="Xato" value={data.invalid} tone="danger" />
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
                        {item.status === "duplicate" && <Badge>{item.duplicateInFile ? "Takror" : "Bor"}</Badge>}
                        {item.status === "invalid" && <Badge className="bg-danger-soft text-danger">Xato</Badge>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="flex flex-col gap-1.5 sm:w-56">
                <Label htmlFor="dup-mode">Bazada borlari</Label>
                <Select id="dup-mode" value={mode} onChange={(e) => setMode(e.target.value as DuplicateMode)}>
                  {DUPLICATE_MODES.map((m) => (
                    <option key={m} value={m}>
                      {DUPLICATE_MODE_LABELS[m]}
                    </option>
                  ))}
                </Select>
              </div>
              <Button onClick={() => commit.mutate()} disabled={commit.isPending || importable <= 0}>
                {commit.isPending ? <Loader2 className="animate-spin" /> : <Save />}
                Saqlash ({Math.max(0, importable)})
              </Button>
              <Button variant="ghost" onClick={() => pick(undefined)}>
                <X /> Bekor
              </Button>
            </div>
            {data.invalid > 0 && (
              <p className="flex items-center gap-2 text-sm text-muted">
                <AlertTriangle className="size-4" /> Xatolilar saqlanmaydi.
              </p>
            )}
            {commit.isError && <ErrorState message={commit.error.message} />}
          </>
        )}

        {result && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 text-sm font-medium text-heading">
              <CheckCircle2 className="size-5 text-success" /> Natija
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="Qo'shildi" value={result.created} tone="primary" />
              <Stat label="Yangilandi" value={result.updated} />
              <Stat label="O'tkazildi" value={result.skipped} />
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
              <RotateCcw /> Yana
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
        <CardTitle>Namuna</CardTitle>
        <CardDescription>Turini tanlang va shu formatda JSON tayyorlang.</CardDescription>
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
            <Download /> Shablon
          </a>
          <a href={`/api/admin/export?type=${type}`} className={buttonVariants({ variant: "secondary", size: "sm" })}>
            <FileJson /> Eksport
          </a>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigator.clipboard.writeText(example).then(() => toast.success("Nusxalandi"))}
          >
            <Copy /> Nusxa
          </Button>
        </div>
        <details open>
          <summary className="mb-3 cursor-pointer text-sm font-medium text-heading">Maydonlar</summary>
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
        </details>
        <details>
          <summary className="cursor-pointer text-sm font-medium text-heading">Namuna JSON</summary>
          <pre className="mt-3 max-h-80 overflow-auto rounded-xl bg-subtle p-4 text-xs leading-relaxed text-heading">{example}</pre>
        </details>
        <p className="text-xs text-muted">
          Shakl: <code className="font-mono">{`{ "type": "...", "items": [...] }`}</code>. Bog&apos;lanishlar nomi yoki slug orqali.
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
        <CardTitle>Tarix</CardTitle>
      </CardHeader>
      <CardContent>
        {isPending ? (
          <Skeleton className="h-24 w-full" />
        ) : isError ? (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        ) : data.length === 0 ? (
          <EmptyState icon={History} title="Hali bo'sh" className="py-6" />
        ) : (
          <ul className="divide-y divide-border">
            {data.map((h) => (
              <li key={h.id} className="flex flex-col gap-1 py-3 text-sm">
                <div className="flex min-w-0 items-center gap-2">
                  {h.failed > 0 ? <XCircle className="size-4 shrink-0 text-danger" /> : <CheckCircle2 className="size-4 shrink-0 text-success" />}
                  <span className="font-medium text-heading">{h.fileName || "fayl"}</span>
                  <Badge>{IMPORT_TYPE_LABELS[h.type] ?? h.type}</Badge>
                </div>
                <div className="flex gap-3 pl-6 text-xs text-muted">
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
        title="Import / eksport"
        description="JSON qo'ying, tekshiring va saqlang. Saqlamaguningizcha bazaga hech narsa yozilmaydi."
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
