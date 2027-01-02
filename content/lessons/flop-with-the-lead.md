---
intro: You raised, someone called, and the flop has nothing to do with your hand. You'll be here more often than anywhere else after the flop, so it gets a day to itself.
---
## Having the lead

When you raise before the flop, you've told everyone you have something good. On the flop, they expect you to bet. That expectation is called the **lead**, and it's worth money.

It's worth money because of a number you already know: two unpaired cards miss about two flops out of three. So most of the time, the caller has nothing much. If you bet, they fold a lot of hands that might have beaten you later.

A flop bet from the player who raised is called a **continuation bet**, or **c-bet**. You're continuing the story you started.

```hand
ask: You raised with A♠ K♦ and one player called. The flop is 9♣ 6♦ 2♥, which misses you. Why might a bet still work?
choices: [They probably missed too, They must have a nine, AK can't lose]
answer: They probably missed too
why: Two unpaired cards miss about two flops in three. They have to have something to call.
```

## When to c-bet

Three things decide it. In order of importance:

**1. How many opponents?** One player misses two times out of three. But with three players, it's likely that at least one of them hit. Against **one** opponent, c-bet often. Against **two**, be choosier. Against **three or more**, bet only when you have a real hand or a big draw.

**2. Whose flop is it?** From two days ago: high cards suit you, low connected cards suit them. On K 7 2, bet most of the time. On 8 7 6, slow down.

**3. What do you have?** Even when you miss, some misses are better than others. Two overcards, or a draw, can still improve if you're called. A hand like 5♣ 5♦ on A K Q has almost nowhere to go.

```hand
ask: You raised and only the big blind called. They check.
hole: Ah Qc
board: Ks 7d 2c
facts: {Pot: $17, Opponents: One}
choices: [Bet $6, Bet $17, Check and give up]
answer: Bet $6
why: One opponent, a king-high flop that suits you, and no draws. A small bet is enough to make most missed hands fold.
verify: play 3 BTN f f f f f f r8 f c k
```

```hand
ask: Same cards, different flop, and four players called your raise.
hole: Ah Qc
board: 9s 8d 7s
facts: {Pot: $40, Opponents: Four}
choices: [Check, Bet $30]
answer: Check
why: This flop is great for the hands that call raises. Out of four players, someone has a piece of it and won't fold.
verify: play 3 BTN f f c c c f r12 f c c c c k k k k
```

## How often, in balanced play

Here's what a computer does when the button raised, the big blind called and then checked. It counts all the hands the button can have:

| Flop | The raiser bets |
| --- | --- |
| K♥ 7♦ 2♣ | {{solved Kh7d2c bets}} |
| Q♠ 7♦ 3♣ | {{solved Qs7d3c bets}} |
| J♣ 8♠ 3♦ | {{solved Jc8s3d bets}} |
| 9♥ 8♥ 3♣ | {{solved 9h8h3c bets}} |
| 8♥ 7♥ 6♣ | {{solved 8h7h6c bets}} |

So: **more than half the time when the flop suits you, about one time in four when it suits them.**

Why does it work at all? A bet of a third of the pot has to succeed {{folds 33 100}} of the time. On K 7 2, even a perfect big blind folds {{solved Kh7d2c folds}}. They don't have enough good hands to do better. On 8 7 6 they fold only {{solved 8h7h6c folds}}.

Now look at **which** hands it bets:

| Your hand | On K♥ 7♦ 2♣ | On J♣ 8♠ 3♦ |
| --- | --- | --- |
| Two pair or better | {{solved Kh7d2c very-strong}} | {{solved Jc8s3d very-strong}} |
| Top pair with a good kicker, overpairs | {{solved Kh7d2c strong}} | {{solved Jc8s3d strong}} |
| Middle pair | {{solved Kh7d2c middle-pair}} | {{solved Jc8s3d middle-pair}} |
| Nothing | {{solved Kh7d2c nothing}} | {{solved Jc8s3d nothing}} |

