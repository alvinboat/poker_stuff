---
intro: In films, the hero bluffs with nothing at all and stares. At a real table the good bluffs are mostly flush draws, aimed at somebody who knows how to fold.
---
## What a bluff has to do

A bluff wins only when everyone folds. So it comes down to one number: how often do they need to fold?

**Your bet ÷ (the pot + your bet).**

| Your bluff | They must fold |
| --- | --- |
| A third of the pot | {{folds 33 100}} |
| Half the pot | {{folds 50 100}} |
| Two thirds | {{folds 67 100}} |
| The full pot | {{folds 100 100}} |
| Twice the pot | {{folds 200 100}} |

A small bluff doesn't need to work often. A big one has to work most of the time.

```hand
ask: The pot is $60 and you bluff $30. How often must they fold for the bluff to break even?
facts: {Pot: $60, Your bet: $30}
choices: ["{{folds 30 60}}", "50%", "20%"]
answer: "{{folds 30 60}}"
why: You risk $30 to win $60. 30 ÷ 90 is one third.
```

## Which hands to bluff with

You've already met the numbers: with a full-pot bet on the river, about one bluff for every two good hands. So you can't bluff with everything that missed. Pick the best ones:

1. **Hands that can't win by checking.** Nine high never wins a showdown. A small pair or ace high sometimes does, so check those.
2. **On the flop and turn, hands that can improve.** More on those below.
3. **On the river, hands that block their calls.** If three hearts are out and you hold the A♥ with nothing else, they can't have the best flush. So they'll find it harder to call.
4. **Hands that don't block their folds.** You want them to have the draw that missed. If you hold two of its cards yourself, that's less likely.

The last two are small effects. Use them to choose between two possible bluffs, never as the reason to make one.

```hand
ask: You bet the flop and turn, and the river is a blank. You want one of these hands as a bluff. Which one?
board: Ks 9h 4s 7d 2c
choices: ["Q♥ J♥", "A♠ 9♣", "K♦ 10♦"]
answer: "Q♥ J♥"
why: Queen high can't win by checking. The pair of nines sometimes does, and the kings are a value bet. And you don't hold a spade, so they can have the spade draw that missed.
```

## Who are you bluffing?

The baseline bluffs everyone equally. You don't have to, and here the adjustment matters more than anywhere else.

Many people came to play, and folding isn't playing. Marge calls with second pair, third pair, ace high. She folds about one time in five, and no normal bluff makes money against that.

So before any big bluff, ask: **have I seen this person fold a decent hand?** If you've seen the opposite, don't. If you don't know yet, stay near the baseline and choose your hands well.

```hand
ask: You missed your draw. A player who has called every bet tonight, down to third pair, checks to you on the river. The pot is $50. What do you do?
facts: {Pot: $50}
choices: [Check and give up, Bet $40 as a bluff, Bet $150 as a bluff]
answer: Check and give up
why: The bet needs folds and this player doesn't make them. A bigger bluff only loses more.
```

Good targets are players who:

- have folded to bets on the turn or river before
- are tight, and careful with their money
- have shown weakness in this hand, by checking when they'd usually bet

And there should be just **one** of them. Two opponents have to fold at the same time, and that's much rarer than it sounds. If each folds half the time, both fold only one time in four.

## Semi-bluffs: the best kind

A **semi-bluff** is a bet with a hand that isn't good yet, but can become good. Usually it's a flush draw or an open-ended straight draw.

It can win two ways:

1. They fold now.
2. They call, and you hit.

The second one counts for a lot. A flush draw on the flop gets there {{outs 9 47 2}} of the time by the river. So even if the bluff "fails", you're often still winning the pot.

What you gain from the chance that they fold is called **fold equity**. It adds to the equity you have when they call, so a semi-bluff needs far fewer folds than a pure one. Take a $30 bet into $40 on the turn:

| Your hand | They must fold |
| --- | --- |
| Nothing | {{folds 30 40}} |
| A flush draw, nine outs | {{semi 30 40 9}} |

```more
title: the sums behind it
text: |
  When they call, you win the $70 that isn't yours about {{outs 9 46 1}} of the time, and lose your $30 otherwise. That averages out to losing about $10.

  When they fold, you win $40. So one fold pays for four calls, and the bet breaks even if they fold about one time in five.

  But checking isn't worth nothing with a draw. You see the river for free and win $40 about one time in five, which is worth $8. To beat that, the bet needs them to fold a little more than one time in three. Against someone who never folds, take the free card.
```

```hand
ask: One opponent checks to you. You raised before the flop.
hole: Ah 8h
board: Kh 7h 3c
facts: {Pot: $25}
choices: [Bet $15, Check and give up]
answer: Bet $15
why: They may fold, and if they call you still have nine hearts, plus an ace that might be good.
verify: play 3 BTN f f f f f f r12 f c k
```

