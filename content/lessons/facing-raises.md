---
intro: When someone has already raised, you need a better hand than you'd raise with yourself. This lesson covers folding, calling and re-raising, and what to do when someone re-raises you.
---
## Why you need a better hand to call than to raise

If you're first in, you can win two ways: everyone folds, or you have the best hand. A raiser in front of you has taken away the first. They've also told you they like their cards, so on average you're starting behind.

So ask two questions, in this order:

1. **Who raised, and from where?** A raise from under the gun means a strong hand. A raise from the button could be nearly anything.
2. **What does my hand do well against that?**

```hand
ask: Which raise should worry you most?
choices: [A tight player under the gun, A loose player on the button, The small blind when everyone folded]
answer: A tight player under the gun
why: They chose to raise with eight players still to act, and they don't play many hands. Their range is mostly big pairs and AK.
```

## Domination

The biggest danger in calling a raise is being **dominated**: sharing a card with a better hand.

Take AJ against AQ. If an ace comes, you both have a pair of aces, and you lose to the kicker. If a queen comes, you lose. You're really playing for a jack. AJ offsuit against AQ offsuit wins only {{equity AhJd v AcQs}} of the time.

Compare that with 8♥ 7♥ against AQ offsuit: {{equity 8h7h v AcQs}}. The cards are much lower, but they're all different, so any of them can help you.

That's why hands like AJ offsuit, KJ offsuit and A9 are folds against an early raise, even though they look good. They run into better versions of themselves.

```hand
ask: A tight player under the gun raises to $8. You're in the hijack.
hole: Ac Jd
facts: {Your seat: Hijack, Raise from: Under the gun}
choices: [Fold, Call $8, Raise to $24]
answer: Fold
why: Most hands that raise from under the gun either beat AJ or share an ace with a better kicker.
verify: chart raised HJ UTG
```

```hand
ask: The cutoff raises to $8 and you have the same hand on the button.
hole: Ac Jd
facts: {Your seat: Button, Raise from: Cutoff}
choices: [Fold, Call $8, Raise to $24]
answer: Call $8
why: The cutoff raises more than twice as many hands as under the gun does. Now AJ is ahead of plenty of them, and you have position.
verify: chart raised BTN CO
```

## Calling: hands that can make something big

The best calling hands are good but not great, and they improve in ways that win big pots:

- **Pairs.** You're hoping for a set.
- **Strong suited cards,** like AQ and KQ.
- **Suited connectors,** when they're high enough for the raise: J10 suited against an early raise, 98 suited or better against a middle one, 76 suited or better against a late one.

You'll flop a set about {{hit 2 50 3}} of the time, or once in {{oneIn 2 50 3}} tries. So you miss most of the time. It's worth it only if you can win a lot when you hit. A good guideline: both you and the raiser should have at least **15 times the call** still in front of you.

With $200 stacks and an $8 raise, that's 25 times. Fine. If the raise is $25, it's only 8 times. Fold small pairs.

```hand
ask: Under the gun raises to $8. Everyone has $200.
hole: 7c 7d
facts: {Your seat: Hijack, Raise from: Under the gun}
choices: [Fold, Call $8, Raise to $24]
answer: Call $8
why: You're hoping for a third seven. When it comes, a raiser with a big pair will often pay you a whole stack.
verify: chart raised HJ UTG
```

```hand
ask: The hijack raises to $8 and has only $50 more. You're in the cutoff with a pair of fours. Why is this a worse call than usual?
hole: 4c 4d
choices: ["There isn't enough money left to win when you hit", "A pair of fours can't win against a hand that raised", "You'll be first to act on every street after the flop"]
answer: There isn't enough money left to win when you hit
why: You need to win about eight times your call when you flop a set, on average more. Here the most you can win is about six times.
```

Suited connectors need even deeper stacks, about 20 times, because a flush or straight comes less neatly than a set.

## Re-raising: your best hands, and a few bluffs

A re-raise before the flop is called a **3-bet**. The big blind is counted as the first bet, the raise as the second, and the re-raise as the third.

Start with your strongest hands. Against an early raise that's queens or better and AK. Against a late raise you can add a pair of jacks or tens, AQ, AJ suited and KQ suited.

