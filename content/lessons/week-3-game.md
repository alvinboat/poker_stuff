---
intro: "This lesson is about planning ahead: knowing what you'll do on the turn before you bet the flop. After it you play 30 hands at the mixed table."
---
## A plan, not three separate bets

Beginners play one street at a time. They bet the flop, see what happens, and then wonder what to do on the turn.

Before you bet the flop, answer three quick questions:

1. **How many streets of betting is my hand worth?** One, two or three.
2. **Which cards change my mind?** Name the bad ones now, before they come.
3. **What do I do if they raise?**

It takes a moment, and then you aren't inventing things on the river with $100 in the middle.

```hand
ask: You have top pair with a good kicker on this flop. Which turn cards should make you slow down?
hole: Ad Qc
board: Qh 9h 4s
choices: ["A heart or a card like a ten or jack", "A low card like a two or a three", "Another queen, giving you three of them"]
answer: A heart or a card like a ten or jack
why: "Hearts complete the flush, and tens and jacks complete straights and two pairs. If you've thought of it already, you won't freeze when it comes."
```

## How many streets?

It's the same guide you saw in Day 21, now for your own bets:

- **Two pair or better:** three streets, and raise if you can.
- **Top pair with a top kicker, or an overpair:** three normal bets.
- **Top pair with a weak kicker:** two.
- **Second pair:** one.
- **Nothing:** none for value. Bluff with the best of these, and give up with the rest.

Notice how the player changes the number. Against someone who calls everything, add a street. Against someone who only calls with strong hands, take one away.

```hand
ask: You have top pair with a weak kicker, in position against one average player. How many streets do you plan to bet?
hole: Kd 8d
board: Ks 9c 4h
choices: ["Two", "Three big ones", "None"]
answer: "Two"
why: Bet two of the three streets. Which one you skip depends on the cards. Checking the turn is common.
```

## Where does it sit in your range?

One more question makes the plan balanced: **of all the hands I could have here, is this one near the top, in the middle or at the bottom?**

- **Top:** keep betting. Call a big bet.
- **Middle:** keep the pot small. Call a small bet.
- **Bottom:** bluff with the ones that have outs or block their calls. Let the rest go.

The same hand moves around. A pair of nines is near the bottom of your range on A K 9 after you raised under the gun. It's much higher on 9 5 2.

```hand
ask: You raised under the gun and the big blind called. On which flop is a pair of tens nearer the top of your range?
hole: 10c 10d
choices: ["8♠ 5♦ 2♣", "A♠ K♦ 4♣"]
answer: "8♠ 5♦ 2♣"
why: There you beat all your ace-king and ace-queen hands. On the other flop, those have all passed you.
```

## Three hands everybody asks about

Put two players together and sooner or later one of them says "I never know what to do with jacks." These three come up all the time, and each has a plan.

**Jacks and tens.** Before the flop, raise them, even if others have limped. At least one higher card then comes on {{hit 12 50 3}} of flops when you have jacks, and {{hit 16 50 3}} when you have tens. That doesn't make your pair bad. Against one opponent, bet the flop once or call one bet as if nothing had happened, because they've usually missed too. If a second big bet comes from someone who doesn't bluff much, let it go. With two or three opponents and an ace or king out there, check and give up sooner.

**Ace-king that misses.** It misses about two flops in three, like any two cards. On a flop that suits you, bet once, a third of the pot. You have six outs if they call. After that, stop unless the turn helps. What costs people money is calling bets with it, street after street, because it was so pretty before the flop.

**A small pair that doesn't make a set.** That's seven flops out of eight. If you raised, have one opponent and the flop is high and dry, one small bet is fine. If you called, you were there for the set. Check, fold, and don't think about it again.

