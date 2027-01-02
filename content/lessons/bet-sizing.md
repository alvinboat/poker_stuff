---
intro: You know why to bet, and the next question is how much. A few standard sizes cover almost everything, and the board usually tells you which one to use.
---
## Think in fractions of the pot

A $20 bet means nothing until you know the pot. Into $25 it's large. Into $150 it's tiny.

So size every bet as a **fraction of the pot**. You'll need to know the pot, which is why you practiced counting it in week one. Being roughly right is enough: "the pot's about sixty, two thirds is forty".

A quick way to get there:

- **A third:** divide by three.
- **Half:** halve it.
- **Two thirds:** a third, twice.
- **Three quarters:** half, plus half of that.

```hand
ask: The pot is about $60. What's two thirds of it?
facts: {Pot: $60}
choices: ["$40", "$30", "$45"]
answer: "$40"
why: A third is $20. Twice that is $40.
```

## What a bet size does

A bigger bet does three things at once:

1. **It wins more** when a worse hand calls.
2. **It gives a worse price** to draws and weak hands.
3. **It folds out more** of the hands you beat.

The first two are good for a strong hand. The third isn't. So sizing is a trade: as big as possible while the hands you beat still call.

Does a bigger bet make people fold much more? Less than you'd think. Many players decide "I like my hand" or "I don't", and barely look at the amount. That's why your good hands should usually bet more, not less.

```hand
ask: You have a strong hand against someone who decides to call before looking at the size. What's best?
choices: [A larger bet, A smaller bet, The same bet every time]
answer: A larger bet
why: If they call $50 as often as $30, the extra $20 is free money.
```

## The standard sizes

| Size | When |
| --- | --- |
| **A third** | Dry boards, and flop bets with nothing |
| **Half** | Boards in between |
| **Two thirds to three quarters** | Boards with draws, and value bets against people who call |
| **The full pot or more** | The turn and river, when you can have the very best hands and they mostly can't |

If you only remember one, take **two thirds**. It's right or nearly right most of the time when you have a good hand.

## Dry boards: small

On K♠ 7♥ 2♦ nobody has a draw. They have a king, a seven, a pocket pair, or nothing. If they have nothing, they fold to any bet. If they have a seven or a pair of nines, a small bet keeps them in and a big one scares them off.

So bet about a third to a half. You're in no danger, and you could use the company.

```hand
ask: You have top pair on a dry board against one solid player.
hole: Ad Kc
board: Ks 7h 2d
facts: {Pot: $24, Opponents: One}
choices: [Bet $8, Bet $24, Check]
answer: Bet $8
why: They can't have a draw, and a big bet would fold out the weaker pairs you want to keep in.
```

## Wet boards: big

On 9♥ 8♥ 7♣ half the deck changes things. Many hands want to continue: pairs, straight draws, flush draws, pairs with draws. They'll call a big bet. And if you let them see a card cheaply, a lot of them get there.

So bet two thirds or more. Here you're charging admission.

```hand
ask: You flop a set on a board full of draws. What size?
hole: 8c 8d
board: 9h 8h 7c
facts: {Pot: $40, Opponents: Two}
choices: [Check, Bet $12, Bet $30]
answer: Bet $30
why: Straight draws and flush draws will call a large bet, and a small one would give them a good price.
```

Look at the price you're giving. On the next card, a flush draw hits about {{outs 9 47 1}} of the time.

- You bet a third of the pot: they need {{need 133 33}}. Calling is about right for them.
- You bet three quarters: they need {{need 175 75}}. Calling loses money unless they win a lot when they hit.

When they call a bad price, you profit, even though they'll sometimes get there.

## The river: size by who's calling

On the river there are no draws left to charge. The only question is: **what's the most a worse hand will pay?**

- Against someone who has called twice: half to three quarters of the pot. They've shown they'll pay.
- With the nuts or close to it, when they seem strong too: the full pot, or more.
- With a hand that's only a bit better than theirs: half or less.

