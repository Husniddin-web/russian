"use client";

import { ExternalLink, Library, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { DifficultyBadge } from "@/components/learn/badges";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state";
import { RESOURCE_TYPE_LABELS, options } from "@/lib/labels";
import type { ResourceItem } from "@/types/content";
import { useContentList } from "../learn/hooks";

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function ResourcesView() {
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [page, setPage] = useState(1);
  useEffect(() => {
    const t = setTimeout(() => setSearch(q), 300);
    return () => clearTimeout(t);
  }, [q]);
  const list = useContentList<ResourceItem>("resources", { q: search, type, page, pageSize: 24 });

  return (
    <>
      <PageHeader title="Manbalar" description="Foydali saytlar, videolar, lug'atlar, kitoblar va ilovalar. Havolalar yangi oynada ochiladi." />
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input value={q} onChange={(e) => (setQ(e.target.value), setPage(1))} placeholder="Manbani qidiring..." className="pl-9" />
        </div>
        <Select value={type} onChange={(e) => (setType(e.target.value), setPage(1))} aria-label="Turi" className="sm:w-56">
          <option value="">Barcha turlar</option>
          {options(RESOURCE_TYPE_LABELS).map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      </div>
      {list.isPending ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-(--radius-card)" />
          ))}
        </div>
      ) : list.isError ? (
        <ErrorState message={list.error.message} onRetry={() => list.refetch()} />
      ) : list.data.items.length === 0 ? (
        <Card>
          <EmptyState
            icon={Library}
            title={search || type ? "Hech narsa topilmadi" : "Manbalar hali qo'shilmagan"}
            description={search || type ? "Filtrlarni o'zgartiring." : "Manbalarni admin panel orqali qo'shing."}
          />
        </Card>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {list.data.items.map((r) => (
              <a key={r.id} href={r.url} target="_blank" rel="noopener noreferrer" className="group">
                <Card className="flex h-full flex-col gap-3 p-4 transition-colors group-hover:border-border-strong">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-semibold text-heading">{r.title}</h2>
                    <ExternalLink className="size-4 shrink-0 text-muted group-hover:text-primary" />
                  </div>
                  {r.description && <p className="line-clamp-3 text-sm">{r.description}</p>}
                  {r.notes && <p className="text-xs text-muted">{r.notes}</p>}
                  <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
                    <Badge variant="primary">{RESOURCE_TYPE_LABELS[r.type]}</Badge>
                    <DifficultyBadge value={r.difficulty} />
                    <span className="truncate text-xs text-muted">{hostOf(r.url)}</span>
                  </div>
                </Card>
              </a>
            ))}
          </div>
          <div className="mt-4">
            <Pagination page={list.data.page} totalPages={list.data.totalPages} total={list.data.total} onChange={setPage} />
          </div>
        </>
      )}
    </>
  );
}
