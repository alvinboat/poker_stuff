---
intro: You made a good call and lost $200. Last week you made a terrible one and won. Today is about telling those two apart, even when the chips are saying the opposite.
---
## One number for a decision

**Expected value**, or **EV**, adds up every result, times how often it happens.

Say you call $20 to win a pot of $80, and you win 30% of the time:

- 30% of the time you win $80. That's worth 0.30 × $80 = +$24.
- 70% of the time you lose $20. That's 0.70 × $20 = −$14.
- Together: **+$10**.

You'll lose that hand seven times out of ten. It's still a good call, and it's worth $10 every time you make it. Make it a hundred times and you'll be about $1,000 ahead.

```hand
ask: You call $50 to win $100. You win 40% of the time. What's the call worth on average?
choices: ["+$10", "−$10", "+$40"]
answer: "+$10"
why: 40% of $100 is $40. 60% of $50 is $30. The difference is +$10.
```

Pot odds and EV are the same idea from two sides. If you win more often than the price needs, the EV is positive. Pot odds tell you **whether** a call is right. EV tells you **by how much**.

You won't calculate EV at the table. You'll use it afterwards, to look back and ask: was that a good decision?

## Good decisions, bad results

Poker's hardest lesson has no math in it.

If you get all your money in with aces against kings, you'll lose {{equity KdKc v AsAh}} of the time. When it happens, it feels like you did something wrong. You didn't. You'd do it again tomorrow, and the day after.

The other way round is more dangerous. You call a big bet with an inside straight draw, the card comes, and you win $300. It feels like a good call. It was a bad one, and if you learn the wrong lesson from it, you'll pay that $300 back many times.

One result says almost nothing about how well you played. So this app grades your decisions and ignores your winnings, and a bad call that wins is still marked as a mistake.

> *1976.* Doyle Brunson won the World Series of Poker holding a ten and a deuce. He was well behind when the money went in, and the last two cards gave him a full house. A year later he won it again, and the last hand was, once more, a ten and a deuce that became a full house. Players still call it "the Brunson". It's still a fold.

```hand
ask: You folded a flush draw to a pot-sized bet. The next card would have made your flush. Was the fold a mistake?
choices: ["No, the price was wrong", "Yes, you would have won", "Only if the pot was big"]
answer: "No, the price was wrong"
why: You'd have hit about one time in five and needed one in three. One card doesn't change that.
```

## When two plays are worth the same

Folding is always worth $0 from here on. You lose nothing more and win nothing. So a call worth +$10 beats folding by $10. And a call worth exactly $0? Then it makes no difference. You're **indifferent**.

A balanced opponent puts you there on purpose. They bet $50 into $50, with just enough bluffs that your middling hand wins one time in three. That's exactly the price, so calling and folding are both worth $0.

Two things follow, and they take a lot of worry out of the game:

- **Close decisions are cheap.** If you can't tell which play is better, the difference is probably small. Pick one and move on.
- **Mixing is normal.** When a computer says "call 40% of the time and fold 60%", it's because both earn the same. You can leave the percentages to the computer.

It stops being equal when someone bluffs too much or too little. Then one play is clearly better, and that's where you win money.

```hand
ask: They bet $40 into a $40 pot on the river. You think you win exactly one time in three. What's calling worth, compared with folding?
facts: {Pot before the bet: $40, Bet to you: $40}
choices: [The same, $40 more, $40 less]
answer: The same
why: One time in three you win $80, and two times in three you lose $40. That adds up to $0, which is also what folding is worth.
```

## Implied odds: the money still to come

Pot odds count only what's in the pot now. But if you hit your draw, you'll often win more on later streets. That extra money is your **implied odds**.

So when the price alone is a little short, ask one question: **if I hit, will they pay me enough extra?** For a flush draw, a simple guide is:

| They bet | When you hit, you need to win about |
| --- | --- |
| Half the pot | One more bet of that size |
| The full pot | Two more bets of that size |

If they have that much left and a hand they like, call. If not, fold.

```more
title: where those numbers come from
text: |
  Take a flush draw on the turn, about {{outs 9 46 1}} to hit. The pot is $60 and they bet $30.

  Out of five tries, you'll miss about four times and lose $30 each: $120. So the one time you hit, you need to win $120 to break even. There's $90 in the pot now, so you need about $30 more on the river. That's one more bet of the same size.

  With a pot-sized bet of $60, four misses cost $240 and the pot holds $120. You need $120 more, which is two bets.
```

