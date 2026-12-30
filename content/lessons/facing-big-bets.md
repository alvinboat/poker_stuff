---
intro: You have a good hand and someone puts in a big bet or a raise. Knowing when to let go is what separates players who win a little from players who lose a lot.
---
## The size of the problem

Think about where money is lost at poker. It isn't in the $8 calls before the flop. It's in the two or three hands a night when you have a good hand, someone has a better one, and you pay them all the way.

You can't avoid it completely. If you have a set and they have a bigger set, you'll lose your stack, and that's correct. But most of these hands aren't like that. They're one pair against two pair, or one pair against a flush, with plenty of warning.

Today you learn to hear the warning.

## What a big bet means at low stakes

At $1/$2, most players are **passive**. They call a lot and seldom raise. So when one of them does something aggressive, it means more:

| They do this | It usually means |
| --- | --- |
| Raise on the flop | Two pair, a set or a big draw |
| Raise on the turn | Two pair or better |
| Raise on the river | A very strong hand, nearly every time |
| Call, call, then suddenly bet big | The draw arrived, or they were hiding something strong |

These aren't guesses. They're the most reliable reads in the game. People at this level love to call with weak hands. They very rarely **raise** with them.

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

When the money going in is more than your hand deserves, alarm bells should ring.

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

Be honest. It's easy to talk yourself into "they could be bluffing". They could. The question is how often. For most low-stakes players making a big river bet, the answer is one time in ten, or less.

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
ask: The river. They checked the turn, and now bet $8 into $33. You have second pair.
hole: 10c 9c
board: Ks 10d 5h 7c 2d
facts: {Pot before the bet: $33, Bet to you: $8}
choices: [Fold, Call $8]
answer: Call $8
why: "The price needs only {{need 41 8}}. A small bet after a check is often a weak hand hoping to buy the pot. You don't need to win often."
verify: play 3 BTN f f f f f f r8 f c k r8 c k k r8
```

Same question, opposite answers. A **small** bet at a good price: call with anything decent. A **big** bet from a passive player: fold everything but strong hands.

## Bluff catchers

A hand that beats only a bluff is called a **bluff catcher**. Top pair is often one, by the time a third big bet arrives. So is second pair, and sometimes even aces.

What matters then isn't your cards. Second pair and top pair both beat a bluff and both lose to two pair. What matters is **the player**:

- Do they bluff? A loose, aggressive player does. A quiet one doesn't.
- Did a draw miss? If so, there are more hands they could be bluffing with.
- Does their story make sense? If they'd have played a strong hand differently, a bluff is more likely.

```hand
ask: Two different players make the same big river bet. You have top pair. Against which one is a call better?
choices: [One who bets and raises all the time, One who hasn't raised in two hours, It's the same]
answer: One who bets and raises all the time
why: The first has many weak hands in this spot. The second has almost none.
```

## Folding is not losing

It feels terrible to fold a good hand and never find out. Three thoughts that help:

1. **You'll be shown a bluff now and then.** It means your fold was wrong once. If you're folding to people who bluff one time in ten, it's right the other nine.
2. **The money in the pot was already gone.** You're not losing $60. You're saving $80.
3. **You don't have to be right every time.** You have to be right often enough for the price.

What you must not do is call "to see". Curiosity is the most expensive habit at the table. If you want to know what they had, watch the next ten hands instead.

## When not to fold

Don't take today too far. Folding too much is a leak as well. Keep calling when:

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
    say: "The big blind calls. They've played most hands tonight and haven't raised once. The flop is 9♦ 7♠ 3♥. The pot is $17 and they check."
  - you: r12
    ask: An overpair on a fairly dry board.
    choices: [Check, Bet $12]
    answer: Bet $12
    why: Nines, sevens and small pairs will call.
  - play: c k
    say: "They call. The turn is the 8♥. The pot is $41. They check."
  - you: r28
    ask: Some draws are possible now. Bet again?
    choices: [Check, Bet $28]
    answer: Bet $28
    why: You're still ahead of all their one-pair hands, and draws should pay.
  - play: r90
    say: "For the first time tonight, they raise. $90. The pot is $159, and it costs you $62 to call."
  - you: f
    ask: The price needs only {{need 159 62}}. Is it a call?
    choices: [Call $62, Fold, Go all in]
    answer: Fold
    why: "What would this player raise with? Not a nine. They'd call with a nine, as they have all night. That leaves two pair, a set, or 10 6 and J 10 for a straight. You're far behind most of those, and they'll bet again on the river. Kings are one pair."
  - play: ""
    say: "They smile and show 7♥ 7♣, a set. Most people never show, so you'd normally never know. You lost $48. Many players in your seat would have lost $200."
```

```remember
- "Passive players who raise the turn or river have it. Nearly every time."
- "One pair is worth about three normal bets. Not a raise, not a stack."
- "Big bet, quiet player: fold one pair. Small bet, good price: call."
- "With a bluff catcher, judge the player and not your cards."
- "Never call to satisfy your curiosity."
```

```check
- ask: A passive player raises your river bet. What does it usually mean?
  choices: [A very strong hand, A bluff, A draw]
  answer: A very strong hand
  why: There are no draws left on the river, and passive players rarely bluff-raise.
- ask: What is a bluff catcher?
  choices: [A hand that beats only a bluff, A hand with two pair, A player who calls a lot]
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
- ask: The biggest losses for most low-stakes players come from what?
  choices: [Paying off strong hands with one pair, The rake, The blinds]
  answer: Paying off strong hands with one pair
  why: Two or three such hands a night cost more than everything else together.
- ask: A flush draw missed on the river and an aggressive player bets big. How does the missed draw change your decision?
  choices: ["They could be bluffing with it, so calling is better", "They must have hit, so folding is better", "It doesn't matter"]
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
  choices: ["Then a raise means something different and stronger", "Then they never have good hands", "It doesn't"]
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
```
