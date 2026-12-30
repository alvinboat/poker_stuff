import type { Metadata } from "next";
import { ReviewView } from "./ReviewView";

export const metadata: Metadata = { title: "Game review" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <ReviewView id={(await params).id} />;
}
