"use client";
import { useEffect, useRef, useState } from "react";
import type { Question } from "@/drills/question";
import { CardRow } from "./Card";
import { Annotated } from "./Terms";

/** Asks one question, then explains the answer. */
export function QuestionCard({ q, onAnswer, keys = false }: { q: Question; onAnswer?: (right: boolean) => void; keys?: boolean }) {
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;
  const done = useRef(false);

  const choose = (i: number) => {
    if (done.current || i >= q.choices.length) return;
    done.current = true;
    setPicked(i);
    onAnswer?.(i === q.answer);
  };

  useEffect(() => {
    if (!keys) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const n = Number(e.key);
      if (n >= 1) choose(n - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="question">
      <p className="question-text">{q.text}</p>
      {(q.hole || q.board || q.hands || q.facts) && (
        <div className="question-scene">
          {q.hole && <figure><CardRow cards={q.hole} /><figcaption>Your cards</figcaption></figure>}
          {q.hands?.map((h) => <figure key={h.label}><CardRow cards={h.cards} /><figcaption>{h.label}</figcaption></figure>)}
          {q.board && <figure><CardRow cards={q.board} /><figcaption>Board</figcaption></figure>}
          {q.facts && (
            <dl className="facts">
              {q.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
          )}
        </div>
      )}
      {q.lines && <ul className="question-lines">{q.lines.map((l) => <li key={l}>{l}</li>)}</ul>}
      <div className="choices">
        {q.choices.map((c, i) => (
          <button
            key={c} type="button" onClick={() => choose(i)} disabled={answered}
            className={answered ? (i === q.answer ? "right" : i === picked ? "wrong" : "other") : ""}
          >
            {keys && <kbd>{i + 1}</kbd>}{c}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {answered && (
          <p className="explain">
            <strong>{picked === q.answer ? "Right." : `The answer is ${q.choices[q.answer]}.`}</strong> <Annotated text={q.explain} />
          </p>
        )}
      </div>
    </div>
  );
}
