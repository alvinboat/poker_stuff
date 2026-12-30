# Sources and limits

Odds are calculated by the engine. Strategy advice was compared with the published sources below in December 2026. They were read through search summaries, because the build environment couldn't open the pages themselves. **Exact chart entries are this project's own, fitted to the published widths, and were not copied from or checked hand by hand against any one chart.**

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
| Small blind | 33.6% | 48.5% | not found |

The small blind is deliberately tighter than solver charts, which assume good players. Another chart ([Pokerspot](https://pokerspot.gg/poker-preflop-chart)) gives 40%.

- **Re-raising:** a core of QQ+ and AK against early raises, wider against late ones: [PokerPro](https://pokerpro.tools/preflop/3-bet-ranges), [Deepfold](https://deepfold.co/en/blog/three-bet-strategy-guide).
- **Big blind defense:** about 17% against an early raise and 40% against the button: [MyPokerCoaching](https://www.mypokercoaching.com/big-blind-defense-strategy-cash-games-vs-tournaments/). Those figures suit raises to 2 to 2.5 big blinds. Live raises are closer to 4, so this app defends less: about 16% against early raises and 32% against late ones. A second source wasn't found.
- **Calling re-raises:** live players re-raise mostly with QQ+ and AK ([Two Plus Two](https://forumserver.twoplustwo.com/170/live-no-limit-holdem-cash/when-should-you-fold-jj-qq-kk-ak-preflop-1516133/)), so the app folds hands like KQ and, from early seats, AQ.
- **Size and depth:** the charts assume raises of 3 to 5 big blinds. Against bigger ones the app uses a tighter chart, and small pairs and suited connectors need 15 to 20 times the call left behind. Against an all-in it compares equity with the price.
- **Raising over limpers:** 3 to 4 big blinds plus one per limper: PokerNews ([1](https://www.pokernews.com/strategy/10-tips-that-will-help-you-destroy-limpers-32206.htm), [2](https://www.pokernews.com/strategy/small-stakes-poker-plays-part-1-isolating-limp-callers-31786.htm)).
- **Calling behind limpers:** no source was found for exact hands. These entries are judgment.
- **Hand order:** Bill Chen's published formula.

## After the flop

- **Small bets on dry boards, large on wet ones, fewer bluffs into several players:** [VIP Grinders](https://www.vip-grinders.com/poker-strategy/continuation-betting/), [Deuces Cracked](https://www.deucescracked.com/learn/c-betting).
- **Bet bigger for value and bluff less at low stakes:** [PokerNews](https://www.pokernews.com/strategy/three-strategies-for-beating-soft-low-stakes-cash-games-24625.htm), [BlackRain79](https://www.blackrain79.com/2024/06/1-2-cash-game-tips.html).
- **Rule of 2 and 4:** [Deuces Cracked](https://www.deucescracked.com/blog/rule-of-4-and-2-accuracy-exact-outs-data), [PokerSkill](https://www.pokerskill.com/poker-glossary/rule-of-2-and-4/).
- **Small pairs need deep stacks:** [VIP Grinders](https://www.vip-grinders.com/poker-strategy/implied-odds/) gives 20 times the call. The guide says 15 to 20.

## Casino rules and money

- **Spoken bets, string bets, single large chips:** [Robert's Rules of Poker](https://www.pagat.com/docs/RobsPkrRulesHome.pdf), [Mohegan Sun rulebook](https://mohegansun.com/content/dam/mohegansun/PDF/poker/poker-rule-book.pdf).
- **Rake of about 10% up to $5 or $6:** [PokerListings](https://www.pokerlistings.com/poker-guides/poker-rake-explained-the-complete-cash-game-guide), [Two Plus Two forum](https://forumserver.twoplustwo.com/170/live-no-limit-holdem-cash/1-3-open-size-1839275/).
- **20 to 40 buy-ins:** [PokerNews](https://www.pokernews.com/strategy/how-to-manage-your-poker-bankroll-tips-and-recommendations-23914.htm), [Deuces Cracked](https://www.deucescracked.com/blog/cash-game-bankroll-management-2026-rules-traffic-light-system).
- **Tipping a dollar per pot:** common knowledge. No source was found.

## Known limits

- Verdicts after the flop are estimates. The app looks one bet ahead, assumes a typical player for the level, and approximates later betting. Treat a surprising verdict as a question, not a ruling.
- The course was tried out by simulated learners, not by people. They show whether the lessons, practice and grading agree with each other. They can't show how long the course takes or how much of it a person remembers.
- Opponents and the grader share the same value model, so the rating measures play against that model. It hasn't been checked against human players. As an outside check, the grader is tested on about 100 textbook spots and agrees with the expected answer on roughly 90% after the flop and 98% before it. Those answers came from an AI review, not a professional player.
- It never calls these mistakes, because it can't judge them firmly: calling instead of raising with one pair, checking a medium pair instead of betting, or choosing one normal bet size over another.
- Re-check the "ready for the casino" bar after real play.
