import { GrammarDetail } from "@/features/grammar/grammar-detail";

export default async function Page({ params }: PageProps<"/grammar/[slug]">) {
  const { slug } = await params;
  return <GrammarDetail slug={slug} />;
}
