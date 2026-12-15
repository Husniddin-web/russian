import { getLocale } from "next-intl/server";
import { AppShell } from "@/components/layout/app-shell";
import { UserMenu } from "@/features/auth/user-menu";
import { redirect } from "@/i18n/navigation";
import { getLearner } from "@/lib/learner";

export default async function LearnLayout({ children }: { children: React.ReactNode }) {
  const learner = await getLearner();
  if (!learner) return redirect({ href: "/login", locale: await getLocale() });

  return (
    <AppShell variant="learn" footer={<UserMenu name={learner.name || learner.username} username={learner.username} />}>
      {children}
    </AppShell>
  );
}
