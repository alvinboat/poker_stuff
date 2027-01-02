---
intro: This lesson gives you a chart of hands to raise from every seat, and the idea behind the charts, which the rest of the course builds on.
---
## Most hands are folds

Most beginners see the flop with half their hands. A strong player plays about one in five.

If you learned nothing else, closing that gap would already put you ahead of most tables. Better cards before the flop make better pairs after it, with better kickers, and now the other player is the one paying to find out.

The price is boredom. At a real table you'll sometimes go twenty minutes without playing a hand. Today's practice table squeezes 20 decisions into ten minutes, so it can't prepare you for that part.

## Two words you need

- **[[Suited]]** means both cards have the same suit, like A♠ 7♠. It's written with an s: A7s.
- **[[Offsuit]]** means different suits, like A♠ 7♦. It's written with an o: A7o.

Suited hands are better because they can make flushes. The gain is smaller than most people think, about three extra wins in a hundred. But they also win big pots when they hit, so it adds up. A suited hand is often playable where the offsuit version isn't.

A "T" stands for ten in these short names, so JTs is a jack and a ten of the same suit. A pair is just its two cards: 77.

```hand
ask: How would you write the queen of hearts and the nine of clubs?
hole: Qh 9c
choices: ["Q9o", "Q9s", "99"]
answer: "Q9o"
why: The suits are different, so it's offsuit.
```

## What makes a starting hand good

Four things, roughly in this order:

1. **High cards.** They make high pairs, and high kickers when someone else has the same pair.
2. **Being a pair.** You already have something, and you can make three of a kind.
3. **Being suited.** Flushes.
4. **Being close together.** Straights. Cards like 9 and 8 are called **connectors**.

A hand with several of these is strong. AK suited has three. A hand with none, like Q♠ 4♦, is a fold from every seat.

```hand
ask: Which of these has the most going for it?
choices: ["K♥ Q♥", "A♠ 6♦", "9♣ 4♣"]
answer: "K♥ Q♥"
why: High, suited and connected. A6 has one high card and a poor kicker. The nine and four are suited, but low and far apart.
```

## Balanced play, your baseline

Picture two players who know exactly how the other one plays. One bluffs too much, so the other calls more. The first bluffs less, so the second folds more. They keep adjusting until neither can gain by changing anything.

What they've arrived at is called **balanced play**, or **GTO**, short for "game theory optimal". A player like that could tell you their whole strategy, and you still couldn't beat them in the long run.

> *2015.* Researchers at the University of Alberta announced Cepheus, a program for the simplest serious form of hold'em: two players, fixed bet sizes. It had played itself for two months on thousands of processors, and a person playing it for a lifetime couldn't show that it wasn't perfect. No-limit with nine players is far too big for that, so there we have very good approximations.

Computers have worked out close versions of it for the game you're learning, and the charts in this lesson follow them. From here on you'll meet balanced play on most days, always in the same two steps:

1. **Learn the baseline.** It's how to play when you know nothing special about the other person.
2. **Leave it on purpose.** When someone keeps making the same mistake, another play wins more. Week four is about that.

```hand
ask: You've just sat down and know nothing about anyone. How should you play?
choices: [Follow the baseline, Bluff a lot and see what happens, Wait for aces]
answer: Follow the baseline
why: It does well against everybody. Once you've seen someone make the same mistake a few times, you can start to change it.
```

```more
title: is it really impossible to beat?
text: |
  With two players, yes. It's been proved. With three or more there's no such guarantee, because two players can hurt a third without meaning to. In practice, balanced play holds up well there too.

  But not losing isn't the same as winning the most. Against someone who calls everything, a balanced player wins. A player who stops bluffing and bets bigger with good hands wins more. That's why there's a second step.
```

## First in: raise or fold

If everyone before you has folded, you have two good options: raise or fold. Just calling the big blind is called **limping**, and you should almost never do it when you're first in.

Three reasons:

- **A raise can win right away.** If everyone folds, you win the $3 in blinds. A limp never does.
- **A raise narrows the field.** You want one or two opponents, not five. Even aces lose to somebody about half the time against five callers.
- **A raise takes the lead.** On the flop, people expect the raiser to have something. You'll use that a lot in week two.

