---
intro: The same hand can be great on one board and worthless on another. Reading the board means seeing what it could give everyone else.
---
## Dry and wet

A **dry** board has few draws: ranks far apart, different suits. Whoever is ahead usually stays ahead.

A **wet** board has many: two or three of a suit, ranks close together. The best hand can change on any card.

```diagram
kind: boards
items:
  - {label: "Dry: king, seven, deuce, no suits in common", board: Ks 7d 2c}
  - {label: "Medium: a flush draw but few straights", board: Qh 8h 3c}
  - {label: "Wet: straights, flush draws and pairs everywhere", board: 10h 9h 8c}
```

```hand
ask: On which flop is a pair of aces with this hand in more danger?
hole: As Ad
choices: ["J♣ 10♣ 9♦", "A pair-free Q♠ 7♦ 2♥"]
answer: "J♣ 10♣ 9♦"
why: Straights, two pairs, sets and strong draws are all likely there. On the other flop, almost nothing beats you.
```

## Find the best possible hand

The best possible hand on a board is called **the nuts**. Make a habit of finding it on every street. It takes a few seconds and tells you how worried to be.

1. Are there three of a suit? A flush is possible.
2. Do three of the ranks fit inside five in a row, like 9, 8 and 6? A straight is possible.
3. Is the board paired? A full house or four of a kind is possible.
4. If none of these, the best hand is a set of the top card.

```hand
ask: What are the nuts here?
board: Qd 9d 4d Kc 2s
choices: [A flush with the ace of diamonds, A straight, Three kings]
answer: A flush with the ace of diamonds
why: Three diamonds make a flush possible, and the ace-high flush is the best one. The board isn't paired, so there are no full houses.
```

```hand
ask: And here?
board: Jc 8s 8h 4d 2c
choices: [Four eights, A full house with jacks, A straight]
answer: Four eights
why: The board is paired, so someone could hold the other two eights.
```

## How your hand changes

Rank your hand against what's possible, not by its name. Two pair sounds strong. On 9♥ 8♥ 7♥ 6♣ it loses to any ten, any five and any two hearts.

A useful question on each new card is: **who does this help?** Cards that complete obvious draws help the player who has been calling. High cards often help the player who raised before the flop.

```hand
ask: You bet the flop and turn with this hand and got called twice. The river is the 5♥. They suddenly bet the full pot. How strong is your hand now?
hole: Ac Kd
board: Kh 9h 4s 2c 5h
choices: [Much weaker than it was, About the same, Stronger]
answer: Much weaker than it was
why: The third heart completes the draw they were most likely calling with, and now they bet for the first time. One pair rarely wins here.
```

## Boards that hit the raiser

The player who raised before the flop has more big cards: aces, kings, high pairs. The caller has more medium pairs and connected cards.

- **A K 5 or K 7 2** suits the raiser. Bet often, and small.
- **8 7 6 or 7 6 5** suits the caller. Slow down without a real hand.

```check
- ask: Which flop is driest?
  choices: [K♠ 7♦ 2♣, Q♥ J♥ 9♣, 8♠ 7♠ 6♦]
  answer: K♠ 7♦ 2♣
  why: No flush draw, and the ranks are too far apart for a straight draw to matter.
- ask: What does "the nuts" mean?
  choices: [The best possible hand on this board, Any flush or better, A lucky river card]
  answer: The best possible hand on this board
  why: It changes with each new card, so look for it again on every street.
- ask: The board is 10♠ 10♦ 6♠ 3♥ and you hold two spades, so any spade gives you a flush. What should you still worry about?
  choices: [A full house already beating a flush, Running out of time, Nothing]
  answer: A full house already beating a flush
  why: On a paired board, some hands beat a flush even when you hit.
- ask: You raised, one player called, and the flop is A♦ K♣ 5♠. Who does it favor?
  choices: [You, The caller, Neither]
  answer: You
  why: Raisers hold more aces and kings than callers do.
- ask: You hold two pair on 9♠ 8♠ 7♠ 6♦. How strong is it?
  choices: [Fragile, Nearly unbeatable]
  answer: Fragile
  why: Any five or ten makes a straight and any two spades make a flush.
```
