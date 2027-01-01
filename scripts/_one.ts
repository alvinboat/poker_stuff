/** Temporary: numbers behind one river bluff. */
import { parseCards, type Card } from "@/engine/cards";
import { act, startHand, type Action } from "@/engine/table";
import { seededRng } from "@/engine/rng";
import { levelById } from "@/opponents/levels";
import { analyse } from "@/strategy/ev";
import { TableRead } from "@/strategy/read";
const to = (n: number): Action => ({ type: "raise", to: n }), call: Action = { type: "call" }, check: Action = { type: "check" };
for (const lvl of [1, 2, 3] as const) {
  const hero = parseCards("7h6h") as [Card, Card], board = parseCards("KcQd8s4c2d");
  const free = Array.from({ length: 52 }, (_, i) => i).filter((c) => !hero.includes(c) && !board.includes(c));
  const s = startHand({ stacks: [200, 200], button: 0, smallBlind: 1, bigBlind: 2, rake: null, holes: [hero, [free[0], free[1]]], runout: board });
  const read = new TableRead([0, 1].map(() => levelById(lvl).typical));
  for (const a of [to(6), call, check, to(10), call, check, to(20), call, check] as Action[]) { read.observe(s, a); act(s, a); }
  const a = analyse(s, read, 4000, seededRng(3), { raises: [20, 50, 72] });
  console.log(lvl, "pot", a.pot, a.options.map((o, i) => `${o.action.type} ${(o.action as { to?: number }).to ?? ""} ev ${o.ev.toFixed(1)} folds ${(a.foldChance[i] * 100).toFixed(0)}%`).join(" | "));
}