Why not just call with aces to trap people? Because most of the time, they'll call you anyway. A re-raise builds a big pot with the best hand, and gets rid of players who might get lucky cheaply.

**How much?** About **3 times their raise** if you'll be in position, and **4 times** if you won't. Add one more raise-size for each player who has already called. Re-raising over a raise and a call is known as a **squeeze**: the raiser is caught between you and the caller, so it wins the pot on the spot more often.

```hand
ask: The cutoff raises to $8. You're on the button with two kings. How much do you raise to?
hole: Ks Kd
facts: {Your seat: Button, Raise from: Cutoff}
choices: ["Raise to $24", "Raise to $16", "Call $8"]
answer: "Raise to $24"
why: Three times their raise is standard when you have position. The smallest allowed raise gives them a cheap look, and calling wins you a small pot with a big hand.
```

Now look at it from the other side. If you only ever re-raised with hands like these, everyone could fold as soon as you did it, and you'd win a small pot with aces. So the baseline adds a few bluffs:

- **Against a late raise:** suited aces from A5 down to A2.
- **Against a middle raise:** A5 and A4 suited.
- **Against an early raise:** none. Hands that strong won't fold.

Why those? You hold an ace, so there are fewer aces left for them. That halves the ways they can have a pair of aces. A card that makes their strong hands less likely is called a **blocker**. And when they do call, you can still make a straight or the best possible flush.

```hand
ask: The cutoff raises to $8 and you're on the button. Nobody has done anything unusual so far.
hole: Ac 4c
facts: {Your seat: Button, Raise from: Cutoff}
choices: [Fold, Call $8, Raise to $24]
answer: Raise to $24
why: This is one of the few bluffs in the baseline. The cutoff folds a lot of hands to this, your ace makes their best ones less likely, and you can still make a flush if they call.
verify: chart raised BTN CO
```

Here's the whole baseline on the button, first against a raise from under the gun:

```diagram
kind: range
seat: BTN
raiser: UTG
```

And against a raise from the cutoff:

```diagram
kind: range
seat: BTN
raiser: CO
```

Same seat, and now about 15 hands in a hundred are worth playing, where it was 9 or 10. All that moved was the person who raised. The other seats are on the [charts page](/guide/charts).

> **Adjust.** Some players never fold once they've raised. Against them, leave the bluffs out and re-raise only your good hands. You lose nothing, because they weren't going to fold anyway.

```hand
ask: You're in the big blind with A♠ K♦. The hijack raises to $8 and the button calls.
hole: As Kd
facts: {Your seat: Big blind, Raise from: Hijack}
choices: [Fold, Call $6, Raise to $40]
answer: Raise to $40
why: "AK wants fewer opponents and more money in. You're out of position, so use four times the raise, $32, plus $8 for the caller."
```

## When two players are already in

**A raise and a call.** Small pairs and suited connectors get better, because more people can pay you. Hands like AJ and KQ offsuit get a little worse, because more people can have you dominated. Your best hands re-raise, with the larger size from above.

**A raise and a re-raise.** Two people have told you they're strong, and you have nothing in the pot yet. Raise again with aces, kings and AK suited, and call with queens and AK offsuit. Fold everything else, including jacks.

```hand
ask: The lojack raises to $8 and the cutoff makes it $26. You're on the button.
hole: Jh Jc
facts: {Your seat: Button, Raise from: Lojack, Re-raise from: Cutoff}
choices: [Fold, Call $26, Raise to $65]
answer: Fold
why: Against one raise, jacks are a fine hand. Here the re-raiser has mostly queens or better and AK, and the first raiser may have one of those too. Against that, you're usually far behind or nearly even.
```

## When someone re-raises you

You raised to $8. Someone makes it $25. This feels personal. It almost never is.

They're risking $25 to win the $11 that's out there. If that works more than about seven times in ten, they can do it with any two cards. So the baseline keeps a good share of what you raised with: about half from most seats, and a third from the button or the small blind, where you raise the most hands.

| You raised from | Raise again | Call |
| --- | --- | --- |
| Early position | Aces, kings, AK suited | Queens down to eights, AK offsuit, and AQ, AJ and KQ suited |
| Middle position | Queens or better, AK | Jacks down to sixes, AQ, and suited cards that are both ten or higher |
| Late position | Queens or better, AK | Jacks down to fives, AQ, AJ, KQ, suited cards that are both nine or higher, and 98, 87 and 76 suited |

