---
intro: Nobody plays the baseline perfectly, and most people miss it in one of a few ways. If you can spot which, you'll know how to move away from it yourself.
---
## Two questions

Watch a player for a few rounds and ask:

1. **How many hands do they play?** Few is **tight**. Many is **loose**.
2. **When they play, do they bet and raise, or check and call?** Betting is **aggressive**. Calling is **passive**.

Two questions with two answers each make four types:

```diagram
kind: types
```

You can learn most of this from hands you've folded. You'll fold four out of five, so there's plenty of time. That's your job when you're not in a hand.

## What normal looks like

To know what's unusual, you need to know what's usual. At an ordinary table with nine players:

| | Tight | Typical | Loose |
| --- | --- | --- | --- |
| Plays this many hands in ten | 1 or 2 | 3 or 4 | 5 or more |
| Raises before the flop, in ten | 1 | 1 | 3 or more if aggressive |

So in one round of nine hands, a solid player is in about two. If someone has played five, that's loose. If they raised in four of those five, that's a maniac.

```hand
ask: In the last 20 hands, a player saw the flop 11 times and raised before the flop once. What are they?
choices: ["Loose and passive", "Tight and passive", "Loose and aggressive"]
answer: "Loose and passive"
why: More than half the hands is loose, and one raise in twenty is passive.
```

```hand
ask: Another player played 3 of 20 hands. They raised with all three. What are they?
choices: ["Tight and aggressive", "Loose and aggressive", "Tight and passive"]
answer: "Tight and aggressive"
why: Few hands, and when they play, they raise. This is what a good player usually looks like.
```

## The calling station (loose and passive)

The most common type, and your best customer. They came to play, so they see lots of flops, and they call with any pair because folding is boring.

**How to spot them:**
- limps often, and calls raises after limping
- calls on the flop and turn, and seldom raises
- shows down third pair and says "I had to see it"

**What it means:** their calls tell you little. Their raises tell you everything.

## The nit (tight and passive)

A **nit** is a tight, cautious player. They wait for great hands and play them carefully. They hate losing a pot more than they like winning one.

**How to spot them:**
- folds hand after hand, sometimes for an hour
- mostly calls when they do play, and seldom raises
- bets only with something strong, and often small
- shows a good hand every time there's a showdown

**What it means:** their chips going in is a warning. Their checks are an invitation.

## The maniac (loose and aggressive)

They raise constantly, often with nothing. It's stressful, and it's profitable if you stay calm.

**How to spot them:**
- raises before the flop more than one hand in four
- bets whenever someone checks
- makes bets much larger than the pot
- shows down hands that make you blink

**What it means:** a bet from them is just a bet. Your medium hands are worth much more.

```hand
ask: You bet the river and get raised. From whom is a raise most likely to be a bluff?
choices: [The maniac, The nit, The calling station]
answer: The maniac
why: They raise with anything. A nit or a station who raises the river has a very strong hand, for opposite reasons. The nit waits for one, and the station calls with everything else.
```

## The solid regular (tight and aggressive)

They play few hands, and play them well. They bet good hands, fold bad ones and pay attention. You want to be this player.

**How to spot them:**
- folds a lot, and raises most of the hands they do play
- seldom limps
- watches the table when they aren't in the hand

**What it means:** they're close to the baseline, so there isn't an easy mistake to use. Against them, stay close to it yourself.

```hand
ask: Two players have shown you a hand each. Bao called three bets with a pair of fives. Kip bet three times with a pair of fives. Who's the station and who's the maniac?
choices: ["Bao is the station, Kip is the maniac", "Kip is the station, Bao is the maniac", "Both are stations"]
answer: "Bao is the station, Kip is the maniac"
why: The same weak hand, played in opposite ways. Calling too much and betting too much are different mistakes, and you beat them differently.
```

## Showdowns are worth more than statistics

One showdown can tell you more than twenty folded hands. When cards come over, run the hand backwards:

- What did they do before the flop with **that**?
- Which bets did they call with **that**?
- When they bet, did they have it?

Say a player shows K♠ 4♠ and a pair of kings. They called a raise with K4 suited, and called three bets with top pair and a bad kicker. Now you know two things to use against them all night.

```hand
ask: At the showdown, a player who called a raise under the gun turns over 9♣ 4♣. What have you learned?
choices: ["They call raises with nearly anything", "They're a great player", "Nothing useful, because it's only one hand out of many"]
answer: They call raises with nearly anything
why: Nobody with a sensible range has that hand there. Their range is much wider than normal.
```

## Quick clues from the first ten minutes

You won't have numbers when you sit down. These are weaker clues, but they lean in the right direction:

- **Chips in a messy pile, playing every hand:** loose.
- **Chips in perfect towers, waiting patiently:** tight.
- **Less than half a normal stack:** often a casual or loose player.
- **Knows the dealer's name and folds a lot:** a regular.
- **Is chatting, drinking, watching the football:** calls too much, rarely bluffs.

