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

- **Home:** on the first visit, a short intro to what the app is and how to use it. After that, it shows today's steps, your drills, a way into a game, and your skill rating over time.
- **Guide:** the main path, one day at a time, with a practice table for each day.
- **Drills:** short practice sets on one skill at a time.
- **Play:** mock games against computer opponents, with reflection afterwards.
- **Glossary:** the words people use at the table.

A typical day is 30–60 minutes: one day of the guide, including its practice table. Drills and mock games are there for extra practice, and for after the course.

## Guide

The guide is a 30-day course at 30 to 60 minutes a day. One day covers one idea in depth. The app always suggests the next day, but nothing is locked and you can go faster or slower.

### A day

| Step | Time | What you do |
| --- | --- | --- |
| Warm up | 5 min | Answer five questions on earlier days, mostly ones you missed |
| Lesson | 10–15 min | Read the idea in short sections, each followed by a hand where you decide |
| Worked hand | 5 min | Follow a full hand on the table, street by street, with the thinking explained |
| Practice table | 15–20 min | Play hands chosen for that day's idea |
| Quick check | 5 min | Answer ten questions, drawn from a larger set so a retake isn't the same |

A lesson teaches one or two rules you can use at the table. Extra detail goes in a folded "Go deeper" section, and nothing in the practice or the quick check depends on it.

Each lesson ends with a few lines to remember. All of them are collected on one page for quick review.

### The month

| Week | Days | By the end you can |
| --- | --- | --- |
| 1. Rules and starting hands | How a hand works; Hand rankings; Betting rules and side pots; Position; Raising first in; Facing raises; Limped pots and the blinds; Week 1 game | Follow any hand without help, and play the right hands before the flop |
| 2. Math and the flop | Outs and equity; Pot odds; Expected value and implied odds; Reading the board; Why you bet; The flop when you raised; The flop when you called; Week 2 game | Decide whether a call makes money, and play the flop with a reason |
| 3. Turn, river and bet sizes | Bet sizing; The turn; The river; Facing big bets; Bluffing; Stack sizes; Week 3 game | Plan a whole hand, get paid, and fold when you're beaten |
| 4. People and the casino | Putting opponents on a range; Player types; Beating each type; Pots with several players; Customs and etiquette; Bankroll, tilt and luck; Your first session | Change your play to suit the table, and sit down at a real one without surprises |

A weak check or practice result suggests more work on that day. It never blocks you. The customs day can be read at any time before a first casino visit.

### Practice tables

A practice table is a game built around one idea. It uses the same table, opponents and grading as a mock game, but it skips the hands that don't teach anything.

- **Hands that matter.** The app plays real hands against the computer opponents until one reaches the kind of decision the day is about, then hands you the seat. On pot odds day, you're always on a draw and facing a bet.
- **No trick hands.** A hand is only dealt when the lesson's own rule and the calculated best play agree. If you follow the lesson, you'll be right. Hands that don't fit the rules come up in the mock games.
- **Feedback straight away.** You see the verdict after each decision, with the lesson's reason in a sentence. You can play the hand on or go to the next one.
- **A goal,** such as 12 good decisions out of 15. Falling short suggests another round.
- **Not rated.** The hands are hand-picked, so they don't count toward the skill rating. Mistakes do feed the daily mix.
- **From anywhere.** The Play page also lists every practice table, so one idea can be practiced again at any time.
- **Different formats.** Some days ask a question about a live hand, such as who won, how much is in the pot, or what the best possible hand is. Each week ends with a normal game of 25 to 40 hands, and the course ends with 100 hands at level 3.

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

The **daily mix** is a short set drawn from days you've finished. It favors questions you've missed and mistakes from your mock games. Missed skills come back after a day, then at longer gaps as you get them right. Any drill can also be opened directly.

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

### Reading opponents

