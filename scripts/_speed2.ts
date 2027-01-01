/** Temporary: picks flops that lie close to all others. */
import { writeFileSync } from "node:fs";
import { seededRng } from "@/engine/rng";
import { distance, flopFeatures } from "@/solver/book";
const K = Number(process.argv[2]);
const seen = new Map<string, { f: number[]; n: number; board: number[] }>();
for (let i = 0; i < 52; i++) for (let j = 0; j < i; j++) for (let k = 0; k < j; k++) {
  const f = flopFeatures([i, j, k]), key = f.join();
  const x = seen.get(key);
  if (x) x.n++; else seen.set(key, { f, n: 1, board: [i, j, k] });
}
const all = [...seen.values()], D = all.map((a) => all.map((b) => distance(a.f, b.f)));
const cost = (m: number[]) => all.reduce((s, x, i) => s + x.n * Math.min(...m.map((j) => D[i][j])), 0) / 22100;
// Start greedily, then improve by reassigning.
const near = all.map(() => 99);
let m: number[] = [];
while (m.length < K) {
  let best = -1, gain = -1;
  for (let j = 0; j < all.length; j++) { let g = 0; for (let i = 0; i < all.length; i++) g += all[i].n * Math.max(0, near[i] - D[i][j]); if (g > gain) { gain = g; best = j; } }
  m.push(best); for (let i = 0; i < all.length; i++) near[i] = Math.min(near[i], D[i][best]);
}
for (let r = 0; r < 20; r++) {
  const own = all.map((_, i) => m.reduce((b, j, k) => (D[i][j] < D[i][m[b]] ? k : b), 0));
  m = m.map((_, k) => { const g = own.flatMap((x, i) => (x === k ? [i] : [])); return g.reduce((b, j) => (g.reduce((s, i) => s + all[i].n * D[i][j], 0) < g.reduce((s, i) => s + all[i].n * D[i][b], 0) ? j : b), g[0]); });
}
void seededRng;
const name = (c: number) => "23456789TJQKA"[c >> 2] + "cdhs"[c & 3];
const text = m.map((j) => all[j].board.sort((a, b) => b - a).map(name).join("")).sort();
const worst = Math.max(...all.map((_, i) => Math.min(...m.map((j) => D[i][j]))));
console.log(K, "average distance", cost(m).toFixed(2), "worst", worst.toFixed(1), "different", all.length);
writeFileSync("scripts/flops.txt", text.join(" ").replace(/((?:\S+ ){11}\S+) /g, "$1\n") + "\n");