Most of your bluffs should be semi-bluffs on the flop and turn. If you follow only that rule, you'll already bluff better than most of the table.

## Tell a story that makes sense

Every bet you make tells them something about your hand. A good bluff is the last line of a story they already believe.

You raised before the flop, bet a K 8 3 flop, and bet again when an ace came. That story says "I have an ace or a king". It's believable, because you'd play a real ace exactly like that.

But if you check the flop, check the turn, and then bet big on a river that changes nothing, what hand are you supposed to have? They may not think it through in words, but they'll feel it, and call.

Test: **would I play my good hands this way?** If yes, the bluff is believable. If no, don't.

> *The deuce.* Jack Straus, the story goes, once raised with 7 2, the worst hand there is. The flop came 7 3 3, he bet, and an opponent with a big pair raised him hard. He called. The turn was a 2, no help at all, and Straus bet a fortune. Then he offered to show either one of his cards for $25. The opponent paid, pointed, and got the deuce. Why would anyone sell that? It had to be a pair of deuces, and a full house. The big pair was folded.

```hand
ask: You raised before the flop and bet the flop. Which turn card makes a second bluff most believable?
board: 9c 6d 2h
choices: ["A♠", "2♠", "7♦"]
answer: "A♠"
why: You'd often have an ace after raising. The two changes nothing, and the seven helps the hands that call.
```

## River bluffs

On the river, there are no outs left. A bluff has only one way to win. So be strict:

1. You can't win by checking.
2. There's one opponent, and nothing says they never fold.
3. Your story makes sense: you could have strong hands here, and you'd bet them this way.

Then bet the size you'd use with those strong hands.

```hand
ask: You bet a flush draw on the flop and turn against one tight player, who called both. The river misses you. They check. The pot is $80. They seldom call a third bet without a strong hand. What now?
hole: 9s 8s
board: As Ks 5d 3h Qh
facts: {Pot: $80, Opponent: "Tight, folds to big bets"}
choices: [Bet $55 as a bluff, Check and hope nine high wins, Bet $5]
answer: Bet $55 as a bluff
why: "You can't win by checking. One tight opponent, and you've told the story of an ace the whole way. The queen helps the story too: it completes J 10. You need folds {{folds 55 80}} of the time, and this player gives you more than that."
```

```hand
ask: Same cards and board, but two players called both of your bets, and one of them never folds. What now?
hole: 9s 8s
board: As Ks 5d 3h Qh
facts: {Pot: $120, Opponents: Two}
choices: [Check and give up, Bet $80 as a bluff]
answer: Check and give up
why: Both would have to fold, and one of them doesn't. Good players give up lots of pots like this one.
```

## Bluffs to stay away from

- **Into three or more players.** Somebody has something.
- **Because you're losing** and want it back quickly.
- **Because you've already bet twice.** That money's gone. Each bet needs its own reason.
- **To show them.** There's no prize, and once they've seen a bluff, they'll call you more.

That last one has a use, though. If you do get caught bluffing, don't be embarrassed. Players will call you more for the next hour. Just value bet them.

> **Adjust.** Against someone who folds too much, bluff more than the baseline, with weaker hands too. Against someone who calls too much, cut your bluffs to almost none and bet your good hands bigger. Only a player who does neither needs the exact balance.

```worked
title: A semi-bluff with two ways to win
you: BTN
hole: Ad 5d
board: Kd 9d 4s 7c 2h
shows: {BB: 10h 9s}
names: {BB: Len}
level: 4
steps:
  - play: f f f f f f
    say: "It's folded to you on the button with A♦ 5♦."
  - you: r8
    ask: A suited ace in the best seat.
    choices: [Fold, Raise to $8]
    answer: Raise to $8
    why: "It often wins the blinds, and it can make the best possible flush."
  - play: f c k
    say: "Len calls from the big blind. He's been playing carefully and has folded to several big bets. The flop is K♦ 9♦ 4♠. The pot is $17 and he checks."
  - you: r12
    ask: You have nothing yet. Why bet?
    choices: ["He may fold, and nine diamonds make the best flush", "To find out whether he really has a pair or better", "There's no good reason to bet, so just check behind"]
    answer: "He may fold, and nine diamonds make the best flush"
    why: "That's a semi-bluff. The king also suits your story."
  - play: c k
    say: "He calls. The turn is the 7♣. The pot is $41. He checks again."
  - you: r28
    ask: Bet again?
    choices: ["Bet $28", "Check"]
    answer: "Bet $28"
    why: "You need folds {{folds 28 41}} of the time by pure math, but you also have nine diamonds and three aces when he calls. Len with a pair of nines will hate this. Checking to see the river for free would also be fine."
  - play: f
    say: "Len thinks for a while, shows you a nine and folds it. You win the pot with ace high. Four things made it work: one opponent, somebody who can fold, a story about a king, and outs in case he called."
```

