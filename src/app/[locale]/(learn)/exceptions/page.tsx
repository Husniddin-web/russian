import { navTitle } from "@/i18n/metadata";
import { Suspense } from "react";
import { ExceptionsView } from "@/features/exceptions/exceptions-view";

export const generateMetadata = navTitle("exceptions");

export default function Page() {
  return (
    <Suspense>
      <ExceptionsView />
    </Suspense>
  );
}
