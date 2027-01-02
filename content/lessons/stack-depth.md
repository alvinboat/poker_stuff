---
intro: A pair of queens is worth everything you own against one player and a fold against the next. Before you look at the queens again, look at their chips.
---
## Only the smaller stack counts

If you have $400 and they have $60, how much can you win or lose in this hand? $60. Your other $340 might as well be in your pocket.

That number, the smaller of the two stacks, is called the **effective stack**. Look at it before you play a hand, and again on the flop. Most people never look at all.

```hand
ask: You have $350. The only other player in the hand has $90. What's the effective stack?
choices: ["$90", "$350", "$260"]
answer: "$90"
why: Neither of you can lose more than $90 to the other.
```

It's easier to think in big blinds. At $1/$2, $200 is 100 big blinds. At $1/$3, $300 is.

| Effective stack | Name | At $1/$2 |
| --- | --- | --- |
| Up to 30 big blinds | Short | Up to $60 |
| 30 to 70 | Medium | $60 to $140 |
| 70 to 150 | Normal | $140 to $300 |
| More than 150 | Deep | Over $300 |

## Short stacks: play big cards

Against someone with $50, there isn't room for a long hand. You raise to $10, they call, you bet the flop, and they're all in.

So the hands that change are the ones that need money behind:

- **Small pairs and suited connectors go down.** They hit seldom, and there isn't enough to win when they do.
- **Big cards and big pairs go up.** Top pair is enough to go all in with, because it only has to beat one more bet.

**If the short stack is yours,** plan before the flop. When a normal re-raise would take more than about a third of your chips, go all in instead. You couldn't fold after putting that much in, and all in gives them one more chance to fold.

```hand
ask: You're down to $50. The cutoff raises to $8 and everyone folds to you on the button.
hole: As Kh
facts: {Your stack: $50, Raise from: Cutoff}
choices: [All in for $50, "Raise to $24, and fold if they go all in", Call $8]
answer: All in for $50
why: "A raise to $24 is half your stack, and with AK you'd never fold after that. So put it all in now. They may fold, and when they call, you see all five cards."
```

```hand
ask: A player with $36 left raises to $8. Everyone else has folded.
hole: 6s 5s
facts: {Your seat: Button, Their stack: $36}
choices: [Fold, Call $8, Raise to $24]
answer: Fold
why: You need a big win on the rare times you hit, and there's only $36 to be had.
```

```hand
ask: A player started the hand with $44. You raised with A♣ K♦, they called, and the flop gives you top pair. The pot is $20 and they have $35 left. How should you see your hand?
hole: Ac Kd
board: Ks 9h 4d
facts: {Pot: $20, They have left: $35}
choices: ["Good enough to get all the money in", "Good for one small bet and no more", "A hand to check, and fold to a bet"]
answer: Good enough to get all the money in
why: There's less than two pots left to bet. With so little behind, top pair is a strong hand.
```

> *A chip and a chair.* The way it's usually told, Jack Straus, the man who sold his opponent a look at the deuce, pushed in his chips at the 1982 World Series and lost. He was getting up to leave when one chip turned up that he'd missed. He had never said "all in", so he was still in the tournament, and he went on to win it. In a cash game you don't need the miracle. You can just buy more chips.

## Compare the stack with the pot

Here's a simple tool that good players use on every flop. Divide the effective stack by the pot. It's called the **stack-to-pot ratio**, or SPR, and it tells you how strong a hand you need to put everything in.

| Stack ÷ pot | Happy to go all in with |
| --- | --- |
| Under 3 | Top pair or better |
| 3 to 7 | A strong overpair or two pair |
| Over 7 | A set or better, on most boards |

In a normal raised pot at $1/$2, the pot is about $18 and you have $190 behind. That's an SPR of about 10. So one pair isn't a hand to go broke with. Last week that was a rule to take on trust. This is where it comes from.

In a **re-raised** pot, everything changes. The pot might be $55, with $170 behind. That's an SPR of 3. Now an overpair is happy to get it all in.

