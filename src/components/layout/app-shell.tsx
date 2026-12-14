"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { adminNav, learnerNav, type NavItem } from "./nav";

const VARIANTS = {
  learn: { items: learnerNav, subtitle: "O'rganish platformasi", exactRoot: undefined },
  admin: { items: adminNav, subtitle: "Admin panel", exactRoot: "/admin" },
} as const;

function isActive(pathname: string, href: string, exact: boolean) {
  return exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({ items, exactRoot }: { items: NavItem[]; exactRoot?: string }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-0.5">
      {items.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href, href === exactRoot);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
              active ? "bg-primary-soft text-primary" : "text-foreground hover:bg-subtle hover:text-heading",
            )}
          >
            <Icon className="size-[18px]" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function Brand({ subtitle }: { subtitle: string }) {
  return (
    <Link href="/dashboard" className="flex items-center gap-2.5 px-3">
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-white">
        Рус
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-[15px] font-semibold text-heading">Rus tili</span>
        <span className="text-xs text-muted">{subtitle}</span>
      </span>
    </Link>
  );
}

export function AppShell({
  variant,
  footer,
  children,
}: {
  variant: keyof typeof VARIANTS;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { items, subtitle, exactRoot } = VARIANTS[variant];
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Sahifa o'zgarganda mobil menyuni yopish.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOpen(false), [pathname]);

  const sidebar = (
    <div className="flex h-full flex-col gap-6 px-3 py-5">
      <Brand subtitle={subtitle} />
      <div className="flex-1 overflow-y-auto">
        <NavLinks items={items} exactRoot={exactRoot} />
      </div>
      {footer}
    </div>
  );

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-border bg-surface lg:block">{sidebar}</aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-surface px-4 lg:hidden">
        <Brand subtitle={subtitle} />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex size-10 items-center justify-center rounded-lg hover:bg-subtle"
          aria-label="Menyuni ochish"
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
              aria-label="Menyuni yopish"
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
