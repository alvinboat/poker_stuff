# Sources and limits

Odds are calculated by the engine, and figures for balanced play by the app's own solver. Strategy advice was compared with the published sources below in December 2026 and January 2027. They were read through search summaries, because the build environment couldn't open the pages themselves. **Exact chart entries are this project's own, fitted to the published widths, and were not copied from or checked hand by hand against any one chart.**

## Starting hands

Share of hands raised first in, nine-handed, about 100 big blinds:

| Seat | This app | [AceSolver](https://acesolver.com/preflop-charts) | [Preflop Wizard](https://www.preflopwizard.app/blog/9-max-preflop-chart) |
| --- | --- | --- | --- |
| UTG | 11.3% | 11.5% | 9–12% |
| UTG+1 | 12.7% | 13.1% | 11–14% |
| UTG+2 | 15.2% | 14.8% | 14–17% |
| Lojack | 18.1% | 16.8% | not found |
| Hijack | 21.0% | 21.1% | 19–22% |
| Cutoff | 27.6% | 27.9% | 25–28% |
| Button | 44.2% | 40.1% | 44–48% |
| Small blind | 40.9% | 48.5% | not found |

Small blind charts differ because some solvers also limp there. This app raises or folds, and [Pokerspot](https://pokerspot.gg/poker-preflop-chart) gives 40% for that.

- **Re-raising:** a core of QQ+ and AK against early raises, wider against late ones, with suited wheel aces as the bluffs: [PokerPro](https://pokerpro.tools/preflop/3-bet-ranges), [Deepfold](https://deepfold.co/en/blog/three-bet-strategy-guide), [PokerNews](https://www.pokernews.com/strategy/the-three-betting-decision-most-players-never-make-52292.htm), [VIP Grinders](https://www.vip-grinders.com/poker-strategy/3-bet/).
- **Big blind defense:** about 17% against an early raise and 40% against the button: [MyPokerCoaching](https://www.mypokercoaching.com/big-blind-defense-strategy-cash-games-vs-tournaments/). Those figures suit raises to 2 to 2.5 big blinds. This app assumes 3 to 4, so it defends less: about 16% against early raises and 32% against late ones. The lesson on the blinds explains that the price sets the width.
- **Calling re-raises:** the chart answers a balanced re-raise. Many players re-raise only with QQ+ and AK ([Two Plus Two](https://forumserver.twoplustwo.com/170/live-no-limit-holdem-cash/when-should-you-fold-jj-qq-kk-ak-preflop-1516133/)), so folding the looser calls is never marked as a mistake. How many to keep comes from the price: a re-raise to $25 risks $25 to win $11, so it makes money with any two cards if it works more than 69% of the time. The chart keeps about half of most seats' raising hands and a third of the button's. When the first raiser raises again, the same sum gives about 60%, so the chart keeps half or more of each seat's re-raises.
- **Size and depth:** the charts assume raises of 3 to 5 big blinds. Against bigger ones the app uses a tighter chart, and small pairs and suited connectors need 15 to 20 times the call left behind. Against an all-in it compares equity with the price.
- **Raising over limpers:** 3 to 4 big blinds plus one per limper: PokerNews ([1](https://www.pokernews.com/strategy/10-tips-that-will-help-you-destroy-limpers-32206.htm), [2](https://www.pokernews.com/strategy/small-stakes-poker-plays-part-1-isolating-limp-callers-31786.htm)).
- **Calling behind limpers:** no source was found for exact hands. These entries are judgment.
- **Hand order:** Bill Chen's published formula.

## Balanced play

- **How often to defend, and how often a bluff must work:** [VIP Grinders](https://www.vip-grinders.com/poker-calculators/minimum-defense-frequency-mdf-calculator/), [PokerSkill](https://www.pokerskill.com/poker-glossary/minimum-defense-frequency/), [Deuces Cracked](https://www.deucescracked.com/blog/poker-minimum-defense-frequency-mdf-explained-2026). The numbers themselves are arithmetic.
- **Bluffs for each value bet, by size and by street:** [Deuces Cracked](https://www.deucescracked.com/blog/gto-bluff-frequency-2026-modern-solver-balanced-river-bets). The river ratios are arithmetic. The ones for the flop and turn are rules of thumb.
- **Continuation bets by board, re-raised pots, and the turn after a checked flop:** the app's solver, for twenty flops after a raise from the button or cutoff and one call, and three after a re-raise. The patterns match [poker.academy](https://poker.academy/blog/post/continuation-bets-basic-mechanics-and-tips) and [Judah Chambers](https://judahchambers.substack.com/p/simple-gto-based-heuristics-btn-vs).
- **Blockers and choosing bluffs:** PokerNews ([1](https://www.pokernews.com/strategy/understanding-blockers-in-poker-46531.htm), [2](https://www.pokernews.com/strategy/would-you-make-this-queen-high-river-bluff-playing-for-10-00-52584.htm)).
- **When to leave the baseline:** [Deuces Cracked](https://www.deucescracked.com/blog/gto-vs-exploitative-poker-2026-which-style-wins-more), [Poker Trainer](https://pokertrainer.se/should-you-play-gto-or-exploitative-poker/).
- **Pots with several players:** [PokerNews](https://www.pokernews.com/strategy/struggling-in-multiway-pots-gto-wizard-shows-the-answer-51069.htm).

What the solver assumes: two players, 100 big blinds, this app's own charts as the starting ranges, two bet sizes on the flop and one on later streets, one raise size, and a spread of 13 cards for each later street instead of all of them, weighted so that each suit and rank counts as much as in the full deck. On these flops, neither side could gain more than about 0.8% of the pot by playing differently. Solving one of them again with other cards, and with 24 instead of 13, moved the figures by about two points. Real solvers allow more sizes, so their exact figures differ.

## After the flop

- **Small bets on dry boards, large on wet ones, fewer bluffs into several players:** [VIP Grinders](https://www.vip-grinders.com/poker-strategy/continuation-betting/), [Deuces Cracked](https://www.deucescracked.com/learn/c-betting).
- **Against players who call too much, bet bigger for value and bluff less:** [PokerNews](https://www.pokernews.com/strategy/three-strategies-for-beating-soft-low-stakes-cash-games-24625.htm), [BlackRain79](https://www.blackrain79.com/2024/06/1-2-cash-game-tips.html).
- **Rule of 2 and 4:** [Deuces Cracked](https://www.deucescracked.com/blog/rule-of-4-and-2-accuracy-exact-outs-data), [PokerSkill](https://www.pokerskill.com/poker-glossary/rule-of-2-and-4/).
- **Small pairs need deep stacks:** [VIP Grinders](https://www.vip-grinders.com/poker-strategy/implied-odds/) gives 20 times the call. The guide says 15 to 20.

## Live games and money

- **Spoken bets, string bets, single large chips:** [Robert's Rules of Poker](https://www.pagat.com/docs/RobsPkrRulesHome.pdf), [Mohegan Sun rulebook](https://mohegansun.com/content/dam/mohegansun/PDF/poker/poker-rule-book.pdf).
- **Rake of about 10% up to $5 or $6:** [PokerListings](https://www.pokerlistings.com/poker-guides/poker-rake-explained-the-complete-cash-game-guide), [Two Plus Two forum](https://forumserver.twoplustwo.com/170/live-no-limit-holdem-cash/1-3-open-size-1839275/).
- **20 to 40 buy-ins:** [PokerNews](https://www.pokernews.com/strategy/how-to-manage-your-poker-bankroll-tips-and-recommendations-23914.htm), [Deuces Cracked](https://www.deucescracked.com/blog/cash-game-bankroll-management-2026-rules-traffic-light-system).
- **Tells:** [888poker](https://www.888poker.com/magazine/strategy/verbal-poker-tells), [Rare Pike](https://rarepike.com/poker/tells/), [WPT Global](https://wptglobal.com/poker/blog/poker-guides/intermediate/poker-patterns), [PokerNews](https://www.pokernews.com/news/2025/11/breaking-down-poker-live-reads-and-tells-49735.htm), [PokerListings](https://www.pokerlistings.com/blog/pokerlisted/top-5-soft-tells). These were seen only as search summaries, not read in full. Experts disagree about what staring means, so the lesson leaves it out.
- **Playing online:** 60 to 80 hands an hour at a full table, and starting well below your live stakes ([PokerNews](https://www.pokernews.com/strategy/transitioning-from-live-to-online-cash-games-37061.htm)). How often good six-handed players put money in and raise ([PokerSkill](https://www.pokerskill.com/poker-glossary/vpip/), [PokerListings](https://www.pokerlistings.com/strategy/interpreting-your-opponents-stats)). Sources differ by a few points.
- **What bet sizes give away:** PokerNews ([1](https://www.pokernews.com/strategy/hand-reading-and-bet-sizing-in-small-stakes-cash-games-23576.htm), [2](https://www.pokernews.com/strategy/using-bet-sizing-tells-to-detect-a-bluff-35400.htm)), [Ed Miller](https://cardplayer.com/poker-news/20644-poker-strategy-with-ed-miller-three-bet-sizing-tells). Nobody gives figures for the smallest possible raise, so that line is table wisdom.
- **Hosting a game:** PokerNews ([setup](https://www.pokernews.com/poker-home-games/setup-your-poker-table.htm), [rules](https://www.pokernews.com/poker-home-games/betting-blinds-and-rules.htm)). The chip counts are this project's own.
- **Tipping a dollar per pot:** common knowledge. No source was found.

## The stories

Checked through search summaries, like everything else here. Where a story is shaky, the lesson says so.

| Day | Story | Source |
| --- | --- | --- |
| 1 | Robstown and Corky McCorquodale | [Texas House resolution](https://capitol.texas.gov/tlodocs/80R/billtext/html/HC00109F.htm), [PokerNews](https://www.pokernews.com/news/2017/04/poker-pop-culture-047-mystery-texas-holdem-history-27558.htm), [Wikipedia](https://en.wikipedia.org/wiki/Corky_McCorquodale) |
| 2 | The dead man's hand | [PokerNews](https://www.pokernews.com/news/2016/07/poker-pop-culture-012-25371.htm), [Wikipedia](https://en.wikipedia.org/wiki/Dead_man%27s_hand) |
| 4 | Passing the buck | [Grammarphobia](https://www.grammarphobia.com/blog/2010/03/passing-the-buck.html), [Phrase Finder](https://phrases.org.uk/meanings/pass-the-buck.html) |
| 5 | Cepheus | [University of Alberta](https://www.ualberta.ca/folio/2015/01/poker-playing-program-knows-when-to-fold-em.html), [IJCAI](https://www.ijcai.org/Abstract/15/097) |
| 11 | Doyle Brunson's ten-deuce | Card Player ([1976](https://cardplayer.com/poker-news/4381-wsop-history-1976-recap), [1977](https://cardplayer.com/poker-news/4387-wsop-history-1977-recap)) |
| 12 | Where "the nuts" comes from | A folk story with no evidence, and told as one ([Anskypoker](https://medium.com/anskypoker/the-history-behind-7-popular-poker-terms-6dc4f1c5ebec), [American Dialect Society](https://listserv.linguistlist.org/pipermail/ads-l/2022-November/162547.html)) |
| 15 | Pluribus and donk bets | [Carnegie Mellon](https://www.cmu.edu/news/stories/archives/2019/july/cmu-facebook-ai-beats-poker-pros.html) |
| 22 | Jack Straus and the deuce | [Wikipedia](https://en.wikipedia.org/wiki/Jack_Straus) |
| 24 | A chip and a chair | [CBS News](https://www.cbsnews.com/news/all-you-need-is-a-chip-and-a-chair), [Wikipedia](https://en.wikipedia.org/wiki/Jack_Straus) |
| 28 | Chris Moneymaker | [ESPN](https://www.espn.com/poker/story/_/id/23594337/world-series-poker-life-legacy-chris-moneymaker-15-years-2003-wsop-main-event-win-changed-world-poker), [Wikipedia](https://en.wikipedia.org/wiki/2003_World_Series_of_Poker) |

## Coverage and teaching

The list of topics was compared with three well-regarded books. Only summaries and descriptions were available, not the books themselves.

- **The Course, Ed Miller** ([Red Chip Poker](https://redchippoker.com/review-the-course-by-miller/)) **and The Grinder's Manual, Peter Clarke** ([Goodreads](https://www.goodreads.com/book/show/30314253-the-grinder-s-manual)): no main topic is missing here.
- **Modern Poker Theory, Michael Acevedo** ([D&B Poker](https://dandbpoker.com/products/modern-poker-theory)): this course covers the same ideas in less depth. It leaves out tournaments, apart from a note on day 30, and how to use solver software.
- **Practice:** a large review rates self-testing and spaced practice as the most useful study methods, and rereading and highlighting among the least ([Dunlosky and others, 2013](https://scholars.duke.edu/publication/954654)). That's why each day has questions, hands to play and a mix of earlier skills that comes back at growing gaps.

## Known limits

- Verdicts after the flop are estimates. The app looks one bet ahead, assumes a typical player for the level, and approximates later betting. Treat a surprising verdict as a question, not a ruling.
- The course was tried out by simulated learners, not by people. They show whether the lessons, practice and grading agree with each other. They can't show how long the course takes or how much of it a person remembers.
- Opponents and the grader share the same value model, so the rating measures play against that model. It hasn't been checked against human players. As an outside check, the grader is tested on about 100 textbook spots and agrees with the expected answer on roughly 90% after the flop and 95% before it. Those answers came from an AI review, not a professional player.
- Level 6 opponents follow the solver on the turn and river when one opponent is left. On the flop, they and level 5 look up 96 flops solved ahead of time and use the closest ones, so an unusual flop is an approximation. With more than one opponent, nobody follows a solver. Measured on the same 78,000 deals at a level 5 table, they won about 6 big blinds per 100 hands more than level 5 players (standard error 2.4). Level 5 players won about 5 more than level 4 players (standard error 1.3).
- Level 6 feedback on the turn tries 24 of the 48 river cards, chosen so that the learner's hand improves as often as it really would. Compared with trying all 48, the value of each option was off by about 1.5% of the pot on average. On the river nothing is left out.
- It never calls these mistakes, because it can't judge them firmly: calling instead of raising with one pair, checking a medium pair instead of betting, or choosing one normal bet size over another.
