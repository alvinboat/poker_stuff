import type { Card } from "@/engine/cards";

/** One multiple-choice question. Lessons, quick checks and drills all use this shape. */
export interface Question {
  /** The drill this belongs to, when it came from one. */
  drill?: string;
  /** "chapter:question" for questions written for a chapter's quick check. */
  id?: string;
  text: string;
  /** Your own cards. */
  hole?: Card[];
  board?: Card[];
  /** Other hands to show, for comparisons. */
  hands?: { label: string; cards: Card[] }[];
  /** Short facts shown beside the cards, such as the pot. */
  facts?: [string, string][];
  /** Extra lines, such as the betting so far. */
  lines?: string[];
  choices: string[];
  answer: number;
  explain: string;
  /** How the tests check the answer. See src/content/verify.ts. */
  verify?: string;
}
