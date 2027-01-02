---
intro: The bets have doubled and there's one card to come. Everyone who called the flop "just to see" now has to decide what it was they wanted to see.
---
## Why the turn is different

On the flop the pot is small and two cards are coming. On the turn:

- **The bets are bigger.** A two-thirds bet into $17 is $11. Into $40 it's $27.
- **There's only one card to come.** Draws have half the chance they had. A flush draw is down to about one in five.
- **You know more.** They've already called or bet once. The hands that would fold are gone.

So decisions cost more here, and you know more when you make them. Take a few seconds longer than you did on the flop.

```hand
ask: You bet the flop and they called. Compared with before the flop, what do you know about their hand?
choices: ["It has a pair or a draw most of the time", "Nothing new", "It must be very strong, or they'd have folded"]
answer: It has a pair or a draw most of the time
why: Hands with nothing usually fold. Very strong hands often raise. What calls is mostly in between.
```

## You bet the flop and got called: bet again or stop?

Players call the second bet a **second barrel**. Ask three things:

1. **Am I still ahead of what called?** Name the hands. Middle pairs, weak top pairs, draws. If you beat most of them, bet.
2. **Did this card help me or them?** An ace or king usually helps you. A card that completes a draw helps them.
3. **What would I do if they raise?** If a raise would be a disaster, a check may be better.

With **top pair and a good kicker or better**, on a card that changes little, bet again. Most beginners stop here, and it costs them more than any other mistake after the flop.

```hand
ask: You bet the flop and one player called. They check the turn.
hole: As Kh
board: Kd 9d 4c 2s
facts: {Pot: $50}
choices: [Bet $35, Check]
answer: Bet $35
why: The 2♠ changes nothing. Weaker kings, nines and diamond draws will all pay again. Checking lets the draws see the river for free.
verify: play 3 BTN f f f f f f r8 f c k r12 c k
```

```hand
ask: You bet the flop with top pair and got two callers. They both check.
hole: Ac Jc
board: Jd 8s 5h 3c
facts: {Pot: $60, Opponents: Two}
choices: [Check, Bet $40]
answer: Bet $40
why: A blank. Two people called the flop with worse jacks, eights and straight draws. Charge both of them.
verify: play 2 BTN f f f f c f r12 f c c k k r15 c c k k
```

## Checking the turn: pot control

Some hands are good, but not good enough for three big bets. Second pair. Top pair with a weak kicker. A pair of tens on a board with one higher card.

If you bet these on every street, by the river only better hands are still calling. So bet one or two streets, not three. Checking the turn does that. It's called **pot control**.

It has a second benefit. After you check, they may think you're weak and bluff the river, or call a river bet with something worse.

```hand
ask: You bet the flop with middle pair and got called. They check the turn.
hole: 10c 9c
board: Ks 10d 5h 7c
facts: {Pot: $36}
choices: [Check, Bet $36]
answer: Check
why: Hands that call a second bet mostly beat a pair of tens. Check, see the river, and aim for a cheap showdown.
verify: play 3 BTN f f f f f f r8 f c k r8 c k
```

```hand
ask: You bet the flop with top pair and a weak kicker. One caller. They check the turn.
hole: Kd 6d
board: Ks 9h 5c Jd
facts: {Pot: $33}
choices: [Check, Bet $30]
answer: Check
why: "You're ahead of nines and jacks, and behind every better king. One more modest bet later is enough. Checking keeps you out of a big pot with a small kicker."
verify: play 3 BTN f f f f f f r8 f c k r8 c k
```

## Which misses to bet again

You bet the flop with a miss and someone called. Some of those bluffs should keep going and some should stop. As a rough balance for normal bets:

| Street | Bluffs to good hands |
| --- | --- |
| Flop | About 2 to 1 |
| Turn | About 1 to 1 |
| River | About 1 to 2 |

So on the turn you drop about half of them. Keep the ones with the most to gain: hands that have or just picked up a **flush draw or an open-ended straight draw**. They may fold now, and if they don't, you still have eight or nine outs.

Without a draw, give up more often. The exception is a card that clearly helps your range, like an ace after you raised. You'd often have it, so a bet makes sense even when you don't.

```more
title: why there are more bluffs early on
text: |
  A flop bet isn't the end. You can bet again on the turn and the river. So when they call, they aren't only paying this bet. They're also risking the next two.

  That threat does part of the work, so you need fewer strong hands behind it. On the river no threat is left. They see the whole price, and the balance is the one from yesterday's table.
```

