---
intro: Every bet should have a reason. There are really only two, and knowing which one you have tells you how to play the rest of the hand.
---
## Two good reasons

1. **For value.** You want to be called by worse hands.
2. **As a bluff.** You want better hands to fold.

Before you bet, ask: "What worse hands will call? What better hands will fold?" If the answer to both is "none", check.

```hand
ask: On the river you have a pair of nines. You think they only call with a pair of tens or better, and fold everything worse. Should you bet?
hole: 9c 9d
board: Kh 10s 4d 6c 2h
facts: {Pot: $40}
choices: [Check, Bet $30]
answer: Check
why: No worse hand calls and no better hand folds, so a bet only loses more when you're behind. Check and hope to win at the showdown.
```

## Betting for value

Low-stakes players call too much. That makes value betting the biggest source of profit at these tables. Bet your good hands, bet them on several streets, and don't hide them.

A value bet doesn't have to be a sure thing. On the river, it makes money if you win more than half the time **when you're called**.

```hand
ask: The river. You raised before the flop and bet twice, and one player who hates folding has called each time. They check.
hole: As Kd
board: Kc 8h 4d 6s 2c
facts: {Pot: $70}
choices: [Check, Bet $50]
answer: Bet $50
why: Weaker kings, eights and small pairs will all call. Checking gives up the most profitable bet of the hand.
```

## Protection

When you have a good hand that isn't safe yet, a bet makes draws pay. If they have nine outs on the flop, a free card gives them about {{outs 9 47 1}} to beat you for nothing. A bet of two thirds of the pot makes them pay more than that's worth.

This isn't a third reason. You're still betting for value, because a draw is a worse hand that calls.

## The continuation bet

If you raised before the flop, you can often bet the flop too, even if you missed. This is called a **continuation bet**, or c-bet. It works because everyone misses most flops. Two unpaired cards make a pair or better on only about {{hit 6 50 3}} of flops.

C-bet most often when:

- only one opponent called
- the board has a high card you could easily have
- there are few draws

Against three or more players, someone usually has something. Bet when you have a real hand or a strong draw.

```hand
ask: You raised with this hand and only the big blind called. They check.
hole: Ah Qc
board: Ks 7d 2c
facts: {Pot: $17, Opponents: One}
choices: [Bet $6, Bet $17, Check and fold to any bet]
answer: Bet $6
why: A king is a good card for you, and the board has no draws. A small bet is enough to make most missed hands fold.
```

```hand
ask: Same cards, different flop, and four players called your raise.
hole: Ah Qc
board: 9s 8d 7s
facts: {Pot: $40, Opponents: Four}
choices: [Check, Bet $30]
answer: Check
why: This flop is great for the hands that call raises. Out of four players, someone has a piece of it and won't fold.
```

```check
- ask: What makes a bet a value bet?
  choices: [Worse hands will call, Better hands will fold, You have at least a pair]
  answer: Worse hands will call
  why: The point is to be paid by hands you beat.
- ask: On the river, better hands always call and worse hands always fold. What do you do with a medium hand?
  choices: [Check, Bet small, Bet big]
  answer: Check
  why: Neither reason to bet applies.
- ask: You flop top pair with a good kicker against a player who calls a lot. What's your plan?
  choices: ["Bet the flop and turn, and often the river", Check to hide your hand, Bet once and stop]
  answer: Bet the flop and turn, and often the river
  why: They'll pay you with weaker pairs on every street.
- ask: When is a continuation bet with nothing most likely to work?
  choices: [Against one opponent on a dry board, Against four opponents, On a board with three connected cards]
  answer: Against one opponent on a dry board
  why: One player misses the flop most of the time, and a dry board gives them little to continue with.
- ask: Two unpaired cards improve to a pair or better on about how many flops?
  choices: [One in three, One in two, One in ten]
  answer: One in three
  why: That's why a flop bet against one player works so often.
- ask: You have a full house on the river. They'll call with any pair. What kind of bet is this?
  choices: [A value bet, A bluff, A continuation bet]
  answer: A value bet
  why: Worse hands call, and that's how you get paid.
- ask: You have nothing on the river, and they'll fold most hands that beat you. What kind of bet is this?
  choices: [A bluff, A value bet, Protection]
  answer: A bluff
  why: You want better hands to fold. If they call, you lose.
- ask: You raised before the flop, four players called, and you missed the flop. What's usually best?
  choices: [Check, Bet anyway, Go all in]
  answer: Check
  why: Against four players, somebody nearly always has a hand worth calling with.
- ask: You have top pair on a flop with two hearts. Why not check to be tricky?
  choices: [A free card lets a flush draw catch up for nothing, Checking is against the rules, They'll think you're weak]
  answer: A free card lets a flush draw catch up for nothing
  why: Worse hands and draws will call a bet now, so make them pay.
- ask: On the river, how often do you need to win when called for a value bet to make money?
  choices: [More than half the time, Every time, One time in four]
  answer: More than half the time
  why: When they call, you risk the same amount you can win.
```
