---
intro: This lesson puts the week's ideas in the order you'll need them at the table. You try them on paper first, and then in a game of 25 hands.
---
## What you can do now

A week ago, most of these words meant nothing. Now you can:

- follow a hand from the blinds to the showdown
- say who wins, and why
- keep track of the pot and the price of a call
- find your seat and know who acts after you
- decide what to play before the flop, first in or facing a raise

That last one matters most. Playing too many hands is the biggest mistake beginners make, and you now have a baseline that fixes it.

## One routine for every hand

Good players don't think about everything at once. They run through the same few questions, in the same order, until it's automatic. Use this one today:

1. **Where am I?** Early, middle, late or in the blinds.
2. **What has happened?** Folded to me, limpers, a raise, or a re-raise.
3. **What's my hand worth here?** Raise, call or fold.

Look at your cards **last**. If you look first, you'll fall in love with K♠ J♦ before you notice that someone has raised under the gun.

```hand
ask: You look up. You're in the hijack, and UTG+1 has raised to $8. Everyone else folded. Now you look at your cards.
hole: Ks Jd
facts: {Your seat: Hijack, Raise from: UTG+1}
choices: [Fold, Call $8, Raise to $24]
answer: Fold
why: Against an early raise, KJ offsuit is mostly up against better kings and better jacks.
verify: chart raised HJ UTG+1
```

```hand
ask: You're on the button. Everyone folds to you.
hole: Ks Jd
facts: {Your seat: Button}
choices: [Fold, Call $2, Raise to $8]
answer: Raise to $8
why: The same cards, and now they're near the top of what you should play. Seat and action first, cards last.
verify: chart open BTN
```

```hand
ask: You're in the cutoff. Two players have limped.
hole: Ks Jd
facts: {Your seat: Cutoff, In the pot: $7}
choices: [Fold, Call $2, Raise to $12]
answer: Raise to $12
why: Limpers show weakness. Four big blinds plus two gives $12, and you'll often play one of them with position.
verify: chart limped CO
```

The same two cards three times, and the right play kept moving. If that seems obvious to you now, the week has done its job.

## What to do after the flop, for now

You haven't studied the flop yet. Until you do, use this simple plan:

- **You have a pair using the highest card on the board, or better:** bet about half the pot, and keep betting until someone raises.
- **You have a smaller pair:** check, and call one small bet, up to about a third of the pot.
- **You have four cards to a flush, or four in a row:** call one bet of up to half the pot, hoping for the fifth.
- **You have nothing:** check, and fold if someone bets.

It isn't perfect. It's enough to win at a table of beginners, and next week you'll learn why it works and when it doesn't.

```hand
ask: You raised before the flop and one player called. They check. What does the simple plan say?
hole: Ah Qd
board: Qs 8c 3d
facts: {Pot: $17}
choices: [Check, Bet $9, Go all in]
answer: Bet $9
why: You have the top pair on the board with the best kicker. Bet about half the pot.
```

```hand
ask: You called a raise and the flop missed you. The raiser bets $12 into $19.
hole: 8h 7h
board: Ks Qd 3c
facts: {Pot before the bet: $19, Bet to you: $12}
choices: [Fold, Call $12, Raise]
answer: Fold
why: No pair and no draw. You paid $8 to see if you'd hit, and you didn't.
```

## The mistakes to watch for

These are the four most common leaks in a first game:

1. **Playing too many hands.** If you're in more than one hand in four, tighten up.
2. **Limping first in.** Raise or fold.
3. **Calling raises with pretty hands** that are dominated.
4. **Refusing to let go.** One pair isn't a promise.

Expect to fold about 19 of the 25 hands. It's dull, so give yourself something to do: who plays every hand? Who never raises? You'll need that skill in week four.

```worked
title: A normal hand, played well
you: HJ
hole: 10s 10d
board: 8d 5c 2h Js 3d
shows: {BB: 9c 8c}
level: 1
steps:
  - play: f f c f
    say: "Seat: hijack. Action: UTG+2 has limped, nobody has raised. Now look down at your cards: two tens."
  - you: r10
    ask: One limper. What's your play?
    choices: [Call $2, Raise to $10]
    answer: Raise to $10
    why: Tens are far ahead of a limping hand. Four big blinds plus one is five, or $10.
  - play: f f f c f
    say: "Only the big blind calls, and the limper folds. The pot is $23. The flop is 8♦ 5♣ 2♥."
  - play: k
    say: "They check. Your tens are higher than every card on the board."
  - you: r14
    ask: What does the simple plan say about an overpair?
    choices: [Check, Bet $14]
    answer: Bet $14
    why: It's better than the highest pair on the board, so bet. Eights and draws will pay you.
  - play: c k
    say: "They call. The turn is the J♠ and they check. The pot is $51."
  - you: r25
    ask: "The jack is higher than your tens. Do you panic?"
    choices: ["No, bet again", "Yes, check and fold"]
    answer: "No, bet again"
    why: "They called with something that existed on the flop, and few of those hands have a jack. Most of what called before is still behind you."
  - play: c k
    say: "They call. The river is the 3♦ and they check. The pot is $101."
  - you: r45
    ask: And now?
    choices: [Check, Bet $45]
    answer: Bet $45
    why: "A player who checks and calls three times usually has one pair. You beat most of those."
  - play: c
    say: "They call and show 9♣ 8♣, a pair of eights. You win $191. Nothing fancy: a good hand from a good seat, bet three times."
```

