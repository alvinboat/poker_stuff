---
intro: You can play well and lose for weeks. This lesson covers how much money you need for that, and how to keep a bad run from changing how you play.
---
## How big luck is

In one night of live poker you play about 200 hands at most. Over that few, luck is far bigger than skill. A good player loses on many nights, and a bad one wins on many.

Here's a feeling for it. A good player at $1/$2 might win around $10 an hour over a year. In a five-hour night that's $50 on average. But a normal night swings by **a few hundred dollars** in either direction, so one big pot is worth more than a week of skill.

For that player, it works out roughly like this:

| Over this long | How often they're ahead |
| --- | --- |
| One night | {{ahead 10 100 5}} |
| Ten nights | {{ahead 10 100 50}} |
| A hundred nights | {{ahead 10 100 500}} |

Two consequences:

- A good night doesn't mean you played well.
- A bad night doesn't mean you played badly.

That's why this app shows you a rating based on your decisions. It settles much faster than money does.

```hand
ask: You lose $300 in one session. You review your hands and find no big mistakes. What should you change?
choices: [Nothing, Play more hands to catch up, Move to a bigger game to win it back]
answer: Nothing
why: One session is mostly luck. If the decisions were good, keep making them.
```

```hand
ask: A friend who has never studied won $600 on a first visit. What does it tell you about how well they play?
choices: [Almost nothing, They're a natural, The game must be easy]
answer: Almost nothing
why: One night proves nothing in either direction. It's the reason so many losing players believe they win.
```

## Your bankroll

A **bankroll** is money set aside only for poker, kept apart from rent, bills and savings. It must be money you can afford to lose completely.

Common advice for live cash games is 20 to 40 **buy-ins**. At $1/$2 with $200 buy-ins, that's $4,000 to $8,000. This is for someone who plays regularly and wants to survive the bad runs.

If you play now and then for fun, you don't need that. Decide what a night out is worth to you, bring only that, and go home when it's gone.

```hand
ask: You have $1,000 for poker and a $200 buy-in. How many buy-ins is that, and is it enough to play regularly through bad runs?
choices: ["5, and no", "5, and yes", "20, and yes"]
answer: "5, and no"
why: Good players lose five buy-ins now and then. Treat it as entertainment money, or keep building it.
```

**Don't move up in stakes to win back losses.** The players are better and the swings are bigger, at exactly the moment you're playing your worst. Move up when your bankroll has grown and you've been winning for a long time. Move down without shame if it shrinks.

## Keep a record

Write down four things after each session: the date, how long you played, how much you won or lost, and one decision you want to think about.

Do it even when you've lost. Especially then. People who don't keep records nearly always think they're doing better than they are. After 30 sessions, you'll start to know something.

## Tilt

**Tilt** is playing worse because you're upset. Everyone does it. It costs more than any gap in your knowledge, because you throw away good habits all at once.

It doesn't always look like anger. The common kinds:

- **After a bad beat:** "I can't believe they called with that." You start playing hands to get even.
- **After your own mistake:** you're annoyed with yourself, and make two more.
- **After a long wait:** no good hands for an hour, so K♠ 8♦ begins to look playable.
- **After winning:** you feel you can't lose and stop thinking.
- **Against one person:** you want to beat them in particular.

```hand
ask: You've had nothing but bad cards for 90 minutes. You're in middle position and it's folded to you.
hole: Ks 8d
choices: [Fold, Raise, Limp]
answer: Fold
why: The chart hasn't changed in 90 minutes. Boredom is a kind of tilt, and the most common one.
verify: chart open LJ
```

What to do:

1. **Notice it.** Name it to yourself: "I'm on tilt."
2. **Stand up.** Skip a few hands or take a walk. Drink some water. If the blinds pass while you're gone, just wait for the big blind before you play again.
3. **Set a clock.** If it isn't gone in ten minutes, go home. The game will be there next week.

```hand
ask: Aces just lost to a terrible call, and you're angry. The next hand you're under the gun.
hole: Kd 8d
choices: [Fold, Raise, Limp]
answer: Fold
why: This is a fold from here on any day. Being angry doesn't change the chart.
verify: chart open UTG
```

## Bad beats are good news

A **bad beat** is losing with a much better hand. Someone calls your big bet with an inside straight draw, and it comes.

Turn it around. For that to happen, they had to put in a lot of money with a terrible hand. You'd like them to do that every week. If they never got lucky, they'd stop coming.

Say "nice hand", and try to mean it. Someone who enjoys playing with you will come back and do it again.

```hand
ask: You get all your money in on the turn with a set against a flush draw. They hit. What did you do wrong?
hole: 8c 8d
board: Ks 8s 3d 2h
choices: ["Nothing. You were a big favorite", "You should have waited for the river", "You should have bet less"]
answer: "Nothing. You were a big favorite"
why: "You win about four times out of five there. Do the same thing next time."
```

## Set limits before you sit down

Decide these while you're calm, because you won't be later:

- **A loss limit.** Two buy-ins is a sensible maximum for one night.
- **A time limit.** Decisions get worse when you're tired. Four or five hours is plenty.
- **A reason to leave** other than running out of money: the table is tough, you're hungry, you're not enjoying it.

There's no such limit on winning. If the game is good and you're playing well, stay.

```hand
ask: You've lost the two buy-ins you set as your limit. The table is full of weak players, and you have more money with you. What now?
choices: [Go home, "Buy in again, the game is good", Buy in again but only for an hour]
answer: Go home
why: You set the limit while you were calm, for exactly this moment. Nobody plays their best after losing two buy-ins, and there will be weak players next week too.
```

