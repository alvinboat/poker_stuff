---
intro: The same hand can be nearly unbeatable on one board and nearly worthless on another. This lesson shows how to tell which, by looking at what the board could give everyone else.
---
## Your hand has no fixed value

You have two pair, nines and eights. Is that good?

- On 9♠ 8♦ 2♣ it's excellent. Only a few hands beat you.
- On 9♥ 8♥ 7♥ 6♣ it's in terrible shape. Any ten, any five and any two hearts are ahead.

It's the same two pair both times. So finish the sentence when you describe your hand to yourself: two pair **on this board**.

Today gives you three tools: finding the best possible hand, judging how wet the board is, and working out how strong you really are.

## Tool 1: find the nuts

The best possible hand on a board is called **the nuts**. Finding it takes a few seconds, and it tells you exactly how worried to be.

Go down this list and stop at the first yes:

1. **Is there a pair on the board?** Four of a kind is possible, and so are full houses.
2. **Are three or more cards the same suit?** A flush is possible. The best one is held with the highest card of that suit that isn't on the board. If the A♣ is out there, that's the K♣.
3. **Do three of the ranks fit inside five in a row,** like 9, 8 and 6? A straight is possible. The best one uses the highest cards that fit.
4. **None of these?** The best hand is three of the highest card on the board.

