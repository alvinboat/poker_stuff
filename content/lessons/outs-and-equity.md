---
intro: When you're behind, some of the cards still to come would put you ahead. This lesson shows how to count them and turn the count into a percentage without a calculator.
---
## Behind now, ahead later

So far you've compared finished hands. Most decisions come sooner than that, with a card or two still to come and the losing hand very much alive. You need to know how alive.

An **out** is a card that turns your hand into the likely winner. Say you hold two hearts and the flop has two more. Thirteen hearts exist and you can see four of them, so nine are left. You have nine outs to a flush.

A hand like this, with four of the five cards it needs, is called a **[[draw]]**.

```hand
ask: How many cards give you a straight?
hole: 9c 8d
board: 7h 6s Kd
choices: ["4", "6", "8"]
answer: "8"
why: Any ten or any five completes it. That's four tens and four fives.
verify: outs
```

```hand
ask: And here?
hole: Jc 10d
board: 8h 7s 2d
choices: ["4", "8", "6"]
answer: "4"
why: Only a nine helps, to make J 10 9 8 7. There are four nines. This is called an inside straight draw, or a gutshot.
verify: outs
```

## The draws worth knowing by heart

| You have | Outs | Hit on the next card |
| --- | --- | --- |
| A pair, hoping for three of a kind | 2 | {{outs 2 47 1}} |
| Inside straight draw | 4 | {{outs 4 47 1}} |
| Two cards higher than the board | 6 | {{outs 6 47 1}} |
| Open-ended straight draw | 8 | {{outs 8 47 1}} |
| Flush draw | 9 | {{outs 9 47 1}} |
| Flush draw and open-ended straight draw | 15 | {{outs 15 47 1}} |

Look at the first and last lines. A pair hoping to improve almost never does. A big combined draw gets there one time in three on the very next card. People use the same word, "drawing", for both.

Learn the outs. The next section gives you a shortcut for the percentages.

## The 2 and 4 shortcut

Multiply your outs:

- **times 2** for the next card
- **times 4** for both cards, from the flop

With nine outs that gives 18% and 36%. The exact figures are {{outs 9 47 1}} and {{outs 9 47 2}}. Nobody at the table will be closer.

With 12 outs or more, times 4 runs a little high. Take off a few points.

```hand
ask: You're on the turn with a flush draw. About how often will the river complete it?
hole: Ad 5d
board: Kd 9d 3c 7s
choices: [About 10%, "About {{outs 9 46 1}}", About 35%]
answer: "About {{outs 9 46 1}}"
why: Nine outs times 2 is 18%, close to the exact figure.
```

## Which one do I use?

This is where most people go wrong. On the flop, they multiply by 4 because two cards are coming. But that's only right if you're **sure to see both cards**.

Usually you're not. If you call a bet on the flop, there will be another bet on the turn. You're paying to see one card, not two.

- Someone is all in, so there can't be another bet: **times 4**.
- Any other time: **times 2**.

```hand
ask: You have an open-ended straight draw on the flop. Your opponent bets, and you both have plenty of chips left. Which shortcut applies to this call?
choices: [Times 2, Times 4]
answer: Times 2
why: You're buying the turn card. Expect to pay again for the river.
```

```hand
ask: Same draw on the flop, but your opponent is all in. Which shortcut now?
choices: [Times 2, Times 4]
answer: Times 4
why: No more betting is possible, so one call buys both cards.
```

## Don't count a card twice

With a flush draw and an open-ended straight draw, it's tempting to add 9 and 8 and say 17. But two of those cards do both jobs. The right number is 15.

A straight draw and a flush draw together are called a **[[combo draw]]**. It's the strongest draw there is. On a flop of K♣ 9♥ 6♥, 8♥ 7♥ beats a pair of kings {{equity 8h7h v AsKd on Kc9h6h}} of the time, with nothing made yet.

```hand
ask: How many cards give you a straight or a flush?
hole: Jh 10h
board: 9h 8c 2h
choices: ["12", "15", "17"]
answer: "15"
why: Nine hearts, plus four queens and four sevens, minus the queen and seven of hearts you already counted.
verify: outs
```

## Clean outs and dirty outs

Some cards complete your draw and still lose. Those are worth less, or nothing.

- **The board is paired.** Someone could already have a full house. Your flush may be drawing to second place.
- **Your flush is small.** With 5♠ 4♠, another spade could give someone a bigger one.
- **Your straight card also brings a flush.** If two hearts are on the board and you need a ten, the 10♥ may help someone more.
- **Your overcards.** With AK on a board of 9 7 2, an ace or king usually wins. But not against a player who already has two pair, or whose kicker matches.

A simple habit: count the clean ones fully, and the doubtful ones as half.

```hand
ask: You have an open-ended straight draw. The board has two hearts and you have none. How many of your eight outs should worry you?
hole: 9c 8d
board: 7h 6h Kd
choices: ["2", "4", "None"]
answer: "2"
why: The 10♥ and the 5♥ give you a straight, but also put three hearts on the board. Call it seven outs instead of eight.
```

