import { seededRng } from "@/engine/rng";
import { RECIPES } from "@/practice/recipes";
import { bestKind, findSpot, rivals, CLEAR } from "@/practice/finder";
import { groupOf } from "@/strategy/board";
import { boardOf } from "@/engine/table";
import { HERO } from "@/game/session";
const slug = process.argv[2], secs = Number(process.argv[3] ?? 20);
const r = RECIPES[slug] as any; const rng = seededRng(5);
r.finds.forEach((make: any, k: number) => {
  const rows = new Map<string, number[]>(); const end = performance.now() + secs * 1000 / r.finds.length; let seen = 0;
  while (performance.now() < end) {
    const f = make(rng); const at = f.at; const rule = f.rule;
    let out: any = null;
    f.want = undefined; f.clear = -9; 
    f.at = (s: any) => { if (!at(s)) return false; out = s; return true; };
    f.rule = undefined;
    const spot = findSpot(f, rng, 400);
    const s = spot.hand; const l = rule?.(s); if (!l || !l.plays.length) continue;
    seen++;
    const key = `${groupOf ? (groupOf as any)(s.setup.holes[HERO], boardOf(s)) : ""} vs ${Math.min(3, rivals(s))} says ${l.plays.join("/")}`;
    const b = spot.best; const ok = l.plays.includes(b.kind);
    const row = rows.get(key) ?? [0, 0, 0]; row[0]++; if (ok) row[1]++; if (ok && b.gap >= (make(rng).clear ?? CLEAR)) row[2]++; rows.set(key, row);
  }
  console.log(`-- find ${k}: ${seen} spots with a rule`);
  for (const [key, [n, ok, clear]] of [...rows].sort((a, b) => b[1][0] - a[1][0])) console.log(`  ${key}: ${n}, agrees ${Math.round(ok / n * 100)}%, clearly ${Math.round(clear / n * 100)}%`);
});
