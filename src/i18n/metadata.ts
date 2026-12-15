import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { AppLocale } from "./routing";

type NavKey = "dashboard" | "lessons" | "vocabulary" | "grammar" | "exceptions" | "practice" | "resources" | "statistics";

/** Sahifa sarlavhasi joriy tilda (nav.<key> yoki to'g'ridan-to'g'ri berilgan funksiya orqali). */
export function navTitle(key: NavKey) {
  return async ({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> => {
    const t = await getTranslations({ locale: (await params).locale as AppLocale, namespace: "nav" });
    return { title: t(key) };
  };
}
