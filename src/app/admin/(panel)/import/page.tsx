import type { Metadata } from "next";
import { Suspense } from "react";
import { ImportView } from "@/features/admin/import/import-view";

export const metadata: Metadata = { title: "JSON import / eksport — admin" };

export default function Page() {
  return (
    <Suspense>
      <ImportView />
    </Suspense>
  );
}