## Draws that need two cards

You have A♠ 5♠ on K♠ 8♦ 3♣. Three spades, so you'd need another on the turn **and** another on the river. This is a **backdoor draw**, and it gets there only {{runner 10 9}} of the time. Count it as one extra out.

It's worth more than that sounds, because of the turn. About one card in five is a spade, and then you have a real flush draw and a reason to go on. So a backdoor draw never makes a bad call good. It helps you choose between two hands that are otherwise alike.

```hand
ask: You have this hand on the flop. How much is the flush worth to you right now?
hole: As 5s
board: Ks 8d 3c
choices: [About one extra out, Nine outs, Nothing at all]
answer: About one extra out
why: You need two more spades in a row. With four spades it would be nine outs, and with three it's close to one.
```

## Equity

**Equity** is your average share of the pot if no more betting happened. It counts every way you can win, not just your draw. Here are matchups worth remembering:

| Before the flop | Favorite wins |
| --- | --- |
| Big pair against smaller pair (AA v KK) | {{equity AsAh v KdKc}} |
| Pair against two lower cards (QQ v 98 suited) | {{equity QcQd v 9h8h}} |
| Pair against one higher card (88 v A7) | {{equity 8c8d v Ah7s}} |
| Pair against two higher cards (QQ v AK) | {{equity QdQc v AsKh}} |
| Same high card, better kicker (AK v AQ) | {{equity AsKd v AhQc}} |
| Two high against two low (AK v 87) | {{equity AsKd v 8h7c}} |

The pair against two overcards is called a **coin flip**. The dominated hand, AQ against AK, is in much worse shape than the "live" 87.

```hand
ask: Before the flop, which hand would you rather have against A♠ K♦?
choices: ["8♥ 7♥", "A♣ 5♦", "K♥ Q♣"]
answer: "8♥ 7♥"
why: "Every card in 87 is different from theirs, so all six can help. The other two share a card and are dominated."
```

Keep two things from this table. Big favorites before the flop still lose often, so don't be shocked when your aces do. And a draw is worth far more against one pair than against a set.

```more
title: how draws do against made hands
text: |
  On the flop, with both cards still to come:

  - A flush draw against top pair wins about {{equity 6h5h v AsKd on Kh9h2c}}.
  - The biggest draws can be favorites. 8♥ 7♥ on 9♥ 6♥ 2♣ beats a pair of aces {{equity 8h7h v AsAd on 9h6h2c}} of the time.
  - Against a set, a flush draw drops to {{equity 6h5h v 9s9d on Kh9h2c}}, because the set can become a full house.

  And how often each draw arrives by the river, if you see both cards:

  | You have | By the river |
  | --- | --- |
  | Inside straight draw | {{outs 4 47 2}} |
  | Two higher cards | {{outs 6 47 2}} |
  | Open-ended straight draw | {{outs 8 47 2}} |
  | Flush draw | {{outs 9 47 2}} |
  | Flush draw and open-ended straight draw | {{outs 15 47 2}} |
```

```worked
title: Counting as you go
you: BTN
hole: Qs Js
board: 10s 9d 4s 2h 8c
shows: {UTG+2: Ah 10h}
level: 3
steps:
  - play: f f r8 f f f
    say: "UTG+2 raises to $8 and it's folded to you on the button with Q♠ J♠."
  - you: c
    ask: A strong suited hand in the best seat.
    choices: [Fold, Call $8, Raise to $24]
    answer: Call $8
    why: It isn't good enough to re-raise an early seat, but it makes straights and flushes, and you'll act last.
  - play: f f
    say: "The blinds fold. The flop is 10♠ 9♦ 4♠. The pot is $19. Before anything else, count your outs."
  - play: r12
    say: "They bet $12. You have nothing yet, but look: any spade makes a flush (9 cards), and any king or eight makes a straight (8 cards). Two of those are spades you've already counted. That's 15 outs."
  - you: c
    ask: With 15 outs, about how often does the turn alone get you there?
    choices: ["About {{outs 15 47 1}}", "About 15%", "About 60%"]
    answer: "About {{outs 15 47 1}}"
    why: "Times 2 gives 30%. And by the river it's better than half. This is a hand to be happy about. Raising is also strong here. We'll call, to follow the numbers."
  - play: r28
    say: "The turn is the 2♥, which misses. The pot was $43 and they bet $28, so it's now $71."
  - you: c
    ask: Still 15 outs, one card to come. What's your chance now?
    choices: ["About {{outs 15 46 1}}", "About 54%", "About 20%"]
    answer: "About {{outs 15 46 1}}"
    why: "Now it's times 2 for sure, because only one card is left. You need to pay $28 to win $71. Tomorrow you'll see that this price needs you to win only {{need 71 28}} of the time, so calling is easy."
  - play: k
    say: "The river is the 8♣. You have Q J 10 9 8, a straight. The pot is $99 and they check."
  - you: r65
    ask: You got there.
    choices: [Check, Bet $65]
    answer: Bet $65
    why: You have a very strong hand and it isn't obvious. They bet twice, so they like theirs.
  - play: c
    say: "They call and show A♥ 10♥, a pair of tens. You win $229. You were behind on the flop and on the turn, and the calls were right both times."
```

