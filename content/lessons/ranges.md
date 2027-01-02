---
intro: You can't know someone's exact cards, but you can list the hands they'd play this way and shorten the list each time they act. This lesson shows how to do that for them, and then for yourself.
---
## Think in lists, not guesses

New players try to guess one hand: "It's ace-king." Then the cards come over, it's a pair of sixes, and they feel tricked.

Good players think of **every hand that fits**. That list is called a **range**. Then they ask how their own hand does against the whole list, including the parts that don't frighten them.

You've been doing this already. "What worse hands will call?" is a question about a range. Today you do it on purpose, from the first action.

```hand
ask: You have top pair and someone bets. Which question is the most useful?
choices: ["Which hands would they bet here, and how many do I beat?", "Do they look like someone who has two pair or better here?", "Are they bluffing this time, or do they really have it?"]
answer: "Which hands would they bet here, and how many do I beat?"
why: The other two ask for a single yes or no that you can't know. A list you can estimate.
```

## Step 1: start before the flop

The first action tells you the most, because it removes the most hands. Here's a rough guide to how most people play:

| They did this | Their range |
| --- | --- |
| Tight player raises under the gun | About {{range UTG}} of hands: big pairs, AK, AQ, a few suited hands |
| Average player raises on the button | About a third to a half of all hands |
| Someone limps | Medium and weak hands: small pairs, suited cards, K9, Q10. Rarely a big pair |
| Someone calls a raise | Pairs up to tens, suited connectors, AJ, KQ. With QQ or better they'd usually re-raise |
| Someone re-raises | QQ, KK, AA, AK. From balanced players, a few bluffs like A5 suited too |

These are starting points. Once you've watched a player for an hour, use what you've seen.

```more
title: how players write this down
text: |
  Books, charts and forums all use the same shorthand, and it looks worse than it is:
  - **88+** is eights and every higher pair. **22-66** is only the pairs from twos to sixes.
  - **A10s+** is A10, AJ, AQ and AK suited. The ace stays put and the other card climbs.
  - **KJo** is king-jack offsuit, and just **KJ** is both kinds.
  - **x** is any card: **Kx** is a king with anything.
  - For the betting, **3b** is a re-raise, **x/c** is check and then call, and **x/r** is check and then raise.

  So "UTG opens 66+, A10s+, KQo, hero 3b QQ+, AK" is one short sentence about two ranges. Hero is always the person telling the story, however it turned out.
```

```hand
ask: A tight player raises under the gun. Which hand is least likely?
choices: ["8♠ 5♠", "A♥ K♣", "J♦ J♣"]
answer: "8♠ 5♠"
why: Tight players fold 85 suited from there. The other two are standard raises.
```

```hand
ask: An ordinary player just calls your raise. Which hand can you nearly rule out?
choices: ["K♠ K♥", "9♦ 9♣", "Q♥ J♥"]
answer: "K♠ K♥"
why: Nearly everyone re-raises with kings. So when a scary board comes, you don't need to fear them.
```

## Step 2: count the ways

There are more ways to be dealt two different cards than a pair. Any of the four aces can come with any of the four kings, which makes 16 ways to hold AK: 4 suited and 12 offsuit. Two queens out of four can only be picked in 6 ways. So if someone would play both the same way, they usually have AK.

Each of those ways is called a [[combo]], short for combination.

```hand
ask: You think they have either AK or a pair of queens. The board is 9♠ 6♦ 2♣. Which is more likely?
choices: [AK, Queens, They're equally likely]
answer: AK
why: There are 16 ways to hold AK and only 6 to hold queens.
```

Cards you can see make hands rarer. If you have a king and there's one on the board, it's very unlikely that they have a pair of kings.

```hand
ask: There's a king on the board, and you don't have one. How many ways can someone hold AK?
choices: ["12", "16", "6"]
answer: "12"
why: Four aces, and the three kings that are left. 4 × 3 = 12.
```

```more
title: pairs and AK together
text: |
  Say someone plays QQ, KK, AA and AK the same way. That's 18 ways to have a pair and 16 to have AK. Nearly half the time they have AK, which has nothing until it hits.

  Cards you can see lower the count. With one ace on the board, only 3 ways to hold AA are left instead of 6. If you hold one too, just 1.
```

## Step 3: narrow it street by street

Every action removes some hands:

- **They call the flop.** Take out the hands with nothing. Pairs and draws remain. The very strongest hands often raise, so there are fewer of those too.
- **They call the turn too.** Weak pairs drop out, unless they call everything.
- **They raise.** Two pair or better, and a few strong draws.
- **They check twice.** They probably don't have much.
- **They suddenly bet big when a draw arrives.** The draw is now most of the list.

One rule keeps you honest: **never add a hand back in.** If they'd have folded it before the flop, they don't have it on the river, however scary the board looks.

```hand
ask: A sensible player calls your raise, calls a big bet on the flop, and calls again on the turn. The river completes no draws, and they check. What do they mostly have?
board: Qs 8d 3c 5h 2d
choices: ["One pair, usually a queen", "A bluff", "A straight"]
answer: "One pair, usually a queen"
why: They liked their hand enough to call twice, but never raised. That's how most people play top pair.
```

