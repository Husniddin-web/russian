import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/features/admin/login-form";
import { getLearner } from "@/lib/learner";

export const metadata: Metadata = { title: "Kirish" };

export default async function LoginPage() {
  if (await getLearner()) redirect("/dashboard");

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="mx-auto mb-4 flex size-11 items-center justify-center rounded-xl bg-primary text-base font-bold text-white">
            Рус
          </span>
          <h1 className="text-xl font-semibold">Rus tili platformasiga kirish</h1>
          <p className="mt-1 text-sm text-muted">Login va parolni admin beradi</p>
        </div>
        <Suspense>
          <LoginForm kind="user" />
        </Suspense>
      </div>
    </div>
  );
}
