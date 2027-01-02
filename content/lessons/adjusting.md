---
intro: Against Faye you play it straight. Play it straight against Marge, Len and Dutch and you'll still win, but you'll leave money on the table. Today you go back for it.
---
## Why leave the baseline at all?

Say the pot is $60 and you bluff $60. Against a balanced player this is worth nothing, because they fold exactly half the time. Look what happens when they don't:

| They fold | Your bluff is worth |
| --- | --- |
| Half the time | $0 |
| 7 times in 10 | +$24 |
| 3 times in 10 | −$24 |

The bet is the same each time. A small habit of theirs turns a play worth nothing into a clearly good or a clearly bad one. That's called **[[exploiting]]** a mistake, and it's where most of the money in poker comes from.

Everyone who loses does something **too much**. Calls too much, folds too much, or bets too much. Your job is to be on the right side when they do.

| They do too much | So you do |
| --- | --- |
| **Calling** | More value bets, bigger. No bluffs |
| **Folding** | More small bluffs. Believe their big bets |
| **Betting** | More calls with decent hands. Let them bet |

Everything else today is an example of this table.

## How far to go

Every step away from the baseline opens a hole of your own. If you stop bluffing, a careful player can fold whenever you bet. So let two things decide how far you go:

- **How sure are you?** One strange hand: hardly move. An hour of the same habit: move a lot.
- **Will they notice?** A calling station never will, so drop your bluffs completely. A regular might, so lean a little and come back. In this app, most players from level 4 up do notice how often you play, bet and call.

And change only what the mistake touches. If someone calls too much on the river, that's no reason to play different hands before the flop against everyone else.

```hand
ask: You've seen someone make one wild bluff. How far should you move from the baseline against them?
choices: [Hardly at all yet, Call every bet from now on, Bluff them back]
answer: Hardly at all yet
why: One hand isn't a habit. If you start calling everything and they were just lucky with the timing, the hole is yours.
```

```hand
ask: You notice a player who folds to almost every flop bet. What should you do more often against them?
choices: [Bet the flop, Call with weak hands, Slow play your sets]
answer: Bet the flop
why: They fold too much, so bet more. It works even with nothing.
```

## Against calling stations

```diagram
kind: portrait
who: station
```

**Before the flop:** raise bigger with your good hands. If they call $15 as easily as $8, make it $15. Isolate their limps whenever you can. Don't try to steal their blind with junk, because they won't fold it.

**After the flop:**
- Bet every hand you think is best, on all three streets, two thirds of the pot or more.
- Go thinner. Second pair with a good kicker is a value bet against someone who calls with anything.
- Don't bluff. Not even the good ones from the bluffing day. C-bet less when you miss.
- If they raise, let one pair go.

```hand
ask: A calling station checks to you on the river after calling twice.
hole: Kd Qs
board: Kh 8c 5s 5d 3h
facts: {Pot: $64}
choices: [Bet $50, Bet $15, Check]
answer: Bet $50
why: They'll call $50 with almost everything that would call $15, including eights and small pairs.
```

```hand
ask: You raised, a calling station called, and you missed the flop. They check.
hole: Ac Jd
board: 9h 8h 4c
facts: {Pot: $25, Opponent: Calling station}
choices: [Check, Bet $15]
answer: Check
why: They'll call with any pair or draw, and you don't have one. Take the free card and wait for a hand.
```

The hard part is keeping your temper. Marge will call you with nothing, hit a miracle card and look delighted. Let her. She'll make the same call a hundred more times, and you'll be paid for most of them.

## Against tight, careful players

```diagram
kind: portrait
who: nit
```

**Before the flop:** raise their blinds with a wider range. They fold, and you win $3. It sounds small, but it adds up. When they raise, fold everything but your best hands.

**After the flop:**
- Bet the flop once with nearly anything when it's just the two of you. They fold unless they've hit.
- If they call, stop. They have something.
- If they bet big, fold one pair without a second thought.
- Don't expect three streets of value. One or two.

