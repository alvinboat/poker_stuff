---
intro: Len hasn't raised all night. Len has just raised. You have top pair, and you would very much like it to be good. Most people call here. It's how Len pays his rent.
---
## The size of the problem

```diagram
kind: portrait
who: nit
```

Most of the money people lose at poker goes in two or three hands a night. They have a good hand, someone has a better one, and they pay all the way to the end.

You can't avoid it completely. If you have a set and they have a bigger set, you'll lose your stack, and that's correct. But most of these hands aren't like that. They're one pair against two pair, or one pair against a flush, with plenty of warning.

First you'll learn how often to call so that nobody can push you around. Then you'll learn when to call far less.

## The baseline: keep enough hands

Suppose they bet the full pot on the river. They're risking one pot to win one pot, so a bluff with nothing makes money if you fold more than half the time. To stop that, call with about half of the hands you got here with:

| Their bet | Call or raise with |
| --- | --- |
| Half the pot | The best 2 in 3 |
| The full pot | The best 1 in 2 |
| Twice the pot | The best 1 in 3 |

This is the [[minimum defense frequency]] from day 15. On the river it fits best, because no more bets are coming.

So the question isn't "is my hand good?" It's **"is it in the better half of the hands I could have here?"** If you've called twice and top pair is near the top of what you hold, folding it means folding almost everything.

```hand
ask: They bet the full pot on the river. You've called twice, mostly with pairs. You have one of your better pairs. Against a balanced player, what now?
choices: [Call, Fold, It depends how lucky you feel]
answer: Call
why: Half of your hands should continue, and this is in the better half. If you fold it, they can bluff you every time.
```

## Bluff catchers

A hand that beats only a bluff is called a **[[bluff catcher]]**. Top pair is often one, by the time a third big bet arrives. So is second pair, and sometimes even aces.

Against a balanced player, a bluff catcher is worth about the same whether you call or fold. So which ones should call? Look at the cards in your hand:

- **Good to call with:** a card their strong hands need. If a third heart arrived and you hold the A♥, they can't have the best flush. That's a **[[blocker]]**.
- **Bad to call with:** a card from the draws that missed. If the spades missed and you hold two of them, they're less likely to be bluffing with spades.

```hand
ask: Flop and turn had two spades, and the river missed them. They bet the full pot. Which hand is the better call?
board: Kh 9s 4s 7d 2c
choices: ["K♦ J♦", "K♠ J♠"]
answer: "K♦ J♦"
why: Both are a pair of kings. With the two spades in your hand, they have fewer missed spade draws to bluff with.
```

## Adjust: most people don't bluff enough

Now the part that wins money. The baseline assumes they bluff as often as they should. Most people don't. They're **passive**: they call a lot and seldom raise. So when one of them does something aggressive, it means more:

| They do this | It usually means |
| --- | --- |
| Raise on the flop | Two pair, a set or a big draw |
| Raise on the turn | Two pair or better |
| Raise on the river | A very strong hand, nearly every time |
| Call, call, then suddenly bet big | The draw arrived, or they were hiding something strong |

These are the most reliable reads in the game. Most people love to call with weak hands. They very rarely **raise** with them. Against them, fold your bluff catchers, and never mind the table above.

```hand
ask: A quiet player has called your bets on the flop and turn. On the river you bet, and they raise. What do they have?
choices: [A very strong hand, A bluff, A missed draw]
answer: A very strong hand
why: Passive players bluff-raise the river so rarely that you can plan as if they never do.
```

## One pair is one pair

Say it once more: **one pair is just one pair**. Top pair with an ace kicker is a fine hand for two or three normal bets. It isn't a hand to play for 100 big blinds.

Here's a rough guide to how much each hand is worth with $200 stacks:

| Your hand | Comfortable with |
| --- | --- |
| Middle pair | One small bet |
| Top pair, weak kicker | Two bets |
| Top pair, top kicker, or an overpair | Three normal bets, but not a raise |
| Two pair | Three bets, usually a raise too |
| Set or better | Everything, on most boards |

When more than that is going in, stop and ask yourself who wants it there.

```hand
ask: You have aces on this board. You bet the turn, and a quiet player who only ever calls makes it $110.
hole: As Ad
board: Jc 8h 4d 6s
facts: {Pot: $187, To call: $80}
choices: [Fold, Call $80, Go all in]
answer: Fold
why: "It hurts, but look at the evidence. This player calls with a pair of jacks. They raise with two pair, sets and straights. Your aces are one pair, and more betting is still to come."
verify: play 1 BTN f f f f f f r8 f c k r12 c k r30 r110
```

