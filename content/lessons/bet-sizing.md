---
intro: The right size depends on what you want to happen. This chapter gives you a few standard sizes and tells you when to use each.
---
## Think in fractions of the pot

A $20 bet means nothing until you know the pot. Into $25 it's large. Into $150 it's tiny. So always know the pot, and size your bets as a fraction of it.

| Size | When to use it |
| --- | --- |
| About a third | Dry boards, where few hands can catch up |
| Two thirds to three quarters | Boards with draws, and value bets against callers |
| The full pot or more | Very strong hands when they're likely to have something good too |

The three-quarter bet is your default at low stakes. People there call big bets nearly as often as small ones, so your good hands should charge more.

```hand
ask: You flop a set on a board full of draws. What size?
hole: 8c 8d
board: 9h 8h 7c
facts: {Pot: $40, Opponents: Two}
choices: [Check, Bet $12, Bet $30]
answer: Bet $30
why: Straight draws and flush draws will call a large bet, and a small one would give them a good price.
```

```hand
ask: You have top pair on a dry board against one solid player.
hole: Ad Kc
board: Ks 7h 2d
facts: {Pot: $24, Opponents: One}
choices: [Bet $8, Bet $24, Check]
answer: Bet $8
why: They can't have a draw, and a big bet would fold out the weaker pairs you want to keep in.
```

## What the size does to their price

A larger bet gives them a worse price to chase a draw. On the next card, a flush draw hits about {{outs 9 47 1}} of the time.

- You bet a third of the pot: they need {{need 133 33}}. Calling is about right.
- You bet three quarters: they need {{need 175 75}}. Calling loses money unless they win a lot when they hit.

When they call a bad price, you profit even though they'll sometimes get there.

## Plan for the money behind

Before you bet the flop, look at the smaller stack. If you want to get it all in by the river, you need to start early, because the pot grows with every bet.

Say the pot is $20 and you each have $180. Bet three quarters on each street and get called: $15, then about $38, then about $94. That's $147. Bet a third each time and you put in only about $48. With a great hand, that's a large difference.

```hand
ask: The pot is $60 and you have $70 left. You have a hand you're happy to play for all of it. What's the simplest good bet?
choices: [All in for $70, Bet $20, Bet $55]
answer: All in for $70
why: Betting $55 would leave $15 behind, which goes in anyway. When one bet nearly covers your stack, just make it.
```

## Don't let your size talk

If you bet big with strong hands and small with weak ones, people who pay attention will know what you have. Against players who don't pay attention, go ahead: bet more when you want a call and less when you want to risk less. Most low-stakes opponents are in the second group.

Avoid tiny bets into big pots. A $5 bet into $80 gives everyone a price they can't refuse.

```check
- ask: The pot is $45. What's about two thirds of it?
  choices: ["$30", "$20", "$40"]
  answer: "$30"
  why: A third of $45 is $15, and twice that is $30.
- ask: Which board calls for the larger bet with top pair?
  choices: [J♥ 10♥ 6♣, K♠ 7♦ 2♣]
  answer: J♥ 10♥ 6♣
  why: It has flush and straight draws that will call and should pay.
- ask: Why bet small on a very dry board?
  choices: [Few hands can call a big bet, You might lose, It's faster]
  answer: Few hands can call a big bet
  why: They have either something or nothing. A small bet keeps the weaker "somethings" in.
- ask: You want to win a whole stack with a big hand. When should you start building the pot?
  choices: [On the flop, On the river, When they bet first]
  answer: On the flop
  why: Bets grow with the pot, so early bets make the later ones much larger.
- ask: You have $50 left and the pot is $60. You've decided to bet a strong hand. How much?
  choices: ["$50, all in", "$20", "$35"]
  answer: "$50, all in"
  why: The last few dollars would go in on the next street anyway.
```
