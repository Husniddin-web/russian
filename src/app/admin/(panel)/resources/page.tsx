import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "Manbalar — admin" };

export default function Page() {
  return <ComingSoon title="Manbalar" description="Qo'shish, tahrirlash, o'chirish, qidirish va filtrlash." />;
}
