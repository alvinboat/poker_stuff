import type { Progress, SkillProgress } from "@/storage/progress";

const DAY = 86_400_000;
/** Days until a skill comes back, by how many times in a row it has gone well. */
export const GAPS = [1, 3, 7, 14, 30];

export const newSkill = (): SkillProgress => ({ seen: 0, right: 0, stage: 0, due: 0, misses: 0 });

/** Records one drill answer. */
export function recordAnswer(s: SkillProgress | undefined, right: boolean, now: number): SkillProgress {
  const x = { ...(s ?? newSkill()) };
  x.stage = Math.max(0, Math.min(GAPS.length - 1, Math.round(x.stage)));
  x.seen++;
  if (right) {
    x.right++;
    x.misses = Math.max(0, x.misses - 0.5);
    // Only a skill that was due moves further out, so one long session can't push it a month away.
    if (x.due <= now && x.misses < 1) {
      x.due = now + GAPS[x.stage] * DAY;
      x.stage = Math.min(GAPS.length - 1, x.stage + 1);
    }
  } else {
    x.misses = Math.min(10, x.misses + 1);
    x.stage = 0;
    x.due = now + DAY;
  }
  return x;
}

/** A mistake in a mock game makes the matching drill come up sooner. */
export function recordGameMistake(s: SkillProgress | undefined, now: number): SkillProgress {
  const x = { ...(s ?? newSkill()) };
  x.misses = Math.min(10, x.misses + 1);
  x.stage = 0;
  x.due = Math.min(x.due || Infinity, now);
  return x;
}

/** How strongly the daily mix should favour a skill. */
export function skillWeight(s: SkillProgress | undefined, now: number): number {
  if (!s) return 2;
  return (s.due <= now ? 2 : 0.5) + Math.min(4, s.misses);
}

/** Saves the answer to any question: drills feed the schedule, quick-check misses come back until they're right. */
export function recordQuestion(p: Progress, q: { id?: string; drill?: string }, right: boolean, now: number): Progress {
  let next = p;
  if (q.drill) next = withSkill(next, q.drill, (s) => recordAnswer(s, right, now));
  if (q.id) next = { ...next, missed: right ? next.missed.filter((m) => m !== q.id) : [...new Set([...next.missed, q.id])] };
  return next;
}

export function withSkill(p: Progress, id: string, change: (s: SkillProgress | undefined) => SkillProgress): Progress {
  return { ...p, skills: { ...p.skills, [id]: change(p.skills[id]) } };
}
