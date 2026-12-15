import type { Metadata } from "next";
import { Suspense } from "react";
import { ExceptionsView } from "@/features/exceptions/exceptions-view";

export const metadata: Metadata = { title: "Istisnolar" };

export default function Page() {
  return (
    <Suspense>
      <ExceptionsView />
    </Suspense>
  );
}
