import type { Metadata } from "next";
import { ResourceManager } from "@/features/admin/resources/resource-manager";

export const metadata: Metadata = { title: "Istisnolar — admin" };

export default function Page() {
  return <ResourceManager resource="exceptions" />;
}
