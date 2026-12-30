import { pick, type Rng } from "@/engine/rng";
import { CHAPTERS, DRILLS, type DrillId } from "@/content/titles";
import type { Progress } from "@/storage/progress";
import { makeQuestion } from "./generate";
import type { Question } from "./question";
import { skillWeight } from "./schedule";

export const MIX_SIZE = 12;

/** Drills from finished chapters, plus any that mock games showed a need for. */
export function openDrills(p: Progress): DrillId[] {
  const open = new Set<string>(CHAPTERS.filter((c) => p.lessons[c.slug]?.done).flatMap((c) => c.drills));
  for (const [id, s] of Object.entries(p.skills)) if (s.misses > 0) open.add(id);
  return DRILLS.map((d) => d.id).filter((id) => open.has(id));
}

export const dueDrills = (p: Progress, now: number) => openDrills(p).filter((id) => (p.skills[id]?.due ?? 0) <= now);

/** A short set that leans toward skills that are due or shaky. */
export function dailyMix(p: Progress, now: number, rng: Rng, size = MIX_SIZE): Question[] {
  const open = openDrills(p);
  if (!open.length) return [];
  const weights = open.map((id) => skillWeight(p.skills[id], now));
  const total = weights.reduce((a, b) => a + b, 0);
  return Array.from({ length: size }, (_, n) => {
    // The first few questions touch each open skill once, so nothing is left out.
    if (n < Math.min(open.length, 4)) return makeQuestion(open[n % open.length], rng);
    let roll = rng() * total;
    for (let i = 0; i < open.length; i++) if ((roll -= weights[i]) <= 0) return makeQuestion(open[i], rng);
    return makeQuestion(pick(rng, open), rng);
  });
}
