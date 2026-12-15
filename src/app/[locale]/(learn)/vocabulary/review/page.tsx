import { navTitle } from "@/i18n/metadata";
import { ReviewSession } from "@/features/vocabulary/review-session";

export const generateMetadata = navTitle("vocabulary");

export default function Page() {
  return <ReviewSession />;
}
