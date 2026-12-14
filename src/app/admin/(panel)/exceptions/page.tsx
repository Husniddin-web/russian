import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "Istisnolar — admin" };

export default function Page() {
  return <ComingSoon title="Istisnolar" description="Qo'shish, tahrirlash, o'chirish, qidirish va filtrlash." />;
}
