"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import { create } from "zustand";
import { cn } from "@/lib/utils";

type Toast = { id: number; message: string; kind: "success" | "error" };

const useToastStore = create<{ toasts: Toast[]; push: (t: Omit<Toast, "id">) => void; remove: (id: number) => void }>(
  (set) => ({
    toasts: [],
    push: (t) => {
      const id = Date.now() + Math.random();
      set((s) => ({ toasts: [...s.toasts, { ...t, id }] }));
      setTimeout(() => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })), 3500);
    },
    remove: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
  }),
);

export const toast = {
  success: (message: string) => useToastStore.getState().push({ message, kind: "success" }),
  error: (message: string) => useToastStore.getState().push({ message, kind: "error" }),
};

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  const remove = useToastStore((s) => s.remove);
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[70] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0" aria-live="polite">
      {toasts.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => remove(t.id)}
          className="pointer-events-auto flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-left text-sm text-heading shadow-sm"
        >
          {t.kind === "success" ? (
            <CheckCircle2 className="size-5 shrink-0 text-success" />
          ) : (
            <XCircle className={cn("size-5 shrink-0 text-danger")} />
          )}
          {t.message}
        </button>
      ))}
    </div>
  );
}
