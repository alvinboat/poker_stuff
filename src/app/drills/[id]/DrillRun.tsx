"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { QuestionSet } from "@/components/QuestionSet";
import { CHAPTERS, DRILLS, drillTitle, type DrillId } from "@/content/titles";
import { makeQuestion } from "@/drills/generate";
import { dailyMix } from "@/drills/mix";
import type { Question } from "@/drills/question";
import { recordAnswer, withSkill } from "@/drills/schedule";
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
    const rng = seededRng(Date.now());
    setSet(daily ? dailyMix(browserStore.load(), Date.now(), rng) : Array.from({ length: LENGTH }, () => makeQuestion(id as DrillId, rng)));
  }, [daily, id, round]);
  const chapter = CHAPTERS.find((c) => c.drills.includes(id));

  return (
    <div className="page drill">
      <p className="muted"><Link href="/drills">Drills</Link></p>
      <h1>{daily ? "Daily mix" : drillTitle(id)}</h1>
      {!daily && <p className="lead">{DRILLS.find((d) => d.id === id)?.asks}</p>}
      {set?.length === 0 && <p>Your mix is empty until you finish a chapter. <Link href="/guide">Open the guide</Link> or <Link href="/drills">pick a drill</Link>.</p>}
      {set && set.length > 0 && (
        <QuestionSet
          key={round} questions={set}
          onAnswer={(q, ok) => updateProgress((p) => withSkill(p, q.drill!, (s) => recordAnswer(s, ok, Date.now())))}
          end={(right) => (
            <>
              <p className="score"><strong>{right} of {set.length}</strong></p>
              <p>{right === set.length ? "All correct." : right / set.length >= 0.7 ? "Good. The ones you missed will come back in your daily mix." : "This one needs more practice. It will come up more often in your daily mix."}</p>
              {!daily && chapter && right / set.length < 0.7 && <p>The chapter <Link href={`/guide/${chapter.slug}`}>{chapter.title}</Link> explains it.</p>}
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
