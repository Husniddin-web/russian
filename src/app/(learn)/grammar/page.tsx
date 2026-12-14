import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "Grammatika" };

export default function Page() {
  return <ComingSoon title="Grammatika" description="Rus tili grammatikasi mavzular bo'yicha tartiblangan." />;
}
