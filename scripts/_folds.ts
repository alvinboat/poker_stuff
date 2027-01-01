/** How opponents really answer a bet of a given size, whoever bets and with whatever. <level> <secs> <out> [seed] */
import { writeFileSync } from "node:fs";
import { comboIndex } from "@/engine/ranges";
import { seededRng } from "@/engine/rng";
import { act, boardOf, dealHand, legalActions, potOf, type HandState } from "@/engine/table";
import { startHand } from "@/engine/table";
import { decide } from "@/opponents/decide";
import { levelById } from "@/opponents/levels";
import { createTable } from "@/opponents/profile";
import { boardProfile } from "@/strategy/board";
import { continueChance, hasOnlyCalled, standingOf, TableRead } from "@/strategy/read";
const level = levelById(Number(process.argv[2])), until = Date.now() + Number(process.argv[3]) * 1000, out: string[] = [];
const learner = levelById(5).typical;
const SIZES = [0.25, 0.33, 0.5, 0.67, 0.9, 1.3, 0.3, 0.4, 0.6, 0.75, 2, 3.5];
for (let h = Number(process.argv[5] ?? 1) * 1e6; Date.now() < until; h++) {
  const rng = seededRng(h + 77);
  const table = createTable(rng, level, 9).map((p) => ({ ...p.traits, balanced: false }));
  const setup = dealHand(rng, { stacks: table.map(() => 200), button: h % 9, smallBlind: 1, bigBlind: 2, rake: level.rake });
  const s = startHand(setup), read = new TableRead(table.map(() => level.typical));
  while (!s.done) {
    const me = s.toAct, live = s.players.flatMap((p, i) => (i !== me && !p.folded ? [i] : []));
    if (s.street > 0 && s.currentBet === 0 && live.length <= 5 && rng() < (live.length > 1 ? 0.35 : 0.9)) {
      const l = legalActions(s), pot = potOf(s), f = SIZES[Math.floor(rng() * SIZES.length)], to = Math.round(pot * f);
      if (l.canRaise && to >= l.minTo && to < l.maxTo) {
        const x = structuredClone(s) as HandState, r = structuredClone(read); Object.setPrototypeOf(r, TableRead.prototype);
        const called = live.map((i) => (hasOnlyCalled(s, i) ? 1 : 0));
        r.observe(x, { type: "raise", to }); act(x, { type: "raise", to });
        const foe = x.toAct;
        if (!x.done && foe !== me) {
          const owes = Math.min(x.players[foe].stack, to), price = owes / (potOf(x) + owes), prof = boardProfile(boardOf(x));
          const typical = level.typical, t = table[foe];
          // What the picture expects of everything this player might hold, before seeing their cards.
          const w = read.rangeFor(foe, boardOf(x)); let sum = 0, go = 0, pow = 0;
          const c = called[live.indexOf(foe)];
          const ord = (i: number) => (i - setup.button - 1 + 9) % 9, checked = ord(foe) < ord(me);
          const standing = standingOf(w, prof.power), against = standingOf(read.rangeFor(me, boardOf(s)), prof.power); for (let i = 0; i < w.length; i++) if (w[i] > 0) { sum += w[i]; go += w[i] * continueChance(prof.power[i], price, x.street, typical, { called: c === 1, crowd: live.length > 1, standing, against }); pow += w[i] * prof.power[i]; }
          const id = comboIndex(...(setup.holes[foe] as [number, number]) as [never, never]);
          let under = 0, top = 0, goTop = 0; for (let i = 0; i < w.length; i++) { if (prof.power[i] < prof.power[id]) under += w[i]; else if (prof.power[i] === prof.power[id]) under += w[i] / 2; }
          void top; void goTop;
          const a = decide(x, t, r, rng, 80);
          out.push([level.id, x.street, live.length, c, price.toFixed(3), prof.power[id].toFixed(3), prof.draw[id].toFixed(3), a.type === "fold" ? 0 : a.type === "call" ? 1 : 2, t.skill.toFixed(3), t.stickiness.toFixed(3), (go / sum).toFixed(3), (pow / sum).toFixed(3), continueChance(prof.power[id], price, x.street, typical, { called: c === 1, crowd: live.length > 1, standing, against }).toFixed(3), (under / sum).toFixed(3), ord(foe) < ord(me) ? 1 : 0, standingOf(read.rangeFor(me, boardOf(s)), boardProfile(boardOf(s)).power).toFixed(3), prof.power[comboIndex(...(setup.holes[me] as [number, number]) as [never, never])].toFixed(3)].join(" "));
        }
      }
    }
    const a = decide(s, table[me], read, rng, 80); read.observe(s, a); act(s, a);
  }
}
writeFileSync(process.argv[4], out.join("\n") + "\n");
