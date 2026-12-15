import { GrammarDetail } from "@/features/grammar/grammar-detail";

export default async function Page({ params }: PageProps<"/[locale]/grammar/[slug]">) {
  const { slug } = await params;
  return <GrammarDetail slug={slug} />;
}
