"use client";

import { useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useTransition } from "react";
import { apiFetch } from "@/lib/api-client";

export function UserMenu({ name, username }: { name: string; username: string }) {
  const t = useTranslations("auth");
  const router = useRouter();
  const queryClient = useQueryClient();
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-3 border-t border-border px-3 pt-4">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold uppercase text-primary">
        {name.slice(0, 1)}
      </span>
      <span className="flex min-w-0 flex-1 flex-col leading-tight">
        <span className="truncate text-sm font-medium text-heading">{name}</span>
        <span className="truncate text-xs text-muted">@{username}</span>
      </span>
      <button
        type="button"
        disabled={pending}
        aria-label={t("logout")}
        title={t("logout")}
        onClick={() =>
          startTransition(async () => {
            await apiFetch("/api/auth/logout?who=user", { method: "POST" }).catch(() => null);
            queryClient.clear();
            router.replace("/login");
            router.refresh();
          })
        }
        className="flex size-9 items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-heading disabled:opacity-50"
      >
        <LogOut className="size-4" />
      </button>
    </div>
  );
}