```hand
ask: You raised with jacks and one sensible player called from the big blind. You bet this flop and they called. The turn is the 2♠. They now bet $45 into $41. What do you do?
hole: Jh Jc
board: Qs 8d 4c 2s
choices: [Fold, Raise all in, "Call, and call the river as well"]
answer: Fold
why: The first bet was right. Now a sensible player has called with a queen on the board and then bet more than the pot. Jacks beat only a bluff here, and sensible players seldom bluff like this. You've lost $20 with the hand, which is about what jacks should lose when a queen comes.
verify: play 3 BTN f f f f f f r8 f c k r12 c r45
```

```hand
ask: You raised with ace-king, the big blind called, and you bet this flop and got called. The turn is the 5♦. They check.
hole: Ac Kh
board: Jd 8s 3c 5d
choices: [Check, Bet $30, Go all in]
answer: Check
why: You've had your one bet. They have something, most likely a pair of jacks or eights, and you have ace high with six outs. Take the free card. Sometimes ace high even wins at the end.
verify: play 3 BTN f f f f f f r8 f c k r6 c k
```

The same kind of plan for every other hand you'll be dealt is on [one page](/guide/hands).

## When it's only the two blinds

Everyone folds, the small blind raises, and you call from the big blind. It's rare at a full table and a regular event at a small one, and for a change you're the one acting last. Neither of you needed much to get here, so a pair is worth more than usual:

| You're in the big blind with | A small bet | A big bet |
| --- | --- | --- |
| Second pair or better | Call. Raise two pair | Call |
| A smaller pair | Call | Call about half the time |
| Ace high | Usually call | Usually fold |
| Less than that | Call with a draw or high cards | Mostly fold |

If they check, bet about half the time: your good pairs, your draws and some of the misses.

In the small blind it's the other way round. You're first to act, against somebody who could have nearly anything and paid to be there. Bet a king-high flop often. On a middling one, like J♣ 8♠ 3♦, balanced play checks more than eight hands in ten, and some of those are two pair or a set.

> **Adjust.** Many small blinds bet when they have something and check when they don't. Against one of them, bet nearly every time they check.

```hand
ask: Everyone folded to the small blind, who raised to $8. You called, and now they bet $11 into $16.
hole: 8h 7h
board: Jc 8s 3d
choices: [Fold, Call $11, Raise to $35]
answer: Call $11
why: Second pair against someone who could have almost anything. The price asks for {{need 27 11}}, and you win more than that. A raise would fold the hands you beat.
verify: play 4 BB f f f f f f f r8 c r11
```

## When the plan breaks

A plan isn't a promise. Change it when you learn something new:

- **They raise, and they never raise.** Your hand just lost a lot of value.
- **The board got worse.** A top pair worth three streets is now worth one.
- **They check twice, and they usually bet.** Your medium hand just got better.

A bad feeling isn't new information. Neither is the size of the pot, or what happened last hand.

```hand
ask: You planned three streets with an overpair. On the turn, a quiet player raises big. What happens to the plan?
choices: ["Stop. Something important changed", "Carry on. Changing it shows weakness"]
answer: Stop. Something important changed
why: This is exactly the new information worth listening to.
```

## Your river checklist

The river has the biggest bets, so give it the most thought:

1. What are the nuts? Did the river complete something?
2. Which of the three kinds is my hand?
3. If I bet, what calls? If they bet, what does the price need?
4. Is this player the type to do what I'm imagining?

```hand
ask: You bet the flop and turn with this hand and one player called twice. They check the river. Go through the checklist.
hole: Ah Jh
board: Jc 8s 3d 5h 2c
facts: {Pot: $75}
choices: [Bet $50, Check]
answer: Bet $50
why: "The nuts are a straight with 6 4, very unlikely. No flush. You have kind 1: worse jacks and eights call. The most common mistake here is to check."
verify: play 3 BTN f f f f f f r8 f c k r10 c k r20 c k
```

