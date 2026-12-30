---
intro: Equity is your share of the pot if all the cards were turned over now. Counting outs is how you estimate it at the table.
---
## What an out is

An **out** is a card that turns your hand into the likely winner. Say you hold two hearts and the flop has two more. Thirteen hearts exist and you can see four, so nine are left. You have nine outs to a flush.

```hand
ask: How many outs do you have to a straight?
hole: 9c 8d
board: 7h 6s Kd
choices: ["4", "6", "8"]
answer: "8"
why: Any ten or any five completes it. That's four tens and four fives.
verify: outs
```

Learn these by heart:

| Draw | Outs | Hit by the river, from the flop | Hit on the next card |
| --- | --- | --- | --- |
| Pair to three of a kind | 2 | {{outs 2 47 2}} | {{outs 2 47 1}} |
| Inside straight (one rank missing) | 4 | {{outs 4 47 2}} | {{outs 4 47 1}} |
| Two overcards | 6 | {{outs 6 47 2}} | {{outs 6 47 1}} |
| Open-ended straight | 8 | {{outs 8 47 2}} | {{outs 8 47 1}} |
| Flush | 9 | {{outs 9 47 2}} | {{outs 9 47 1}} |
| Flush and open-ended straight | 15 | {{outs 15 47 2}} | {{outs 15 47 1}} |

## The 2 and 4 shortcut

Multiply your outs by **4** on the flop to estimate your chance of hitting by the river. Multiply by **2** for just the next card. With nine outs, that gives 36% and 18%. The exact figures are {{outs 9 47 2}} and {{outs 9 46 1}}.

The times-4 rule assumes you'll see both cards. If they can bet again on the turn, you may have to pay twice, so use times 2 unless someone is all in.

```hand
ask: On the turn, about how often will the river complete your flush?
hole: Ad 5d
board: Kd 9d 3c 7s
choices: [About 10%, "About {{outs 9 46 1}}", About 35%]
answer: "About {{outs 9 46 1}}"
why: "Nine outs times 2 is 18%. The exact answer is {{outs 9 46 1}}."
```

## Not every out is clean

Some cards improve your hand and still lose. If the board is paired, your flush could run into a full house. If you're drawing to a low flush, someone could have a higher one. Count those outs as half, or not at all.

Also, don't count the same card twice. A flush draw (9) with an open-ended straight draw (8) is 15 outs, because two cards do both.

```hand
ask: How many outs give you a straight or a flush?
hole: Jh 10h
board: 9h 8c 2h
choices: ["12", "15", "17"]
answer: "15"
why: Nine hearts, plus four queens and four sevens, minus the queen and seven of hearts you already counted.
verify: outs
```

## Equity

**Equity** is your average share of the pot. It includes every way you can win, and it's a useful way to compare hands:

- A higher pair against a lower pair: AA beats KK {{equity AsAh v KdKc}} of the time.
- A pair against two higher cards: QQ beats AK {{equity QdQc v AsKh}} of the time. People call this a coin flip.
- Two high cards against two low ones: AK beats 87 {{equity AsKd v 8h7c}} of the time.
- A flush draw against top pair on the flop: about {{equity 6h5h v AsKd on Kh9h2c}}.

Two things follow. A big favorite before the flop still loses often. And on the flop, a strong draw isn't far behind one pair.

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
  why: Eight times 2 is 16%, close to the exact {{outs 8 46 1}}.
- ask: When should you use the times-4 rule?
  choices: [When you'll surely see both the turn and river, Always on the flop, On the turn]
  answer: When you'll surely see both the turn and river
  why: If there can be another bet on the turn, you may not get to see the river for free.
- ask: AA against 7♠ 6♠ before the flop. About how often do aces win?
  choices: ["{{equity AhAd v 7s6s}}", "95%", "60%"]
  answer: "{{equity AhAd v 7s6s}}"
  why: Aces are a big favorite but lose more than one time in five to a hand like this.
```
