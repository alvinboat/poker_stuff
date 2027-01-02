---
intro: There are nine kinds of hand and one rule for breaking ties. By the end of this lesson you should be able to say who wins without stopping to think.
---
## From best to worst

```diagram
kind: rankings
```

The rarer the hand, the higher it ranks. So if you ever blank on whether a flush beats a straight, it does. Flushes come along less often.

A way to memorize it is to group them:

- **Pairs and their friends:** one pair, two pair, three of a kind.
- **The two that need all five cards to work together:** straight, flush.
- **The big ones:** full house, four of a kind, straight flush.

Those groups are already in order, from weakest to strongest. Below all of them is **high card**, a hand with nothing at all.

```hand
ask: Which is the best of these three hands?
choices: [Flush, Straight, Three of a kind]
answer: Flush
why: A flush beats a straight, and a straight beats three of a kind.
```

## Straights and flushes

A **straight** is five ranks in a row, in any suits. An ace can be high (A K Q J 10) or low (5 4 3 2 A). It can't sit in the middle, so Q K A 2 3 is nothing.

A straight is named by its top card. 9 8 7 6 5 is "nine high". The low one, 5 4 3 2 A, is only "five high", so it loses to every other straight.

A **flush** is five cards of one suit, in any order. Suits have no rank in poker. Spades don't beat hearts.

If you have five in a row that are also one suit, that's a **straight flush**, the rarest hand of all. The ace-high one is called a royal flush. You could play for years without seeing one.

```hand
ask: Who wins?
hands:
  You: Qh 4h
  Them: Js 10d
board: Kh 9h 2h Qs 3c
choices: [You, Them, Split pot]
answer: You
why: You have five hearts, a flush. They have K Q J 10 9, a straight. The flush is better.
verify: winner
```

```hand
ask: What do you have here?
hole: Ac 4d
board: 2h 3s 5c Kd 9h
choices: ["A straight, five high", A pair, Just an ace high]
answer: "A straight, five high"
why: The ace plays as a one, giving you 5 4 3 2 A.
```

## Full houses, sets and trips

A **full house** is three of one rank and two of another. To compare two of them, look at the three first. Sevens full of twos (7 7 7 2 2) beats sixes full of aces (6 6 6 A A). The pair only matters when the threes are the same.

Three of a kind comes in two forms, and players use different words for them:

- A **[[set]]** is made with a pair in your hand and one matching card on the board. It's well hidden.
- **Trips** use one card in your hand and a pair on the board. Everyone can see the pair, so it's easier to guess.

They rank exactly the same. A set just tends to win a bigger pot, because nobody sees it coming.

```hand
ask: Who wins?
hands:
  You: Kh Kd
  Them: 9c 8s
board: 9d 9s 4h 4c 2s
choices: [You, Them, Split pot]
answer: Them
why: You have two pair, kings and nines. They have a full house, nines full of fours. When the board has two pairs, a single matching card is huge.
verify: winner
```

## Breaking ties: kickers

Two players often have the same kind of hand. Then you compare cards, in this order:

1. The cards that make the hand. A pair of queens beats a pair of tens.
2. The leftover cards, highest first. These are called **kickers**.

Only the best five cards count. People who have played for years still forget that one.

> *1876.* Two pair, aces and eights, is called the dead man's hand. Wild Bill Hickok is supposed to have been holding it when he was shot from behind in a saloon in Deadwood. Nobody wrote down his cards at the time. The aces and eights come from the town barber, in a book printed fifty years later.

```hand
ask: You both have a pair of aces. Who wins?
hands:
  You: Ac Kd
  Them: As Qh
board: Ad 9s 6h 4c 2d
choices: [You, Them, Split pot]
answer: You
why: Your five cards are A A K 9 6. Theirs are A A Q 9 6. The king beats the queen.
verify: winner
```

```hand
ask: Nearly the same hands, on a different board. Who wins?
hands:
  You: Ac 5d
  Them: As 3h
board: Ad Ks Qh Jc 8d
choices: [You, Them, Split pot]
answer: Split pot
why: You both play A A K Q J, with the kickers from the board. Your five and their three are sixth cards, so they don't count.
verify: winner
```

