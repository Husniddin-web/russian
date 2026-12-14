import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "Darslar" };

export default function Page() {
  return <ComingSoon title="Darslar" description="A0 dan B2 gacha bosqichma-bosqich o'quv yo'li." />;
}
