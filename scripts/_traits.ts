import { seededRng } from "@/engine/rng";
import { levelById, type LevelId } from "@/opponents/levels";
import { createTable } from "@/opponents/profile";
for (const l of [1, 2, 3, 4, 5] as LevelId[]) {
  const lv = levelById(l), rng = seededRng(1), m: Record<string, number> = {}; let n = 0;
  for (let i = 0; i < 400; i++) for (const o of createTable(rng, lv, 8)) { n++; for (const [k, v] of Object.entries(o.traits)) if (typeof v === "number") m[k] = (m[k] ?? 0) + v; }
  console.log(l, Object.entries(m).map(([k, v]) => `${k} ${(v / n).toFixed(2)}/${((lv.typical as never)[k] as number).toFixed(2)}`).join("  "));
}
