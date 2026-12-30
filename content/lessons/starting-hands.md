---
intro: Folding before the flop is the most profitable skill in low-stakes poker. This chapter gives you a chart to follow while you build judgment.
---
## Most hands are folds

At a $1/$2 table, many players see the flop with half their hands. A solid player plays about one in five. The difference is where much of your profit comes from: you arrive with better cards, so you make better pairs with better kickers.

## Raise or fold when you're first in

If everyone has folded to you, either raise or fold. Just calling the big blind is called **limping**. It can't win the blinds right away, and it invites everyone in against you.

A standard raise is about 3 times the big blind. Many live games run bigger, so $8 or $10 is common at $1/$2. Use the same size with every hand you raise. If aces get $15 and small pairs get $6, people notice.

Here is what to raise from under the gun, {{range UTG}} of hands:

```diagram
kind: range
seat: UTG
```

And from the button, {{range BTN}} of hands:

```diagram
kind: range
seat: BTN
```

Pairs run along the diagonal. Suited hands are above it and offsuit hands below. You don't need to memorize every square. Learn the tightest seat and the loosest one, then fill in between.

```hand
ask: Everyone folds to you in the cutoff.
hole: 9h 8h
facts: {Your seat: Cutoff}
choices: [Fold, Call, Raise]
answer: Raise
why: Suited connectors make straights and flushes, and only three players are left to act.
verify: chart open CO
```

## When someone has limped

Weak players limp often. With a good hand, raise to play against them alone: about 4 big blinds plus one for each limper. Two limpers at $1/$2 means about $12. With small pairs and suited connectors, you can call behind and hope for a cheap flop.

```hand
ask: Two players limp for $2. You're on the button.
hole: Ad Qs
facts: {Your seat: Button, In the pot: $7}
choices: [Fold, Call $2, Raise to $12]
answer: Raise to $12
why: AQ is well ahead of the hands people limp with. Raise to thin the field and build a pot while you have position.
verify: chart limped BTN
```

## When someone has raised

Now you need a better hand than you'd raise with yourself, because the raiser has already said theirs is good.

- **Re-raise** (called a **3-bet**) with your best hands: queens or better and AK against an early raise, a little wider against a late one. Make it about 3 times their raise in position, or 4 times from the blinds.
- **Call** with hands that can make something big, such as pairs and strong suited cards, mostly in position.
- **Fold** the rest, including hands like AJ offsuit against an early raise. When you both make a pair of aces, you're often the one with the smaller kicker. That's called being **dominated**.

Here's why domination hurts. AJ offsuit against AQ offsuit wins only {{equity AhJd v AcQs}}.

```hand
ask: A tight player under the gun raises to $8. You're in the hijack.
hole: Ac Jd
facts: {Your seat: Hijack, Raise from: Under the gun}
choices: [Fold, Call $8, Raise to $24]
answer: Fold
why: Most hands that raise from under the gun either beat AJ or share an ace with a better kicker.
verify: chart raised HJ UTG
```

```hand
ask: Same raise, same seat.
hole: 7c 7d
facts: {Your seat: Hijack, Raise from: Under the gun}
choices: [Fold, Call $8, Raise to $24]
answer: Call $8
why: "You'll flop three sevens about {{hit 2 50 3}} of the time. That's rare, but when it happens you can win a whole stack."
verify: chart raised HJ UTG
```

## The big blind is special

You already have $2 in, and you close the action. That lets you call a raise with more hands, especially against late seats. If nobody raises, never fold: checking is free.

```check
- ask: Everyone has folded to you and you want to play. What should you nearly always do?
  choices: [Raise, Limp, Go all in]
  answer: Raise
  why: Raising can win the blinds at once, and it thins the field when it doesn't.
- ask: Three players limp at $1/$2. You have a strong hand in late position. About how much do you raise to?
  choices: ["$14", "$6", "$40"]
  answer: "$14"
  why: About 4 big blinds plus one per limper is 7 big blinds, or $14.
- ask: Why is KJ offsuit risky against an early raise?
  choices: [Better kings and jacks are common in the raiser's hands, It can't make a straight, It's too strong to call with]
  answer: Better kings and jacks are common in the raiser's hands
  why: When you make a pair, you're often up against the same pair with a better kicker.
- ask: Which hand do you raise from any seat?
  hole: Js Jd
  choices: [This one, "No hand is good from every seat"]
  answer: This one
  why: Jacks are in the top few percent of hands. Raise them from anywhere.
- ask: You raised A♠ K♠ and someone re-raised. What's reasonable?
  choices: [Raise again or call, Always fold]
  answer: Raise again or call
  why: AK suited is one of the best starting hands and does fine even against most re-raises.
```
