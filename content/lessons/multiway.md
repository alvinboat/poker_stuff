---
intro: When four or five people see the flop, somebody usually has a good hand. This lesson covers what changes when you have more than one opponent.
---
## Somebody has something

One player misses the flop about two times in three. But when several see it, those misses have to happen together:

| Opponents | All of them miss |
| --- | --- |
| 1 | {{power 0.67 1}} |
| 2 | {{power 0.67 2}} |
| 3 | {{power 0.67 3}} |
| 4 | {{power 0.67 4}} |

With one opponent, a bet with nothing usually works. With four, it hardly ever does. A pot with three or more players is called **multiway**, and every rule below comes out of this table.

```hand
ask: You raised with A♠ K♦ and four players called. You missed the flop completely and everyone checks to you. What now?
hole: As Kd
board: 9h 8h 5c
facts: {Pot: $50, Opponents: Four}
choices: [Check, Bet $30]
answer: Check
why: Out of four players on this flop, at least one has a pair or a draw nearly every time. Take the free card.
verify: play 2 BTN f c c c c c r10 f f c c c c c k k k k k
```

## Rule 1: hardly ever bluff

Every opponent has to fold, not just one. Semi-bluffs are still possible with your best draws, because you don't rely only on folds. Everything else, check.

A c-bet with nothing into three or more players is a very common mistake. People learn that they should bet when they raised, and forget to count who's left.

```hand
ask: You raised and three players called. They all check. Which of these misses can still bet?
board: Jd 8d 3c
facts: {Pot: $40, Opponents: Three}
choices: ["A♦ Q♦", "A♠ Q♣", "K♠ 10♣"]
answer: "A♦ Q♦"
why: It draws to the best flush and has two overcards, so it does well even when somebody calls. The other two need three people to fold at once.
```

## Rule 2: your hands go down in value

Against one opponent, top pair is a strong hand. Against four, it's a decent one. Four people hold eight cards, and one of those eight is often a better one.

| Hand | Against one | Against four |
| --- | --- | --- |
| Middle pair | Worth a call | Usually a fold to a bet |
| Top pair, weak kicker | Good | One bet or one call, then stop |
| Top pair, top kicker | Very good | Good, but not for a raise |
| Two pair | Great | Good, bet it hard |
| Set | Great | Great |

So shift everything down one step. The hand that would call against one player folds against four. The one that would raise, calls.

Balanced play does the same, because you aren't the only one guarding the pot. Alone against a full-pot bet, you keep about half your hands. If three of you face it, the bettor has to get past all three, so each of you needs to keep only about **one hand in five**.

```hand
ask: Four players see the flop. The first bets $20 into $32 and the second calls. You have top pair with a weak kicker.
hole: Kc 7c
board: Kh 10s 5d
facts: {Pot: $72, To call: $20}
choices: [Fold, Call $20, Raise to $70]
answer: Fold
why: One player bet into three others and another called. Between them, someone has a better king. Against a single opponent you'd call.
```

## Rule 3: bet your strong hands bigger

Now the good news. When you do have it, there are more people to pay you, and more people who could draw out on you. Both are reasons to bet more.

Two thirds of the pot is the minimum. Three quarters is better. The pot is already big, so the bets get big fast. With two pair or a set, you can often get everything in.

Never slow play in a multiway pot. Four people with random cards will find a way to beat you if you let them look for free.

```hand
ask: You flop two pair in a four-way pot. Everyone checks to you.
hole: Jd 9d
board: Jc 9s 4h
facts: {Pot: $33, Opponents: Three}
choices: [Bet $25, Bet $8, Check to trap them]
answer: Bet $25
why: Jacks, nines, straight draws and pairs will call. Three quarters of the pot charges all of them, and you need the charge, because any queen, ten, king or eight could change things.
verify: play 2 BTN f f f r8 c f c f c k k k
```

## Rule 4: draw to the best

In a pot with five players, second-best flushes and straights are expensive. If you make a small flush and someone puts in a big raise, you're often beaten.

- **Good:** draws to the best flush, with the ace or king. Draws to the high end of a straight. Small pairs hoping for a set.
- **Bad:** small flush draws, the low end of a straight, and dominated high cards.

The price is better with more players, though. If three people have already called a $10 bet, you're getting a great price on your draw. So **strong draws go up** in multiway pots, and weak ones go down.

