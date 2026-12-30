"use client";
import { useEffect, useRef, useState } from "react";
import type { WorkedStep } from "@/content/worked";
import { FULL_HELP, PokerTable } from "./PokerTable";
import { Annotated } from "./Terms";

/** A full hand on the table, one step at a time, stopping at each of your decisions. */
export function WorkedHand({ title, steps }: { title: string; steps: WorkedStep[] }) {
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const text = useRef<HTMLDivElement>(null);
  const step = steps[at];
  const answered = !step.ask || picked[at] !== undefined;
  const last = at === steps.length - 1;
  const buttons = useRef<HTMLDivElement>(null);
  const movedAt = useRef(0);
  // The second half of a double-click would land on the next step's first button.
  const tooSoon = () => performance.now() - movedAt.current < 300;
  const go = (n: number) => {
    if (tooSoon()) return;
    movedAt.current = performance.now();
    setAt(n);
    text.current?.focus({ preventScroll: true });
  };
  // The explanation pushes the buttons down, so bring them back into view.
  useEffect(() => {
    if (picked[at] !== undefined) buttons.current?.scrollIntoView({ block: "nearest" });
  }, [picked, at]);
  return (
    <section className="worked" aria-label={`Worked hand: ${title}`}>
      <p className="margin" aria-hidden="true">Worked hand</p>
      <h3>{title}</h3>
      <PokerTable view={step.view} help={FULL_HELP} handKey={title} />
      <div className="worked-text" ref={text} tabIndex={-1}>
        <p className="worked-street">{step.street}<span className="muted">Step {at + 1} of {steps.length}</span></p>
        {step.text && <p><Annotated text={step.text} /></p>}
        {step.ask && (
          <>
            <p className="question-text">{step.ask.question}</p>
            <div className="choices">
              {step.ask.choices.map((c, i) => {
                const mine = picked[at];
                const done = mine !== undefined;
                const right = i === step.ask!.answer;
                return (
                  <button
                    key={c} type="button" disabled={done} onClick={() => { if (!tooSoon()) setPicked((p) => ({ ...p, [at]: i })); }}
                    className={done ? (right ? "right" : i === mine ? "wrong" : "other") : ""}
                  >
                    {done && right && <span aria-hidden="true">✓ </span>}{done && !right && i === mine && <span aria-hidden="true">✗ </span>}{c}
                  </button>
                );
              })}
            </div>
            <div aria-live="polite">{answered && <p className="explain"><Annotated text={step.ask.why} /></p>}</div>
          </>
        )}
        <div className="row" ref={buttons}>
          {at > 0 && <button type="button" onClick={() => go(at - 1)}>Back</button>}
          {last
            ? <button type="button" onClick={() => { setPicked({}); go(0); }}>Start this hand again</button>
            : <button type="button" className="primary" disabled={!answered} onClick={() => go(at + 1)}>Continue</button>}
        </div>
      </div>
    </section>
  );
}