This is why AK is so much better than A4. When both players make a pair of aces, the one with the bigger kicker usually wins, and it's hard to get away from a pair of aces.

> **Common mistake.** Calling a big bet with a weak kicker because "I have an ace too". A pair of aces with a bad kicker often wins a small pot or loses a big one.

## Reading your hand quickly

Go through the same steps every time. After a week it takes a second.

1. **Three or more of one suit on the board?** Check your suits for a flush.
2. **Three board cards close together?** Check for a straight.
3. **A pair on the board?** Someone may have three of a kind or a full house.
4. **Otherwise,** look for pairs between your cards and the board.

```hand
ask: What's your best hand?
hole: 9h 9c
board: 9s Kd Kh 5c 2d
choices: ["A full house, nines full of kings", "Three of a kind, nines with a king kicker", "Two pair, kings and nines"]
answer: "A full house, nines full of kings"
why: Three nines from your pair and the board, plus the pair of kings on the board.
```

```hand
ask: What's your best hand?
hole: As 6s
board: Ks 9s 4s 2s 9d
choices: ["A flush, ace high", "A pair of nines", "A flush, king high"]
answer: "A flush, ace high"
why: The board has four spades. Your ace makes the fifth and is the best spade anyone can have. Your six is a sixth spade, so it doesn't matter.
```

## When the board does the work

Sometimes the board pairs, or brings four to a straight or flush. Then everyone's hand improves together, and small differences decide it.

- **The board pairs.** Everyone has that pair. "Two pair" that includes the board's pair is weaker than it sounds.
- **Four of a suit on the board.** Anyone with one card of that suit has a flush, and the highest one wins.
- **Three pair doesn't exist.** You keep the best two pairs and the highest card left over.

```hand
ask: Who wins?
hands:
  You: 6h 6c
  Them: Ah 3d
board: Kd Ks 9c 9h 2s
choices: [You, Them, Split pot]
answer: Them
why: The board gives everyone two pair, kings and nines. Your sixes would be a third pair, which doesn't count. So the fifth card decides, and their ace beats the best you have.
verify: winner
```

That's called being **counterfeited**. The second pair on the board made your own pair worthless, and there was nothing you could have done about it. It happens to everyone who plays small pairs.

```worked
title: The kicker decides
you: CO
hole: Ad Qs
board: Ah 8d 5c 9s 3h
shows: {BB: Ac 10c}
level: 1
steps:
  - play: f f f f f
    say: Everyone before you folds. You're one seat before the button with an ace and a queen.
  - you: r8
    ask: What do you do?
    choices: [Fold, Raise to $8]
    answer: Raise to $8
    why: AQ is a strong hand with only three players left to act.
  - play: f f c
    say: "Only the big blind calls. The flop is A♥ 8♦ 5♣. The pot is $17."
  - play: k
    say: They check to you. You have a pair of aces with a queen kicker.
  - you: r9
    ask: Which hands are you hoping will call?
    choices: ["Aces with a smaller kicker", "A pair of kings or better", "Three of a kind, like a set of eights"]
    answer: Aces with a smaller kicker
    why: "Someone with A10 or A7 will call and be nearly beaten. That's the hand kickers are made for. Bet $9."
  - play: c k
    say: "They call. The turn is the 9♠, and they check again. The pot is $35."
  - you: r22
    ask: Keep going?
    choices: [Check, Bet $22]
    answer: Bet $22
    why: Very little has changed. The aces you beat are still in their hand.
  - play: c k
    say: "They call. The river is the 3♥, and they check. The pot is $79."
  - you: r40
    ask: Last chance to get paid.
    choices: [Check, Bet $40]
    answer: Bet $40
    why: They've called twice with something. A smaller ace is the most likely hand, and you beat it.
  - play: c
    say: "They call and show A♣ 10♣. Both of you have a pair of aces. Your next card is a queen and theirs is a ten, so you win $159. Without the kicker you'd have split it."
```

