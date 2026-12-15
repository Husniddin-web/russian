import { navTitle } from "@/i18n/metadata";
import { LessonsList } from "@/features/lessons/lessons-list";

export const generateMetadata = navTitle("lessons");

export default function Page() {
  return <LessonsList />;
}
