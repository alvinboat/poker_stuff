---
intro: The rules for how much you can bet are few, but they decide thousands of dollars every night. Today you learn to follow the money exactly.
---
## Keeping count of the pot

Every good decision in this course starts with one number: how much is in the pot. Casinos don't display it. The dealer won't tell you in a no-limit game either. You have to know.

It isn't hard if you count as you go. The trick is to count by **round**, not by chip:

1. When a round ends, multiply the bet by the number of players who paid it.
2. Add anyone who put money in and then folded.
3. Add it to the total from before.

Say one player raises to $8 and two others call, and both blinds fold. That's 3 × $8 = $24, plus $3 in folded blinds: $27.

```hand
ask: A player raises to $10. Three others call. The small blind folds and the big blind is one of the callers. How much is in the pot?
choices: ["$41", "$40", "$43"]
answer: "$41"
why: Four players paid $10 each, and the big blind's $2 is part of their $10. Add the $1 the small blind left behind.
```

```hand
ask: The pot was $27 on the flop. One player bets $15 and one calls. The third folds. How much is in the pot now?
choices: ["$57", "$42", "$72"]
answer: "$57"
why: $27 plus two times $15.
```

You don't need to be exact to the dollar. "About fifty-five" is good enough for every decision you'll make. But you do need to be close.

## Bets still in front of people

Chips are pushed into the middle only when a round is over. Until then, each player's bet sits in front of them. When someone says "the pot", they usually mean everything: the middle plus all the bets on the table.

What you must add to call is the **difference** between the bet and what you already have in front of you this round.

```hand
ask: You're in the big blind with $2 in. Someone raises to $12. How much more do you add to call?
choices: ["$10", "$12", "$14"]
answer: "$10"
why: The bet is $12 and you already have $2 in, so you add the difference.
```

## The smallest raise

A bet can be any size from the big blind up to all your chips. A raise has a minimum: it must be **at least as big as the last bet or raise**.

Be careful with the words. A raise has two numbers, the amount added and the new total. If the bet is $10 and you raise by $15, you've raised **to** $25. At the table, always say the total: "Raise to twenty-five."

- Someone bets $10. The smallest raise is to $20, because you must add at least $10.
- Someone bets $10, and another player raises to $30. That raise added $20. So the next raise must be to at least $50.

```hand
ask: Before the flop, the big blind is $2 and someone raises to $9. What's the smallest re-raise?
choices: ["To $16", "To $18", "To $11"]
answer: To $16
why: They raised by $7, from $2 to $9. You must raise by at least $7 more, to $16.
```

```hand
ask: "On the flop, Ana bets $20 and Ben raises to $60. What's the smallest total Cal can raise to?"
choices: ["To $100", "To $80", "To $120"]
answer: To $100
why: Ben added $40. Cal must add at least another $40, so $100.
```

> **Why it matters.** You'll rarely make the smallest raise yourself. It gives everyone a great price. But you need to know it to spot when someone else has, and so you're never told to take your chips back.

## All in for less

Sometimes you want to call but don't have enough. That's fine. You put in what you have, and you're **all in**. You can't be pushed out of the hand after that, and you'll see every card to the end.

The reverse is also true. If you bet $200 and your opponent has only $60 left, they can only call $60. The other $140 comes back to you. You can never win more from a player than they have in front of them.

The smaller of two stacks is called the **effective stack**. If you have $400 and they have $90, you're really playing for $90.

```hand
ask: You bet $75 on the river. Your only opponent calls all in with their last $30. How much of your bet comes back to you?
choices: ["$45", "$75", "Nothing"]
answer: "$45"
why: They matched $30 of it. The rest was never called, so it's returned before the cards are shown.
```

## Side pots

What if one player is all in for less and two others keep betting? The pot is split in two:

- The **main pot** holds the part that everyone matched. The all-in player can win this.
- The **side pot** holds the rest. Only the players who paid into it can win it.

Here's an example. Ana has $40, Ben and Cal have $200 each. All the money goes in before the flop.

- Main pot: $40 from each of the three, or $120. Anyone can win it.
- Side pot: another $160 each from Ben and Cal, or $320. Only Ben or Cal can win it.

