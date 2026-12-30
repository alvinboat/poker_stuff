"use client";
import { useState } from "react";
import { QuestionSet } from "@/components/QuestionSet";
import { loadChecks } from "@/drills/checks";
import { warmUp } from "@/drills/mix";
import type { Question } from "@/drills/question";
import { recordQuestion } from "@/drills/schedule";
import { seededRng } from "@/engine/rng";
import { browserStore } from "@/storage/progress";
import { updateProgress } from "@/storage/useProgress";

/** A few questions on earlier days before starting a new one. */
export function WarmUp({ slug }: { slug: string }) {
  const [set, setSet] = useState<Question[] | null>(null);
  const [error, setError] = useState("");
  const start = async () => {
    try {
      const now = Date.now();
      setSet(warmUp(browserStore.load().progress, slug, now, seededRng(now), await loadChecks()));
    } catch (e) {
      setError(e instanceof Error ? e.message : "The questions couldn’t be loaded.");
    }
  };
  return (
    <section className="warmup" aria-label="Warm up">
      <p className="margin" aria-hidden="true">Warm up</p>
      {!set ? (
        <>
          <div className="row">
            <p>A few quick questions on earlier days, starting with any you missed.</p>
            <button type="button" onClick={() => void start()}>Start</button>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
        </>
      ) : (
        <QuestionSet
          questions={set}
          onAnswer={(q, ok) => updateProgress((p) => recordQuestion(p, q, ok, Date.now()))}
          end={(right) => <p>{right} of {set.length}. {right === set.length ? "You’re ready for today." : "The ones you missed will come back."}</p>}
        />
      )}
    </section>
  );
}
