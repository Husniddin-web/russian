import { LessonDetail } from "@/features/lessons/lesson-detail";

export default async function Page({ params }: PageProps<"/[locale]/lessons/[slug]">) {
  const { slug } = await params;
  return <LessonDetail slug={slug} />;
}
