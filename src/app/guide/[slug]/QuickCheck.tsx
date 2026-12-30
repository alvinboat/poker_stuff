"use client";
import Link from "next/link";
import { useState } from "react";
import { QuestionSet } from "@/components/QuestionSet";
import { drillTitle, type Chapter, type DrillId } from "@/content/titles";
import { makeQuestion } from "@/drills/generate";
import type { Question } from "@/drills/question";
import { recordQuestion } from "@/drills/schedule";
import { pick, seededRng, shuffle } from "@/engine/rng";
import { updateProgress } from "@/storage/useProgress";

const LENGTH = 10;
const PASS = 0.7;

/** The chapter's own questions plus freshly dealt ones from its drills. */
export function QuickCheck({ chapter, questions, next }: { chapter: Chapter; questions: Question[]; next: Chapter | null }) {
  const [set, setSet] = useState<Question[] | null>(null);
  const start = () => {
    const rng = seededRng(Date.now());
    const extra = !chapter.drills.length ? [] : Array.from({ length: Math.max(0, LENGTH - questions.length) }, () => makeQuestion(pick(rng, chapter.drills) as DrillId, rng));
    setSet([...shuffle(rng, [...questions]), ...extra]);
  };
  const finish = (score: number | null) =>
    updateProgress((p) => {
      const best = Math.max(p.lessons[chapter.slug]?.check ?? -1, score ?? -1);
      return { ...p, welcomed: true, lessons: { ...p.lessons, [chapter.slug]: { done: true, check: best < 0 ? null : best } } };
    });

  return (
    <section className="check">
      <h2>Quick check</h2>
      {!set ? (
        <>
          <p>Ten questions. Whatever you score, the next chapter stays open.</p>
          <div className="row">
            <button type="button" className="primary" onClick={start}>Start the check</button>
            <Link href={next ? `/guide/${next.slug}` : "/play"} onClick={() => finish(null)}>{next ? `Skip it and go to ${next.title}` : "Skip it and play a mock game"}</Link>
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
                ? <p>A little practice would help here. {chapter.drills.length ? <>Try the <Link href={`/drills/${chapter.drills[0]}`}>{drillTitle(chapter.drills[0])}</Link> drill, or take the check again.</> : "Read the chapter once more, then take the check again."} What you missed will come back in your daily mix.</p>
                : <p>That's a solid result.</p>}
              <div className="row">
                {next ? <Link className="button primary" href={`/guide/${next.slug}`}>Next: {next.title}</Link> : <Link className="button primary" href="/play">Play a mock game</Link>}
                <button type="button" onClick={start}>Take it again</button>
              </div>
            </>
          )}
        />
      )}
    </section>
  );
}
