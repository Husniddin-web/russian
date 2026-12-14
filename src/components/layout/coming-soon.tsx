import { Construction } from "lucide-react";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/state";
import { PageHeader } from "./page-header";

/** Hali qurilmagan bo'limlar uchun vaqtinchalik sahifa. */
export function ComingSoon({ title, description }: { title: string; description: string }) {
  return (
    <>
      <PageHeader title={title} description={description} />
      <Card>
        <EmptyState
          icon={Construction}
          title="Bu bo'lim tayyorlanmoqda"
          description="Bo'lim keyingi bosqichda qo'shiladi. Kontentni admin panel orqali kiritasiz."
        />
      </Card>
    </>
  );
}
