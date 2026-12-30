---
intro: Pot odds tell you what a call costs compared with what it can win. Compare that price with your chance of winning and you know what to do.
---
## The price of a call

Suppose the pot is $60 and someone bets $30. You must pay $30 to win the $90 already out there. After you call, the pot will be $120. Your share of that is 30 ÷ 120, or {{need 90 30}}.

So you need to win at least {{need 90 30}} of the time to break even. More often than that and calling makes money.

**Needed equity = the call ÷ the final pot, including your call.**

```hand
ask: The pot is $50 and they bet $50. How often do you need to win?
facts: {Pot before the bet: $50, Bet to you: $50}
choices: ["25%", "{{need 100 50}}", "50%"]
answer: "{{need 100 50}}"
why: You pay $50 for a final pot of $150. 50 ÷ 150 is one third.
```

## The prices worth knowing

You rarely need to divide at the table. Most bets are close to one of these:

| Their bet | You need to win |
| --- | --- |
| A quarter of the pot | {{need 125 25}} |
| A third | {{need 133 33}} |
| Half | {{need 150 50}} |
| Two thirds | {{need 167 67}} |
| The full pot | {{need 200 100}} |
| Twice the pot | {{need 300 200}} |

Notice how slowly it moves. Even a pot-sized bet only asks you to win one time in three.

## Putting it together

1. Count your outs.
2. Turn them into a percentage with the 2 and 4 rule.
3. Work out what the price needs.
4. Call if your chance is higher.

```hand
ask: They're all in on the turn. You think they have a pair of kings. Call or fold?
hole: Ah 5h
board: Kh 9h 2c 7d
facts: {Pot before the bet: $80, Bet to you: $20}
choices: [Call, Fold]
answer: Call
why: "Nine hearts and three aces give you 12 outs, about {{outs 12 46 1}}. You pay $20 for a final pot of $120, which needs {{need 100 20}}."
verify: price 80 20 KsQd
```

```hand
ask: Same cards, bigger bet.
hole: Ah 5h
board: Kh 9h 2c 7d
facts: {Pot before the bet: $80, Bet to you: $80}
choices: [Call, Fold]
answer: Fold
why: "Now you pay $80 for a final pot of $240, which needs {{need 160 80}}. Your chance is still about {{outs 12 46 1}}."
verify: price 80 80 KsQd
```

The cards didn't change. The price did. That's the main idea of this chapter: **a hand isn't good or bad on its own, only at a price.**

## It works without a draw too

With a medium pair on the river, you either win or you don't. The question is how often they're bluffing. If they bet half the pot, you need to be right one time in four. You can be wrong most of the time and still make money by calling.

```hand
ask: On the river they bet $25 into $50. You can only beat a bluff, and you think they bluff here about 1 time in 10. Call or fold?
facts: {Pot before the bet: $50, Bet to you: $25}
choices: [Call, Fold]
answer: Fold
why: "You need to win {{need 75 25}} of the time and expect about 10%."
```

```check
- ask: They bet half the pot. How often must you win to break even?
  choices: ["{{need 150 50}}", "33%", "50%"]
  answer: "{{need 150 50}}"
  why: "Half-pot is 50 into 100. You pay 50 for a final pot of 200."
- ask: The pot is $100 and they bet $25. What does a call need?
  choices: ["{{need 125 25}}", "25%", "20%"]
  answer: "{{need 125 25}}"
  why: $25 for a final pot of $150.
- ask: You have an inside straight draw on the turn, 4 outs. They bet half the pot and are all in. Call or fold?
  choices: [Fold, Call]
  answer: Fold
  why: Four outs is about {{outs 4 46 1}}. The price needs 25%.
- ask: Does the money you already put in the pot matter?
  choices: ["No, only what it costs now and what you can win", "Yes, you should protect it"]
  answer: "No, only what it costs now and what you can win"
  why: That money belongs to the pot. Each decision starts fresh.
- ask: You need 20% and you have about 35%. What should you do?
  choices: [Call, Fold]
  answer: Call
  why: Your chance is well above the price, so calling is profitable.
```
