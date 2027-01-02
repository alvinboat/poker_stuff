import type { Metadata } from "next";
import Link from "next/link";
import { readPage } from "@/content/lessons";

export const metadata: Metadata = { title: "Hand by hand" };

export default function Page() {
  return (
    <div className="page">
      <p className="margin"><Link href="/guide">Guide</Link></p>
      <h1>Hand by hand</h1>
      <div className="prose" dangerouslySetInnerHTML={{ __html: readPage("hands") }} />
    </div>
  );
}
