import { notFound } from "next/navigation";
import { PracticeSession } from "@/features/practice/practice-session";
import { PRACTICE_MODES, type PracticeMode } from "@/types/practice";

export default async function Page({ params }: PageProps<"/[locale]/practice/[mode]">) {
  const { mode } = await params;
  if (!PRACTICE_MODES.includes(mode as PracticeMode)) notFound();
  return <PracticeSession mode={mode as PracticeMode} />;
}