```hand
ask: You're on the turn with a flush draw. The pot was $60 and they bet $30. You both have $200 left. Is calling reasonable?
hole: 8s 7s
board: Ks 9s 2d 4h
facts: {Pot before the bet: $60, Bet to you: $30, Left behind: $200 each}
choices: ["Yes, if you can win $30 or more on the river when you hit", "No, the pot odds alone aren't good enough and that settles it", "Yes, a flush draw on the turn is always worth a call"]
answer: "Yes, if you can win $30 or more on the river when you hit"
why: By price alone it's short. The money behind makes up the difference.
```

```hand
ask: The same hand, but they have only $10 left after this bet. Call or fold?
hole: 8s 7s
board: Ks 9s 2d 4h
facts: {Pot before the bet: $60, Bet to you: $30, They have left: $10}
choices: [Call, Fold]
answer: Fold
why: You'd need about $30 more when you hit, and they don't have it. No money behind means no implied odds.
```

## When implied odds are good

Three things decide it:

1. **How much money is left.** The smaller of your two stacks is the most you can win.
2. **Whether your draw is hidden.** If a third spade lands and you suddenly bet big, everyone sees the flush. A set or an inside straight is much harder to spot, so you get paid more.
3. **Whether they have something they won't let go.** A player with top pair pays you. A player who was bluffing doesn't.

```hand
ask: You hit your draw on the river. Which one is most likely to be paid off in full?
choices: ["A set, when they have an overpair", "A flush, with four of the suit on the board", "A straight, with 9 8 7 6 on the board"]
answer: "A set, when they have an overpair"
why: Nothing on the board looks dangerous, and they have a hand they love. The other two are obvious to everyone.
```

## Playing small pairs

This is where implied odds matter most before the flop. A pair flops a set about {{hit 2 50 3}} of the time, once in {{oneIn 2 50 3}}. The other times you usually fold.

So you lose your call about eight times for every time you hit. You also don't win a big pot every time you do. That's where the guideline comes from: you and your opponent should both have at least **15 times the call** behind.

```hand
ask: Someone raises to $30 and has only $90 more behind. You have a pair of fours. Call?
hole: 4c 4d
choices: ["No", "Yes"]
answer: "No"
why: You hit about 1 time in {{oneIn 2 50 3}}, but the most you can win is about 4 times your call. The price isn't there.
```

```hand
ask: Someone raises to $8 and you both have $250. You're on the button with a pair of fours. Call?
hole: 4c 4d
choices: ["Yes", "No"]
answer: "Yes"
why: There's 30 times the call behind. Even if you only win a big pot half the times you hit, it pays for all the misses.
```

## Reverse implied odds

Sometimes hitting your hand costs you money. Suppose you call with A♣ 6♦ and flop an ace. A player with nothing folds, and you win a small pot. A player with AK calls you down, and you lose a big one.

That's **reverse implied odds**: you win little when you're ahead and lose a lot when you're behind. Hands that cause it:

- weak aces and kings
- low flush draws, like 5♠ 4♠
- the bottom end of a straight

It's the real reason those hands are folds before the flop. They do win. They just win the small ones.

```hand
ask: Which draw should worry you most, even when it hits?
choices: ["4♦ 3♦ on K♦ 10♦ 7♠", "A♦ 3♦ on K♦ 10♦ 7♠", "J♣ 10♣ on 9♦ 8♠ 2♥"]
answer: "4♦ 3♦ on K♦ 10♦ 7♠"
why: If a diamond comes and someone puts in a lot of money, they may have a bigger flush. With the ace you'd have the best one.
```

## Why you don't always win your share

Equity counts how often you'd win if everyone stayed to the end. Often you don't get to the end.

Take K♦ 6♣ in the big blind, when the button raises to $8. Against all the hands they raise, you have {{vsrange Kd6c BTN}} equity. Calling $6 to win $11 needs only {{need 11 6}}. By those numbers it's an easy call, and yet the chart folds it.

The reason is what happens next. You act first, you miss most flops, and then they bet and you fold, sometimes with the better hand. So you never collect the full {{vsrange Kd6c BTN}}. The part you do collect is the equity you **[[realize]]**.

