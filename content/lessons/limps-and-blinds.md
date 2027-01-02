---
intro: Plenty of players just call the big blind with almost anything. This lesson shows how to make them pay for it, and how to lose less from the two seats that cost you money every round.
---
## What a limp tells you

Just calling the big blind is called **limping**, and at a relaxed table you'll see two or three limpers in many hands.

What do they have? Usually something like K♦ 7♦, Q♣ 9♠, A♣ 4♥ or a small pair. Good enough that they didn't want to fold, not good enough to raise. When they have a great hand, most of them raise.

So a limp is good news. Somebody with a weak hand has put in $2 and will probably put in more.

```hand
ask: Two players limp in front of you. What do they probably have?
choices: ["Medium and weak hands they didn't want to fold", "Big pairs like aces, and they're setting a trap", "Nothing at all"]
answer: Medium and weak hands they didn't want to fold
why: Now and then someone limps with aces to set a trap. It's rare enough that you shouldn't plan around it.
```

## Raise good hands over limpers

With a good hand, raise. You want to play against one limper, alone, with the better hand and the lead. This is called **isolating**.

**How much?** About **4 big blinds, plus one for each limper**. With two limpers at $1/$2 that's 4 + 2 = 6 big blinds, or $12. If you're in the blinds, add one more, because you'll be out of position.

A smaller raise doesn't work. If two people have limped and you make it $6, both will call, and maybe the blinds too. Then you have a good hand in a five-way pot, which is worth much less.

**What if the limper raises you back?** From someone who never raises, a limp and then a re-raise is nearly always aces or kings. They were hoping you'd do exactly this. Keep your very best hands and let the rest go.

Which hands should you raise with?

- **From any seat:** pairs of nines and up, AJ, KQ, and high suited cards like A10 and KJ.
- **From late position, add:** sixes and up, A10, KJ, and more suited hands.

The habit to break is calling $2 with tens or AQ because everyone else did. Those hands win most when you raise them.

```hand
ask: Two players limp for $2. You're on the button.
hole: Ad Qs
facts: {Your seat: Button, In the pot: $7}
choices: [Fold, Call $2, Raise to $12]
answer: Raise to $12
why: AQ is well ahead of the hands people limp with. Raise to thin the field and build a pot while you have position.
verify: chart limped BTN
```

```hand
ask: Three players limp. You're in the cutoff with K♠ J♠. How much do you raise to?
hole: Ks Js
facts: {Your seat: Cutoff, In the pot: $9}
choices: ["$14", "$8", "$40"]
answer: "$14"
why: Four big blinds plus three limpers is seven big blinds. At $8 you'd get four callers. At $40 only better hands stay in.
```

## Calling behind

Some hands don't want to raise and don't want to fold. Small pairs and suited connectors like a cheap look at the flop with several players in. When they hit, someone usually pays.

If others have limped, you can limp too with:

- small pairs
- suited aces and suited connectors
- in late position, other suited cards that are close together, and offsuit cards like Q10 or J10

This isn't the same as limping first in. The pot already has money in it, and several players have shown they're not strong.

If someone raises after you've called, use yesterday's guide: pairs need 15 times the extra call behind, and suited connectors 20. If it isn't there, let the $2 go.

```hand
ask: Three players limp. You're on the button with 4♠ 4♥.
hole: 4s 4h
facts: {Your seat: Button, In the pot: $9}
choices: [Fold, Call $2, Raise to $14]
answer: Call $2
why: "You're hoping for a set, which comes about one time in {{oneIn 2 50 3}}. For $2, with several opponents and deep stacks, that's a bargain."
```

```hand
ask: Two players limp. You're on the button with Q♣ 6♦.
hole: Qc 6d
facts: {Your seat: Button, In the pot: $7}
choices: [Fold, Call $2, Raise to $12]
answer: Fold
why: It's only $2, but what are you hoping for? A pair of queens has a bad kicker, and there's no draw to make. Cheap isn't the same as good.
```

## The big blind

You already have $2 in, and you act last before the flop. That changes two things.

**If nobody raises, never fold.** Checking is free. Raise your strong hands: pairs of nines or better, AJ, KQ and strong suited cards. That's a bit tighter than from the button, because you'll be first to act. Check everything else.

**If someone raises, you can call with more hands** than from other seats. It costs you less, and nobody can raise behind you.

You also have to, or the raiser gets your $2 for nothing. A raise to $8 risks $8 to win the $3 in blinds. If both blinds fold more than about three times in four, it makes money with any two cards. So the baseline fights back, and more against the seats that raise the most:

| Raise from | Call or re-raise with |
| --- | --- |
| Early position | Pairs, strong suited hands, AJ and KQ offsuit |
| Middle position | The same, plus most suited hands with two connected or high cards |
| Late position | About a third of all hands |

