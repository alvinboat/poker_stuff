---
intro: Yesterday you learned how often you'll win. This lesson covers what it costs to find out, and how to compare the two.
---
## Would you take this bet?

A friend offers you a game. You roll a die. If it's a six, they pay you $10. If it isn't, you pay them $1.

You'll lose five times out of six. You should still play all night, because the one win is worth more than the five losses.

Now they change the offer: a six pays you $3. Same die, same chance, and now you should keep your money in your pocket, because the **price** is wrong.

Calling a bet works the same way. "How likely am I to win?" is half a question. The other half is what it costs to find out.

## The price of a call

Suppose the pot is $60 and someone bets $30. You must pay $30, and there's $90 out there to win. After you call, the pot will be $120. You're paying 30 of those 120, or {{need 90 30}}.

So you need to win at least {{need 90 30}} of the time to break even. More often than that, and the call makes money.

**What you need = your call ÷ the final pot, including your call.**

The part people get wrong is the last bit. Include your own call in the pot.

```hand
ask: The pot is $50 and they bet $50. How often do you need to win?
facts: {Pot before the bet: $50, Bet to you: $50}
choices: ["25%", "{{need 100 50}}", "50%"]
answer: "{{need 100 50}}"
why: You pay $50 for a final pot of $150. 50 ÷ 150 is one third.
```

```hand
ask: The pot is $90 and they bet $30. How often do you need to win?
facts: {Pot before the bet: $90, Bet to you: $30}
choices: ["{{need 120 30}}", "25%", "33%"]
answer: "{{need 120 30}}"
why: The final pot is $90 + $30 + $30 = $150. 30 ÷ 150 is one fifth.
```

## The prices worth knowing

You rarely have to divide at the table. Most bets are close to one of these three:

| Their bet | You need to win | In words |
| --- | --- | --- |
| A third of the pot | {{need 133 33}} | 1 in 5 |
| Half | {{need 150 50}} | 1 in 4 |
| The full pot | {{need 200 100}} | 1 in 3 |

Learn these three. Everything else falls between, or close to them.

Notice how slowly it moves. Even a pot-sized bet only asks you to win one time in three.

```more
title: a few more prices
text: |
  | Their bet | You need to win | In words |
  | --- | --- | --- |
  | A quarter of the pot | {{need 125 25}} | 1 in 6 |
  | Two thirds | {{need 167 67}} | 2 in 7 |
  | Twice the pot | {{need 300 200}} | 2 in 5 |
```

## Putting it together

1. Count your outs.
2. Turn them into a chance: times 2 for the next card, or times 4 if you'll surely see both.
3. Work out what the price needs.
4. Call if your chance is higher.

```hand
ask: They're all in on the turn, and you're sure they have a pair of kings. Call or fold?
hole: Ah 5h
board: Kh 9h 2c 7d
facts: {Pot before the bet: $80, Bet to you: $20}
choices: [Call, Fold]
answer: Call
why: "Nine hearts and three aces give you 12 outs, about {{outs 12 46 1}}. You pay $20 for a final pot of $120, which needs {{need 100 20}}."
verify: price 80 20 KsQd
```

```hand
ask: Now they bet the whole pot.
hole: Ah 5h
board: Kh 9h 2c 7d
facts: {Pot before the bet: $80, Bet to you: $80}
choices: [Call, Fold]
answer: Fold
why: "Now you pay $80 for a final pot of $240, which needs {{need 160 80}}. Your chance is still about {{outs 12 46 1}}."
verify: price 80 80 KsQd
```

You called with this hand once and folded it once, and you were right both times. If you remember one sentence from this week, make it this one: **a draw is only good or bad at a price.**

## Common draws at common prices

Put the last two days side by side. For one card to come:

| Draw | Your chance | Biggest bet you can call |
| --- | --- | --- |
| Inside straight (4 outs) | {{outs 4 47 1}} | About a tenth of the pot |
| Open-ended straight (8) | {{outs 8 47 1}} | About a quarter |
| Flush (9) | {{outs 9 47 1}} | About a third |
| Flush and inside straight (12) | {{outs 12 47 1}} | About half |
| Flush and open-ended straight (15) | {{outs 15 47 1}} | The full pot, nearly |

By price alone, most draws can't call a normal bet. Hardly anyone believes this the first time, and plenty of people pay for years rather than believe it. Tomorrow you'll add one more piece, the money you can win **later**, which makes some of these calls right after all. But start from here.

