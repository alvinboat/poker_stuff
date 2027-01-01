/** Grades worked out since the app was opened, so a review doesn't have to work them out again. */
import type { Decision } from "@/grading/grade";

const known = new Map<string, Decision[]>();

export const remember = (game: string, hand: number, decisions: Decision[]) => void known.set(`${game} ${hand}`, decisions);
export const remembered = (game: string, hand: number) => known.get(`${game} ${hand}`);
