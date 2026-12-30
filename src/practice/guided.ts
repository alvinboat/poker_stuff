import { describeHand, describeHolding } from "@/engine/evaluate";
import { POSITION_NAMES } from "@/engine/table";
import type { TableView } from "@/game/protocol";

/** "Ada (SB) posts $1" to "Ada" */
const poster = (line = "") => (line.startsWith("You") ? "you" : line.split(" (")[0]);
const STREET = ["", "the flop", "the turn", "the river"];

/** Explains what's going on, for someone's very first hands. */
export function guideText(v: TableView): string {
  const you = v.seats[0];
  const live = v.seats.filter((s) => !s.folded);
  const bet = Math.max(...v.seats.map((s) => s.bet));
  const actor = v.toAct > 0 ? v.seats[v.toAct].name : "";

  if (v.done) {
    const winners = v.seats.filter((s) => s.won > 0);
    const winner = winners[0];
    const name = winner === you ? "You" : winner.name;
    if (!v.showdown) return `${name} won because everyone else folded. No cards have to be shown when that happens.`;
    if (winners.length > 1) return `This went to a showdown, so the players left turned over their cards. ${winners.map((s) => (s === you ? "You" : s.name)).join(" and ")} had equally good hands, so they share the pot: ${describeHand([...(winner.cards ?? []), ...v.board])}.`;
    return `This went to a showdown, so the players left turned over their cards. ${name} had the best five: ${describeHand([...(winner.cards ?? []), ...v.board])}.`;
  }
  if (you.folded) return "You’re out of this hand and can’t lose any more. Watching what others show at the end is the best free lesson in poker.";
  if (v.legal) {
    const hand = v.street > 0 && you.cards ? ` You have ${describeHolding(you.cards, v.board)}.` : "";
    if (v.legal.canCheck) {
      return v.street === 0
        ? "You’re the big blind and nobody raised, so your $2 already counts as a call. Check to see the flop for free, or raise."
        : `It’s ${STREET[v.street]} and there’s nothing to call. Check to stay in for free, or bet.${hand}`;
    }
    const cost = v.legal.callAmount;
    if (v.street === 0 && bet <= v.bigBlind) return `Nobody has raised yet. Fold and it costs you nothing more, call $${cost} to see the flop, or raise to make others pay more.`;
    if (!v.legal.canRaise) return `The bet is $${bet}. Fold to give up your cards, or call by putting in $${cost}${cost === you.stack ? ", which is everything you have" : ""}. You can’t raise here.${hand}`;
    return `The bet is $${bet}. Fold to give up your cards, call by putting in $${cost}, or raise to at least $${v.legal.minTo}.${hand}`;
  }
  if (v.street === 0) {
    const seat = POSITION_NAMES[you.position];
    if (v.log.length <= 3) return `New hand. ${poster(v.log[0])} and ${poster(v.log[1])} posted the blinds. Your seat is ${seat === "under the gun" ? seat : `the ${seat}`}.`;
    return `Each player decides in turn, clockwise. ${actor ? `It’s ${actor}’s turn.` : ""}`;
  }
  if (v.log.at(-1)?.includes(":")) {
    return v.street === 1 ? "The flop: three cards everyone shares. A new round of betting starts to the left of the dealer button."
      : v.street === 2 ? "The turn: a fourth shared card and another round of betting."
      : "The river: the last shared card and the last round of betting.";
  }
  return `${live.length} players are left. ${actor ? `It’s ${actor}’s turn.` : "The next card is coming."}`;
}
