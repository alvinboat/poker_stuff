---
intro: You can't know someone's exact cards. You can work out which hands they'd play this way, and narrow the list as they act.
---
## Think in lists, not guesses

New players try to guess one hand: "He has ace-king." Good players think of every hand that fits, called a **range**. Then they ask how their own hand does against the whole list.

Start with what the player does before the flop. A tight player who raises under the gun might have about {{range UTG}} of hands. Someone who limps on the button could have half the deck.

```hand
ask: A tight player raises under the gun. Which hand is least likely?
choices: [8♠ 5♠, A♥ K♣, J♦ J♣]
answer: 8♠ 5♠
why: Tight players fold 85 suited from there. The other two are standard raises.
```

## Count the combinations

Some hands are more common than others simply because there are more ways to be dealt them.

- A specific pair, such as QQ: **6** ways
- A specific unpaired hand, such as AK: **16** ways (4 suited, 12 offsuit)

So if someone would play QQ, KK, AA and AK the same way, that's 18 combinations of pairs and 16 of AK. Nearly half the time, they have AK.

Cards you can see reduce the count. If there's an ace on the board, only 3 ways to have AA are left, not 6.

```hand
ask: You think they have either AK or a pair of queens. The board is 9♠ 6♦ 2♣. Which is more likely?
choices: [AK, Queens, Equally likely]
answer: AK
why: There are 16 ways to hold AK and only 6 to hold queens.
```

## Narrow it street by street

Every action removes some hands:

- **They call the flop.** Take out the hands with nothing. Pairs and draws remain.
- **They call the turn too.** Weak pairs start to drop out, unless they call everything.
- **They raise.** Mostly two pair or better, and a few strong draws.
- **They check twice.** They probably don't have much.

Never add a hand back in. If they'd have folded it before the flop, they don't have it on the river.

```hand
ask: A sensible player calls your raise, calls a big bet on the flop, and calls again on the turn. The river completes no draws, and they check. What do they mostly have?
board: Qs 8d 3c 5h 2d
choices: ["One pair, usually a queen", A bluff, A straight]
answer: One pair, usually a queen
why: They liked their hand enough to call twice, but never raised. That's how most people play top pair.
```

## Play against the whole range

Once you have a list, compare your hand with it. AJ on an ace-high flop is ahead of someone who would call with any ace. It's behind someone who would only raise with two pair or better.

Against the top hands, QQ or better and AK, a pair of jacks wins about {{vsrange JsJd QQ+,AK}} of the time. Against a loose player's range of any pair, any ace and any two high cards, it wins about {{vsrange JsJd 22+,A2s+,A2o+,KTs+,KTo+,QTs+,QTo+,JTs,JTo}}. Your cards are the same. The range changes everything.

```check
- ask: What is a range?
  choices: [All the hands someone could have here, The size of a bet, The distance between two cards]
  answer: All the hands someone could have here
  why: You then compare your hand with the whole list.
- ask: How many ways can someone be dealt pocket kings, if you can't see any kings?
  choices: ["6", "4", "16"]
  answer: "6"
  why: Four kings make six different pairs.
- ask: There's a king on the board. How many ways are left to hold pocket kings?
  choices: ["3", "6", "1"]
  answer: "3"
  why: Three kings remain, and they form three pairs.
- ask: They called before the flop, then raised big on the turn. What happens to their range?
  choices: [It gets stronger and narrower, It gets wider, It stays the same]
  answer: It gets stronger and narrower
  why: Few hands want to raise the turn, and most of those are strong.
- ask: A loose player limps in. What should you assume?
  choices: [A wide range of medium and weak hands, Aces, Exactly one hand]
  answer: A wide range of medium and weak hands
  why: Players like this limp with nearly anything and usually raise their best hands.
- ask: Which are you more likely to be up against, if they'd play both the same way?
  choices: [AK, AA, They're equally likely]
  answer: AK
  why: There are 16 ways to be dealt AK and 6 ways to be dealt AA.
- ask: They call your bet on a flop with two spades. The turn is a third spade and they suddenly bet big. What should you add weight to?
  choices: [Flushes, Hands that missed, Small pairs]
  answer: Flushes
  why: A flush draw fits both actions. They called to hit it, and now they're betting it.
- ask: A tight player raises under the gun. The flop is 7♣ 6♣ 5♦. What do they mostly have?
  choices: [Big cards and big pairs, Straights, Small connected cards]
  answer: Big cards and big pairs
  why: Tight players fold hands like 98 and 43 from that seat, so this flop rarely helps them.
- ask: You hold a king and there's a king on the board. How does that change their chance of having a pair of kings?
  choices: [It's less likely, It's more likely, It doesn't change]
  answer: It's less likely
  why: Only two kings are left for them to hold.
- ask: Someone checks the flop, the turn and the river. What does their range look like?
  choices: [Mostly weak hands, Mostly very strong hands, Only draws]
  answer: Mostly weak hands
  why: People bet their good hands at some point. Checking three times usually means there wasn't one.
```
