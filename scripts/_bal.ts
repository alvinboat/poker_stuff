/** Temporary: solver value of checking against betting on the flop, in big blinds. <first|last> <flop> <hand>... */
import { parseCards } from "@/engine/cards";
import { comboIndex, weightsFrom } from "@/engine/ranges";
import { seededRng } from "@/engine/rng";
import { Solution } from "@/solver/solve";
import { OPEN, VS_RAISE } from "@/strategy/charts";
const [kind, text, ...hands] = process.argv.slice(2);
const first = kind === "first";
const board = parseCards(text);
const raiser = weightsFrom(first ? OPEN.CO : OPEN.BTN, board);
const caller = weightsFrom((first ? VS_RAISE.seat : VS_RAISE.BB).late.call, board);
const s = new Solution({ board, pot: first ? 19 : 17, stack: 192, ranges: first ? [raiser, caller] : [caller, raiser],
  menu: { bets: [[0.33, 0.75], [0.7], [0.75]], raises: [0.9], most: 2, lead: first ? undefined : false } }, seededRng(7), 13).run(140);
const all = s.choices(first ? [] : [0]);
for (const h of hands) {
  const [a, b] = parseCards(h);
  const c = all.get(comboIndex(a, b));
  console.log(kind, text, h, c ? c.map((x) => `${x.act.type}${x.act.type === "raise" ? Math.round(x.act.to) : ""} ${(x.share * 100).toFixed(0)}% ev ${(x.ev / 2).toFixed(2)}bb`).join("  ") : "not in range");
}
