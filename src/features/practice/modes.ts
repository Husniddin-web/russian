import { Brain, Copy, Layers, ListChecks, Puzzle, Repeat, Type, Users, type LucideIcon } from "lucide-react";
import type { PracticeMode } from "@/types/practice";

export const MODE_INFO: Record<PracticeMode, { title: string; description: string; icon: LucideIcon }> = {
  flashcards: { title: "Kartochkalar", description: "Ruscha so'zni ko'ring, tarjimasini eslang", icon: Layers },
  translation: { title: "Tarjima o'yini", description: "O'zbekcha so'zning ruschasini yozing", icon: Type },
  multiple_choice: { title: "Test", description: "To'rt variantdan to'g'risini tanlang", icon: ListChecks },
  match_pairs: { title: "Juftlarni topish", description: "Ruscha so'zlarni tarjimasi bilan bog'lang", icon: Puzzle },
  fill_blank: { title: "Bo'sh joyni to'ldirish", description: "Gapdagi tushib qolgan so'zni yozing", icon: Copy },
  gender: { title: "Rod o'yini", description: "он, она yoki оно — qaysi biri?", icon: Users },
  exception_recall: { title: "Istisnolarni eslash", description: "Istisnolarni eslang va o'zingizni tekshiring", icon: Brain },
  reverse_cards: { title: "Teskari kartochkalar", description: "O'zbekcha so'zni ko'ring, ruschasini eslang", icon: Repeat },
};
