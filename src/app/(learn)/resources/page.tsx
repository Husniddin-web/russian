import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "Manbalar" };

export default function Page() {
  return <ComingSoon title="Manbalar" description="Foydali saytlar, videolar, lug'atlar va kitoblar." />;
}
