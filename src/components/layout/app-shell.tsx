"use client";

import { Menu, X } from "lucide-react";
import NextLink from "next/link";
import { usePathname as useNextPathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Suspense, useEffect, useState } from "react";
import { LanguageSwitcher } from "@/components/learn/language-switcher";
import { Link as LocaleLink, usePathname as useLocalePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { adminNav, learnerNav } from "./nav";

type Variant = "learn" | "admin";

function isActive(pathname: string, href: string, exact: boolean) {
  return exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

const linkClass = (active: boolean) =>
  cn(
    "flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
    active ? "bg-primary-soft text-primary" : "text-foreground hover:bg-subtle hover:text-heading",
  );

/** O'quvchi menyusi: til prefiksini saqlaydigan havolalar. */
function LearnLinks() {
  const t = useTranslations("nav");
  const pathname = useLocalePathname();
  return (
    <nav className="flex flex-col gap-0.5">
      {learnerNav.map(({ href, key, icon: Icon }) => {
        const active = isActive(pathname, href, false);
        return (
          <LocaleLink key={href} href={href} aria-current={active ? "page" : undefined} className={linkClass(active)}>
            <Icon className="size-[18px]" />
            {t(key)}
          </LocaleLink>
        );
      })}
    </nav>
  );
}

/** Admin menyusi: tilsiz /admin manzillari. */
function AdminLinks() {
  const pathname = useNextPathname();
  return (
    <nav className="flex flex-col gap-0.5">
      {adminNav.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href, href === "/admin");
        return (
          <NextLink key={href} href={href} aria-current={active ? "page" : undefined} className={linkClass(active)}>
            <Icon className="size-[18px]" />
            {label}
          </NextLink>
        );
      })}
    </nav>
  );
}

function Brand({ variant }: { variant: Variant }) {
  const t = useTranslations("nav");
  const inner = (
    <>
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-white">Рус</span>
      <span className="flex flex-col leading-tight">
        <span className="text-[15px] font-semibold text-heading">{t("brand")}</span>
        <span className="text-xs text-muted">{variant === "admin" ? "Admin panel" : t("subtitle")}</span>
      </span>
    </>
  );
  return variant === "admin" ? (
    <NextLink href="/admin" className="flex items-center gap-2.5 px-3">
      {inner}
    </NextLink>
  ) : (
    <LocaleLink href="/dashboard" className="flex items-center gap-2.5 px-3">
      {inner}
    </LocaleLink>
  );
}

export function AppShell({ variant, footer, children }: { variant: Variant; footer?: React.ReactNode; children: React.ReactNode }) {
  const t = useTranslations("nav");
  const [open, setOpen] = useState(false);
  const pathname = useNextPathname();

  // Sahifa o'zgarganda mobil menyuni yopish.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOpen(false), [pathname]);

  const sidebar = (
    <div className="flex h-full flex-col gap-6 px-3 py-5">
      <Brand variant={variant} />
      <div className="flex-1 overflow-y-auto">{variant === "admin" ? <AdminLinks /> : <LearnLinks />}</div>
      {variant === "learn" && (
        <Suspense>
          <LanguageSwitcher className="mx-3" />
        </Suspense>
      )}
      {footer}
    </div>
  );

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-border bg-surface lg:block">{sidebar}</aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-surface px-4 lg:hidden">
        <Brand variant={variant} />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex size-10 items-center justify-center rounded-lg hover:bg-subtle"
          aria-label={t("openMenu")}
        >
          <Menu className="size-5" />
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-heading/30" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-surface">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-3 top-4 flex size-9 items-center justify-center rounded-lg hover:bg-subtle"
              aria-label={t("closeMenu")}
            >
              <X className="size-5" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">{children}</main>
    </div>
  );
}
