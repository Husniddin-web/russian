"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/api-client";
import { loginSchema, type LoginInput } from "@/lib/validation/auth";

/** Admin (.env) va o'quvchi (admin yaratgan akkaunt) uchun umumiy kirish formasi. */
export function LoginForm({ kind = "admin" }: { kind?: "admin" | "user" }) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");
  // O'quvchi uchun manzil doim til prefiksi bilan (/uz/..., /ru/...).
  const home = kind === "admin" ? "/admin" : `/${locale}/dashboard`;
  const allowed =
    kind === "admin" ? next?.startsWith("/admin") : next?.startsWith("/") && !next.startsWith("//") && !next.startsWith("/admin");
  const redirectTo = next && allowed ? next : home;

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  });

  const login = useMutation({
    mutationFn: (values: LoginInput) =>
      apiFetch<{ success: boolean }>(kind === "admin" ? "/api/auth/login" : "/api/auth/user-login", { method: "POST", body: JSON.stringify(values) }),
    onSuccess: () => {
      router.replace(redirectTo);
      router.refresh();
    },
  });

  const { errors } = form.formState;

  return (
    <Card>
      <CardContent className="p-6">
        <form onSubmit={form.handleSubmit((v) => login.mutate(v))} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="username">{t("username")}</Label>
            <Input
              id="username"
              autoComplete="username"
              aria-invalid={!!errors.username}
              {...form.register("username")}
            />
            {errors.username && <p className="text-xs text-danger">{errors.username.message}</p>}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="password">{t("password")}</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              aria-invalid={!!errors.password}
              {...form.register("password")}
            />
            {errors.password && <p className="text-xs text-danger">{errors.password.message}</p>}
          </div>

          {login.isError && (
            <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
              {login.error.message}
            </p>
          )}

          <Button type="submit" size="lg" disabled={login.isPending} className="mt-2">
            {login.isPending && <Loader2 className="animate-spin" />}
            {t("submit")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