A raise from the small blind counts as late position. You'll act after them for the rest of the hand, so those calls are easier to play well.

This is the last row, a raise from a late seat:

```diagram
kind: range
seat: BB
raiser: BTN
```

But remember what you're buying: a hand played out of position until the end. Don't call with hands like K6 offsuit or Q8 offsuit just because you're "already in". Money in the pot isn't yours any more.

```hand
ask: You're in the big blind with 7♣ 2♦. Three players limp and nobody raises.
hole: 7c 2d
facts: {Your seat: Big blind, To call: Nothing}
choices: [Check, Fold]
answer: Check
why: It's free. Flop two pair and you'll win a surprised opponent's money. Miss, and it cost you nothing.
```

```hand
ask: Under the gun raises to $8 and everyone folds to you in the big blind.
hole: Kd 9c
facts: {Your seat: Big blind, To call: $6}
choices: [Fold, Call $6, Raise to $32]
answer: Fold
why: The raise comes from the strongest seat, and your hand makes second-best pairs. The $2 you posted is gone either way.
verify: chart raised BB UTG
```

```hand
ask: The button raises to $8 and it's folded to you in the big blind.
hole: Kd 10d
facts: {Your seat: Big blind, To call: $6}
choices: [Fold, Call $6, Raise to $32]
answer: Call $6
why: The button raises nearly half of all hands. Yours is better than most of them, it's suited, and you get a discount.
verify: chart raised BB BTN
```

## The small blind

This is the worst seat. You pay half a blind, and you act first on every street after the flop. The best plan is to play few hands and re-raise or fold more than you call.

- **Someone raised:** re-raise your best hands, call with a few strong ones, and fold the rest.
- **Only limpers:** it costs $1 to see a flop. Call with any pair, any two suited cards that are high or close together, and offsuit cards like Q10 or 98. Fold real junk, even for a dollar.
- **Everyone folded:** raise a good hand and fold the rest. Live, the big blind may ask if you want to "chop", which means you both take your blinds back. Day 28 covers it.

```hand
ask: The hijack raises to $8 and you're in the small blind.
hole: Ks 10c
facts: {Your seat: Small blind, To call: $7}
choices: [Fold, Call $7, Raise to $32]
answer: Fold
why: You'd play the whole hand first to act, with a hand that's often dominated. Save the $7.
verify: chart raised SB HJ
```

> **Common mistake.** "Defending" the blinds. Some players hate being raised off their $2 and call with anything. They lose about $10 each time to protect $2.

## Don't become a limper yourself

After a few hours in a loose game, everyone starts to limp. It looks harmless, and it's the slowest way to lose money there is. You put in $2 with weak hands forty times a night, win a few small pots and pay off a few big ones.

First in, you still raise or fold, however cheerful the table is.

```worked
title: Making Marge pay
you: BTN
hole: As Js
board: Ad 7h 3c 9c 5d
shows: {UTG+2: Ac 6c}
names: {UTG+2: Marge}
level: 2
steps:
  - play: f f c f c f
    say: "Marge limps for $2 from UTG+2 and the hijack limps behind. The cutoff folds. You're on the button with A♠ J♠. The pot is $7."
  - you: r12
    ask: Two limpers and a good hand in the best seat.
    choices: [Call $2, Raise to $12]
    answer: Raise to $12
    why: Four big blinds plus one for each limper. You want to be alone with one of them.
  - play: f f c f
    say: "The blinds fold. Marge calls and the other limper folds. It worked: one opponent, and you have position. The pot is $29. The flop is A♦ 7♥ 3♣."
  - play: k
    say: "Marge checks. You have a pair of aces with a jack kicker, on a flop with no draws."
  - you: r12
    ask: Which hands will pay you here?
    choices: [Smaller aces and sevens, Flush draws, Only better aces]
    answer: Smaller aces and sevens
    why: Limpers love weak aces. A small bet of $12 keeps all of them in.
  - play: c k
    say: "She calls. The turn is the 9♣ and she checks. The pot is $53."
  - you: r30
    ask: Bet again?
    choices: [Check, Bet $30]
    answer: Bet $30
    why: "The nine is no help to a weak ace, and if she called with one on the flop, she'll call again."
  - play: c k
    say: She calls. The river is the 5♦. She checks. The pot is $113.
  - you: r60
    ask: One more?
    choices: [Check, Bet $60]
    answer: Bet $60
    why: Marge has called every time and never raised. That's someone who doesn't like folding an ace.
  - play: c
    say: "Marge calls and shows A♣ 6♣. You win $233. If you'd just limped behind, the pot before the flop would have been about $10 instead of $29, and every bet after it would have been smaller too."
```