| You win more of your share when | You win less of it when |
| --- | --- |
| you act last | you act first |
| your hand is suited or connected, so it often has a reason to go on | it makes one weak pair, or nothing |
| little money is left, so you'll see every card | there's a lot left to bet |

Now compare 8♦ 7♦ from the same seat. Its equity is lower, {{vsrange 8d7d BTN}}, and it's a call. It flops draws and hidden hands that can stay in the pot.

```hand
ask: These hands have about the same equity against a button raise. Which one wins the biggest part of its share?
choices: ["9♠ 8♠, acting last", "Q♦ 6♣, acting first", "K♣ 5♦, acting first"]
answer: "9♠ 8♠, acting last"
why: It has position, and it makes draws that can keep going. The other two mostly miss, and then fold to a bet.
```

## Thinking in averages

A few habits follow from today:

- **Judge the decision before you see the result.** Say to yourself "I like this call" or "I don't", then look at the river.
- **Small edges add up.** A call worth $3 on average is worth making every time, though you'll never notice it on the night.
- **Avoid big negatives.** One bad $100 call costs as much as thirty good decisions earn.

> **Common mistake.** Changing a good play because it lost twice. If the reasoning was sound, keep doing it.

```worked
title: Playing a small pair for the set
you: BTN
hole: 5h 5s
board: Kd 5c 2s 9h Jd
shows: {UTG: Ac Kh}
level: 3
steps:
  - play: r8 f f f f f
    say: "Under the gun raises to $8 and it's folded to you on the button with two fives. You both have $200."
  - you: c
    ask: What makes this a call?
    choices: ["$8 to try for a set, with 24 times that behind", "A pair of fives is usually ahead of a hand that raised", "The pot odds alone pay for the times you hit a set"]
    answer: "$8 to try for a set, with 24 times that behind"
    why: "Under the gun has bigger cards or a bigger pair nearly always. You're playing for the one time in {{oneIn 2 50 3}} that a five comes."
  - play: f f
    say: "The blinds fold. The flop is K♦ 5♣ 2♠. That's the one. The pot is $19."
  - play: r12
    say: They bet $12. On this board they probably have a king, or a big pair.
  - you: r38
    ask: You have a set. What are you trying to do for the rest of the hand?
    choices: ["Get as much of their $180 into the pot as you can. Raise", "Win the pot right now, before they can draw out. Go all in", "Keep the pot small in case they have a bigger set. Call"]
    answer: "Get as much of their $180 into the pot as you can. Raise"
    why: "This is what all the folded small pairs were paying for. Raise to about three times the bet, $38. A player with a pair of kings won't fold to that."
  - play: c
    say: "They call. The turn is the 9♥. The pot is $95."
  - play: k
    say: They check. They're a little worried now, but they haven't gone anywhere.
  - you: r70
    ask: You both have $154 left. What's the plan?
    choices: ["Bet $70, and the rest on the river", "Check both streets, so they bluff at it"]
    answer: "Bet $70, and the rest on the river"
    why: "Two streets, $154. A bet of $70 now leaves $84 for the river, which will look small next to the pot."
  - play: c k
    say: "They call. The river is the J♦. The pot is $235 and they check."
  - you: r84
    ask: And?
    choices: [Check, Bet $84]
    answer: Bet $84
    why: All of it. That's the plan you made on the flop.
  - play: c
    say: "They call and show A♣ K♥, a pair of kings. You win $403. Now look back at the $8 call. Most of the time you'd have folded on the flop. This one hand pays for more than twenty of those."
```

```remember
- "EV is the average result. Positive means do it again, whatever happened this time."
- "Judge decisions, not results."
- "When two plays are worth the same, either is fine. That's why balanced play mixes them."
- "Implied odds: how much more can I win if I hit? Look at the smaller stack."
- "Small pairs need about 15 times the call behind."
- "Weak aces, low flushes and low straights win small pots and lose big ones."
- "You win less than your share out of position, and with hands that can't stand a bet."
```

