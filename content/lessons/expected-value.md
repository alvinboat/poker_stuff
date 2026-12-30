---
intro: Expected value is what a decision earns on average if you could repeat it forever. It's how you judge a play, whatever happened this time.
---
## One number for a decision

**Expected value**, or **EV**, adds up each result times how often it happens.

Say you call $20 to win a pot of $80, and you win 30% of the time:

- 30% of the time you win $80: +$24
- 70% of the time you lose $20: −$14
- Total: **+$10**

You'll lose that hand seven times in ten. It's still a good call, worth $10 every time you make it.

```hand
ask: You call $50 to win $100. You win 40% of the time. What's the call worth on average?
choices: ["+$10", "−$10", "+$40"]
answer: "+$10"
why: 40% of $100 is $40. 60% of $50 is $30. The difference is +$10.
```

## Good decisions, bad results

Results in one hand say very little about how well you played. If you get all your money in with aces against kings, you'll lose {{equity KdKc v AsAh}} of the time. That loss doesn't make it a mistake.

This is why Fifth Street grades your decisions and not your winnings. A bad call that wins is still marked as a mistake.

## Implied odds

Pot odds count only the money in the pot now. If you hit your draw, you can often win more on later streets. That extra money is your **implied odds**.

```hand
ask: On the turn you have a flush draw, about {{outs 9 46 1}} to hit. The pot is $60, they bet $30, and you both have $200 left. Is calling reasonable?
hole: 8s 7s
board: Ks 9s 2d 4h
facts: {Pot before the bet: $60, Bet to you: $30}
choices: ["Yes, if they'll pay you when you hit", "No, never"]
answer: "Yes, if they'll pay you when you hit"
why: "The price needs {{need 90 30}}, and you have about {{outs 9 46 1}}. You're short by a little. Winning about $35 more on the river when you hit makes up the difference."
```

Implied odds are best when:

- your draw is hidden, like a set or an inside straight
- they have a hand they won't want to fold
- there's plenty of money left behind

They're worst when your draw is obvious. If a fourth heart lands, everyone slows down.

## Calling with small pairs

A pair flops three of a kind, called a **[[set]]**, about {{hit 2 50 3}} of the time, or 1 in {{oneIn 2 50 3}}. The call loses most of the time, so you need to win a lot when it works. A common guideline is that you and your opponent should both have at least 15 to 20 times the call.

```hand
ask: Someone raises to $30 and has only $90 more behind. You have a pair of fours and expect to need a set to win. Call?
hole: 4c 4d
choices: ["No", "Yes"]
answer: "No"
why: You hit about 1 time in {{oneIn 2 50 3}}, but can win only about 4 times your call. The price isn't there.
```

## Reverse implied odds

Sometimes hitting your hand costs you money. If you call with A♣ 6♦ and flop an ace, you'll lose a small pot to a player with nothing and a big pot to a player with AK. Hands that make second-best pairs win little and lose a lot. That's another reason to fold them before the flop.

```check
- ask: A call wins $60 a quarter of the time and loses $10 the rest. What's it worth?
  choices: ["+$7.50", "−$7.50", "+$15"]
  answer: "+$7.50"
  why: A quarter of $60 is $15. Three quarters of $10 is $7.50. The difference is +$7.50.
- ask: You made a call with positive EV and lost. Was it a mistake?
  choices: ["No", "Yes"]
  answer: "No"
  why: The decision was profitable on average. One result doesn't change that.
- ask: Which draw has the best implied odds?
  choices: [An inside straight with one card in your hand making it hard to see, A flush draw when everyone can see three of the suit on the board, A draw against someone who's nearly out of chips]
  answer: An inside straight with one card in your hand making it hard to see
  why: They won't see it coming, so they'll pay you when it hits.
- ask: About how often does a pocket pair flop a set?
  choices: ["{{hit 2 50 3}}", "25%", "4%"]
  answer: "{{hit 2 50 3}}"
  why: About 1 time in {{oneIn 2 50 3}}.
- ask: What are reverse implied odds?
  choices: [Losing extra when you hit a second-best hand, Winning extra when you hit, The odds of your opponent folding]
  answer: Losing extra when you hit a second-best hand
  why: A weak ace or a low flush can hit and still cost you a big pot.
```
