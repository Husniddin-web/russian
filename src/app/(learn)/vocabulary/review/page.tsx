import type { Metadata } from "next";
import { ReviewSession } from "@/features/vocabulary/review-session";

export const metadata: Metadata = { title: "Takrorlash" };

export default function Page() {
  return <ReviewSession />;
}
