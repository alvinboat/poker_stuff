import type { Metadata } from "next";
import Link from "next/link";
import { readPage } from "@/content/lessons";

export const metadata: Metadata = { title: "Odds and prices" };

export default function Page() {
  return (
    <div className="page">
      <p className="margin"><Link href="/guide">Guide</Link></p>
      <h1>Odds and prices</h1>
      <div className="prose" dangerouslySetInnerHTML={{ __html: readPage("odds") }} />
    </div>
  );
}
