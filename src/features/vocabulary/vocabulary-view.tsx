"use client";

import { useQuery } from "@tanstack/react-query";
import { BookmarkCheck, BookmarkPlus, Info, LayoutGrid, Languages, List, RotateCcw, Search, Star } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { GenderBadge } from "@/components/learn/badges";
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
import { Link } from "@/i18n/navigation";
import { apiFetch, buildQuery } from "@/lib/api-client";
import { DIFFICULTIES, GENDER_LABELS, GENDERS, LEARNING_STATUSES, PARTS_OF_SPEECH } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Paginated } from "@/types/api";
import type { Category, Word } from "@/types/content";
import { learningApi, useContentList, useLearningAction } from "../learn/hooks";
import { WordFlipCard } from "./word-flip-card";

function useDebounced<T>(value: T, delay = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

const iconBtn = "inline-flex size-9 items-center justify-center rounded-lg hover:bg-subtle";

function WordActions({ word, onInfo }: { word: Word; onInfo?: () => void }) {
  const t = useTranslations("vocabulary");
  const tc = useTranslations("common");
  const fav = useLearningAction((v: boolean) => learningApi.wordFlags(word.id, { favorite: v }));
  const review = useLearningAction((v: boolean) => learningApi.wordFlags(word.id, { inReviewList: v }));
  const inReview = !!word.progress?.inReviewList;
  return (
    <div className="flex items-center" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={() => review.mutate(!inReview)}
        aria-label={inReview ? t("removeReview") : t("addReview")}
        title={inReview ? t("removeReview") : t("addReview")}
        className={cn(iconBtn, inReview ? "text-primary" : "text-muted")}
      >
        {inReview ? <BookmarkCheck className="size-[18px]" /> : <BookmarkPlus className="size-[18px]" />}
      </button>
      <button
        type="button"
        onClick={() => fav.mutate(!word.favorite)}
        aria-label={word.favorite ? t("removeFavorite") : t("addFavorite")}
        title={word.favorite ? t("removeFavorite") : t("addFavorite")}
        className={cn(iconBtn, word.favorite ? "text-primary" : "text-muted")}
      >
        <Star className={cn("size-[18px]", word.favorite && "fill-current")} />
      </button>
      {onInfo && (
        <button type="button" onClick={onInfo} aria-label={tc("details")} title={tc("details")} className={cn(iconBtn, "text-muted")}>
          <Info className="size-[18px]" />
        </button>
      )}
    </div>
  );
}

function WordDetail({ word, onClose }: { word: Word | null; onClose: () => void }) {
  const t = useTranslations("vocabulary");
  const tc = useTranslations("common");
  const tp = useTranslations("labels.pos");
  const td = useTranslations("labels.difficulty");
  const ts = useTranslations("labels.status");
  if (!word) return null;
  const category = typeof word.category === "object" ? word.category : null;
  const grammar = typeof word.grammarTopic === "object" ? word.grammarTopic : null;
  const rows: [string, React.ReactNode][] = [
    [t("transcription"), word.transcription && `[${word.transcription}]`],
    [t("pos"), word.partOfSpeech && tp(word.partOfSpeech)],
    [t("gender"), word.gender && <span lang="ru">{GENDER_LABELS[word.gender]}</span>],
    [tc("plural"), word.plural && <span lang="ru">{word.plural}</span>],
    [t("topic"), category?.name],
    [t("level"), word.level],
    [t("difficulty"), td(word.difficulty)],
    [t("status"), ts(word.progress?.status ?? "new")],
  ];
  return (
    <Sheet open onClose={onClose} title={word.russian} description={word.uzbek} className="max-w-lg">
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between gap-2">
          <p lang="ru" className="text-3xl font-semibold text-heading">
            {word.russian}
          </p>
          <div className="flex items-center">
            <SpeakButton text={word.russian} audioUrl={word.audioUrl} />
            <WordActions word={word} />
          </div>
        </div>
        <p className="-mt-4 text-xl text-primary">{word.uzbek}</p>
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
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted">{tc("example")}</p>
            <p lang="ru" className="text-heading">
              {word.exampleRu}
            </p>
            {word.exampleUz && <p className="text-sm text-muted">{word.exampleUz}</p>}
          </div>
        )}
        {word.notes && <p className="rounded-xl bg-primary-soft p-3 text-sm leading-relaxed text-heading">{word.notes}</p>}
        {grammar && (
          <Link href={`/grammar/${grammar.slug}`} className="text-sm font-medium text-primary hover:underline">
            {t("grammarLink", { title: grammar.titleUz })} →
          </Link>
        )}
      </div>
    </Sheet>
  );
}

