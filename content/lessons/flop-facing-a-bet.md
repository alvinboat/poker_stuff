---
intro: Yesterday you were the one betting. This lesson covers what to do when someone bets at you, and which of your hands are good enough to continue.
---
## Sort your hand first

When someone bets the flop, put your hand in one of four groups before you think about anything else.

| Group | Examples | Usual play |
| --- | --- | --- |
| **Very strong** | Sets, two pair with both your cards, straights | Raise |
| **Good** | Top pair, an overpair | Call, sometimes raise |
| **Hopeful** | Flush draws, open-ended straight draws, middle pair | Call if the price is right |
| **Nothing** | No pair, no real draw, a small pair against a big bet | Fold |

Most hands end up in the last group. You paid to see three cards and they didn't help. If you're going to be wrong about a fold, the flop is the cheapest place to do it.

```hand
ask: You called a raise from the button. They bet $12 into $19.
hole: 8s 7s
board: Kh Qd 4c
choices: [Fold, Call $12, Raise to $40]
answer: Fold
why: No pair and no draw. There are three groups that continue, and this isn't one of them.
verify: play 3 BTN f f r8 f f f c f f r12
```

## How many hands should you keep?

Say they bet $10 into $20 with nothing at all. They're risking 10 to win 20, so it only has to work {{folds 10 20}} of the time. If you fold more often than that, they can bet any two cards and make money.

So the baseline keeps enough hands to stop that:

| Their bet | Keep about |
| --- | --- |
| A third of the pot | 3 hands in 4 |
| Half | 2 in 3 |
| The full pot | 1 in 2 |

This is called the **minimum defense frequency**. It's a guide and not a rule. Out of position, balanced play folds a little more than this, because a call now doesn't mean you'll get to the showdown.

You don't have to count it at the table. Take the main point: **the smaller the bet, the more you keep**. Against a third of the pot, that means any pair, any draw and two overcards. Against a big bet, only the better ones.

```hand
ask: They c-bet $5 into $17. You called from the big blind.
hole: 6h 5h
board: Qd 8c 6s
facts: {Pot before the bet: $17, Bet to you: $5}
choices: [Fold, Call $5]
answer: Call $5
why: It's only a small pair, but they bet small. If you fold hands like this, they can bet every flop and win.
```

> **Adjust.** Some players bet only when they've hit. Against them you can fold more than the baseline. Others bet every flop. Keep more, and let them pay you off.

## Nothing: fold without regret

"They might be bluffing." They might. A c-bet is often a bluff, as you know from yesterday. But having nothing yourself, you'd have to call now, and probably again on the turn, and then win without a hand. The hands you keep should be the ones that have something.

Two overcards count as something against a **small** bet from **one** opponent, best when you have position. Six outs isn't nothing, and they'll often give up on the turn.

Calling like this, partly to win the pot later, is called [[floating]]. It works best when you act last and have a backdoor draw as well. The plan is simple: if they check the turn, you bet. That's part of Day 19.

```hand
ask: The cutoff raised, you called on the button, and they bet small, $6 into $19.
hole: As Qs
board: 9d 6c 2s
choices: [Fold, Call $6, Raise to $60]
answer: Call $6
why: "A cheap price, two overcards and position. An ace or a queen usually wins, and they may stop betting. Against a big bet, or out of position, fold."
verify: play 3 BTN f f f f f r8 c f f r6
```

## Hopeful: use the price

For draws, you already know how to do this. Count your outs, use times 2 for the next card, work out what the call needs, and add implied odds if there's plenty of money left.

The rough answer on the flop, with deep stacks:

- **Flush draw or open-ended straight draw:** call a bet of up to about two thirds of the pot. The price alone is a bit short, and what you win later makes up for it.
- **Inside straight draw:** fold, unless the bet is small.
- **Both at once:** you're nearly even with top pair. Raise or call, and be glad.

```hand
ask: Two players see the flop and they bet $12 into $19. Everyone has $190 left.
hole: Jh 10h
board: 9h 4h 2c
choices: [Fold, Call $12]
answer: Call $12
why: "Nine hearts, and a jack or ten may help too. The price needs {{need 31 12}} and you have about {{outs 9 47 1}} for the next card, with a lot more to win later."
verify: play 3 BTN f f r8 f f f c f f r12
```