> **Common mistake.** "I'll leave when I'm even." It keeps people at the table at 4 a.m., tired and behind, against players who aren't. The money doesn't know what day it is. You can be even next week.

## What your rating tells you

Money takes hundreds of hours to show how well you play. Your rating in this app gets there much sooner, because it looks at every decision and ignores the luck. Give it about 500 hands. Around 1,200 means you decide better than most casual players. Above 1,800, you're close to balanced play.

It can't promise you a good night. Nothing can.

If poker stops being fun, if you hide how much you play, or if you're playing with money you need, stop and talk to someone. In the United States, you can call 1-800-GAMBLER or 1-800-MY-RESET for free and confidential help.

```worked
title: The hand after the bad one
you: HJ
hole: Qd 10c
board: Js 8d 3c 2h Kd
shows: {BB: Kc 9c}
level: 3
stacks: {HJ: 120}
steps:
  - play: f f f f
    say: "Ten minutes ago you lost $180 with aces against a pair of fours that made three of a kind. You've added chips and have $120. Your face is warm. It's folded to you in the hijack with Q♦ 10♣."
  - you: f
    ask: A voice says that Q10 is nearly good enough, and you want your money back. What's the play?
    choices: ["Fold", "Raise to $8", "Raise to $20, to show them"]
    answer: "Fold"
    why: "Q10 offsuit isn't on the chart from the hijack. The voice is tilt. On another day you'd have folded it in half a second."
  - play: ""
    say: "You fold. The button and the big blind play a small pot without you, and you didn't miss anything. You stand up, tell the dealer you'll sit out a round, and get some water. Nobody noticed what you just did, and it was the best decision of your night."
```

```remember
- "One night is mostly luck. Judge decisions, not results."
- "Regular players: 20 to 40 buy-ins. Casual players: only what a night out is worth."
- "Tilt has many faces: anger, boredom, winning. Name it, stand up, or go home."
- "Bad beats mean people are calling you with bad hands. That's what you want."
- "Set your loss and time limits before you sit down."
```

```check
- ask: What does one losing night tell you?
  choices: [Very little, You played badly, You should move down]
  answer: Very little
  why: Luck dominates over a few hundred hands.
- ask: What's the best way to judge how you're playing?
  choices: [Review your decisions, Count your winnings this week, Ask your opponents]
  answer: Review your decisions
  why: Decisions show skill long before results do.
- ask: How many buy-ins do regular live players commonly keep?
  choices: [20 to 40, 2 to 5, 200 or more]
  answer: 20 to 40
  why: It's enough to get through ordinary losing stretches.
- ask: You notice you're calling because you feel "due" for a win. What is that?
  choices: [Tilt, Good intuition, Pot odds]
  answer: Tilt
  why: The cards don't remember what happened before.
- ask: When should you set your loss limit?
  choices: [Before you sit down, After your first loss, When you run out of chips]
  answer: Before you sit down
  why: It's hard to decide well once you're losing.
- ask: You're bored after an hour of folding and look down at Q♣ 7♣ in early position. What do you do?
  choices: [Fold, Raise for fun, Limp to see a flop]
  answer: Fold
  why: Boredom is the most common kind of tilt. Watch the other players until a real hand comes.
- ask: Someone calls your big bet with a terrible draw and hits. What should you feel, ideally?
  choices: [Glad that they make calls like that, Angry at the dealer, That you should bluff them next time]
  answer: Glad that they make calls like that
  why: Those calls lose money for them over time, and you're the one collecting.
- ask: You've lost two buy-ins, which was your limit. The table is great. What do you do?
  choices: [Leave, Buy in once more, Move to a bigger game]
  answer: Leave
  why: You set the limit when you were thinking clearly. Trust that version of you.
- ask: A good player plays ten nights. About how often are they ahead?
  choices: ["About three times in four", "Always", "Half the time"]
  answer: "About three times in four"
  why: Skill shows up slowly. Good players lose over ten nights often enough that it proves nothing.
- ask: What should you write down after each session?
  choices: ["Hours, result and one decision to think about", "Only the sessions you won", "Every hand you played, as well as you can remember"]
  answer: "Hours, result and one decision to think about"
  why: Memory flatters you. A record doesn't.
- ask: You've been winning all night and start raising with nearly everything. What's that?
  choices: [Another kind of tilt, Confidence, A good adjustment]
  answer: Another kind of tilt
  why: Winning makes people careless. The chart is the same when you're ahead.
- ask: When is it right to move up in stakes?
  choices: ["When you've won for a long time and your bankroll has grown", "After one very good night at the stakes you usually play", "When you want to win back a loss faster than you lost it"]
  answer: When you've won for a long time and your bankroll has grown
  why: Bigger games have better players and bigger swings.
- ask: '"I''ll leave when I''m even." What''s wrong with this plan?'
  choices: ["It keeps you playing when you're tired and behind", "Nothing. It's a good rule", "You should only ever leave when you're ahead for the day"]
  answer: "It keeps you playing when you're tired and behind"
  why: Leave because of the clock, your limit or your mood. Being even has nothing to do with it.
- ask: Which money belongs in a bankroll?
  choices: ["Money you can afford to lose completely", "This month's rent, if you put it back later", "Money a friend lent you for the evening"]
  answer: Money you can afford to lose completely
  why: Playing with money you need makes you play badly, and losing it hurts more than the game is worth.
```
