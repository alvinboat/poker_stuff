---
intro: The cards are all out, so there's nothing left to hope for. What you have now is what you've got, and it's one of three kinds.
---
## Three kinds of hand

On the river, draws are finished. They either got there or became nothing. So you have:

1. **A hand that worse hands will call.** Bet it.
2. **A hand that wins sometimes, but only gets called by better.** Check it.
3. **A hand that can't win at a showdown.** Give up, or bluff.

Sort your hand and the play follows. Today is mostly about telling 1 from 2, which is where people leave the most money behind. Bluffing gets its own day.

```hand
ask: You have the third-best pair on the river. Your opponent checks. Which kind is it?
hole: 8c 7c
board: Ks Jd 8h 3c 2d
facts: {Pot: $30}
choices: ["Kind 2: check", "Kind 1: bet for value", "Kind 3: bluff"]
answer: "Kind 2: check"
why: Kings and jacks call and beat you. Almost nothing worse calls. But you may well win if it's just checked.
verify: play 3 BTN f f f f f f r8 f c k r6 c k k k
```

## The most expensive mistake

Here it is: **checking a good hand on the river.**

You've bet the flop and turn, they've called, and the river is a blank. You have top pair with a good kicker. A little voice says: "What if they have two pair? I'll just check and win what's there."

Sometimes they do have two pair. But look at what people call with: weaker top pairs, second pairs, pocket pairs, ace high. You beat most of what they hold, and this is the last time they can pay you.

A river bet is the biggest bet of the hand. Skipping it means giving up about half of what your good hands could earn.

```hand
ask: You've bet twice and been called twice by someone who calls a lot. They check the river. What kind of hand is this?
hole: Qd Qs
board: Jh 7c 4s 3d 2c
facts: {Pot: $90}
choices: [Bet $60 for value, Check]
answer: Bet $60 for value
why: Any jack, and many smaller pairs, will call again. Very few hands beat you on this board.
verify: play 1 BTN f f f f f f r8 f c k r12 c k r25 c k
```

## Thin value

What about hands that are only a little ahead? Top pair with a medium kicker. Second pair against someone who never folds.

On earlier streets, medium hands check. On the river, you can sometimes get one small bet out of them.

Use this test: **if they call, do I win more than half the time?** You don't need to be sure. You need to be ahead of more than half the hands that call.

When it's close, bet smaller. A third to a half of the pot gets called by weaker hands that would fold to a bigger bet. It also costs less when you're wrong. This is called a **thin value bet**.

```hand
ask: You bet the flop, and the turn was checked by both of you. They check the river too.
hole: Kc 10c
board: Kh 7d 4s 4c 2h
facts: {Pot: $33}
choices: [Check, Bet $16, Bet $80]
answer: Bet $16
why: "They've shown no strength at all, so your king is nearly always best. Sevens, small pairs and maybe ace high call a small bet. Nothing worse calls $80."
verify: play 3 BTN f f f f f f r8 f c k r8 c k k k
```

```hand
ask: You have top pair with a weak kicker. A tight player called your flop and turn bets, and now checks.
hole: Ac 4c
board: As 10d 7h Kc 9s
facts: {Pot: $80, Opponent: "Tight, folds weak hands"}
choices: [Check, Bet $50]
answer: Check
why: "Who calls? A tight player with a smaller pair folds. An ace that calls has a better kicker, and K 10, Q J and 8 6 beat you too. You win at a showdown often, and rarely when called."
```

The two hands look alike on paper. In the first, somebody would call with worse. In the second, they wouldn't. **Your hand is only worth a bet if there's somebody to pay it.**

## Being first to act

Out of position you have to choose without knowing what they'll do.

- **With a good hand, bet.** Don't check and hope they bet. They've been calling, so they'll usually check behind, and you've lost a bet.
- **With a medium hand, check.** If they bet, use the price to decide.

You may see people bet a quarter of the pot here with a medium hand. It's called a **blocking bet**: they'd rather pay a small price they chose than a big one you choose. It can work against someone who only calls. Against someone who raises bluffs, it invites trouble. When a player who usually checks makes one against you, expect a medium hand.

There's one exception. If they've been betting the whole way, you can check and let them bet a third time.

```hand
ask: You're first to act on the river with a set. They called your bets on the flop and turn. Should you check and hope to raise?
choices: ["No, bet", "Yes, check and wait"]
answer: "No, bet"
why: They've been calling, not betting. If you check, they'll happily check behind, and you win nothing more.
```

## What size?

Use two thirds of the pot when they've called twice and you have a strong hand. Use a third to a half when you're only slightly better than what calls. Save the full pot or more for your very best hands.

This is also how the baseline splits up a river range:

- the very best hands, and some of the worst as bluffs: a **big** bet
- hands a little better than what calls: a **small** bet
- everything in the middle: **check**

The bluffs matter here. They're the reason a careful player has to call your big bet at all. Which ones to pick comes in two days.