## Use the price, but honestly

Pot odds still apply. If they bet two thirds of the pot on the river, you need to win {{need 167 67}} of the time. So the question is: **does this player bluff, or bet worse, that often?**

A balanced player does, on purpose. For most others making a big river bet, the answer is one time in ten, or less. Be honest about it. It's easy to talk yourself into "they could be bluffing".

```hand
ask: A passive player who called twice now bets $120 into $85 on the river.
hole: As Kd
board: Kc 8h 4d 6s 2c
facts: {Pot before the bet: $85, Bet to you: $120}
choices: [Fold, Call $120]
answer: Fold
why: "You need {{need 205 120}}. Would this player do this with a weaker king? Almost never. They'd call or check. You beat only a bluff, and they don't bluff."
verify: play 1 BTN f f f f f f r8 f c k r10 c k r24 c r120
```

```hand
ask: The same hand and the same bet, but from a strong player who bluffs as often as they should.
hole: As Kd
board: Kc 8h 4d 6s 2c
facts: {Pot before the bet: $85, Bet to you: $120}
choices: [Fold, Call $120]
answer: Call $120
why: "Top pair with the best kicker is near the top of everything you could have here. If you fold this, you fold nearly always, and they can take every pot from you."
verify: play 6 BTN f f f f f f r8 f c k r10 c k r24 c r120
```

Those two questions are the course in miniature: **know the baseline, then leave it for a reason.**

```hand
ask: The river. They checked the turn, and now bet $8 into $33. You have second pair.
hole: 10c 9c
board: Ks 10d 5h 7c 2d
facts: {Pot before the bet: $33, Bet to you: $8}
choices: [Fold, Call $8]
answer: Call $8
why: "The price needs only {{need 41 8}}. A small bet after a check is often a weak hand hoping to buy the pot. You don't need to win often."
verify: play 3 BTN f f f f f f r8 f c k r8 c k k r8
```

A **small** bet at a good price: call with anything decent. A **big** bet from a passive player: fold everything but strong hands.

If you don't know the player, ask two more things. Did a draw miss? Then there are more hands they could be bluffing with. Does their story make sense? If they'd have played a strong hand differently, a bluff is more likely.

```hand
ask: Two different players make the same big river bet. You have top pair. Against which one is a call better?
choices: [One who bets and raises all the time, One who hasn't raised in two hours, It's the same]
answer: One who bets and raises all the time
why: The first has many weak hands in this spot. The second has almost none.
```

## Count their hands

When a call is close, you can do better than a feeling. Count the ways, as you did on Day 17.

A player raised under the gun and you called from the big blind with K♣ J♣. The board is K♥ 9♥ 4♠ 2♦ 7♣. They've bet every street, and now they bet the full pot. Which hands would they play like this?

| Hands that beat you | Ways | Hands that missed | Ways |
| --- | --- | --- | --- |
| AK | 8 | Two hearts, like A♥ Q♥ | 7 |
| KQ | 8 | QJ, Q10 and J10 suited, not in hearts | 7 |
| AA | 6 | | |
| Sets of kings and nines | 4 | | |
| **Together** | **26** | **Together** | **14** |

You beat only the misses: 14 out of 40, or 35%. The price needs {{need 200 100}}. So if they bet **every** one of those misses, calling is right by a hair.

Most people don't. Say they give up with half of them. Now it's 7 out of 33, about one in five, and calling loses a lot.

See what the counting did. "Could they be bluffing?" became a question you can answer: **do they bet most of their missed draws?** A strong player does. A quiet one doesn't.

Notice your own cards, too. The king in your hand takes away four ways to have AK and four to have KQ. That's a blocker at work.

```hand
ask: On the river they bet half the pot, so you need {{need 150 50}}. You count 18 hands that beat you and 9 missed draws, and you've seen them bet their misses. Call or fold?
choices: [Call, Fold]
answer: Call
why: You win 9 times in 27, or one in three. The price asks for only one in four.
```

You won't do this in full at the table. Do it the next day, with a hand that bothered you. After a few times you'll feel the answer: many draws missed, call more. No draws to miss, fold more.

