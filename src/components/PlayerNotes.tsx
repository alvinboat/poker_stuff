"use client";
import { CardRow } from "./Card";
import type { SavedHand } from "@/game/protocol";
import { READS, seenOf, type ReadId } from "@/game/seen";

const times = (n: number) => (n === 0 ? "never" : n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);

/** What you've seen of one player so far, and a place to note what kind of player you think they are. */
export function PlayerNotes({ name, hands, read, onRead, onClose }: {
  name: string; hands: readonly SavedHand[]; read: ReadId | undefined; onRead: (r: ReadId) => void; onClose: () => void;
}) {
  const s = seenOf(hands, name);
  const after = s.bets + s.calls + s.checks + s.folds;
  return (
    <section className="feedback seen" aria-label={`What you've seen of ${name}`}>
      <h2>{name}</h2>
      {s.hands === 0 ? <p>You haven&rsquo;t finished a hand with {name} yet.</p> : (
        <>
          <p>
            Played {s.played} of {s.hands} {s.hands === 1 ? "hand" : "hands"} and raised before the flop {times(s.raised)}.
            {after > 0 && ` After the flop, they've bet or raised ${times(s.bets)}, called ${times(s.calls)}, checked ${times(s.checks)} and folded ${times(s.folds)}.`}
            {s.hands < 12 && " That's too few hands to be sure of anything."}
          </p>
          {s.shown.length > 0 && (
            <ul className="shown">
              {s.shown.slice(0, 4).map((x) => (
                <li key={x.hand}><CardRow cards={x.cards} size="xs" /><span>{x.story}.</span></li>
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