```remember
- "High card, pair, two pair, three of a kind, straight, flush, full house, four of a kind, straight flush."
- "Only the best **five** cards count. A sixth card never breaks a tie."
- "Same hand? Compare the cards that make it, then the kickers."
- "Aces are high or low in a straight, never in the middle. Suits are equal."
- "If the board pairs or shows four of a suit, stop and look again. Your hand may be worth less than it was."
```

```check
- ask: Which full house is best?
  choices: [Tens full of twos, Nines full of aces, Eights full of kings]
  answer: Tens full of twos
  why: Compare the three of a kind first. The pair only matters when the threes are equal.
- ask: You hold J♠ J♥ on a board of J♦ 7♣ 7♠ 3♥ 2♦. What do you have?
  choices: [A full house, Three of a kind, Two pair]
  answer: A full house
  why: Three jacks from your pair plus the board, and the pair of sevens.
- ask: You hold A♠ 2♠ on K♠ 9♠ 4♠ 7♦ 7♥. Your opponent has Q♠ J♠. Who wins?
  choices: [You do, They do, It's a split]
  answer: You do
  why: You both have flushes, and yours has the ace.
- ask: Is 2 3 4 5 A a straight?
  choices: ["Yes, the lowest one", "Yes, the highest one", "No"]
  answer: "Yes, the lowest one"
  why: The ace plays as a one, making a five-high straight.
- ask: Is J Q K A 2 a straight?
  choices: ["No", "Yes, ace high", "Yes, deuce high"]
  answer: "No"
  why: An ace can be the top or the bottom of a straight, but not the middle.
- ask: You have a flush in clubs and they have a flush in spades. Both are king high with a queen, nine, six and four. Who wins?
  choices: [Split pot, The spades, The clubs]
  answer: Split pot
  why: Suits have no rank. The five cards match, so the pot is shared.
- ask: Which beats three aces?
  choices: [A small straight, Two pair with aces and kings, A pair of kings]
  answer: A small straight
  why: Any straight beats any three of a kind.
- ask: The board is Q♣ Q♦ 8♠ 5♥ 2♣. You have A♦ K♠ and they have A♠ J♠. Who wins?
  choices: [You do, They do, It's a split]
  answer: You do
  why: You both have the pair of queens and an ace. Your next card is a king, which beats their jack.
- ask: The board is Q♣ Q♦ K♠ J♥ 10♣. You have 3♦ 3♥ and they have 6♠ 5♠. Who wins?
  choices: [You do, They do, It's a split]
  answer: You do
  why: You have two pair, queens and threes. They have only the board's pair of queens.
- ask: What's the difference between a set and trips?
  choices: [A set uses a pair in your hand, A set is worth more, Trips use a pair in your hand]
  answer: A set uses a pair in your hand
  why: They're the same strength. A set is harder for others to see.
- ask: The board is 9♥ 8♥ 7♣ 2♠ 2♦. You have 9♣ 8♣. Someone shows 2♥ A♠. Who wins?
  choices: [They do, You do, It's a split]
  answer: They do
  why: You have two pair, nines and eights. They have three twos.
- ask: Four spades are on the board. You have the J♠ and no other spade. Which hand beats your flush?
  choices: ["Any hand with the Q♠, K♠ or A♠", "Any hand with two spades in it", "No other flush, because four are shared"]
  answer: "Any hand with the Q♠, K♠ or A♠"
  why: Everyone uses the four on the board plus their best spade, so the highest single spade wins.
- ask: You have A♣ 9♦ and they have A♥ 9♠. The board is A♦ 9♥ 4♠ 4♣ K♠. What happens?
  choices: [Split pot, You win, They win]
  answer: Split pot
  why: You both have aces and nines with a king. The suits don't matter.
- ask: Your pair of fives is on a board of K♠ K♦ J♣ J♥ 3♠. What do you really have?
  choices: ["Two pair, kings and jacks, with a five", "Three pair: kings, jacks and fives", "A full house, kings full of fives"]
  answer: "Two pair, kings and jacks, with a five"
  why: Your own pair doesn't count here. Anyone with a card higher than a five beats you.
- ask: In a tie between two hands with the same pair, what do you compare next?
  choices: [The highest leftover card, The suits, Who bet last]
  answer: The highest leftover card
  why: Then the next, and the next, until five cards have been used.
```
