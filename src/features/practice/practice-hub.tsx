"use client";

import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import type { PracticeMode } from "@/types/practice";
import { EXCEPTION_GAMES, MODE_ICON, WORD_GAMES } from "./modes";

function ModeCard({ mode }: { mode: PracticeMode }) {
  const t = useTranslations("practice.modes");
  const tc = useTranslations("common");
  const Icon = MODE_ICON[mode];
  return (
    <Link href={`/practice/${mode}`} className="group block h-full">
      <Card className="flex h-full flex-col gap-4 rounded-2xl p-5 transition-all duration-200 group-hover:-translate-y-1 group-hover:border-primary/40 group-hover:shadow-[0_12px_28px_-14px_rgb(37_99_235/0.45)]">
        <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary transition-colors group-hover:bg-primary group-hover:text-white">
          <Icon className="size-5" />
        </span>
        <div>
          <h3 className="font-semibold">{t(mode)}</h3>
          <p className="mt-1 text-sm text-muted">{t(`${mode}Text`)}</p>
        </div>
        <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-primary">
          {tc("start")} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </span>
      </Card>
    </Link>
  );
}

export function PracticeHub() {
  const t = useTranslations("practice");
  return (
    <>
      <PageHeader title={t("title")} description={t("subtitle")} />
      <div className="flex flex-col gap-8">
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">{t("groupWords")}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WORD_GAMES.map((m) => (
              <ModeCard key={m} mode={m} />
            ))}
          </div>
        </section>
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">{t("groupExceptions")}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {EXCEPTION_GAMES.map((m) => (
              <ModeCard key={m} mode={m} />
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