Raising again is called a **[[four-bet]]**. Make it about **two and a half times their raise**: $25 becomes $60 or so. Queens and AK can go either way from any seat. A5 suited is the bluff, and from late seats A4 and A3 suited too. Everything else folds.

> **Adjust.** Many players re-raise only with a big pair or AK. Picture Len, who has folded for an hour, and now it's $25. Against Len, keep aces, kings, queens and AK, maybe jacks, and fold the rest. Then picture Dutch, who re-raises every few hands and laughs about it. Against Dutch, keep even more than the table says, and raise again with jacks, tens and AQ too. You'll see both of them again.

There's no shame in raising and then folding. It costs you $8. Calling, and then making a pair of queens against a pair of kings, costs you $100.

```hand
ask: You raised K♥ Q♥ to $8 from under the gun. A tight player makes it $26.
hole: Kh Qh
facts: {Your seat: Under the gun, To call: $18}
choices: [Fold, Call $18, Raise to $70]
answer: Fold
why: Against a stranger this is a baseline call, but not against a tight player. Aces, kings, queens and AK all crush it, and they have little else.
```

```hand
ask: You raised K♣ K♠ to $8 and someone makes it $26. What now?
hole: Kc Ks
facts: {Your seat: Cutoff, To call: $18}
choices: [Fold, Call $18, Raise to $65]
answer: Raise to $65
why: Only one hand beats you. Get more money in while you're ahead.
```

```hand
ask: You raised K♦ Q♦ to $8 from the cutoff. The button has been re-raising often tonight, and makes it $25.
hole: Kd Qd
facts: {Your seat: Cutoff, To call: $17}
choices: [Fold, Call $17, Raise to $60]
answer: Call $17
why: From a late seat this is a baseline call, and someone who re-raises often has plenty of hands you're doing fine against.
```

## When they raise again

Now turn it around. You re-raised to $25, and the first raiser makes it $58. Most players only do this with aces or kings. Against them, continue with aces, kings, and little else.

Against strong players, or someone who raises back a lot, that folds too much. If you gave up six times in ten, their raise would make money with any two cards. So the baseline keeps half or more of the hands you re-raised with:

| They first raised from | Raise again | Call |
| --- | --- | --- |
| Early position | Aces, kings | Queens, AK suited |
| Middle position | Aces, kings | Queens, AK |
| Late position | Aces, kings | Queens, jacks, AK, AQ suited |

If you do raise again here, go all in. So much of your money is in already that there's no smaller raise worth making.

```hand
ask: The cutoff raised to $8 and you re-raised to $25 on the button. The cutoff, who raises back a lot, makes it $58.
hole: Ac Kd
facts: {Your seat: Button, To call: $33}
choices: [Fold, Call $33]
answer: Call $33
why: "Only aces and kings are bad news for AK. It wins nearly half the time against any other pair, it's ahead of their bluffs, and $33 is a fair price with $86 in the middle. If this were a quiet player who had raised from an early seat, you could let it go."
verify: play 4 BTN f f f f f r8 r25 f f r58
```

In any other pot with four bets or more, someone nearly always has aces or kings.

## Bigger and smaller raises than normal

You'll also meet raises to $12, $15 and $20. The bigger the raise, the better the hand it represents, and the less room there is to win it back later.

- Up to $10: play as above.
- $11 to $19: play as if the raise came from an earlier seat.
- $20 or more: only your re-raising hands, plus jacks, tens and AQ suited.

Small ones work the other way. If you raise to $8 and someone makes it only $14, you pay $6 to win the $25 in the middle. Call with everything you raised. A re-raise like that only makes money if you fold. In the big blind against a raise to $4, call with more than half of all hands.

```hand
ask: A player who has been quiet raises to $20 from the lojack. You're on the button with J♥ 10♥.
hole: Jh 10h
facts: {Your seat: Button, Raise from: Lojack, To call: $20}
choices: [Fold, Call $20, Raise to $60]
answer: Fold
why: Against $8 this would be a fine call. At $20 you'd need to win a huge pot to make up for all the times you miss.
```