Treat them as a first guess only. Actions beat appearances every time.

## Tells

A **[[tell]]** is a habit that gives away how someone feels about their hand. At a live table they're real, but weaker than films suggest, and they differ from person to person. These hold up fairly well:

- **A very quick call** is usually a medium hand or a draw. With a strong hand, people stop to think about raising.
- **Acting weak means strong.** A sigh, a shrug, "I guess I'll bet", and then a big bet: that's usually a good hand.
- **Acting strong often means weak.** Slapping the chips down or talking big is meant to make you fold.
- **A glance at their own chips** right after the flop: they liked it, and they're thinking about betting.
- **Any change.** Someone who has been chatting all night goes quiet and sits still. Something happened.

Use a tell to settle a close decision, never to overrule what the betting says. And give nothing away yourself: take about the same time and make the same movements with every hand.

```hand
ask: A quiet player sighs, says "oh well", and bets $70 into $80 on the river. You have one pair, and it was close before. What does this suggest?
choices: [Strength. Fold, Weakness. Call, Nothing. Toss a coin]
answer: Strength. Fold
why: People who act unhappy while putting in a big bet usually aren't. From a quiet player, the bet alone was already a warning.
```

## Change your mind when you see new evidence

One strange hand doesn't make a maniac. Someone who raised three times in a row may just have had cards. Hold a loose first opinion and update it.

People also change during a night. A careful player who just lost a big pot may start playing like a maniac. That's called being on **tilt**, and it's the best time to have a good hand against them.

```hand
ask: A player raises three hands in a row. You just sat down. What do you think?
choices: ["Maybe loose, maybe good cards. Keep watching", "Definitely a maniac, so call them with anything", "Definitely a solid player who's getting good cards"]
answer: "Maybe loose, maybe good cards. Keep watching"
why: Three hands is a tiny sample. Lean a little towards loose, and look at what they show down.
```

> **In this app.** During a mock game, click a player's name to see what they've done so far and what they've shown. You can note what kind of player you think they are. The app won't tell you at the table, because nobody would at a real one. When you leave the game, the review shows who they really were.

## Choosing a table

Your money comes from other people's mistakes. Once you can tell players apart, you can choose to sit where the mistakes are, and that's often worth more than playing your own hands a little better.

- **A good table:** four or five players see most flops, few people raise before it, and everyone is having a nice time.
- **A hard table:** most pots are raised and re-raised, and few hands get to a flop. Everyone is waiting for a mistake, including yours.

If you're at a hard table and another has a seat, ask to move. It's a normal request.

```hand
ask: You've watched two tables for ten minutes. Which do you choose?
choices: ["Five players see most flops, and hardly anyone raises", "Two players see most flops, and there are a lot of re-raises"]
answer: "Five players see most flops, and hardly anyone raises"
why: They're calling too much, so your good hands get paid. At the other table, people fold what they should.
```

```worked
title: Using what you've seen
you: CO
hole: Qh Jh
board: Jd 9c 4s 6h 3s
shows: {BB: 9h 5h}
level: 1
steps:
  - play: f f f f f
    say: "You've watched the big blind for an hour. They've seen most flops, never raised, and once called three bets with a pair of fours. Everyone folds to you in the cutoff with Q♥ J♥."
  - you: r8
    ask: What type is the player in the big blind?
    choices: ["A calling station. Raise your good hands", "A nit. Steal their blind with anything", "A maniac. Be careful"]
    answer: "A calling station. Raise your good hands"
    why: "They'll call, so your raise is for value. With a weak hand you'd rather fold than try to push them out."
  - play: f f c k
    say: "They call, of course. The flop is J♦ 9♣ 4♠. The pot is $17. They check."
  - you: r13
    ask: You have top pair with a queen kicker. How does their type change your size?
    choices: ["Bet bigger: $13", "Bet small: $4", "Check, to hide your hand"]
    answer: "Bet bigger: $13"
    why: "They call $13 with the same hands as $6. And there's no point in hiding anything from someone who doesn't look."
  - play: c k
    say: "They call. The turn is the 6♥. The pot is $43. They check."
  - you: r32
    ask: Would you be worried by that call if it were a nit?
    choices: ["Yes. But from a station it means any pair. Bet $32", "No, a call is a sign of weakness from anyone. Go all in"]
    answer: "Yes. But from a station it means any pair. Bet $32"
    why: "The same action means different things from different people. That's the point of today."
  - play: c k
    say: "They call. The river is the 3♠. The pot is $107 and they check."
  - you: r70
    ask: Against an average player, a third bet here would be close. What about this one?
    choices: ["Bet $70", "Check"]
    answer: "Bet $70"
    why: "You've seen them call three bets with a pair of fours. Any nine will pay you."
  - play: c
    say: "They shrug, call, and show 9♥ 5♥. You win $247. You had a decent hand. What made it worth three big bets was knowing who you were playing."
```