```hand
ask: The turn. You have only a flush draw and they bet the full pot. Both of you have just a little money left after this. Call or fold?
hole: 8s 7s
board: As Ks 4d 2h
facts: {Pot before the bet: $60, Bet to you: $60}
choices: [Call, Fold]
answer: Fold
why: "Nine outs is about {{outs 9 46 1}}, and the price needs {{need 120 60}}. It isn't close."
```

## The pot is not yours

"I've already put $50 in, I can't fold now." You'll hear this every night, and it's wrong every time.

The money you've bet belongs to the pot. It doesn't matter who put it there. The only questions are what it costs **now** and what you can win **now**.

It cuts the other way too. A big pot makes calls cheaper, whoever built it, so it's sometimes right to call at the end of a hand you should never have played.

```hand
ask: You've already put $70 into this pot and you regret it. On the river they bet $40 into $150. You think you win about 1 time in 4. Call or fold?
facts: {Pot before the bet: $150, Bet to you: $40}
choices: [Call, Fold]
answer: Call
why: "You pay $40 for a final pot of $230, which needs {{need 190 40}}. You have about 25%. Your earlier mistakes don't matter to this decision."
```

## It works without a draw too

On the river, no cards are left. You either win or you don't. So the question becomes: how often are they bluffing, or betting a worse hand?

If they bet half the pot, you need to be right one time in four. You can be wrong three times out of four and break even.

```hand
ask: On the river they bet $25 into $50. You can only beat a bluff, and you think they bluff here about 1 time in 10. Call or fold?
facts: {Pot before the bet: $50, Bet to you: $25}
choices: [Call, Fold]
answer: Fold
why: "You need to win {{need 75 25}} of the time and expect about 10%."
```

Many players call here "to keep them honest". You aren't the police. If the price is wrong, fold, and let them have it.

## Offering bad prices to others

Everything today works in reverse. When you bet, you set the price for them.

If you think they have a flush draw, a bet of a third of the pot gives them a fair price. A bet of two thirds charges {{need 167 67}} for something that happens {{outs 9 46 1}} of the time. If they call, you profit, even though they'll sometimes hit.

So with a good hand on a board full of draws, hope they call. You set the price, and it's a bad one.

> **At a real table.** You have plenty of time. Nobody will complain if you take ten seconds to add up the pot. Look at the chips, say the numbers in your head, then act.

```worked
title: The same draw at three prices
you: CO
hole: Ac 9c
board: Kc 8c 3d 5h 2s
shows: {BB: Kd Qh}
level: 3
steps:
  - play: f f f f f
    say: "Everyone folds to you in the cutoff with A♣ 9♣."
  - you: r8
    ask: First in, with a suited ace.
    choices: [Fold, Raise to $8]
    answer: Raise to $8
    why: Any suited ace is a raise from here.
  - play: f f c
    say: "The big blind calls. The flop is K♣ 8♣ 3♦. The pot is $17. You have a flush draw to the best possible flush."
  - play: r6
    say: "They surprise you by betting $6. The pot is $23."
  - you: c
    ask: What does this call need, and what do you have?
    choices: ["Needs {{need 23 6}}, you have about {{outs 9 47 1}} for the next card", "Needs 33%, you have 9%", "Needs 50%, you have 36%"]
    answer: "Needs {{need 23 6}}, you have about {{outs 9 47 1}} for the next card"
    why: "$6 for a final pot of $29. It's a bit short on the next card alone, but an ace may help too, and there's more money to win later. That makes up for it, as you'll see tomorrow. A raise would also be fine."
  - play: r20
    say: "The turn is the 5♥. The pot was $29. They bet $20, so there's $49 to win."
  - you: c
    ask: What about this price?
    choices: ["Needs {{need 49 20}}, a little more than you have", "Needs 10%, so it's easy", "Needs 60%"]
    answer: "Needs {{need 49 20}}, a little more than you have"
    why: "Nine clubs and three aces make up to 12 outs, about {{outs 12 46 1}}. That's just short on its own. But you both have more than $150 behind, and if a club comes you may win a big bet. So it's a reasonable call."
  - play: r69
    say: "The river is the 2♠. You missed. The pot was $69 and they bet all of it, so there's $138 to win."
  - you: f
    ask: What does this one need?
    choices: ["{{need 138 69}}, and you almost never win", "Nothing, you've come this far", "{{need 138 69}}, and you have a flush draw"]
    answer: "{{need 138 69}}, and you almost never win"
    why: "There are no cards left to come. Ace high beats only a bluff. The $34 you've put in is gone. Fold, and be glad you're not paying $69 more."
```

