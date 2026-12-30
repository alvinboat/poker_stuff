import { shuffle, type Rng } from "@/engine/rng";
import { CHAPTERS, dayOf, DRILLS, type DrillId } from "@/content/titles";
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
export function dailyMix(p: Progress, now: number, rng: Rng, checks: readonly Question[] = [], size = MIX_SIZE): Question[] {
  const open = openDrills(p);
  // Up to a third of the set brings back quick-check questions that went wrong.
  const again = shuffle(rng, checks.filter((q) => q.id && p.missed.includes(q.id))).slice(0, Math.floor(size / 3));
  if (!open.length) return again;
  const fresh = Array.from({ length: size - again.length }, (_, n) => {
    // The first few questions touch each open skill once, so nothing is left out.
    if (n < Math.min(open.length, 4)) return makeQuestion(open[n % open.length], rng);
    return makeQuestion(weighted(p, open, now, rng), rng);
  });
  return shuffle(rng, [...again, ...fresh]);
}

export const WARM_UP_SIZE = 5;

/**
 * Questions on the days before `slug`: missed ones first, then the last few
 * days, with one freshly dealt question from a drill already taught.
 */
export function warmUp(p: Progress, slug: string, now: number, rng: Rng, checks: readonly Question[], size = WARM_UP_SIZE): Question[] {
  const day = dayOf(slug);
  const dayOfCheck = (q: Question) => dayOf(q.id?.split(":")[0] ?? "");
  const earlier = checks.filter((q) => dayOfCheck(q) > 0 && dayOfCheck(q) < day);
  const missed = shuffle(rng, earlier.filter((q) => p.missed.includes(q.id!))).slice(0, size - 1);
  const drills = CHAPTERS.slice(0, day - 1).flatMap((c) => c.drills) as DrillId[];
  const fresh = drills.length ? [makeQuestion(weighted(p, drills, now, rng), rng)] : [];
  // Recent days need the review most, but older ones still turn up.
  const rest = shuffle(rng, earlier.filter((q) => !missed.includes(q)))
    .map((q) => ({ q, order: rng() * (1 + (day - dayOfCheck(q)) / 3) }))
    .sort((a, b) => a.order - b.order)
    .map(({ q }) => q);
  return shuffle(rng, [...missed, ...fresh, ...rest.slice(0, size - missed.length - fresh.length)]);
}

function weighted(p: Progress, ids: readonly DrillId[], now: number, rng: Rng): DrillId {
  const weights = ids.map((id) => skillWeight(p.skills[id], now));
  let roll = rng() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < ids.length; i++) if ((roll -= weights[i]) <= 0) return ids[i];
  return ids[ids.length - 1];
}
