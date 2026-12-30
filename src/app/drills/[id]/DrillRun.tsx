"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { QuestionSet } from "@/components/QuestionSet";
import { CHAPTERS, drillTitle, type DrillId } from "@/content/titles";
import { loadChecks } from "@/drills/checks";
import { makeQuestion } from "@/drills/generate";
import { dailyMix } from "@/drills/mix";
import type { Question } from "@/drills/question";
import { recordQuestion } from "@/drills/schedule";
import { seededRng } from "@/engine/rng";
import { browserStore } from "@/storage/progress";
import { updateProgress } from "@/storage/useProgress";

const LENGTH = 10;

export function DrillRun({ id }: { id: string }) {
  const daily = id === "daily";
  const [round, setRound] = useState(0);
  const [set, setSet] = useState<Question[] | null>(null);
  // Questions are random, so they're made in the browser and not on the server.
  useEffect(() => {
    let live = true;
    const rng = seededRng(Date.now());
    if (!daily) setSet(Array.from({ length: LENGTH }, () => makeQuestion(id as DrillId, rng)));
    // The mix also brings back quick-check questions that were missed. It works without them if they can't be loaded.
    else void loadChecks().catch(() => []).then((checks) => live && setSet(dailyMix(browserStore.load().progress, Date.now(), rng, checks)));
    return () => { live = false; };
  }, [daily, id, round]);
  const chapters = CHAPTERS.filter((c) => c.drills.includes(id) || c.slug === id).slice(0, id === "starting-hands" ? 3 : 1);

  return (
    <div className="page drill">
      <p className="margin"><Link href="/drills">Drills</Link></p>
      <h1>{daily ? "Daily mix" : drillTitle(id)}</h1>
      {set?.length === 0 && <p>Your mix is empty until you finish a day of the guide. <Link href="/guide">Open the guide</Link> or <Link href="/drills">pick a drill</Link>.</p>}
      {set && set.length > 0 && (
        <QuestionSet
          key={round} questions={set}
          onAnswer={(q, ok) => updateProgress((p) => recordQuestion(p, q, ok, Date.now()))}
          end={(right) => (
            <>
              <p className="score"><strong>{right} of {set.length}</strong></p>
              <p>{right === set.length ? "All correct." : daily ? "The ones you missed will come back in a later mix." : right / set.length >= 0.7 ? "Good. The ones you missed will come back in your daily mix." : "This one needs more practice. It will come up more often in your daily mix."}</p>
              {!daily && chapters.length > 0 && right / set.length < 0.7 && (
                <p>Read again: {chapters.map((c, i) => <span key={c.slug}>{i > 0 && ", "}<Link href={`/guide/${c.slug}`}>{c.title}</Link></span>)}.</p>
              )}
              <div className="row">
                <button type="button" className="primary" onClick={() => { setSet(null); setRound(round + 1); }}>Go again</button>
                <Link className="button" href="/drills">Back to drills</Link>
              </div>
            </>
          )}
        />
      )}
    </div>
  );
}