export function VocabularyView() {
  const t = useTranslations("vocabulary");
  const tc = useTranslations("common");
  const tp = useTranslations("labels.pos");
  const td = useTranslations("labels.difficulty");
  const ts = useTranslations("labels.status");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [view, setView] = useState<"cards" | "table">("cards");
  const [filters, setFilters] = useState({ category: "", partOfSpeech: "", difficulty: "", gender: "", status: "", sort: "az", favorite: "", review: "" });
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
        title={t("title")}
        description={t("subtitle")}
        actions={
          <Link href="/vocabulary/review" className={buttonVariants()}>
            <RotateCcw /> {t("review")}
            {!!reviewCount.data?.total && <Badge className="ml-1 bg-white/20 text-white">{reviewCount.data.total}</Badge>}
          </Link>
        }
      />

      <div className="mb-5 flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <Input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder={t("search")}
              className="pl-9"
            />
          </div>
          <Segmented
            ariaLabel={t("view")}
            value={view}
            onChange={setView}
            options={[
              { value: "cards", label: <><LayoutGrid /> {t("cards")}</> },
              { value: "table", label: <><List /> {t("table")}</> },
            ]}
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <Select value={filters.partOfSpeech} onChange={(e) => set("partOfSpeech", e.target.value)} aria-label={t("pos")} className="sm:w-40">
            <option value="">{t("anyPos")}</option>
            {PARTS_OF_SPEECH.map((p) => (
              <option key={p} value={p}>
                {tp(p)}
              </option>
            ))}
          </Select>
          <Select value={filters.category} onChange={(e) => set("category", e.target.value)} aria-label={t("topic")} className="sm:w-40">
            <option value="">{t("allTopics")}</option>
            {categories.data?.items.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Select value={filters.difficulty} onChange={(e) => set("difficulty", e.target.value)} aria-label={t("difficulty")} className="sm:w-40">
            <option value="">{t("anyDifficulty")}</option>
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {td(d)}
              </option>
            ))}
          </Select>
          <Select value={filters.gender} onChange={(e) => set("gender", e.target.value)} aria-label={t("gender")} className="sm:w-36">
            <option value="">{t("anyGender")}</option>
            {GENDERS.map((g) => (
              <option key={g} value={g}>
                {GENDER_LABELS[g]}
              </option>
            ))}
          </Select>
          <Select value={filters.status} onChange={(e) => set("status", e.target.value)} aria-label={t("status")} className="sm:w-44">
            <option value="">{t("anyStatus")}</option>
            {LEARNING_STATUSES.map((s) => (
              <option key={s} value={s}>
                {ts(s)}
              </option>
            ))}
          </Select>
          <Select value={filters.sort} onChange={(e) => set("sort", e.target.value)} aria-label={t("sort")} className="sm:w-36">
            <option value="az">А → Я</option>
            <option value="za">Я → А</option>
            <option value="newest">{t("newest")}</option>
          </Select>
          <Segmented
            ariaLabel={t("quickFilter")}
            value={filters.favorite ? "fav" : filters.review ? "review" : "all"}
            onChange={(v) => {
              setFilters((f) => ({ ...f, favorite: v === "fav" ? "true" : "", review: v === "review" ? "true" : "" }));
              setPage(1);
            }}
            options={[
              { value: "all", label: tc("all") },
              { value: "fav", label: <><Star /> {t("favorites")}</> },
              { value: "review", label: t("reviewList") },
            ]}
            className="col-span-2"
          />
        </div>
      </div>

      {list.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} className="h-52 rounded-2xl" />
          ))}
        </div>
      ) : list.isError ? (
        <ErrorState message={list.error.message} onRetry={() => list.refetch()} />
      ) : list.data.items.length === 0 ? (
        <Card>
          <EmptyState
            icon={Languages}
            title={hasFilters ? tc("nothingFound") : t("empty")}
            description={hasFilters ? tc("changeFilters") : tc("addedByAdmin")}
          />
        </Card>
      ) : view === "cards" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.data.items.map((w) => (
            <WordFlipCard key={w.id} word={w} actions={<WordActions word={w} onInfo={() => setSelected(w)} />} />
          ))}
        </div>
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-4 py-3 font-medium">{t("russian")}</th>
                <th className="px-4 py-3 font-medium">{t("translation")}</th>
                <th className="hidden px-4 py-3 font-medium md:table-cell">{t("gender")}</th>
                <th className="hidden px-4 py-3 font-medium lg:table-cell">{t("status")}</th>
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
                  <td className="hidden px-4 py-2.5 md:table-cell">
                    {w.gender ? <GenderBadge value={w.gender} /> : "—"}
                  </td>
                  <td className="hidden px-4 py-2.5 text-muted lg:table-cell">{ts(w.progress?.status ?? "new")}</td>
                  <td className="px-2 py-1">
                    <div className="flex justify-end">
                      <SpeakButton text={w.russian} audioUrl={w.audioUrl} />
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
