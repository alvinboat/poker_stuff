import { cardLabel, cardsLabel } from "@/engine/cards";
import { positionOf, STREET_NAMES, type HandState } from "@/engine/table";

/** The hand so far in plain words. Shows only cards everyone can see. */
export function historyLines(s: HandState, names: readonly string[]): string[] {
  const n = s.players.length;
  const who = (i: number) => (names[i] === "You" ? "You" : `${names[i]} (${positionOf(i, s.setup.button, n)})`);
  // "You fold", "Ruth (BB) folds"
  const does = (i: number, verb: string) => `${who(i)} ${names[i] === "You" ? verb : `${verb}s`}`;
  return s.events.flatMap((e) => {
    switch (e.type) {
      case "blind": return [`${does(e.seat, "post")} $${e.amount}`];
      case "street": return [`${STREET_NAMES[e.street]}: ${cardsLabel(e.cards)}`];
      case "action": {
        const all = e.allIn && e.action !== "fold" ? " (all in)" : "";
        const amount = e.action === "bet" ? ` $${e.to}` : e.action === "raise" ? ` to $${e.to}` : e.action === "call" ? ` $${e.amount}` : "";
        return [`${does(e.seat, e.action)}${amount}${all}`];
      }
      case "refund": return [`$${e.amount} goes back to ${who(e.seat)}`];
      case "show": return [`${does(e.seat, "show")} ${s.setup.holes[e.seat].map(cardLabel).join(" ")}`];
      case "win": return [`${does(e.seat, "win")} $${e.amount}`];
    }
  });
}
