import type { Metadata } from "next";
import { ResourcesView } from "@/features/resources/resources-view";

export const metadata: Metadata = { title: "Manbalar" };

export default function Page() {
  return <ResourcesView />;
}