```hand
ask: Someone who has played three hands in two hours raises to $12 from early position. What now?
hole: Ad Js
facts: {Your seat: Cutoff}
choices: [Fold, Call $12, Raise to $36]
answer: Fold
why: Their range is mostly big pairs and AK. You'd be behind nearly all of it.
```

```hand
ask: You raised on the button and only a very tight player called from the big blind. They check the flop.
hole: 7s 6s
board: Kd 8c 2h
facts: {Pot: $17, Opponent: Very tight}
choices: [Bet $6, Check and give up]
answer: Bet $6
why: Unless they have a king or a pair in their hand, they fold. A small bet only has to work {{folds 6 17}} of the time. If they call, you're done.
```

## Against maniacs

```diagram
kind: portrait
who: maniac
```

**Before the flop:** wait for a decent hand, but not a perfect one. A10, KQ and pairs like eights are strong against someone who raises half their hands. Then re-raise, or call if they'll keep betting for you.

**After the flop:**
- Call with top pair, and often with second pair. Don't fold decent hands to them.
- Don't raise with medium hands. You'd make them stop bluffing.
- Don't bluff them. They don't like folding either.
- With a big hand, let them do the betting until the river. Then raise.

**At the table:** try to sit on their left, so you act after them. If a seat opens up there, ask for it.

```hand
ask: A maniac has bet every street and now bets $60 into $80.
hole: Ks Jc
board: Kd 9h 6c 4s 2d
facts: {Pot before the bet: $80, Bet to you: $60}
choices: [Call, Fold, Raise all in]
answer: Call
why: "You need to win {{need 140 60}} of the time. Against someone who bluffs this much, top pair wins far more than that. Raising would only make the bluffs fold."
```

It takes nerves. You'll sometimes be wrong and pay for it. Then remember the question from the pot-odds day: do I win **often enough**? Against a maniac, top pair does.

```hand
ask: A maniac raises to $15 for the fourth time this round. Everyone else folds to you on the button.
hole: As Qd
facts: {Your seat: Button}
choices: [Raise to $45, Fold]
answer: Raise to $45
why: AQ is far ahead of a range this wide, and you'd like to play this pot alone against them, in position. Calling isn't terrible, but it lets others in.
```

## Against solid regulars

```diagram
kind: portrait
who: solid
```

They make few mistakes, so there's no single habit to attack. This is what the baseline is for:

- Mix in your bluffs at the normal rate. They can fold, and they'll notice if you never bluff.
- Call with the better half of your hands against big bets. They do bluff.
- Use the same sizes with good hands and bluffs.
- Don't set out to outplay them. Nobody pays extra for beating the good players.

And most of all: **play pots with the others.** At a table with two good players and six weak ones, your money comes from the six.

```hand
ask: You can choose who to play pots with tonight. Who do you want most?
choices: [The one who calls three bets with any pair, The one who folds everything but aces, The one who plays like you]
answer: The one who calls three bets with any pair
why: Your profit comes from other people's mistakes, and calling too much is the biggest and most common one.
```

## What do they think of you?

Everyone you're sizing up has an opinion of you as well, and it's built from the few hands they've seen. That's your **[[table image]]**. It changes what works:

- **You've folded for an hour.** They take you for Len. Your raises and bluffs get more respect than they deserve, so this is a good time for a well-chosen one.
- **You've just been caught bluffing,** or shown down something silly. They expect more of it. Stop bluffing for a while and bet your good hands bigger.
- **You've shown three strong hands in a row.** They'll fold to you. Steal more blinds, and expect less when you hit.

Only people who pay attention have an opinion worth using. Marge isn't keeping notes.

