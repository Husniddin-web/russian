import { navTitle } from "@/i18n/metadata";
import { VocabularyView } from "@/features/vocabulary/vocabulary-view";

export const generateMetadata = navTitle("vocabulary");

export default function Page() {
  return <VocabularyView />;
}
