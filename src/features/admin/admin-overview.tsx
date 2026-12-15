"use client";

import { useQuery } from "@tanstack/react-query";
import { BookOpen, FileWarning, GraduationCap, Languages, Pencil } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StarterPackButton } from "./import/starter-pack-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state";
import { apiFetch } from "@/lib/api-client";
import type { AdminStats } from "@/types/api";

const KIND_LABELS = { word: "So'z", lesson: "Dars", grammar: "Grammatika" } as const;

export function AdminOverview() {
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: () => apiFetch<AdminStats>("/api/admin/stats"),
  });

  const counts = [
    { label: "So'zlar", icon: Languages, value: data?.counts.words },
    { label: "Grammatika qoidalari", icon: BookOpen, value: data?.counts.grammar },
    { label: "Istisnolar", icon: FileWarning, value: data?.counts.exceptions },
    { label: "Darslar", icon: GraduationCap, value: data?.counts.lessons },
  ];

  return (
    <>
      <PageHeader title="Umumiy ko'rinish" description="Platformadagi barcha kontent bir joyda." actions={<StarterPackButton />} />

      {isError ? (
        <ErrorState message={error.message} onRetry={() => refetch()} />
      ) : (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {counts.map(({ label, icon: Icon, value }) => (
              <Card key={label}>
                <CardContent className="flex flex-col gap-3">
                  <span className="flex items-center gap-2 text-sm text-muted">
                    <Icon className="size-4" />
                    {label}
                  </span>
                  {isPending ? (
                    <Skeleton className="h-8 w-14" />
                  ) : (
                    <span className="text-2xl font-semibold text-heading">{value}</span>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>So&apos;nggi o&apos;zgarishlar</CardTitle>
            </CardHeader>
            <CardContent>
              {isPending ? (
                <div className="flex flex-col gap-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              ) : data.recentUpdates.length === 0 ? (
                <EmptyState
                  icon={Pencil}
                  title="Hali kontent qo'shilmagan"
                  description="Chap menyudan bo'limni tanlab, birinchi so'z yoki darsni qo'shing."
                  className="py-8"
                />
              ) : (
                <ul className="divide-y divide-border">
                  {data.recentUpdates.map((u) => (
                    <li key={`${u.kind}-${u.id}`} className="flex items-center justify-between gap-4 py-3 text-sm">
                      <span className="flex min-w-0 items-center gap-3">
                        <Badge variant="primary">{KIND_LABELS[u.kind]}</Badge>
                        <span className="truncate font-medium text-heading">{u.title}</span>
                      </span>
                      <span className="shrink-0 text-xs text-muted">
                        {new Date(u.updatedAt).toLocaleDateString("uz-UZ")}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}
