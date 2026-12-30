"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Question } from "@/drills/question";
import { QuestionCard } from "./QuestionCard";

/** Works through a list of questions one at a time, then shows `end`. */
export function QuestionSet({ questions, onAnswer, onDone, end }: {
  questions: Question[];
  onAnswer?: (q: Question, right: boolean) => void;
  onDone?: (right: number) => void;
  end: (right: number) => ReactNode;
}) {
  const [at, setAt] = useState(0);
  const [right, setRight] = useState(0);
  const [answered, setAnswered] = useState(false);
  const next = useRef<HTMLButtonElement>(null);
  const finished = at >= questions.length;

  useEffect(() => {
    if (answered) next.current?.focus({ preventScroll: false });
  }, [answered]);

  if (finished) return <div className="set-end">{end(right)}</div>;
  return (
    <div className="set">
      <div className="set-progress">
        <span>{at + 1} of {questions.length}</span>
        <span className="bar" aria-hidden="true"><span style={{ width: `${((at + (answered ? 1 : 0)) / questions.length) * 100}%` }} /></span>
      </div>
      <QuestionCard
        key={at} q={questions[at]} keys
        onAnswer={(ok) => {
          setAnswered(true);
          if (ok) setRight((r) => r + 1);
          onAnswer?.(questions[at], ok);
        }}
      />
      {answered && (
        <button
          ref={next} type="button" className="primary"
          onClick={() => {
            if (at + 1 === questions.length) onDone?.(right);
            setAnswered(false);
            setAt(at + 1);
          }}
        >
          {at + 1 === questions.length ? "Finish" : "Next"}
        </button>
      )}
    </div>
  );
}
