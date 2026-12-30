---
intro: Most low-stakes players fall into one of four types. Spot the type early and change how you play.
---
## Two questions

Watch each player for a few rounds and ask:

1. **How many hands do they play?** Few is **tight**. Many is **loose**.
2. **Do they bet and raise, or check and call?** Betting is **aggressive**. Calling is **passive**.

You can learn most of this from hands you've folded, so keep watching.

```diagram
kind: types
```

## The calling station (loose and passive)

This is the most common type at $1/$2, and your best customer. They see lots of flops and call with any pair.

- Bet good hands bigger, on every street.
- Don't bluff.
- If they raise, believe them.

```hand
ask: A calling station checks to you on the river after calling twice.
hole: Kd Qs
board: Kh 8c 5s 5d 3h
facts: {Pot: $64}
choices: [Bet $50, Bet $15, Check]
answer: Bet $50
why: They'll call $50 with almost everything that would call $15, including eights and small pairs.
```

## The tight, cautious player (often called a nit)

They wait for great hands and play them carefully.

- Raise their blinds and take small pots.
- When they bet big, fold everything but your best hands.

```hand
ask: Someone who has played three hands in two hours raises to $12 from early position. What now?
hole: Ad Js
facts: {Your seat: Cutoff}
choices: [Fold, Call $12, Raise to $36]
answer: Fold
why: Their range is mostly big pairs and AK. You'd be behind nearly all of it.
```

## The maniac (loose and aggressive)

They raise constantly, often with nothing. It's stressful, and it's profitable if you stay calm.

- Wait for a decent hand, then call them down.
- Let them do the betting. Don't scare them off.
- Try to sit on their left, so you act after them.

```hand
ask: A maniac has bet every street and now bets $60 into $80.
hole: Ks Jc
board: Kd 9h 6c 4s 2d
facts: {Pot before the bet: $80, Bet to you: $60}
choices: [Call, Fold, Raise all in]
answer: Call
why: "You need to win {{need 140 60}} of the time. Against someone who bluffs this much, top pair wins far more than that. Raising would only make the bluffs fold."
```

## The solid regular (tight and aggressive)

They play few hands and play them well. You want to be this player.

- Avoid big pots against them without a strong hand.
- Look for easier opponents. There are usually several at the table.

## Change your mind when you see new evidence

One strange hand doesn't make a maniac. Someone who raised three times in a row may just have had cards. Hold a loose first opinion and update it.

People also change during a night. A careful player who just lost a big pot may start playing like a maniac. That's called being on **tilt**.

```check
- ask: Someone plays 55% of hands and almost never raises. What type are they?
  choices: [Calling station, Maniac, Tight player]
  answer: Calling station
  why: Many hands, little raising.
- ask: What's the best way to beat a calling station?
  choices: [Bet good hands big and don't bluff, Bluff often, Avoid them]
  answer: Bet good hands big and don't bluff
  why: They make the mistake of calling too much. Let them.
- ask: A nit who hasn't played in an hour re-raises you. You have a pair of tens. What's usually right?
  choices: [Fold, Go all in, Raise again]
  answer: Fold
  why: Their re-raising range is mostly bigger pairs.
- ask: Where do you want a maniac to sit?
  choices: [On your right, On your left]
  answer: On your right
  why: Then they act first, and you can decide after seeing their raise.
- ask: A careful regular just lost a huge pot and is now raising every hand. What's likely?
  choices: [They're on tilt, They're getting great cards, They've always played this way]
  answer: They're on tilt
  why: A sudden change right after a loss is a strong sign.
```
