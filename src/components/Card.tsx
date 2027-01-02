import type { ReactNode } from "react";
import { PARTS } from "@/content/titles";
import { RANKS, rankOf, suitOf, rankName, type Card } from "@/engine/cards";
import { COURTS, LATTICE, PIPS } from "./cardArt";

const SUIT_WORDS = ["clubs", "diamonds", "hearts", "spades"];

/** The way people hold their cards: the higher one on the left. */
export const highFirst = <T extends Card | null>(cards: readonly T[]): T[] => [...cards].sort((a, b) => (a === null || b === null ? 0 : rankOf(b) - rankOf(a)));

export type CardSize = "xs" | "sm" | "md" | "lg";
const WIDTH: Record<CardSize, number> = { xs: 30, sm: 40, md: 54, lg: 68 };

const Pip = ({ suit, x, y, scale, cut }: { suit: number; x: number; y: number; scale: number; cut?: boolean }) =>
  <path d={PIPS[suit]} transform={`translate(${x} ${y}) scale(${scale})`} className={cut ? "card-cut" : undefined} />;

/** A face: the corner, then a court figure, a big ace or a single pip. */
function Face({ corner, suit, art, width, label, dim = false }: { corner: string; suit: number; art: string; width: number; label: string; dim?: boolean }) {
  const court = COURTS[art];
  return (
    <svg className={`card suit-${suit === 1 || suit === 2 ? "red" : "black"}${dim ? " dim" : ""}`} width={width} height={width * 1.4} viewBox="0 0 50 70" role="img" aria-label={label}>
      <rect x="0.5" y="0.5" width="49" height="69" rx="4" className="card-face" />
      <g>
        <text x="4.5" y="22.5" className="card-rank" textLength={corner.length > 1 ? 23 : undefined} lengthAdjust="spacingAndGlyphs">{corner}</text>
        {court ? <><Pip suit={suit} x={3} y={26.5} scale={0.7} />{court.map(([cut, d]) => <path key={d} d={d} className={cut ? "card-cut" : undefined} />)}</>
          : art === "A" ? <><Pip suit={suit} x={12} y={28.5} scale={1.55} />{suit === 3 && <Pip suit={3} x={22.8} y={42} scale={0.65} cut />}</>
          : <Pip suit={suit} x={17} y={34} scale={1.25} />}
      </g>
    </svg>
  );
}

function Back({ width, label }: { width: number; label?: string }) {
  return (
    <svg className="card" width={width} height={width * 1.4} viewBox="0 0 50 70" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <rect x="0.5" y="0.5" width="49" height="69" rx="4" className="card-face" />
      <svg x="4.5" y="4.5" width="41" height="61" viewBox="4.5 4.5 41 61">
        <rect x="4.5" y="4.5" width="41" height="61" rx="1.5" className="card-back" />
        <path d={LATTICE} className="card-lattice" />
      </svg>
    </svg>
  );
}

export function PlayingCard({ card, size = "md", dim = false }: { card: Card | null; size?: CardSize; dim?: boolean }) {
  if (card === null) return <Back width={WIDTH[size]} label="Face-down card" />;
  const rank = RANKS[rankOf(card)];
  return <Face corner={rank === "T" ? "10" : rank} suit={suitOf(card)} art={rank} width={WIDTH[size]} dim={dim} label={`${rankName(rankOf(card))} of ${SUIT_WORDS[suitOf(card)]}`} />;
}

/** What closes each week: a jack, a queen, a king and the ace of spades. */
const LAST = ["J", "Q", "K", "A"];

/** A day of the guide as a card: the day in the corner, and a suit for each week. */
export function DayCard({ day, width, faceDown = false }: { day: number; width: number; faceDown?: boolean }) {
  let week = 0;
  let left = day;
  while (left > PARTS[week].chapters.length) left -= PARTS[week++].chapters.length;
  if (faceDown) return <Back width={width} />;
  return <Face corner={`${day}`} suit={week} art={left === PARTS[week].chapters.length ? LAST[week] : ""} width={width} label={`Day ${day}`} />;
}

/** The suit of a week, in the text. */
export const WeekSuit = ({ week }: { week: number }): ReactNode => <span className={week === 1 || week === 2 ? "suit red" : "suit"} aria-hidden="true">{"♣♦♥♠"[week]}</span>;

export function CardRow({ cards, size = "md", slots = 0 }: { cards: readonly (Card | null)[]; size?: CardSize; slots?: number }) {
  const w = WIDTH[size];
  return (
    <span className="card-row">
      {cards.map((c, i) => <PlayingCard key={i} card={c} size={size} />)}
      {Array.from({ length: Math.max(0, slots - cards.length) }, (_, i) => (
        <span key={`e${i}`} className="card-slot" style={{ width: w, height: w * 1.4 }} />
      ))}
    </span>
  );
}

/** Not used in hold'em, so it stands in for anything missing. */
export function Joker({ width }: { width: number }) {
  return (
    <svg className="card suit-black" width={width} height={width * 1.4} viewBox="0 0 50 70" role="img" aria-label="A joker">
      <rect x="0.5" y="0.5" width="49" height="69" rx="4" className="card-face" />
      <g transform="translate(-4.5 0)">{COURTS.X.map(([cut, d]) => <path key={d} d={d} className={cut ? "card-cut" : undefined} />)}</g>
      <text x="4.5" y="12" className="card-joker">Joker</text>
    </svg>
  );
}
