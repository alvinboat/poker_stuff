---
intro: Two cards that only you can see, five that everyone can, and four chances to bet on them. Today you follow one hand from the first chip to the last, then play eight of your own.
---
## What you're trying to do

You're trying to win the **pot**, which is all the money bet during a hand. There are two ways to do it:

1. Everyone else gives up.
2. You have the best cards at the end.

The first way is more common than films suggest. Most hands end with one player left and nobody's cards shown, so being dealt good ones is only part of the game.

Nor do you have to win many hands. A good player throws away about four in five before they've cost much, and tries to win more money with the ones that are left.

## The cards

This app teaches No-Limit Texas Hold'em, the game you'll find in nearly every casino. Each player gets two private cards, called **hole cards**. Then up to five more cards are dealt face up in the middle of the table. That's called the **board**, and everyone shares it.

> *1963.* Robstown, Texas, is the official birthplace of hold'em. The state legislature said so in 2007, though nobody has found anything written down at the time to prove it. How it left Texas is better recorded. In 1963 a gambler named Corky McCorquodale introduced it at the California Club in Las Vegas, and it soon spread to the casinos nearby.

Your hand is the best five cards you can make out of those seven. You can use both of your hole cards, one of them, or neither.

```hand
ask: You hold an ace and a seven. They hold a king and a queen. Two pair beats one pair. Who wins?
hands:
  You: Ah 7h
  Them: Kc Qd
board: As 7c 2d Kh 9s
choices: [You, Them, Split pot]
answer: You
why: You use both of your cards to make two pair, aces and sevens. They can only make one pair, of kings. Tomorrow covers what beats what.
verify: winner
```

Because the board is shared, every card that lands helps or hurts everybody. The ace that gives you a pair may give someone else a straight. So you'll be asking "who did that help?" for the next thirty days.

```hand
ask: The board shows five cards that make a very strong hand by themselves. What does each player use?
board: 10h Jh Qh Kh Ah
choices: [The five board cards, Their two hole cards and three from the board, One hole card and four from the board]
answer: The five board cards
why: Nothing can beat this board, so every player's best five cards are the same five. Everyone still in would split the pot.
```

## The table and the dealer button

A full table has nine players. In a casino, an employee deals every hand, but the game still pretends that one of the players is the dealer. A round white disk marks that player. It's called the **button**, and it moves one seat to the left after every hand.

The button matters because it decides who pays first and who acts first.

```diagram
kind: seats
```

Ignore most of those names for now. Today you need three seats: the button, and the two to its left.

## The blinds

If nobody had to pay to play, everyone would wait for perfect cards. So two players must put money in before any cards are dealt. These forced bets are called the **blinds**.

- The player just left of the button posts the **small blind**.
- The next player posts the **big blind**.

Games are named after them. In a "one-two" game, written $1/$2, the small blind is $1 and the big blind is $2. Since the button moves each hand, everyone takes a turn at paying. In nine hands you pay $3, whether you play them or not.

```hand
ask: You're sitting two seats to the left of the button in a $1/$2 game. What do you pay before the cards are dealt?
choices: ["$2", "$1", "Nothing"]
answer: "$2"
why: One seat left of the button is the small blind, $1. Two seats left is the big blind, $2.
```

## The four rounds of betting

A hand has up to four rounds. Between them, new cards arrive.

1. **Preflop.** Everyone has two cards and there's no board yet. The player left of the big blind acts first.
2. **Flop.** Three board cards are dealt at once.
3. **[[Turn]].** The fourth board card.
4. **River.** The fifth and last board card.

Play always moves clockwise. On the flop, turn and river, start at the button's left and find the first player who hasn't folded: they act first. The button, if still in, acts last.

If at any point only one player is left, the hand ends there and they take the pot.

```hand
ask: How many cards are on the board during the third round of betting?
choices: ["3", "4", "5"]
answer: "4"
why: The rounds are preflop with none, the flop with three, the turn with four and the river with five.
```

## What you can do on your turn

What you can do depends on whether anyone has bet in this round.

