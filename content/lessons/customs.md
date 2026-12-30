---
intro: Casino poker has its own customs. None of them are hard, and knowing them lets you relax and think about the cards. You can read this chapter any time before your first visit.
---
## Getting a seat

Go to the desk in the poker room and ask for the game you want: "One-two no-limit, please." If there's no open seat, they'll put your name on a list. Then someone will take you to a table.

You'll buy chips at the desk or the table. In most rooms, white chips are $1, red are $5, green are $25 and black are $100. This app uses the same colors. Each room sets a minimum and maximum. For a $1/$2 game, 100 big blinds is $200, which is what this app teaches you to play with.

You can only bet what's on the table when the hand starts. This rule is called **table stakes**. You can add chips between hands, but you can't take some off and keep playing.

## Betting so everyone understands

**What you say counts.** If it's your turn and you say "raise" or "call", you have to do it, even if you change your mind.

**Raise in one motion.** Put all the chips in at once, or say the amount first. Putting out a call and then going back for more is a **string bet**, and you'll be held to the call.

**One big chip is a call.** If someone bets $10 and you throw in a single $25 chip without speaking, that's a call. To raise, say "raise" first.

```hand
ask: Someone bets $10. Without saying anything, you put in one $100 chip. What have you done?
choices: [Called $10, Raised to $100, Made an illegal bet]
answer: Called $10
why: A single larger chip with no words counts as a call. You'll get $90 back.
```

```hand
ask: You push out $20 to match a bet, then reach back for $40 more to raise. What will the dealer say?
choices: [It's only a call, It's a raise to $60, Your hand is dead]
answer: It's only a call
why: That's a string bet. Say "raise to sixty" first, then you can move the chips however you like.
```

## Acting in turn

Wait for the players before you, even if you know you'll fold. Acting early gives information to people who shouldn't have it yet, and your action may be binding.

If you lose track, look at the dealer. Asking "Is it on me?" is completely normal.

## Looking after your cards

- Keep your cards on the table and in sight.
- Put a chip on top of them. This is called **protecting your hand**. Without it, the dealer could sweep them up by mistake, and then they're gone.
- Don't talk about your hand while others are still playing, even if you've folded.
- At the showdown, turn both cards face up and let the dealer read them. Never throw away a hand until the pot is pushed to someone.

```hand
ask: At the showdown, an opponent says "I have a flush" but hasn't shown it. You have a straight. What should you do?
choices: [Keep your cards and wait to see theirs, Fold right away, Argue]
answer: Keep your cards and wait to see theirs
why: The cards decide, not what someone says. If you throw yours away, you can't win.
```

## The rake and tips

The casino takes a small part of each pot, called the **rake**. At these stakes it's often about 10% up to a few dollars, sometimes with another dollar or two for promotions. Many rooms take nothing if there's no flop. This app uses 10% up to $5.

The rake matters. It makes small pots less worthwhile, which is another reason to fold weak hands.

In the United States, players usually tip the dealer when they win a pot. A dollar is common for an ordinary one. Customs differ, so watch what others do.

## Good manners

- Decide promptly on easy choices. Take your time on hard ones.
- Don't **slow roll**. If you have the winning hand, show it right away.
- Don't criticize how others play. You want them comfortable and making the same mistakes.
- Put your phone away during a hand. Some rooms require it.
- Don't touch anyone else's chips or cards.

If anything goes wrong, say "Floor, please." The [[floor]] manager settles disputes. Every room has its own rules, so ask if you're unsure. Telling the dealer it's your first time is fine, and they'll help.

```check
- ask: It's your turn and you say "raise", then regret it. What happens?
  choices: [You must raise, You can take it back, You must fold]
  answer: You must raise
  why: Spoken actions in turn are binding.
- ask: What's a string bet?
  choices: [Putting chips in with more than one motion without announcing, Betting on every street, A very small bet]
  answer: Putting chips in with more than one motion without announcing
  why: Announce the amount first and you'll never have this problem.
- ask: You're losing and have $40 on the table with aces. Can you add $100 in the middle of the hand?
  choices: ["No, only between hands", "Yes"]
  answer: "No, only between hands"
  why: Table stakes means you play with what was on the table when the hand started.
- ask: Why put a chip on your cards?
  choices: [So they can't be swept away by mistake, For luck, To show you're all in]
  answer: So they can't be swept away by mistake
  why: Unprotected cards that get mixed with the discards usually can't be recovered.
- ask: What's a slow roll?
  choices: [Taking your time to show a hand you know has won, Betting slowly, Dealing slowly]
  answer: Taking your time to show a hand you know has won
  why: It's considered one of the rudest things you can do.
- ask: There's a dispute about a bet. What do you do?
  choices: [Ask for the floor, Argue with the player, Leave]
  answer: Ask for the floor
  why: The floor manager makes the ruling.
```
