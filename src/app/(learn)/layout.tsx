import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { UserMenu } from "@/features/auth/user-menu";
import { getLearner } from "@/lib/learner";

export default async function LearnLayout({ children }: { children: React.ReactNode }) {
  const learner = await getLearner();
  if (!learner) redirect("/login");

  return (
    <AppShell variant="learn" footer={<UserMenu name={learner.name || learner.username} username={learner.username} />}>
      {children}
    </AppShell>
  );
}
