# Fifth Street design doc

January 2, 2027

## Goal

Fifth Street takes someone who has never played No-Limit Hold'em to sound, modern play. By the end they have a balanced game that is hard to beat, and the judgement to leave it when an opponent gives them a reason.

The app teaches concepts, drills them until they are automatic, and tests them in realistic mock games. It covers the rules, the math, balanced play (often called GTO), reading opponents, and the habits that keep a player in the game.

## Scope

The app teaches one game: No-Limit Texas Hold'em cash games, nine players, with stacks of about 100 big blinds. Examples use \$1/\$2 because the numbers are small and round. The strategy is the same at any stake.

- **In:** an intro page, a sequential guide, drills, mock games with reflection, a glossary, and a chatbot where it helps.
- **Out:** tournaments, other poker variants, real-money play, and playing against other people online.
- **Users:** anyone who wants to learn, starting from nothing. Nobody needs an account. Progress stays in the browser.

## App structure

The app has five places, all reachable from one top menu. Nothing is locked.

- **Home:** on the first visit, a short intro to what the app is and how to use it. After that, it shows today's steps, your drills, a way into a game, and your skill rating over time.
- **Guide:** the main path, one day at a time, with a practice table for each day.
- **Drills:** short practice sets, on one skill or at a real table.
- **Play:** mock games against computer opponents, with reflection afterwards.
- **Glossary:** the words players use, at the table and when they talk strategy.

A typical day is 30–60 minutes: one day of the guide, including its practice table. Drills and mock games are there for extra practice, and for after the course.

## Guide

The guide is a 30-day course at 40 to 60 minutes a day. One day covers one idea in depth. The app always suggests the next day, but nothing is locked and you can go faster or slower.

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

Three pages are for looking things up, all linked from the guide:

- **Starting-hand charts** for every seat and situation. They're the same charts the grading uses.
- **Hand by hand:** the plan for each kind of hand, before and after the flop, and what a play by someone else usually means.
- **Odds and prices:** every number the course uses, in one place.

### Voice

The lessons sound like someone who has played for years and likes the game: plain, dry and short. They name a real situation before they name an idea, and they'd rather be specific than clever.

- **Four regulars.** Marge calls everything, Len waits for aces, Dutch raises with anything and Faye is good. The reader meets the first of them in week 1, long before Day 25 explains what they are. They turn up in the worked hands, at the practice tables and as small portraits in the margin.
- **True stories.** Ten days have a short one from poker's history, in the margin style of an old almanac. Each is listed with its source in SOURCES.md. When a story is doubtful, it says so.
- **No pep talk.** No praise for showing up, no slogans, and no lesson that ends by summing itself up.

### Balanced play

GTO isn't a separate part of the course. It is the way every strategy day is taught:

1. **The baseline.** What balanced play does here, and the reason in plain words.
2. **The adjustment.** When to leave it, and for whom. Most weaker players call too much and raise too little, so most adjustments point the same way.

Each idea arrives on the day it's needed:

| Idea | Day it's taught |
| --- | --- |
| The charts are a balanced baseline. Same size with every hand. Close hands can go either way | Raising first in |
| Re-raise strong hands and a few chosen bluffs | Facing raises |
| The price decides how widely the big blind defends | Limped pots and the blinds |
| When two plays earn the same, mixing them costs nothing | Expected value |
| Some boards favor one player's whole range | Reading the board |
| Bet strong and weak hands, check the middle | Why you bet |
| Bet small and often, or big and seldom. Check some strong hands when you act first | The flop when you raised |
| How much to defend, so bluffing you isn't free | The flop when you called |
| The size of a bet sets how many bluffs belong with it | Bet sizing |
| Equity only counts if you get to the end of the hand | Expected value |
| Fewer bluffs on each street. A checked flop isn't proof of weakness | The turn |
| One bluff for every two pot-sized value bets | The river |
| Bluff catchers, and which ones to call with | Facing big bets |
| Counting the hands that beat you and the bluffs | Facing big bets |
| Choosing bluffs by what they block | Bluffing |
| After a re-raise, bet small and often | Stack sizes |
| When to leave the baseline, how far, and when to come back | Leaving the baseline |
| Everyone shares the job of defending | Pots with several players |

