import type { Metadata } from "next";
import Link from "next/link";
import { readPage } from "@/content/lessons";

export const metadata: Metadata = { title: "Hand by hand" };

export default function Page() {
  return (
    <div className="page">
      <p className="margin"><Link href="/guide">Guide</Link></p>
      <h1>Hand by hand</h1>
      <p className="lead">What to do with the cards you have, and what it probably means when somebody does that. For looking up, after you’ve read the days it points to.</p>
      <div className="prose" dangerouslySetInnerHTML={{ __html: readPage("hands") }} />
    </div>
  );
}