```remember
- "Limpers are weak. Nines and up, AJ, KQ and suited cards like A10 and KJ raise from any seat: 4 big blinds plus one for each limper."
- "Small pairs and suited connectors can call behind other limpers. Junk can't, even for $2."
- "Big blind: never fold when it's free. Against a raise, play more hands than from any other seat: pairs, AJ, KQ and good suited hands, and about a third of all hands when the raise is late."
- "Small blind: the worst seat. Re-raise or fold more than you call."
- "Money you've already put in isn't yours any more."
```

```check
- ask: Three players limp at $1/$2. You have a strong hand in late position. About how much do you raise to?
  choices: ["$14", "$6", "$40"]
  answer: "$14"
  why: Four big blinds plus one per limper is seven big blinds, or $14.
- ask: What does it mean to isolate a limper?
  choices: ["Raise so that you play against them alone", "Limp behind them and hope nobody raises", "Wait until everyone else has folded to them"]
  answer: Raise so that you play against them alone
  why: You get one weak opponent, position and the lead.
- ask: You're in the big blind and nobody has raised. When should you fold?
  choices: [Never, With your worst hands, When there are many limpers]
  answer: Never
  why: Checking costs nothing. Folding gives up a free chance to win.
- ask: Two limpers. You're on the button with 5♣ 5♦. What do you do?
  choices: [Fold, Call $2, Raise to $12]
  answer: Call $2
  why: Small pairs want to see a flop cheaply with several players in.
- ask: Two limpers. You're on the button with Q♠ Q♥. What do you do?
  choices: [Fold, Call $2, Raise to $12]
  answer: Raise to $12
  why: You're far ahead of everything they limped with. Make them pay to find out.
- ask: Why is the small blind the worst seat?
  choices: ["You pay, and then act first on every street", "It's dealt worse cards than the other seats", "It pays more than the big blind does"]
  answer: "You pay, and then act first on every street"
  why: Half a blind buys you the whole hand out of position.
- ask: The small blind folds to a raise and loses $1. Was that a mistake?
  choices: ["Usually not", "Yes, always defend", "Only against late raises"]
  answer: "Usually not"
  why: Most hands are folds from there. Losing $1 is better than losing $20 out of position.
- ask: Against which raise should the big blind call with the most hands?
  choices: [A raise from the button, A raise from under the gun, A raise from the lojack]
  answer: A raise from the button
  why: The button raises the widest range, so more of your hands do well against it.
- ask: What happens if the blinds fold nearly every time the button raises?
  choices: ["The button can raise any two cards and make money", "Nothing, because folding a blind doesn't cost anything", "The button needs better hands to go on raising"]
  answer: The button can raise any two cards and make money
  why: A raise to $8 wins $3 whenever everyone folds. If that works more than about three times in four, the cards don't matter.
- ask: You raise to $6 over two limpers and get four callers. What went wrong?
  choices: [The raise was too small, The raise was too big, Nothing]
  answer: The raise was too small
  why: With two limpers it should be about $12. A small raise invites everyone.
- ask: You're in the cutoff and one player has limped. You have A♣ 10♦. What do you do?
  choices: [Fold, Call $2, Raise to $10]
  answer: Raise to $10
  why: A10 is ahead of most limping hands, and you have position. Four big blinds plus one is five, or $10.
- ask: You're in the small blind with 9♦ 3♣. Three players limp. It costs $1 to call. What's best?
  choices: [Fold, Call $1, Raise]
  answer: Fold
  why: It makes nothing you could be happy with. Save the dollar.
- ask: A player who always limps suddenly raises to $15. What does it probably mean?
  choices: [A very strong hand, They're bored, A bluff]
  answer: A very strong hand
  why: When someone changes their habit in the strong direction, believe it.
- ask: You're in the big blind with J♠ 10♠ and the cutoff raises to $8. What do you do?
  choices: [Fold, Call $6, Raise to $32]
  answer: Call $6
  why: A connected suited hand with a discount, against a wide range. That's a good defense.
- ask: Your table is very loose and everyone limps. You're first to act in the lojack with K♠ 9♣. What do you do?
  choices: [Fold, Limp, Raise]
  answer: Fold
  why: Don't limp because others do. This hand isn't good enough to raise from here, so fold.
- ask: "A player who never raises limps, you make it $12, and now they raise to $45. What do they usually have?"
  choices: ["Aces or kings", "A suited hand that got ambitious", "A small pair"]
  answer: "Aces or kings"
  why: "Someone who never raises has just done it twice as hard. They limped so that you'd raise. Keep only your very best hands."
```
