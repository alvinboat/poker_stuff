---
intro: You need to know what beats what without stopping to think. There are nine kinds of hand, and one rule for breaking ties.
---
## From best to worst

```diagram
kind: rankings
```

The rarer the hand, the more it's worth. A **straight** is five ranks in a row. A **flush** is five cards of one suit. A **full house** is three of one rank and two of another.

An ace can be high (A K Q J 10) or low (5 4 3 2 A) in a straight. It can't sit in the middle, so Q K A 2 3 is nothing.

```hand
ask: Who wins?
hands:
  You: Qh 4h
  Them: Js 10d
board: Kh 9h 2h Qs 3c
choices: [You, Them, Split pot]
answer: You
why: You have a flush in hearts. They have a king-high straight, and a flush beats a straight.
verify: winner
```

## Breaking ties

When two players have the same kind of hand, compare the cards that make it, highest first. If those match, compare the leftover cards, called **kickers**. Only the best five cards count. A sixth card never matters.

```hand
ask: You both have a pair of aces. Who wins?
hands:
  You: Ac Kd
  Them: As Qh
board: Ad 9s 6h 4c 2d
choices: [You, Them, Split pot]
answer: You
why: The pairs are equal, so the kicker decides. Your king beats their queen.
verify: winner
```

Kickers are why AK is so much better than A4. When both make a pair of aces, AK usually wins.

```hand
ask: Same idea, different board. Who wins?
hands:
  You: Ac 5d
  Them: As 3h
board: Ad Ks Qh Jc 8d
choices: [You, Them, Split pot]
answer: Split pot
why: You both play a pair of aces with king, queen and jack from the board. Your five and their three are sixth cards, so they don't count.
verify: winner
```

## Mistakes to avoid

- **Two pair on a paired board.** If the board pairs, everyone shares that pair. Check what your own cards add.
- **Three pair isn't a hand.** You keep the best two pairs and the highest card left.
- **Suits are equal.** Spades don't beat hearts.
- **Four to a flush on the board.** Anyone with one card of that suit has a flush, and the highest one wins.

```hand
ask: Who wins?
hands:
  You: Kh Kd
  Them: 9c 8s
board: 9d 9s 4h 4c 2s
choices: [You, Them, Split pot]
answer: Them
why: You have two pair, kings and nines. They have a full house, nines full of fours.
verify: winner
```

```check
- ask: Which is better?
  choices: [A flush, A straight, Three of a kind]
  answer: A flush
  why: A flush beats a straight, and a straight beats three of a kind.
- ask: Which full house is best?
  choices: [Tens full of twos, Nines full of aces, Eights full of kings]
  answer: Tens full of twos
  why: Compare the three of a kind first. The pair only matters when the threes are equal.
- ask: You hold J♠ J♥ on a board of J♦ 7♣ 7♠ 3♥ 2♦. What do you have?
  choices: [A full house, Three of a kind, Two pair]
  answer: A full house
  why: Three jacks from your pair plus the board, and the pair of sevens.
- ask: You hold A♠ 2♠ on K♠ 9♠ 4♠ 7♦ 7♥. Your opponent has Q♠ J♠. Who wins?
  choices: [You, They do, Split pot]
  answer: You
  why: You both have flushes. Yours has the ace.
- ask: Is 2 3 4 5 A a straight?
  choices: ["Yes, the lowest one", "Yes, the highest one", "No"]
  answer: "Yes, the lowest one"
  why: The ace plays as a one, making a five-high straight.
```