```remember
- "A half-pot bluff has to work one time in three. A full-pot bluff, half the time."
- "Choose bluffs that can't win by checking. Early on, draws. On the river, hands that block their calls."
- "If they never fold, never bluff. If they fold too much, bluff more."
- "Most bluffs should be semi-bluffs: a fold now, or a hand later."
- "One opponent. Never into three."
- "Would I play a real hand like this? If not, they won't believe it."
```

```check
- ask: What is a semi-bluff?
  choices: ["A bet with a hand that can still improve", "A bluff with about half the usual bet", "A bluff made before the flop comes"]
  answer: A bet with a hand that can still improve
  why: It can win right away or later, which makes it the best kind of bluff.
- ask: You bluff the size of the pot. How often must it work to break even?
  choices: ["{{folds 100 100}}", "33%", "67%"]
  answer: "{{folds 100 100}}"
  why: You risk as much as you can win.
- ask: Against whom should you almost never bluff?
  choices: [A player who calls too much, A tight player, Someone who just folded twice]
  answer: A player who calls too much
  why: A bluff earns money only when they fold.
- ask: Which hand is the best semi-bluff on Q♠ 8♠ 3♦?
  choices: ["J♠ 10♠", "7♥ 7♣", "A♦ 4♣"]
  answer: "J♠ 10♠"
  why: It has a flush draw and an inside straight draw. The others have little to improve to.
- ask: Four players are still in and you missed. Should you bluff?
  choices: ["No", "Yes", "Only if the pot is big"]
  answer: "No"
  why: All of them would have to fold, and one of them usually has something.
- ask: You bluff $20 into a $40 pot. How often must it work?
  choices: ["{{folds 20 40}}", "50%", "25%"]
  answer: "{{folds 20 40}}"
  why: 20 ÷ (40 + 20) is one third.
- ask: The river misses everyone's draws. Which hand is the best bluff?
  choices: ["One that can't win a showdown", "Second pair, since it's weak", "Ace high"]
  answer: One that can't win a showdown
  why: The others win some pots by checking. A bluff throws that away.
- ask: The spade draw missed. Why is a bluff with two spades in your own hand a little worse?
  choices: ["They're less likely to have a missed draw that folds", "They're more likely to have a flush and call", "They'll guess from your bet that you missed"]
  answer: "They're less likely to have a missed draw that folds"
  why: You want them to hold the hands that give up. Your two spades make those rarer.
- ask: You checked the flop and turn, and nothing scary has come. Why is a big river bluff hard to believe?
  choices: ["A strong hand would usually have bet earlier", "People almost never fold on the river, whatever the story is", "A big bet on the river always means that someone is bluffing"]
  answer: A strong hand would usually have bet earlier
  why: Your story doesn't fit together, so they'll call more.
- ask: Two opponents each fold half the time. How often does a bluff get past both?
  choices: ["One time in four", "Half the time", "Every time"]
  answer: "One time in four"
  why: Half of a half. That's why you bluff one player, not two.
- ask: You've bet the flop and turn as a bluff. The river changes nothing. Which is the worst reason to bet again?
  choices: ["You've already put in two bets", "They look like they're ready to fold now", "Your hand can't win by checking"]
  answer: You've already put in two bets
  why: That money's gone. The third bet has to make sense on its own.
- ask: You got caught bluffing. What will probably happen over the next hour?
  choices: ["They'll call you more, so bet your good hands", "They'll be embarrassed for you and fold more, so bluff again", "Nothing will change"]
  answer: "They'll call you more, so bet your good hands"
  why: Being seen to bluff gets your value bets paid.
- ask: Which river spot is best for a bluff?
  choices: ["One tight opponent, and a scary card you could have", "Two callers, and a card that changes nothing", "One player who never folds, and a very big pot"]
  answer: "One tight opponent, and a scary card you could have"
  why: They can fold, and your story makes sense.
- ask: You have a weak pair that might win if everyone checks. Should you turn it into a bluff?
  choices: [Usually not, Always, Only with a small bet]
  answer: Usually not
  why: A hand that can win a showdown doesn't need to bluff. Use the ones that can't win any other way.
- ask: A flush draw on the flop bets, and gets called. About how often will it get there by the river?
  choices: ["{{outs 9 47 2}}", "20%", "50%"]
  answer: "{{outs 9 47 2}}"
  why: That's why a called semi-bluff isn't a disaster.
- ask: Why does a bet with a flush draw need fewer folds than a bet with nothing?
  choices: ["You still win sometimes when they call", "A flush draw looks scarier to the other players", "You can bet less with a draw than with nothing"]
  answer: You still win sometimes when they call
  why: The outs pay part of the bill. With nine outs on the turn, a three-quarter-pot bet needs about half as many folds.
```
