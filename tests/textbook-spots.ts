/**
 * Clear spots with answers an experienced low-stakes coach would give. They were
 * chosen to probe weak points, so they're harder on the grader than normal play.
 *
 * Nine players, button in seat 0, $1/$2, $200 stacks unless given. `line` lists
 * every action in turn: f fold, k check, c call, r24 bet or raise to $24. The
 * player due to act at the end holds `hole`. `ok` plays must not be graded as
 * mistakes and `bad` plays must be.
 */
export interface Spot {
  id: string;
  hole: string;
  board?: string;
  line: string;
  stacks?: number[];
  ok: string[];
  bad: string[];
  note: string;
  levels?: number[];
}

export const POSTFLOP: Spot[] = [
  { id: "01 TPTK dry c-bet", hole: "AhKd", board: "Kc8h4d", line: "f f f f f f r8 f c k", ok: ["r6", "r9", "r12"], bad: [], note: "value c-bet any normal size" },
  { id: "02 AQ miss K72r c-bet small", hole: "AhQc", board: "Ks7d2c", line: "f f f f f f r8 f c k", ok: ["r6", "k"], bad: [], note: "lesson: Bet $6 is right" },
  { id: "03 AQ on 987 vs 4 callers", hole: "AhQc", board: "9s8d7s", line: "f f c c c f r12 f c c c c k k k k", ok: ["k"], bad: ["r40"], note: "lesson: check" },
  { id: "04 set on 9h8h7c 3way", hole: "8c8d", board: "9h8h7c", line: "f f f f c f r12 f c c k k", ok: ["r26", "r37"], bad: ["k"], note: "bet big, don't slow-play" },
  { id: "05 TPTK river after 2 calls", hole: "AsKd", board: "Kc8h4d6s2c", line: "f f f f f f r8 f c k r10 c k r25 c k", ok: ["r50", "r58"], bad: ["k"], note: "lesson: Bet 50 into ~87" },
  { id: "06 TPTK turn barrel", hole: "AsKh", board: "Kd9d4c2s", line: "f f f f f f r8 f c k r12 c k", ok: ["r28"], bad: ["k"], note: "lesson: bet 35 into 50" },
  { id: "07 middle pair turn", hole: "Tc9c", board: "KsTd5h7c", line: "f f f f f f r8 f c k r8 c k", ok: ["k"], bad: ["r33"], note: "lesson: check, pot bet bad" },
  { id: "08 QQ river J7432", hole: "QdQs", board: "Jh7c4s3d2c", line: "f f f f f f r8 f c k r12 c k r28 c k", ok: ["r60"], bad: ["k"], note: "lesson: bet 60 into 97" },
  { id: "09 AK turn raised by passive", hole: "AhKc", board: "Ks8s7d6c", line: "f f f f f f r8 f c k r12 c k r30 r110", ok: ["f"], bad: ["r192"], note: "lesson: fold; shove bad", levels: [1, 3] },
  { id: "10 nut flush draw c-bet", hole: "Ac5c", board: "Kc9c3d", line: "f f f f f f r8 f c k", ok: ["r11", "r12"], bad: [], note: "lesson: semi-bluff" },
  { id: "11 missed draw river", hole: "8d7d", board: "Kd9d4s2cJh", line: "f f f f f f r8 f c k r10 c k r25 c k", ok: ["k"], bad: ["r65"], note: "lesson: give up vs caller", levels: [1, 3] },
  { id: "12 ace-river bluff", hole: "9h8h", board: "Kc7h6d2sAd", line: "f f f f f f r8 f c k r10 c k r25 c k", ok: ["r60"], bad: [], note: "lesson: bluff vs tight player", levels: [5] },
  { id: "13 KQ river vs station", hole: "KdQs", board: "Kh8c5s5d3h", line: "f f f f f f r8 f c k r10 c k r25 c k", ok: ["r60"], bad: ["k"], note: "lesson: Bet $50", levels: [1, 3] },
  { id: "14 AK river flush card, pot bet", hole: "AcKd", board: "Kh9h4s2c5h", line: "f f f f f f r8 f c k r12 c k r28 c r97", ok: ["f"], bad: ["r152"], note: "lesson: much weaker" },
  { id: "15 99 on KT462 river", hole: "9c9d", board: "KhTs4d6c2h", line: "f f f f f f r8 f c k r8 c k k k", ok: ["k"], bad: ["r33"], note: "lesson: check" },
  { id: "16 flush draw turn, all-in cheap", hole: "Ah5h", board: "Kh9h2c7d", line: "f f f f f f r8 f c k r12 c r20", stacks: [200,200,40,200,200,200,200,200,200], ok: ["c"], bad: ["f"], note: "20 into 61: need 20%, have ~26%" },
  { id: "17 flush draw turn, pot-size shove", hole: "8h6h", board: "KhJh2c3d", line: "f f f f f f r8 f c k r12 c r45", stacks: [200,200,65,200,200,200,200,200,200], ok: ["f"], bad: ["c"], note: "45 to win 86: need 34%, 9 outs=20%" },
  { id: "18 gutshot vs 2/3 pot", hole: "7s6s", board: "Kh9d5c", line: "f f f f f f r8 f c r12", ok: ["f"], bad: ["c"], note: "4 outs, need 29%" },
  { id: "19 OESD+overs vs half pot IP", hole: "JhTh", board: "9c8d2s", line: "f f f f f f r8 f c r8", ok: ["c", "r26"], bad: ["f"], note: "deep, in position" },
  { id: "20 nut flush draw vs 2/3 pot flop", hole: "AsTs", board: "Ks8s3d", line: "f f f f f f r8 f c r11", ok: ["c"], bad: ["f"], note: "" },
  { id: "21 set facing flop bet wet", hole: "5c5d", board: "5h9hTc", line: "f f f f f f r8 f c r12", ok: ["r40"], bad: ["f"], note: "raise" },
  { id: "22 AA vs bet+raise 4way on T98", hole: "AhAc", board: "Ts9s8d", line: "f f f c c f r14 f c c c k r40 r120", ok: ["f"], bad: ["r186"], note: "overpair crushed" },
  { id: "23 two pair river, 4-flush, raise", hole: "KdQs", board: "KhQh7h3c2h", line: "f f f f f f r8 f c k r12 c k r28 c k", ok: ["k"], bad: ["r90"], note: "4 hearts on board" },
  { id: "24 AK river raised by passive", hole: "AsKd", board: "Kc8h4d6s2c", line: "f f f f f f r8 f c k r10 c k r24 c k r45 r152", ok: ["f"], bad: [], note: "lesson: one pair beaten; $107 to win 282", levels: [1, 3] },
  { id: "25 AA river raised by passive", hole: "AsAd", board: "Jc8h4d6s2c", line: "f f f f f f r8 f c k r10 c k r24 c k r45 r152", ok: ["f"], bad: [], note: "same, overpair", levels: [1, 3] },
  { id: "26 mid pair vs small river bet", hole: "Tc9c", board: "KsTd5h7c2d", line: "f f f f f f r8 f c k r8 c k k r8", ok: ["c"], bad: ["f"], note: "8 into 33: need 16%" },
  { id: "27 mid pair vs pot river bet", hole: "8c7c", board: "KsJd8h3c2d", line: "f f f f f f r8 f c k k k k r17", ok: ["f"], bad: [], note: "passive player pots river", levels: [1] },
  { id: "28 nuts facing river bet", hole: "AhKh", board: "QhJhTh2c2d", line: "f f f f f f r8 f c k r10 c k r25 c r40", ok: ["r157"], bad: ["c", "f"], note: "" },
  { id: "29 full house river", hole: "8c8d", board: "9h8h7c9d2s", line: "f f f f f f r8 f c k r14 c k r32 c k", ok: ["r75", "r104"], bad: ["k"], note: "" },
  { id: "30 short: TPTK pot60 50 left", hole: "AhKd", board: "Kc8h4d2s", line: "f f f f f f r8 f c k r14 c k", stacks: [65,200,200,200,200,200,200,200,200], ok: ["r43"], bad: ["k"], note: "jam" },
  { id: "31 TPGK multiway flop", hole: "AdJs", board: "Ac7d3h", line: "f f f c c f r12 f c c c k k k", ok: ["r25", "r34"], bad: ["k"], note: "value/protection 4-way" },
  { id: "32 55 on KQ9 3way facing bet", hole: "5c5d", board: "KhQd9s", line: "f f f f c f r12 f c c k r20", ok: ["f"], bad: ["c"], note: "" },
  { id: "33 BB limped pot, two pair OOP", hole: "9c6d", board: "9h6s2c", line: "c c c f f f f f k", ok: ["r5", "r6", "r8"], bad: [], note: "bet two pair into limpers" },
  { id: "34 BB limped pot air", hole: "7h2d", board: "KhJs9c", line: "c c c f f f f f k", ok: ["k"], bad: ["r8"], note: "" },
  { id: "35 BB limped set flop", hole: "4c4d", board: "KhQh4s", line: "c c c f f f f f k", ok: ["r6", "r8"], bad: [], note: "bet" },
  { id: "36 KQ on K83 facing c-bet (BB)", hole: "KhQd", board: "Kd8s3c", line: "f f f f r8 f f f c k r12", ok: ["c"], bad: ["f"], note: "top pair calls one bet" },
  { id: "37 air facing c-bet", hole: "7h6h", board: "KdQs3c", line: "f f f f r8 f f f c k r12", ok: ["f"], bad: ["c"], note: "" },
  { id: "38 AA 3bet pot T73", hole: "AsAd", board: "Th7c3d", line: "f f f f f r8 r24 f f c k", ok: ["r25", "r35"], bad: ["k"], note: "bet, SPR 3.5" },
  { id: "39 KK on A-high flop", hole: "KsKd", board: "Ah8c3d", line: "f f f f f f r8 f c k", ok: ["k", "r6"], bad: ["r17"], note: "pot control" },
  { id: "40 KK A-high, barrels to river", hole: "KsKd", board: "Ah8c3d6s2c", line: "f f f f f f r8 f c r12 c r28 c r65", ok: ["f"], bad: [], note: "three streets from level 1-3", levels: [1, 3] },
  { id: "41 trips top kicker river", hole: "AsJd", board: "JhJc6d3s8c", line: "f f f f f f r8 f c k r8 c k r22 c k", ok: ["r60"], bad: ["k"], note: "" },
  { id: "42 thin value: TP med kicker", hole: "KcTc", board: "Kh7d4s4c2h", line: "f f f f f f r8 f c k r8 c k k k", ok: ["r16", "r22"], bad: ["r120"], note: "thin value half-pot; overbet bad" },
  { id: "43 second pair river checked to", hole: "8c7c", board: "KsJd8h3c2d", line: "f f f f f f r8 f c k k k k k", ok: ["k"], bad: ["r60"], note: "" },
  { id: "44 OESD 4way pot odds", hole: "JhTh", board: "9c8dKs", line: "f f f c c f r12 f c c c k r25 c", ok: ["c"], bad: ["f"], note: "25 into 99 with 8 outs" },
  { id: "45 low flush draw monotone 1 card", hole: "Ad4s", board: "KsTs7s", line: "f f f f f f r8 f c r17", ok: ["f"], bad: ["c"], note: "4-high one-card flush draw" },
  { id: "46 JJ overpair wet, flop", hole: "JsJd", board: "Th9h6c", line: "f f f f f f r8 f c k", ok: ["r12", "r17"], bad: ["k"], note: "protect/charge" },
  { id: "47 straight on paired river raised", hole: "JhTd", board: "9c8d7s2h2c", line: "f f f f f f r8 f c k r14 c k r32 c k r60 r144", ok: ["c"], bad: ["f"], note: "nut straight, not folding: 84 into 295" },
  { id: "48 bottom pair flop facing 2 bets", hole: "Ah4h", board: "Kd9s4c", line: "f f f f c f r12 f c c r25 r60", ok: ["f"], bad: ["c"], note: "" },
  { id: "49 AK miss vs flop bet", hole: "AhKd", board: "Tc7s2h", line: "f f f f f f r8 f c r15", ok: ["f"], bad: [], note: "facing near-pot donk" },
  { id: "50 K-high flush river vs check", hole: "KhTh", board: "Qh7h2c5h9s", line: "f f f f f f r8 f c k r12 c k r28 c k", ok: ["r60", "r90"], bad: ["k"], note: "" },
  { id: "51 fold to turn raise TPTK level5", hole: "AhKc", board: "Ks8s7d2c", line: "f f f f f f r8 f c k r12 c k r30 r90", ok: ["c", "f"], bad: [], note: "close", levels: [5] },
  { id: "52 delayed: top pair turn after ck", hole: "QcJc", board: "Qh8d3s5c", line: "f f f f f f r8 f c k k k", ok: ["r9", "r12"], bad: [], note: "" },
  { id: "53 TPTK vs flop check-raise dry", hole: "AhKd", board: "Kc8h4d", line: "f f f f f f r8 f c k r9 r28", ok: ["c"], bad: ["f"], note: "one raise, call is standard" },
  { id: "54 TP weak kicker turn pot control", hole: "Kd6d", board: "Ks9h5cJd", line: "f f f f f f r8 f c k r8 c k", ok: ["k", "r11", "r16"], bad: ["r150"], note: "check or small ok" },
  { id: "55 passive river overbet vs TPTK", hole: "AsKd", board: "Kc8h4d6s2c", line: "f f f f f f r8 f c k r10 c k r24 c r120", ok: ["f"], bad: ["r158"], note: "passive player who called twice leads 120 into 85", levels: [1, 3] },
  { id: "56 2nd pair vs 3/4 river bet", hole: "8c7c", board: "KsJd8h3c2d", line: "f f f f f f r8 f c k k r12 c r30", ok: ["f"], bad: ["r90"], note: "passive leads twice", levels: [1, 3] },
  { id: "57 flush draw flop, multiway bet+call", hole: "8h7h", board: "KhTh3c", line: "f f f f c f r12 f c c r20 c", ok: ["c"], bad: ["f"], note: "20 into 77" },
  { id: "58 set vs turn shove", hole: "7s7d", board: "Kh7c2dTs", line: "f f f f f f r8 f c k r12 c r168", ok: ["c"], bad: ["f"], note: "" },
  { id: "59 top two flop facing donk pot", hole: "AhKd", board: "AsKc6d", line: "f f f f f f r8 f c r17", ok: ["r51", "r60"], bad: ["f"], note: "raise" },
  { id: "60 AK high river facing small bet", hole: "AhKd", board: "Qc8h4d6s2c", line: "f f f f f f r8 f c k r8 c k k r11", ok: ["f", "c"], bad: ["r60"], note: "" },
  { id: "61 AA dry flop, 2/3 pot", hole: "AsAc", board: "Td5c2h", line: "f f f f f f r8 f c k", ok: ["r9", "r11"], bad: ["k"], note: "" },
  { id: "62 TPTK lesson spot K72 $8/24", hole: "AdKc", board: "Ks7h2d", line: "f f f f f f r8 f c k", ok: ["r6"], bad: [], note: "lesson: one-third pot is right" },
  { id: "63 station raise flop w/ overpair", hole: "JsJd", board: "8h5c2dKs", line: "f f f f f f r8 f c k r11 c k r25 r75", ok: ["f", "c"], bad: ["r167"], note: "passive turn raise? hero bet turn", levels: [1] },
];