```hand
ask: Same bet, different draw.
hole: Jc 10d
board: Ah 8c 7s
choices: [Fold, Call $12]
answer: Fold
why: "Only a nine helps. That's four outs, about {{outs 4 47 1}}, against a price of {{need 31 12}}. Too far short."
verify: play 3 BTN f f r8 f f f c f f r12
```

**Middle pair** is in this group as well. That's a pair with the second-highest card on the board, or a pocket pair just below the top card. It beats bluffs and loses to top pair. Call once if the bet is up to about half the pot, then decide again on the turn. Don't raise it: worse hands fold and better ones don't.

Anything lower is a **small pair**. Call a small bet with it, about a third of the pot, and fold to a bigger one.

```hand
ask: They bet $9 into $19 on the flop.
hole: 9s 8s
board: Qd 9c 3h
choices: [Fold, Call $9, Raise to $30]
answer: Call $9
why: A pair of nines beats every missed hand. One call at this price is right. If they bet big again on the turn, you can fold.
verify: play 3 BTN f f f f f r8 c f f r9
```

## Good: call and keep them in

Top pair with a decent kicker is a hand you want to continue with, but not one you want to play for your whole stack. Calling is usually best:

- It keeps their bluffs and weaker pairs in.
- It keeps the pot a sensible size for one pair.
- You see what they do on the turn, with position if you have it.

Raise when the board is wet and they could have draws, or when they're the kind of player who calls raises with anything.

```hand
ask: The hijack raised and bets $12 into $19.
hole: Kh Qh
board: Ks 8d 3c
choices: [Fold, Call $12, Raise all in]
answer: Call $12
why: You have top pair with a good kicker on a dry board. Let them keep betting worse hands.
verify: play 3 BTN f f f f r8 f c f f r12
```

## Very strong: raise

With two pair or a set, raise. Beginners love to just call here, to trap people. Look at what it costs:

- The pot stays small when you have your best hand of the night.
- Draws get a cheap card.
- A scary card on the turn may stop them from paying you.

Someone who bet with top pair will usually call your raise. Let them.

**How much?** About three times their bet. If they bet $12, make it $35 to $40.

```hand
ask: They raised before the flop, you called, and they bet $12 into $19.
hole: 5c 5d
board: 9h 5h 2c
choices: [Call $12, Raise to $38]
answer: Raise to $38
why: "You have a set, there's a flush draw, and they may have a big pair that won't fold. This is exactly why you called with fives."
verify: play 3 BTN f f r8 f f f c f f r12
```

```hand
ask: They bet $12 into $19. You have two pair.
hole: Js 10s
board: Jd 10h 4c
choices: [Fold, Call $12, Raise to $38]
answer: Raise to $38
why: "It's a strong hand on a wet board. Any queen, king, nine, eight or ace could slow down the betting. Get money in now."
verify: play 3 BTN f f r8 f f f c f f r12
```

## Who's betting?

The same bet means different things from different people:

- **The player who raised before the flop** bets often, with good hands and bad. That's a c-bet. Give it normal respect.
- **A player who only called before the flop** and now bets into the raiser usually has something, most often a pair or a draw they'd like to keep cheap. It's known as a **[[donk bet]]**. Give it more respect than a c-bet, but don't be scared of it: call with your good pairs and draws, raise two pair or better, and let your misses go.
- **Someone who bets into three or four people** nearly always has something. Give it a lot.

> *2019.* "Donk" is short for donkey, which is what good players called anyone who bet this way. Then a program named Pluribus beat a table of professionals at six-player no-limit, and it made donk bets far more often than they did. It also knew exactly when. Most people who do it don't.

And count the players **behind** you. If two people still have to act, you need a better hand to call, for the same reason you did before the flop.

```hand
ask: Five players see the flop. The first one bets $20 into $30. You have second pair, and three players are still to act.
hole: Ad 9d
board: Kc 9s 5h
choices: [Fold, Call $20, Raise to $60]
answer: Fold
why: Someone bet into four opponents, so they have a king or better most of the time. And three people behind you could have one too.
```

