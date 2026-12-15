import { navTitle } from "@/i18n/metadata";
import { StatisticsView } from "@/features/statistics/statistics-view";

export const generateMetadata = navTitle("statistics");

export default function Page() {
  return <StatisticsView />;
}
