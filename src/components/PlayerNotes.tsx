"use client";
import { CardRow, highFirst } from "./Card";
import type { SavedHand } from "@/game/protocol";
import { READS, seenOf, type ReadId } from "@/game/seen";

const count = (n: number, one: string, many = `${one}s`) => (n ? [`${n} ${n === 1 ? one : many}`] : []);

/** What you've seen of one player so far, and a place to note what kind of player you think they are. */
export function PlayerNotes({ name, hands, read, onRead, onClose }: {
  name: string; hands: readonly SavedHand[]; read: ReadId | undefined; onRead: (r: ReadId) => void; onClose: () => void;
}) {
  const s = seenOf(hands, name);
  const after = [...count(s.bets, "bet or raise", "bets or raises"), ...count(s.calls, "call"), ...count(s.checks, "check"), ...count(s.folds, "fold")];
  return (
    <section className="feedback seen" aria-label={`What you’ve seen of ${name}`}>
      <h2>{name}</h2>
      {s.hands === 0 ? <p>You haven&rsquo;t finished a hand with {name} yet.</p> : (
        <>
          <dl className="facts">
            <div><dt>Hands played</dt><dd>{s.played} of {s.hands}</dd></div>
            <div><dt>Raised before the flop</dt><dd>{s.raised} of {s.hands}</dd></div>
            <div><dt>After the flop</dt><dd>{after.length ? after.join(", ") : "nothing yet"}</dd></div>
          </dl>
          {s.hands < 12 && <p className="muted">That&rsquo;s too few hands to be sure of anything.</p>}
          {s.shown.length > 0 && (
            <ul className="shown">
              {s.shown.slice(0, 4).map((x) => (
                <li key={x.hand}><CardRow cards={highFirst(x.cards)} size="xs" /><span>{x.story}.</span></li>
              ))}
            </ul>
          )}
        </>
      )}
      <p className="seen-ask">What kind of player do you think {name} is? You&rsquo;ll find out in the review.</p>
      <div className="row">
        {READS.map((r) => (
          <button key={r.id} type="button" aria-pressed={read === r.id} onClick={() => onRead(r.id)} title={r.about}>{r.name}</button>
        ))}
        <button type="button" className="link" onClick={onClose}>Close</button>
      </div>
    </section>
  );
}