```hand
ask: The river. You have top pair with the best kicker, and someone who hates folding has called you twice. The pot is $80.
hole: As Kd
board: Kc 8h 4d 6s 2c
facts: {Pot: $80}
choices: [Check, Bet $20, Bet $55]
answer: Bet $55
why: "A pair of eights that calls $20 will usually call $55 too. About two thirds of the pot gets paid just as often, and pays more."
verify: play 1 BTN f f f f f f r8 f c k r10 c k r22 c k
```

## Bigger than the pot

A bet larger than the pot is an **overbet**. It looks wild, but it has a precise use. Two things need to be true:

1. **You can have the very best hands, and they almost can't.** If they had a set, they'd have raised before now.
2. **They have something that's hard to fold,** like top pair.

Then a normal bet leaves money behind. With your best hands, bet about one and a half pots. You lose some callers, but each one pays more than twice as much as at two thirds.

```hand
ask: The river. You've bet the flop and the turn, and a decent player called both times. All the draws missed.
hole: 8c 8d
board: Kh 8s 2c 7d 3h
facts: {Pot: $80, Left behind: $160}
choices: [Bet $120, Bet $25, Check]
answer: Bet $120
why: "They mostly have a king, and only a set of kings beats you. A king that calls $55 will often call $120 too. It needs to happen less than half as often to earn the same."
verify: play 4 BTN f f f f f f r8 f c k r10 c k r22 c k
```

Keep it for your strongest hands and a few bluffs. With a hand that's merely good, an overbet folds out everything you beat.

## Several opponents: bigger

With three or more opponents, there's more chance that somebody has a draw or a decent hand. Bet bigger with your good hands, closer to three quarters, even on a dry board. There are more people to pay you, and more people who could catch up.

```hand
ask: Three players called your raise, and they all check to you.
hole: As Kc
board: Kd 8h 3s
facts: {Pot: $49, Opponents: Three}
choices: [Bet $35, Bet $12, Check]
answer: Bet $35
why: Against one opponent you'd bet a third on a board this dry. With three, somebody has a king or an eight far more often, and they'll call the bigger bet.
verify: play 3 BTN f f f c c f r12 f c c c k k k
```

## Before the flop

The same thinking applies, in big blinds instead of pot fractions:

- First in: 3 to 4 big blinds, or what's normal at your table.
- Over limpers: 4 big blinds plus one for each.
- Re-raises: 3 times the raise in position, 4 times out of it.

In a loose game, go bigger. If $10 gets five callers, try $15, and if $15 gets four, try $20. Somewhere up there is a number that leaves you with one or two.

```hand
ask: At this table, every raise to $8 gets four callers. You have A♥ A♣ under the gun. How much do you raise to?
hole: Ah Ac
choices: ["$15", "$8", "$100"]
answer: "$15"
why: With four callers, aces win only a bit more than half the time. At $15 some of them fold, and the ones who stay pay twice as much with worse hands. At $100 nobody pays at all.
```

## Which hands go with which size

If you bet big with good hands and small with bad ones, anyone paying attention can read you. So the baseline picks one size for the board and uses it with everything it bets, good hands and bluffs.

What changes with the size is **which** hands get bet:

- **A small bet** can include medium hands. It risks little, and worse hands call. This is a **merged** range.
- **A big bet** is for strong hands and bluffs. The medium hands check. That's the **polarized** range from last week.

And the bigger the bet, the more bluffs it can carry. A big bet gives them a worse price, so they need to catch you bluffing more often before a call pays. On the river, these mixes make calling and folding worth the same to them:

| Your bet | Bluffs to good hands |
| --- | --- |
| Half the pot | 1 for every 3 |
| The full pot | 1 for every 2 |
| Twice the pot | 2 for every 3 |

Yesterday you had 27 strong hands on the river. If you bet the full pot with them, about 13 bluffs belong with them. You won't count this at the table. Just remember the direction: small bet, few bluffs. Big bet, more.