Most beginners raise only aces, kings and queens, and just call with hands like tens, eights or AQ. Those are raises too. **If a hand is good enough to play first in, it's good enough to raise.** If you don't want to raise it, fold it.

A normal raise is **3 to 4 times the big blind**, so $6 to $8. Many live games run bigger, and $10 or $12 is common. Watch what others do and raise about that much.

Use the same size every time, whatever your hand. If you raise $15 with aces and $6 with sixes, people will notice. With one size for everything, your raise gives nothing away. That's balance at its simplest.

```hand
ask: Everyone has folded to you on the button with A♠ A♣. What's the best play?
hole: As Ac
facts: {Your seat: Button}
choices: [Raise to $8, Call $2 to hide your strength, Raise to $60]
answer: Raise to $8
why: Limping lets the blinds in cheaply, and a giant raise chases them away. A normal raise gets called by worse hands, and it looks like any other raise you make.
```

## From under the gun

Eight players are still to act, so you need a hand that does well when someone wakes up with something. That's about {{range UTG}} of hands:

```diagram
kind: range
seat: UTG
```

How to read the grid: pairs run down the diagonal from the top left. Everything above the diagonal is suited, and everything below is offsuit.

In words: pairs of sixes and up, strong suited cards, and offsuit only AJ or better and KQ.

Look at what isn't there. An offsuit ace with a ten or lower, K10 offsuit, any small pair. They look fine and they lose money from here, because the hands that call you are better versions of the same thing.

```hand
ask: Under the gun with K♦ J♣.
hole: Kd Jc
facts: {Your seat: Under the gun}
choices: [Fold, Raise]
answer: Fold
why: Two big cards, but when you make a pair of kings or jacks, the players who stay in will often have a better kicker.
verify: chart open UTG
```

```hand
ask: Under the gun with 8♠ 8♥.
hole: 8s 8h
facts: {Your seat: Under the gun}
choices: [Fold, Raise]
answer: Raise
why: A medium pair is a clear raise from any seat. It's often the best hand already, and three eights will win a big pot.
verify: chart open UTG
```

## From the middle

From the lojack ({{range LJ}} of hands) and hijack ({{range HJ}}), you add:

- smaller pairs, down to 33 and then 22
- more suited aces
- suited connectors such as 87 and 76
- A10 offsuit, KJ offsuit, and from the hijack QJ offsuit

```diagram
kind: range
seat: HJ
```

```hand
ask: The hijack with A♦ 5♦. Everyone has folded.
hole: Ad 5d
facts: {Your seat: Hijack}
choices: [Fold, Raise]
answer: Raise
why: "The ace is high, and the suited five can make a straight or the best possible flush. A5 offsuit would be a fold."
verify: chart open HJ
```

## From late position

This is where you get to play. The cutoff raises {{range CO}} of hands and the button {{range BTN}}.

```diagram
kind: range
seat: BTN
```

On the button that means any pair, any ace, any suited king, and most hands with two cards close together. Only two players are left, both will act before you for the rest of the hand, and often both just fold.

Taking the blinds this way is called **stealing**, and everybody does it. At a loose table somebody has usually limped before it's your turn, so you won't get this chance often. Take it when you do.

```hand
ask: On the button with 9♣ 8♦. Everyone has folded.
hole: 9c 8d
facts: {Your seat: Button}
choices: [Fold, Raise]
answer: Raise
why: You'd fold this from every earlier seat. From here you'll often win the blinds, and when you're called you have position.
verify: chart open BTN
```

```hand
ask: On the button with J♠ 4♦. Everyone has folded.
hole: Js 4d
facts: {Your seat: Button}
choices: [Fold, Raise]
answer: Fold
why: "Late position widens your range, but not to everything. This hand can't make much: a weak pair or nothing."
verify: chart open BTN
```

## The small blind

If everyone folds to you in the small blind, only the big blind is left. That sounds like the button. The difference is that you'll act **first** for the rest of the hand.

So raise {{range SB}} of hands, a little tighter than on the button, and fold the rest. Losing $1 is fine.

```hand
ask: Everyone folds to you in the small blind.
hole: Kh 7h
facts: {Your seat: Small blind, Players behind you: "1"}
choices: [Raise, Call $1, Fold]
answer: Raise
why: One player is left, and a suited king is better than most of what they can have. Just calling lets them see the flop for nothing and act after you.
verify: chart open SB
```