```hand
ask: You re-raised with these and got one call. The pot is $57 and you both have $172 left. They bet $40. How do you feel about your hand?
hole: Qh Qs
board: 9c 6d 2s
facts: {Pot before the bet: $57, Left behind: $172}
choices: [Ready to put all the money in, Ready to fold to more betting, Unsure]
answer: Ready to put all the money in
why: The SPR is 3 and you have an overpair on a dry board. They'd play tens, jacks and AK of this kind the same way.
```

```hand
ask: In a normal raised pot, the pot is $17 and you both have $192. You have the same queens on the same flop. You bet, and a quiet player makes a big raise. Ready to put it all in?
hole: Qh Qs
board: 9c 6d 2s
facts: {Pot before your bet: $17, Left behind: $192}
choices: ["No, the stack is 11 times the pot", "Yes, an overpair is worth it on any flop"]
answer: "No, the stack is 11 times the pot"
why: There's far more money to lose than to win. To get $192 in, a quiet player needs a set or two pair.
```

Same queens, same flop, and three times as much money to lose behind them.

## Betting the flop after you re-raised

The cards behind the betting change as well. You re-raised with big pairs and big cards, and they only called, so they rarely have aces or kings. On most flops your range is the better one, and balanced play bets much more often than in a normal pot:

| Flop | You raised | You re-raised |
| --- | --- | --- |
| K 7 2, no draws | {{solved Kh7d2c bets}} | {{solved Kh7d2c bets re-raised}} |
| J 8 3, flush draw | {{solved Jh8h3c bets}} | {{solved Jh8h3c bets re-raised}} |
| 9 8 6, straight draws | {{solved 9c8d6s bets}} | {{solved 9c8d6s bets re-raised}} |

**A third of the pot is enough.** Many of their hands have missed, and a small bet makes them fold without risking much. You can bet bigger on the turn with your good ones. Only on low, connected flops do you stay careful, and check more often than not. Those suit the pairs and suited cards that called you.

If you're the one who called the re-raise, turn it around. Fold more on an ace or king, and fight back on low flops.

```hand
ask: The cutoff raised to $8, you re-raised to $24 on the button, and they called. They check the flop.
hole: As Qs
board: Kd 7c 2h
facts: {Pot: $51, Left behind: $176}
choices: [Check, Bet $17, All in for $176]
answer: Bet $17
why: "You missed, but this flop is yours: you have far more kings and aces than they do. A third of the pot risks little, and pairs like eights and nines already have a hard time."
verify: play 4 BTN f f f f f r8 r24 f f c k
```

```hand
ask: You raised to $8 from the cutoff, the button re-raised to $25, and you called. You check, and they bet small.
hole: 10s 10h
board: 8c 6d 3h
facts: {Pot before the bet: $53, Bet to you: $17, Left behind: $175}
choices: [Call $17, Fold]
answer: Call $17
why: "They bet most flops this way, often with AK or AQ that missed, and you beat all of those. On A♦ K♣ 4♠ the same tens would be a fold: that's the flop their hands were waiting for."
verify: play 4 CO f f f f f r8 r25 f f c k r17
```

## Deep stacks: hidden hands and position

With $400 or more behind, the big wins come from hands nobody sees coming.

- **Small pairs and suited connectors go up.** You can win far more than 15 times your call.
- **Suited aces go up.** A flush with the ace can win a whole stack from a smaller flush.
- **Top pair goes down.** It wins small pots and can lose enormous ones.
- **Position matters more.** There are bigger bets to come, and you want to make them last.

```hand
ask: You both have $500. Someone raises to $10 and you're on the button. Which hand goes up the most in value, compared with $100 stacks?
choices: ["5♣ 5♦", "A♠ 10♦", "K♥ J♣"]
answer: "5♣ 5♦"
why: When it hits a set, it can win 50 times the call. The other two mostly make one pair, which is dangerous this deep.
```

## Planning your bets

If you flop a very strong hand, you want all the money in by the river. Bets are a share of the pot, so each one makes the next one bigger. That's why you start on the flop: **if you wait, you run out of streets.** It's also why you raise with a set instead of just calling.