**If nobody has bet:**

- **[[Check]].** Pass, for free. You stay in the hand.
- **Bet.** Put money in, which the others must match to stay.

**If someone has bet:**

- **[[Fold]].** Give up your cards. You lose what you've already put in, and nothing more.
- **[[Call]].** Match the bet.
- **Raise.** Make the bet bigger, so everyone else has to match the new amount.

The round ends when everyone still in has put in the same amount and has had a turn. Then the next card comes.

Before the flop, the big blind counts as a bet. So the first player can't check. They have to call $2, raise, or fold.

```hand
ask: You're on the river. The first player checks and it's your turn. Which of these can't you do?
choices: [Call, Check, Bet]
answer: Call
why: There's nothing to call, because nobody has bet. You can check too, which ends the betting, or make a bet of your own.
```

```hand
ask: You're the big blind, with $2 already in. Three players call the $2 and nobody raises. What can you do for free?
choices: [Check, Fold and get your $2 back, Nothing]
answer: Check
why: Your blind already matches the bet, so you can check and see the flop at no extra cost. You could also raise. You never get a blind back by folding.
```

> **Common mistake.** Folding when you could check. If there's nothing to call, staying in costs nothing. New players sometimes throw their cards away because they don't like them. Check instead. You may improve, or everyone may check to the end.

## "No-limit"

No-limit means you can bet as much as you like, up to all the chips in front of you. Betting everything is called going **all in**. You can't be made to pay more than you have on the table, and you can't lose more than that in one hand.

Most bets are much smaller. A normal bet is somewhere between a third of the pot and the whole pot, for reasons you'll learn in week three.

## The showdown

If two or more players are left after the river betting, they turn over their cards. That's the **showdown**. The best five-card hand takes the pot. Equal hands split it.

If everyone else has folded, there's no showdown. The last player takes the pot and can keep their cards secret. So you can win with nothing, as long as nobody calls.

Now follow a full hand. At each of your turns, make up your mind before you read on.

```worked
title: Your first full hand
you: BTN
hole: Ah Kd
board: Kh 8c 3s 5d 2c
shows: {BB: Kc 9c}
level: 1
steps:
  - play: f f f f f f
    say: "You're on the button with an ace and a king, a very strong start. The small blind has posted $1 and the big blind $2. The six players before you have all folded."
  - you: r8
    ask: You can fold, call $2 or raise. What makes sense with one of the best starting hands?
    choices: [Fold, Call $2, Raise to $8]
    answer: Raise to $8
    why: With a hand this good you want more money in the pot. A raise also makes it expensive for weak hands to come along.
  - play: f c
    say: "The small blind folds and loses $1. The big blind calls, adding $6 to the $2 already in. The pot is $17, and you're heads-up, meaning only two players are left. The flop is K♥ 8♣ 3♠."
  - play: k
    say: "The big blind acts first after the flop, and checks. You now have a pair of kings, with an ace beside it."
  - you: r10
    ask: Nobody has bet. Check or bet?
    choices: [Check, Bet $10]
    answer: Bet $10
    why: You probably have the best hand, and weaker hands might call. Betting makes them pay to stay.
  - play: c
    say: "They call $10. The pot is $37. The turn is the 5♦, which doesn't change much."
  - play: k
    say: They check again.
  - you: r24
    ask: Same question on the turn.
    choices: [Check, Bet $24]
    answer: Bet $24
    why: Nothing about the 5♦ should worry you. Keep betting while you're likely ahead.
  - play: c
    say: "They call again. The pot is $85. The river is the 2♣, the last card."
  - play: k
    say: They check a third time.
  - you: r45
    ask: This is the last round of betting.
    choices: [Check, Bet $45]
    answer: Bet $45
    why: They've called twice, so they have something they like. You beat most of what that could be, and this is your last chance to win more from it.
  - play: c
    say: "They call and it's a showdown. They show K♣ 9♣. You both have a pair of kings, but your ace beats their nine as the next card. You win $175, of which $88 is profit."
```

## How long does a hand take?