(A straight flush is possible when three close cards share a suit. It's so rare that you can ignore it.)

```hand
ask: What are the nuts here?
board: Qd 9d 4d Kc 2s
choices: ["A flush with the ace of diamonds", "A straight up to the ace", "Three of a kind, kings"]
answer: A flush with the ace of diamonds
why: The board isn't paired. Three diamonds make a flush possible, and the one with the ace is best.
verify: nuts
```

```hand
ask: And here?
board: Jc 8s 8h 4d 2c
choices: [Four eights, A full house with jacks, A straight]
answer: Four eights
why: The board is paired, so someone could hold the other two eights. After that come jacks full of eights.
verify: nuts
```

```hand
ask: And here?
board: Kd 8c 7s 3h 2d
choices: [Three kings, A straight, A flush]
answer: Three kings
why: No pair, no three of a suit, and no three ranks that fit inside five in a row. So it's a set of the top card.
verify: nuts
```

```hand
ask: One more. What's the best hand on this flop?
board: Jh 10c 8d
choices: ["A straight, queen high", "Three jacks", "A flush"]
answer: "A straight, queen high"
why: "Q and 9 make Q J 10 9 8. The other straight, with 9 and 7, is jack high and loses to it."
verify: nuts
```

Do this on every flop, even when you've folded. After a week you'll see it at a glance.

> *The name.* You'll hear that "the nuts" goes back to gamblers who bet the nuts off their own wagon wheels, and who would only risk being stranded with an unbeatable hand. Nobody seems to have any evidence for it. Repeat it anyway. It's better than the dictionary.

## Tool 2: wet or dry

A **dry** board has few draws. The ranks are far apart and the suits don't match. Whoever is ahead usually stays ahead.

A **wet** board has many: two or three of a suit, ranks close together. The best hand can change on any card, and lots of hands want to stay in.

```diagram
kind: boards
items:
  - {label: "Dry: king, seven, deuce, no suits in common", board: Ks 7d 2c}
  - {label: "Medium: a flush draw but few straights", board: Qh 8h 3c}
  - {label: "Wet: straights, flush draws and pairs everywhere", board: 10h 9h 8c}
```

Why it matters:

- **On a dry board,** a good hand is safe. You can bet small or even wait.
- **On a wet board,** a good hand is in danger. You need to charge people now, and be careful when the draw comes in.

```hand
ask: On which flop is a pair of aces in more danger?
hole: As Ad
choices: ["J♣ 10♣ 9♦", "Q♠ 7♦ 2♥"]
answer: "J♣ 10♣ 9♦"
why: Straights, two pairs, sets and strong draws are all likely there. On the other flop, almost nothing beats you.
```

A paired flop such as 8♣ 8♦ 3♠ is dry in a special way. It's hard for anyone to have anything, because there are only two eights left. But when someone does, they have a lot.

## Tool 3: how strong are you, really?

"Top pair" sounds strong and "middle pair" sounds weak, and neither tells you much. Try this instead: of all the hands someone could hold, how many do you beat?

- Top pair with a good kicker on a dry flop beats about nine hands in ten.
- Middle pair beats about three in four.
- Ace high, with no pair, beats about half.

Those sound comfortable until you remember that people don't stay in with random hands. Once someone has called two bets, the bad half of their hands is gone, and what's left is much stronger. So your "nine in ten" shrinks with every bet they call.

```hand
ask: You have top pair and they've called a bet on the flop and a bet on the turn. Compared with the flop, how strong is your hand now?
choices: ["Weaker, because the hands that would fold are gone", "The same, because your cards haven't changed", "Stronger, because they only called"]
answer: "Weaker, because the hands that would fold are gone"
why: Your cards are the same, but theirs are better on average than they were. You may still be ahead, with less room to spare.
```

## Who does this card help?

Every time a card arrives, ask: **who does this help?**

- **Cards that complete a draw** help the player who has been calling. That's what they were calling for.
- **High cards,** especially aces and kings, help the player who raised before the flop. They hold more of them.
- **Low, unconnected cards** help nobody. Players call these **blanks**.

```hand
ask: You bet the flop and turn with this hand and got called twice. The river is the 5♥. They suddenly bet the full pot. How strong is your hand now?
hole: Ac Kd
board: Kh 9h 4s 2c 5h
choices: [Much weaker than it was, About the same, Stronger]
answer: Much weaker than it was
why: The third heart completes the draw they were most likely calling with, and now they bet for the first time. One pair rarely wins here.
```

```hand
ask: You raised before the flop, bet a flop of 9♣ 6♦ 2♠, and got one call. Which turn card is best for you, even if you have nothing?
choices: [An ace, An eight, A six]
answer: An ace
why: You'd often have an ace after raising, and they usually wouldn't. The eight and the six help the medium cards that callers have.
```

## Boards that suit the raiser, boards that suit the caller

The player who raised before the flop has more big cards: aces, kings and high pairs. The caller has more small pairs and connected middle cards. So some flops belong to one side.

Here's what that does after a raise from under the gun and a call from the big blind. The middle column is how often the raiser's hands win on average if the cards just run out. The last one counts very strong hands: two pair with both cards, or better.

| Flop | Raiser wins | Very strong: raiser, caller |
| --- | --- | --- |
| A♦ K♠ 5♣ | {{edge UTG AdKs5c}} | {{strong UTG AdKs5c raiser}}, {{strong UTG AdKs5c caller}} |
| K♥ 7♦ 2♣ | {{edge UTG Kh7d2c}} | {{strong UTG Kh7d2c raiser}}, {{strong UTG Kh7d2c caller}} |
| J♣ 8♠ 3♦ | {{edge UTG Jc8s3d}} | {{strong UTG Jc8s3d raiser}}, {{strong UTG Jc8s3d caller}} |
| 7♠ 6♦ 5♣ | {{edge UTG 7s6d5c}} | {{strong UTG 7s6d5c raiser}}, {{strong UTG 7s6d5c caller}} |

Having better hands on average is called a **range advantage**. Having more of the very best hands is a **nut advantage**. They tell you what balanced play does next:

- **Better on average:** you can bet often.
- **More of the very best:** you can bet big.
- **Neither:** check more, even with a good pair.

The later the raise came from, the smaller these gaps are, because a button raiser has plenty of weak hands too.

You'll use this in two days, when you decide whether to bet a flop you missed.

```hand
ask: You raised from under the gun and the big blind called. On which flop should you be most careful, whatever you hold?
choices: ["7♠ 6♦ 5♣", "A♦ K♠ 5♣", "K♥ 7♦ 2♣"]
answer: "7♠ 6♦ 5♣"
why: They have the small pairs and connected cards that made sets, straights and two pair here. You mostly have big cards that missed.
```

> **Common mistake.** Looking only at your own two cards. When a new card comes, most beginners check whether it helped them. Ask first who else it helped.

```worked
title: A good hand that gets worse
you: CO
hole: Ah Qh
board: Qs 8c 3d 9s 10s
shows: {BTN: 8s 7s}
level: 3
steps:
  - play: f f f f f
    say: Everyone folds to you in the cutoff with A♥ Q♥.
  - you: r8
    ask: First in with AQ suited.
    choices: [Fold, Raise to $8]
    answer: Raise to $8
    why: A strong hand from any seat.
  - play: c f f
    say: "The button calls. The flop is Q♠ 8♣ 3♦. The pot is $19. What are the nuts? No pair, no three of a suit, no straight, so three queens. You have top pair with the best kicker."
  - you: r10
    ask: Is this board wet or dry, and what do you do?
    choices: ["Dry. Bet about half the pot", "Wet. Bet the full pot", "Dry. Check, and fold to a bet"]
    answer: "Dry. Bet about half the pot"
    why: "Few draws are possible. Weaker queens, eights and pairs like tens will call a modest bet."
  - play: c
    say: "They call. The turn is the 9♠. The pot is $39. Look again: now J 10 makes a straight (Q J 10 9 8), and there are two spades."
  - you: r26
    ask: You're probably still ahead. What's different?
    choices: ["There are draws now, so a bigger bet makes sense", "Nothing. You still have top pair, so bet the same as before", "The nine has probably beaten you, so check and fold to a bet"]
    answer: "There are draws now, so a bigger bet makes sense"
    why: "The board got wetter. Weaker queens still call, and spades and straight draws should pay to see the river. Two thirds of the pot is about right."
  - play: c
    say: "They call again. The river is the 10♠. The pot is $91. Go down the list: no pair, but three spades, so a flush is possible. Any jack also makes a straight."
  - you: k
    ask: Your hand hasn't changed. Has its value?
    choices: ["Yes, a lot. Check", "No. Bet again for value"]
    answer: "Yes, a lot. Check"
    why: "Every draw that called you just got there: flushes, and any hand with a jack. What worse hand calls a bet now? Almost none."
  - play: r60
    say: They bet $60 into $91.
  - you: f
    ask: The price needs {{need 151 60}}. Do you win that often?
    choices: [Call $60, Fold]
    answer: Fold
    why: "On this card, from a player who only called before, a big bet is nearly always a flush or a straight. They had 8♠ 7♠: a pair on the flop, a flush draw on the turn and a flush now. You bet when you were ahead and stopped when the board changed. That's a well-played hand, even though you lost $44."
```

```remember
- "Find **the nuts** on every street: paired board, flush, straight, or a set of the top card."
- "Dry board: your good hand is safe. Wet board: charge the draws now."
- "Each bet they call makes the rest of their hands stronger."
- "New card? Ask who it helps before you ask whether it helped you."
- "High flops suit the raiser, who can bet often. Low, connected flops suit the caller, so check more."
```

```check
- ask: Which flop is driest?
  choices: ["K♠ 7♦ 2♣", "Q♥ J♥ 9♣", "8♠ 7♠ 6♦"]
  answer: "K♠ 7♦ 2♣"
  why: No flush draw, and the ranks are too far apart for a straight draw to matter.
- ask: What does "the nuts" mean?
  choices: ["The best possible hand on this board", "Any hand that's a flush or better", "The card you need to win the hand"]
  answer: The best possible hand on this board
  why: It changes with each new card, so look for it again on every street.
- ask: The board is 10♠ 10♦ 6♠ 3♥ and you hold two spades, so any spade gives you a flush. What should you still worry about?
  choices: ["A full house already beating a flush", "Nothing, because a flush beats anything", "Nothing at all"]
  answer: A full house already beating a flush
  why: On a paired board, some hands beat a flush even when you hit.
- ask: You raised, one player called, and the flop is A♦ K♣ 5♠. Who does it favor?
  choices: [You, The caller, Neither]
  answer: You
  why: Raisers hold more aces and kings than callers do.
- ask: What is a range advantage?
  choices: ["Holding better hands on average than the other player", "Being last to act on every street after the flop", "Having more chips"]
  answer: Holding better hands on average than the other player
  why: It lets you bet often. The flop can give it to either side, whatever two cards you happen to hold.
- ask: One player has more of the very best hands on this board. What does that allow?
  choices: [Big bets, Only checks, Seeing the next card free]
  answer: Big bets
  why: The other side can't raise comfortably, because you're the one who could have it. That's a nut advantage.
- ask: You hold two pair on 9♠ 8♠ 7♠ 6♦. How strong is it?
  choices: [Fragile, Nearly unbeatable]
  answer: Fragile
  why: Any five or ten makes a straight and any two spades make a flush.
- ask: What are the nuts on K♥ 9♠ 5♦ 2♣ 2♠?
  choices: [Four twos, A full house with kings, Three kings]
  answer: Four twos
  why: The board has a pair of twos, so the other two are possible.
- ask: What are the nuts on A♣ J♣ 6♦ 4♣ 9♥?
  choices: [A flush with the king of clubs, Three aces, A flush with the ace of clubs]
  answer: A flush with the king of clubs
  why: The ace is on the board already, so the king is the highest club anyone can hold.
- ask: What are the nuts on Q♦ 9♠ 5♥?
  choices: [Three queens, A straight, Two pair]
  answer: Three queens
  why: "Queen, nine and five don't fit inside five in a row, and there are no three cards of one suit."
- ask: What is a blank?
  choices: ["A new card that probably helps nobody", "A card that completes the most likely draw", "A hand that hasn't made a pair yet"]
  answer: A new card that probably helps nobody
  why: On K 9 8 with a flush draw, a black deuce on the turn is a blank.
- ask: The turn brings a third heart. Who does it usually help?
  choices: [The player who has been calling, The player who has been betting, Nobody]
  answer: The player who has been calling
  why: Flush draws call. Now they've arrived.
- ask: Which hand is strongest compared with what's possible?
  choices: ["Top pair on K♦ 7♣ 2♠", "Two pair on J♠ 10♠ 9♠", "Three nines on 9♦ 8♦ 7♦ 6♦"]
  answer: "Top pair on K♦ 7♣ 2♠"
  why: Little beats top pair on a dry board. The other boards are full of straights and flushes.
- ask: You have ace high on the flop and one opponent. Before any betting, about how many hands do you beat?
  choices: [About half, Almost none, About nine in ten]
  answer: About half
  why: Most hands miss most flops, so ace high is often best until someone shows interest.
- ask: Why is 7♦ 6♣ 5♠ a bad flop for someone who raised before the flop with A♠ K♠?
  choices: ["Callers have more hands that fit it", "It has no high cards, so nobody can have a good hand", "An ace counts as a low card when the board is this low"]
  answer: Callers have more hands that fit it
  why: Small pairs, 87 and 65 are calling hands. The raiser mostly has big cards.
- ask: The board is 9♣ 9♦ 4♠. Two players check. What does it probably mean?
  choices: [Nobody has much, Someone surely has a nine, A flush is coming]
  answer: Nobody has much
  why: With two nines on the board, only two are left. Paired flops usually miss everyone.
```