> **Common mistake.** Calling a raise because "it's only $6 more" or because your hand is suited. The $6 is the cheap part. The expensive part is the $50 you lose afterwards with the second-best hand.

```worked
title: Folding a pretty hand, then using a good one
you: CO
hole: Qd Qc
board: 9h 6c 2d Kd 4s
shows: {UTG+1: Jh Js}
level: 3
steps:
  - play: f r8 f f f
    say: "Second to act, UTG+1, raises to $8. The next three fold. You're in the cutoff with two queens."
  - you: r26
    ask: Queens against a raise from an early seat.
    choices: [Fold, Call $8, Raise to $26]
    answer: Raise to $26
    why: You're ahead of everything except aces and kings. A bit over three times their raise builds the pot and drives out the players behind you.
  - play: f f f c
    say: "Everyone behind you folds, and the raiser calls. That tells you something: with aces or kings, most people would have raised again. The pot is $55 and the flop is 9♥ 6♣ 2♦."
  - play: k
    say: They check. Your pair is higher than every card on the board.
  - you: r30
    ask: What's your plan?
    choices: [Check, Bet $30]
    answer: Bet $30
    why: Smaller pairs like jacks, tens and eights will call. So will AK now and then. You're ahead of all of them.
  - play: c k
    say: "They call. The turn is the K♦, and they check. The pot is $115."
  - you: k
    ask: "A king is the card you didn't want. What does it change?"
    choices: ["Some of their hands, like AK, now beat you", "Nothing. You still have the same pair of queens", "Everything. You should fold to any bet now"]
    answer: "Some of their hands, like AK, now beat you"
    why: "You're still ahead of jacks and tens, but a pair of kings is now possible, and jacks won't enjoy calling again. Check to keep the pot reasonable. You'll learn this play, pot control, in week three."
  - play: k
    say: "The river is the 4♠. They check a third time."
  - you: r45
    ask: They've shown no interest in the king. Would a smaller pair call a modest bet?
    choices: [Check, Bet $45]
    answer: Bet $45
    why: Someone with AK would have bet by now. A pair like jacks may call once, hoping you were bluffing.
  - play: c
    say: "They call and show J♥ J♠. You win $205. Before the flop you got $26 in with the best hand instead of $8. That made every bet after it bigger too."
```

```remember
- "Someone raised? Ask who and from where before you look at your cards again."
- "Fold hands that will be **dominated**: AJ, KJ and A10 against an early raise."
- "Don't fold everything else. Pairs, AQ and high suited cards like KQ and J10 can call a normal raise from any seat but the small blind."
- "For small pairs, check that there's 15 times the call behind. For suited connectors, 20 times."
- "Re-raise queens or better and AK. Three times their raise in position, four times out of it."
- "Against late raises, add a few bluffs: suited aces from A5 down."
- "A raise and a re-raise before it's your turn: only queens or better and AK."
- "Re-raised? Keep about half of what you raised, and a third from the button. If it's a quiet player, keep only the best. If it's tiny, call with everything."
- "You re-raised and they raise again? Against most players, only aces and kings. Against strong ones, keep half of what you re-raised."
```

