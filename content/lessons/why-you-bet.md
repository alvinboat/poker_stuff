---
intro: There are two good reasons to bet and about a dozen bad ones. Most of the bad ones feel perfectly sensible while you're reaching for your chips.
---
## The question before every bet

Before you put chips in, answer this:

- **What worse hands will call?**
- **What better hands will fold?**

If you can name some worse hands that call, you're betting **for value**. If you can name some better hands that fold, you're betting as a **[[bluff]]**. If the answer to both is "none", don't bet.

Two short questions. The trouble is answering them honestly.

```hand
ask: On the river you have a pair of nines. You think they only call with a pair of tens or better, and fold everything worse. Should you bet?
hole: 9c 9d
board: Kh 10s 4d 6c 2h
facts: {Pot: $40}
choices: [Check, Bet $30]
answer: Check
why: No worse hand calls and no better hand folds, so a bet only loses more when you're behind. Check and hope to win at the showdown.
```

## Betting for value

```diagram
kind: portrait
who: station
```

You want to be called. You're hoping they have a decent hand, and you're asking them to pay for it.

Against most people, this is where the money is, because most people call too much. Take Marge, who has been calling with third pair since dinner. You don't need a clever plan for Marge. You need a better hand than hers and the nerve to keep betting it.

A value bet doesn't have to be a sure thing. On the river it makes money if you win more than half the time **when you're called**. Notice the last three words. It's not enough to be ahead of all their hands. You have to be ahead of the ones that call.

```hand
ask: The river. You raised before the flop and bet twice, and a player who hates folding has called each time. They check.
hole: As Kd
board: Kc 8h 4d 6s 2c
facts: {Pot: $70}
choices: [Check, Bet $50]
answer: Bet $50
why: Weaker kings, eights and small pairs will all call. Checking gives up the most profitable bet of the hand.
verify: play 1 BTN f f f f f f r8 f c k r10 c k r25 c k
```

```hand
ask: You have the best hand you could wish for, a full house, on the river. How should you think about it?
choices: ["How much will they pay?", "How do I hide it?", "Is it safe to bet?"]
answer: "How much will they pay?"
why: "With a hand this strong, the only question is the largest bet a worse hand will call."
```

## Betting as a bluff

You want everyone to fold. Your hand probably can't win if it's called.

Bluffs work because most hands miss. Two unpaired cards make a pair or better on only {{hit 6 50 3}} of flops. So a bet often gets a fold simply because they have nothing.

There's a second reason to bluff. If you only ever bet strong hands, people would fold everything else and your strong hands would win small pots. Once you bluff some of the time, they have to call some of the time, and then your good hands get paid. In balanced play the two need each other.

But a bluff needs someone who can fold. That's why it works against careful players and fails against callers. All of Week 3's bluffing day is about choosing the right moments. For now, two rules:

1. Don't bluff a player who calls everything.
2. Don't bluff into three or more players.

```hand
ask: Your opponent has called every bet you've seen tonight. You missed your draw. What kind of bet can still make money against them?
choices: ["Only a value bet with a real hand", "A small bluff, because it risks less", "A big bluff, because it scares them more"]
answer: Only a value bet with a real hand
why: A bluff needs a fold. This player doesn't fold. Wait for a good hand and let them call that.
```

## Protection

Suppose you have a good hand that isn't safe yet, on a board with a flush draw. If you check, someone with nine outs gets a free card, and beats you {{outs 9 47 1}} of the time for nothing.

If you bet two thirds of the pot, they have to pay more than that chance is worth. Whether they call or fold, you gain.

People call this **protection**, as if it were a third reason. It isn't, really. You're still betting for value, because a draw is a worse hand that calls.

```hand
ask: You flop top pair on a board with two hearts. Why not check to be tricky?
hole: Ad Qc
board: Qh 9h 4s
choices: ["A free card lets draws catch up for nothing", "Top pair is strong enough that you never need to think about draws", "They'd think you're weak"]
answer: A free card lets draws catch up for nothing
why: Worse hands and draws will call a bet now, so make them pay.
```

## Bets that have no reason

These are the four you'll be most tempted by:

