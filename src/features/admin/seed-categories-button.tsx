"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ListPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { apiFetch } from "@/lib/api-client";

export function SeedCategoriesButton() {
  const queryClient = useQueryClient();
  const seed = useMutation({
    mutationFn: () => apiFetch<{ created: number }>("/api/admin/categories/seed", { method: "POST" }),
    onSuccess: (res) => {
      toast.success(res.created ? `${res.created} ta standart kategoriya qo'shildi` : "Standart kategoriyalar allaqachon bor");
      queryClient.invalidateQueries({ queryKey: ["admin-list", "categories"] });
      queryClient.invalidateQueries({ queryKey: ["ref-options", "categories"] });
    },
    onError: (e) => toast.error(e.message),
  });
  return (
    <Button variant="secondary" onClick={() => seed.mutate()} disabled={seed.isPending} title="Grammatika va istisno kategoriyalarini qo'shish">
      <ListPlus /> Standart kategoriyalar
    </Button>
  );
}