If Ana has the best hand, she wins $120. The $320 goes to whichever of Ben and Cal has the better hand, even though both lost to Ana.

```hand
ask: You're all in for $50. Two opponents call, then one bets $80 more on the turn and the other calls. What's the most you can win, including your own $50?
choices: ["$150", "$230", "$310"]
answer: "$150"
why: The main pot is $50 from each of three players. The later $160 goes into a side pot you can't win.
```

```hand
ask: Ana is all in for $30 and has the best hand. Ben and Cal each put in $90. Ben's hand is better than Cal's. How much does Ben get?
choices: ["$120", "Nothing", "$90"]
answer: "$120"
why: The main pot of $90 goes to Ana. The side pot is the extra $60 from each of Ben and Cal, or $120, and Ben beats Cal.
```

In a casino the dealer builds the side pots. You only need to know what you're playing for.

## Does a short all-in reopen the betting?

This one surprises people. Suppose you bet $20. The next player goes all in for $30, which is only $10 more. That isn't a full raise. If everyone else just calls, you can call the extra $10 or fold, but **you can't raise again**.

The idea is that you already had your turn to act on a $20 bet, and nobody has really raised you since. If the all-in had been $40 or more, that's a full raise, and you could raise again.

You'll meet this about once a session. When it happens, the dealer will know. The app follows the same rule, and won't show you a raise button when you can't use it.

## The rake

A casino makes money by taking a little from each pot, called the **rake**. At $1/$2 it's often 10% of the pot, up to about $5. Usually nothing is taken if the hand ends before the flop.

It sounds small, but it adds up to more than $100 an hour across a table. It means small pots aren't worth fighting over with weak hands. From level 3 up, the app takes a rake too, so you get used to it.

```hand
ask: The rake is 10%, up to $5. The pot is $80. How much does the casino take?
choices: ["$5", "$8", "$10"]
answer: "$5"
why: Ten percent would be $8, but the most they take from one pot is $5.
```

```worked
title: Following the money with a short stack
you: BTN
hole: Qh Qs
board: Jd 7c 4s 2h 9d
stacks: {CO: 45}
shows: {CO: As Kh, BB: Jc 10c}
level: 1
steps:
  - play: f f f f f r8
    say: "The cutoff, the player to your right, raises to $8. They started the hand with only $45. You're on the button with two queens. The pot is $11: their $8 and the blinds."
  - you: r25
    ask: "They raised to $8, which is a raise of $6 over the big blind. What's the smallest you could re-raise to?"
    choices: ["$14", "$16", "$25"]
    answer: "$14"
    why: "$8 plus another $6. But the smallest isn't the best. With queens you want more money in, so you make it $25."
  - play: f c r45
    say: "The small blind folds. The big blind calls your $25. The cutoff goes all in for $45, their whole stack. Count the pot: $25 from you, $25 from the big blind, $45 from the cutoff and $1 from the small blind. That's $96."
  - you: c
    ask: How much more do you need to call?
    choices: ["$20", "$45", "$25"]
    answer: "$20"
    why: "The bet is $45 and you have $25 in. They raised by $20, which is a full raise over your $17, so you could raise again too. Here you just call."
  - play: c
    say: "The big blind calls as well. Three players have put in $45 each, plus the $1: the main pot is $136. The flop is J♦ 7♣ 4♠. The cutoff has no chips left, so only you and the big blind can still bet."
  - play: k
    say: "The big blind checks. Your queens are higher than every card on the board, which is called an overpair."
  - you: r60
    ask: If you bet now and the big blind calls, where does that money go?
    choices: [Into a side pot between the two of you, Into the main pot, To the cutoff if they win]
    answer: Into a side pot between the two of you
    why: The cutoff can only win what they matched. You bet $60 because the big blind may call with a pair of jacks.
  - play: c k
    say: "They call. The side pot is $120. The turn is the 2♥ and they check."
  - you: r95
    ask: "The big blind has $95 left and the pots add up to $256. You still like your hand. What now?"
    choices: [Check, Bet $95]
    answer: Bet $95
    why: "A pair of jacks is still the most likely hand, and you beat it. With only $95 behind, betting all of it is simplest."
  - play: f
    say: "The big blind folds. Nobody else is left in the side pot, so that $120 is already yours. The main pot of $136 goes to a showdown against the cutoff. They show A♠ K♥, and the last card is the 9♦. They missed, so you win both pots, $256."
```