- **"To see where I stand."** You bet a medium hand to find out whether they're strong. It's an expensive question. If they raise, you've paid to learn you're beaten. If they fold, they had nothing anyway.
- **"To win it right now."** With a strong hand, this is backwards. You don't want better hands to stay and worse ones to leave.
- **"Because I raised before the flop."** That's sometimes a good reason, as you'll see tomorrow. It isn't automatic.
- **"Because they checked."** A check isn't an invitation. Ask the two questions anyway.

```hand
ask: You have a pair of eights on this board. One opponent checks. You're thinking of betting "to see where you stand". What would it achieve?
hole: 8c 8d
board: Ks Jd 5h
facts: {Pot: $25}
choices: ["Worse hands fold and better hands call", "Better hands fold, so you win a pot you were losing", "Worse hands call, so the pot grows while you're ahead"]
answer: Worse hands fold and better hands call
why: Kings and jacks stay, and everything you beat leaves. You'd rather check and see if you can win a small pot.
```

## The three kinds of hand

Put this together and every hand falls into one of three groups:

| Your hand | What to do | Why |
| --- | --- | --- |
| **Strong** | Bet | Worse hands will call |
| **Medium** | Usually check | A bet folds out worse and gets called by better |
| **Weak** | Give up, or bluff | It can't win at a showdown |

The middle row is the one people fight. Most beginners bet their medium hands, to find out, and check their strong ones, to be sneaky. Do it the other way round.

Betting the top and the bottom of your range and checking the middle is called betting a **polarized** range. It's how balanced play makes its big bets. With a small bet, the middle can join in more often, because it risks so little. You'll see that tomorrow.

Medium hands still win money. They win small pots at the showdown, and they catch bluffs. They just don't want the pot to grow.

```hand
ask: You have second pair on the turn. Your opponent checks. Which group is your hand in?
hole: 10c 9c
board: Ks 10d 5h 3c
facts: {Pot: $36}
choices: ["Medium: check", "Strong: bet", "Weak: bluff"]
answer: "Medium: check"
why: Kings won't fold, and most hands you beat won't call. Keep the pot small and aim for a cheap showdown.
verify: play 3 BTN f f f f f f r8 f c k r8 c k
```

> **Slow playing.** Checking a very strong hand to trap people is called slow playing. It's usually a mistake. They'll call your bets anyway, so checking just costs you money. Save it for the rare time when the board is dry and you have it so well covered that nobody else can have anything.

```worked
title: Value, value, value
you: HJ
hole: Kh Ks
board: 10h 7c 4d 2s Qc
shows: {CO: Jd 10d}
names: {CO: Marge}
level: 2
steps:
  - play: f f f f
    say: Everyone folds to you in the hijack with two kings.
  - you: r10
    ask: How do you start?
    choices: [Call $2 to trap them, Raise to $10]
    answer: Raise to $10
    why: "At this table people call raises. Worse hands will pay, so it's a value bet, before the flop."
  - play: c f f f
    say: "Marge calls from the cutoff. The flop is 10♥ 7♣ 4♦. The pot is $23. You're first to act."
  - you: r15
    ask: What worse hands will call?
    choices: ["Tens, sevens, pairs like nines and eights", "Only an ace, and that isn't worse", "None, so check and hope to win at the end"]
    answer: "Tens, sevens, pairs like nines and eights"
    why: "You can name plenty. That makes it a value bet. The only hands ahead of you are sets, two pair and aces."
  - play: c
    say: "Marge calls. The turn is the 2♠, a blank. The pot is $53."
  - you: r35
    ask: Same question.
    choices: [Check, Bet $35]
    answer: Bet $35
    why: "A deuce helps nobody. Everything she called the flop with is still behind."
  - play: c
    say: "She calls. The river is the Q♣. The pot is $123."
  - you: r65
    ask: "The queen is higher than her tens. Does it hurt you?"
    choices: ["Only against a queen, which is unlikely. Bet $65", "Yes, she often has a queen here. Check and fold to a bet"]
    answer: "Only against a queen, which is unlikely. Bet $65"
    why: "What would call the flop and turn with a queen? Very little. A pair of tens will grumble and call one more time."
  - play: c
    say: "Marge calls and shows J♦ 10♦. You win $253. You had the same reason for every bet, and each time you could have named the hands that would pay you."
```

