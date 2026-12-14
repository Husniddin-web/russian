import type { Metadata } from "next";
import { GrammarList } from "@/features/grammar/grammar-list";

export const metadata: Metadata = { title: "Grammatika" };

export default function Page() {
  return <GrammarList />;
}
