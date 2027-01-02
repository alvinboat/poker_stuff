/**
 * Starting-hand charts for a nine-handed cash game with stacks of about 100 big
 * blinds: a balanced baseline. See SOURCES.md for where the numbers come from.
 */
import { parseRange, type HandClass } from "@/engine/ranges";
import type { Position } from "@/engine/table";

/** Hands to raise when everyone before you has folded, tightest seat first. */
export const OPEN_TEXT: [Position, string][] = [
  ["UTG", "66+, ATs+, A5s, KTs+, QTs+, JTs, T9s, AJo+, KQo"],
  ["UTG+1", "55+, ATs+, A5s-A4s, KTs+, QTs+, J9s+, T9s, 98s, AJo+, KQo"],
  ["UTG+2", "44+, A9s+, A5s-A3s, KTs+, Q9s+, J9s+, T9s, 98s, 87s, ATo+, KQo"],
  ["LJ", "33+, A7s+, A5s-A2s, K9s+, Q9s+, J9s+, T9s, 98s, 87s, 76s, ATo+, KJo+"],
  ["HJ", "22+, A2s+, K9s+, Q9s+, J8s+, T8s+, 97s+, 87s, 76s, 65s, ATo+, KJo+, QJo"],
  ["CO", "22+, A2s+, K6s+, Q8s+, J8s+, T8s+, 97s+, 86s+, 75s+, 65s, 54s, A8o+, KTo+, QTo+, JTo"],
  ["BTN", "22+, A2s+, K2s+, Q4s+, J6s+, T6s+, 96s+, 85s+, 75s+, 64s+, 54s, 43s, A2o+, K8o+, Q9o+, J9o+, T8o+, 98o"],
];
const SB_OPEN = "22+, A2s+, K3s+, Q5s+, J7s+, T7s+, 96s+, 85s+, 75s+, 64s+, 54s, A2o+, K8o+, Q9o+, J9o+, T9o";

export const OPEN: Record<Position, ReadonlySet<HandClass>> = {
  ...(Object.fromEntries(OPEN_TEXT.map(([p, t]) => [p, parseRange(t)])) as Record<Position, Set<HandClass>>),
  SB: parseRange(SB_OPEN),
  // Folded to the big blind is a win, so this seat never opens.
  BB: new Set(),
};
export const OPENING_SEATS: Position[] = ["UTG", "UTG+1", "UTG+2", "LJ", "HJ", "CO", "BTN", "SB"];

export interface Response {
  raise: ReadonlySet<HandClass>;
  call: ReadonlySet<HandClass>;
}
const response = (raise: string, call: string): Response => ({ raise: parseRange(raise), call: parseRange(call) });

export type Group = "early" | "middle" | "late";
export const groupOf = (p: Position): Group =>
  p.startsWith("UTG") ? "early" : p === "LJ" || p === "HJ" ? "middle" : "late";