```hand
ask: You raised on the button and the big blind called. Before you can do anything, they bet.
hole: Ac Qd
board: Jh 8h 4s
facts: {Pot before the bet: $17, Bet to you: $12}
choices: [Fold, Call $12, Raise to $40]
answer: Fold
why: They bet into the player who showed strength, so they nearly always have a pair or a draw. You have neither, and two thirds of the pot is a lot to pay for six uncertain outs.
verify: play 3 BTN f f f f f f r8 f c r12
```

## Check-raising

If you're first to act with a strong hand against the raiser, you have a nice option. **Check**, let them make their c-bet, and then **raise**. That's a **check-raise**. It wins an extra bet from all the hands they were going to c-bet with.

Use it with your very strong hands and your best draws. The draws are the bluffs here: they can win right away, and they can still get there. Don't use it with one pair, and don't try it if you think they'll check too.

From the big blind against a small bet, balanced play check-raises about one time in seven. Most people do it far less, and only with the strong hands. That's why a raise from them means so much.

```hand
ask: You called from the big blind. The button raised before the flop and c-bets nearly every time.
hole: 8d 7d
board: 8s 7c 2h
choices: ["Check, then raise when they bet", "Bet $10 yourself, before they can", "Check, then just call when they bet"]
answer: "Check, then raise when they bet"
why: "They'll bet with everything they have. Let them, and then make it about three times as much."
```

## Yesterday's two special flops, from this side

**Three of one suit.** Players call it a monotone flop. Before you look at your pair, look for that suit in your hand. On K♥ 9♥ 4♥, a single heart is often worth more than a pair without one:

| You have | A small bet | A big bet |
| --- | --- | --- |
| A flush | Call or raise | Call or raise |
| The ace or queen of hearts, no pair | Call or raise | Call or raise |
| A pair and any heart | Call | Call, unless the pair is tiny |
| A pair of kings, no heart | Call | Call |
| A pair of nines, no heart | Call | Fold about half the time |
| A smaller pair, no heart | Usually fold | Fold |
| No pair, no heart | Fold | Fold |

If you've flopped a small flush, don't be scared of it. Another heart comes {{outs 8 47 2}} of the time by the river, and until then you're nearly always ahead. Get some money in now.

**A pair on the flop.** On 8♣ 8♦ 3♠ hardly anyone has anything, and that includes the person betting. Against a small bet, keep your pocket pairs, and keep ace high as well. It's often the best hand. Against a big bet, let about half the ace highs go, and the smallest pairs with them.

If you do have the third eight, balanced play raises about two times in three. A raise on this flop is hard to believe, which is just what you want when you have it.

> **Adjust.** Somebody who bets only when they've hit isn't bluffing on these flops either. Fold the ace highs, and the pairs without a heart.

```hand
ask: You called from the big blind. The button bets $6 into $17. Which of these should you never fold?
board: Kh 9h 4h
choices: ["A♥ 10♣", "6♠ 6♣", "A♠ J♦"]
answer: "A♥ 10♣"
why: No pair yet, but any heart makes the best flush there is, and an ace may be good too. The sixes are beaten by any nine, and a bigger pair or a heart can always turn up.
```

```hand
ask: You called from the big blind with this. The button bets $6 into $17.
hole: Ad 7h
board: 8c 8d 3s
choices: [Fold, Call $6, Raise to $40]
answer: Call $6
why: Ace high beats everything that missed, and on this flop that's most of what they have. You need to win {{need 23 6}} of the time. If they bet big on the turn, you can still let it go.
verify: play 4 BB f f f f f f r8 f c k r6
```

## When nobody raised before the flop

Sometimes four people limp, you check your big blind, and here comes a flop. Or you limped along with a small pair. Nobody has the lead, and that changes how you read everyone:

- **Big pairs are rare.** Anyone who had one would have raised. So top pair is often the best hand.
- **Odd hands are common.** People limp with 9 6 and 8 4, and the big blind can have anything at all. Low flops hit somebody more often than you'd think.
- **The pot is small and the stacks aren't.** There might be $10 in the middle and $198 behind. If someone wants to put in all of that, they have more than a pair.

So keep it simple:

| You have | Do this |
| --- | --- |
| Two pair or better | Bet, close to the full pot, and keep betting |
| Top pair, good kicker | Bet about two thirds. Slow down if anyone raises |
| Top pair, weak kicker, or a good draw | Bet once if it's checked to you, or call one normal bet |
| Anything else | Check, and let it go |