Two pair or better nearly always bets. On K 7 2, so do the good pairs. On J 8 3 even those check about half the time. Most other hands do both, because betting and checking are worth about the same. So don't worry about getting each weak hand right. Get the **flop** right.

> **Adjust.** Against people who call too much, bet all your good pairs on both flops. Worse hands will pay.

```hand
ask: You raised on the button and the big blind called, then checked. On which flop do you bet least often, counting all the hands you could have?
choices: ["8♥ 7♥ 6♣", "K♥ 7♦ 2♣", "Q♠ 7♦ 3♣"]
answer: "8♥ 7♥ 6♣"
why: They have more straights, sets and two pairs than you do here. Your whole range slows down, good pairs included.
```

## How big

You'll study sizing properly next week. For c-bets, two sizes cover nearly everything:

- **Dry flop: about a third of the pot.** They have something or they don't. A small bet asks the question just as well as a big one, and costs less when it fails.
- **Wet flop: about two thirds.** Now many hands want to stay. Make draws pay, and build the pot when you have it. You bet less often here, so mean it when you do.

On low flops like 8 7 6, where the caller has the straights, keep even your bets small and check a lot.

Use the same size with your good hands and your misses on the same kind of board. If you bet small when you miss and big when you hit, people will work it out.

```hand
ask: You raised and one player called. What size bet suits this flop?
hole: As Ah
board: Jh 10h 6c
facts: {Pot: $20}
choices: ["$7", "$14", "$50"]
answer: "$14"
why: Two hearts and connected cards mean many draws and pairs will call. Charge them about two thirds of the pot.
```

## Two special flops

**A pair on the flop,** like K♥ K♦ 5♣ or 8♣ 8♦ 3♠. Two of the good cards are already on the table, so hardly anyone has anything. On kings, balanced play bets {{solved KhKd5c bets}} of the time, because the raiser holds more kings. On eights it bets {{solved 8c8d3s bets}}. Nearly all of those bets are small.

**Three of one suit,** like K♥ 9♥ 4♥. Someone may have a flush already, and anyone with one high heart wants to stay. Here balanced play bets only {{solved Kh9h4h bets}}. Most of that is strong hands, and hands with a high heart of their own. Everything else checks, even a king with a weak kicker.

```hand
ask: You raised and the big blind called. They check.
hole: As 10c
board: Kh Kd 5c
facts: {Pot: $17, Opponents: One}
choices: [Bet $6, Check]
answer: Bet $6
why: They have a king or a pocket pair now and then. The rest of the time they have nothing, and a small bet is enough to make it fold.
verify: play 4 BTN f f f f f f r8 f c k
```

```hand
ask: Same players, and a flop with three hearts. They check.
hole: Qs 8s
board: Kh 9h 4h
facts: {Pot: $17, Opponents: One}
choices: [Check, Bet $6]
answer: Check
why: No pair, no heart and nothing to improve to. Anyone with a heart or a pair will call, so this isn't a flop to bluff with empty hands.
verify: play 4 BTN f f f f f f r8 f c k
```

## When you hit

If you have top pair with a good kicker or better, you'll usually bet for value, because worse hands will call. Bet bigger on wet boards.

When the flop already allows a straight or a flush, one pair is worth one bet against one opponent. If they call or raise, slow down. Against two or more, just check.

```hand
ask: You raised and three players called. Everyone checks to you.
hole: Kd Qd
board: Kh 9s 4c
facts: {Pot: $49, Opponents: Three}
choices: [Check, Bet $30]
answer: Bet $30
why: You have top pair with a good kicker, and three people who might call with a king, a nine or a pair. Don't let them see the turn for free.
verify: play 2 BTN f f f c c f r12 f c c c k k k
```

## When you miss

You'll miss two times in three as well, so have a plan for it. Sort your misses:

- **Good misses:** flush draws, straight draws, two overcards with one opponent. Bet these. You win when they fold, and when they don't, you can still get there.
- **In between:** one overcard, or nothing much on a flop that suits you. Here a backdoor draw decides it. With three cards to a flush, one turn card in five gives you a reason to bet again. Bet those, and let more of the others go.
- **Poor misses:** no draw, no overcards, several opponents, or a flop that already allows a straight or a flush. Check, and fold if someone bets.

