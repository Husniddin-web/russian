import type { Metadata } from "next";
import { SeedCategoriesButton } from "@/features/admin/seed-categories-button";
import { ResourceManager } from "@/features/admin/resources/resource-manager";

export const metadata: Metadata = { title: "Kategoriyalar — admin" };

export default function Page() {
  return <ResourceManager resource="categories" extraActions={<SeedCategoriesButton />} />;
}