```hand
ask: The same river and three different hands. A player who has called twice checks to you. Which hand should bet small?
board: Ks 9d 4h 6c 2s
facts: {Pot: $80}
choices: ["K♦ J♦", "4♦ 4♣", "9♣ 8♣"]
answer: "K♦ J♦"
why: A pair of kings with a fair kicker beats most of what called, but not by much, so bet a third to a half. The set of fours wants the big bet. The pair of nines only gets called by better, so it checks.
```

## When they bet and you have the goods

So far you've done the betting. Sometimes they bet the river for you, and you're holding something very good. Most people call here, turn over the winner, and never notice the money they left.

Before you call, ask one question: **would worse hands call a raise?** If you can name two or three, raise. Make it about three times their bet, or all in if that's close to what's left.

- **The best hand, or near it:** raise. A flush or a full house gets called by smaller ones, straights and sets, from people who can't bear not to look.
- **Two pair or a small set on a quiet board:** raise against someone who pays. Call against someone who doesn't, because only better hands would stay.
- **One pair:** never raise it. Anything worse folds, and anything better calls or puts you all in. It can only call or fold.

```hand
ask: You called the flop and turn with a flush draw, and it came in. They bet $40 into $60 on the river.
hole: Ah 9h
board: Kh 8h 3c 5s 2h
facts: {Pot before the bet: $60, Bet to you: $40}
choices: ["Raise to $130", "Call $40", "Fold"]
answer: Raise to $130
why: "Nothing beats this. Kings, sets and every smaller flush are worth a raise, and some of them will pay it. Calling wins $100. A raise that gets called wins $190."
verify: play 3 BTN f f f f f r8 c f f r6 c r14 c r40
```

```hand
ask: The same river. This time you have top pair, and they bet $40 into $60 after checking the turn.
hole: Kd Jd
board: Kh 8h 3c 5s 2h
facts: {Pot before the bet: $60, Bet to you: $40}
choices: ["Call or fold, but don't raise", "Raise to $130 for value", "Raise to $130 as a bluff"]
answer: Call or fold, but don't raise
why: What worse hand would call $130? Hardly any. And you beat too much to turn it into a bluff. Call if they're the sort to bluff, or fold if they aren't.
```

## The river card that changes everything

Before you bet, look at the last card once more. Ask who it helped.

- **It completes the obvious draw:** your top pair moves from kind 1 to kind 2. Check.
- **It pairs the board:** if they had the card that paired, they have three of a kind. If it's a low card, it usually changes little.
- **It's a blank:** carry on as planned.

```hand
ask: You bet the flop and turn with top pair and got called twice. The river brings a third spade. They check.
hole: Ad Kd
board: Ks 9s 5d 3c 7s
facts: {Pot: $90}
choices: [Check, Bet $60]
answer: Check
why: "The flush draw arrived, and 8 6 made a straight. Many of the hands that called twice now beat you, and the ones that missed won't call. Take the showdown."
```

Is checking right every time here? No. Against Marge a small bet can still be good. It's close, and you can get close ones wrong all night without it costing you much.

## Showing down

When you're called on the river, or when you both check, turn your cards face up right away if you think you've won. Don't make people wait. If you've lost, you can usually throw your cards away without showing.

And look at what they show. That's free information about every hand they'll play for the rest of the night. "Marge called two bets with second pair" is worth more than the pot you just lost.

> **Common mistake.** Betting tiny amounts on the river "to be safe". $10 into $90 gets called by everything that would have called $50. You've left $40 on the table.

```worked
title: From kind 1 to a thin one
you: HJ
hole: As 10s
board: Ad 8c 4h Qd 4c
shows: {BB: 9d 8d}
level: 2
steps:
  - play: f f f f
    say: "It's folded to you in the hijack with A♠ 10♠."
  - you: r8
    ask: Your move.
    choices: [Fold, Raise to $8]
    answer: Raise to $8
    why: A suited ace with a high kicker is a raise from every seat.
  - play: f f f c k
    say: "Only the big blind calls. The flop is A♦ 8♣ 4♥. The pot is $17 and they check."
  - you: r8
    ask: What size?
    choices: ["$8, about half", "$17, the full pot", "Check"]
    answer: "$8, about half"
    why: Dry board, top pair. Let eights and small pairs stay.
  - play: c k
    say: "They call. The turn is the Q♦. The pot is $33. They check. Two diamonds now."
  - you: r18
    ask: Still ahead of what called?
    choices: ["Yes. Bet $18", "No. Check"]
    answer: "Yes. Bet $18"
    why: "Eights, small pairs and weaker aces are all still there, and a few hands now have a flush draw. About half the pot."
  - play: c k
    say: "They call. The river is the 4♣, which pairs the lowest card. The pot is $69. They check a third time."
  - you: r30
    ask: Your kicker isn't great. If they call, do you win more than half the time?
    choices: ["Yes. A modest $30", "No. Check", "Yes. Bet $100"]
    answer: "Yes. A modest $30"
    why: "The draws missed. They've never raised, so a better ace is unlikely. An eight or a pair like nines might pay a smaller bet. That's a thin value bet."
  - play: c
    say: "They think, shrug, and call with 9♦ 8♦: a pair of eights with a missed flush draw. You win $129. If you'd checked, it would have been $69."
```

