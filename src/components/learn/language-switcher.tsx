"use client";

import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

const SHORT: Record<AppLocale, string> = { uz: "UZ", ru: "RU" };
const NAME: Record<AppLocale, string> = { uz: "O'zbekcha", ru: "Русский" };

/** UZ | RU almashtirgich: joriy sahifada qolib, faqat til prefiksini o'zgartiradi. */
export function LanguageSwitcher({ className }: { className?: string }) {
  const t = useTranslations("common");
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const search = useSearchParams();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const change = (next: AppLocale) => {
    if (next === locale) return;
    const qs = search.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { locale: next }));
  };

  return (
    <div
      role="radiogroup"
      aria-label={t("language")}
      className={cn("relative grid grid-cols-2 rounded-full border border-border bg-subtle p-0.5", pending && "opacity-70", className)}
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-surface shadow-[0_0_0_1px_var(--color-border)] transition-transform duration-300",
          locale === "ru" && "translate-x-full",
        )}
      />
      {routing.locales.map((l) => (
        <button
          key={l}
          type="button"
          role="radio"
          aria-checked={l === locale}
          title={NAME[l]}
          onClick={() => change(l)}
          className={cn(
            "relative z-10 h-7 rounded-full px-3 text-xs font-semibold tracking-wide transition-colors",
            l === locale ? "text-primary" : "text-muted hover:text-heading",
          )}
        >
          {SHORT[l]}
        </button>
      ))}
    </div>
  );
}
