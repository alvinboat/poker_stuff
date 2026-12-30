"use client";
import Link from "next/link";
import { useProgress } from "@/storage/useProgress";

/** The way into the day's practice table, with the result so far. */
export function PracticeLink({ slug, kind, brief, count, goal, guided }: { slug: string; kind: "spots" | "quiz" | "game"; brief: string; count: number; goal: number; guided: boolean }) {
  const p = useProgress()?.practice[slug];
  const best = p?.best ?? null;
  const passed = best !== null && best >= goal / count - 1e-9;
  return (
    <section className="practice-link" id="practice">
      <h2>{kind === "game" ? "Course game" : "Practice table"}</h2>
      <p>{brief}</p>
      <div className="row">
        <Link className="button primary" href={`/practice/${slug}`}>{p?.partial ? "Carry on" : best !== null ? "Play again" : kind === "game" ? "Go to the game" : "Go to the practice table"}</Link>
        <span className="muted">
          {p?.partial ? `${p.partial.hands} of ${count} hands played`
            : best === null ? guided ? `${count} hands, no score` : kind === "game" ? `${count} hands` : `Goal: ${goal} of ${count}`
            : guided ? "Done" : `Best: ${kind === "game" ? `${Math.round(best * 100)}% good or close` : `${Math.round(best * count)} of ${count}`}${passed ? ", goal reached" : ""}`}
        </span>
      </div>
    </section>
  );
}