```remember
- "Before every bet: what worse hands call? What better hands fold? If neither, check."
- "Strong hands bet. Medium hands check. Weak hands give up or bluff."
- "On the river, bet for value if you win more than half the time **when called**."
- "Never bet to see where you stand."
- "Bluffs get your good hands paid, and good hands make your bluffs believable. Against someone who never folds, drop the bluffs."
```

```check
- ask: Why does balanced play include some bluffs?
  choices: [So people can't fold every time you bet, Because bluffs win more than good hands, To look unpredictable]
  answer: So people can't fold every time you bet
  why: If you only bet strong hands, nobody would pay them off. Some bluffs mean they have to call sometimes.
- ask: What is a polarized betting range?
  choices: ["Strong hands and bluffs with nothing between", "Mostly medium hands, betting to protect themselves", "Every hand you hold, always for the same size"]
  answer: Strong hands and bluffs with nothing between
  why: The middle checks, because a big bet folds out worse hands and gets called by better ones.
- ask: What makes a bet a value bet?
  choices: [Worse hands will call, Better hands will fold, You have at least a pair]
  answer: Worse hands will call
  why: The point is to be paid by hands you beat.
- ask: On the river, better hands always call and worse hands always fold. What do you do with a medium hand?
  choices: [Check, Bet small, Bet big]
  answer: Check
  why: Neither reason to bet applies.
- ask: You flop top pair with a good kicker against a player who calls a lot. What's your plan?
  choices: ["Bet the flop and turn, and often the river", "Check every street, so they never know what you have", "Bet once and stop"]
  answer: "Bet the flop and turn, and often the river"
  why: They'll pay you with weaker pairs on every street.
- ask: You have a full house on the river. They'll call with any pair. What kind of bet is this?
  choices: [A value bet, A bluff, A protection bet]
  answer: A value bet
  why: Worse hands call, and that's how you get paid.
- ask: You have nothing on the river, and they'll fold most hands that beat you. What kind of bet is this?
  choices: [A bluff, A value bet, Protection]
  answer: A bluff
  why: You want better hands to fold. If they call, you lose.
- ask: On the river, how often do you need to win when called for a value bet to make money?
  choices: [More than half the time, Every time, One time in four]
  answer: More than half the time
  why: When they call, you risk the same amount you can win.
- ask: Two unpaired cards improve to a pair or better on about how many flops?
  choices: [One in three, One in two, One in ten]
  answer: One in three
  why: That's why a flop bet against one player works so often.
- ask: '"I bet to see where I was." What''s wrong with that?'
  choices: ["It pays to learn what a check would tell you cheaper", "Nothing. Information is worth paying for when you aren't sure", "It should have been a bigger bet, so the answer is clearer"]
  answer: It pays to learn what a check would tell you cheaper
  why: Worse hands fold, better hands stay, and you've made the pot bigger with a medium hand.
- ask: Which hand wants a small pot?
  choices: [Second pair, A set, The nuts]
  answer: Second pair
  why: Medium hands win small pots and lose big ones.
- ask: You have a set on a dry flop against a player who calls everything. What's best?
  choices: [Bet, Check to trap them, Go all in at once]
  answer: Bet
  why: They'll call anyway. Every check is a bet they would have paid.
- ask: What does protection mean?
  choices: ["Betting so draws have to pay for the next card", "Putting a chip on your cards so they can't be folded by mistake", "Folding a good hand before it costs you a lot"]
  answer: Betting so draws have to pay for the next card
  why: It's really a kind of value bet, because the draw is a worse hand that calls.
- ask: Against which player should you almost never bluff?
  choices: [One who calls too much, One who folds a lot, One you've never seen]
  answer: One who calls too much
  why: A bluff only works if they fold.
- ask: What do beginners most often do wrong with medium and strong hands?
  choices: ["Bet the medium ones and check the strong ones", "Bet the strong ones and check the medium ones", "Bet both of them much too big"]
  answer: Bet the medium ones and check the strong ones
  why: It feels clever to hide strength and test weakness. It costs money both ways.
- ask: You're thinking of a river bet. You can name three worse hands that would call and one better hand that would. What do you do?
  choices: [Bet, Check]
  answer: Bet
  why: If the worse ones are about as common as the better one, you win most of the time when called.
```
