import { navTitle } from "@/i18n/metadata";
import { ExceptionDetail } from "@/features/exceptions/exception-detail";

export const generateMetadata = navTitle("exceptions");

export default async function Page({
  params,
}: PageProps<"/[locale]/exceptions/[id]">) {
  const { id } = await params;
  return <ExceptionDetail id={id} />;
}
