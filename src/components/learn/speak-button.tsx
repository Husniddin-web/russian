"use client";

import { Volume2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

/** Audio havolasi bo'lsa uni, bo'lmasa brauzerning ruscha ovozini ishlatadi. */
export function SpeakButton({ text, audioUrl, className }: { text: string; audioUrl?: string; className?: string }) {
  const t = useTranslations("common");
  const speak = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (audioUrl) {
      void new Audio(audioUrl).play().catch(() => undefined);
      return;
    }
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ru-RU";
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
  };
  return (
    <button
      type="button"
      onClick={speak}
      aria-label={t("listen")}
      title={t("listen")}
      className={cn("inline-flex size-9 items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-primary", className)}
    >
      <Volume2 className="size-[18px]" />
    </button>
  );
}