```remember
- "Seat, then action, then cards. In that order, every hand."
- "Nobody has raised yet? Raise your good hands, even if others have limped. Don't just call with them."
- "Expect to play about one hand in five."
- "Until you've studied the flop: top pair or better, bet half the pot. Smaller pair, call one small bet. Four to a flush or straight, call half the pot once. Nothing, give up."
```

```check
- ask: In what order should you look at things before the flop?
  choices: ["Seat, action, cards", "Cards, seat, action", "Cards, action, seat"]
  answer: "Seat, action, cards"
  why: Looking at your cards last keeps you honest about what they're worth.
- ask: You're UTG+2 with A♥ J♣. Everyone has folded. What do you do?
  choices: [Fold, Limp, Raise]
  answer: Raise
  why: AJ offsuit is a raise from every seat when you're first in.
- ask: You're UTG+2 with A♥ J♣. Under the gun has raised to $8. What do you do?
  choices: [Fold, Call $8, Raise to $24]
  answer: Fold
  why: The same hand, now facing the strongest seat at the table. AJ is dominated too often.
- ask: The board is K♣ K♥ 7♦ 4♠ 2♣. You have A♠ 7♠ and they have 8♦ 8♣. Who wins?
  choices: [They do, You do, It's a split]
  answer: They do
  why: They have kings and eights. You have kings and sevens.
- ask: The pot is $17 on the flop. You bet $12 and one player calls. How much is in the pot on the turn?
  choices: ["$41", "$29", "$34"]
  answer: "$41"
  why: $17 plus two times $12.
- ask: You're all in for $35. Two others keep betting and the pot reaches $300. You each put in $35 at first, plus $3 from the blinds. What's the most you can win?
  choices: ["$108", "$300", "$70"]
  answer: "$108"
  why: Three times $35 plus the $3. The rest is a side pot.
- ask: You're in the small blind. After the flop, when do you act?
  choices: [First, Last, Second]
  answer: First
  why: You're the first seat left of the button.
- ask: Someone limps and you have A♠ K♦ in the cutoff. What's the best play?
  choices: [Fold, Call $2, Raise to $10]
  answer: Raise to $10
  why: Raise your good hands over limpers, to four big blinds plus one for each.
- ask: You raised to $8 and got re-raised to $28 by the tightest player at the table. You have A♣ J♣. What do you do?
  choices: [Fold, Call, Raise again]
  answer: Fold
  why: Against someone unknown you could call from a middle or late seat. This player nearly always has a big pair or AK, so leave the baseline and fold.
- ask: Which is worth more?
  choices: [A small flush, A big straight, Three aces]
  answer: A small flush
  why: Any flush beats any straight, and both beat three of a kind.
- ask: You've played 9 of the last 15 hands. What should you do?
  choices: [Tighten up, Keep going, Raise more]
  answer: Tighten up
  why: That's 60% of hands. Even on a run of good cards, a solid player would be in about three or four.
- ask: The button raises to $8. You're in the big blind with 6♠ 6♥ and deep stacks. What do you do?
  choices: [Fold, Call $6, Raise to $32]
  answer: Call $6
  why: It's cheap, the raise is wide, and three sixes would win a big pot.
- ask: The board is 9♠ 8♠ 7♦ 6♥ 2♠. You have 10♥ 4♣. What do you have?
  choices: ["A straight, ten high", "A straight, nine high", "Nothing"]
  answer: "A straight, ten high"
  why: 10 9 8 7 6, using one of your cards.
- ask: Everyone folds to you on the button with 8♣ 3♦. What do you do?
  choices: [Fold, Limp, Raise]
  answer: Fold
  why: Even the button has limits. This hand has no high card, no pair, no suit and no straight.
- ask: The bet is $20 and it was raised from $8. What's the smallest re-raise?
  choices: ["To $32", "To $40", "To $28"]
  answer: "To $32"
  why: The raise added $12, so the next one must add at least $12.
- ask: You have no pair and no draw on the flop, and someone bets. What does the simple plan say?
  choices: [Fold, Call once, Raise to find out]
  answer: Fold
  why: Paying to see more cards with nothing is how small losses become big ones.
```