Click a player's name to see what anyone could have noticed: how many hands they've played, how often they raised, bet, called and folded, and the hands they've shown with how they bet them. You can note which of the four types you think they are. The app gives no answer during the game. The review lists every opponent with their real type next to your read.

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
4. It explains the verdict in one or two plain sentences and links to the relevant chapter or drill. When a rule from the course fits, that comes first, with the numbers in smaller text below. Following a rule from the course never counts as a mistake. If the numbers disagree, the app says so and calls it close.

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

The glossary holds about 300 terms: everything used in the lessons, everything you're likely to hear at a \$1/\$2 table, and what you'll see on the signs and lists in a poker room.

Each entry has a plain one- or two-sentence definition, an example of someone saying it, and a link to the lesson that covers it. The page is searchable and can be narrowed by topic. In lessons and reviews, hovering over a term shows its definition.

## Look and feel

The app should feel like a well-made book: calm, light and simple, with a few basic but elegant graphics.

- **Color:** off-white background, dark text, one muted green accent.
- **Graphics:** flat, cleanly drawn cards, chips and an oval table, plus small diagrams in lessons where a picture explains faster than words.
- **Motion:** short and functional, such as cards being dealt and chips moving to the pot.
- **Layout:** one main thing per screen, set like a page. A single column of text, with small labels in the left margin saying where you are ("Week 4, day 27") or what a passage is ("Your turn", "Common mistake"). Lists are separated by thin lines, not boxes. Designed for computer screens only.
- **Type:** a serif for reading, and a plain sans for buttons, labels and figures. Printed quotes and apostrophes throughout. The suits in the text are the same drawings as on the cards.
- **Steady screens:** the table stays put. Answers and buttons appear in space already kept for them, and only one panel is open at a time.
- **Honest defaults:** an amount the app fills in is one it would grade as good. Where choosing the amount is the exercise, the box starts empty.
- **Feedback:** a colored word and a sentence, never a badge.
- **Avoid:** felt textures, gold, neon, slot-machine effects, confetti, badges, streaks, pop-ups, and rows of boxed cards.

## Technical approach

The app is one TypeScript project built with Next.js. It runs on your own computer now and can be hosted later without a rewrite.

- **Poker engine:** rules, dealing, betting, side pots and hand comparison live in their own module with no interface code. Games, drills and lessons all use it.
- **Opponents and grading:** separate modules on top of the engine. They run in the browser, in the background, so the table stays responsive.
- **Lessons and glossary:** stored as content files, so text can be edited without touching code. Practice tables are described by short recipes: which hands to look for, and what counts as good.
- **Progress:** saved in the browser behind a single storage layer. You can export it to a file and import it again, since clearing browser data would erase it.
- **Chatbot:** requests go through the app's own server code, which keeps the API key out of the browser. Without a key, the chatbot is hidden.
- **Replay:** every hand is recorded in full, so reviews can step through it exactly.

Going public would add accounts, a database behind the same storage layer, hosting, and usage limits on the chatbot. None of that is built now.

### Getting the poker right

Wrong advice is the biggest risk, because a beginner can't spot it.

- Rules and hand comparison are covered by automated tests, including split pots, side pots and minimum raises.
- Odds in lessons and drills are calculated by the engine, not typed in by hand.
- Starting-hand charts and strategy advice are checked against at least two respected published sources, listed in the project.
- Worked hands are played through the engine, and the plays they recommend must pass the app's own grading.
- A computer learner that follows only the rules taught by the end of each week must earn good marks in a mock game.
- Opponents play thousands of hands against each other to confirm that higher levels really do beat lower ones.

## Build order

Each step leaves something usable.

1. **Engine:** a full hand plays correctly from deal to showdown, with tests.
2. **Playable table:** the table screen and simple opponents at level 1.
3. **First lessons:** week 1 of the guide, its drills, the glossary and the home page.
4. **Reflection:** grading, per-hand reveal and the end-of-game review.
5. **Levels and rating:** all five levels, opponent personalities and your skill rating.
6. **Full course:** weeks 2 to 4, the practice tables, the remaining drills and the daily mix.
7. **Chatbot:** hand reviews first, then live hints.