```remember
- "What you need = your call ÷ the final pot, **including your call**."
- "A third of the pot needs 20%. Half needs 25%. The full pot needs 33%."
- "By price alone, a flush draw can call about a third of the pot, for one card."
- "Money already in the pot isn't yours. Each decision starts fresh."
- "With a strong hand, bet enough that calling is a mistake for draws."
```

```check
- ask: They bet half the pot. How often must you win to break even?
  choices: ["{{need 150 50}}", "33%", "50%"]
  answer: "{{need 150 50}}"
  why: Half-pot is 50 into 100. You pay 50 for a final pot of 200.
- ask: The pot is $100 and they bet $25. What does a call need?
  choices: ["{{need 125 25}}", "25%", "20%"]
  answer: "{{need 125 25}}"
  why: $25 for a final pot of $150.
- ask: You have an inside straight draw on the turn, 4 outs. They bet half the pot and are all in. Call or fold?
  choices: [Fold, Call]
  answer: Fold
  why: Four outs is about {{outs 4 46 1}}. The price needs 25%.
- ask: Does the money you already put in the pot matter?
  choices: ["No, only what it costs now and what you can win", "Yes, you should protect what you've already invested", "Yes, once it's more than half of your stack"]
  answer: "No, only what it costs now and what you can win"
  why: That money belongs to the pot. Each decision starts fresh.
- ask: A call needs 20% and you have about 35%. What should you do?
  choices: [Call, Fold]
  answer: Call
  why: Your chance is well above the price, so calling is profitable.
- ask: The pot is $40 and they bet $20 all in on the turn. You have a flush draw and nothing else. Call or fold?
  choices: [Fold, Call]
  answer: Fold
  why: "You need {{need 60 20}} and have about {{outs 9 46 1}}."
- ask: The pot is $60 and they bet $15 all in on the turn. You have a flush draw and nothing else. Call or fold?
  choices: [Fold, Call]
  answer: Call
  why: "You need {{need 75 15}} and have about {{outs 9 46 1}}."
- ask: They bet the full pot on the river. You think they're bluffing about half the time. Call or fold with a hand that beats only a bluff?
  choices: [Fold, Call]
  answer: Call
  why: You need to win a third of the time and expect to win half.
- ask: What's the most common mistake when working out the price?
  choices: ["Forgetting to include your own call in the pot", "Counting the blinds as part of the pot", "Rounding the numbers to make them easier"]
  answer: Forgetting to include your own call in the pot
  why: The pot you win includes your call. Leaving it out makes the price look worse than it is.
- ask: You think they have a flush draw on the turn. Which bet makes their call a mistake?
  choices: [Two thirds of the pot, A tenth of the pot, A fifth of the pot]
  answer: Two thirds of the pot
  why: They hit about one time in five. Only the larger bet charges more than that's worth.
- ask: You'll win 1 time in 5. Which bet is the biggest you can break even against?
  choices: [A third of the pot, Half the pot, The full pot]
  answer: A third of the pot
  why: A bet of a third needs you to win 20% of the time.
- ask: The pot is $200 and they bet $20 on the river. You have a weak pair. How often do you have to be right?
  choices: ["{{need 220 20}}", "20%", "50%"]
  answer: "{{need 220 20}}"
  why: "$20 for a final pot of $240. At that price you call with almost anything that could win."
- ask: You're on the flop with an open-ended straight draw and they go all in for the size of the pot. What's your chance of hitting by the river?
  choices: ["About {{outs 8 47 2}}, just short of the price", "About 17%, far too low", "About 60%, an easy call"]
  answer: "About {{outs 8 47 2}}, just short of the price"
  why: You'll see both cards, so times 4 applies. The price needs 33%, so it's close.
- ask: '"I had to call, I had so much in already." What''s wrong with that?'
  choices: ["Money in the pot isn't yours any more", "Nothing. A big investment has to be protected", "They should have raised"]
  answer: Money in the pot isn't yours any more
  why: A big pot can make a call right, but because of the price. Who put the money in doesn't matter.
```
