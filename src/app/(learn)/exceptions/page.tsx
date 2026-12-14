import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "Istisnolar" };

export default function Page() {
  return <ComingSoon title="Istisnolar" description="Grammatik istisnolarni yodlash uchun alohida bo'lim." />;
}
