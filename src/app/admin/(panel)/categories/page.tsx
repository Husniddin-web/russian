import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "Kategoriyalar — admin" };

export default function Page() {
  return <ComingSoon title="Kategoriyalar" description="Qo'shish, tahrirlash, o'chirish, qidirish va filtrlash." />;
}
