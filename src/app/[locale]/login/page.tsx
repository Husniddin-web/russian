import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { LanguageSwitcher } from "@/components/learn/language-switcher";
import { LoginForm } from "@/features/admin/login-form";
import { redirect } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getLearner } from "@/lib/learner";

export async function generateMetadata({ params }: PageProps<"/[locale]/login">): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale as AppLocale, namespace: "auth" });
  return { title: t("signIn") };
}

export default async function LoginPage({ params }: PageProps<"/[locale]/login">) {
  const locale = (await params).locale as AppLocale;
  if (await getLearner()) return redirect({ href: "/dashboard", locale });
  const t = await getTranslations({ locale, namespace: "auth" });

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-12">
      <Suspense>
        <LanguageSwitcher className="absolute right-4 top-4" />
      </Suspense>
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="mx-auto mb-4 flex size-11 items-center justify-center rounded-xl bg-primary text-base font-bold text-white">
            Рус
          </span>
          <h1 className="text-xl font-semibold">{t("title")}</h1>
          <p className="mt-1 text-sm text-muted">{t("subtitle")}</p>
        </div>
        <Suspense>
          <LoginForm kind="user" />
        </Suspense>
      </div>
    </div>
  );
}
