"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Question } from "@/drills/question";
import { CardRow, highFirst } from "./Card";
import { Annotated } from "./Terms";

/** Asks one question, then explains the answer. */
export function QuestionCard({ q, onAnswer, keys = false, next }: {
  q: Question;
  onAnswer?: (right: boolean, picked: string) => void;
  /** One question at a time: answer with number keys, and take focus. */
  keys?: boolean;
  /** A button to go on, beside the choices. */
  next?: ReactNode;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;
  const done = useRef(false);

  const shownAt = useRef(0);
  useEffect(() => {
    shownAt.current = performance.now();
  }, []);

  const choose = (i: number) => {
    // A second click on "Next" can land on an answer. Nobody answers this fast on purpose.
    if (done.current || i >= q.choices.length || performance.now() - shownAt.current < 250) return;
    done.current = true;
    setPicked(i);
    onAnswer?.(i === q.answer, q.choices[i]);
  };

  const heading = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    // The button that led here is gone, so bring keyboard and screen reader users to the new question.
    if (keys && document.activeElement === document.body) heading.current?.focus({ preventScroll: true });
  }, [keys]);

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
      <p className="question-text" ref={heading} tabIndex={keys ? -1 : undefined}>{q.text}</p>
      {(q.hole || q.board || q.hands || q.facts) && (
        <div className="question-scene">
          {q.hole && <figure><CardRow cards={highFirst(q.hole)} /><figcaption>Your cards</figcaption></figure>}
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
            {keys && <kbd>{i + 1}</kbd>}{answered && i === q.answer && <span aria-hidden="true">✓ </span>}{answered && i === picked && i !== q.answer && <span aria-hidden="true">✗ </span>}{c}
          </button>
        ))}
        {next}
      </div>
      <div aria-live="polite">
        {answered && (
          <p className="explain">
            <strong>{picked === q.answer ? "Right." : `Correct answer: ${q.choices[q.answer].replace(/([^.?!])$/, "$1.")}`}</strong> <Annotated text={q.explain} />
          </p>
        )}
      </div>
    </div>
  );
}
