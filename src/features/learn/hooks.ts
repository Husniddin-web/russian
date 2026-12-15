"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/toast";
import { apiFetch, buildQuery } from "@/lib/api-client";
import type { ContentKey } from "@/lib/validation/content";
import type { Paginated } from "@/types/api";

export function useContentList<T>(resource: ContentKey, params: Record<string, string | number | boolean | undefined>, enabled = true) {
  return useQuery({
    queryKey: ["content", resource, params],
    queryFn: () => apiFetch<Paginated<T>>(`/api/content/${resource}${buildQuery(params)}`),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useContentItem<T>(resource: ContentKey, idOrSlug: string) {
  return useQuery({
    queryKey: ["content-item", resource, idOrSlug],
    queryFn: () => apiFetch<T>(`/api/content/${resource}/${encodeURIComponent(idOrSlug)}`),
  });
}

/** Holat o'zgartiruvchi so'rovlar uchun umumiy mutation (keshni yangilaydi). */
export function useLearningAction<TVars>(fn: (vars: TVars) => Promise<unknown>, successMessage?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      if (successMessage) toast.success(successMessage);
      queryClient.invalidateQueries({ queryKey: ["content"] });
      queryClient.invalidateQueries({ queryKey: ["content-item"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["statistics"] });
    },
    onError: (e) => toast.error(e.message),
  });
}

export const learningApi = {
  wordFlags: (id: string, flags: { favorite?: boolean; inReviewList?: boolean }) =>
    apiFetch(`/api/words/${id}/flags`, { method: "PATCH", body: JSON.stringify(flags) }),
  review: (id: string, grade: string) => apiFetch(`/api/words/${id}/review`, { method: "POST", body: JSON.stringify({ grade }) }),
  grammarStatus: (id: string, status: string) =>
    apiFetch(`/api/grammar/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  exceptionStatus: (id: string, status: string) =>
    apiFetch(`/api/exceptions/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  lessonComplete: (id: string, completed: boolean) =>
    apiFetch(`/api/lessons/${id}/complete`, { method: "POST", body: JSON.stringify({ completed }) }),
  gameResult: (body: { mode: string; correct: number; total: number; words?: { id: string; correct: boolean }[] }) =>
    apiFetch(`/api/practice/results`, { method: "POST", body: JSON.stringify(body) }),
};