```hand
ask: Four players limped and you checked your big blind. You're second to act and the small blind checks. The pot is $10. What now?
hole: Kd 9s
board: 9c 6h 2s
choices: [Bet $7, Check and fold, Bet $40]
answer: Bet $7
why: Top pair with a king next to it, and nobody has shown any strength. Sixes, twos, straight draws and smaller nines will call. $40 into $10 would fold all of them and get called only by two pair or a set.
verify: play 2 BB c f f c f c f c k k
```

```hand
ask: Same pot, but now you hold this, and the small blind bets $8 into $10. Three players are still behind you.
hole: Kd 9s
board: Qc 8h 7h
choices: [Fold, "Call, hoping for a jack or a ten", Raise]
answer: Fold
why: You have king high and not quite a straight draw, with three people left who could raise. You haven't put a cent in by choice. This is an easy one to let go.
verify: play 2 BB c f f c f c f c k r8
```

> **Common mistake.** Calling the flop "to see what happens" and folding the turn to any bet. If you wouldn't call the turn on most cards, you're usually better off folding now.

```worked
title: Middle pair, played for its price
you: BTN
hole: Jd 10d
board: Qs 10c 4h 2c 7s
shows: {HJ: As Kc}
level: 3
steps:
  - play: f f f f r8 f
    say: "The hijack raises to $8. You're on the button with J♦ 10♦."
  - you: c
    ask: What makes this a good call?
    choices: ["Suited, connected, in position, with deep stacks", "It's probably the best hand before the flop", "You've folded for a while, so it will look strong"]
    answer: "Suited, connected, in position, with deep stacks"
    why: Everything a calling hand needs. AJ offsuit in the same spot would be closer, because it can be dominated.
  - play: f f
    say: "The blinds fold. The flop is Q♠ 10♣ 4♥. The pot is $19."
  - play: r10
    say: "They bet $10. You have second pair. Which group is that?"
  - you: c
    ask: What do you do?
    choices: [Fold, Call $10, Raise to $32]
    answer: Call $10
    why: "Hopeful: a middle pair, at a price of {{need 29 10}}. You beat all their misses, like AK. A raise would only keep queens in."
  - play: k
    say: "The turn is the 2♣. The pot is $39 and they check. They've stopped telling the story."
  - you: k
    ask: Should you bet now?
    choices: ["Check: medium hand, small pot", "Bet $30: protect your pair from overcards"]
    answer: "Check: medium hand, small pot"
    why: "A small bet would be fine as well. But you have a medium hand, so a cheap showdown suits you. Better hands won't fold and few worse ones call."
  - play: k
    say: "The river is the 7♠ and they check again."
  - you: k
    ask: Last chance to bet.
    choices: ["Check and show it down", "Bet $30"]
    answer: "Check and show it down"
    why: "If they had a queen, they'd probably have bet by now. But what worse hand would call you? Ace high might fold. Take the pot."
  - play: ""
    say: "They show A♠ K♣, a miss. Your tens win $39. If you'd folded to the first bet, they'd have taken it with nothing. If you'd raised, you'd have won the same or lost more."
```

```remember
- "Sort your hand: very strong, good, hopeful or nothing."
- "Nothing folds. Good hands call. Very strong hands raise, to about three times the bet."
- "Draws and middle pairs depend on the price."
- "The smaller the bet, the more hands you keep: about 3 in 4 against a third of the pot, 1 in 2 against the full pot."
- "Three of one suit on the flop: look for that suit in your hand before you look at your pair."
- "A bet into several players is a real hand far more often than a bet into one."
- "Don't call the flop if you already know you'll fold the turn."
```

