import type { ReactNode } from "react";
import type { TableView } from "@/game/protocol";
import { CardRow, PlayingCard } from "./Card";
import { Chips } from "./Chips";

export interface Help {
  pot: boolean;
  bets: boolean;
  /** Opponents' exact stacks. */
  stacks: boolean;
}
export const FULL_HELP: Help = { pot: true, bets: true, stacks: true };

/** Seat centres as percentages of the table area, clockwise from the learner at the bottom. */
function seatSpots(n: number) {
  return Array.from({ length: n }, (_, i) => {
    const angle = Math.PI / 2 + (i / n) * 2 * Math.PI;
    // Flatten the sides slightly so nine seats sit evenly around an oval.
    const x = Math.cos(angle);
    const y = Math.sin(angle);
    return {
      seat: { left: 50 + 43.5 * Math.sign(x) * Math.abs(x) ** 0.86, top: 50 + 40 * y },
      bet: { left: 50 + 27 * Math.sign(x) * Math.abs(x) ** 0.86, top: 48 + 20.5 * y },
    };
  });
}

export function PokerTable({ view, help, center }: { view: TableView; help: Help; center?: ReactNode }) {
  const spots = seatSpots(view.seats.length);
  // The pot in the middle excludes chips still sitting in front of players.
  const middle = view.pot - view.seats.reduce((a, s) => a + s.bet, 0);
  return (
    <div className="table" aria-label="Poker table">
      <svg className="table-shape" viewBox="0 0 1000 520" preserveAspectRatio="none" aria-hidden="true">
        <rect x="100" y="70" width="800" height="380" rx="190" className="table-rim" />
        <rect x="114" y="84" width="772" height="352" rx="176" className="table-top" />
      </svg>
      <div className="table-center">
        <CardRow cards={view.board} slots={5} />
        <div className="pot">
          {middle > 0 && !view.done && <Chips amount={middle} label={help.pot ? `Pot $${middle}` : "Pot"} />}
          {help.pot && !view.done && <span>Pot ${view.pot}</span>}
          {center}
        </div>
      </div>
      {view.seats.map((s, i) => {
        const showBacks = !s.cards && !s.folded;
        return (
          <div key={i}>
            <div
              className={`seat${s.folded ? " folded" : ""}${view.toAct === i ? " active" : ""}${s.won ? " winner" : ""}${i === 0 ? " hero" : ""}`}
              style={{ left: `${spots[i].seat.left}%`, top: `${spots[i].seat.top}%` }}
            >
              <div className="seat-cards">
                {s.cards && (i === 0 || view.done || !s.folded) && s.cards.map((c) => <PlayingCard key={c} card={c} size={i === 0 ? "md" : "sm"} dim={s.folded} />)}
                {showBacks && <><PlayingCard card={null} size="xs" /><PlayingCard card={null} size="xs" /></>}
              </div>
              <div className="seat-plate">
                <span className="seat-name">{s.name}<small>{s.position}</small></span>
                <span className="seat-stack">
                  {i === 0 || help.stacks ? `$${s.stack}` : s.allIn ? "All in" : <span title="A look at their chips">about ${Math.max(5, Math.round(s.stack / 25) * 25)}</span>}
                </span>
                <span className="seat-last">{s.won ? `Wins $${s.won}` : s.last ?? "\u00a0"}</span>
              </div>
            </div>
            {s.bet > 0 && (
              <div className="bet" style={{ left: `${spots[i].bet.left}%`, top: `${spots[i].bet.top}%` }}>
                <Chips amount={s.bet} label={help.bets ? `$${s.bet}` : "Bet"} />
                {help.bets && <span>${s.bet}</span>}
              </div>
            )}
            {view.button === i && (
              <div className="dealer" title="Dealer button" style={{
                left: `${spots[i].bet.left * 0.35 + spots[i].seat.left * 0.65 + 4.2}%`, top: `${spots[i].bet.top * 0.45 + spots[i].seat.top * 0.55}%`,
              }}>D</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
