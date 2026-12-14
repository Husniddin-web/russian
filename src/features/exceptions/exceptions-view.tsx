"use client";

import { Brain, ChevronDown, FileWarning, Lightbulb, Search } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { DifficultyBadge } from "@/components/learn/badges";
import { ExampleList } from "@/components/learn/examples";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state";
import { EXCEPTION_STATUS_LABELS } from "@/lib/constants";
import { options } from "@/lib/labels";
import { cn } from "@/lib/utils";
import type { Category, GrammarExceptionItem } from "@/types/content";
import { useContentList } from "../learn/hooks";
import { ExceptionStatusControl } from "./status-control";

function useDebounced<T>(value: T, delay = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

function ExceptionCard({ item, defaultOpen }: { item: GrammarExceptionItem; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <Card id={item.id} className="scroll-mt-24">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-start justify-between gap-3 p-4 text-left">
        <div className="min-w-0">
          <h3 className="font-semibold">{item.title}</h3>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
            {item.category && <span>{item.category.name}</span>}
            <DifficultyBadge value={item.difficulty} />
            <span className={cn(item.status === "memorized" && "text-primary")}>{EXCEPTION_STATUS_LABELS[item.status]}</span>
          </div>
          {!open && item.examples.length > 0 && (
            <p lang="ru" className="mt-2 truncate text-sm text-heading">
              {item.examples.map((e) => e.ru).join(" · ")}
            </p>
          )}
        </div>
        <ChevronDown className={cn("mt-1 size-5 shrink-0 text-muted transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="flex flex-col gap-4 border-t border-border p-4">
          <ExampleList examples={item.examples} />
          {item.explanation && (
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted">Nega istisno?</p>
              <p className="whitespace-pre-line text-[15px]">{item.explanation}</p>
            </div>
          )}
          {item.memoryTip && (
            <div className="flex gap-3 rounded-xl bg-primary-soft p-3 text-sm text-heading">
              <Lightbulb className="size-5 shrink-0 text-primary" />
              <p>{item.memoryTip}</p>
            </div>
          )}
          {item.grammarTopic && (
            <Link href={`/grammar/${item.grammarTopic.slug}`} className="text-sm font-medium text-primary hover:underline">
              Qoida: {item.grammarTopic.titleUz} →
            </Link>
          )}
          <ExceptionStatusControl id={item.id} value={item.status} />
        </div>
      )}
    </Card>
  );
}

export function ExceptionsView() {
  const params = useSearchParams();
  const openId = params.get("open");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const search = useDebounced(q);
  const list = useContentList<GrammarExceptionItem>("exceptions", { q: search, page, pageSize: 20, category, status, ids: openId ?? undefined });
  const categories = useContentList<Category>("categories", { type: "exception", pageSize: 100 });

  return (
    <>
      <PageHeader
        title="Istisnolar"
        description="Qoidaga bo'ysunmaydigan so'zlar. Har birini oching, misollarni o'qing va holatini belgilang."
        actions={
          <Link href="/exceptions/memorize" className={buttonVariants()}>
            <Brain /> Yodlash rejimi
          </Link>
        }
      />
      {openId ? (
        <Link href="/exceptions" className="mb-4 inline-block text-sm text-primary hover:underline">
          ← Barcha istisnolar
        </Link>
      ) : (
        <div className="mb-4 flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <Input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Istisno yoki so'zni qidiring..."
              className="pl-9"
            />
          </div>
          <Select value={category} onChange={(e) => (setCategory(e.target.value), setPage(1))} aria-label="Kategoriya" className="sm:w-56">
            <option value="">Barcha kategoriyalar</option>
            {categories.data?.items.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Select value={status} onChange={(e) => (setStatus(e.target.value), setPage(1))} aria-label="Holat" className="sm:w-44">
            <option value="">Har qanday holat</option>
            {options(EXCEPTION_STATUS_LABELS).map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </div>
      )}

      {list.isPending ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-(--radius-card)" />
          ))}
        </div>
      ) : list.isError ? (
        <ErrorState message={list.error.message} onRetry={() => list.refetch()} />
      ) : list.data.items.length === 0 ? (
        <Card>
          <EmptyState
            icon={FileWarning}
            title={search || category || status ? "Hech narsa topilmadi" : "Istisnolar hali qo'shilmagan"}
            description={search || category || status ? "Filtrlarni o'zgartiring." : "Istisnolarni admin panel orqali qo'shing yoki JSON import qiling."}
          />
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {list.data.items.map((item) => (
            <ExceptionCard key={item.id} item={item} defaultOpen={item.id === openId} />
          ))}
          <div className="mt-1">
            <Pagination page={list.data.page} totalPages={list.data.totalPages} total={list.data.total} onChange={setPage} />
          </div>
        </div>
      )}
    </>
  );
}
