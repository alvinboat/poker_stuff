"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { SeatView, TableView } from "@/game/protocol";
import { POSITION_NAMES } from "@/engine/table";
import { CardRow, highFirst, PlayingCard } from "./Card";
import { Chips } from "./Chips";

export interface Help {
  pot: boolean;
  bets: boolean;
  /** Opponents' exact stacks. */
  stacks: boolean;
}
export const FULL_HELP: Help = { pot: true, bets: true, stacks: true };

interface Spot {
  left: number;
  top: number;
}

/** Seat centres as percentages of the table area, clockwise from the learner at the bottom. */
function seatSpots(n: number): { seat: Spot; bet: Spot; dealer: Spot }[] {
  return Array.from({ length: n }, (_, i) => {
    const angle = Math.PI / 2 + (i / n) * 2 * Math.PI;
    // Flatten the sides slightly so nine seats sit evenly around an oval.
    const x = Math.sign(Math.cos(angle)) * Math.abs(Math.cos(angle)) ** 0.86;
    const y = Math.sin(angle);
    const inside = { left: 50 + 27.5 * x, top: 47.5 + 19.5 * y };
    // There's little room between the far seats and the board, so their bets go in the gap beside them.
    // The learner's cards are large, so their bet sits to the left of them.
    const bet = i === 0 ? { left: 39, top: 80 } : y < -0.6 ? { left: 50 + (Math.abs(x) < 0.05 ? 11 : Math.sign(x) * 6), top: 21 } : inside;
    return {
      seat: { left: 50 + 43.5 * x, top: 50 + 39 * y },
      bet,
      // On the felt beside the bet, on the side away from the middle of the table.
      dealer: { left: inside.left + (Math.abs(x) < 0.05 ? 9 : Math.sign(x) * (Math.abs(x) > 0.9 ? 0 : y > 0 ? 5.5 : 6.5)), top: inside.top + (Math.abs(x) > 0.9 ? 9 : i === 0 ? 6 : y > 0 ? 1 : -1.5) },
    };
  });
}

const at = (s: Spot): CSSProperties => ({ left: `${s.left}%`, top: `${s.top}%` });

const TERMS: Record<string, string> = {
  BTN: "button", SB: "small-blind", BB: "big-blind", UTG: "under-the-gun", "UTG+1": "under-the-gun", "UTG+2": "under-the-gun", LJ: "lojack", HJ: "hijack", CO: "cutoff",
};

function seatLabel(s: SeatView, active: boolean, hidden = false): string {
  const state = s.folded ? "folded" : s.won ? `wins $${s.won}` : s.allIn ? "all in" : s.last ? s.last.toLowerCase() : "waiting";
  return `${s.name}${s.note ? `, ${s.note.toLowerCase()}` : ""}, ${hidden ? "" : `${POSITION_NAMES[s.position]}, `}${state}${s.bet ? `, $${s.bet} in front` : ""}${active ? ", to act" : ""}`;
}

/** Bets that were on the felt a moment ago, so they can be shown sliding to the pot. */
function useSweep(view: TableView): { key: number; bets: { seat: number; amount: number }[] } | null {
  const before = useRef(view);
  const count = useRef(0);
  const [sweep, setSweep] = useState<{ key: number; bets: { seat: number; amount: number }[] } | null>(null);
  useEffect(() => {
    const old = before.current;
    before.current = view;
    const nextStreet = view.street > old.street || (view.done && !old.done);
    const bets = old.seats.flatMap((s, seat) => (s.bet > 0 ? [{ seat, amount: s.bet }] : []));
    if (!nextStreet || !bets.length) return;
    setSweep({ key: ++count.current, bets });
  }, [view]);
  // Timed on its own, so a new view arriving mid-slide can't leave the chips behind.
  useEffect(() => {
    if (!sweep) return;
    const t = setTimeout(() => setSweep(null), 380);
    return () => clearTimeout(t);
  }, [sweep]);
  return sweep;
}

export function PokerTable({ view, help, center, handKey = 0, onSeat }: { view: TableView; help: Help; center?: ReactNode; handKey?: number | string; onSeat?: (name: string) => void }) {
  const spots = seatSpots(view.seats.length);
  const sweep = useSweep(view);
  const waiting = view.seats.reduce((a, s) => a + s.bet, 0);
  // The chips in the middle don't include bets still in front of players.
  const middle = view.pot - waiting;
  return (
    <div className="table" role="group" aria-label="Poker table">
      <svg className="table-shape" viewBox="0 0 1000 520" preserveAspectRatio="none" aria-hidden="true">
        <rect x="100" y="70" width="800" height="380" rx="190" className="table-rim" />
        <rect x="114" y="84" width="772" height="352" rx="176" className="table-top" />
        <rect x="182" y="136" width="636" height="248" rx="124" className="table-line" />
      </svg>
      <div className="felt-name" aria-hidden="true">Fifth Street</div>
      <div className="table-center">
        <CardRow cards={view.board} slots={5} />
        <div className="pot">
          {middle > 0 && !view.done && <Chips amount={middle} label={`$${middle} in the middle`} />}
          {help.pot && !view.done && <span>Pot ${view.pot}{middle > 0 && waiting > 0 && <small> with bets</small>}</span>}
          {center}
        </div>
      </div>
      {view.seats.map((s, i) => {
        const showBacks = !s.cards && !s.folded;
        return (
          <div key={i} role="group" aria-label={seatLabel(s, view.toAct === i, view.hideSeats)}>
            <div className={`seat${s.folded ? " folded" : ""}${view.toAct === i ? " active" : ""}${s.won ? " winner" : ""}${i === 0 ? " hero" : ""}`} style={at(spots[i].seat)}>
              <div className="seat-cards" key={handKey}>
                {s.cards && highFirst(s.cards).map((c) => <PlayingCard key={c} card={c} size={i === 0 ? "md" : "sm"} dim={s.folded} />)}
                {showBacks && <><PlayingCard card={null} size="xs" /><PlayingCard card={null} size="xs" /></>}
              </div>
              <div className="seat-plate">
                <span className="seat-name">{onSeat && i > 0 ? <button type="button" title={`What you’ve seen of ${s.name}`} onClick={() => onSeat(s.name)}>{s.name}</button> : s.name}{!view.hideSeats && <small data-term={TERMS[s.position]}>{s.position}</small>}</span>
                <span className="seat-stack">
                  {i === 0 || help.stacks ? `$${s.stack}` : s.stack === 0 ? (view.done ? "$0" : "All in") : <span title="About how many chips they have">~${Math.max(5, Math.round(s.stack / 25) * 25)}</span>}
                </span>
                {s.note && <span className="seat-note">{s.note}</span>}
                <span className="seat-last">{s.won ? `Wins $${s.won}` : s.last ?? "\u00a0"}</span>
              </div>
            </div>
            {s.bet > 0 && (
              <div className="bet" style={at(spots[i].bet)}>
                <Chips amount={s.bet} label={`Bet of $${s.bet}`} />
                {help.bets && <span>${s.bet}</span>}
              </div>
            )}
          </div>
        );
      })}
      <div className="dealer" title="Dealer button" style={at(spots[view.button].dealer)}>D</div>
      {sweep?.bets.map(({ seat, amount }) => (
        <div key={`${sweep.key}-${seat}`} className="bet sweep" aria-hidden="true" style={at(spots[seat].bet)}><Chips amount={amount} /></div>
      ))}
    </div>
  );
}
