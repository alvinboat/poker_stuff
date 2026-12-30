"use client";
import Link from "next/link";
import { useState } from "react";
import { QuestionSet } from "@/components/QuestionSet";
import { dayOf, drillTitle, type Chapter, type DrillId } from "@/content/titles";
import { makeQuestion } from "@/drills/generate";
import type { Question } from "@/drills/question";
import { recordQuestion } from "@/drills/schedule";
import { pick, seededRng, shuffle } from "@/engine/rng";
import { browserStore } from "@/storage/progress";
import { updateProgress } from "@/storage/useProgress";

const LENGTH = 10;
/** Freshly dealt questions among the ten, when the day has a drill. */
const FRESH = 2;
const PASS = 0.7;

/** Ten questions: some of the day's own, drawn afresh each time, plus a couple dealt by its drills. */
export function QuickCheck({ chapter, questions, next }: { chapter: Chapter; questions: Question[]; next: Chapter | null }) {
  const [set, setSet] = useState<Question[] | null>(null);
  const start = () => {
    const rng = seededRng(Date.now());
    const missed = new Set(browserStore.load().progress.missed);
    const fresh = chapter.drills.length ? Array.from({ length: FRESH }, () => makeQuestion(pick(rng, chapter.drills) as DrillId, rng)) : [];
    // Anything missed last time comes first, so a retake covers it.
    const own = shuffle(rng, [...questions]).sort((a, b) => Number(missed.has(b.id!)) - Number(missed.has(a.id!))).slice(0, LENGTH - fresh.length);
    setSet([...shuffle(rng, own), ...fresh]);
  };
  const finish = (score: number | null) =>
    updateProgress((p) => {
      const best = Math.max(p.lessons[chapter.slug]?.check ?? -1, score ?? -1);
      return { ...p, welcomed: true, lessons: { ...p.lessons, [chapter.slug]: { done: true, check: best < 0 ? null : best } } };
    });
  const onward = next ? { href: `/guide/${next.slug}`, name: `Day ${dayOf(next.slug)}: ${next.title}` } : { href: "/play", name: "Play a mock game" };

  return (
    <section className="check" id="check">
      <h2>Quick check</h2>
      {!set ? (
        <>
          <p>Ten questions, different each time. Whatever you score, the next day stays open.</p>
          <div className="row">
            <button type="button" className="primary" onClick={start}>Start the check</button>
            <Link href={onward.href} onClick={() => finish(null)}>Skip it and go to {onward.name}</Link>
          </div>
        </>
      ) : (
        <QuestionSet
          key={set[0].text + set.length + set[set.length - 1].explain} questions={set}
          onAnswer={(q, ok) => updateProgress((p) => recordQuestion(p, q, ok, Date.now()))}
          onDone={(right) => finish(right / set.length)}
          end={(right) => (
            <>
              <p className="score"><strong>{right} of {set.length}</strong></p>
              {right / set.length < PASS
                ? <p>A little more work would help here. {chapter.drills.length ? <>Try the <Link href={`/drills/${chapter.drills[0]}`}>{drillTitle(chapter.drills[0])}</Link> drill, or take the check again.</> : "Read the lesson once more, then take the check again."} What you missed will come back in your warm-ups.</p>
                : <p>That's a solid result.{right < set.length && " What you missed will come back in your warm-ups."}</p>}
              <div className="row">
                {right / set.length < PASS && <button type="button" className="primary" onClick={() => window.scrollTo({ top: 0 })}>Read the lesson again</button>}
                <button type="button" onClick={start}>Take the check again</button>
                <Link className={right / set.length < PASS ? "" : "button primary"} href={onward.href}>{next ? `Next, ${onward.name}` : onward.name}</Link>
              </div>
            </>
          )}
        />
      )}
    </section>
  );
}
