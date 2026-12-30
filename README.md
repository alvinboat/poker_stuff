# Fifth Street

Learn No-Limit Texas Hold'em from zero to a $1/$2 casino table: a 16-chapter guide, eight drills, mock games against five levels of computer players, and a review that grades your decisions instead of your results. The design is in [DESIGN.md](DESIGN.md).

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
| `content/` | Lessons and glossary as plain text files |
| `src/engine/` | Cards, hand comparison, betting rules, side pots, odds |
| `src/strategy/` | Starting-hand charts, board reading, estimated ranges, expected value |
| `src/opponents/` | Levels, personalities and decisions of the computer players |
| `src/grading/` | Verdicts, explanations and the skill rating |
| `src/drills/` | Drill questions, practice schedule and the daily mix |
| `src/game/` | The table session, which runs in a background worker |
| `src/storage/` | Saved progress |
| `src/coach/` | What the coach is told, and the checks on requests to it |
| `src/app/`, `src/components/` | Screens |

## Editing lessons

Numbers such as `{{outs 9 47 2}}` are worked out by the app (see `src/content/figures.ts`). Put quotes around any choice that contains a comma. A `verify:` line makes the tests check an answer against the engine or the charts.

## Checks

```
npm test                      # rules, odds, grading, drills and every lesson answer
npm run simulate -- 9000      # do higher levels beat lower ones?
npx tsx scripts/check-folds.ts 3   # does the grader predict folds correctly at level 3?
npm run calibrate -- 3        # measure the rating scale at one level (then: -- merge)
```

If you change how opponents play, run `calibrate` for levels 1 to 5 and then `merge`, or ratings will drift.

Sources for the strategy advice, and its known limits, are in [SOURCES.md](SOURCES.md).
