import { navTitle } from "@/i18n/metadata";
import { ResourcesView } from "@/features/resources/resources-view";

export const generateMetadata = navTitle("resources");

export default function Page() {
  return <ResourcesView />;
}
