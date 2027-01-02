---
intro: After a short review, you play 30 hands at the home game and use everything from this week.
---
## The flop in four questions

You've learned a lot of pieces this week. Here's how they fit into one routine for every flop:

1. **What are the nuts, and is it wet or dry?** (Day 12)
2. **What do I have?** Strong, medium, hopeful or nothing. (Days 13 and 15)
3. **Who has the lead, and how many of us are there?** (Day 14)
4. **What's the price?** If there's a bet, what does the call need? (Days 9 to 11)

Then act. With practice it takes five seconds.

```hand
ask: You raised, two players called, and both check. Run through the four questions.
hole: Ad Kd
board: Qd 8d 3s
facts: {Pot: $28, Opponents: Two}
choices: [Check, Bet $18]
answer: Bet $18
why: "Medium-wet board. You have nine flush outs and two overcards, so it's hopeful at its best. You have the lead. A bet can win now, and you can still improve."
verify: play 3 BTN f f f f f f r9 c c k k
```

```hand
ask: You called a raise and they bet $10 into $20. Run through them again.
hole: Ac 10c
board: Kh 10s 6d
facts: {Pot before the bet: $20, Bet to you: $10, Opponents: One}
choices: [Fold, Call $10, Raise to $35]
answer: Call $10
why: "Second pair: medium. They have the lead, so they bet often. Half the pot needs {{need 30 10}}, and you beat their misses more often than that. Don't raise."
verify: play 3 BTN f f f f f r9 c f f r10
```

## A price list to keep in your head

| Situation | Number |
| --- | --- |
| Flush draw, one card | About {{outs 9 46 1}} |
| Open-ended straight draw, one card | About {{outs 8 46 1}} |
| Inside straight draw, one card | About {{outs 4 46 1}} |
| Call a third of the pot | Need 20% |
| Call half the pot | Need 25% |
| Call the full pot | Need 33% |
| Flop a set | 1 in {{oneIn 2 50 3}} |
| Miss the flop with two unpaired cards | 2 in 3 |

Most of the people you'll play against couldn't give you one of these. The rest of the numbers in this course are on [one page](/guide/odds).

## Four habits that cost the most

After two weeks, these are the mistakes that usually remain:

**Just calling before the flop.** You have tens or AQ, nobody has raised, and you put in $2 to have a look. Raise them. First in, from any seat, you raise sixes and up, AJ, KQ, and any two suited cards ten or higher.

**Calling because it's cheap.** "Only $10" isn't a price. $10 into $80 is cheap. $10 into $12 isn't. Always compare with the pot.

**Checking a good hand.** You flop top pair, someone calls, and you get nervous and check. Ask what worse hands would call. If you can name some, bet.

**Drawing without counting.** "It feels like a heart's coming" isn't a number between 0 and 52. Count the outs, every time, even when you're sure.

```hand
ask: You're UTG+1 and everyone before you has folded.
hole: Ks Js
facts: {Your seat: UTG+1}
choices: [Fold, Call $2, Raise to $8]
answer: Raise to $8
why: Two suited cards, both ten or higher, are a raise from every seat. A $2 call lets everyone in, and folding gives up a good hand.
verify: chart open UTG+1
```

```hand
ask: The turn. They bet $20 into $25 and you have an inside straight draw. A voice says "it's only $20". What's the real price?
hole: Jh 10c
board: Ks 8d 7c 2h
facts: {Pot before the bet: $25, Bet to you: $20}
choices: ["{{need 45 20}}, for a {{outs 4 46 1}} chance. Fold", "Cheap enough. Call"]
answer: "{{need 45 20}}, for a {{outs 4 46 1}} chance. Fold"
why: Twenty dollars into a small pot is an expensive bet, whatever it feels like.
```

```hand
ask: You have top pair with a good kicker. You bet the flop and one player called. The turn is a blank and they check. That nervous feeling arrives.
hole: As Qh
board: Qd 7s 4c 2h
facts: {Pot: $45}
choices: [Check, Bet $28]
answer: Bet $28
why: Weaker queens, sevens and pocket pairs called the flop, and they'll call again. Name the worse hands, then bet.
verify: play 2 BTN f f f f f f r8 f c k r14 c k
```

## Today's game

The home game is looser and wilder than the beginners' table. Expect:

- more players in every pot, so c-bet less when you miss
- odd bets that don't make sense, so use the price and not the story
- people who call too much, so bet your good hands on every street

You'll play 30 hands. When it ends, look at the review. Don't look at how much you won. Look at the decisions marked as mistakes, and see which of this week's days they belong to.