Solver output is long and hard to use, so the lessons turn it into rules a person can remember. Where a lesson says what balanced play does on a board, the figure comes from the app's own solver.

### The month

| Week | Days | By the end you can |
| --- | --- | --- |
| 1. Rules and starting hands | How a hand works; Hand rankings; Betting rules and side pots; Position; Raising first in; Facing raises; Limped pots and the blinds; Week 1 game | Follow any hand without help, and play the right hands before the flop |
| 2. Math and the flop | Outs and equity; Pot odds; Expected value and implied odds; Reading the board; Why you bet; The flop when you raised; The flop when you called; Week 2 game | Decide whether a call makes money, and play the flop with a reason |
| 3. Ranges, bets and bluffs | Thinking in ranges; Bet sizing; The turn; The river; Facing big bets; Bluffing; Week 3 game | Plan a whole hand, bet and bluff in balance, and fold when you're beaten |
| 4. Opponents and the long run | Stack sizes; Player types; Leaving the baseline; Pots with several players; Live games and etiquette; Bankroll, tilt and luck; A full session | Leave the baseline when it pays, and keep your head over thousands of hands |

A weak check or practice result suggests more work on that day. It never blocks you. The day on live games can be read at any time.

### Practice tables

A practice table is a game built around one idea. It uses the same table, opponents and grading as a mock game, but it skips the hands that don't teach anything.

- **Hands that matter.** The app plays real hands against the computer opponents until one reaches the kind of decision the day is about, then hands you the seat. On pot odds day, you're always on a draw and facing a bet.
- **No trick hands.** A hand is only dealt when the lesson's own rule and the calculated best play agree. If you follow the lesson, you'll be right. Hands that don't fit the rules come up in the mock games.
- **Feedback straight away.** You see the verdict after each decision, with the lesson's reason in a sentence. You can play the hand on or go to the next one.
- **A goal,** such as 12 good decisions out of 15. Falling short suggests another round. In course games, folding a hand nobody would play doesn't count toward it.
- **Not rated.** The hands are hand-picked, so they don't count toward the skill rating. Mistakes do feed the daily mix.
- **From anywhere.** The Play page also lists every practice table, so one idea can be practiced again at any time.
- **Different formats.** Some days ask a question about a live hand, such as who won, how much is in the pot, or what the best possible hand is. Each week ends with a normal game of 25 to 30 hands, and the course ends with 100 hands at level 4.

## Drills

Drills come in two kinds. Hands are generated fresh, so answers can't be memorized.

**At the table.** You're dropped into a real hand: nine seats, stacks, bets, the action so far and your cards. You read the situation and pick the right play from a few choices. When the play is a bet, you also pick the reason for it. The feedback gives the lesson's rule.

| Drill | Where it drops you |
| --- | --- |
| Before the flop | Any seat, with or without a raise in front of you |
| On the flop | With the lead, or facing a bet |
| Turn and river | The bigger bets: value, bluffs and hard calls |
| Know your opponent | Against one clear type of player, whose habits you're told |
| Balanced play | Heads-up on the river against someone who gives nothing away. The answer comes from the solver |

**One skill at a time.** Quick questions that isolate a single step.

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

The **daily mix** is a short set drawn from days you've finished. It favors questions you've missed and mistakes from your mock games. Missed skills come back after a day, then at longer gaps as you get them right. Any drill can also be opened directly. Drills at the table stay out of the mix, because they need several lessons at once. The list shows which day to finish first.

## Mock games

A mock game is a nine-player cash table where you choose the difficulty, play as long as you like, and leave when you want. After you fold, the hand plays out quickly so you can study opponents, with a skip button to the next hand.

### Levels

On-screen help fades as levels rise, because a real table shows you none of it. From level 3 up, the table also takes a rake, because it affects which hands are worth playing.