## Folding is not losing

It feels terrible to fold a good hand and never find out. Three things to tell yourself on the way home:

1. **You'll be shown a bluff now and then.** If you're folding to people who bluff one time in ten, it's right the other nine.
2. **The money in the pot was already gone.** You're not losing $60. You're saving $80.
3. **You're supposed to fold some winners.** Against a pot-sized bet, even the baseline folds half its hands.

What you must not do is call "to see". You can't afford to be that curious. If you want to know what they had, watch the next ten hands for free.

## When not to fold

Don't take today too far, or you'll turn into Len. Keep calling when:

- the bet is **small** compared with the pot
- the player is **aggressive** and you've seen them bluff
- you have a **strong** hand for the board, such as two pair on a dry one
- it's the **flop**, where people bet with all sorts of things

With two pair or better, raise if worse hands would still pay you, and call if a raise would scare them away. If you can't tell, either is fine.

With a set, a straight or a flush, don't look for reasons to fold. If someone has you beaten once in a while, pay them. You'll win far more from the times they don't.

The exception is a board that has turned against you: four to a flush, four to a straight, or a pair when you have a small flush. If a quiet player raises there, even these hands can be folds.

```hand
ask: You have a set of sevens. The turn is the 10♠ and they go all in for $168 into $43.
hole: 7s 7d
board: Kh 7c 2d 10s
facts: {Pot before the bet: $43, Bet to you: $168}
choices: [Fold, Call $168]
answer: Call $168
why: "Only a set of kings or tens beats you. A king, two pair and bluffs don't. You can't fold a hand this good because the bet is scary."
verify: play 3 BTN f f f f f f r8 f c k r12 c r168
```

> **A useful sentence.** When a quiet player raises, say in your head: "They want me to call." Then decide.

```worked
title: The hardest good fold
you: CO
hole: Kc Ks
board: 9d 7s 3h 8h 2c
shows: {BB: 7h 7c}
names: {BB: Marge}
level: 1
steps:
  - play: f f f f f
    say: It's folded to you in the cutoff with two kings.
  - you: r8
    ask: Raise as usual?
    choices: [Call $2, Raise to $8]
    answer: Raise to $8
    why: Same size as with every other hand you raise.
  - play: f f c k
    say: "Marge calls from the big blind. She's played most hands tonight and hasn't raised once. The flop is 9♦ 7♠ 3♥. The pot is $17 and she checks."
  - you: r12
    ask: An overpair on a fairly dry board.
    choices: [Check, Bet $12]
    answer: Bet $12
    why: Nines, sevens and small pairs will call.
  - play: c k
    say: "She calls. The turn is the 8♥. The pot is $41. She checks."
  - you: r28
    ask: Some draws are possible now. Bet again?
    choices: [Check, Bet $28]
    answer: Bet $28
    why: You're still ahead of all her one-pair hands, and draws should pay.
  - play: r90
    say: "For the first time tonight, Marge raises. $90. The pot is $159, and it costs you $62 to call."
  - you: f
    ask: The price needs only {{need 159 62}}. Is it a call?
    choices: [Call $62, Fold, Go all in]
    answer: Fold
    why: "What would Marge raise with? Not a nine. She'd call with a nine, as she has all night. That leaves two pair, a set, or 10 6 and J 10 for a straight. You're far behind most of those, and she'll bet again on the river. Kings are one pair."
  - play: ""
    say: "Marge shows you 7♥ 7♣, a set, because she's nice like that. Most people won't, and you'd never know. You lost $48. Many players in your seat would have lost $200."
```

```remember
- "Baseline on the river: call with the better half of your hands against a full-pot bet, two in three against half the pot."
- "Passive players who raise the turn or river have it. Nearly every time."
- "One pair is worth about three normal bets. Not a raise, not a stack."
- "Big bet, quiet player: fold one pair. Small bet, good price: call."
- "With a bluff catcher, think about how often they bluff. If that's close, prefer the one that blocks their strong hands and not their missed draws."
- "Close call? Count the hands that beat you and the draws that missed, and compare with the price."
- "Never call to satisfy your curiosity."
```

