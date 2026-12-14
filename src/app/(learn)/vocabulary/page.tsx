import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "Lug'at" };

export default function Page() {
  return <ComingSoon title="Lug'at" description="So'zlarni o'rganing, kartochkalar bilan takrorlang va qidiring." />;
}