```hand
ask: You called with this hand on the flop and turn. The river is another blank, and a quiet player bets $90 into $100 for the third time.
hole: Kc 10c
board: Kd 8h 4s 2c 6d
facts: {Pot before the bet: $100, Bet to you: $90}
choices: [Fold, Call $90, Raise all in]
answer: Fold
why: "You need {{need 190 90}}. A quiet player who bets three times, bigger each time, has KQ or better almost always. You beat only a bluff."
```

## Today's game

Today's table is the mixed table: still plenty of weak players, and one or two decent ones. Compared with the home game, you'll notice:

- your raises before the flop win the blinds more often
- your bluffs work a bit more, and your thin value bets a bit less
- when they put in a lot of money, they have it

Play your normal game. Thirty hands. In the review, pick your **two worst decisions**, and open the lesson each one links to. That's how you should review from now on: two hands, properly, instead of twenty in a hurry.

```worked
title: A plan that changes
you: CO
hole: Ac Kh
board: Kc 9c 5d 2s 8c
shows: {BTN: Qc Jc}
level: 3
steps:
  - play: f f f f f
    say: "It's folded to you in the cutoff with A♣ K♥."
  - you: r8
    ask: Standard?
    choices: [Fold, Raise to $8]
    answer: Raise to $8
    why: AK is a raise from anywhere.
  - play: c f f
    say: "The button calls. The flop is K♣ 9♣ 5♦. The pot is $19. You're first to act. Make a plan before you bet."
  - you: r12
    ask: Which plan fits?
    choices: ["Up to three streets. Slow down on a club, or if they raise big", "One small bet on the flop, then check and call the rest", "Three streets whatever comes, because a plan is a plan"]
    answer: "Up to three streets. Slow down on a club, or if they raise big"
    why: "Top pair, top kicker, one opponent. The flush draw is the main danger, so bet about two thirds and make it pay."
  - play: c
    say: "They call. The turn is the 2♠, a blank. The pot is $43."
  - you: r30
    ask: Does the plan still hold?
    choices: ["Yes. Bet $30", "No. Check"]
    answer: "Yes. Bet $30"
    why: "The deuce missed everybody. Weaker kings, nines and club draws all call. This is the street where draws make their mistake."
  - play: c
    say: "They call. The river is the 8♣. That's the card you named on the flop. The pot is $103."
  - you: k
    ask: What does the plan say?
    choices: ["Check", "Bet $70"]
    answer: "Check"
    why: "The flush is there. Many hands that called twice now beat you. A worse king might call a bet, but there are fewer of those than flushes."
  - play: r65
    say: "They bet $65 into $103."
  - you: f
    ask: The price needs {{need 168 65}}. This player calls more than they bluff.
    choices: ["Fold", "Call $65"]
    answer: "Fold"
    why: "They called twice and bet when the third club came. It's the story of a flush from start to finish. They had Q♣ J♣. You bet when you were ahead, made them pay two bad prices, and lost the minimum. You'd make money playing it this way every time."
```

```remember
- "Before you bet the flop: how many streets, which cards change my mind, what if they raise?"
- "Only the two blinds left? Every pair is worth more. In the big blind, call any small bet with one."
- "New information changes a plan. Feelings don't."
- "Top, middle or bottom of my range? Bet the top, check the middle, bluff some of the bottom."
- "River: the nuts, my kind of hand, what calls, what this player does."
- "Review two hands properly instead of twenty in a hurry."
```