```hand
ask: You were caught bluffing on the last hand, and everyone laughed. Now you have top pair with a good kicker on the river, and the same player checks to you. What's different?
choices: ["They're more likely to call, so bet, and bet a bit more than usual", "They're watching you now, so check", "Nothing, since every hand starts fresh"]
answer: "They're more likely to call, so bet, and bet a bit more than usual"
why: They've just learned that you bluff. For the next hour, your good hands get paid by people who want to catch you again.
```

## Adjusting to the whole table

Sometimes it's not one player but the whole table.

- **Five people in every pot:** raise bigger, play more suited hands and pairs, bluff almost never.
- **Everyone folds:** raise more in late position, c-bet more, expect less when you hit.
- **Someone raises every hand:** play tighter before the flop, and then don't fold decent hands.

> **When not to adjust.** If you haven't seen enough to know, play the baseline. It's good against everyone.

```worked
title: Letting Dutch bet
you: BTN
hole: Ah 10h
board: 10c 7d 2s 5c Kh
shows: {HJ: Qd 8d}
names: {HJ: Dutch}
level: 3
steps:
  - play: f f f f r12 f
    say: "Dutch raises to $12 from the hijack. He's raised about every other hand for an hour, and shown down 9 5 and J 4. You have A♥ 10♥ on the button."
  - you: c
    ask: Against a normal raise from here, this is a close call. What about now?
    choices: ["An easy continue: his range is full of worse hands", "A clear fold: he raised again, so he must have it"]
    answer: "An easy continue: his range is full of worse hands"
    why: "Calling keeps him betting with all of it, and you have position. Re-raising is good too."
  - play: f f
    say: "The blinds fold. The flop is 10♣ 7♦ 2♠. The pot is $27. You have top pair with the best kicker."
  - play: r22
    say: "Dutch bets $22, nearly the whole pot, as he does every time."
  - you: c
    ask: You're very likely ahead. Raise or call?
    choices: ["Call, and let him keep bluffing", "Raise, to find out where you stand"]
    answer: "Call, and let him keep bluffing"
    why: "If you raise, his worst hands fold and only the good ones stay. You want the opposite. There aren't many draws here to worry about."
  - play: r50
    say: "The turn is the 5♣. The pot was $71 and Dutch bets $50."
  - you: c
    ask: Two big bets. From a quiet player you'd think about folding. And here?
    choices: ["Call $50", "Fold"]
    answer: "Call $50"
    why: "You've seen what he bets with. Two bets from Dutch mean about as much as none."
  - play: k
    say: "The river is the K♥. The pot is $171. Dutch checks, and looks at the ceiling. Even he gives up sometimes."
  - you: k
    ask: Bet your pair of tens for value?
    choices: ["Check. He calls a bet mainly with a king", "Bet $116 all in. He calls with anything"]
    answer: "Check. He calls a bet mainly with a king"
    why: "Dutch loves to bet, which isn't the same as loving to call. Most of what he has is nothing, and nothing won't pay you. A small bet would be all right too."
  - play: ""
    say: "Dutch shows Q♦ 8♦, nothing at all, and says he nearly had you. You win $171. He did all the betting. You sat there and didn't fold."
```

```remember
- "They call too much: value bet more, never bluff."
- "They fold too much: small bluffs, and believe their big bets."
- "They bet too much: call with decent hands, and don't raise them off their bluffs."
- "They play well: back to the baseline, and play more pots with the others."
- "Move as far as you're sure, and only where the mistake is. No information? Play the baseline."
```

