import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "Statistika" };

export default function Page() {
  return <ComingSoon title="Statistika" description="O'qish faolligingiz va natijalaringiz." />;
}
