import type { Metadata } from "next";
import { PracticeHub } from "@/features/practice/practice-hub";

export const metadata: Metadata = { title: "Mashqlar" };

export default function Page() {
  return <PracticeHub />;
}