You'll give up a lot, and that's fine. Someone who c-bets every single flop is easy to beat: you just call or raise them. Against more than one opponent, give up much more.

```hand
ask: You raised and one player called. They check.
hole: Kc Jc
board: 10c 5c 2h
facts: {Pot: $17, Opponents: One}
choices: [Check, Bet $10]
answer: Bet $10
why: "This is the best kind of miss. They may fold now, and if they call you have nine clubs, plus kings and jacks that may be good."
verify: play 3 BTN f f f f f f r8 f c k
```

```hand
ask: You raised with a small pair and two players called. They both check.
hole: 4c 4d
board: Ah Qs 9s
facts: {Pot: $26, Opponents: Two}
choices: [Check, Bet $15]
answer: Check
why: "Two opponents, a flop full of cards people hold, and a hand with two outs. Better hands won't fold. Let it go."
verify: play 3 BTN f f f f f f r8 c c k k
```

## In position and out of position

If they check to you, you have a free choice: bet, or take a free card. That's position doing its work.

If you're first to act, it's harder. You have to decide before knowing anything. So bet your good hands and your good draws, and check more of the rest. On K 7 2, balanced play bets {{solved Kh7d2c bets first}} out of position instead of {{solved Kh7d2c bets}}. It's the cost of the seat, and it's why you raised fewer hands from there.

Some of those checks are strong hands, on purpose. If you only ever checked when you'd missed, a good opponent would bet every time you did. Here's how often balanced play bets two pair or better on the same flop:

| Flop | You act last | You act first |
| --- | --- | --- |
| K♥ 7♦ 2♣ | {{solved Kh7d2c very-strong}} | {{solved Kh7d2c very-strong first}} |
| J♥ 8♥ 3♣ | {{solved Jh8h3c very-strong}} | {{solved Jh8h3c very-strong first}} |

Acting last, a check gives up a whole street of betting. Acting first, it doesn't have to: they may bet, and then you can call or raise.

> **Adjust.** This only matters against someone who attacks your checks. Most people don't. They call, so keep betting your strong hands.

```hand
ask: You raised from the cutoff and a strong, aggressive player called on the button. You're first to act on the flop with top pair and the best kicker. What does balanced play do?
hole: Ac Kd
board: Kh 7d 2c
facts: {Pot: $19}
choices: ["Sometimes bet and sometimes check", "Always bet, because you have a strong hand", "Always check, because you're out of position"]
answer: Sometimes bet and sometimes check
why: "Both are worth about the same here. Checking this hand now and then is what stops them from betting every time you check."
```

If someone else made the last raise before the flop, check and let them act.

## When they raise your c-bet

Most people raise a flop bet only with two pair, a set or a big draw. So:

- With **nothing**, fold. The bluff didn't work, and it only cost a small bet.
- With **one pair**, slow down. Call once if the price is good, and be ready to let it go.
- With **two pair or better**, keep building the pot.

> **Adjust.** A balanced big blind raises a small bet about one time in seven, and some of those are bluffs with draws. Against a player like that, don't fold top pair to the first raise. Against a quiet one, do.

```hand
ask: You c-bet $8 into $19 with nothing, and a quiet player raises to $28.
hole: Ac Jd
board: 9h 5c 3s
facts: {To call: $20}
choices: [Fold, Call $20, Raise to $70]
answer: Fold
why: Your bet was a small investment in them having nothing. They have something. Lose the $8 and move on.
```

> **Common mistake.** Betting the flop, getting called, and then checking the turn and river with top pair because "they called, so they must have something". They do have something. It's usually worse than yours. Tomorrow's lesson looks at it from their side.

