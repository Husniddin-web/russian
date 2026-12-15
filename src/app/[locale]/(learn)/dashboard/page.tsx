import { navTitle } from "@/i18n/metadata";
import { DashboardView } from "@/features/dashboard/dashboard-view";

export const generateMetadata = navTitle("dashboard");

export default function DashboardPage() {
  return <DashboardView />;
}
