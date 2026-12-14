"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { KeyRound, Loader2, Pencil, Plus, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state";
import { toast } from "@/components/ui/toast";
import { apiFetch } from "@/lib/api-client";
import type { UserRow } from "@/server/users";

const dateFmt = new Intl.DateTimeFormat("ru-RU", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Tashkent" });

type FormState = { mode: "create" } | { mode: "edit"; user: UserRow };

function UserForm({ state, onClose }: { state: FormState; onClose: () => void }) {
  const queryClient = useQueryClient();
  const editing = state.mode === "edit" ? state.user : null;
  const [username, setUsername] = useState("");
  const [name, setName] = useState(editing?.name ?? "");
  const [password, setPassword] = useState("");

  const save = useMutation({
    mutationFn: () =>
      editing
        ? apiFetch(`/api/admin/users/${editing.id}`, {
            method: "PATCH",
            body: JSON.stringify({ name, ...(password ? { password } : {}) }),
          })
        : apiFetch("/api/admin/users", { method: "POST", body: JSON.stringify({ username, name, password }) }),
    onSuccess: () => {
      toast.success(editing ? "Saqlandi" : "Foydalanuvchi yaratildi");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      onClose();
    },
  });

  const details = (save.error as { details?: Record<string, string[]> } | null)?.details;
  const fieldError = (f: string) => details?.[f]?.[0];

  return (
    <Sheet
      open
      onClose={onClose}
      title={editing ? `@${editing.username}` : "Yangi foydalanuvchi"}
      description={editing ? "Ismni yoki parolni o'zgartiring. Parol o'zgarsa, foydalanuvchi qayta kirishi kerak." : "O'quvchi shu login va parol bilan saytga kiradi."}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Bekor qilish
          </Button>
          <Button onClick={() => save.mutate()} disabled={save.isPending}>
            {save.isPending && <Loader2 className="animate-spin" />}
            Saqlash
          </Button>
        </div>
      }
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate();
        }}
      >
        {!editing && (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="u-username">Login</Label>
            <Input id="u-username" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="off" />
            {fieldError("username") && <p className="text-xs text-danger">{fieldError("username")}</p>}
          </div>
        )}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="u-name">Ism</Label>
          <Input id="u-name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="u-password">{editing ? "Yangi parol (ixtiyoriy)" : "Parol"}</Label>
          <Input id="u-password" type="text" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
          {fieldError("password") && <p className="text-xs text-danger">{fieldError("password")}</p>}
        </div>
        {save.isError && !details && <p className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">{save.error.message}</p>}
        <button type="submit" className="hidden" />
      </form>
    </Sheet>
  );
}

export function UsersManager() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<FormState | null>(null);
  const [toDelete, setToDelete] = useState<UserRow | null>(null);

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => apiFetch<UserRow[]>("/api/admin/users"),
  });

  const toggle = useMutation({
    mutationFn: (u: UserRow) => apiFetch(`/api/admin/users/${u.id}`, { method: "PATCH", body: JSON.stringify({ active: !u.active }) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-users"] }),
    onError: (e) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: (u: UserRow) => apiFetch(`/api/admin/users/${u.id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("O'chirildi");
      setToDelete(null);
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <>
      <PageHeader
        title="Foydalanuvchilar"
        description="O'quvchilar akkauntlari. Har bir o'quvchining progressi, mashqlari va statistikasi alohida saqlanadi."
        actions={
          <Button onClick={() => setForm({ mode: "create" })}>
            <Plus /> Yangi foydalanuvchi
          </Button>
        }
      />
      <Card className="overflow-hidden">
        {isPending ? (
          <div className="flex flex-col gap-2 p-4">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        ) : data.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Hali foydalanuvchi yo'q"
            description="Birinchi o'quvchi uchun login va parol yarating."
            action={
              <Button onClick={() => setForm({ mode: "create" })}>
                <Plus /> Yangi foydalanuvchi
              </Button>
            }
          />
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-subtle text-left text-xs text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Foydalanuvchi</th>
                <th className="hidden px-4 py-3 font-medium md:table-cell">Yodlangan so&apos;zlar</th>
                <th className="hidden px-4 py-3 font-medium md:table-cell">O&apos;yinlar</th>
                <th className="hidden px-4 py-3 font-medium lg:table-cell">Oxirgi kirish</th>
                <th className="px-4 py-3 font-medium">Holat</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {data.map((u) => (
                <tr key={u.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">
                    <div className="font-medium text-heading">{u.name || u.username}</div>
                    <div className="text-xs text-muted">@{u.username}</div>
                  </td>
                  <td className="hidden px-4 py-3 md:table-cell">{u.learnedWords}</td>
                  <td className="hidden px-4 py-3 md:table-cell">{u.sessions}</td>
                  <td className="hidden px-4 py-3 text-muted lg:table-cell">
                    {u.lastLoginAt ? dateFmt.format(new Date(u.lastLoginAt)) : "Hali kirmagan"}
                  </td>
                  <td className="px-4 py-3">
                    <button type="button" onClick={() => toggle.mutate(u)} disabled={toggle.isPending} title="Holatni almashtirish">
                      {u.active ? <Badge variant="primary">Faol</Badge> : <Badge>Bloklangan</Badge>}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" aria-label="Tahrirlash" onClick={() => setForm({ mode: "edit", user: u })}>
                        <Pencil className="size-4" />
                      </Button>
                      <Button variant="ghost" size="icon" aria-label="Parolni almashtirish" onClick={() => setForm({ mode: "edit", user: u })}>
                        <KeyRound className="size-4" />
                      </Button>
                      <Button variant="ghost" size="icon" aria-label="O'chirish" onClick={() => setToDelete(u)}>
                        <Trash2 className="size-4 text-danger" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {form && <UserForm key={form.mode === "edit" ? form.user.id : "new"} state={form} onClose={() => setForm(null)} />}
      <ConfirmDialog
        open={!!toDelete}
        title="Foydalanuvchini o'chirish"
        description={toDelete ? `@${toDelete.username} va uning barcha progressi, statistikasi o'chiriladi. Bu amalni qaytarib bo'lmaydi.` : ""}
        confirmLabel="O'chirish"
        danger
        pending={remove.isPending}
        onConfirm={() => toDelete && remove.mutate(toDelete)}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
