import { RANKS, rankOf, suitOf, rankName, type Card } from "@/engine/cards";

const SUIT_PATHS = [
  // clubs, diamonds, hearts, spades on a 24x24 grid
  "M12 2.5a4.6 4.6 0 0 0-4 6.9 4.7 4.7 0 1 0 2.9 7.3c-.1 1.9-.8 3.5-2.1 4.8h6.4c-1.3-1.3-2-2.9-2.1-4.8a4.7 4.7 0 1 0 2.9-7.3 4.6 4.6 0 0 0-4-6.9Z",
  "M12 2 19 12 12 22 5 12Z",
  "M12 21C5.5 15.8 2.8 12.5 2.8 8.9A4.7 4.7 0 0 1 12 7.3a4.7 4.7 0 0 1 9.2 1.6c0 3.6-2.7 6.9-9.2 12.1Z",
  "M12 2.5c5.3 4.7 8.2 7.7 8.2 11a4.3 4.3 0 0 1-7.2 3.2c.2 1.9.9 3.4 2.2 4.8H8.8c1.3-1.4 2-2.9 2.2-4.8a4.3 4.3 0 0 1-7.2-3.2c0-3.3 2.9-6.3 8.2-11Z",
];
const SUIT_WORDS = ["clubs", "diamonds", "hearts", "spades"];

/** The way people hold their cards: the higher one on the left. */
export const highFirst = <T extends Card | null>(cards: readonly T[]): T[] => [...cards].sort((a, b) => (a === null || b === null ? 0 : rankOf(b) - rankOf(a)));

export type CardSize = "xs" | "sm" | "md" | "lg";
const WIDTH: Record<CardSize, number> = { xs: 30, sm: 40, md: 54, lg: 68 };

export function PlayingCard({ card, size = "md", dim = false }: { card: Card | null; size?: CardSize; dim?: boolean }) {
  const w = WIDTH[size];
  if (card === null) {
    return (
      <svg className="card" width={w} height={w * 1.4} viewBox="0 0 50 70" role="img" aria-label="Face-down card">
        <rect x="0.5" y="0.5" width="49" height="69" rx="5" className="card-back" />
        <rect x="5" y="5" width="40" height="60" rx="2.5" className="card-back-inner" />
      </svg>
    );
  }
  const rank = RANKS[rankOf(card)];
  const suit = suitOf(card);
  return (
    <svg
      className={`card suit-${suit === 1 || suit === 2 ? "red" : "black"}${dim ? " dim" : ""}`}
      width={w} height={w * 1.4} viewBox="0 0 50 70" role="img"
      aria-label={`${rankName(rankOf(card))} of ${SUIT_WORDS[suit]}`}
    >
      <rect x="0.5" y="0.5" width="49" height="69" rx="5" className="card-face" />
      <text x="7" y="26" className="card-rank" textLength={rank === "T" ? 23 : undefined} lengthAdjust="spacingAndGlyphs">
        {rank === "T" ? "10" : rank}
      </text>
      <g transform="translate(18 35) scale(1.18)"><path d={SUIT_PATHS[suit]} /></g>
    </svg>
  );
}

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

