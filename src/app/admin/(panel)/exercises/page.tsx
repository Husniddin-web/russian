import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "Mashqlar — admin" };

export default function Page() {
  return <ComingSoon title="Mashqlar" description="Qo'shish, tahrirlash, o'chirish, qidirish va filtrlash." />;
}