At a real table, about two minutes. You'll see 25 to 30 hands an hour, and fold most of them. In this app you can play several times faster, which is one reason to practice here.

> **At a real table.** Nobody expects you to know everything. If you're not sure whose turn it is or how much a call costs, ask the dealer. They answer that question all day.

```remember
- "You win by having the best five cards at the end, **or** by everyone else folding."
- "Seven cards, best five. You can use two, one or none of your own."
- "Two seats left of the button pay the blinds before the cards are dealt."
- "Four rounds: preflop, flop, turn, river. After the flop, the button acts last."
- "Nobody has bet: check or bet. Someone has bet: fold, call or raise."
- "Never fold when you can check."
```

```check
- ask: You're in the big blind. Other players just call the $2, and now it's your turn. What can you do?
  choices: [Check or raise, Call or fold, Only fold]
  answer: Check or raise
  why: Your $2 already matches the bet, so checking is free. You can also raise.
- ask: Who acts first on the flop?
  choices: ["The first player left of the button who hasn't folded", "The button", "Whoever made the last raise before the flop"]
  answer: The first player left of the button who hasn't folded
  why: It doesn't matter who raised earlier. The order after the flop always starts left of the button.
- ask: Everyone folds to your bet on the turn. Do you have to show your cards?
  choices: ["No", "Yes", Only if someone asks]
  answer: "No"
  why: With no opponents left there's no showdown. You take the pot and can keep your cards private.
- ask: How many of your own two cards must be part of your final hand?
  choices: ["None: any five of the seven will do", "Exactly one of them, with four from the table", "Both of them, with three from the table"]
  answer: "None: any five of the seven will do"
  why: You make the best five cards from all seven, in any combination.
- ask: What is the pot?
  choices: ["All the money bet so far in this hand", "The chips each player has in front of them", "Only the blinds posted before the deal"]
  answer: All the money bet so far in this hand
  why: Every blind, call, bet and raise goes into it. Someone will win all of it, or it will be split.
- ask: Which round comes right after the flop?
  choices: [The turn, The river, The showdown]
  answer: The turn
  why: "The order is preflop, flop, turn, river."
- ask: You called $2 before the flop. Then someone raises to $10 and you fold. What did the hand cost you?
  choices: ["$2", "$10", "Nothing"]
  answer: "$2"
  why: You lose what you've already put in. Folding means you don't pay any more.
- ask: On the turn, the player before you bets $15. Which of these can't you do?
  choices: [Check, Fold, Raise]
  answer: Check
  why: Checking is only possible when there's nothing to call.
- ask: Why do the blinds exist?
  choices: ["So there's always something to play for", "To pay the dealer for running the game", "To punish people who play too many hands"]
  answer: So there's always something to play for
  why: Without them, everyone could wait forever for perfect cards.
- ask: After each hand, what happens to the dealer button?
  choices: ["It moves one seat to the left", "It stays put until someone goes broke", "It goes to whoever won the hand"]
  answer: It moves one seat to the left
  why: That way every player takes a turn at each seat, including the blinds.
- ask: You have $80 in front of you. What's the most you can bet in no-limit?
  choices: ["$80", "The size of the pot", "Twice the last bet"]
  answer: "$80"
  why: You can bet every chip you have on the table at any time. That's called going all in.
- ask: Two players are left after the river betting. What happens next?
  choices: ["They turn over their cards", "They keep betting until one of them folds", "They split the pot"]
  answer: They turn over their cards
  why: That's the showdown. The best five-card hand wins, and only equal hands split.
- ask: Before the flop, why can't the first player to act check?
  choices: [The big blind counts as a bet, They acted too early, Checking isn't allowed in no-limit]
  answer: The big blind counts as a bet
  why: There are already $2 to match, so the choices are fold, call or raise.
- ask: What does "heads-up" mean?
  choices: ["Only two players are left in the hand", "Everyone's cards are turned face up", "Everyone at the table has checked"]
  answer: Only two players are left in the hand
  why: You'll hear it often. "We went to the flop heads-up."
```
