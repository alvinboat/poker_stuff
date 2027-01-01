import type { Metadata } from "next";
import Link from "next/link";
import { ChartsView } from "./ChartsView";

export const metadata: Metadata = { title: "Starting-hand charts" };

export default function Page() {
  return (
    <div className="page">
      <p className="margin"><Link href="/guide">Guide</Link></p>
      <h1>Starting-hand charts</h1>
      <p className="lead">What to do before the flop from every seat, with about 100 big blinds. Pick what has happened and where you sit.</p>
      <ChartsView />
    </div>
  );
}