| Level | Opponents | Rating range | On-screen help |
| --- | --- | --- | --- |
| 1. First-timers | Call with almost anything, rarely raise | 400–600 | Pot size, bet amounts, your current hand |
| 2. Home game | Play too many hands, bluff at odd times | 600–900 | Pot size, bet amounts |
| 3. Mixed table | Mostly weak players and one or two decent ones | 900–1,200 | Bet amounts only |
| 4. Regulars | Mostly solid, few easy mistakes | 1,200–1,500 | None |
| 5. Tough table | Strong, aggressive, hard to read | 1,500–1,800 | None |
| 6. Experts | Balanced play that gives almost nothing away | 1,800–2,100 | None |

The app suggests the level that matches your rating. At levels 1 to 4 most of your profit comes from adjusting. At level 6 there is little to adjust to, so the baseline is the best you can do.

### Reading opponents

Click a player's name to see what anyone could have noticed: how many hands they've played, how often they raised, bet, called and folded, and the hands they've shown with how they bet them. You can note which of the four types you think they are. The app gives no answer during the game. The review lists every opponent with their real type next to your read.

### Opponents

Opponents behave like people, not scripts. Each is generated for the game with a skill rating and a personality: how many hands they play, how aggressive they are, how often they bluff, and how hard they are to push off a hand.

- **Choices are weighted, not fixed.** For each decision, an opponent estimates its hand and the price, gives every option a probability, and picks one at random. The same spot can play out differently.
- **Lower skill means human mistakes,** such as overrating a weak pair, chasing draws at a bad price, or ignoring position. Weak players bet when they have it, call too much, and change their bet size with their hand.
- **Good players give little away.** Their bet sizes suit the board, not their cards. They sometimes check their best hands, and they bluff about as often as their bets need.
- **Good players know the flop.** Balanced play is worked out ahead of time for 96 flops in five common situations. With one opponent, strong players start from the closest ones and lean toward whatever earns more.
- **Good players notice you.** From a rating of 1100 up, they watch how often you play, bet and call, and slowly adjust. Bluff all the time and they call more. Fold all the time and they bluff more. Re-raise all the time and they fight back before the flop too.
- **Size matters.** They weigh the price before the flop as well as after it. Nobody folds a decent hand to a re-raise of a few dollars, and a shove doesn't scare good players off a good hand.
- **No tricks.** Crude plays that ignore your cards, such as raising every time or betting everything on each missed river, are tested against every level and should lose. The exceptions work in real games too, like raising beginners who limp.
- **Your story counts.** The better the player, the more they weigh what you've done so far. A big bet after a passive hand gets called more often than one that fits everything you did before.
- **Mood shifts.** Some players get reckless after losing a big pot.
- **Experts solve the hand in front of them.** With one opponent left on the turn or river, a level 6 player works out balanced play for both ranges and follows it, bluffs and all.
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

From level 4, a flop decision against one opponent is never called a mistake when balanced play often does the same with that kind of hand, and the review says how often that is. At level 6, turn and river decisions against one opponent are judged by the solver. Any choice it makes often counts as good.

These are well-founded approximations, not perfect solutions. When options are nearly equal, the app says the decision was close and doesn't invent a right answer.

### Skill rating

Your rating comes from how much value your decisions give up on average, and it sits on the same scale as the opponents. The scale is set by running the computer opponents through the same grading. Money won is shown but doesn't affect the rating, because luck dominates over a few hundred hands. Someone who folds nearly everything gets no rating, since there's nothing to rate.

The home page names the level that matches your rating, so you know when to move up.

## Chatbot

The chatbot appears in two places, and everything else works without it.

- **Hand reviews:** ask why a play was wrong or what would change in a different situation.
- **Live hands:** ask for a hint. It nudges you first ("what price are you getting?") and gives an answer only if you ask again. Hands with a hint don't count toward your rating or a course game's goal. Hints are off from level 4 up, to match a real table.