```more
title: how many bets it takes
text: |
  Say the pot is $20 and you have $180. If you bet two thirds of the pot on every street and get called:

  - flop: $13, and the pot is $46
  - turn: $31, and the pot is $108
  - river: $72, and the pot is $252

  That's $116 in total. To get all $180 in, you need bigger bets, or a raise somewhere. Betting about 83% of the pot each time does it exactly: $17, then $44, then $119.

  Balanced play often picks its big bets this way: the same share of the pot on each street, so that the last one is all in.
```

```hand
ask: You have a set on the flop. The pot is $20 and you both have $180. You check the flop to be tricky, and so do they. What's the cost?
choices: ["It's now very hard to get all the money in", "Nothing. You'll win just as much by betting big on the river", "You win more, because now they think that you're weak"]
answer: It's now very hard to get all the money in
why: With two streets left and a $20 pot, even full-pot bets get only $80 in.
```

## Your own stack

How much should you sit down with? If you're the better player, more money in play is good for you. At $1/$2, **$200 is a normal buy-in**. When your stack drops below about $120, top it up.

While you're learning, it's also fine to start with $100. Decisions are easier with less behind: fewer big rivers, fewer hard folds. Play good cards and bet them. Move up to a full buy-in when the rest feels easy.

> **At a live table.** You can't always see how much people have. It's fine to ask "how much do you have behind?" You have to keep your own big chips visible in front, too.

```worked
title: Aces in a re-raised pot
you: BTN
hole: Ac As
board: Jd 8c 3s 5h 2d
shows: {CO: Qh Qd}
level: 3
stacks: {CO: 150}
steps:
  - play: f f f f f r8
    say: "The cutoff raises to $8. They started this hand with $150, and you have $200. The effective stack is $150."
  - you: r26
    ask: You have the best hand there is. What now?
    choices: [Call $8 to trap them, Raise to $26, All in for $200]
    answer: Raise to $26
    why: "Three times the raise. You want a bigger pot while they still like their hand."
  - play: f f c
    say: "The blinds fold and the cutoff calls. The pot is $55. They have $124 left. The flop is J♦ 8♣ 3♠."
  - play: k
    say: "They check. Work out the ratio: $124 left, $55 in the pot."
  - you: r30
    ask: What does that ratio of just over 2 tell you?
    choices: ["An overpair is happy to get everything in. Bet", "Careful: one pair is too weak for a pot this big. Check"]
    answer: "An overpair is happy to get everything in. Bet"
    why: "In a normal pot you'd be careful with one pair. Here there are only about two bets left. A bet of $30 now sets up the rest on the turn."
  - play: c k
    say: "They call. The turn is the 5♥. The pot is $115 and they check. They have $94 left."
  - you: r94
    ask: And now?
    choices: ["Bet $94, all they have", "Bet $20", "Check"]
    answer: "Bet $94, all they have"
    why: "Less than one pot is left. Any jack and any pair of nines, tens or queens has to decide right now."
  - play: c
    say: "They call and show two queens. The river is the 2♦ and you win $303. In a normal raised pot, you couldn't have played for this much with one pair. The re-raise before the flop made it possible."
```

```remember
- "Effective stack: the smaller of the two. Check it before you play."
- "Short stacks: big cards and pairs. Deep stacks: small pairs, suited hands, position."
- "Stack ÷ pot under 3: top pair can go all in. Over 7: one pair can't."
- "Re-raised pots are small-ratio pots. Overpairs are strong there, and the re-raiser bets most flops for a third of the pot."
- "With a monster, start building on the flop, or you'll run out of streets."
```

