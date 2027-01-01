/** Temporary: does being noticed cost a player with a bad habit? <level> <habit> <seconds> <part> */
import { legalActions, potOf, boardOf, type Action, type HandState } from "@/engine/table";
import { comboIndex } from "@/engine/ranges";
import { seededRng } from "@/engine/rng";
import { Session, HERO } from "@/game/session";
import { Notice } from "@/opponents/notice";
import { decide } from "@/opponents/decide";
import { boardProfile } from "@/strategy/board";
const [level, habit, seconds, part] = [Number(process.argv[2]), process.argv[3], Number(process.argv[4]), Number(process.argv[5] ?? 0)];
const HANDS = 150;
const play = (s: HandState, g: Session, rng: () => number): Action => {
  const t = g.level.typical;
  const usual = decide(s, { ...t, balanced: false }, g.read, rng);
  if (s.street === 0) return habit === "loose" && usual.type === "fold" && rng() < 0.4 && s.currentBet <= 10 ? { type: "call" } : usual;
  const l = legalActions(s);
  const power = boardProfile(boardOf(s)).power[comboIndex(...(s.setup.holes[HERO] as [number, number]))];
  if (habit === "folds" && !l.canCheck) return power > 0.93 ? usual : { type: "fold" };
  if (habit === "calls" && !l.canCheck) return power > 0.25 ? (usual.type === "raise" ? usual : { type: "call" }) : usual;
  if (habit === "bets" && l.canCheck && l.canRaise) return { type: "raise", to: Math.max(l.minTo, Math.min(l.maxTo, Math.round(potOf(s) * 0.6))) };
  return usual;
};
const real = Notice.prototype.traits;
const until = Date.now() + seconds * 1000;
const sums = { on: [0, 0, 0], off: [0, 0, 0] };
for (let game = part * 1000; Date.now() < until; game++) for (const mode of ["on", "off"] as const) {
  Notice.prototype.traits = mode === "on" ? real : function (this: Notice) { return (this as unknown as { typical: ReturnType<typeof real> }).typical; };
  const g = new Session(level as 5, 5000 + game);
  const rng = seededRng(game);
  for (let h = 0; h < HANDS; h++) {
    g.deal();
    while (!g.hand.done) { if (g.waitingForHero) g.apply(play(g.hand, g, rng)); else g.stepOpponent(); }
    if (h >= 40) { const x = g.hand.net[HERO] / 2; const q = sums[mode]; q[0]++; q[1] += x; q[2] += x * x; }
  }
  if (mode === "on" && game === part * 1000) { const t = real.call((g as unknown as { habits: Notice }).habits); console.log(habit, "looks like", Object.entries(t).map(([k, v]) => `${k} ${typeof v === "number" ? v.toFixed(2) : v}`).join(", ")); }
}
for (const m of ["on", "off"] as const) { const [n, a, b] = sums[m]; console.log(`L${level} ${habit} noticed ${m}: ${((a / n) * 100).toFixed(1)} ± ${(Math.sqrt((b / n - (a / n) ** 2) / n) * 100).toFixed(1)} bb/100 over ${n}`); }
