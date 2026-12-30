import { shuffle, type Rng } from "./rng";

/** A card is 0..51: rank * 4 + suit. Rank 0 is a deuce, 12 is an ace. */
export type Card = number;

export const RANKS = "23456789TJQKA";
export const SUITS = "cdhs";
export const SUIT_SYMBOLS = ["♣", "♦", "♥", "♠"];
const RANK_NAMES = [
  "deuce", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "jack", "queen", "king", "ace",
];

export const rankOf = (c: Card) => c >> 2;
export const suitOf = (c: Card) => c & 3;
export const makeCard = (rank: number, suit: number): Card => rank * 4 + suit;

export function parseCard(text: string): Card {
  const rank = RANKS.indexOf(text[0]);
  const suit = SUITS.indexOf(text[1]);
  if (text.length !== 2 || rank < 0 || suit < 0) throw new Error(`Not a card: "${text}"`);
  return makeCard(rank, suit);
}

/** Parses "AhKd" or "Ah Kd". */
export function parseCards(text: string): Card[] {
  const compact = text.replace(/\s+/g, "");
  const cards: Card[] = [];
  for (let i = 0; i < compact.length; i += 2) cards.push(parseCard(compact.slice(i, i + 2)));
  if (new Set(cards).size !== cards.length) throw new Error(`Repeated card in "${text}"`);
  return cards;
}

export const cardCode = (c: Card) => RANKS[rankOf(c)] + SUITS[suitOf(c)];
export const cardLabel = (c: Card) => {
  const r = RANKS[rankOf(c)];
  return (r === "T" ? "10" : r) + SUIT_SYMBOLS[suitOf(c)];
};
export const cardsLabel = (cards: readonly Card[]) => cards.map(cardLabel).join(" ");
export const suitName = (suit: number) => ["club", "diamond", "heart", "spade"][suit];
export const rankName = (rank: number) => RANK_NAMES[rank];
export const rankPlural = (rank: number) => (rank === 4 ? "sixes" : RANK_NAMES[rank] + "s");

export const fullDeck = (): Card[] => Array.from({ length: 52 }, (_, i) => i);
export const shuffledDeck = (rng: Rng) => shuffle(rng, fullDeck());

export function deckWithout(dead: readonly Card[]): Card[] {
  const gone = new Set(dead);
  return fullDeck().filter((c) => !gone.has(c));
}
