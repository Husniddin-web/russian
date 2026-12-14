import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "Mashqlar" };

export default function Page() {
  return <ComingSoon title="Mashqlar" description="O'yinlar va mashqlar orqali bilimingizni mustahkamlang." />;
}
