---
intro: Where you sit matters almost as much as what you hold. Acting last means you've seen what everyone else did first.
---
## Why acting last helps

After the flop, the same player acts last on every round. That player is **in position**. Everyone else is **out of position** against them. Being in position gives you three things:

- **Information.** You see them check, bet or raise before you decide.
- **Control.** You can check to see the next card for free, or bet when they show weakness.
- **Cheaper mistakes.** You pay off fewer hands, because you guess less often.

Over a year of poker, most of your profit will come from the button and the seats just before it. The blinds lose money for nearly everyone. The goal there is to lose less.

## The seats

```diagram
kind: seats
```

- **Early position** (UTG, UTG+1, UTG+2): you act first with many players behind you. Play few hands.
- **Middle position** (lojack and hijack): a few more hands.
- **Late position** (cutoff and button): play the most hands.
- **The blinds**: last before the flop, but first on every street after it.

"UTG" stands for **under the gun**, the first player to act before the flop.

```hand
ask: You have K♠ 9♦ at a nine-player table. Everyone before you has folded. Which of these is the best seat to raise it from?
hole: Ks 9d
choices: [The button, The lojack, Under the gun]
answer: The button
why: "With two players left to act, K9 is often the best hand. With eight left, someone usually has better."
```

## Counting who is left

Before you play a hand, count the players still to act. Each one is a chance to run into a big hand. With eight players behind you, someone holds aces, kings, queens or AK {{anyof QQ+,AK 8}} of the time. With two behind you, it's {{anyof QQ+,AK 2}}.

```hand
ask: Under the gun in a $1/$2 game with A♥ 10♣. What do you do?
hole: Ah 10c
facts: {Your seat: Under the gun, Players behind you: "8"}
choices: [Fold, Raise]
answer: Fold
why: It looks good, but hands that call or re-raise you from here are often a better ace. The same hand is an easy raise from the middle seats onward.
verify: chart open UTG
```

```hand
ask: Same cards, now on the button. Everyone has folded to you.
hole: Ah 10c
facts: {Your seat: Button, Players behind you: "2"}
choices: [Fold, Raise]
answer: Raise
why: Only the blinds are left, and you'll act after them for the rest of the hand.
verify: chart open BTN
```

## Position after the flop

Suppose you call a raise and the flop misses you. In position, if they check, you can check too and see a free card. Out of position, you check without knowing if a bet is coming.

A simple rule: **out of position, play fewer hands and smaller pots. In position, play more hands and bigger pots.**

```check
- ask: Which seat acts last on the flop, turn and river?
  choices: [The button, The big blind, Under the gun]
  answer: The button
  why: If the button is still in the hand, they act last on every round after the flop.
- ask: You're in the big blind and call a raise from the button. Who has position?
  choices: [The button, You, Nobody]
  answer: The button
  why: The big blind acts before the button on every later street.
- ask: Why play fewer hands under the gun?
  choices: [Many players are left who could have better hands, You get worse cards there, The raise costs more]
  answer: Many players are left who could have better hands
  why: The cards are random. The danger comes from how many players act after you.
- ask: Which seat should usually win the most money over time?
  choices: [The button, The small blind, The big blind]
  answer: The button
  why: It plays the most hands with the most information.
- ask: You're on the button. They check the flop and you have nothing much. What does position let you do?
  choices: [See the turn for free, Fold for free, Act first on the turn]
  answer: See the turn for free
  why: You close the action, so checking guarantees you the next card at no cost.
- ask: Which seat acts first before the flop?
  choices: [Under the gun, The button, The small blind]
  answer: Under the gun
  why: It's the seat just left of the big blind. After the flop the small blind acts first, if still in.
- ask: It's folded to you in the cutoff. How many players still act after you before the flop?
  choices: ["3", "2", "5"]
  answer: "3"
  why: The button, the small blind and the big blind.
- ask: You and one opponent see the flop. You're in the lojack and they're in the hijack. Who has position?
  choices: [They do, You do, Nobody]
  answer: They do
  why: The hijack sits to your left, so they act after you on every street.
- ask: Out of position with a medium hand, which kind of pot do you usually want?
  choices: [A small one, A big one]
  answer: A small one
  why: You'll be guessing on every street, and guesses cost more when the pot is big.
- ask: Why do the blinds lose money for most players?
  choices: [They pay before seeing their cards and act first after the flop, They're dealt worse cards, The casino charges them more]
  answer: They pay before seeing their cards and act first after the flop
  why: Those are two disadvantages at once. Losing less there is the goal.
```
