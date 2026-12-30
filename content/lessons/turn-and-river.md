---
intro: The bets get bigger on the turn and river, so mistakes cost more. The guide here is simple. Keep betting good hands, and believe big bets from quiet players.
---
## The turn: keep going or stop

You bet the flop and got called. Now what?

**Bet again** when you still beat most of the hands that called, when you picked up a strong draw, or when the new card is good for you.

**Check** when the turn helped them more than you, or when your hand is decent but you'd hate to face a raise. Checking a medium hand keeps the pot small. That's called **pot control**.

```hand
ask: You bet the flop and one player called. They check the turn.
hole: As Kh
board: Kd 9d 4c 2s
facts: {Pot: $50}
choices: [Bet $35, Check]
answer: Bet $35
why: The 2♠ changes nothing. Weaker kings, nines and diamond draws will all pay again. Checking lets the draws see the river for free.
```

```hand
ask: Different hand. You bet the flop with middle pair and got called. They check the turn.
hole: 10c 9c
board: Ks 10d 5h 7c
facts: {Pot: $36}
choices: [Check, Bet $36]
answer: Check
why: Hands that call a second bet mostly beat a pair of tens. Check, see the river, and aim for a cheap showdown.
```

## The river: no more cards

On the river, draws are finished. Every hand is one of three kinds:

1. **Strong enough to bet for value.** Worse hands will call. Bet.
2. **Medium.** It wins sometimes at showdown, but a bet only gets called by better. Check.
3. **Nothing.** You can't win by checking. Give up or bluff.

The biggest leak for most new players is checking the first kind. If you have a good hand and they've been calling, bet.

```hand
ask: You've bet twice and been called twice. They check the river. What kind of hand is this?
hole: Qd Qs
board: Jh 7c 4s 3d 2c
facts: {Pot: $90}
choices: [Bet $60 for value, Check]
answer: Bet $60 for value
why: Any jack, and many smaller pairs, will call again. Very few hands beat you on this board.
```

## When they raise

At low stakes, a raise on the turn or river almost always means a strong hand. These players will happily call with weak hands but seldom bluff-raise. When someone who has been calling suddenly raises, one pair is usually beaten.

```hand
ask: You bet the turn with this hand. A quiet player who only calls now raises to $120.
hole: Ah Kc
board: Ks 8s 7d 6c
facts: {Pot: $220, To call: $80, Player: "Calls a lot, never raises"}
choices: [Fold, Call $80, Raise all in]
answer: Fold
why: "The price needs {{need 220 80}}. That looks cheap, but a passive player's turn raise here is nearly always two pair, a set or a straight, and another bet is coming."
```

## Calling on the river

When you can only beat a bluff, use pot odds. Ask how often this player really bluffs. Against a bet of two thirds of the pot, you need to be right {{need 167 67}} of the time. Some players bluff that often. Many at $1/$2 don't come close.

```check
- ask: You have a strong hand on the river and they check. What's the usual mistake?
  choices: [Checking behind, Betting too much, Showing your cards]
  answer: Checking behind
  why: It's your last chance to be paid.
- ask: What is pot control?
  choices: [Checking a medium hand to keep the pot small, Counting the pot, Betting to win the pot now]
  answer: Checking a medium hand to keep the pot small
  why: You reach the showdown without paying off better hands.
- ask: A passive player raises your river bet. What does it usually mean?
  choices: [A very strong hand, A bluff, A draw]
  answer: A very strong hand
  why: There are no draws left on the river, and passive players rarely bluff-raise.
- ask: You have a medium pair on the river and they check to you. Worse hands won't call. What do you do?
  choices: [Check, Bet half the pot, Go all in]
  answer: Check
  why: A bet would fold out worse hands and get called by better ones.
- ask: Which turn card is best for the player who raised before the flop on 9♣ 6♦ 2♠?
  choices: [An ace, An eight, A six]
  answer: An ace
  why: Raisers hold more aces. Eights and sixes help the medium cards that callers have.
```
