import type { Metadata } from "next";
import Link from "next/link";
import { ChartsView } from "./ChartsView";

export const metadata: Metadata = { title: "Starting-hand charts" };

export default function Page() {
  return (
    <div className="page">
      <p className="margin"><Link href="/guide">Guide</Link></p>
      <h1>Starting-hand charts</h1>
      <ChartsView />
    </div>
  );
}
