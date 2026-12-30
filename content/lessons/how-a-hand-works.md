---
intro: Poker is a betting game played with hidden cards. This chapter takes you through one hand, from the first chip to the last.
---
## What you're trying to do

You win a hand of No-Limit Texas Hold'em in one of two ways: everyone else folds, or you have the best five cards at the end. The first way is more common than beginners expect.

Each player gets two private cards, called **hole cards**. Five more cards are dealt face up in the middle, called the **board**, and everyone shares them. Your hand is the best five cards out of those seven. The next chapter covers what beats what. You can use both of your hole cards, one, or neither.

```hand
ask: "Two pair beats one pair. Who wins this hand?"
hands:
  You: Ah 7h
  Them: Kc Qd
board: As 7c 2d Kh 9s
choices: [You, Them, Split pot]
answer: You
why: You have two pair, aces and sevens. They have one pair of kings.
verify: winner
```

## The blinds

Someone has to put money in first, or everyone would wait for perfect cards. A round white **button** marks the dealer's seat and moves one place to the left after each hand. The two players to its left post forced bets called the **blinds**. In a $1/$2 game the **small blind** is $1 and the **big blind** is $2.

```diagram
kind: seats
```

## The four betting rounds

1. **Preflop.** Everyone has two cards. The player left of the big blind acts first.
2. **Flop.** Three board cards are dealt together.
3. **[[Turn]].** The fourth board card.
4. **River.** The fifth and last.

After the flop, the first player still in to the left of the button acts first on every round. The button acts last, which is a real advantage.

## Your choices

If nobody has bet, you can **[[check]]** (pass for free) or **bet**. If someone has bet, you can **[[fold]]** (give up), **[[call]]** (match it) or **raise** (make it bigger). A raise must be at least as big as the last bet or raise. In no-limit, the most you can bet is every chip in front of you, called going **all in**.

A round ends when everyone still in has put in the same amount, or is all in.

```hand
ask: "The flop betting: Ana bets $10, Ben raises to $30. What is the smallest re-raise Cal can make?"
choices: ["To $40", "To $50", "To $60"]
answer: To $50
why: Ben raised by $20 ($30 minus $10). Cal must raise by at least another $20, so to $50.
```

## When someone is all in

You can only win from each player what you put in yourself. If you have $40 and two others keep betting, they play for a **side pot** you can't win. You're still in for the **main pot**, and you can't be forced out of it.

If a bet is bigger than anyone else can match, the extra comes straight back.

```hand
ask: You go all in for $50. Two opponents call, then one bets $80 more on the turn and the other calls. How much can you win, including your own $50?
choices: ["$150", "$230", "$310"]
answer: $150
why: "The main pot is $50 from each of three players, or $150. The later $160 goes into a side pot between the other two."
```

## The showdown

If two or more players are left after the river betting, they turn over their cards and the best hand takes the pot. Equal hands split it. If everyone folds to one player, that player wins without showing anything.

```check
- ask: You're the big blind, so you already have $2 in. Other players just call the $2, and now it's your turn. What can you do?
  choices: [Check or raise, Call or fold, Only fold]
  answer: Check or raise
  why: Your blind already matches the bet, so checking is free. You can also raise if you like your hand.
- ask: Who acts first after the flop?
  choices: [The first player still in to the left of the button, The button, Whoever raised before the flop]
  answer: The first player still in to the left of the button
  why: The order after the flop starts to the left of the button, no matter who raised earlier.
- ask: The board shows a royal flush. Two players are left. Who wins?
  choices: [They split the pot, The one with the higher hole cards, The one closer to the button]
  answer: They split the pot
  why: Both play the five cards on the board, so the hands are equal.
- ask: Everyone folds to your bet on the turn. Do you have to show your cards?
  choices: ["No", "Yes", Only if asked]
  answer: "No"
  why: With no opponents left there is no showdown. You win the pot and can keep your cards private.
- ask: You have $60 left and someone bets $100. What can you do?
  choices: [Call for your last $60, You have to fold, Borrow $40]
  answer: Call for your last $60
  why: You can always call all in for less. You then compete for the part of the pot you matched.
- ask: How many of your hole cards must you use?
  choices: ["None: any of the seven cards will do", Exactly one, Both]
  answer: "None: any of the seven cards will do"
  why: You make the best five cards from all seven, in any combination.
```