The chart for every seat is on one page: [Starting-hand charts](/guide/charts). Keep it open while you practice, and look less often each time.

## Don't memorize 169 hands

Learn it in this order, and the grid fills itself in:

1. Under the gun: 66+ (sixes and every higher pair), AJ and KQ offsuit, and any two suited cards ten or higher. These are raises **from every seat**, so learn them first.
2. Button: any pair, any ace, any suited king, and hands that look connected.
3. Everything between is a slide from the first to the second. A hand that's on one list and not on the next is close, so either choice is fine.

You may see computer charts that say "raise this hand 60% of the time and fold it 40%". That only happens when raising and folding earn the same. So if a hand is right on the edge, it doesn't matter much which way you go. Being wrong about K♣ 9♦ from the hijack costs pennies. Being wrong about J♠ 4♦ every time costs a lot.

```more
title: when fewer than nine people are playing
text: |
  Count the players behind you, and use the seat that has the same number. At a table of six, the first to act has five players behind them, just like the lojack at a full table. So start from the lojack's chart and go on from there. The button and the blinds stay the same.

  With fewer players the blinds come round faster, so waiting for great hands costs more. That's why everyone plays more hands at a small table, and why you should too.
```

```more
title: when only two are left
text: |
  With two players the blinds work differently. The **button posts the small blind** and acts first before the flop. After the flop the big blind acts first and the button last, as usual.

  Nobody can hide with only two at the table. You pay a blind every hand, and there's just one opponent who could have something. So the button raises about four hands in five, and the big blind answers with more than half. Any pair is good, any ace is strong, and king-high often wins without improving.

  You won't meet this in the app. At a live table it happens when a game is just starting or about to end, and it's fine to say you'd rather wait for more players.
```

> **Common mistake.** Playing a hand because you've folded ten in a row. The cards don't know. Your eleventh hand is no better for the wait.

```worked
title: A hand you should win
you: CO
hole: Ac Jc
board: Jd 9s 4c 2h 6d
shows: {BTN: Js 10s}
level: 2
steps:
  - play: f f f f f
    say: Five players fold. You're in the cutoff with the ace and jack of clubs.
  - you: r8
    ask: What do you do?
    choices: [Fold, Call $2, Raise to $8]
    answer: Raise to $8
    why: AJ suited is a raise from every seat. First in, so raise and don't limp.
  - play: c f f
    say: "The button calls and the blinds fold. The flop is J♦ 9♠ 4♣. The pot is $19. This time you're out of position, so you act first."
  - you: r13
    ask: You have the top pair on the board with the best kicker.
    choices: [Check, Bet $13]
    answer: Bet $13
    why: You raised with a good hand and hit a good flop. Weaker jacks, nines and straight draws will all call.
  - play: c
    say: They call. The turn is the 2♥. The pot is $45.
  - you: r30
    ask: The 2♥ changes nothing.
    choices: [Check, Bet $30]
    answer: Bet $30
    why: The same hands that called the flop will call again, and you beat nearly all of them.
  - play: c
    say: They call. The river is the 6♦. The pot is $105.
  - you: r60
    ask: The straight draws missed. What about the jacks?
    choices: [Check, Bet $60]
    answer: Bet $60
    why: A worse jack will pay one more time. This is the bet beginners forget.
  - play: c
    say: "They call and show J♠ 10♠. Same pair, but your ace plays. You win $225. They played a decent hand, and lost because yours was the better version of it. That's what good starting hands do for you."
```

```remember
- "Balanced play is the baseline: how to play when you know nothing about the others. Leave it only for a reason."
- "First in: raise or fold, never just call."
- "From any seat, raise sixes and up, AJ, KQ, and any two suited cards ten or higher."
- "Raise 3 to 4 big blinds, or what's normal at your table. Same size with every hand."
- "Early seats: about one hand in nine. Button: nearly one in two."
- "High cards, pairs, suited, connected. The more of these, the better."
```

