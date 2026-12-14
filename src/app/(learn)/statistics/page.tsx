import type { Metadata } from "next";
import { StatisticsView } from "@/features/statistics/statistics-view";

export const metadata: Metadata = { title: "Statistika" };

export default function Page() {
  return <StatisticsView />;
}