```check
- ask: "Only the two blinds are left. You're in the big blind with the smallest pair on the board, and they bet a third of the pot. What now?"
  choices: [Call, Fold, Raise]
  answer: Call
  why: They raised with a wide range and you're last to act. Any pair is enough against a small bet here.
- ask: When should you decide how many streets your hand is worth?
  choices: [Before you bet the flop, On the river, After they call]
  answer: Before you bet the flop
  why: Then the turn and river are easier, because you've already named the bad cards.
- ask: How many streets is second pair usually worth?
  choices: ["One", "Three", "None"]
  answer: "One"
  why: It beats bluffs and small pairs, and little else that calls twice.
- ask: Which is a good reason to change your plan?
  choices: ["A quiet player suddenly raises", "You lost a big pot on the hand before", "The pot is getting big"]
  answer: A quiet player suddenly raises
  why: That's new information about their hand. The other two aren't.
- ask: You have an overpair. Your opponent calls everything. How many streets do you bet?
  choices: ["Three", "One", "Two at most"]
  answer: "Three"
  why: Against callers, add a street. They'll pay on every one.
- ask: The pot is $75 on the river, and your strong hand has been called twice. What's a good bet?
  choices: ["$50", "$10", "$200"]
  answer: "$50"
  why: About two thirds. It's an amount that weaker hands still call.
- ask: You bluff $40 into $80. How often do they have to fold?
  choices: ["{{folds 40 80}}", "50%", "25%"]
  answer: "{{folds 40 80}}"
  why: 40 ÷ (80 + 40) is one third.
- ask: You bet the full pot on the river with your strong hands. How many bluffs keep that in balance?
  choices: ["About 1 for every 2 good hands", "About 2 for every good hand", "None"]
  answer: "About 1 for every 2 good hands"
  why: They need to win one time in three to call, so one bet in three can be a bluff.
- ask: Your hand is in the middle of your range on the turn. What does the baseline usually do with it?
  choices: ["Check and keep the pot small", "Bet the full pot to win it right now", "Fold as soon as anyone bets at it"]
  answer: Check and keep the pot small
  why: The top bets for value and some of the bottom bluffs. The middle wants a cheap showdown.
- ask: You have a draw and one careful opponent who checks. Which play has two ways to win?
  choices: [Betting, Checking, Folding]
  answer: Betting
  why: They may fold now, or you may hit later.
- ask: Which turn card should worry you most, holding A♠ K♠ on K♥ 10♥ 4♦?
  choices: ["The 9♥", "The 2♣", "The 4♠"]
  answer: "The 9♥"
  why: It completes the flush draw and helps straight draws too.
- ask: They bet $20 into $100 on the river and you have second pair. What does the price need?
  choices: ["{{need 120 20}}", "20%", "33%"]
  answer: "{{need 120 20}}"
  why: "$20 for a final pot of $140. A cheap call with a hand that beats bluffs."
- ask: You checked the turn with a medium hand, and a loose player bets half the pot on the river. What's reasonable?
  choices: [Call, Fold every time, Raise all in]
  answer: Call
  why: You showed weakness and they bluff sometimes. You need to win only one time in four.
- ask: You have a good hand on a board with many draws. What should your bet size do?
  choices: ["Charge the draws more than their chance is worth", "Stay small, so that the draws don't leave and keep paying you", "Save your chips until you see whether the draw comes in"]
  answer: Charge the draws more than their chance is worth
  why: Two thirds of the pot or more does that.
- ask: You have the third-best flush possible on an unpaired board, and it's bet and raised in front of you by two quiet players. What does that tell you?
  choices: ["Your flush may not be best", "You should raise, since there are only two better flushes", "They're both bluffing"]
  answer: Your flush may not be best
  why: Two quiet players putting in big money means strong hands. Look at what beats you before you act.
- ask: In a review, what's the best use of ten minutes?
  choices: ["Studying your two worst decisions closely", "Skimming through every hand you played", "Counting what you won from each player"]
  answer: Studying your two worst decisions closely
  why: Most of your losses come from a few repeated mistakes.
- ask: You're first to act with two pair on the river. They've called you twice. What's right?
  choices: [Bet, Check and hope they bet]
  answer: Bet
  why: Callers check behind. If you want the money, ask for it.
- ask: "You raised with ace-king, missed the flop, bet a third of the pot and got called. The turn is a blank and they check. What now?"
  choices: ["Check", "Bet again, bigger", "Go all in"]
  answer: "Check"
  why: "One bet was your share of bluffing with this hand. They have something, and you have six outs you can now try for free."
```
