---
intro: When you act last, everyone else has already had to show you something. That's worth so much that the same two cards can be a raise in one seat and a fold three seats away.
---
## Two players, same cards, different results

Imagine two players with identical cards and identical skill. One always acts first after the flop and one always acts last. Over a year, the second one wins a lot of money from the first.

The cards don't explain it. The second player just gets to hear the other one's answer before giving their own, on every street of every hand.

That advantage is called **position**. When you act after an opponent, you're **in position** against them. They're **out of position** against you.

## What acting last gives you

- **Information.** They check, bet or raise before you decide. A check often means weakness, and you hear it for free.
- **Control of the price.** If they check, you choose whether the pot grows. You can check too and see the next card for nothing.
- **Better bluffs and better value.** You know whether they've shown interest before you put money in.
- **Cheaper mistakes.** You guess less often, and guessing is what costs beginners most.

```hand
ask: You're on the button with a hand that missed the flop. Your only opponent checks. What does position let you do?
choices: [See the turn for free, Fold for free, Act first on the turn]
answer: See the turn for free
why: You're the last to act, so if you check, the round ends. If you were first, you'd have to check and hope they didn't bet.
```

Out of position, you're guessing. You check, not knowing whether a bet is coming. You bet, not knowing whether a raise is coming. You can still win from there, but you need better cards to make up for it.

## The nine seats

```diagram
kind: seats
```

The seats fall into four groups:

| Group | Seats | Act after them before the flop |
| --- | --- | --- |
| Early | UTG, UTG+1, UTG+2 | 8, 7 and 6 players |
| Middle | Lojack (LJ), hijack (HJ) | 5 and 4 players |
| Late | Cutoff (CO), button (BTN) | 3 and 2 players |
| Blinds | Small blind (SB), big blind (BB) | 1 and 0 players |

UTG stands for **under the gun**: first to act, with everyone still to come.

You don't need to say these names at the table. Most players say "early", "middle", "late" and "the blinds". But the app uses the codes, so it helps to know them. If you forget one, hover over it.

```hand
ask: It's folded to you in the cutoff. How many players can still act before the flop?
choices: ["3", "2", "5"]
answer: "3"
why: The button, the small blind and the big blind.
```

## The order changes after the flop

This trips up everyone in the first week, so read it twice.

- **Before the flop,** the player left of the big blind starts. The blinds act **last**.
- **After the flop,** the first player left of the button starts. The blinds act **first**.

So the big blind has the last word before the flop and then the first word on every street after it. That's a bad trade, and it's why the blinds are the hardest seats to play.

To count how many players act after you before the flop, go clockwise from your seat up to the big blind.

The button is the only seat that acts last on the flop, the turn and the river, every time.

> *The buck.* Before there were plastic disks, players marked the deal with whatever was handy and called it the buck, some say after a knife with a buckhorn handle. If you didn't want to deal, you passed it to the next person. That's where "passing the buck" comes from, and why President Truman kept a sign on his desk saying where it stopped.

```hand
ask: You're in the big blind and call a raise from the button. Who has position for the rest of the hand?
choices: [The button does, You do, It changes each street]
answer: The button does
why: After the flop, the blinds go first and the button goes last. That holds for the flop, turn and river.
```

```hand
ask: You're in the hijack. The cutoff and the big blind are the only others who see the flop. Where do you act?
choices: [Second, First, Last]
answer: Second
why: The big blind is left of the button, so they start. You come next, and the cutoff is after you.
```

## Counting who is left

Before you play a hand, count the players still to act. Each one is another chance that somebody wakes up with a big hand.

With eight players behind you, at least one of them has aces, kings, queens or AK {{anyof QQ+,AK 8}} of the time. With two players behind you, it's {{anyof QQ+,AK 2}}.

So a hand can be a fold in one seat and a raise in another. It didn't get any better on the way. There are just fewer people left who might have it beaten.

```hand
ask: You have K♠ 9♦ and everyone before you has folded. Which of these is the best seat to raise it from?
hole: Ks 9d
choices: [The button, The lojack, Under the gun]
answer: The button
why: "With two players left to act, K9 is often the best hand. With eight left, someone usually has better."
```