```worked
title: A c-bet that takes it down later
you: CO
hole: Ad Js
board: Kd 8s 3h Jh 5c
shows: {BB: 9c 8c}
level: 3
steps:
  - play: f f f f f
    say: "It's folded to you in the cutoff with A♦ J♠."
  - you: r8
    ask: Raise or fold?
    choices: [Fold, Raise to $8]
    answer: Raise to $8
    why: AJ offsuit is a raise from every seat when you're first in.
  - play: f f c
    say: "The big blind calls. The flop is K♦ 8♠ 3♥. The pot is $17."
  - play: k
    say: They check. You missed. Count the reasons to bet.
  - you: r6
    ask: One opponent, a dry king-high flop. What do you do?
    choices: [Check, Bet $6, Bet $17]
    answer: Bet $6
    why: "All three signs are good: one opponent, a flop that suits the raiser, and an ace that can still help. A third of the pot is enough."
  - play: c
    say: "They call. So they have a piece: an eight, a king, or a small pair. The turn is the J♥. The pot is $29."
  - play: k
    say: They check. Now you have second pair with an ace kicker.
  - you: k
    ask: Your miss has turned into a medium hand. Bet or check?
    choices: ["Check, and keep the pot small", "Bet $30, to make sure the draws fold"]
    answer: "Check, and keep the pot small"
    why: "Second pair is worth about one bet for value. Checking keeps the pot small, and makes your hand look weaker than it is."
  - play: k
    say: "The river is the 5♣. They check again. The pot is $29."
  - you: r15
    ask: They've checked twice. What now?
    choices: ["Bet $15: eights and small pairs will call", "Check: nothing worse than a king will ever call"]
    answer: "Bet $15: eights and small pairs will call"
    why: "Someone with a king would usually have bet by now. An eight often calls a modest bet, and you beat it. That's your one bet for value."
  - play: c
    say: "They call."
  - play: ""
    say: "They show 9♣ 8♣ and you win $59. The small flop bet kept you in the lead with nothing, and you were still there when the jack came."
```

```remember
- "Raised before the flop, one opponent, dry or high flop: c-bet about a third of the pot."
- "Wet flop with a hand or a draw: about two thirds."
- "Three or more opponents: bet only with something real."
- "The best misses to bet are draws and overcards. Give up the rest."
- "Against one opponent: bet more than half the time on flops that suit you, one time in four on flops that suit them."
- "One pair on a flop that already allows a straight or flush: one bet at most."
- "First to act against a strong player: check some good hands too, so they can't attack every check."
- "If a quiet player raises your c-bet, believe it."
```

