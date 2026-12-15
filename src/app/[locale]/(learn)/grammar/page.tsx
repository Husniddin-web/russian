import { navTitle } from "@/i18n/metadata";
import { GrammarList } from "@/features/grammar/grammar-list";

export const generateMetadata = navTitle("grammar");

export default function Page() {
  return <GrammarList />;
}
