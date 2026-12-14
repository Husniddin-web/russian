import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/features/admin/login-form";

export const metadata: Metadata = { title: "Admin panelga kirish" };

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="mx-auto mb-4 flex size-11 items-center justify-center rounded-xl bg-primary text-base font-bold text-white">
            Рус
          </span>
          <h1 className="text-xl font-semibold">Admin panelga kirish</h1>
          <p className="mt-1 text-sm text-muted">Kontentni boshqarish uchun tizimga kiring</p>
        </div>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