```check
- ask: What's the best way to beat a calling station?
  choices: ["Bet good hands big and don't bluff", "Bluff them often, in big pots", "Avoid them"]
  answer: Bet good hands big and don't bluff
  why: They make the mistake of calling too much. Let them.
- ask: A nit who hasn't played in an hour re-raises you. You have a pair of tens. What's usually right?
  choices: [Fold, Go all in, Raise again]
  answer: Fold
  why: Their re-raising range is mostly bigger pairs.
- ask: Where do you want a maniac to sit?
  choices: ["On your right, so you act after them", "On your left, so they act after you"]
  answer: "On your right, so you act after them"
  why: You decide after seeing their raise, instead of being surprised by it.
- ask: You have top pair against a maniac who bets the flop. Why not raise?
  choices: ["Their bluffs would fold and you'd lose the bets they were going to make", "Raising a maniac makes them angry, and then they'd play even wilder", "Top pair is too weak to continue with against someone who bets this often"]
  answer: Their bluffs would fold and you'd lose the bets they were going to make
  why: Let them keep putting money in with nothing.
- ask: You miss the flop against a very tight player who checks. What's a good adjustment?
  choices: ["Bet small. They usually fold", "Always check, since they're tight", "Go all in"]
  answer: Bet small. They usually fold
  why: They fold too much, so a small bluff wins often.
- ask: The tight player calls that small bet. Now what?
  choices: ["Give up unless you improve", "Bet again, bigger than before", "Go all in on the river whatever comes"]
  answer: Give up unless you improve
  why: They call only with something real, so the bluff is over.
- ask: You have second pair with a good kicker on the river. A calling station checks. What's different from usual?
  choices: [A value bet can be right, You should bluff, You should fold]
  answer: A value bet can be right
  why: They call with third pair and ace high, so your second pair is often ahead when called.
- ask: Your table has two strong players and six weak ones. Where does your money come from?
  choices: [The weak players, The strong players, Everyone equally]
  answer: The weak players
  why: You win from mistakes. Play fewer pots against the people who don't make them.
- ask: You just sat down and know nothing about anyone. How should you play?
  choices: ["The baseline", "Very loose, to test them", "Only aces and kings"]
  answer: "The baseline"
  why: It works against everyone. Adjust once you've seen something.
- ask: You bluff $60 into $60, and this player folds 7 times in 10. What's the bluff worth?
  choices: ["+$24", "$0", "−$24"]
  answer: "+$24"
  why: 70% of $60 is $42, and 30% of $60 is $18. Against a balanced player the same bluff is worth nothing.
- ask: What's the danger in leaving the baseline?
  choices: ["You open a hole that a careful player can use", "You'll always win less than balanced play does", "Good players won't want to sit with you any more"]
  answer: You open a hole that a careful player can use
  why: If you never bluff, for example, they can fold every time you bet. Against people who don't notice, that doesn't matter.
- ask: Every raise to $10 gets five callers at this table. What's the best adjustment with good hands?
  choices: ["Raise bigger, like $15 to $20", "Stop raising and limp with the others", "Raise smaller, like $6, to lose less"]
  answer: "Raise bigger, like $15 to $20"
  why: You want one or two opponents and more money from worse hands.
- ask: A calling station has just hit a miracle card and won your stack's worth of chips. What should you change?
  choices: [Nothing, Start bluffing them, Stop value betting]
  answer: Nothing
  why: Their calls are bad for them over time. You want them to keep doing it.
- ask: A tight player suddenly bets the full pot on the river. You have top pair. What do you do?
  choices: [Fold, Call, Raise]
  answer: Fold
  why: Someone who avoids risk doesn't put in a bet like that with a hand you beat.
- ask: Which hand gains most in value against a maniac?
  choices: [Top pair, A missed draw, A small bluff]
  answer: Top pair
  why: They put in big bets with worse hands, so a decent pair wins much more than usual.
- ask: Someone made one strange bluff an hour ago. How much should you change against them?
  choices: [A little at most, Call every bet from now on, Avoid them completely]
  answer: A little at most
  why: One hand is thin evidence. Look for a pattern.
- ask: "You haven't played a hand in an hour, and everyone has noticed. What works better than usual?"
  choices: ["A well-chosen bluff", "Calling with weak pairs", "Betting your good hands bigger"]
  answer: "A well-chosen bluff"
  why: "They think you only play great cards, so they fold more. That helps your bluffs and costs your good hands a caller or two."
```
