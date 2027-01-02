## The cards you're dealt

| You get | How often |
| --- | --- |
| Any pair | 1 hand in {{ways 78 1326}} |
| Aces | 1 in {{ways 6 1326}} |
| Aces, kings or queens | 1 in {{ways 18 1326}} |
| Ace-king | 1 in {{ways 16 1326}} |
| Two cards of one suit | 1 in {{ways 312 1326}} |

With eight players behind you, somebody has a pair of queens or better, or ace-king, {{anyof QQ+,AK 8}} of the time. With four it's {{anyof QQ+,AK 4}}, and with two, {{anyof QQ+,AK 2}}.

## What the flop brings

| You hold | The flop gives you | How often |
| --- | --- | --- |
| A pair | A set or better | {{hit 2 50 3}}, or 1 in {{oneIn 2 50 3}} |
| Two different cards | A pair or better | {{hit 6 50 3}} |
| Two different cards | Two pair, using both | 1 in {{ways 396 19600}} |
| Two suited cards | A flush draw | 1 in {{ways 2145 19600}} |
| Two suited cards | A flush | 1 in {{ways 165 19600}} |

And how often a card higher than your pair turns up:

| Your pair | At least one higher card on the flop |
| --- | --- |
| Kings | {{hit 4 50 3}} |
| Queens | {{hit 8 50 3}} |
| Jacks | {{hit 12 50 3}} |
| Tens | {{hit 16 50 3}} |
| Nines | {{hit 20 50 3}} |

## Getting there

| You have | Outs | Next card | By the river |
| --- | --- | --- | --- |
| A pair, hoping for a set | 2 | {{outs 2 47 1}} | {{outs 2 47 2}} |
| An inside straight draw | 4 | {{outs 4 47 1}} | {{outs 4 47 2}} |
| A pair, hoping for two pair or trips | 5 | {{outs 5 47 1}} | {{outs 5 47 2}} |
| Two overcards | 6 | {{outs 6 47 1}} | {{outs 6 47 2}} |
| An open-ended straight draw | 8 | {{outs 8 47 1}} | {{outs 8 47 2}} |
| A flush draw | 9 | {{outs 9 47 1}} | {{outs 9 47 2}} |
| A flush draw and an inside straight draw | 12 | {{outs 12 47 1}} | {{outs 12 47 2}} |
| A flush draw and an open-ended straight draw | 15 | {{outs 15 47 1}} | {{outs 15 47 2}} |

The last column counts only when you're sure to see both cards. [Day 9](/guide/outs-and-equity) explains why that's rare.

## What a bet costs, and what it has to do

| The bet, as a share of the pot | To call, win this often | As a bluff, it must work | Facing it, keep about |
| --- | --- | --- | --- |
| A quarter | {{need 125 25}} | {{folds 25 100}} | {{folds 100 25}} of your hands |
| A third | {{need 133 33}} | {{folds 33 100}} | {{folds 100 33}} |
| Half | {{need 150 50}} | {{folds 50 100}} | {{folds 100 50}} |
| Two thirds | {{need 167 67}} | {{folds 67 100}} | {{folds 100 67}} |
| Three quarters | {{need 175 75}} | {{folds 75 100}} | {{folds 100 75}} |
| The full pot | {{need 200 100}} | {{folds 100 100}} | {{folds 100 100}} |
| One and a half | {{need 250 150}} | {{folds 150 100}} | {{folds 100 150}} |
| Twice the pot | {{need 300 200}} | {{folds 200 100}} | {{folds 100 200}} |

Calling is [Day 10](/guide/pot-odds), bluffing is [Day 22](/guide/bluffing), and how many hands to keep is [Day 15](/guide/flop-facing-a-bet) and [Day 21](/guide/facing-big-bets).

## Hand against hand, all in before the flop

| Favorite | Against | Wins |
| --- | --- | --- |
| A♠ A♥ | K♦ K♣ | {{equity AsAh v KdKc}} |
| A♠ A♥ | 7♦ 6♦ | {{equity AsAh v 7d6d}} |
| K♠ K♥ | A♦ K♣ | {{equity KsKh v AdKc}} |
| K♠ K♥ | A♦ Q♣ | {{equity KsKh v AdQc}} |
| Q♠ Q♥ | A♦ K♣ | {{equity QsQh v AdKc}} |
| 8♠ 8♥ | A♦ 7♣ | {{equity 8s8h v Ad7c}} |
| A♠ K♥ | A♦ Q♣ | {{equity AsKh v AdQc}} |
| A♠ K♥ | Q♦ J♦ | {{equity AsKh v QdJd}} |
| A♠ 2♥ | K♦ Q♣ | {{equity As2h v KdQc}} |

The last line surprises people. One of the worst aces is still ahead of king-queen, though not by much.
