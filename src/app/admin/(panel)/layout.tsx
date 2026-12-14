import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { LogoutButton } from "@/features/admin/logout-button";
import { isAdmin } from "@/lib/auth";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/admin/login");

  return (
    <AppShell variant="admin" footer={<LogoutButton />}>
      {children}
    </AppShell>
  );
}