```check
- ask: A call wins $60 a quarter of the time and loses $10 the rest. What's it worth?
  choices: ["+$7.50", "−$7.50", "+$15"]
  answer: "+$7.50"
  why: A quarter of $60 is $15. Three quarters of $10 is $7.50. The difference is +$7.50.
- ask: You made a call with positive EV and lost. Was it a mistake?
  choices: ["No", "Yes", "Only if it was a big pot"]
  answer: "No"
  why: The decision was profitable on average. One result doesn't change that.
- ask: A computer calls with a certain hand 40% of the time and folds it 60%. Why not always one or the other?
  choices: ["Calling and folding are worth the same with that hand", "The hand is too strong to fold but too weak to call every time", "It's trying to confuse you, and one of the two costs it money"]
  answer: Calling and folding are worth the same with that hand
  why: If one were worth more, it would do that every time.
- ask: What is folding worth, from this moment on?
  choices: ["$0", "Minus what you've already put in", "It depends on the pot"]
  answer: "$0"
  why: What you've put in is gone either way. So any call worth more than $0 beats folding.
- ask: Which draw has the best implied odds?
  choices: [An inside straight that's hard to see, A flush draw when everyone can see three of the suit on the board, A draw against someone who's nearly out of chips]
  answer: An inside straight that's hard to see
  why: They won't see it coming, so they'll pay you when it hits.
- ask: About how often does a pocket pair flop a set?
  choices: ["{{hit 2 50 3}}", "25%", "4%"]
  answer: "{{hit 2 50 3}}"
  why: About 1 time in {{oneIn 2 50 3}}.
- ask: What are reverse implied odds?
  choices: ["Losing extra when you hit a second-best hand", "Winning extra after you hit your draw", "The chance that your opponent folds to a bet"]
  answer: Losing extra when you hit a second-best hand
  why: A weak ace or a low flush can hit and still cost you a big pot.
- ask: You win $200 with a call you know was bad. What should you think?
  choices: [It was still a bad call, It must have been a good call, Results are what count]
  answer: It was still a bad call
  why: If you repeat it, you'll lose money. Being paid for a mistake is the worst way to learn.
- ask: You call $25 to win $75. You win 20% of the time. What's it worth?
  choices: ["−$5", "+$5", "+$15"]
  answer: "−$5"
  why: 20% of $75 is $15. 80% of $25 is $20. The difference is −$5.
- ask: A raise to $15. The raiser has $120 behind and you have $400. Is a pair of threes a good call?
  choices: ["No, there's only 8 times the call to win", "Yes, your own stack is more than 25 times the call", "Yes, any pair is a call"]
  answer: "No, there's only 8 times the call to win"
  why: The smaller stack decides what you can win. You want about 15 times.
- ask: Why is a set worth more than a flush in most games, though a flush beats it?
  choices: [Nobody sees it coming, It's easier to make, It can't be beaten]
  answer: Nobody sees it coming
  why: Three spades on the board slow everyone down. A set looks like nothing.
- ask: Your call needs 25% and you have 20%. When can it still be right?
  choices: ["When you can win enough more money after you hit", "When you've already put more than half your stack in", "When you feel lucky"]
  answer: When you can win enough more money after you hit
  why: That's what implied odds are.
- ask: Which hand causes reverse implied odds most often?
  choices: ["A♠ 4♦", "8♣ 8♦", "Q♠ Q♥"]
  answer: "A♠ 4♦"
  why: When an ace comes, better aces take your money and worse hands fold.
- ask: You make a decision worth +$4 on average fifty times in a week. About how much is that worth?
  choices: ["$200", "$4", "It depends on whether you win"]
  answer: "$200"
  why: Small edges, repeated, are where a winning player's money comes from.
- ask: When is the best time to judge a decision?
  choices: ["Before you see how it turned out", "Once you've seen whether it won the pot", "At the end of the night, when you count your chips"]
  answer: Before you see how it turned out
  why: Afterwards, the result colors everything.
- ask: You have a flush draw and your opponent is all in. How much are your implied odds worth?
  choices: [Nothing, A lot, It depends on your draw]
  answer: Nothing
  why: They have no more money to lose, so only the price counts.
- ask: A call before the flop needs 35%, and your hand has 42% equity. Why might it still be a fold?
  choices: ["You'll often have to fold before the end", "42% is less than half, so you lose money by calling", "The pot odds only count once the flop is out"]
  answer: You'll often have to fold before the end
  why: Equity counts the times you'd win with all the cards dealt. Acting first with a weak hand, you'll give up many of those to a bet.
```
