"use client";

import { useQuery } from "@tanstack/react-query";
import { BookmarkPlus, BookmarkCheck, LayoutGrid, Languages, List, RotateCcw, Search, Star } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { DifficultyBadge, GenderBadge } from "@/components/learn/badges";
import { SpeakButton } from "@/components/learn/speak-button";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { Segmented } from "@/components/ui/segmented";
import { Select } from "@/components/ui/select";
import { Sheet } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state";
import { apiFetch, buildQuery } from "@/lib/api-client";
import { DIFFICULTY_LABELS, GENDER_LABELS, PART_OF_SPEECH_LABELS } from "@/lib/constants";
import { LEARNING_STATUS_LABELS, options } from "@/lib/labels";
import { cn } from "@/lib/utils";
import type { Paginated } from "@/types/api";
import type { Category, Word } from "@/types/content";
import { learningApi, useContentList, useLearningAction } from "../learn/hooks";

function useDebounced<T>(value: T, delay = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

const statusLabel = (w: Word) => LEARNING_STATUS_LABELS[w.progress?.status ?? "new"];

function WordActions({ word }: { word: Word }) {
  const fav = useLearningAction((v: boolean) => learningApi.wordFlags(word.id, { favorite: v }));
  const review = useLearningAction((v: boolean) => learningApi.wordFlags(word.id, { inReviewList: v }), undefined);
  const inReview = !!word.progress?.inReviewList;
  return (
    <div className="flex items-center" onClick={(e) => e.stopPropagation()}>
      <SpeakButton text={word.russian} audioUrl={word.audioUrl} />
      <button
        type="button"
        onClick={() => review.mutate(!inReview)}
        aria-label={inReview ? "Takrorlash ro'yxatidan olish" : "Takrorlash ro'yxatiga qo'shish"}
        title={inReview ? "Takrorlash ro'yxatida" : "Takrorlash ro'yxatiga qo'shish"}
        className={cn("inline-flex size-9 items-center justify-center rounded-lg hover:bg-subtle", inReview ? "text-primary" : "text-muted")}
      >
        {inReview ? <BookmarkCheck className="size-[18px]" /> : <BookmarkPlus className="size-[18px]" />}
      </button>
      <button
        type="button"
        onClick={() => fav.mutate(!word.favorite)}
        aria-label={word.favorite ? "Sevimlilardan olish" : "Sevimlilarga qo'shish"}
        className={cn("inline-flex size-9 items-center justify-center rounded-lg hover:bg-subtle", word.favorite ? "text-primary" : "text-muted")}
      >
        <Star className={cn("size-[18px]", word.favorite && "fill-current")} />
      </button>
    </div>
  );
}

function WordDetail({ word, onClose }: { word: Word | null; onClose: () => void }) {
  if (!word) return null;
  const category = typeof word.category === "object" ? word.category : null;
  const grammar = typeof word.grammarTopic === "object" ? word.grammarTopic : null;
  const rows: [string, React.ReactNode][] = [
    ["Talaffuz", word.transcription && `[${word.transcription}]`],
    ["So'z turkumi", word.partOfSpeech && PART_OF_SPEECH_LABELS[word.partOfSpeech]],
    ["Rod", word.gender && <span lang="ru">{GENDER_LABELS[word.gender]}</span>],
    ["Ko'plik", word.plural && <span lang="ru">{word.plural}</span>],
    ["Mavzu", category?.name],
    ["Daraja", word.level],
    ["Qiyinlik", DIFFICULTY_LABELS[word.difficulty]],
    ["Holat", statusLabel(word)],
  ];
  return (
    <Sheet open onClose={onClose} title={word.russian} description={word.uzbek} className="max-w-lg">
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <p lang="ru" className="text-3xl font-semibold text-heading">
            {word.russian}
          </p>
          <WordActions word={word} />
        </div>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          {rows
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k}>
                <dt className="text-muted">{k}</dt>
                <dd className="font-medium text-heading">{v}</dd>
              </div>
            ))}
        </dl>
        {word.exampleRu && (
          <div className="rounded-xl border border-border p-4">
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted">Misol</p>
            <p lang="ru" className="text-heading">
              {word.exampleRu}
            </p>
            {word.exampleUz && <p className="text-sm text-muted">{word.exampleUz}</p>}
          </div>
        )}
        {word.notes && <p className="text-sm leading-relaxed">{word.notes}</p>}
        {grammar && (
          <Link href={`/grammar/${grammar.slug}`} className="text-sm font-medium text-primary hover:underline">
            Grammatika: {grammar.titleUz} →
          </Link>
        )}
      </div>
    </Sheet>
  );
}

