# Fifth Street

Learn No-Limit Texas Hold'em from zero: a 30-day course built on balanced (GTO) play, with a practice table for every day, drills at a real table or on one skill, mock games against six levels of computer players, a glossary of about 360 terms, and a review that grades your decisions instead of your results. The design is in [DESIGN.md](DESIGN.md).

## Run it

You need [Node.js](https://nodejs.org) 22 or newer.

```
npm install
npm run build
npm start
```

Then open http://localhost:3000. Use `npm run dev` instead while changing the code.

Your progress is kept in the browser. Save it to a file now and then from the home page.

## The coach (optional)

Everything works without it. To turn it on, copy `.env.example` to `.env.local`, add an Anthropic API key and restart. Each question costs a small amount on that key.

## Where things are

| Folder | What it does |
| --- | --- |
| `content/` | Lessons, lookup pages and glossary as plain text files |
| `src/engine/` | Cards, hand comparison, betting rules, side pots, odds |
| `src/strategy/` | Starting-hand charts, board reading, estimated ranges, expected value |
| `src/solver/` | Works out balanced play for two players after the flop |
| `src/opponents/` | Levels, personalities and decisions of the computer players |
| `src/grading/` | Verdicts, explanations and the skill rating |
| `src/practice/` | Practice tables and the drills set at a table: finding hands about one idea, and judging them |
| `src/content/` | Reads the lessons, fills in the numbers and checks the answers |
| `src/drills/` | One-skill drill questions, practice schedule and the daily mix |
| `src/game/` | The table session, which runs in a background worker |
| `src/storage/` | Saved progress |
| `src/coach/` | What the coach is told, and the checks on requests to it |
| `src/app/`, `src/components/` | Screens |

## Editing lessons

Numbers such as `{{outs 9 47 2}}` are worked out by the app (see `src/content/figures.ts`). Put quotes around any choice that contains a comma. Glossary terms are marked automatically, except everyday words like "turn", which you mark as `[[turn]]`. A `verify:` line makes the tests check an answer against the engine or the charts. Worked hands are played through the engine, and the plays they recommend have to pass the app's own grading. Give a seat to one of the regulars with a line such as `names: {BB: Marge}`.

A quote that starts `> **Common mistake.**` becomes a note in the margin. One that starts `> *1976.*` is set as a story from poker's history. List where it came from in [SOURCES.md](SOURCES.md).

After changing a lesson, run `npx tsx scripts/check-lessons.ts <lesson>`. It names anything that doesn't add up.

Practice tables are described in `src/practice/recipes.ts`: which hands to look for, how many, and the goal. What each lesson says to do is in `src/practice/taught.ts`. If you change the advice in a lesson, change its rule there too. The drills at a real table use the same hands and rules. They're in `src/practice/tableDrills.ts`.

Figures about balanced play on the flop, such as `{{solved Kh7d2c bets}}`, come from `content/solved.json`. To work them out again, run `npx tsx scripts/solve-flops.ts 0 1` and then `npx tsx scripts/solve-flops.ts merge`. It takes about an hour. Running `0 3`, `1 3` and `2 3` at the same time splits the work.

Strong opponents, and the feedback from level 4 up, look up balanced flop play in `src/solver/flops.json`. `scripts/solve-book.ts` makes that file in the same way, in about two hours on four cores. Run it again if the starting-hand charts change.

## Checks

```
npm test                      # rules, odds, grading, drills and every lesson answer
npm run simulate -- 9000      # do higher levels beat lower ones?
npx tsx scripts/duel.ts 5 4 5 300 1 # at a level 5 table, how much more does a level 5 player win than a level 4 one?
npx tsx scripts/check-table.ts 3    # how does level 3 play: pots, hands played, betting?
npx tsx scripts/check-folds.ts 3    # does the grader predict their folds correctly?
npx tsx scripts/check-ranges.ts 3   # does it judge the strength of their bets correctly?
npx tsx scripts/check-estimates.ts 3 # is a bet worth what it says, when both choices are played out?
npx tsx scripts/check-variety.ts 3   # does the same hand get played in different ways?
npx tsx scripts/check-exploits.ts 3 60 # does any blunt trick, like re-raising every hand, beat level 3?
npx tsx scripts/check-practice.ts    # are practice hands quick to find, varied and fair?
npx tsx scripts/check-taught.ts      # can you pass each practice table by following the lessons?
npx tsx scripts/follow-course.ts 500 3    # does following each week's lessons earn good marks?
npx tsx scripts/practice-samples.ts table-late 10    # read through the questions of a drill
npx tsx scripts/learn.ts sam day 1   # take the course as plain text, without a browser
npm run calibrate -- 3        # measure the rating scale at one level (then: -- merge)
```

`tests/textbook-spots.ts` holds about 100 clear spots with a coach's answers. The grader has to agree with at least 9 in 10. Run `SHOW=1 npx vitest run tests/textbook.test.ts --reporter=verbose` to see where it doesn't.

If you change how opponents play, run `calibrate` for levels 1 to 6 and then `merge`, or ratings will drift.

Sources for the strategy advice, and its known limits, are in [SOURCES.md](SOURCES.md).
