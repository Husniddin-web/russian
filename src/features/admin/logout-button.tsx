"use client";

import { ExternalLink, LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { apiFetch } from "@/lib/api-client";

export function LogoutButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-1 border-t border-border pt-4">
      <Link
        href="/dashboard"
        className="flex h-9 items-center gap-3 rounded-lg px-3 text-sm text-foreground hover:bg-subtle"
      >
        <ExternalLink className="size-4" />
        Saytga o&apos;tish
      </Link>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            await apiFetch("/api/auth/logout", { method: "POST" }).catch(() => null);
            router.replace("/admin/login");
            router.refresh();
          })
        }
        className="flex h-9 items-center gap-3 rounded-lg px-3 text-sm text-foreground hover:bg-subtle disabled:opacity-50"
      >
        <LogOut className="size-4" />
        Chiqish
      </button>
    </div>
  );
}