```hand
ask: You bet the flop with ace high and one careful player called. The turn is another spade. They check. What do you have, and what do you do?
hole: As 5s
board: Ks 8d 3s 10s
facts: {Pot: $29}
choices: ["A flush draw: check", "A flush: bet $20"]
answer: "A flush: bet $20"
why: "Count them: three spades on the board and two in your hand make five. It's the best flush there is, so this isn't a bluff. Bet for value."
verify: play 3 BTN f f f f f f r8 f c k r6 c k
```

Read the board again on every card, even when you're sure you know what you have. Especially then.

```hand
ask: Now a real draw. You bet the flop with overcards, one careful player called, and they check the turn.
hole: Qh Jh
board: 9h 6d 3c 2h
facts: {Pot: $29}
choices: [Check, Bet $18]
answer: Bet $18
why: "You picked up nine heart outs, and queen high won't win by checking. A bet can win now or on the river. With A♥ Q♥, balanced play mostly checks here, because ace high sometimes wins without a bet."
verify: play 4 BTN f f f f f f r8 f c k r6 c k
```

## The scary turn card

Sometimes a card arrives that completes the obvious draw. You had top pair, and now three hearts are out there.

- **If they check, and you have a good hand:** a smaller bet or a check are both fine. You're often still ahead.
- **If they bet, and they've only been calling:** believe it. This is the most honest bet in poker.

```hand
ask: You bet the flop and they called. The turn is the 6♥ and now they bet $30 into $41.
hole: Ac Kd
board: Kh 9h 4s 6h
facts: {Pot before the bet: $41, Bet to you: $30}
choices: [Fold, Call $30, Raise to $90]
answer: Fold
why: "They called with a flush draw and it arrived, or they want you to think so. With most people it's nearly always the first. Your outs are gone too: you have no heart."
verify: play 1 BTN f f f f f f r8 f c k r12 c r30
```

## Facing a bet on the turn

You called the flop and they bet again. Two bets mean more than one. A lot of flop bets are c-bets with nothing. Many of those stop on the turn.

So tighten up:

- **Middle pair that called the flop:** usually fold now, unless the bet is small.
- **Top pair, decent kicker:** usually call.
- **Draws:** count again. One card is left, so the price has to be good or the stacks deep.
- **Two pair or better:** raise. There's only one more street to get the money in.

```hand
ask: You called the flop with second pair. The turn is a blank and they bet $28 into $39.
hole: 9s 8s
board: Qd 9c 3h 2s
facts: {Pot before the bet: $39, Bet to you: $28}
choices: [Fold, Call $28, Raise to $80]
answer: Fold
why: "One bet can be a c-bet with nothing. Two bets are mostly a queen or better. The price needs {{need 67 28}}, and there may be a third bet coming."
verify: play 3 BTN f f f r8 f f c f f r10 c r28
```

## When they bet the flop and then stop

You called a flop bet in position, and now they check the turn. Their hand is usually a miss that's giving up, or a medium hand that wants a cheap showdown. Your own hand decides what to do with that:

- **Top pair or better:** bet about two thirds. They aren't going to do it for you any more.
- **Smaller pairs:** check. You may well be ahead, but few worse hands will call.
- **Draws, and overcards you called with on the flop:** bet, if there's one opponent. This is the moment you called for. They've shown doubt, and you can still improve.

```hand
ask: You called a small flop bet on the button with two overcards. The turn is a blank, and now they check.
hole: As Qs
board: 9d 6c 2s 4h
facts: {Pot: $31, Opponents: One}
choices: [Bet $18, Check and hope for an ace]
answer: Bet $18
why: "They bet once and stopped. Most of what they have is high cards and small pairs that don't want to face another bet. If they do call, an ace or a queen can still win."
verify: play 3 BTN f f f f f r8 c f f r6 c k
```

> **Adjust.** Most people stop because they have nothing. Against them, bet nearly every time. A strong player sometimes checks a good hand here as a trap, so mix in a few checks.

> **When not to.** Against someone who never folds, leave the draws and overcards out. Bet your pairs, and take the free card with the rest.

## When nobody bet the flop

You called from the big blind, you checked the flop, and the raiser checked too. It's tempting to think they have nothing. In balanced play that check says less than you'd expect, because they check plenty of decent hands. Here's how often, and how often you should then bet the turn:

| Flop | The raiser checks | Then you bet the turn |
| --- | --- | --- |
| K 7 2, no draws | {{solved Kh7d2c checks}} | {{solved Kh7d2c turn}} |
| J 8 3, flush draw | {{solved Jh8h3c checks}} | {{solved Jh8h3c turn}} |
| 9 8 6, straight draws | {{solved 9c8d6s checks}} | {{solved 9c8d6s turn}} |

