import { describeHand } from "@/engine/evaluate";
import type { SeatView, TableView } from "./protocol";

/** Who won what, and with which hand. */
export function resultText(v: TableView): string {
  const winners = v.seats.filter((s) => s.won > 0);
  const rake = v.rake ? ` The house took $${v.rake}.` : "";
  const name = (s: SeatView) => (s === v.seats[0] ? "You" : s.name);
  const hand = (s: SeatView) => (v.showdown && s.cards ? ` with ${describeHand([...s.cards, ...v.board])}` : "");
  const wins = (s: SeatView) => `${name(s)} ${s === v.seats[0] ? "win" : "wins"} $${s.won}${hand(s)}`;
  if (winners.length === 1) return `${wins(winners[0])}.${rake}`;
  // Odd dollars aside, equal shares mean one pot was split.
  const even = Math.max(...winners.map((w) => w.won)) - Math.min(...winners.map((w) => w.won)) <= 1;
  if (even) {
    const names = winners.map(name);
    return `${names.slice(0, -1).join(", ")} and ${names.at(-1)} split $${winners.reduce((a, w) => a + w.won, 0)}${hand(winners[0])}.${rake}`;
  }
  return `${winners.map(wins).join(". ")}.${rake}`;
}
