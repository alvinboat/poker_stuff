# Fifth Street design doc

December 29, 2026

## Goal

A complete beginner who uses Fifth Street for a few dedicated months should be able to consistently beat mediocre players at a low-stakes casino table.

The app teaches concepts, drills them until they are automatic, and tests them in realistic mock games. It covers rules, casino customs, common terminology, pot odds, bet sizing, strategy and bluffing.

## Scope

The app teaches one game: No-Limit Texas Hold'em cash games at low casino stakes (\$1/\$2 and \$1/\$3).

- **In:** an intro page, a sequential guide, drills, mock games with reflection, a glossary, and a chatbot where it helps.
- **Out:** tournaments, other poker variants, real-money play, and playing against other people online.
- **Users:** one person at first. The design should make a later public release easy, without building accounts or hosting now.

## App structure

The app has five places, all reachable from one top menu. Nothing is locked.

- **Home:** on the first visit, a short intro to what the app is and how to use it. After that, it shows your next lesson, today's drills, a way into a game, and your skill rating over time.
- **Guide:** the main path, read in order. The app always suggests the next step.
- **Drills:** short practice sets on one skill at a time.
- **Play:** mock games against computer opponents, with reflection afterwards.
- **Glossary:** the words people use at the table.

A typical day is 30–60 minutes: one lesson or half of one, a 5–10 minute drill set, and a mock game of 20–50 hands.

## Guide

The guide is 16 chapters in five parts. At one or two chapters a week, it takes roughly two to four months.

| Part | Chapters | By the end you can |
| --- | --- | --- |
| 1. Basics | How a hand works; Hand rankings; Position; Starting hands | Play a full hand correctly and fold the right hands before the flop |
| 2. Math | Outs and equity; Pot odds; Expected value and implied odds | Decide whether a call makes money, in your head |
| 3. Betting | Why you bet; Bet sizing; Reading the board; Turn and river play; Bluffing | Bet for a reason and choose a sensible size |
| 4. People | Putting opponents on a range; Player types and how to beat them | Change your play based on who you're up against |
| 5. The casino | Customs and etiquette; Bankroll, tilt and luck | Sit down at a real table without surprises |

Each lesson alternates a short explanation with a small hand where you make the decision. Chapters end with a quick check of about 10 questions. A weak result suggests a drill but never blocks you.

