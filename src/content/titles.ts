/** The guide's order: thirty days in four weeks. Text lives in content/lessons, practice tables in src/practice/recipes.ts. */
export interface Chapter {
  slug: string;
  title: string;
  /** One line for the guide's list. */
  about: string;
  /** Rough minutes for the whole day. */
  minutes: number;
  /**
   * Drills this day teaches enough to do. They join the daily mix once it's done
   * and add a couple of fresh questions to its quick check. Empty when the drill
   * belongs to a later day.
   */
  drills: string[];
}

export const PARTS: { title: string; goal: string; chapters: Chapter[] }[] = [
  {
    title: "Rules and starting hands", goal: "Follow any hand without help, and play the right hands before the flop.",
    chapters: [
      { slug: "how-a-hand-works", title: "How a hand works", about: "The blinds, the four betting rounds and what you can do on your turn", minutes: 40, drills: [] },
      { slug: "hand-rankings", title: "Hand rankings", about: "What beats what, kickers and split pots", minutes: 40, drills: ["who-wins"] },
      { slug: "betting-rules", title: "Betting rules and side pots", about: "Raise sizes, all-ins, and keeping track of the money", minutes: 45, drills: ["track-the-pot"] },
      { slug: "position", title: "Position", about: "Why your seat matters as much as your cards", minutes: 40, drills: [] },
      { slug: "starting-hands", title: "Raising first in", about: "Which hands to play from each seat when nobody has raised", minutes: 50, drills: [] },
      { slug: "facing-raises", title: "Facing raises", about: "When to fold, call or re-raise, and what to do when it happens to you", minutes: 50, drills: ["starting-hands"] },
      { slug: "limps-and-blinds", title: "Limped pots and the blinds", about: "Punishing limpers, and losing less from the two worst seats", minutes: 50, drills: ["starting-hands"] },
      { slug: "week-1-game", title: "Week 1 game", about: "A review of the week and 25 hands against beginners", minutes: 60, drills: ["who-wins", "track-the-pot", "starting-hands"] },
    ],
  },
  {
    title: "Math and the flop", goal: "Decide whether a call makes money, and play the flop with a reason.",
    chapters: [
      { slug: "outs-and-equity", title: "Outs and equity", about: "Counting the cards that help you, and how often they come", minutes: 45, drills: ["count-your-outs"] },
      { slug: "pot-odds", title: "Pot odds", about: "The price of a call, and when it's worth paying", minutes: 50, drills: ["pot-odds"] },
      { slug: "expected-value", title: "Expected value and implied odds", about: "Judging a decision by its average, and the money still to come", minutes: 50, drills: ["pot-odds"] },
      { slug: "reading-the-board", title: "Reading the board", about: "The best possible hand, wet and dry boards, and how strong you really are", minutes: 45, drills: ["who-wins"] },
      { slug: "why-you-bet", title: "Why you bet", about: "Value, bluffs and the bets that have no reason", minutes: 45, drills: [] },
      { slug: "flop-with-the-lead", title: "The flop when you raised", about: "Continuation bets: when, how big and against how many", minutes: 50, drills: [] },
      { slug: "flop-facing-a-bet", title: "The flop when you called", about: "Folding, calling and raising against someone else's bet", minutes: 50, drills: [] },
      { slug: "week-2-game", title: "Week 2 game", about: "A review of the week and 30 hands at the home game", minutes: 60, drills: ["count-your-outs", "pot-odds"] },
    ],
  },
  {
    title: "Turn, river and bet sizes", goal: "Plan a whole hand, get paid, and fold when you're beaten.",
    chapters: [
      { slug: "bet-sizing", title: "Bet sizing", about: "How much, and why", minutes: 50, drills: ["bet-sizing"] },
      { slug: "turn-play", title: "The turn", about: "Bet again, slow down or give up", minutes: 50, drills: ["bet-sizing"] },
      { slug: "turn-and-river", title: "The river", about: "Getting paid, thin value and cheap showdowns", minutes: 50, drills: ["bet-sizing"] },
      { slug: "facing-big-bets", title: "Facing big bets", about: "When a good hand isn't good enough", minutes: 50, drills: ["pot-odds"] },
      { slug: "bluffing", title: "Bluffing", about: "Choosing the few good spots and leaving the rest", minutes: 50, drills: ["bluff-or-give-up"] },
      { slug: "stack-depth", title: "Stack sizes", about: "How the money behind changes every decision", minutes: 45, drills: [] },
      { slug: "week-3-game", title: "Week 3 game", about: "A review of the week and 30 hands at the casino table", minutes: 60, drills: ["bet-sizing", "bluff-or-give-up"] },
    ],
  },
  {
    title: "People and the casino", goal: "Change your play to suit the table, and sit down at a real one without surprises.",
    chapters: [
      { slug: "ranges", title: "Putting opponents on a range", about: "Working out what they could have from what they've done", minutes: 50, drills: [] },
      { slug: "player-types", title: "Player types", about: "Four kinds of player and how to spot them", minutes: 45, drills: ["read-the-player"] },
      { slug: "adjusting", title: "Beating each type", about: "What to change against callers, folders and maniacs", minutes: 50, drills: ["read-the-player", "bluff-or-give-up"] },
      { slug: "multiway", title: "Pots with several players", about: "What changes when three or more see the flop", minutes: 45, drills: ["bet-sizing"] },
      { slug: "customs", title: "Customs and etiquette", about: "Everything that isn't about the cards", minutes: 45, drills: ["track-the-pot"] },
      { slug: "bankroll", title: "Bankroll, tilt and luck", about: "Surviving the swings, in your wallet and your head", minutes: 45, drills: ["starting-hands"] },
      { slug: "your-first-session", title: "Your first session", about: "A plan for the night, and 100 hands to finish the course", minutes: 120, drills: ["read-the-player", "bet-sizing", "pot-odds"] },
    ],
  },
];

export const CHAPTERS = PARTS.flatMap((p) => p.chapters);
export const dayOf = (slug: string) => CHAPTERS.findIndex((c) => c.slug === slug) + 1;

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