```hand
ask: Four players in the pot. One bets $15 into $30, and two call.
hole: As 6s
board: Ks 9s 4d
facts: {Pot: $75, To call: $15}
choices: [Fold, Call $15]
answer: Call $15
why: "You need {{need 75 15}} and have about {{outs 9 47 1}} on the next card alone. And when you hit, it's the best flush, with three people to pay you."
```

```hand
ask: The river. Four players were in the pot. Now one bets $60 into $90 and another raises to $180. You have a flush with the 9♥ and 7♥.
hole: 9h 7h
board: Kh Jh 4h 8c 2s
facts: {To call: $180}
choices: [Fold, Call $180]
answer: Fold
why: Two players are betting big with three hearts on the board. At least one of them has a bigger flush nearly always. It hurts, and it's right.
```

## Rule 5: respect the action

- A **bet into several players** is honest. They know that all of them have to fold, so they aren't usually trying.
- A **bet and a raise** in front of you means two people like their hands. One pair is finished.
- A **call behind a bet** is also strong. That player called knowing others were still to act.

And your seat matters even more. With three players left to act, you can call a bet and be raised, or see it get called twice behind you. When you're in the middle, tighten up.

```hand
ask: You have a pair of aces in your hand. Four players see a flop of 10♠ 9♠ 8♦. One bets $30, one raises to $90, and it's your turn. What do your aces look like now?
choices: [Probably beaten. Fold, The best hand. Go all in, Worth a look. Call $90]
answer: Probably beaten. Fold
why: A bet and a raise into a crowd on that board means a straight, a set, two pair or a big draw. One pair isn't enough, whatever pair it is.
```

## Keeping it small before the flop

The best way to handle a five-way pot is not to be in one with the wrong hand.

- With **big pairs and big cards**, raise enough to thin the field. If $8 gets five callers, try $15.
- With **small pairs (fives or lower) and suited hands**, welcome company. Call cheaply, and hope to hit big.

If you raise with aces and four people call anyway, that's fine. You still have the best hand going in, and it wins more money in total. It just wins less often: {{equity AsAd v 9h8h}} against one opponent, and only a bit over half the time against four. Be ready to let them go when the board and the betting tell you to.

```worked
title: Four players and a set
you: CO
hole: 5c 5d
board: Qh 5s 3h Kc 9d
shows: {LJ: Qd 10d, SB: Ah 8h}
level: 2
steps:
  - play: f f f c c
    say: "The lojack and the hijack limp. You have a pair of fives in the cutoff."
  - you: c
    ask: Two limpers already, and more may follow. What's the plan?
    choices: ["Call $2 and hope for a set", "Raise to $12 to get it heads up", "Fold"]
    answer: "Call $2 and hope for a set"
    why: "The smallest pairs like company, and $2 is cheap. Raising to $12 is also fine at some tables, but here three people would call."
  - play: f c k
    say: "The small blind calls and the big blind checks. Five players see the flop: Q♥ 5♠ 3♥. You have three fives. The pot is $10."
  - play: k k r7 f
    say: "The blinds check, the lojack bets $7 and the hijack folds. The pot is $17."
  - you: r25
    ask: A queen is betting, and there's a heart draw out there. Two players are still behind you.
    choices: ["Raise to $25", "Call $7 to keep them all in"]
    answer: "Raise to $25"
    why: "In a crowd, don't be clever. Raise while a queen will pay and before a heart comes for next to nothing."
  - play: c f c
    say: "The small blind calls, the big blind folds and the lojack calls. The pot is $85. The turn is the K♣."
  - play: k k
    say: "Both check. One of them surely has hearts, and the other a queen."
  - you: r65
    ask: What size now?
    choices: ["$65, about three quarters", "$25, to keep them in", "Check, the king is scary"]
    answer: "$65, about three quarters"
    why: "Two people can call. A flush draw is paying {{need 150 65}} for a {{outs 9 46 1}} chance. That's a very good bet for you, even when they get there."
  - play: c f k
    say: "The small blind calls and the lojack folds. The pot is $215. The river is the 9♦. No heart, no pair. They check."
  - you: r108
    ask: You have $108 left. The draw missed.
    choices: ["Bet $108", "Check"]
    answer: "Bet $108"
    why: "If they had a flush draw, they'll fold, and you lose nothing by betting. If they have a king or two pair, they may pay."
  - play: f
    say: "They fold, and you win $215 with three fives. The $2 call before the flop, the raise in a crowd and the big turn bet did all the work."
```

