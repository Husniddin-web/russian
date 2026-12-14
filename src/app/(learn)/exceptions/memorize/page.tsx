import type { Metadata } from "next";
import { MemorizeSession } from "@/features/exceptions/memorize-session";

export const metadata: Metadata = { title: "Istisnolarni yodlash" };

export default function Page() {
  return <MemorizeSession />;
}