export function VocabularyView() {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [view, setView] = useState<"cards" | "table">("cards");
  const [filters, setFilters] = useState({ category: "", difficulty: "", gender: "", status: "", sort: "az", favorite: "", review: "" });
  const [selected, setSelected] = useState<Word | null>(null);
  const search = useDebounced(q);

  const set = (key: keyof typeof filters, value: string) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  };

  const list = useContentList<Word>("words", { q: search, page, pageSize: view === "cards" ? 24 : 30, ...filters }, true);
  const categories = useQuery({
    queryKey: ["content", "categories", "vocabulary"],
    queryFn: () => apiFetch<Paginated<Category>>(`/api/content/categories${buildQuery({ type: "vocabulary", pageSize: 100 })}`),
  });
  const reviewCount = useQuery({
    queryKey: ["content", "words", "review-count"],
    queryFn: () => apiFetch<Paginated<Word>>(`/api/content/words${buildQuery({ review: true, pageSize: 1 })}`),
  });

  // Ochiq tafsilotlar oynasidagi so'zni ro'yxat yangilanganda ham yangilab turamiz.
  const selectedFresh = selected ? (list.data?.items.find((w) => w.id === selected.id) ?? selected) : null;
  const hasFilters = !!search || Object.entries(filters).some(([k, v]) => k !== "sort" && v);

  return (
    <>
      <PageHeader
        title="Lug'at"
        description="So'zlarni qidiring, saralang va kartochkalar bilan takrorlang."
        actions={
          <Link href="/vocabulary/review" className={buttonVariants()}>
            <RotateCcw /> Takrorlash
            {!!reviewCount.data?.total && <Badge className="ml-1 bg-white/20 text-white">{reviewCount.data.total}</Badge>}
          </Link>
        }
      />

      <div className="mb-4 flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <Input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Ruscha yoki o'zbekcha so'zni qidiring..."
              className="pl-9"
            />
          </div>
          <Segmented
            ariaLabel="Ko'rinish"
            value={view}
            onChange={setView}
            options={[
              { value: "cards", label: <><LayoutGrid /> Kartalar</> },
              { value: "table", label: <><List /> Jadval</> },
            ]}
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <Select value={filters.category} onChange={(e) => set("category", e.target.value)} aria-label="Kategoriya" className="sm:w-44">
            <option value="">Barcha mavzular</option>
            {categories.data?.items.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Select value={filters.difficulty} onChange={(e) => set("difficulty", e.target.value)} aria-label="Qiyinlik" className="sm:w-36">
            <option value="">Har qanday qiyinlik</option>
            {options(DIFFICULTY_LABELS).map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
          <Select value={filters.gender} onChange={(e) => set("gender", e.target.value)} aria-label="Rod" className="sm:w-32">
            <option value="">Har qanday rod</option>
            {options(GENDER_LABELS).map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
          <Select value={filters.status} onChange={(e) => set("status", e.target.value)} aria-label="Holat" className="sm:w-40">
            <option value="">Har qanday holat</option>
            {options(LEARNING_STATUS_LABELS).map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
          <Select value={filters.sort} onChange={(e) => set("sort", e.target.value)} aria-label="Saralash" className="sm:w-36">
            <option value="az">А → Я</option>
            <option value="za">Я → А</option>
            <option value="newest">Eng yangilari</option>
          </Select>
          <Segmented
            size="md"
            ariaLabel="Tezkor filtr"
            value={filters.favorite ? "fav" : filters.review ? "review" : "all"}
            onChange={(v) => {
              setFilters((f) => ({ ...f, favorite: v === "fav" ? "true" : "", review: v === "review" ? "true" : "" }));
              setPage(1);
            }}
            options={[
              { value: "all", label: "Hammasi" },
              { value: "fav", label: <><Star /> Sevimlilar</> },
              { value: "review", label: "Takrorlash" },
            ]}
            className="col-span-2"
          />
        </div>
      </div>

      {list.isPending ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-(--radius-card)" />
          ))}
        </div>
      ) : list.isError ? (
        <ErrorState message={list.error.message} onRetry={() => list.refetch()} />
      ) : list.data.items.length === 0 ? (
        <Card>
          <EmptyState
            icon={Languages}
            title={hasFilters ? "Hech narsa topilmadi" : "Lug'at hali bo'sh"}
            description={hasFilters ? "Qidiruv yoki filtrlarni o'zgartiring." : "So'zlarni admin panel orqali qo'shing yoki JSON fayldan import qiling."}
            action={
              !hasFilters && (
                <Link href="/admin/vocabulary" className={buttonVariants({ variant: "secondary" })}>
                  Admin panelga o&apos;tish
                </Link>
              )
            }
          />
        </Card>
      ) : view === "cards" ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.data.items.map((w) => (
            <Card
              key={w.id}
              role="button"
              tabIndex={0}
              onClick={() => setSelected(w)}
              onKeyDown={(e) => e.key === "Enter" && setSelected(w)}
              className="flex cursor-pointer flex-col gap-3 p-4 transition-colors hover:border-border-strong"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p lang="ru" className="truncate text-lg font-semibold text-heading">
                    {w.russian}
                  </p>
                  {w.transcription && <p className="text-xs text-muted">[{w.transcription}]</p>}
                </div>
                <WordActions word={w} />
              </div>
              <p className="text-[15px]">{w.uzbek}</p>
              <div className="mt-auto flex flex-wrap gap-1.5">
                <GenderBadge value={w.gender} />
                <DifficultyBadge value={w.difficulty} />
                <span className="text-xs leading-5 text-muted">{statusLabel(w)}</span>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-4 py-3 font-medium">Ruscha</th>
                <th className="px-4 py-3 font-medium">Tarjima</th>
                <th className="hidden px-4 py-3 font-medium md:table-cell">Rod</th>
                <th className="hidden px-4 py-3 font-medium lg:table-cell">Holat</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {list.data.items.map((w) => (
                <tr key={w.id} onClick={() => setSelected(w)} className="cursor-pointer hover:bg-subtle/60">
                  <td className="px-4 py-2.5">
                    <span lang="ru" className="font-medium text-heading">
                      {w.russian}
                    </span>
                    {w.transcription && <span className="ml-2 text-xs text-muted">[{w.transcription}]</span>}
                  </td>
                  <td className="px-4 py-2.5">{w.uzbek}</td>
                  <td className="hidden px-4 py-2.5 md:table-cell" lang="ru">
                    {w.gender ? GENDER_LABELS[w.gender] : "—"}
                  </td>
                  <td className="hidden px-4 py-2.5 text-muted lg:table-cell">{statusLabel(w)}</td>
                  <td className="px-2 py-1">
                    <div className="flex justify-end">
                      <WordActions word={w} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {list.data && list.data.items.length > 0 && (
        <div className="mt-4">
          <Pagination page={list.data.page} totalPages={list.data.totalPages} total={list.data.total} onChange={setPage} />
        </div>
      )}

      <WordDetail word={selectedFresh} onClose={() => setSelected(null)} />
    </>
  );
}