```remember
- "Count the pot as you go: the bet times the players who paid it, added to the total before."
- "To call, add the **difference** between the bet and what you already have in."
- "A raise must be at least as big as the last bet or raise. Say the total."
- "You can only win from each player what you put in yourself. The rest goes to a side pot."
- "The effective stack is the smaller one. That's what you're playing for."
```

```check
- ask: One player raises to $6 and three others call. Both blinds fold. How much is in the pot?
  choices: ["$27", "$24", "$30"]
  answer: "$27"
  why: Four times $6 is $24, plus the $3 in blinds.
- ask: The pot is $40. One player bets $25 and two call. What's the pot now?
  choices: ["$115", "$90", "$65"]
  answer: "$115"
  why: Three players put in $25, or $75, on top of $40.
- ask: Someone bets $15 and the next player raises to $45. What's the smallest re-raise?
  choices: ["To $75", "To $60", "To $90"]
  answer: To $75
  why: The raise added $30, so the next must add at least $30.
- ask: You have $60 left and someone bets $100. What can you do?
  choices: [Call for your last $60, Only fold, Call and owe $40]
  answer: Call for your last $60
  why: You can always call all in for less. You then compete for the part you matched.
- ask: You have $300 and your only opponent has $85. What's the most you can lose in this hand?
  choices: ["$85", "$300", "$385"]
  answer: "$85"
  why: They can only win from you what they can match. The effective stack is $85.
- ask: Three players are all in, for $20, $70 and $70. How big is the main pot?
  choices: ["$60", "$160", "$140"]
  answer: "$60"
  why: Everyone matched $20, so the main pot is three times $20. The other $100 is a side pot.
- ask: You're the small blind with $1 in. The bet is raised to $10. How much do you add to call?
  choices: ["$9", "$10", "$11"]
  answer: "$9"
  why: You already have $1 in front of you.
- ask: Someone bets $40 on the river. You want to raise by the smallest amount allowed. What do you say?
  choices: ["\"Raise to eighty\"", "\"Raise to fifty\"", "\"Raise to sixty\""]
  answer: "\"Raise to eighty\""
  why: The raise must be at least as big as the bet, so $40 more, for a total of $80.
- ask: A player goes all in and everyone else folds except you. You have more chips. After you call, is there more betting?
  choices: ["No", "Yes, on every street", "Only if you bet"]
  answer: "No"
  why: They have nothing left to bet with, so the rest of the board is dealt and the hands are shown.
- ask: You bet $20. A player goes all in for $26 and everyone else folds. Can you raise?
  choices: ["No, only call or fold", "Yes, to any amount", "Yes, but only to $40"]
  answer: "No, only call or fold"
  why: The all-in added just $6, which isn't a full raise, and there's nobody left to raise against anyway.
- ask: The rake is 10% with a $5 cap, and nothing if there's no flop. You raise before the flop and everyone folds. What's the rake?
  choices: ["Nothing", "$5", "10% of the blinds"]
  answer: "Nothing"
  why: Most rooms take nothing from a pot that ends before the flop.
- ask: Ana is all in for $25. Ben and Cal each put in $100. Ana has the worst hand. Who gets the main pot?
  choices: [The better hand of Ben and Cal, Ana gets her $25 back, It's split three ways]
  answer: The better hand of Ben and Cal
  why: The main pot goes to the best hand of everyone who paid into it. That could be any of the three.
- ask: The pot is $30 in the middle. One player has bet $20 and you're next. If someone asks how big the pot is, what's the useful answer?
  choices: ["$50", "$30", "$70"]
  answer: "$50"
  why: Count the bet too. That's what you'd win if you called and won, plus your own call.
- ask: You say "raise to thirty" when the bet is $20 and the last raise was $15. What's wrong?
  choices: [The raise is too small, The raise is too big, Nothing]
  answer: The raise is too small
  why: You need to add at least $15, so the smallest total is $35.
```