```remember
- "Four opponents all miss only one time in five. Hardly ever bluff a crowd."
- "Move every hand down one step: calls become folds, raises become calls."
- "Strong hands: bet three quarters of the pot. Never slow play."
- "Draw to the best hand, not to the second best."
- "A bet into several players is honest. A bet and a raise finishes one pair."
```

```check
- ask: Four players see the flop and you have nothing. You raised before the flop. What's best?
  choices: [Check and give up, Bet a third of the pot, Bet the full pot]
  answer: Check and give up
  why: All of them would have to fold.
- ask: Why does top pair lose value with more players?
  choices: [More hands could beat it, The pot is smaller, It becomes harder to see]
  answer: More hands could beat it
  why: Each extra player is another chance that someone has two pair, a set or a better kicker.
- ask: Three of you face a full-pot bet. Why can each of you fold more than if you were alone?
  choices: ["The bettor has to get past all three of you", "The pot is smaller when more people are in the hand", "A big bet into three people is always the best hand"]
  answer: "The bettor has to get past all three of you"
  why: Together you call often enough to stop a bluff, even if each of you keeps only one hand in five.
- ask: You have a set in a five-way pot. How do you play it?
  choices: [Bet big right away, Check to trap, Bet very small]
  answer: Bet big right away
  why: More people can pay, and more people can catch up.
- ask: Which draw is best in a multiway pot?
  choices: ["A♦ 5♦ on K♦ 9♦ 4♣", "6♦ 5♦ on K♦ 9♦ 4♣", "J♣ 8♠ on Q♦ 9♦ 4♣"]
  answer: "A♦ 5♦ on K♦ 9♦ 4♣"
  why: It makes the best possible flush, so when it hits, you win and get paid.
- ask: Someone bets into four opponents. What does it usually mean?
  choices: [A real hand, A bluff, A mistake]
  answer: A real hand
  why: Bluffing a crowd seldom works, and most people know it.
- ask: One player bets and another raises. You have top pair with a good kicker. What now?
  choices: [Usually fold, Call, Raise again]
  answer: Usually fold
  why: Two players like their hands. One pair is seldom best.
- ask: Which starting hands like having many opponents?
  choices: ["Small pairs and suited aces", "Offsuit high cards like A J and K Q", "Only big pairs like aces and kings"]
  answer: Small pairs and suited aces
  why: They make hidden, very strong hands, and more players means more people to pay.
- ask: You raise to $8 with K♠ K♣ and get five callers every time. What should you try?
  choices: [Raise more, Limp instead, Fold kings]
  answer: Raise more
  why: Find the size that leaves you one or two opponents.
- ask: Three players each miss the flop two times in three. How often do all three miss?
  choices: ["Less than one time in three", "Two times in three", "About half of the time"]
  answer: Less than one time in three
  why: Two thirds of two thirds of two thirds is about 30%.
- ask: Why can you call with a strong draw more often when several others have called?
  choices: ["The pot gives you a better price", "They won't raise", "Your draw comes in more often with more players"]
  answer: The pot gives you a better price
  why: Your chance of hitting doesn't change. What you win does.
- ask: You have middle pair in a five-way pot and someone bets half the pot. What do you do?
  choices: [Fold, Call, Raise]
  answer: Fold
  why: Against one opponent it's a call. Against a crowd, move it down one step.
- ask: What size suits two pair in a four-way pot?
  choices: [Three quarters of the pot, A quarter of the pot, The minimum]
  answer: Three quarters of the pot
  why: Many hands will call, and many could beat you with one card.
- ask: You're second to act with top pair, and three players are behind you. The first player bets. What worries you?
  choices: ["Any of the three could have a better hand or raise", "You aren't allowed to raise from the middle", "Nothing. Top pair is strong enough to go all in here"]
  answer: Any of the three could have a better hand or raise
  why: In the middle you need a stronger hand than you would as the last to act.
- ask: Aces get four callers. What's true?
  choices: ["They win less often, but more money on average", "They become a hand you should usually fold on the flop", "They win just as often as against one player"]
  answer: "They win less often, but more money on average"
  why: You're still the favorite, and everyone else is putting in money with worse.
```