```hand
ask: You plan to bet the full pot on the river with 20 strong combos. About how many bluffs should go with them?
choices: ["10", "20", "2"]
answer: "10"
why: One bluff for every two good hands. They need to win one time in three to call, and that's exactly how often you're bluffing.
```

> **Adjust.** Most people don't look at sizes this closely. Against them, bet more when you want a call and less when you don't. It wins money. Just do it on purpose, and stop when someone notices.

Two sizes to avoid:

- **The tiny bet into a big pot.** $5 into $80 gives everyone a price they can't refuse, and builds nothing.
- **The huge bet with one pair.** Three times the pot folds every hand you beat and gets called by every hand that beats you. That's a medium hand in a polarized bet.

```hand
ask: The river. The pot is $60 and you have top pair. A friend says "bet $200, make them pay!" What's wrong with that?
choices: ["Only hands that beat you will call", "Nothing, if top pair is probably the best hand", "You can't bet more than is already in the pot"]
answer: Only hands that beat you will call
why: Your worse hands were going to call $35 or $40. Nobody with a pair of eights calls $200.
```

```worked
title: Changing size as the board changes
you: CO
hole: Ac Qd
board: Qc 6h 2d Jh 4s
shows: {BB: Qs 9s}
level: 2
steps:
  - play: f f f f f
    say: "It's folded to you in the cutoff with A♣ Q♦."
  - you: r8
    ask: How much do you raise to?
    choices: ["$4", "$8", "$30"]
    answer: "$8"
    why: "Four big blinds, your normal size. $4 invites everyone, and $30 only gets called by hands that beat you."
  - play: f f c k
    say: "The big blind calls and checks. The flop is Q♣ 6♥ 2♦. The pot is $17. Wet or dry?"
  - you: r7
    ask: What size suits this board?
    choices: ["$7, a bit more than a third", "$17, the full pot, so draws can't call", "$2, the smallest bet allowed"]
    answer: "$7, a bit more than a third"
    why: "It's dry. No flush draw, no straight draw. You want sixes, small pairs and weaker queens to stay."
  - play: c k
    say: "They call. The turn is the J♥. The pot is $31 and they check. Look at the board again: two hearts now, and K 10, 10 9 and K 9 have picked up straight draws."
  - you: r22
    ask: The board got wetter. What size now?
    choices: ["$22, about two thirds", "$10, a third again", "Check"]
    answer: "$22, about two thirds"
    why: "Now some hands have a real chance against you, so charge them. Weaker queens will still pay."
  - play: c k
    say: "They call. The river is the 4♠, a blank. Every draw missed. The pot is $75."
  - you: r50
    ask: What's the most a worse hand will pay?
    choices: ["$50", "$15", "$150"]
    answer: "$50"
    why: "They've called twice. A weaker queen will call two thirds of the pot as easily as a small bet. At $150 it folds."
  - play: c
    say: "They call and show Q♠ 9♠. You win $175. If you'd bet $10 on each street, you'd have won about half as much from the same hand."
```

```remember
- "Size bets as a fraction of the pot, never as a number of dollars."
- "Dry board: a third to a half. Wet board: two thirds or more."
- "River: the most a worse hand will pay. Against callers, two thirds."
- "More opponents, bigger bets."
- "In doubt with a good hand? Two thirds of the pot."
- "Small bets can include medium hands. Big bets are strong hands and bluffs, with more bluffs the bigger you bet."
```