```check
- ask: You have no pair and no draw, and someone bets the flop. What do you usually do?
  choices: [Fold, Call once to see, Raise as a bluff]
  answer: Fold
  why: Most hands miss. The flop is the cheapest place to give up.
- ask: You flopped a set and someone bets into you. Why raise instead of trapping?
  choices: ["The pot grows while they still like their hand", "A set is often beaten by the river, so end it now", "You want them to fold"]
  answer: The pot grows while they still like their hand
  why: They'll call with top pair now, and a scary card later could stop the betting.
- ask: They bet half the pot with nothing. How often does that have to work to make money?
  choices: ["{{folds 10 20}}", "50%", "67%"]
  answer: "{{folds 10 20}}"
  why: They risk 10 to win 20, so one time in three is enough. That's why you can't fold much more than a third of your hands.
- ask: Against which bet do you keep the most hands?
  choices: [A third of the pot, Three quarters of the pot, The full pot]
  answer: A third of the pot
  why: It risks little, so it makes money unless you keep about three hands in four.
- ask: They bet $15. About how much is a normal raise?
  choices: ["$45", "$20", "$150"]
  answer: "$45"
  why: About three times the bet.
- ask: The flop is Q♠ 8♠ 5♠ and they make a big bet. Which hand would you rather have?
  choices: ["A pair of eights with one spade", "A pair of eights with no spade", "Ace and king, both of them red"]
  answer: A pair of eights with one spade
  why: With a spade you beat the bluffs now and can still make a flush. Without one, second pair is a fold about half the time.
- ask: Top pair with a good kicker, dry board, one bet from the raiser. What's usually best?
  choices: [Call, Fold, Go all in]
  answer: Call
  why: It keeps bluffs and worse hands in, and the pot stays sensible for one pair.
- ask: Why not raise with middle pair?
  choices: ["Worse hands fold and better hands stay", "Everyone folds, so you win too little with it", "Middle pair is too strong to show you like it"]
  answer: Worse hands fold and better hands stay
  why: You'd turn a hand that beats bluffs into one that beats almost nothing that's left.
- ask: Which bettor most likely has a strong hand?
  choices: [Someone betting into four opponents, The pre-flop raiser against one opponent, The button after everyone checks]
  answer: Someone betting into four opponents
  why: A bluff has to get through all four, so most people wait for a real hand.
- ask: What is a check-raise?
  choices: ["Checking and then raising after someone bets", "Raising someone who has just raised you", "Checking twice and then betting the river"]
  answer: Checking and then raising after someone bets
  why: It's a strong play, best with strong hands and big draws.
- ask: You have an inside straight draw and they bet two thirds of the pot. What do you do?
  choices: [Fold, Call, Raise]
  answer: Fold
  why: Four outs is about {{outs 4 47 1}} for the next card, and the price needs {{need 167 67}}.
- ask: You have a flush draw with deep stacks and they bet half the pot on the flop. What do you do?
  choices: [Fold, Call]
  answer: Call
  why: The price needs 25%. You're close to that with one card, and you can win a big bet when you hit.
- ask: You call the flop with second pair. The turn is a blank and they bet big again. What now?
  choices: [Usually fold, Always call, Raise]
  answer: Usually fold
  why: A second big bet means a real hand far more often. One call was the right price, two usually isn't.
- ask: A player who only called before the flop bets into the raiser. What does it usually mean?
  choices: [They hit the flop, They're bluffing, They forgot who raised]
  answer: They hit the flop
  why: Most players check to the raiser when they have nothing.
- ask: You have two pair, using both your cards, on a board with two hearts. What's the danger in just calling?
  choices: ["Draws see the next card cheaply", "They may fold on the turn if you only call", "The pot gets too big for two pair"]
  answer: Draws see the next card cheaply
  why: Raise now, while you're ahead and they'll pay.
- ask: Two players are still to act behind you when someone bets. How does that change things?
  choices: [You need a better hand to call, You can call with more hands, It doesn't matter]
  answer: You need a better hand to call
  why: Either of them could have a strong hand or raise.
- ask: You have A♠ K♠ on Q♠ 7♠ 2♦ and they bet. Which group is your hand in?
  choices: ["Hopeful, and near the top of it", "Nothing, because you don't have a pair yet", "Very strong, because the ace is the highest card"]
  answer: "Hopeful, and near the top of it"
  why: Nine flush outs, plus an ace or king that may win. You can call or raise.
- ask: "Five players limped and nobody raised. You flop top pair with a good kicker. What now?"
  choices: ["Bet about two thirds of the pot", "Check, since nobody has the lead", "Go all in"]
  answer: "Bet about two thirds of the pot"
  why: "A big pair would have raised, so top pair is often best, and there are plenty of worse hands to call. The stacks are far too deep to put everything in with it."
```