```check
- ask: A passive player raises your river bet. What does it usually mean?
  choices: [A very strong hand, A bluff, A draw]
  answer: A very strong hand
  why: There are no draws left on the river, and passive players rarely bluff-raise.
- ask: What is a bluff catcher?
  choices: ["A hand that beats only a bluff", "A hand that beats most value bets", "A player who calls too many bets"]
  answer: A hand that beats only a bluff
  why: Whether to call with it depends on how often this player bluffs.
- ask: They bet the full pot on the river. How often must you win for a call to break even?
  choices: ["{{need 200 100}}", "50%", "25%"]
  answer: "{{need 200 100}}"
  why: One time in three. Then ask whether this player really bluffs that much.
- ask: You have top pair and a quiet player raises the turn to three times your bet. What's usually best?
  choices: [Fold, Raise again, Call down to the river]
  answer: Fold
  why: They'd call with worse hands. Raising means two pair or better.
- ask: On the river a player bets $10 into $80. You have third pair. What do you do?
  choices: [Fold, Call]
  answer: Call
  why: "You need to win only {{need 90 10}} of the time."
- ask: Which hand should almost never fold on a dry board?
  choices: [A set, Top pair, An overpair]
  answer: A set
  why: Very little beats it. Paying off the rare bigger hand is part of the game.
- ask: You fold top pair and they show a bluff. What does that prove?
  choices: [Very little, You should call more from now on, They bluff every time]
  answer: Very little
  why: One bluff doesn't tell you how often they do it. If your fold was based on good reasons, it was still right.
- ask: They bet the full pot on the river. About how many of your hands does the baseline continue with?
  choices: [Half, A quarter, All the pairs]
  answer: Half
  why: They risk one pot to win one pot. If you fold more than half the time, any bluff makes money.
- ask: You have two bluff catchers to choose from. Which should call more often?
  choices: [The one with a card their strong hands need, The one with two cards from the missed draw, The one with the higher kicker]
  answer: The one with a card their strong hands need
  why: It makes their good hands a little rarer and leaves all their bluffs in.
- ask: The biggest losses for most casual players come from what?
  choices: ["Paying off strong hands with one pair", "Folding the best hand to a bluff", "The rake"]
  answer: Paying off strong hands with one pair
  why: Two or three such hands a night cost more than everything else together.
- ask: A flush draw missed on the river and an aggressive player bets big. How does the missed draw change your decision?
  choices: ["They could be bluffing with it, so calling is better", "They must have hit something else to bet this much, so folding is better", "It doesn't change anything, because you can't see what they're holding"]
  answer: "They could be bluffing with it, so calling is better"
  why: Missed draws are the hands people bluff with.
- ask: '"I had to see it." What did that call cost?'
  choices: [The whole bet, Nothing, Only the rake]
  answer: The whole bet
  why: Curiosity isn't a reason. If you don't win often enough for the price, fold.
- ask: They called the flop and turn. The river completes a straight and they bet two thirds of the pot. You have two pair on a board where four cards connect. What do you do against a quiet player?
  choices: [Usually fold, Raise, Always call]
  answer: Usually fold
  why: Two pair sounds strong, but on this board any one card makes a straight, and they've just started betting.
- ask: Why does it matter whether they usually call with weak hands?
  choices: ["Then a raise means something different and stronger", "Then you know they never have a good hand when they raise", "It doesn't, because a raise always means the same thing"]
  answer: "Then a raise means something different and stronger"
  why: People have habits. A change in the strong direction is the clearest signal you'll get.
- ask: You have an overpair and there's a raise and a call in front of you on the flop. What's your hand worth now?
  choices: [Much less than usual, The same, "More, because the pot is bigger"]
  answer: Much less than usual
  why: Two players like this flop. One pair is rarely best against both.
- ask: How many normal bets is top pair with a top kicker usually worth?
  choices: ["Three, but not a raise", Any amount, None]
  answer: "Three, but not a raise"
  why: "Bet it on all three streets when they only call. Slow down when they raise."
- ask: They bet the full pot on the river. You count 24 hands that beat you and 6 missed draws they'd bet. Call or fold?
  choices: [Fold, Call]
  answer: Fold
  why: You win 6 times in 30, or one in five. A full-pot bet needs one in three.
- ask: No draw was possible on any street, and a sensible player bets big three times. What does that tell you?
  choices: ["There are few hands they could be bluffing with", "They must be bluffing, because nobody gets three good cards", "Nothing at all"]
  answer: There are few hands they could be bluffing with
  why: Most natural bluffs are draws that missed. Without them, nearly everything in their range is a real hand.
```