```remember
- "River hands: worse calls, bet. Only better calls, check. Can't win, give up or bluff."
- "Checking a good hand on the river is the most common expensive mistake."
- "Thin value: bet if you win more than half the time **when called**, and size it down."
- "First to act with a good hand? Bet. They won't do it for you."
- "They bet and you're very strong? Raise if worse hands would call. Never raise one pair."
- "Look at the river card before you bet. Did the draw get there?"
```

```check
- ask: You have a strong hand on the river and they check. What's the usual mistake?
  choices: [Checking behind, Betting too much, Showing your cards]
  answer: Checking behind
  why: It's your last chance to be paid.
- ask: You have a medium pair on the river and they check to you. Worse hands won't call. What do you do?
  choices: [Check, Bet half the pot, Go all in]
  answer: Check
  why: A bet would fold out worse hands and get called by better ones.
- ask: What is a thin value bet?
  choices: ["A bet with a hand only slightly better than what will call", "A bet so small that nobody minds calling it", "A bluff with a hand that almost has showdown value"]
  answer: A bet with a hand only slightly better than what will call
  why: You expect to win a bit more than half the time when called.
- ask: What's the test for a value bet on the river?
  choices: ["If they call, do I win more than half the time?", "Do I have top pair?", "Did they check, so that they're probably weak?"]
  answer: "If they call, do I win more than half the time?"
  why: Being ahead of everything they could hold isn't enough. Think about the hands that call.
- ask: You're first to act on the river with a very good hand, against someone who has been calling. What do you do?
  choices: [Bet, Check and hope to raise, Check and call]
  answer: Bet
  why: Callers check behind when they can. You have to bet for them.
- ask: The pot is $90 and you bet $10 with a strong hand. What did you lose?
  choices: ["The money a normal bet would have won", "Nothing, because a strong hand wins the pot either way", "The whole pot, because a small bet lets them catch up"]
  answer: The money a normal bet would have won
  why: Hands that call $10 usually call $50 as well.
- ask: They bet the river and you have the best possible flush. Why not just call?
  choices: ["Smaller flushes and sets would have called a raise", "Calling could let them see another card for free", "Because the rules say you have to raise with the nuts"]
  answer: Smaller flushes and sets would have called a raise
  why: A call wins what's there. If you can name worse hands that call a raise, raise.
- ask: They bet the river and you have one pair. Why is raising it a mistake?
  choices: ["Worse hands fold, and better ones don't", "It gives away that your hand is strong", "One pair always loses on the river"]
  answer: Worse hands fold, and better ones don't
  why: So the raise can't win anything a call wouldn't. Call or fold.
- ask: The river completes the flush draw. You have top pair and they check. What's usually best?
  choices: [Check, Bet the full pot, Fold]
  answer: Check
  why: Hands that called for the flush now beat you, and the rest won't call much.
- ask: Your opponent folds everything except strong hands. How does that change your value bets?
  choices: ["You need a stronger hand to bet", "You can bet with almost anything, since they fold", "It doesn't change them"]
  answer: You need a stronger hand to bet
  why: What calls you is better on average, so fewer of your hands are ahead of it.
- ask: Your opponent calls with any pair. How does that change your value bets?
  choices: ["You can bet with more hands and bet bigger", "You should check more, because you'll be called more", "You should bluff more, because they'll have weak hands"]
  answer: You can bet with more hands and bet bigger
  why: Second pair can be a value bet against someone who calls with third pair.
- ask: You both checked the turn, and they check the river too. You have top pair with a medium kicker. What do you do?
  choices: ["Bet a third to half of the pot", "Check, since the kicker isn't good", "Bet twice the pot, since they're weak"]
  answer: Bet a third to half of the pot
  why: They've shown no strength. A small bet gets called by pairs you beat.
- ask: You win at the showdown. What else should you take from it?
  choices: [What they called you with, How lucky you were, Nothing]
  answer: What they called you with
  why: It tells you what they'll call with next time.
- ask: The river pairs the lowest card on the board. You've bet twice with top pair and a good kicker. What now?
  choices: [Usually bet again, Always check, Fold if they check]
  answer: Usually bet again
  why: Few hands contain that low card. It rarely changes who's ahead.
- ask: In balanced play, which hands make the big river bets?
  choices: ["The very best ones, and some of the worst as bluffs", "Everything that's better than one pair, and no bluffs at all", "Medium hands that would rather not see a showdown"]
  answer: "The very best ones, and some of the worst as bluffs"
  why: Medium hands check, because a big bet only gets called by better ones.
- ask: You have a busted flush draw with ten high. Which kind of river hand is it?
  choices: ["One that can't win at a showdown", "One that worse hands will call", "A medium hand that wants to check"]
  answer: One that can't win at a showdown
  why: Give it up, or bluff if the spot is right. Checking wins almost nothing.
- ask: "You're the kind of player who thinks \"I'm probably ahead, but what if...\" What should you ask instead?"
  choices: ["Which worse hands call?", "What's the worst that could happen?", "How much have I put in?"]
  answer: "Which worse hands call?"
  why: You can always imagine a better hand. If you can name more worse ones that pay, bet.
```
