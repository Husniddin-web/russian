"use client";

import { useTranslations } from "next-intl";
import { Segmented } from "@/components/ui/segmented";
import { EXCEPTION_STATUSES, type ExceptionStatus } from "@/lib/constants";
import { learningApi, useLearningAction } from "../learn/hooks";

export function ExceptionStatusControl({
  id,
  value,
  onChanged,
}: {
  id: string;
  value: ExceptionStatus;
  onChanged?: (s: ExceptionStatus) => void;
}) {
  const t = useTranslations("exceptions");
  const te = useTranslations("labels.exceptionStatus");
  const action = useLearningAction((status: ExceptionStatus) =>
    learningApi.exceptionStatus(id, status),
  );
  return (
    <Segmented
      size="sm"
      ariaLabel={t("statusAria")}
      value={value}
      onChange={(v) => {
        action.mutate(v);
        onChanged?.(v);
      }}
      options={EXCEPTION_STATUSES.map((s) => ({ value: s, label: te(s) }))}
    />
  );
}