```hand
ask: Under the gun in a $1/$2 game with A♥ 10♣. What do you do?
hole: Ah 10c
facts: {Your seat: Under the gun, Players behind you: "8"}
choices: [Fold, Raise]
answer: Fold
why: It looks good, but the hands that call or re-raise you from here often include a better ace. The same cards are an easy raise from the middle seats onward.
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

## Where the money comes from

If you keep records for a year, you'll see the same pattern as every winning player:

- The button makes the most, then the cutoff.
- The middle seats make a little.
- The early seats roughly break even.
- Both blinds lose. Everyone loses there, because they pay before seeing their cards and act first afterwards.

Nobody can avoid the blinds. Lose less in them than your opponents do, and make it back with interest on the button.

> **A simple rule to start with.** Out of position, play fewer hands and keep pots small. In position, play more hands and let pots grow.

```worked
title: The same flop, seen from the button
you: BTN
hole: Jc 10c
board: Qd 8s 3h 9h 2s
shows: {BB: Qs 7s}
level: 3
steps:
  - play: f f f f f f
    say: "Everyone folds to you on the button. You have the jack and ten of clubs, two connected cards of the same suit."
  - you: r8
    ask: Two players are left, and you'll act last after the flop. Would you raise this hand?
    choices: [Fold, Raise to $8]
    answer: Raise to $8
    why: "From under the gun this would be close. From here it's easy: you'll often win the blinds, and when you don't, you'll have position."
  - play: f c k
    say: "The big blind calls. The flop is Q♦ 8♠ 3♥, and they check. You have nothing yet, but any nine gives you a straight."
  - you: k
    ask: They've told you they aren't excited. What does position allow here?
    choices: ["Checking to see the turn for free", "Nothing but betting, now that it's your turn", "Waiting to see whether they bet after all"]
    answer: "Checking to see the turn for free"
    why: "A small bet would be fine too, and next week covers when to make it. The point is that you have the choice. If you were first to act, you'd have to guess."
  - play: k
    say: "The turn is the 9♥. You now have Q J 10 9 8, a straight. The big blind checks again."
  - you: r12
    ask: Now what?
    choices: [Check, Bet $12]
    answer: Bet $12
    why: "You made your hand and it cost you nothing to get here. Now you want money in the pot, which is $17."
  - play: c k
    say: "They call. The river is the 2♠ and they check once more. The pot is $41."
  - you: r28
    ask: Last street.
    choices: [Check, Bet $28]
    answer: Bet $28
    why: They called the turn, so they have something. Give them the chance to call again.
  - play: c
    say: "They call and show Q♠ 7♠, a pair of queens. You win $97. Acting last gave you a free card on the flop, and the free card won the hand."
```

```remember
- "The button acts last on every street after the flop. It's the best seat."
- "Before the flop the blinds act last. After it they act first."
- "Count the players behind you. More of them means you need a better hand."
- "In position: more hands, bigger pots. Out of position: fewer hands, smaller pots."
```

```check
- ask: Which seat acts last on the flop, turn and river?
  choices: [The button, The big blind, Under the gun]
  answer: The button
  why: If the button is still in the hand, they act last on every round after the flop.
- ask: You're in the big blind and call a raise from the button. Who has position?
  choices: [The button does, You do, Neither of you]
  answer: The button does
  why: The big blind acts before the button on every later street.
- ask: Why play fewer hands under the gun?
  choices: ["Many players are left who could have better hands", "The cards dealt to that seat are usually worse", "A raise costs more there"]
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
  choices: [They do, You do, Neither of you]
  answer: They do
  why: The hijack sits to your left, so they act after you on every street.
- ask: Out of position with a medium hand, which kind of pot do you usually want?
  choices: [A small one, A big one]
  answer: A small one
  why: You'll be guessing on every street, and guesses cost more when the pot is big.
- ask: Why do the blinds lose money for most players?
  choices: ["They pay before seeing their cards and act first after the flop", "They're dealt weaker cards than the other seats get", "The card room charges them more than the other seats"]
  answer: They pay before seeing their cards and act first after the flop
  why: Those are two disadvantages at once. Losing less there is the goal.
- ask: The small blind and the button see the flop together. Who acts first on the turn?
  choices: [The small blind, The button, Whoever bet the flop]
  answer: The small blind
  why: The order is the same on every street after the flop, no matter who bet.
- ask: What does the code HJ stand for?
  choices: ["Hijack, two seats before the button", "High jack, a hand like A J", "The seat just left of the big blind"]
  answer: "Hijack, two seats before the button"
  why: The order into the button is lojack, hijack, cutoff, button.
- ask: An opponent checks to you on the flop. What have you learned?
  choices: ["They probably aren't very strong", "They have nothing at all", "They're setting a trap and will raise if you bet"]
  answer: They probably aren't very strong
  why: It's a hint, not proof. But you got it for free because you act after them.
- ask: You have the same medium hand in two situations. Where would you rather have it?
  choices: [On the button with one opponent, In the small blind with one opponent, Under the gun with eight to act]
  answer: On the button with one opponent
  why: You act last and there's only one hand to beat.
```
