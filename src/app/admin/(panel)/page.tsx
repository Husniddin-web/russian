import type { Metadata } from "next";
import { AdminOverview } from "@/features/admin/admin-overview";

export const metadata: Metadata = { title: "Admin panel" };

export default function AdminPage() {
  return <AdminOverview />;
}
