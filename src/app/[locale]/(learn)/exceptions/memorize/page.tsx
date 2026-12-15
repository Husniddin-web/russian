import { navTitle } from "@/i18n/metadata";
import { MemorizeSession } from "@/features/exceptions/memorize-session";

export const generateMetadata = navTitle("exceptions");

export default function Page() {
  return <MemorizeSession />;
}
