import { ALL_CLASSES } from "@/engine/ranges";
import { POSITION_NAMES, type Position } from "@/engine/table";
import { chartFor, type SpotKind } from "@/strategy/preflop";

export interface ChartSpot {
  kind: Extract<SpotKind, "open" | "limped" | "raised" | "threeBet">;
  position: Position;
  raiser: Position | null;
}

const from = (p: Position) => (p === "UTG" || p === "UTG+1" || p === "UTG+2" ? "" : "the ") + POSITION_NAMES[p];

/** One starting-hand chart: every hand, and what to do with it. */
export function RangeGrid({ spot }: { spot: ChartSpot }) {
  const { raise, call } = chartFor(spot);
  const free = spot.kind === "limped" && spot.position === "BB";
  const where = {
    open: `From ${from(spot.position)}, when everyone before you has folded`,
    limped: `From ${from(spot.position)}, after one or more limpers`,
    raised: `From ${from(spot.position)}, after a raise from ${spot.raiser && from(spot.raiser)}`,
    threeBet: `You raised from ${from(spot.position)} and someone re-raised`,
  }[spot.kind];
  const list = (name: string, hands: ReadonlySet<string>) => (hands.size ? ` ${name}: ${[...hands].join(", ")}.` : "");
  return (
    <figure className="diagram">
      <div className="range-grid" role="img" aria-label={`${where}.${list("Raise", raise)}${list("Call", call)}`}>
        {ALL_CLASSES.map((h) => <span key={h} className={raise.has(h) ? "in" : call.has(h) ? "call" : ""}>{h}</span>)}
      </div>
      <figcaption>
        {where}: <span className="key in" /> raise, {call.size > 0 && <><span className="key call" /> call, </>}<span className="key" /> {free ? "check" : "fold"}. In the grid, s means suited, o means offsuit and T means ten.
      </figcaption>
    </figure>
  );
}