```check
- ask: Why is KJ offsuit risky against an early raise?
  choices: ["Better kings and jacks are common in the raiser's hands", "Two cards like that can hardly ever make a straight", "It's so strong that calling gives away what you have"]
  answer: Better kings and jacks are common in the raiser's hands
  why: When you make a pair, you're often up against the same pair with a better kicker.
- ask: You raised A♠ K♠ from the cutoff and someone re-raised. What's reasonable?
  choices: [Raise again or call, Always fold]
  answer: Raise again or call
  why: AK suited is one of the best starting hands and does fine even against most re-raises.
- ask: What is a 3-bet?
  choices: ["The first re-raise before the flop", "A bet of exactly three big blinds", "The third player to put money in"]
  answer: The first re-raise before the flop
  why: The big blind counts as the first bet and the raise as the second.
- ask: Someone raises to $10. You're on the button with two aces. About how much do you raise to?
  choices: ["$30", "$20", "$100"]
  answer: "$30"
  why: Three times their raise is standard when you have position.
- ask: You have 5♠ 5♥. The raise is $10 and the raiser has $60 left after it. What do you do?
  choices: [Fold, Call $10, Raise]
  answer: Fold
  why: You'll hit about one time in {{oneIn 2 50 3}}, and can only win about six times your call.
- ask: You have 5♠ 5♥. The raise is $8 and you both have $200. What do you do from the button?
  choices: [Fold, Call $8, Raise to $24]
  answer: Call $8
  why: There's nearly 25 times the call behind, which is enough to play for a set.
- ask: What does it mean to be dominated?
  choices: ["You share a card with a better hand", "Your opponent has more chips than you", "Your opponent acts after you on every street"]
  answer: You share a card with a better hand
  why: AJ against AQ is the classic example. You're mostly playing for one card.
- ask: A player who hasn't raised all night re-raises you to $30. You have A♦ J♦. What do you do?
  choices: [Fold, Call, Raise again]
  answer: Fold
  why: Their hand is almost certainly a big pair or AK. You're behind all of it.
- ask: Under the gun raises. Which of these is the best hand to call with?
  choices: ["8♠ 8♥", "A♠ 10♦", "K♠ J♦"]
  answer: "8♠ 8♥"
  why: The other two are often dominated. The pair is either already good or can become three eights.
- ask: Someone raises to $8 and two players call. You're in the big blind with A♠ A♦. About how much do you raise to?
  choices: ["$48", "$16", "$24"]
  answer: "$48"
  why: Four times the raise from out of position is $32, plus $8 for each caller.
- ask: Why does the baseline re-raise a hand like A5 suited now and then?
  choices: ["So your re-raises aren't only strong hands", "Because it's ahead of most hands that raise first", "Because calling is never right"]
  answer: So your re-raises aren't only strong hands
  why: If you only re-raised monsters, everyone could fold. The ace also makes it less likely that they have aces or AK.
- ask: You hold an ace. What does that do to the chance that your opponent has a pair of aces?
  choices: [It halves it, Nothing, It doubles it]
  answer: It halves it
  why: Three aces are left instead of four, and they make three pairs instead of six. That's what a blocker does.
- ask: "You raised J♠ J♦ to $8 from the cutoff and the button makes it $25. You know nothing about them. What's the baseline?"
  choices: [Call, Fold, Raise all in]
  answer: Call
  why: Jacks are too good to fold to one re-raise and not good enough to want all the money in.
- ask: Why re-raise with aces instead of just calling?
  choices: ["Weaker hands will pay more and fewer players see the flop", "Everyone folds, so aces can't be beaten by a lucky flop", "Just calling would tell the whole table that you have aces"]
  answer: Weaker hands will pay more and fewer players see the flop
  why: Aces beat one opponent most of the time and five opponents only about half the time.
- ask: There's a raise to $8, a re-raise to $25, and it's your turn with 10♠ 10♣. You haven't put money in. What do you do?
  choices: [Fold, Call $25, Raise to $80]
  answer: Fold
  why: Two players say they have something special. Tens are behind most of what they could hold.
- ask: The button raises to $8. You're in the big blind with 9♦ 8♦. What do you do?
  choices: [Fold, Call $6, Raise to $32]
  answer: Call $6
  why: The button raises many weak hands, you get a discount, and your hand can make big things.
- ask: The raise is $22 from a tight player in early position. You have A♣ Q♦. What do you do?
  choices: [Fold, Call $22, Raise to $66]
  answer: Fold
  why: A big raise from a tight player in an early seat is mostly big pairs and AK, and every one of those beats you.
- ask: A raise to $8 and two calls are in front of you. Everyone has $200. Which hand gains the most from the two callers?
  choices: ["6♦ 6♣", "A♣ J♦", "K♠ Q♦"]
  answer: "6♦ 6♣"
  why: When you flop a set, three people can pay you instead of one. The other two make one pair, and with more players in, a better version of it is more likely.
- ask: A tight player raises, another player re-raises to $28, and you have A♠ Q♠. You haven't put any money in. What do you do?
  choices: [Fold, Call $28, Raise to $70]
  answer: Fold
  why: With a raise and a re-raise in front of you, only queens or better and AK are good enough. AQ is behind or dominated by nearly all of those.
```