```worked
title: Everything from this week
you: BTN
hole: Kc Qc
board: Jc 9c 4d 2s 10h
shows: {UTG+2: Ad Jh}
level: 2
steps:
  - play: f f r8 c f f
    say: "UTG+2 raises to $8 and the lojack calls. You're on the button with K♣ Q♣. The pot is $19."
  - you: c
    ask: A raise, a caller, and a strong suited hand in position.
    choices: [Fold, Call $8, Raise to $35]
    answer: Call $8
    why: KQ suited plays well with several players and position. Against an early raise it isn't strong enough to re-raise.
  - play: f f
    say: "The blinds fold. Three of you see the flop: J♣ 9♣ 4♦. The pot is $27. Count your outs before anyone acts."
  - play: r18 f
    say: "UTG+2 bets $18 and the lojack folds. Outs: nine clubs for a flush, and any ten for a straight, but the 10♣ is already counted. That's 12. A king or queen might help as well."
  - you: c
    ask: Which group is this hand in, and what do you do?
    choices: ["Hopeful, and close to even. Call $18", "Nothing, because you don't have a pair. Fold", "Medium, with two high cards. Fold to a bet"]
    answer: "Hopeful, and close to even. Call $18"
    why: "The price needs {{need 45 18}}. Twelve outs give about {{outs 12 47 1}} on the next card and {{outs 12 47 2}} by the river, with plenty of money behind. Raising is good too."
  - play: r40
    say: "The turn is the 2♠. The pot was $63 and they bet $40."
  - you: c
    ask: One card to come. What's the price?
    choices: ["Needs {{need 103 40}}, you have about {{outs 12 46 1}}, and there's more to win. Call", "Needs 50%. Fold", "It doesn't matter, you've come this far"]
    answer: "Needs {{need 103 40}}, you have about {{outs 12 46 1}}, and there's more to win. Call"
    why: "The price alone is nearly right, and they still have $134 behind with a hand they obviously like. That's implied odds."
  - play: k
    say: "The river is the 10♥. You have K Q J 10 9, a straight. The pot is $143 and they check."
  - you: r95
    ask: What are the nuts here, and what do you do?
    choices: ["You have them. Bet $95", "A flush. Check", "Four of a kind. Check"]
    answer: "You have them. Bet $95"
    why: "No pair on the board and no three of a suit, so a king-high straight is the best hand possible. Now the only question is how much they'll pay."
  - play: c
    say: "They call and show A♦ J♥, top pair. You win $333. Position, a price you could name on each street, and a value bet at the end."
```

```remember
- "First in, from any seat: raise sixes and up, AJ, KQ, and any two suited cards ten or higher."
- "Flop routine: the nuts and texture, my hand, the lead and the number of players, the price."
- "Cheap or expensive depends on the pot, never on the dollars."
- "Nervous with top pair? Name the worse hands that call, then bet."
- "Judge the night by your decisions, not your chips."
```

```check
- ask: The pot is $50 and they bet $25 on the turn, all in. You have a flush draw and nothing else. Call or fold?
  choices: [Fold, Call]
  answer: Fold
  why: "The price needs {{need 75 25}} and you have about {{outs 9 46 1}}."
- ask: You raised, one player called, and the flop is A♠ 8♦ 3♣. You have K♥ Q♥. They check. What's a good play?
  choices: ["Bet about a third of the pot", "Bet the full pot, so they can't call with an eight", "Check, and fold if they bet the turn"]
  answer: Bet about a third of the pot
  why: One opponent and a dry, ace-high flop that suits the raiser. A small bet often wins it.
- ask: What are the nuts on K♣ 10♣ 7♣ 7♦?
  choices: [Four sevens, A flush with the ace, Three kings]
  answer: Four sevens
  why: The board is paired. Always check for a pair first.
- ask: You flop top pair and get raised by a player who never raises. What do you usually do?
  choices: ["Slow down and be ready to fold", "Raise again, to find out where you stand", "Go all in"]
  answer: Slow down and be ready to fold
  why: Quiet players raise with two pair or better.
- ask: How many outs does an open-ended straight draw have?
  choices: ["8", "4", "9"]
  answer: "8"
  why: Four cards at each end.
- ask: You have a set and someone bets $20 into $30. What's best?
  choices: [Raise to about $60, Call and hope, Fold]
  answer: Raise to about $60
  why: Three times their bet builds the pot while they still like their hand.
- ask: You have second pair on the river and they check to you. Worse hands won't call. What do you do?
  choices: [Check, Bet half the pot, Go all in]
  answer: Check
  why: Medium hands want a cheap showdown.
- ask: You make a good call and lose a $200 pot. What should you change?
  choices: [Nothing, Call less, Play tighter for a while]
  answer: Nothing
  why: The decision was right. One result can't tell you otherwise.
- ask: Four players see the flop and you have nothing. You raised before the flop. What now?
  choices: [Check and give up, Bet a third of the pot, Bet the full pot]
  answer: Check and give up
  why: Against three opponents, somebody nearly always has something.
- ask: A raise to $20 and the raiser has $100 left. You have a pair of sixes. What do you do?
  choices: [Fold, Call, Raise]
  answer: Fold
  why: There's only five times the call behind. You need about 15.
- ask: You have K♦ J♦ on Q♦ 10♠ 4♦. About how many outs do you have?
  choices: ["15", "9", "8"]
  answer: "15"
  why: Nine diamonds, four aces and four nines, minus the ace and nine of diamonds you already counted.
- ask: Which bet is more expensive to call?
  choices: ["$15 into a $15 pot", "$40 into a $160 pot", "They're the same"]
  answer: "$15 into a $15 pot"
  why: The first needs {{need 30 15}}. The second needs only {{need 200 40}}.
- ask: On which flop does a player who called before the flop have the advantage?
  choices: ["8♥ 7♥ 6♣", "A♠ K♦ 4♣", "Q♠ J♦ 2♥"]
  answer: "8♥ 7♥ 6♣"
  why: Callers have more small pairs and connected middle cards.
- ask: '"I''ve put too much in to fold." What''s the right reply?'
  choices: ["What does the call cost now and how often do I win?", "True, but only once more than half your stack is in the pot", "A big pot is worth defending even when you're probably behind"]
  answer: What does the call cost now and how often do I win?
  why: The money in the pot is gone. Only the price and your chance matter.
- ask: You bet with a hand and can't name a worse hand that calls or a better hand that folds. What was the bet for?
  choices: ["Nothing. It should have been a check", "Value. It was probably ahead of what they have", "A bluff. Some of their hands would have folded"]
  answer: Nothing. It should have been a check
  why: Every bet needs one of the two reasons.
```
