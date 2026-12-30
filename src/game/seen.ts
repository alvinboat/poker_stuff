/** What anyone at the table could have noticed about a player: how many hands they play, how they bet, and what they've shown. */
import { cardsLabel, type Card } from "@/engine/cards";
import { act, legalActions, startHand, STREET_NAMES } from "@/engine/table";
import type { Style } from "@/opponents/profile";
import type { SavedHand } from "./protocol";

export interface Seen {
  hands: number;
  /** Hands where they put money in before the flop by choice. */
  played: number;
  /** Hands they raised before the flop. */
  raised: number;
  /** After the flop. */
  bets: number;
  calls: number;
  checks: number;
  folds: number;
  /** Hands they showed, newest first. */
  shown: { hand: number; cards: [Card, Card]; story: string }[];
}

export function seenOf(hands: readonly SavedHand[], name: string): Seen {
  const seen: Seen = { hands: 0, played: 0, raised: 0, bets: 0, calls: 0, checks: 0, folds: 0, shown: [] };
  hands.forEach((h, index) => {
    const seat = h.names.indexOf(name);
    if (seat < 0) return;
    seen.hands++;
    const s = startHand(h.record.setup);
    let played = false, raised = false;
    const story: string[] = [];
    for (const a of h.record.actions) {
      if (s.toAct === seat) {
        const owed = legalActions(s).callAmount;
        const where = STREET_NAMES[s.street].toLowerCase();
        if (s.street === 0) {
          const facing = s.currentBet > h.record.setup.bigBlind;
          if (a.type === "call" || a.type === "raise") played = true;
          if (a.type === "raise") raised = true;
          if (a.type === "raise") story.push(facing ? `re-raised to $${a.to}` : `raised to $${a.to}`);
          if (a.type === "call") story.push(facing ? `called a raise to $${s.currentBet}` : "limped in");
        } else if (a.type === "raise") {
          seen.bets++;
          story.push(owed ? `raised the ${where} to $${a.to}` : `bet $${a.to} on the ${where}`);
        } else if (a.type === "call") {
          seen.calls++;
          story.push(`called $${owed} on the ${where}`);
        } else if (a.type === "check") seen.checks++;
        else seen.folds++;
      }
      act(s, a);
    }
    if (played) seen.played++;
    if (raised) seen.raised++;
    if (s.done && s.showdown && !s.players[seat].folded) {
      const text = `${story.length ? story.join(", ") : "only checked"}, with ${cardsLabel(h.record.setup.runout)} on the board`;
      seen.shown.unshift({ hand: index + 1, cards: h.record.setup.holes[seat], story: text[0].toUpperCase() + text.slice(1) });
    }
  });
  return seen;
}

/** The four kinds of player taught in the guide. */
export const READS = [
  { id: "station", name: "Calling station", about: "Loose, calls" },
  { id: "nit", name: "Nit", about: "Tight, careful" },
  { id: "maniac", name: "Maniac", about: "Loose, raises" },
  { id: "solid", name: "Solid regular", about: "Tight, raises" },
] as const;
export type ReadId = (typeof READS)[number]["id"];

/** Some computer players sit between two kinds, so more than one read can be right. */
const FITS: Record<Style, ReadId[]> = {
  rookie: ["station"], station: ["station"], nit: ["nit"], maniac: ["maniac"], solid: ["solid"], loose: ["maniac", "solid"],
};
/** The type in the guide's words. A few players really are between two. */
export const typeWords = (style: Style) => READS.filter((r) => FITS[style].includes(r.id)).map((r, i) => (i ? r.name.toLowerCase() : r.name)).join(" or ");
export const readFits = (read: ReadId, style: Style) => FITS[style].includes(read);
