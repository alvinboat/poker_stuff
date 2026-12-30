/**
 * Describes how a level plays, to compare with real low-stakes tables.
 *   npx tsx scripts/check-table.ts <level> [seconds]
 */
import { seededRng } from "@/engine/rng";
import { act, dealHand, legalActions, potOf, startHand } from "@/engine/table";
import { decide } from "@/opponents/decide";
import { levelById } from "@/opponents/levels";
import { createTable } from "@/opponents/profile";
import { TableRead } from "@/strategy/read";

const level = levelById(Number(process.argv[2]));
const until = Date.now() + Number(process.argv[3] ?? 15) * 1000;
const rng = seededRng(5);
let table = createTable(rng, level, 9);
let hands = 0, flops = 0, players = 0, showdowns = 0, allIns = 0, plays = 0, raises = 0;
const pots: number[] = [];
const byStreet: Record<string, number> = {};
while (Date.now() < until) {
  if (hands % 40 === 0) table = createTable(rng, level, 9);
  const s = startHand(dealHand(rng, { stacks: table.map(() => 200), button: hands % 9, smallBlind: 1, bigBlind: 2, rake: null }));
  const read = new TableRead(table.map(() => level.typical));
  const played = new Set<number>();
  const raised = new Set<number>();
  let seen = false;
  let allIn = false;
  while (!s.done) {
    if (s.street > 0 && !seen) {
      seen = true;
      flops++;
      players += s.players.filter((p) => !p.folded).length;
    }
    const seat = s.toAct;
    const facing = legalActions(s).callAmount > 0;
    const street = s.street;
    const a = decide(s, table[seat].traits, read, rng, 100);
    if (street === 0 && (a.type === "call" || a.type === "raise")) played.add(seat);
    if (street === 0 && a.type === "raise") raised.add(seat);
    if (street > 0) {
      const key = `${street}${facing ? "f" : "o"}${a.type}`;
      byStreet[key] = (byStreet[key] ?? 0) + 1;
    }
    read.observe(s, a);
    act(s, a);
    if (s.players[seat].stack === 0) allIn = true;
  }
  hands++;
  plays += played.size;
  raises += raised.size;
  if (allIn) allIns++;
  if (seen) {
    pots.push(potOf(s));
    if (s.showdown) showdowns++;
  }
}
pots.sort((a, b) => a - b);
const pct = (a: number, b: number) => `${Math.round((a / Math.max(1, b)) * 100)}%`;
const n = (k: string) => byStreet[k] ?? 0;
console.log(
  `Level ${level.id}: plays ${pct(plays, hands * 9)}, raises ${pct(raises, hands * 9)}, sees flop ${pct(flops, hands)} with ${(players / flops).toFixed(1)} players, ` +
  `showdown after flop ${pct(showdowns, flops)}, pot average $${Math.round(pots.reduce((a, b) => a + b, 0) / pots.length)} median $${pots[pots.length >> 1]}, all-in ${pct(allIns, hands)} of hands\n   ` +
  [1, 2, 3].map((st) => {
    const free = n(`${st}ocheck`) + n(`${st}oraise`);
    const met = n(`${st}ffold`) + n(`${st}fcall`) + n(`${st}fraise`);
    return `${["", "flop", "turn", "river"][st]}: bets ${pct(n(`${st}oraise`), free)}, facing a bet folds/calls/raises ${["fold", "call", "raise"].map((k) => pct(n(`${st}f${k}`), met)).join("/")}`;
  }).join("; "),
);