You bet more on low boards because they hit your calling hands. If the turn is an ace or a king, you bet less. Those help the raiser.

**Top pair or better and good draws** do most of the betting, for about two thirds of the pot. **Medium hands** check, and call one normal bet. **The rest** mostly checks.

```hand
ask: The button raised and you called from the big blind. You both checked the flop, and the turn gives you top pair. You're first to act.
hole: Jd 10d
board: 9h 6d 2c Js
facts: {Pot: $17}
choices: [Check, Bet $11]
answer: Bet $11
why: "In balanced play, betting and checking are worth about the same here. Against most people betting is better: nines, sixes and straight draws will call, and one chance to bet is already gone."
verify: play 3 BB f f f f f f r8 f c k k
```

**If you were the raiser** and you checked the flop, listen to their turn action. When they check again, that's two checks. Bet your pairs of the top card, and your better misses as well. This is a **delayed c-bet**, and it works because most people with a hand would have bet by now.

```hand
ask: You raised, the big blind called, and you both checked a flop that suited them. They check the turn too.
hole: Ac Jd
board: 8h 7h 5c 2s
facts: {Pot: $17, Opponents: One}
choices: [Bet $10, Check]
answer: Bet $10
why: "On this flop, anyone with a real hand would have bet the turn after you checked. You have two overcards and ace high, and one bet often ends it."
verify: play 3 BTN f f f f f f r8 f c k k k
```

> **Adjust.** Many players bet every flop they like, so their check really does mean they missed. When you're alone against one of them, bet the turn with almost anything. That's called a [[probe]].

> **Common mistake.** Using "times 4" on the turn. Only one card is coming now, so a flush draw is about 20%, not 36%.

```worked
title: Two streets, then a plan
you: BTN
hole: Ad Jd
board: Jh 7s 3d Qc 5s
shows: {CO: Jc 10c}
level: 3
steps:
  - play: f f f f f c
    say: "The cutoff limps for $2. You're on the button with A♦ J♦."
  - you: r10
    ask: One limper and a good hand.
    choices: [Call $2, Raise to $10]
    answer: Raise to $10
    why: Four big blinds plus one. You'll have position on a player with a weak hand.
  - play: f f c k
    say: "The blinds fold and the cutoff calls. The flop is J♥ 7♠ 3♦. The pot is $23. They check."
  - you: r12
    ask: Top pair, best kicker, dry board. What size?
    choices: ["$12", "$23", "Check"]
    answer: "$12"
    why: "About half. Weaker jacks, sevens and small pairs will call."
  - play: c k
    say: "They call. The turn is the Q♣. The pot is $47 and they check. It's higher than your jacks."
  - you: r25
    ask: Run the three questions. Still ahead? Who did it help? What if they raise?
    choices: ["Bet $25, and fold to a raise", "Check and fold", "Bet $47, and call a raise"]
    answer: "Bet $25, and fold to a raise"
    why: "Few hands that called the flop have a queen, so you're usually still ahead of jacks, sevens and pairs. A half-pot bet gets paid by those. If this player suddenly raises, one pair is no longer good, and you can let it go."
  - play: c k
    say: "They call again. The river is the 5♠. The pot is $97 and they check."
  - you: r45
    ask: They've checked and called twice. What now?
    choices: ["Bet $45", "Check"]
    answer: "Bet $45"
    why: "With a queen, most players would have bet or raised by now. So they likely have a jack or a seven. Bet an amount those can call. Tomorrow is all about this decision."
  - play: c
    say: "They call and show J♣ 10♣. Same pair, smaller kicker. You win $187."
```

```remember
- "Still ahead of the hands that called? Bet again. This is where the money is."
- "Medium hands: one or two streets, not three. Check the turn to control the pot."
- "Drop about half your bluffs on the turn. Keep the draws, and the cards that clearly help your range."
- "Flop checked through? Bet top pair and good draws on the turn. Their check isn't proof that they missed."
- "They bet the flop, then checked the turn? Bet your top pairs, and the draws and overcards you called with. Check the smaller pairs."
- "One card to come: outs times 2."
- "A quiet player who suddenly bets when the draw comes in has it."
```