/** Facing one raise of about 3 to 5 big blinds, by where the raise came from. `soundPlay` adjusts for other sizes. */
export const VS_RAISE: Record<"seat" | "SB" | "BB", Record<Group, Response>> = {
  // From any seat that isn't a blind, acting after the raiser for the rest of the hand.
  seat: {
    early: response("QQ+, AKs, AKo", "JJ-22, AQs-AJs, KQs, QJs, JTs, AQo"),
    middle: response("JJ+, AQs+, A5s-A4s, AKo", "TT-22, AJs-ATs, KJs+, QJs, JTs, T9s, 98s, AQo"),
    late: response("TT+, AJs+, A5s-A2s, KQs, AQo+", "99-22, ATs-A9s, KTs-KJs, QTs+, J9s+, T9s, 98s, 87s, 76s, AJo, KQo"),
  },
  // The small blind acts first on every later street, so it raises or folds more than it calls.
  SB: {
    early: response("QQ+, AKs, AKo", "JJ-88, AQs-AJs, KQs"),
    middle: response("JJ+, AQs+, A5s-A4s, AKo", "TT-77, AJs, KQs, QJs, JTs, AQo"),
    late: response("TT+, AJs+, A5s-A2s, KQs, AQo+", "99-55, ATs, KTs-KJs, QTs+, JTs, T9s, AJo, KQo"),
  },
  // The big blind already has money in and closes the action, so it calls the widest.
  BB: {
    early: response("QQ+, AKs, AKo", "JJ-22, AQs-ATs, A5s-A2s, KTs+, QTs+, J9s+, T9s, 98s, 87s, 76s, 65s, AQo-AJo, KQo"),
    middle: response("JJ+, AQs+, A5s-A4s, AKo", "TT-22, AJs-A6s, A3s-A2s, K9s+, Q9s+, J8s+, T8s+, 97s+, 86s+, 75s+, 65s, 54s, AQo-ATo, KJo+, QJo"),
    late: response("TT+, AJs+, A5s-A2s, KQs, AQo+", "99-22, ATs-A6s, K6s-KJs, Q8s+, J8s+, T7s+, 96s+, 85s+, 75s+, 64s+, 54s, AJo-A8o, KTo+, Q9o+, J9o+, T9o, 98o"),
  },
};

/** When one or more players have just called the big blind in front of you. */
export const VS_LIMP: Record<Group | "SB" | "BB", Response> = {
  early: response("88+, ATs+, KJs+, QJs, AJo+, KQo", "77-22, A9s-A2s, KTs, QTs, JTs, T9s, 98s, 87s"),
  middle: response("77+, A9s+, KTs+, QTs+, JTs, ATo+, KJo+", "66-22, A8s-A2s, K9s, Q9s, J9s, T9s, 98s, 87s, 76s, 65s, QJo"),
  late: response("66+, A8s+, A5s, K9s+, QTs+, JTs, T9s, ATo+, KJo+, QJo", "55-22, A7s-A6s, A4s-A2s, K8s-K5s, Q9s-Q8s, J9s-J8s, T8s, 97s+, 86s+, 75s+, 64s+, 54s, A9o-A8o, KTo, QTo, JTo, T9o"),
  SB: response("88+, ATs+, KJs+, QJs, AJo+, KQo", "77-22, A9s-A2s, KTs-K5s, QTs-Q8s, J8s+, T7s+, 96s+, 86s+, 75s+, 64s+, 54s, ATo-A9o, KTo-KJo, QTo+, JTo, T9o"),
  BB: response("99+, ATs+, KJs+, QJs, AJo+, KQo", ""),
};

/**
 * You raised first and someone re-raised, by where you raised from. A re-raise makes money with any
 * two cards if it works about seven times in ten, so each seat keeps enough hands to prevent that.
 */
export const VS_THREE_BET: Record<Group, Response> = {
  early: response("KK+, AKs, A5s", "QQ-88, AQs-AJs, KQs, AKo"),
  middle: response("QQ+, AKs, AKo, A5s", "JJ-66, AQs-ATs, KTs+, QTs+, JTs, AQo"),
  late: response("QQ+, AKs, AKo, A5s-A3s", "JJ-55, AQs-A9s, K9s+, Q9s+, J9s+, T9s, 98s, 87s, 76s, AQo-AJo, KQo"),
};

/** There has already been a raise and a re-raise, and you haven't raised. */
export const VS_COLD_THREE_BET: Response = response("KK+, AKs", "QQ, AKo");

/**
 * You re-raised and the first raiser raised again, by where they first raised from. This works for them with
 * any two cards if you fold six times in ten, and the later their seat, the more hands you re-raised with.
 */
export const VS_FOUR_BET: Record<Group, Response> = {
  early: response("KK+", "QQ, AKs"),
  middle: response("KK+", "QQ, AKs, AKo"),
  late: response("KK+", "QQ-JJ, AQs+, AKo"),
};

/** Any other pot with four bets or more. Nearly always a very big pair. */
export const VS_MANY_RAISES: Response = response("KK+", "QQ, AKs");