```check
- ask: You have $200 and your opponent has $45. How much can you lose to them in this hand?
  choices: ["$45", "$200", "$155"]
  answer: "$45"
  why: The smaller stack sets the limit.
- ask: What happens to small pairs when stacks are short?
  choices: [They lose value, They gain value, Nothing]
  answer: They lose value
  why: There isn't enough money behind to pay for all the times you miss.
- ask: The pot is $60 and the effective stack is $150. What's the ratio?
  choices: ["2.5", "0.4", "5"]
  answer: "2.5"
  why: 150 ÷ 60. At this ratio, top pair is usually good enough to go all in.
- ask: The pot is $18 and you both have $190. You have one pair, and someone wants to put it all in. What does the ratio of about 10 tell you?
  choices: ["One pair usually isn't enough", "You're committed", "The pot is small, so a call can't hurt"]
  answer: "One pair usually isn't enough"
  why: With that much behind, people who put everything in have two pair or better.
- ask: Why are overpairs stronger in a re-raised pot?
  choices: ["The stacks are small compared with the pot", "The cards on the board are usually lower", "Fewer players are left to draw out on you"]
  answer: The stacks are small compared with the pot
  why: Only one or two bets are left, and worse hands will put them in.
- ask: You re-raised before the flop and got one call. The flop is K♠ 8♦ 3♣ and they check. What does balanced play do most of the time?
  choices: ["Bet about a third of the pot", "Check", "Bet twice the pot to end it there"]
  answer: Bet about a third of the pot
  why: You have more kings, aces and big pairs than someone who only called. A small bet with most of your hands works well.
- ask: With $500 stacks, which hand gains the most?
  choices: ["A pair of fours", "K♠ J♦", "A♣ 9♦"]
  answer: "A pair of fours"
  why: Sets are hidden and can win a whole deep stack.
- ask: How many big blinds is $150 at $1/$3?
  choices: ["50", "150", "75"]
  answer: "50"
  why: 150 ÷ 3.
- ask: You flop a set with $200 behind and $20 in the pot. Why start betting right away?
  choices: ["Bets grow with the pot, so an early bet makes the later ones bigger", "They might lose interest and leave the hand if you wait too long", "A set loses by the river more often than it wins, so end it early"]
  answer: "Bets grow with the pot, so an early bet makes the later ones bigger"
  why: If you skip a street, you usually can't get everything in.
- ask: Someone with $30 goes all in before the flop, and you have A♦ Q♠ on the button. Everyone else folds. What's right against most players?
  choices: [Call, Fold because AQ isn't a pair]
  answer: Call
  why: With 15 big blinds, people put it in with many hands that AQ beats.
- ask: You're new and buy in for $100 instead of $200. What gets easier?
  choices: ["Fewer big decisions on the turn and river", "You can play more hands before the flop", "You lose less when you play badly all night"]
  answer: Fewer big decisions on the turn and river
  why: The money goes in sooner, so there's less room for expensive mistakes.
- ask: A raise to $12, and you have a pair of sixes with position. The raiser has $240, and so do you. Is it a call?
  choices: ["Yes, there's 20 times the call behind", "No, you need at least 40 times the call", "Only if two other players call the raise too"]
  answer: "Yes, there's 20 times the call behind"
  why: About 15 times is the guideline.
- ask: Which hand drops in value when stacks are very deep?
  choices: ["Top pair with a medium kicker", "A small pair like a pair of fours", "A suited ace like A♠ 5♠"]
  answer: Top pair with a medium kicker
  why: It wins small pots, and when a huge pot builds up, it's usually behind.
- ask: Your $200 stack is down to $85 and you're playing well at a good table. What makes sense?
  choices: [Top up to about $200, Keep it short to limit losses, Go home]
  answer: Top up to about $200
  why: If you're the better player, you want enough to win when you have a big hand.
- ask: The pot is $40 on the flop and they have $35 left. You have a flush draw with two overcards. They check. What's a strong play?
  choices: ["Bet enough to put them all in", "Check, and hope the turn is free", "Bet $10, so that you can fold later"]
  answer: Bet enough to put them all in
  why: They may fold, and if they call you're close to even. There are no later bets to worry about.
- ask: You have $45 left and a pair of queens. Someone raises to $10. What's the simplest good play?
  choices: [Go all in, "Raise to $30 and see", Fold]
  answer: Go all in
  why: A normal re-raise would use two thirds of your chips, so you're playing for all of them anyway. All in also gives them a chance to fold.
```