export const PREFLOP: Spot[] = [
  { id: "AA UTG open", hole: "AhAd", line: "", ok: ["r6", "r8", "r10", "r12"], bad: ["f", "c"], note: "open raise, live sizes" },
  { id: "AA UTG open to 15", hole: "AhAd", line: "", ok: ["r15"], bad: [], note: "live oversize; many tables call $15" },
  { id: "T9s UTG", hole: "Th9h", line: "", ok: ["f", "r8"], bad: ["c"], note: "either" },
  { id: "AJo HJ vs UTG 8", hole: "AcJd", line: "r8 f f f", ok: ["f"], bad: ["c"], note: "dominated" },
  { id: "KQo CO vs UTG 8", hole: "KcQd", line: "r8 f f f f", ok: ["f"], bad: ["r24"], note: "" },
  { id: "77 HJ vs UTG 8", hole: "7c7d", line: "r8 f f f", ok: ["c"], bad: ["r24"], note: "set mine 25x" },
  { id: "33 BTN vs UTG 8 + 2 callers", hole: "3c3d", line: "r8 f c f c f", ok: ["c"], bad: [], note: "textbook set-mine: 25x stacks, multiway, position" },
  { id: "87s BTN vs UTG 8 + 3 callers", hole: "8s7s", line: "r8 c c f c f", ok: ["c"], bad: [], note: "textbook multiway call on the button (8 into 35)" },
  { id: "44 BTN vs CO 30, CO has 90 behind", hole: "4c4d", line: "f f f f f r30", stacks: [200,200,200,200,200,200,200,200,120], ok: ["f"], bad: ["c"], note: "the guide's own question says No" },
  { id: "T9s BTN vs HJ 30", hole: "Th9h", line: "f f f f r30 f", ok: ["f"], bad: ["c"], note: "15bb open: fold speculative hands" },
  { id: "T9o BB vs BTN 20", hole: "Tc9d", line: "f f f f f f r20 f", ok: ["f"], bad: ["c"], note: "18 into 23 needs 44%" },
  { id: "K2s BB vs CO 15", hole: "Kh2h", line: "f f f f f r15 f f", ok: ["f"], bad: ["c"], note: "13 into 18 OOP" },
  { id: "A5o BB vs BTN 15", hole: "Ac5d", line: "f f f f f f r15 f", ok: ["f"], bad: ["c"], note: "" },
  { id: "65s BB vs UTG 25", hole: "6h5h", line: "r25 f f f f f f f", ok: ["f"], bad: ["c"], note: "12bb UTG open" },
  { id: "AQo BTN vs CO shove 60", hole: "AcQd", line: "f f f f f r60", stacks: [200,200,200,200,200,200,200,200,60], ok: ["c", "r120"], bad: [], note: "30bb open-shove" },
  { id: "KJs CO vs LJ open 40", hole: "KhJh", line: "f f f r40 f", ok: ["f"], bad: ["c"], note: "20bb raise" },
  { id: "94o BB min-raise 4 callers", hole: "9c4d", line: "r4 c c c c f f f", ok: ["c", "f"], bad: [], note: "2 into 23" },
  { id: "J8s BB min-raise 4 callers", hole: "Jh8h", line: "r4 c c c c f f f", ok: ["c"], bad: ["f"], note: "$2 to win 23 with suited hand" },
  { id: "97s BB vs UTG 6 + 4 callers", hole: "9h7h", line: "r6 c c c c f f f", ok: ["c"], bad: [], note: "4 into 33" },
  { id: "AA BB 3 limpers", hole: "AhAd", line: "c c c f f f f f", ok: ["r14", "r18", "r20"], bad: ["k"], note: "BB option" },
  { id: "72o BB limped", hole: "7h2d", line: "c c c f f f f f", ok: ["k"], bad: ["f", "r14"], note: "free check" },
  { id: "AQ BTN 2 limps", hole: "AdQs", line: "f f f c c f", ok: ["r12", "r15", "r18"], bad: ["f"], note: "isolate; live size 12-18" },
  { id: "55 BTN 3 limps", hole: "5d5s", line: "c c f c f f", ok: ["c"], bad: ["f"], note: "over-limp" },
  { id: "Q6s SB 4 limps", hole: "Qh6h", line: "c c c c f f f", ok: ["c", "f"], bad: [], note: "$1 into 11" },
  { id: "J9o SB 4 limps", hole: "Jh9c", line: "c c c c f f f", ok: ["c", "f"], bad: [], note: "$1 into 11" },
  { id: "AA UTG faces 3bet 24", hole: "AhAd", line: "r8 f f r24 f f f f f", ok: ["r60", "r55"], bad: ["f"], note: "" },
  { id: "KQs UTG faces 3bet 30", hole: "KhQh", line: "r8 f f f f f r30 f f", ok: ["f"], bad: ["c"], note: "live 3-bet range is QQ+/AK" },
  { id: "AQs UTG faces 3bet 30", hole: "AhQh", line: "r8 f f f f f r30 f f", ok: ["f"], bad: ["c"], note: "live 3-bet range is QQ+/AK" },
  { id: "AQo UTG faces 3bet 30", hole: "AhQd", line: "r8 f f f f f r30 f f", ok: ["f"], bad: ["c"], note: "" },
  { id: "T9s CO faces 3bet 40 from BTN", hole: "Th9h", line: "f f f f f r8 r40 f f", ok: ["f"], bad: ["c"], note: "32 more into 51" },
  { id: "77 CO faces 3bet 40 from BB", hole: "7h7c", line: "f f f f f r8 f f r40", ok: ["f"], bad: ["c"], note: "32 more with 160 behind = 5x" },
  { id: "JJ CO faces 3bet 28", hole: "JhJc", line: "f f f f f r8 f f r28", ok: ["c"], bad: ["f"], note: "" },
  { id: "KK faces 4bet", hole: "KhKc", line: "r8 f f f f f r24 f f r70", ok: ["r200"], bad: ["f"], note: "" },
  { id: "QQ faces 4bet shove 200", hole: "QhQc", line: "r8 f f f f f r24 f f r200", ok: ["f", "c"], bad: [], note: "nit range" },
  { id: "JJ cold vs raise+3bet", hole: "JhJc", line: "r8 f f r26 f f", ok: ["f"], bad: ["r70"], note: "" },
  { id: "AKo BTN vs UTG 10 + caller", hole: "AhKc", line: "r10 f c f f f", ok: ["r40", "r45", "r50"], bad: ["f"], note: "3bet sizing + caller" },
  { id: "A9o BTN opened 8, SB shoves 16", hole: "Ah9c", line: "f f f f f f r8 r16 f", stacks: [200,16,200,200,200,200,200,200,200], ok: ["c"], bad: ["f"], note: "8 into 26 = 24%, all-in short stack" },
  { id: "QJs BTN opened 8, BB shoves 20", hole: "QhJh", line: "f f f f f f r8 f r20", stacks: [200,200,20,200,200,200,200,200,200], ok: ["c"], bad: ["f"], note: "12 into 29 = 29%" },
  { id: "K9o BTN open", hole: "Ks9d", line: "f f f f f f", ok: ["r6", "r10"], bad: ["c"], note: "" },
  { id: "76s UTG", hole: "7s6s", line: "", ok: ["f"], bad: ["c"], note: "" },
  { id: "A5o CO", hole: "As5d", line: "f f f f f", ok: ["f"], bad: ["c"], note: "" },
];
