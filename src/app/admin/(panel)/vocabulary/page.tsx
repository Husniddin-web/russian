import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "Lug'at — admin" };

export default function Page() {
  return <ComingSoon title="Lug'at" description="Qo'shish, tahrirlash, o'chirish, qidirish va filtrlash." />;
}