```check
- ask: The pot is $45. What's about two thirds of it?
  choices: ["$30", "$20", "$40"]
  answer: "$30"
  why: A third of $45 is $15, and twice that is $30.
- ask: Which board calls for the larger bet with top pair?
  choices: ["J♥ 10♥ 6♣", "K♠ 7♦ 2♣", "Q♣ 8♦ 3♠"]
  answer: "J♥ 10♥ 6♣"
  why: It has flush and straight draws that will call and should pay.
- ask: Why bet small on a very dry board?
  choices: ["Few hands can call a big bet", "You'll often be behind, so lose less", "A small bet hides that you're strong"]
  answer: Few hands can call a big bet
  why: They have either something or nothing. A small bet keeps the weaker "somethings" in.
- ask: The pot is $80. What's three quarters of it?
  choices: ["$60", "$50", "$70"]
  answer: "$60"
  why: Half is $40, and half of that is $20 more.
- ask: On the river with a strong hand, what decides your size?
  choices: [The most a worse hand will pay, How many draws there are, How much you've already bet]
  answer: The most a worse hand will pay
  why: There are no cards left, so there's nothing to charge draws for.
- ask: The pot is $70 and you bet $5 with top pair. What's the problem?
  choices: ["Everyone gets a great price and the pot barely grows", "They might all fold, and then you win nothing more with a good hand", "Nothing. A small bet keeps worse hands in, and that's what you want"]
  answer: Everyone gets a great price and the pot barely grows
  why: "They need only {{need 75 5}} to call. Draws are delighted."
- ask: You bet three times the pot with one pair. Who calls?
  choices: ["Mostly hands that beat you", "Mostly weaker pairs who don't believe you", "Nobody ever does"]
  answer: Mostly hands that beat you
  why: You've chased away everything you wanted to keep.
- ask: Three opponents, a wet flop, and you have two pair. The pot is $40. What's a good bet?
  choices: ["$30", "$10", "$5"]
  answer: "$30"
  why: Many hands will call, and many could catch up. Three quarters of the pot charges them.
- ask: At your table a raise to $8 always gets four callers. What do you try next time?
  choices: ["$12 to $15", "$6", "Limping"]
  answer: "$12 to $15"
  why: You want one or two callers. Find the size that does it.
- ask: You bet a third of the pot on the turn against a flush draw. What price did you give them?
  choices: ["About right for their chance, so a call costs them little", "Far too expensive, so calling would be a clear mistake for them", "Almost free, so they make a lot of money by calling"]
  answer: "About right for their chance, so a call costs them little"
  why: They need {{need 133 33}} and hit about {{outs 9 46 1}}. Bet more if you think they're drawing.
- ask: What's a good default size with a good hand when you're not sure?
  choices: [Two thirds of the pot, A tenth of the pot, Twice the pot]
  answer: Two thirds of the pot
  why: It's close to right in most situations.
- ask: You bet half the pot on the river. About how many bluffs go with your good hands?
  choices: ["1 for every 3", "1 for every 1", "3 for every 1"]
  answer: "1 for every 3"
  why: They need to win one time in four to call. So one bet in four should be a bluff.
- ask: What kind of hands belong in a very big bet?
  choices: [Strong hands and bluffs, Mostly medium hands, Only bluffs]
  answer: Strong hands and bluffs
  why: A medium hand gets called only by better ones when you bet that much. It should check.
- ask: When does it matter most to use the same size with good and bad hands?
  choices: [Against players who pay attention, Against players who call everything, Never]
  answer: Against players who pay attention
  why: The rest won't notice, so against them you can bet more with your good hands.
- ask: You have the nuts on the river and they've been raising. What size is worth trying?
  choices: [The full pot or more, A quarter of the pot, The minimum]
  answer: The full pot or more
  why: They seem to like their hand too. That's when big bets get paid.
- ask: "You call it 'pot control' when you check a medium hand. What's the matching idea for bet size?"
  choices: ["Bet smaller with hands that are only a little ahead", "Bet bigger with medium hands, so the draws go away", "Always bet the same"]
  answer: Bet smaller with hands that are only a little ahead
  why: A smaller bet keeps the slightly worse hands in and costs less when you're wrong.
- ask: When does a bet of one and a half pots make sense on the river?
  choices: ["You can have the best hands and they mostly can't", "You have top pair and want worse pairs to fold before they get lucky", "You aren't sure what to do and want to end the hand right there"]
  answer: You can have the best hands and they mostly can't
  why: Your best hands want the biggest bet that still gets called, and a few bluffs can go with it. Top pair would only be called by better.
```
