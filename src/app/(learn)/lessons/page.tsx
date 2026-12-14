import type { Metadata } from "next";
import { LessonsList } from "@/features/lessons/lessons-list";

export const metadata: Metadata = { title: "Darslar" };

export default function Page() {
  return <LessonsList />;
}