```check
- ask: What is a continuation bet?
  choices: ["A flop bet by the player who raised before the flop", "A bet that follows a bet on the street before", "The first bet on any street after everyone has checked"]
  answer: A flop bet by the player who raised before the flop
  why: You're continuing the story that you have a good hand.
- ask: Why does a c-bet with nothing often work against one opponent?
  choices: ["They miss the flop about two times in three", "They fold any hand that isn't at least two pair", "They're scared of you"]
  answer: They miss the flop about two times in three
  why: Without a pair or a draw, most players give up.
- ask: When is a continuation bet with nothing most likely to work?
  choices: [Against one opponent on a dry board, Against four opponents, On a board with three connected cards]
  answer: Against one opponent on a dry board
  why: One player misses most of the time, and a dry board gives them little to continue with.
- ask: You raised, four players called, and you missed completely. What's best?
  choices: ["Check and give up if someone bets", "Bet a third of the pot, since it's a cheap try", "Bet the full pot, so that all four believe you"]
  answer: Check and give up if someone bets
  why: Somebody nearly always has a piece when four players see the flop.
- ask: About how big is a standard c-bet on K♠ 7♦ 2♣?
  choices: [A third of the pot, The full pot, Twice the pot]
  answer: A third of the pot
  why: There are no draws to charge, and a small bet makes missed hands fold just as well.
- ask: Which flop is worst for a c-bet with a missed A♠ K♠?
  choices: ["8♦ 7♦ 6♣ against three opponents", "Q♥ 7♣ 2♦ against one opponent", "J♣ 4♦ 4♠ against one opponent"]
  answer: "8♦ 7♦ 6♣ against three opponents"
  why: Several opponents and a flop that suits callers. Both signs are bad.
- ask: Which missed hand is best to bet with?
  choices: ["A flush draw with two overcards", "A pair of threes when the flop is A K Q", "Nine high with no draw of any kind"]
  answer: A flush draw with two overcards
  why: It can win now by a fold, or later by improving.
- ask: Why use the same size with good hands and misses on the same kind of board?
  choices: ["So your size doesn't give your hand away", "Smaller bets are always safer than bigger ones", "It makes the pot easier to keep count of"]
  answer: So your size doesn't give your hand away
  why: Small with misses and big with hits is one of the easiest habits to spot.
- ask: You c-bet with top pair and a tight, quiet player raises big. What do they usually have?
  choices: [Two pair or better, Nothing, A small pair]
  answer: Two pair or better
  why: From most players, and above all from a quiet one, a flop raise is a real hand.
- ask: You raised with Q♠ Q♦ and the flop is 9♥ 8♥ 4♣ against two callers. What's a good bet into $25?
  choices: ["$17", "$5", "$75"]
  answer: "$17"
  why: Flush draws, straight draws and nines will call. Make them pay about two thirds of the pot.
- ask: You raised, one player called, and they bet into you before you could act. What changed?
  choices: ["They've shown strength, so you need something to continue", "Nothing. You raised before the flop, so you still have the lead", "They're trying to push you out, so you should always raise"]
  answer: "They've shown strength, so you need something to continue"
  why: Most players check to the raiser. When they don't, take it seriously.
- ask: The button raised and the big blind called. About how often does balanced play c-bet on K♥ 7♦ 2♣?
  choices: [Two times in three, Every time, One time in five]
  answer: Two times in three
  why: The flop suits the raiser, so most hands bet. Always would be easy to beat, and rarely would give up free money.
- ask: And about how often on 8♥ 7♥ 6♣?
  choices: [One time in four, Two times in three, Every time]
  answer: One time in four
  why: The caller has more of the very strong hands here, so the raiser checks most of the time.
- ask: With a weak hand on a good flop, balanced play sometimes bets and sometimes checks. What does that tell you?
  choices: ["Both are worth about the same", "It's guessing", "Bets with weak hands lose money"]
  answer: Both are worth about the same
  why: If one were clearly better, it would always do that. So don't agonize over these.
- ask: You're out of position with a missed hand and no draw. What's usually right?
  choices: [Check, Bet big, Bet small three times]
  answer: Check
  why: You'd be betting without information and with nothing to fall back on.
- ask: You're first to act against a strong player. Why does balanced play check some of its best hands?
  choices: ["So they can't bet every time you check", "To save money when you're beaten", "Because strong hands don't need more money"]
  answer: "So they can't bet every time you check"
  why: If a check always meant weakness, they'd bet and you'd fold. With some strong hands in there, attacking your checks is risky.
- ask: What does the raiser have more of than the caller?
  choices: [Big cards and big pairs, Small pairs and connected cards, Flush draws]
  answer: Big cards and big pairs
  why: That's why ace-high and king-high flops favor the raiser.
- ask: You raised on the button and the big blind called. The flop is Q♠ Q♦ 4♣. How does balanced play treat this flop?
  choices: [It bets often and small, It bets seldom and big, It checks nearly everything]
  answer: It bets often and small
  why: With two queens on the table, hardly anyone has one. A small bet wins the pot from all the hands that missed.
- ask: You raised with A♣ J♣ and missed a flop of K♦ 8♣ 3♠. Your friend missed the same flop with A♥ J♦. Why is yours the better bluff?
  choices: ["A club on the turn gives you a real draw", "Clubs make a higher flush than hearts would", "It isn't. Both of you have ace-jack high"]
  answer: A club on the turn gives you a real draw
  why: You have a backdoor flush draw. About one turn card in five is a club, and then a second bet has two ways to win.
```
