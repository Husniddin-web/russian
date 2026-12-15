"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, PackagePlus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { apiFetch } from "@/lib/api-client";

type Result = { label: string; created: number; skipped: number; failed: number; errors: string[] }[];

export function StarterPackButton() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const run = useMutation({
    mutationFn: () => apiFetch<Result>("/api/admin/starter", { method: "POST" }),
    onSuccess: (res) => {
      setOpen(false);
      toast.success(res.map((r) => `${r.label}: +${r.created}`).join(", "));
      const failed = res.flatMap((r) => r.errors);
      if (failed.length) toast.error(failed.slice(0, 3).join("; "));
      queryClient.invalidateQueries();
    },
    onError: (e) => toast.error(e.message),
  });
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)} disabled={run.isPending} title="Boshlang'ich to'plam (A0–A1)">
        {run.isPending ? <Loader2 className="animate-spin" /> : <PackagePlus />}
        To&apos;plam
      </Button>
      <ConfirmDialog
        open={open}
        title="Boshlang'ich to'plamni qo'shish"
        description="4 ta grammatika mavzusi, 3 ta istisno, 65 ta so'z (ot, sifat, fe'l) va 4 ta dars qo'shiladi. Bazada borlari o'tkazib yuboriladi."
        confirmLabel="Qo'shish"
        pending={run.isPending}
        onConfirm={() => run.mutate()}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}
