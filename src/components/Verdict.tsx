import type { Decision, Verdict } from "@/grading/grade";
import { actionWords, did } from "@/grading/explain";
import { STREET_NAMES } from "@/engine/table";
import { BIG_BLIND } from "@/game/stakes";
import Link from "next/link";
import { CardRow, highFirst } from "./Card";
import { Annotated } from "./Terms";
import { chapterTitle, drillTitle } from "@/content/titles";

/** "$0.60", "$14" */
const dollars = (x: number) => (x < 1.95 ? `$${x.toFixed(2)}` : `$${Math.round(x)}`);

export const VERDICT_WORDS: Record<Verdict, string> = { good: "Good", close: "Close call", mistake: "Mistake", "big mistake": "Big mistake" };

export function VerdictTag({ verdict }: { verdict: Verdict }) {
  return <span className={`verdict ${verdict.replace(" ", "-")}`}>{VERDICT_WORDS[verdict]}</span>;
}

export function DecisionNote({ d, showCards = false }: { d: Decision; showCards?: boolean }) {
  const differs = d.loss > 0 && (d.verdict === "mistake" || d.verdict === "big mistake") && JSON.stringify(d.action) !== JSON.stringify(d.best);
  const facing = d.toCall > 0;
  return (
    <div className="note">
      <p className="margin"><VerdictTag verdict={d.verdict} /></p>
      <p className="note-what">
        {STREET_NAMES[d.street]}: you {did(d.action, d.street, facing)}.{differs && <> Better: <strong>{actionWords(d.best, d.street, facing)}</strong>.</>}
      </p>
      {showCards && (
        <div className="note-cards">
          <CardRow cards={highFirst(d.hole)} size="sm" />
          {d.board.length > 0 && <><span className="muted">on</span><CardRow cards={d.board} size="sm" /></>}
          <span className="muted">Pot ${d.pot}{facing ? `, $${d.toCall} to call` : ""}</span>
        </div>
      )}
      {d.rule ? <><p><Annotated text={d.rule} /></p><p className="note-numbers">In numbers: <Annotated text={d.why} /></p></> : <p><Annotated text={d.why} /></p>}
      {(d.verdict === "mistake" || d.verdict === "big mistake") && (
        <p className="note-links">
          Costs about {dollars(d.loss * BIG_BLIND)} each time, on average.{" "}
          <Link href={`/guide/${d.lesson.chapter}`}>Read {chapterTitle(d.lesson.chapter)}</Link> or{" "}
          <Link href={`/drills/${d.lesson.drill}`}>practice {drillTitle(d.lesson.drill)}</Link>.
        </p>
      )}
    </div>
  );
}
