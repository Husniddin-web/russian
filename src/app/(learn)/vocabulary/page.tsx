import type { Metadata } from "next";
import { VocabularyView } from "@/features/vocabulary/vocabulary-view";

export const metadata: Metadata = { title: "Lug'at" };

export default function Page() {
  return <VocabularyView />;
}