Its answers are based on the app's calculated numbers, not its own arithmetic. During a live hand, it is never given opponents' hidden cards.

## Glossary

The glossary holds about 360 terms: everything used in the lessons, what you're likely to hear at a live table, and the words players use when they study.

Each entry has a plain one- or two-sentence definition, an example of someone saying it, and a link to the lesson that covers it. The page is searchable and can be narrowed by topic. In lessons and reviews, hovering over a term shows its definition.

## Look and feel

The app should feel like a well-made book about cards: calm, light and simple, with a few drawings of its own.

- **A deck of thirty.** The course is a deck. Each day is a card in its week's suit, clubs to spades, and the home page lays them out face down until they're done.
- **Its own cards.** The court cards, the card back, the joker on the "page not found" screen and the four portraits are drawn for the app, in one flat style. The logo is five cards with the last one turned: fifth street.

- **Color:** off-white background, dark text, one muted green accent.
- **Graphics:** flat, cleanly drawn cards, chips and an oval table, plus small diagrams in lessons where a picture explains faster than words. The six levels are casino chips, white to orange.
- **Motion:** short and functional, such as cards being dealt and chips moving to the pot.
- **Layout:** one main thing per screen, set like a page. A single column of text, with small labels in the left margin saying where you are ("Week 4, day 27") or what a passage is ("Your turn", "Common mistake"). Lists are separated by thin lines, not boxes. Designed for computer screens only.
- **Type:** Besley, a sturdy old slab serif, for headings and card numbers. Literata for reading. Instrument Sans for buttons, labels and figures. Printed quotes and apostrophes throughout. The suits in the text are the same drawings as on the cards.
- **Steady screens:** the table stays put. Answers and buttons appear in space already kept for them, and only one panel is open at a time.
- **Honest defaults:** an amount the app fills in is one it would grade as good. Where choosing the amount is the exercise, the box starts empty.
- **Feedback:** a colored word and a sentence, never a badge.
- **Avoid:** felt textures, gold, neon, slot-machine effects, confetti, badges, streaks, pop-ups, and rows of boxed cards.

## Technical approach

The app is one TypeScript project built with Next.js. It runs on one computer and can be hosted without a rewrite.

- **Poker engine:** rules, dealing, betting, side pots and hand comparison live in their own module with no interface code. Games, drills and lessons all use it.
- **Solver:** works out balanced play for two players from any point after the flop, by letting both sides adjust to each other until neither can gain. It reports how much either side could still gain, so its answers can be trusted or thrown out. Turns and rivers are solved during play, in the background. Each decision is graded while the opponents act, so nobody waits for it when the hand ends. The flop figures in the lessons are solved ahead of time and stored with the content.
- **Opponents and grading:** separate modules on top of the engine. They run in the browser, in the background, so the table stays responsive.
- **Lessons and glossary:** stored as content files, so text can be edited without touching code. Practice tables are described by short recipes: which hands to look for, and what counts as good.
- **Progress:** saved in the browser behind a single storage layer. You can export it to a file and import it again, since clearing browser data would erase it.
- **Chatbot:** requests go through the app's own server code, which keeps the API key out of the browser. Without a key, the chatbot is hidden.
- **Replay:** every hand is recorded in full, so reviews can step through it exactly.

Hosting it for many people would add accounts, a database behind the same storage layer, and usage limits on the chatbot. None of that is built.

### Getting the poker right

Wrong advice is the biggest risk, because a beginner can't spot it.

- Rules and hand comparison are covered by automated tests, including split pots, side pots and minimum raises.
- Odds in lessons and drills are calculated by the engine, not typed in by hand.
- The solver is tested on small games whose exact answers are known.
- Starting-hand charts and strategy advice are checked against at least two respected published sources, listed in the project.
- Worked hands are played through the engine, and the plays they recommend must pass the app's own grading.
- A computer learner that follows only the rules taught by the end of each week must earn good marks in a mock game.
- Opponents play thousands of hands against each other to confirm that higher levels really do beat lower ones.