The customs chapter covers buying in, acting in turn, why spoken bets are binding, string bets, protecting your cards, tipping, and the rake (the casino's cut of each pot). It can be read at any time before a first casino visit.

## Drills

Each drill trains one skill with quick questions and an immediate explanation. Hands are generated fresh, so answers can't be memorized.

| Drill | Question it asks |
| --- | --- |
| Who wins? | Which of these hands is best on this board? |
| Starting hands | Raise, call or fold from this seat? |
| Count your outs | How many cards improve your hand, and how often do they come? |
| Pot odds | Is this call worth the price? |
| Track the pot | After this betting, how much is in the middle? |
| Bet sizing | How much should you bet here, and why? |
| Bluff or give up | Is this a good spot to bluff? |
| Read the player | Given how they've played, what kind of player is this? |

The **daily mix** is a short set drawn from chapters you've finished. It favors questions you've missed and mistakes from your mock games. Missed skills come back after a day, then at longer gaps as you get them right. Any drill can also be opened directly.

## Mock games

A mock game is a nine-player cash table where you choose the difficulty, play as long as you like, and leave when you want. After you fold, the hand plays out quickly so you can study opponents, with a skip button to the next hand.

### Levels

Level 3 is the target: it represents the mediocre casino players this app trains you to beat. On-screen help fades as levels rise, because a real table shows you none of it. From level 3 up, the table also takes a rake, because it affects which hands are worth playing.

| Level | Opponents | Rating range | On-screen help |
| --- | --- | --- | --- |
| 1. First-timers | Call with almost anything, rarely raise | 400–600 | Pot size, bet amounts, your current hand |
| 2. Home game | Play too many hands, bluff at odd times | 600–900 | Pot size, bet amounts |
| 3. Casino table | A mix of weak players and one or two decent ones | 900–1,200 | Bet amounts only |
| 4. Regulars | Mostly solid, few easy mistakes | 1,200–1,500 | None |
| 5. Tough table | Strong, balanced, hard to read | 1,500–1,800 | None |

### Opponents

Opponents behave like people, not scripts. Each is generated for the game with a skill rating and a personality: how many hands they play, how aggressive they are, how often they bluff, and how hard they are to push off a hand.

- **Choices are weighted, not fixed.** For each decision, an opponent estimates its hand and the price, gives every option a probability, and picks one at random. The same spot can play out differently.
- **Lower skill means human mistakes,** such as overrating a weak pair, chasing draws at a bad price, or ignoring position.
- **Mood shifts.** Some players get reckless after losing a big pot.
- **No cheating.** Opponents never see your cards or the cards to come.

## Reflection and rating

Reflection judges your decisions, not your results, so a good call that loses is still marked good. It uses only what you could have known at the time.

- **During the game:** after any hand, an optional button reveals the feedback for that hand and everyone's cards. Otherwise play continues uninterrupted.
- **At the end:** a summary, your costliest mistakes first, and a step-through of any hand.

### How a decision is judged

1. Before the flop, your play is compared with a starting-hand chart for your seat and the action so far.
2. After the flop, the app estimates which hands your opponents could hold from how they've bet, then simulates how often you win.
3. It compares the expected value of folding, calling and betting, and labels your choice **good**, **close**, **mistake** or **big mistake**.
4. It explains the verdict in one or two plain sentences and links to the relevant chapter or drill.

These are well-founded approximations, not perfect solutions. When options are nearly equal, the app says the decision was close and doesn't invent a right answer.

### Skill rating

Your rating comes from how much value your decisions give up on average, and it sits on the same scale as the opponents. The scale is set by running the computer opponents through the same grading. Money won is shown but doesn't affect the rating, because luck dominates over a few hundred hands.

**Ready for the casino** means staying above 1,200 across your last 500 rated hands at level 3 or higher. The bar may be adjusted once the opponents are tested.

## Chatbot

The chatbot appears in two places, and everything else works without it.

- **Hand reviews:** ask why a play was wrong or what would change in a different situation.
- **Live hands:** ask for a hint. It nudges you first ("what price are you getting?") and gives an answer only if you ask again. Hands with a hint don't count toward your rating. Hints are off at levels 4 and 5, to match a real table.

Its answers are based on the app's calculated numbers, not its own arithmetic. During a live hand, it is never given opponents' hidden cards.

## Glossary

The glossary holds about 100 terms. A term qualifies if you'd hear it at a \$1/\$2 table or need it to follow a lesson; anything more obscure is left out.

Each entry has a plain one- or two-sentence definition, an example of someone saying it, and a link to the lesson that covers it. The page is searchable. In lessons and reviews, hovering over a term shows its definition.

## Look and feel

The app should feel like a well-made book: calm, light and simple, with a few basic but elegant graphics.

- **Color:** off-white background, dark text, one muted green accent.
- **Graphics:** flat, cleanly drawn cards, chips and an oval table, plus small diagrams in lessons where a picture explains faster than words.
- **Motion:** short and functional, such as cards being dealt and chips moving to the pot.
- **Layout:** one main thing per screen, with generous spacing. Designed for computer screens only.
- **Avoid:** felt textures, gold, neon, slot-machine effects, confetti, badges, streaks and pop-ups.

## Technical approach

The app is one TypeScript project built with Next.js. It runs on your own computer now and can be hosted later without a rewrite.

- **Poker engine:** rules, dealing, betting, side pots and hand comparison live in their own module with no interface code. Games, drills and lessons all use it.
- **Opponents and grading:** separate modules on top of the engine. They run in the browser, in the background, so the table stays responsive.
- **Lessons and glossary:** stored as content files, so text can be edited without touching code.
- **Progress:** saved in the browser behind a single storage layer. You can export it to a file and import it again, since clearing browser data would erase it.
- **Chatbot:** requests go through the app's own server code, which keeps the API key out of the browser. Without a key, the chatbot is hidden.
- **Replay:** every hand is recorded in full, so reviews can step through it exactly.

Going public would add accounts, a database behind the same storage layer, hosting, and usage limits on the chatbot. None of that is built now.

### Getting the poker right

Wrong advice is the biggest risk, because a beginner can't spot it.

- Rules and hand comparison are covered by automated tests, including split pots, side pots and minimum raises.
- Odds in lessons and drills are calculated by the engine, not typed in by hand.
- Starting-hand charts and strategy advice are checked against at least two respected published sources, listed in the project.
- Opponents play thousands of hands against each other to confirm that higher levels really do beat lower ones.

## Build order

Each step leaves something usable.

1. **Engine:** a full hand plays correctly from deal to showdown, with tests.
2. **Playable table:** the table screen and simple opponents at level 1.
3. **First lessons:** Part 1 of the guide, its drills, the glossary and the home page.
4. **Reflection:** grading, per-hand reveal and the end-of-game review.
5. **Levels and rating:** all five levels, opponent personalities and your skill rating.
6. **Full course:** Parts 2–5, the remaining drills and the daily mix.
7. **Chatbot:** hand reviews first, then live hints.
