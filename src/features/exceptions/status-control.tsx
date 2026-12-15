"use client";

import { Segmented } from "@/components/ui/segmented";
import { EXCEPTION_STATUS_LABELS, EXCEPTION_STATUSES, type ExceptionStatus } from "@/lib/constants";
import { learningApi, useLearningAction } from "../learn/hooks";

export function ExceptionStatusControl({ id, value, onChanged }: { id: string; value: ExceptionStatus; onChanged?: (s: ExceptionStatus) => void }) {
  const action = useLearningAction((status: ExceptionStatus) => learningApi.exceptionStatus(id, status));
  return (
    <Segmented
      size="sm"
      ariaLabel="Yodlash holati"
      value={value}
      onChange={(v) => {
        action.mutate(v);
        onChanged?.(v);
      }}
      options={EXCEPTION_STATUSES.map((s) => ({ value: s, label: EXCEPTION_STATUS_LABELS[s] }))}
    />
  );
}
