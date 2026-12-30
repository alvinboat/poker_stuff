---
intro: Bluffing is part of the game, but at low stakes it's a small part. Pick good spots, and skip the rest without regret.
---
## The math of a bluff

A pure bluff wins when they fold and loses when they call. To break even, they need to fold at least:

**your bet ÷ (your bet + the pot)**

| Your bet | They must fold |
| --- | --- |
| A third of the pot | {{folds 33 100}} |
| Half | {{folds 50 100}} |
| Two thirds | {{folds 67 100}} |
| The full pot | {{folds 100 100}} |

Small bluffs don't have to work often. Big ones do.

```hand
ask: You bluff $30 into a $60 pot on the river. How often must they fold for it to break even?
choices: ["{{folds 30 60}}", "50%", "25%"]
answer: "{{folds 30 60}}"
why: 30 ÷ (30 + 60) is one third.
```

## Semi-bluffs

The best bluffs can still win when called. Betting a strong draw is a **semi-bluff**. You win right away if they fold, and you may hit if they don't. With a flush draw on the flop, you'll get there about {{outs 9 47 2}} of the time by the river.

```hand
ask: One careful opponent checks to you.
hole: Ac 5c
board: Kc 9c 3d
facts: {Pot: $24}
choices: [Bet $16, Check]
answer: Bet $16
why: They'll often fold, and when they don't you have nine clubs and three aces that may win.
```

## A checklist for bluffing

A good bluff has most of these:

- **One opponent**, or two at the most. If each of three players folds 60% of the time, they all fold only {{power 0.6 3}} of the time.
- **Someone who can fold.** Never bluff a player who calls everything.
- **A believable story.** Your bets should look like the way you'd play a real hand.
- **Nothing to lose by betting.** If your hand might win at showdown, check it.

```hand
ask: You missed your draw. Your opponent has called every bet you've seen them face tonight.
hole: 8d 7d
board: Kd 9d 4s 2c Jh
facts: {Pot: $60, Opponents: "One, who hates folding"}
choices: [Give up, Bluff $45]
answer: Give up
why: You'd need them to fold {{folds 45 60}} of the time. This player won't. Wait for a real hand and let them call that.
```

```hand
ask: You raised, bet the flop and bet the turn. A tight player called each time, and the river is an ace. They check.
hole: 9h 8h
board: Kc 7h 6d 2s Ad
facts: {Pot: $80, Opponents: "One, tight"}
choices: [Bluff $55, Check]
answer: Bluff $55
why: You can't win by checking. You'd often have an ace after raising, and a tight player with a king or a seven will find it hard to call again.
```

## How often?

Against typical $1/$2 players, bluff less than you think you should. Most of your bluffs should be continuation bets and semi-bluffs on the flop. Large river bluffs should be rare, and never against a caller.

Losing a bluff feels bad. It isn't proof you were wrong. If it needed to work one time in three, it's supposed to fail often.

```check
- ask: You bet the full pot as a bluff. How often must it work to break even?
  choices: ["{{folds 100 100}}", "33%", "67%"]
  answer: "{{folds 100 100}}"
  why: You risk one pot to win one pot.
- ask: What's a semi-bluff?
  choices: [Betting a draw that can still improve, Betting half the pot, Pretending to think]
  answer: Betting a draw that can still improve
  why: You can win by a fold now or by hitting later.
- ask: Who is the worst player to bluff?
  choices: [One who calls too much, One who folds too much, A solid regular]
  answer: One who calls too much
  why: A bluff needs a fold.
- ask: You have a weak pair on the river that might be best. They check. Should you turn it into a bluff?
  choices: ["No, check and see", "Yes, bet big"]
  answer: "No, check and see"
  why: It can win for free. Bluff with hands that can't win any other way.
- ask: Why are bluffs into several players bad?
  choices: [Every one of them has to fold, The pot is too big, It's against the rules]
  answer: Every one of them has to fold
  why: The chances multiply, so even likely folds become unlikely together.
```
