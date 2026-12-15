import { navTitle } from "@/i18n/metadata";
import { PracticeHub } from "@/features/practice/practice-hub";

export const generateMetadata = navTitle("practice");

export default function Page() {
  return <PracticeHub />;
}