```check
- ask: What is a second barrel?
  choices: ["A second bet after your flop bet was called", "A raise on the turn after someone bets", "The second player to bet on the same street"]
  answer: A second bet after your flop bet was called
  why: The first bet was on the flop, so this is the second.
- ask: You have top pair with a good kicker. They called the flop. The turn is a blank. What's the usual play?
  choices: [Bet again, Check to be safe, Fold]
  answer: Bet again
  why: The hands that called are mostly behind you, and they'll often pay again.
- ask: What is pot control?
  choices: ["Checking a medium hand to keep the pot small", "Keeping count of the pot as the bets go in", "Betting enough to make everyone else fold"]
  answer: Checking a medium hand to keep the pot small
  why: You reach the showdown without paying off better hands.
- ask: You have a flush draw on the turn. About how often will you hit on the river?
  choices: ["About {{outs 9 46 1}}", "About 36%", "About 50%"]
  answer: "About {{outs 9 46 1}}"
  why: Nine outs times 2. Only one card is left.
- ask: Which turn card is best for the player who raised before the flop on 9♣ 6♦ 2♠?
  choices: [An ace, An eight, A six]
  answer: An ace
  why: Raisers hold more aces. Eights and sixes help the medium cards that callers have.
- ask: You bluffed the flop and got called. The turn doesn't help you at all. What's usually best?
  choices: [Give up, Bet bigger, Go all in]
  answer: Give up
  why: They've shown they have something. Without a draw, a second bluff needs a special reason.
- ask: Why can you have more bluffs on the flop than on the river?
  choices: ["They also have to fear the next two bets", "Bets on the flop are so small that they don't matter", "Hardly anyone has a hand worth calling with yet"]
  answer: "They also have to fear the next two bets"
  why: Calling the flop doesn't get them to the showdown. On the river no more bets are coming, so the balance needs more good hands.
- ask: They called your flop bet. The turn completes a flush and they bet for the first time. You have one pair. What do you do?
  choices: [Usually fold, Raise to find out, Always call]
  answer: Usually fold
  why: Calling and then betting when the draw arrives is what a flush looks like.
- ask: A balanced player raised before the flop, and then checks a flop of K♦ 7♠ 2♣ behind you. What does that tell you?
  choices: ["Not much. They check decent hands there too", "They have nothing, so any bet will win the pot", "They have a set and are trying to trap you"]
  answer: Not much. They check decent hands there too
  why: They check about one hand in three on that flop, and not only the bad ones. Many weaker players check only when they've missed, and then it tells you a lot.
- ask: You flopped a set, called the flop, and they bet again on the turn. What's best?
  choices: [Raise, Call again, Fold]
  answer: Raise
  why: Only one street is left. If you want their whole stack, the pot has to grow now.
- ask: Why does a second bet mean more than a first bet?
  choices: ["Many players bet the flop with nothing but stop when called", "The second bet is always bigger than the first one was", "People only ever bluff once in the same hand of poker"]
  answer: Many players bet the flop with nothing but stop when called
  why: So the hands that keep betting are stronger on average.
- ask: You bet the flop with a missed hand. Which turn card is the best one to bet again?
  choices: [One that gives you a flush draw, One that pairs the lowest card on the board, One that completes their likely draw]
  answer: One that gives you a flush draw
  why: Now you can win by a fold or by hitting the river.
- ask: You have top pair with a weak kicker. What's a sensible plan?
  choices: [Bet one or two streets and check another, Bet big on every street, Check every street and fold to any bet]
  answer: Bet one or two streets and check another
  why: You beat smaller pairs and lose to better kickers. A medium pot suits you.
- ask: The turn pot is $40. What's a normal bet with a strong hand?
  choices: ["$27", "$8", "$100"]
  answer: "$27"
  why: About two thirds of the pot.
- ask: You called the flop with middle pair, and they bet two thirds of the pot on the turn. What do you usually do?
  choices: [Fold, Call, Raise]
  answer: Fold
  why: Two real bets usually mean top pair or better, and a third may be coming.
- ask: You checked top pair on the turn for pot control and they bet the river. What does your check make more likely?
  choices: ["They're bluffing or betting a worse hand", "They have the best possible hand, or close to it", "Nothing changes"]
  answer: They're bluffing or betting a worse hand
  why: You looked weak, so more of their hands will bet. That makes calling better than it was.
- ask: You called the flop in position with middle pair, and they check the turn. What's your usual play?
  choices: ["Check and take the free card", "Bet the full pot, because they gave up", "Fold, since they called your raise"]
  answer: Check and take the free card
  why: You're often ahead, but the hands that would call a bet mostly beat you. A cheap showdown is what a medium hand wants.
- ask: What is a delayed c-bet?
  choices: ["Raising before the flop, checking the flop and betting the turn", "Calling the flop, and then raising when they bet again on the turn", "Waiting a long time before betting the flop, so it looks like a hard choice"]
  answer: "Raising before the flop, checking the flop and betting the turn"
  why: It works best when they've checked twice. Most people with a hand would have bet the turn themselves.
```