```check
- ask: Everyone has folded to you and you want to play. What should you nearly always do?
  choices: [Raise, Limp, Go all in]
  answer: Raise
  why: Raising can win the blinds at once, and it thins the field when it doesn't.
- ask: Which hand do you raise from any seat?
  choices: ["J♠ J♦", "J♠ 9♦", "A♠ 4♦"]
  answer: "J♠ J♦"
  why: Jacks are in the top few percent of hands. The other two are for late position only.
- ask: Why use the same raise size with every hand?
  choices: ["So your size doesn't tell people what you have", "Card rooms only allow one size", "Bigger raises win the blinds more often"]
  answer: So your size doesn't tell people what you have
  why: Big raises with big hands are easy to read. One size for everything gives nothing away.
- ask: What is balanced play, or GTO?
  choices: ["A way of playing that nobody can beat in the long run", "A way of betting the same amount on every street, whatever you hold", "A way of playing that wins exactly half your hands"]
  answer: A way of playing that nobody can beat in the long run
  why: If both players keep adjusting to each other, this is where they end up. It's your baseline when you know nothing about an opponent.
- ask: "A computer chart says: raise this hand half the time, fold it half the time. What does that tell you?"
  choices: ["Raising and folding earn about the same", "The computer couldn't work out the answer", "The hand is very strong"]
  answer: Raising and folding earn about the same
  why: If one of them earned more, the chart would always choose it. So with a hand like that, either is fine.
- ask: What does A9s mean?
  choices: ["An ace and a nine of the same suit", "An ace and a nine, both of them spades", "An ace and a nine of different suits"]
  answer: An ace and a nine of the same suit
  why: The small s stands for suited, any suit.
- ask: You're under the gun with A♠ 10♦. What do you do?
  choices: [Fold, Limp, Raise]
  answer: Fold
  why: Eight players are left. The hands that play back at you often have a better ace.
- ask: You're on the button with A♠ 4♦ and everyone has folded. What do you do?
  choices: [Fold, Limp, Raise]
  answer: Raise
  why: Any ace is a raise from the button when it's folded to you.
- ask: You're under the gun with Q♦ J♦. What do you do?
  choices: [Fold, Limp, Raise]
  answer: Raise
  why: Two suited cards, both ten or higher, are a raise from every seat.
- ask: You're in the lojack with 7♥ 6♥. Everyone has folded. What do you do?
  choices: [Fold, Limp, Raise]
  answer: Raise
  why: Suited connectors this size join your range from the lojack onward.
- ask: You're in the hijack with K♠ 8♦. Everyone has folded. What do you do?
  choices: [Fold, Limp, Raise]
  answer: Fold
  why: An offsuit king with a weak kicker makes second-best pairs. It only becomes a raise on the button.
- ask: Everyone folds to you in the small blind. Why play tighter than on the button?
  choices: [You'll act first after the flop, You've already paid $1, There are more players left]
  answer: You'll act first after the flop
  why: Only one opponent is left, but you're out of position against them on every street.
- ask: About how many hands does a solid player play at a nine-player table?
  choices: [One in five, One in two, One in twenty]
  answer: One in five
  why: It feels very tight if you're used to home games. It's the right amount.
- ask: What's wrong with limping when you're first in?
  choices: ["It can't win the blinds and it invites everyone in", "It's against the rules unless someone has raised before you", "It costs you more than a raise would have"]
  answer: It can't win the blinds and it invites everyone in
  why: You end up in a pot with several players and no idea what they have.
- ask: Which hand plays best from late position but not from early?
  choices: ["10♠ 8♠", "A♠ K♦", "Q♠ Q♦"]
  answer: "10♠ 8♠"
  why: The other two are strong anywhere. A suited hand with a gap needs few opponents and good position.
- ask: You've folded for half an hour. You're UTG+1 with Q♠ 7♠. What do you do?
  choices: [Fold, Limp, Raise]
  answer: Fold
  why: How long you've waited has nothing to do with it.
- ask: In your game, most players raise to $10. You've been raising to $6 and getting five callers. What should you change?
  choices: [Raise to about $10 too, Stop raising, Raise to $6 only with weak hands]
  answer: Raise to about $10 too
  why: The aim is one or two callers. If your raise doesn't thin the field, it's too small for that table.
- ask: Only six people are playing tonight, and you're first to act before the flop. Which chart fits?
  choices: [The lojack's, Under the gun's, The button's]
  answer: The lojack's
  why: Five players are behind you, the same as for the lojack at a full table. What counts is how many can still wake up with a good hand.
```