```remember
- "Two questions: how many hands, and do they bet or call?"
- "Station: loose, calls. Nit: tight, careful. Maniac: loose, raises. Regular: tight, raises."
- "A showdown teaches more than twenty folds. Run the hand backwards."
- "First impressions are guesses. Update them."
- "Tells settle close decisions. Acting weak usually means strong."
- "The same action means different things from different players."
- "Choose the table where the most people call."
```

```check
- ask: Someone plays 55% of hands and almost never raises. What type are they?
  choices: [Calling station, Maniac, Tight player]
  answer: Calling station
  why: Many hands, little raising.
- ask: Which two questions sort players into types?
  choices: ["How many hands do they play, and do they bet or call?", "How long have they played, and how much money do they have?", "Are they winning tonight, and do they talk during hands?"]
  answer: "How many hands do they play, and do they bet or call?"
  why: Tight or loose, passive or aggressive. Those two cover most of what you need.
- ask: A careful regular just lost a huge pot and is now raising every hand. What's likely?
  choices: [They're on tilt, They're getting great cards, They've always played this way]
  answer: They're on tilt
  why: A sudden change right after a loss is a strong sign.
- ask: In a round of nine hands, about how many does a solid player play?
  choices: ["2", "5", "8"]
  answer: "2"
  why: About one hand in five.
- ask: Which player's raise should you respect the most?
  choices: [One who hasn't raised all night, One who raises every second hand, One who raised three of the last five]
  answer: One who hasn't raised all night
  why: The rarer the action, the more it means.
- ask: A player shows down A♣ 2♦ after calling a raise and three bets with a pair of aces. What do you write down?
  choices: ["Calls raises with weak aces, and never folds top pair", "Only plays strong hands before the flop, and gets lucky", "Bluffs a lot, since ace-deuce is a bluffing hand"]
  answer: "Calls raises with weak aces, and never folds top pair"
  why: That's two habits you can use from one hand.
- ask: Someone has played 2 of 30 hands, both times calling a raise and folding the flop. What are they?
  choices: ["Tight and passive", "Loose and passive", "Loose and aggressive"]
  answer: "Tight and passive"
  why: Few hands, and no betting. Often called a nit.
- ask: When is the best time to study the other players?
  choices: [After you've folded, While you're deciding, At the end of the night]
  answer: After you've folded
  why: You're out of four hands in five, with nothing else to think about.
- ask: A player bets every time someone checks to them. What does a bet from them mean?
  choices: [Very little, A strong hand, A draw]
  answer: Very little
  why: If they bet with everything, the bet doesn't separate good hands from bad.
- ask: Which type is the most common?
  choices: [Calling stations, Maniacs, Solid regulars]
  answer: Calling stations
  why: Most people come to play hands, not to fold them.
- ask: You've seen a player for five hands. They've raised twice. How sure can you be about their type?
  choices: [Not very, Completely]
  answer: Not very
  why: Five hands is mostly luck of the cards. Keep the guess loose.
- ask: Which type should you try to become?
  choices: ["Tight and aggressive", "Loose and passive", "Tight and passive"]
  answer: "Tight and aggressive"
  why: Few hands, played with bets and raises. Everything in this course points there.
- ask: A calling station raises your bet on the turn. How does that compare with a maniac doing the same?
  choices: ["It means far more from the station", "It means about the same, since a raise is a raise", "It means more from the maniac, who raises more often"]
  answer: It means far more from the station
  why: One never raises without a hand. The other raises for fun.
- ask: What can you read from messy chips and lots of chatting?
  choices: ["A first guess that they're loose", "Proof that they're a weak player", "Nothing at all, so ignore it completely"]
  answer: "A first guess that they're loose"
  why: It leans that way often enough to start with. Replace it as soon as you see how they play.
- ask: Your table has turned into five careful regulars. Another table has an open seat. What's the best move?
  choices: [Ask to change tables, Stay and outplay them, Play more hands]
  answer: Ask to change tables
  why: You win from mistakes, and these players make few. Choosing the table is part of playing well.
- ask: Which tell is the most useful?
  choices: ["A change from how that person usually behaves", "Someone who's wearing sunglasses and a hat", "Someone who shuffles their chips quickly and well"]
  answer: A change from how that person usually behaves
  why: Habits differ from person to person. What you can compare is this moment with the rest of their evening.
- ask: The betting says they're strong, but they look nervous. What should you trust?
  choices: [The betting, Their face, Neither]
  answer: The betting
  why: People get nervous with big hands as well as with bluffs. A tell is only for decisions that were close already.
```
