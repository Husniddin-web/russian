"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileJson, Inbox, Pencil, Plus, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state";
import { toast } from "@/components/ui/toast";
import { apiFetch, buildQuery } from "@/lib/api-client";
import type { ContentKey } from "@/lib/validation/content";
import type { Paginated } from "@/types/api";
import { ADMIN_RESOURCES } from "./configs";
import { ResourceFormSheet } from "./resource-form";
import type { FilterDefUI } from "./types";

type Item = Record<string, unknown> & { id: string };

function useDebounced<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

function FilterSelect({ filter, value, onChange }: { filter: FilterDefUI; value: string; onChange: (v: string) => void }) {
  const source = "source" in filter ? filter.source : null;
  const { data } = useQuery({
    queryKey: ["ref-options", source?.resource, source?.filter, "", undefined],
    queryFn: () => apiFetch<Paginated<Item>>(`/api/content/${source!.resource}${buildQuery({ pageSize: 50, ...source!.filter })}`),
    enabled: !!source,
  });
  const opts = "options" in filter ? filter.options : (data?.items ?? []).map((i) => ({ value: i.id, label: String(i[source!.labelField]) }));
  return (
    <Select value={value} onChange={(e) => onChange(e.target.value)} aria-label={filter.label} className="w-full sm:w-44">
      <option value="">{filter.label}: barchasi</option>
      {opts.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </Select>
  );
}

export function ResourceManager({ resource, extraActions }: { resource: ContentKey; extraActions?: React.ReactNode }) {
  const config = ADMIN_RESOURCES[resource];
  const queryClient = useQueryClient();
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<{ open: boolean; id: string | null }>({ open: false, id: null });
  const [deleting, setDeleting] = useState<Item | null>(null);
  const search = useDebounced(q);

  const list = useQuery({
    queryKey: ["admin-list", resource, search, page, filters],
    queryFn: () => apiFetch<Paginated<Item>>(`/api/content/${resource}${buildQuery({ q: search, page, pageSize: 20, sort: "newest", ...filters })}`),
    placeholderData: keepPreviousData,
  });

  const remove = useMutation({
    mutationFn: (id: string) => apiFetch(`/api/content/${resource}/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("O'chirildi");
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey: ["admin-list", resource] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
    },
    onError: (e) => toast.error(e.message),
  });

  const hasFilters = !!search || Object.values(filters).some(Boolean);

  return (
    <>
      <PageHeader
        title={config.title}
        description={config.description}
        actions={
          <>
            {extraActions}
            {config.importType && (
              <Link href={`/admin/import?type=${config.importType}`} className={buttonVariants({ variant: "secondary" })}>
                <FileJson /> JSON import
              </Link>
            )}
            <Button onClick={() => setEditing({ open: true, id: null })}>
              <Plus /> Qo&apos;shish
            </Button>
          </>
        }
      />

      <Card>
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:flex-wrap">
          <div className="relative flex-1 sm:min-w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <Input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Qidirish..."
              className="pl-9"
            />
          </div>
          {config.filters.map((f) => (
            <FilterSelect
              key={f.param}
              filter={f}
              value={filters[f.param] ?? ""}
              onChange={(v) => {
                setFilters((prev) => ({ ...prev, [f.param]: v }));
                setPage(1);
              }}
            />
          ))}
        </div>

        {list.isPending ? (
          <div className="flex flex-col gap-2 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-11 w-full" />
            ))}
          </div>
        ) : list.isError ? (
          <div className="p-4">
            <ErrorState message={list.error.message} onRetry={() => list.refetch()} />
          </div>
        ) : list.data.items.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title={hasFilters ? "Hech narsa topilmadi" : `Hali ${config.singular} qo'shilmagan`}
            description={hasFilters ? "Qidiruv yoki filtrlarni o'zgartirib ko'ring." : "Qo'lda qo'shing yoki JSON fayldan import qiling."}
            action={
              !hasFilters && (
                <Button onClick={() => setEditing({ open: true, id: null })}>
                  <Plus /> Qo&apos;shish
                </Button>
              )
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs font-medium uppercase tracking-wide text-muted">
                    {config.columns.map((c) => (
                      <th key={c.label} className={`px-4 py-3 font-medium ${c.className ?? ""}`}>
                        {c.label}
                      </th>
                    ))}
                    <th className="w-24 px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {list.data.items.map((item) => (
                    <tr key={item.id} className="hover:bg-subtle/60">
                      {config.columns.map((c) => (
                        <td key={c.label} className={`px-4 py-3 ${c.className ?? ""}`}>
                          {c.render(item)}
                        </td>
                      ))}
                      <td className="px-4 py-2 text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" className="size-9" onClick={() => setEditing({ open: true, id: item.id })} aria-label="Tahrirlash">
                            <Pencil />
                          </Button>
                          <Button variant="ghost" size="icon" className="size-9 hover:text-danger" onClick={() => setDeleting(item)} aria-label="O'chirish">
                            <Trash2 />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-border p-4">
              <Pagination page={list.data.page} totalPages={list.data.totalPages} total={list.data.total} onChange={setPage} />
            </div>
          </>
        )}
      </Card>

      <ResourceFormSheet
        config={config}
        open={editing.open}
        editingId={editing.id}
        onClose={() => setEditing({ open: false, id: null })}
      />
      <ConfirmDialog
        open={!!deleting}
        title={`${config.singular[0].toUpperCase()}${config.singular.slice(1)}ni o'chirasizmi?`}
        description="Bu amalni qaytarib bo'lmaydi. Boshqa bo'limlardagi bog'lanishlar ham olib tashlanadi."
        confirmLabel="O'chirish"
        danger
        pending={remove.isPending}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}
