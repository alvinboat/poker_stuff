/** The guide's order. Text lives in content/lessons. */
export interface Chapter {
  slug: string;
  title: string;
  /**
   * Drills this chapter teaches enough to do. They join the daily mix once it's
   * done and top up its quick check. Empty when the drill belongs to a later chapter.
   */
  drills: string[];
}

export const PARTS: { title: string; goal: string; chapters: Chapter[] }[] = [
  {
    title: "Basics", goal: "Play a full hand correctly and fold the right hands before the flop.",
    chapters: [
      { slug: "how-a-hand-works", title: "How a hand works", drills: ["track-the-pot"] },
      { slug: "hand-rankings", title: "Hand rankings", drills: ["who-wins"] },
      { slug: "position", title: "Position", drills: [] },
      { slug: "starting-hands", title: "Starting hands", drills: ["starting-hands"] },
    ],
  },
  {
    title: "Math", goal: "Decide whether a call makes money, in your head.",
    chapters: [
      { slug: "outs-and-equity", title: "Outs and equity", drills: ["count-your-outs"] },
      { slug: "pot-odds", title: "Pot odds", drills: ["pot-odds"] },
      { slug: "expected-value", title: "Expected value and implied odds", drills: ["pot-odds"] },
    ],
  },
  {
    title: "Betting", goal: "Bet for a reason and choose a sensible size.",
    chapters: [
      { slug: "why-you-bet", title: "Why you bet", drills: [] },
      { slug: "bet-sizing", title: "Bet sizing", drills: ["bet-sizing"] },
      { slug: "reading-the-board", title: "Reading the board", drills: ["who-wins"] },
      { slug: "turn-and-river", title: "Turn and river play", drills: ["bet-sizing"] },
      { slug: "bluffing", title: "Bluffing", drills: ["bluff-or-give-up"] },
    ],
  },
  {
    title: "People", goal: "Change your play based on who you're up against.",
    chapters: [
      { slug: "ranges", title: "Putting opponents on a range", drills: [] },
      { slug: "player-types", title: "Player types and how to beat them", drills: ["read-the-player"] },
    ],
  },
  {
    title: "The casino", goal: "Sit down at a real table without surprises.",
    chapters: [
      { slug: "customs", title: "Customs and etiquette", drills: ["track-the-pot"] },
      { slug: "bankroll", title: "Bankroll, tilt and luck", drills: ["pot-odds"] },
    ],
  },
];

export const CHAPTERS = PARTS.flatMap((p) => p.chapters);

export const DRILLS = [
  { id: "who-wins", title: "Who wins?", asks: "Which of these hands is best on this board?" },
  { id: "starting-hands", title: "Starting hands", asks: "Raise, call or fold from this seat?" },
  { id: "count-your-outs", title: "Count your outs", asks: "How many cards improve your hand, and how often do they come?" },
  { id: "pot-odds", title: "Pot odds", asks: "Is this call worth the price?" },
  { id: "track-the-pot", title: "Track the pot", asks: "After this betting, how much is in the middle?" },
  { id: "bet-sizing", title: "Bet sizing", asks: "How much should you bet here, and why?" },
  { id: "bluff-or-give-up", title: "Bluff or give up", asks: "Is this a good spot to bluff?" },
  { id: "read-the-player", title: "Read the player", asks: "Given how they've played, what kind of player is this?" },
] as const;
export type DrillId = (typeof DRILLS)[number]["id"];

export const chapterTitle = (slug: string) => CHAPTERS.find((c) => c.slug === slug)?.title ?? slug;
export const drillTitle = (id: string) => DRILLS.find((d) => d.id === id)?.title ?? id;