```hand
ask: A tight player raised under the gun. The board runs out with four cards that make a straight for anyone with a six. Should you be worried about a six?
board: 9c 8d 7s 5h Kd
choices: ["Not much. They'd have folded nearly every six before the flop", "Yes. Four cards to a straight means someone nearly always has it by now"]
answer: "Not much. They'd have folded nearly every six before the flop"
why: "Only a pair of sixes, or something like A6 suited, fits. That's a few combinations out of a long list of big cards."
```

## Step 4: play against the whole list

Now compare your hand with everything that's left. Take a pair of jacks before the flop:

- Against QQ or better and AK, it wins about {{vsrange JsJd QQ+,AK}} of the time.
- Against a loose player's any pair, any ace and any two high cards, about {{vsrange JsJd 22+,A2s+,A2o+,KTs+,KTo+,QTs+,QTo+,JTs,JTo}}.

Against the first list you should fold to a big re-raise. Against the second you should be delighted. So when someone asks "what do you do with jacks?", ask them who raised.

```hand
ask: You have jacks before the flop. A tight player and a loose player each go all in for $80. Against which one is calling better?
hole: Js Jd
choices: [The loose player, The tight player, It's the same]
answer: The loose player
why: Jacks are well ahead of a wide range and well behind a range of big pairs and AK.
```

## Your own range

It works on you, too. To a good opponent you're a list as well: every hand you'd have played this way.

That's the main idea of balanced play. Don't only ask "what do I do with this hand?" Ask **"what would I do with every hand I could have here?"** Then find the place of the one you hold.

Say you raised under the gun, the big blind called, and you've bet the flop and the turn. The board is K♠ 8♦ 3♣ 5♥ 2♦. Here are your strong hands:

| Your hand | Ways |
| --- | --- |
| AK | 12 |
| AA | 6 |
| KK or 88 | 3 each |
| KQ suited | 3 |

That's 27. Suppose those are the only hands you bet on the river. Then a careful player folds every time, and your best hands win nothing extra. But if you also bet some hands that missed, like Q♥ J♥, they can't tell which kind you have. Now they have to call some of the time.

Checks work the same way. If you check only when you've missed, a careful player bets every time you check. So a few strong hands belong there too, as you saw when you were first to act on the flop.

How many misses should you add? That depends on how much you bet, and it's tomorrow's subject.

```hand
ask: A careful opponent has noticed that you bet the river only with very strong hands. What should they do when you bet?
choices: [Fold nearly everything, Call with any pair, Raise as a bluff]
answer: Fold nearly everything
why: Your bet tells them what you have. Adding some bluffs hides it, and that's what gets your strong hands paid.
```

> **How to practice at a table.** Pick one player per round, even when you've folded. Say their range to yourself after each action. When the cards come over, check whether the hand was on your list. After a few evenings, it will be.

```worked
title: A list that shrinks
you: BTN
hole: Kd Kc
board: Jh 8h 3c 2s 9d
shows: {HJ: Ah Jd}
level: 3
steps:
  - play: f f f f r8 f
    say: "The hijack raises to $8. They're a fairly average player, so their range is about a fifth of all hands: pairs, aces, and high cards. You have two kings on the button."
  - you: r24
    ask: How does your hand do against that list?
    choices: ["Very well. Raise to $24", "Badly, they may have aces. Call $8"]
    answer: "Very well. Raise to $24"
    why: "Aces are 6 combinations out of about 250. Play against the list, not against the worst hand on it."
  - play: f f c
    say: "They call. What drops out? Weak hands fold to a re-raise, and most people raise again with aces. Left: pairs from sevens to queens, AK, AQ, AJ suited or not, KQ suited. The flop is J♥ 8♥ 3♣ and the pot is $51."
  - play: k
    say: "They check. That tells you little. Most people check to the raiser."
  - you: r30
    ask: Which hands on that list can call a bet?
    choices: ["Jacks, nines, tens, queens, and heart draws", "Only the sets: eights, nines and jacks", "None of them, after the way they've played"]
    answer: "Jacks, nines, tens, queens, and heart draws"
    why: "Plenty of hands that you beat. Of the ones that beat you, only three jacks and three eights fit. That's a clear value bet."
  - play: c k
    say: "They call. Take out the hands that missed: AK and AQ without hearts. Left: AJ, tens, nines, queens, and some flush draws. The turn is the 2♠. The pot is $111 and they check."
  - you: r65
    ask: Does the 2♠ add anything to the list?
    choices: ["No. Bet $65", "Yes, someone could have twos. Check"]
    answer: "No. Bet $65"
    why: "Never add a hand back in. Nobody called a re-raise and a flop bet with a pair of twos. You're ahead of nearly everything left."
  - play: c k
    say: "They call. The river is the 9♦. It completes 10 7 for a straight and gives nines a set. Few of those are on the list. The pot is $241 and they check with $81 left."
  - you: r81
    ask: What's left, and how does your hand do?
    choices: ["Mostly jacks and missed draws. Bet the last $81", "Mostly straights that just got there. Check and fold"]
    answer: "Mostly jacks and missed draws. Bet the last $81"
    why: "AJ alone is 12 combinations: four aces with three jacks. Straights would need 10 7 or Q 10, and those folded long ago or were never there."
  - play: c
    say: "They call and show A♥ J♦. You win $403. You never knew what they had. You only knew the list, and that was enough."
```