```remember
- "Flush draw 9 outs, open-ended straight draw 8, inside straight draw 4, two overcards 6."
- "Outs times 2 for the next card. Times 4 only when you're sure to see both."
- "Count each card once. Discount the ones that might help someone else more."
- "Three cards to a flush on the flop is worth about one out. It needs two more."
- "Pair against two higher cards is close to even. A dominated hand is about one in four."
```

```check
- ask: You have a flush draw on the flop. How many outs?
  choices: ["9", "8", "13"]
  answer: "9"
  why: Thirteen of the suit, minus the four you can see.
- ask: You hold 6♣ 6♦ on a flop of A♠ K♥ 9♣. How many outs to three of a kind?
  choices: ["2", "4", "6"]
  answer: "2"
  why: Only two sixes are left.
- ask: You have eight outs with one card to come. About how likely are you to hit?
  choices: ["About {{outs 8 46 1}}", "About 32%", "About 8%"]
  answer: "About {{outs 8 46 1}}"
  why: Eight times 2 is 16%, close to the exact figure.
- ask: When should you use the times-4 shortcut?
  choices: ["When you'll surely see both the turn and river", "On every flop, whatever your opponent has behind", "On the turn, when only the river is left to come"]
  answer: When you'll surely see both the turn and river
  why: If there can be another bet on the turn, one call buys only one card.
- ask: AA against 7♠ 6♠ before the flop. About how often do aces win?
  choices: ["{{equity AhAd v 7s6s}}", "95%", "60%"]
  answer: "{{equity AhAd v 7s6s}}"
  why: Aces are a big favorite but lose more than one time in five to a hand like this.
- ask: You hold K♦ Q♦ on J♦ 10♣ 4♦. How many outs to a straight or a flush?
  choices: ["15", "17", "9"]
  answer: "15"
  why: Nine diamonds, four aces and four nines, minus the ace and nine of diamonds counted twice.
- ask: You hold 5♠ 4♠ on K♠ 9♠ 9♦. Why isn't your flush draw worth nine full outs?
  choices: ["The board is paired, and your flush would be small", "Two of the spades are already on the board, so you have seven", "Spades rank below the other suits when two flushes meet"]
  answer: "The board is paired, and your flush would be small"
  why: Someone may have or make a full house, or hold two bigger spades.
- ask: Which has the best chance of winning by the river?
  choices: ["A flush draw with an open-ended straight draw", "A pair of fives that needs a third five", "An inside straight draw with one overcard"]
  answer: "A flush draw with an open-ended straight draw"
  why: Fifteen outs with two cards to come is better than even.
- ask: "QQ against AK, all in before the flop. What do players call this?"
  choices: [A coin flip, A cooler, Domination]
  answer: A coin flip
  why: The pair wins a bit more than half the time.
- ask: You have A♦ 9♦ and they have A♣ K♠. Why are you in trouble?
  choices: ["You share an ace and their kicker is better", "You have no pair", "Their hand has two suits and yours only has one"]
  answer: "You share an ace and their kicker is better"
  why: You're dominated. Mostly you need a nine or a flush.
- ask: You have six outs on the flop and your opponent is all in. About how often will you hit by the river?
  choices: ["About {{outs 6 47 2}}", "About 12%", "About 40%"]
  answer: "About {{outs 6 47 2}}"
  why: You'll see both cards, so use times 4.
- ask: What does it mean to have 30% equity in a $100 pot?
  choices: ["On average, your share is worth $30", "You'll win $30 if the hand goes to a showdown", "You need to put in $30 to stay in the hand"]
  answer: "On average, your share is worth $30"
  why: You'll win the whole pot sometimes and nothing the rest of the time. The average is what counts.
- ask: You hold 10♥ 9♥ on 8♣ 6♦ 2♠. How many outs to a straight?
  choices: ["4", "8", "0"]
  answer: "4"
  why: "Only a seven works, making 10 9 8 7 6."
- ask: A draw completes about one time in five. You miss four times in a row. What does that say about the fifth?
  choices: ["Nothing, it's still one in five", "You're due, so it's more likely", "You're unlucky, so it's less likely"]
  answer: "Nothing, it's still one in five"
  why: The cards don't remember. Each deal starts fresh.
- ask: Two hands are equally weak on this flop, 9♦ 6♠ 2♣. One of them has three cards to a flush. What does that change?
  choices: ["It's the slightly better one to go on with", "It has nine more outs, like any flush draw", "Nothing, because a flush still needs two more cards"]
  answer: "It's the slightly better one to go on with"
  why: A backdoor flush draw is worth about one out. Its main use is that one turn card in five gives you a real draw.
```