```remember
- "A range is every hand that fits. Compare your hand with the list, not with its worst part."
- "A pair can be dealt 6 ways, an unpaired hand 16 ways."
- "Each action removes hands. Never add one back in."
- "Callers have medium hands. Raisers have strong ones. Limpers are weak."
- "The same hand can be a call against one player and a fold against another."
- "You have a range too. Ask what you'd do with every hand you could hold here."
```

```check
- ask: What is a range?
  choices: ["All the hands someone could have here", "The size of a bet", "How far apart two cards are in rank"]
  answer: All the hands someone could have here
  why: You then compare your hand with the whole list.
- ask: They called before the flop, then raised big on the turn. What happens to their range?
  choices: ["It gets stronger and narrower", "It gets wider, because they could be bluffing", "It stays the same"]
  answer: It gets stronger and narrower
  why: Few hands want to raise the turn, and most of those are strong.
- ask: A loose player limps in. What should you assume?
  choices: ["A wide range of medium and weak hands", "A big pair that they're trying to hide", "One hand in particular, which you can work out"]
  answer: A wide range of medium and weak hands
  why: Players like this limp with nearly anything and usually raise their best hands.
- ask: Which are you more likely to be up against, if they'd play both the same way?
  choices: [AK, AA, They're equally likely]
  answer: AK
  why: Four aces times four kings makes 16 ways to be dealt AK. There are only 6 ways to be dealt two aces.
- ask: They call your bet on a flop with two spades. The turn is a third spade and they suddenly bet big. What should you add weight to?
  choices: [Flushes, Hands that missed, Small pairs]
  answer: Flushes
  why: A flush draw fits both actions. They called to hit it, and now they're betting it.
- ask: A tight player raises under the gun. The flop is 7♣ 6♣ 5♦. What do they mostly have?
  choices: [Big cards and big pairs, Straights, Small connected cards]
  answer: Big cards and big pairs
  why: Tight players fold hands like 98 and 43 from that seat, so this flop rarely helps them.
- ask: You hold a king and there's a king on the board. How does that change their chance of having a pair of kings in hand?
  choices: ["It's much less likely", "It's more likely", "It doesn't change"]
  answer: "It's much less likely"
  why: Only two kings are left, so there's one way instead of six.
- ask: Someone checks the flop, the turn and the river. What does their range look like?
  choices: [Mostly weak hands, Mostly very strong hands, Only draws]
  answer: Mostly weak hands
  why: People bet their good hands at some point. Checking three times usually means there wasn't one.
- ask: A player calls your raise before the flop. The flop is A♠ 9♦ 4♣, you bet, and they call again. Which hand fits both calls best?
  choices: ["A♣ 10♣", "A♥ A♦", "Q♣ 7♦"]
  answer: "A♣ 10♣"
  why: Aces would have re-raised before the flop. Q7 has nothing to call with. A medium ace fits perfectly.
- ask: What does "never add a hand back in" mean?
  choices: ["If they'd have folded it earlier, they can't have it now", "If you folded a hand once, don't play it again in the same session", "Once you've decided what they have, you shouldn't change your mind"]
  answer: "If they'd have folded it earlier, they can't have it now"
  why: The list only gets shorter. A scary river card doesn't put new hands on it.
- ask: You have Q♠ Q♥ and a tight player has re-raised twice before the flop. What's their range?
  choices: ["KK, AA, and sometimes AK", "Any pair", "Half of all hands"]
  answer: "KK, AA, and sometimes AK"
  why: Against that list, even queens are usually behind.
- ask: The board is K♠ 8♦ 3♣ and you don't have an eight. How many ways can someone hold a pair of eights?
  choices: ["3", "6", "1"]
  answer: "3"
  why: Three eights are left, and there are three ways to pick two of them.
- ask: What does it mean to think about your own range?
  choices: ["Asking what you'd do with every hand you could have here", "Remembering which hands you've already played and folded tonight", "Playing only hands that are near the top of the chart"]
  answer: "Asking what you'd do with every hand you could have here"
  why: That's what your opponent is up against. Your bets should make sense for the whole range, not just for today's two cards.
- ask: Why is it a mistake to think "they always have it"?
  choices: ["You're playing against the scariest hand and not the whole list", "Nobody ever has the best hand, so you can nearly always call them", "It makes you nervous, and the others can see that on your face"]
  answer: "You're playing against the scariest hand and not the whole list"
  why: You'd fold too much. Count how much of the list you beat, then compare it with the price.
```
