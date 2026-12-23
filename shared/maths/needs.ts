/**
 * What a ladder fact needs, on top of two right answers, before it counts as secure (James, 24 Dec 2026):
 *  - a skill never ticks off on fewer than `SKILL_RIGHTS` (8) right answers. A skill with few question types shares them out:
 *    8 for its only type, 4 each for two, 3 each for three or four. Five types or more get there by themselves.
 *  - a pick-one question type needs `PICK_ONE_RUN` (3) right answers in a row, so guessing doesn't tick it.
 * Skills beside the ladder are left as they were: they never tick anything off.
 *
 * leitner.ts `afterAnswer` uses these on the page and in the games; the database keeps the real records with the same numbers
 * from its `fact_needs` table. scripts/ladder-needs.test.ts checks this list against the questions and the table's rows against this file, and
 * prints the lines to add when a new skill needs some.
 */
import { PICK_ONE_RUN, SKILL_RIGHTS } from './config';
import type { FactNeed } from './leitner';

/** Question types on the ladder that always come with choices to tap, by skill. */
export const PICK_ONE_KEYS: ReadonlySet<string> = new Set([
  'rep1:next', 'rep1:gap', // pattern-repeat
  'day1:after', 'day1:before', 'day1:tomorrow', // days-week
  'ord1:next', 'ord1:row', // ordinals
  'shp1:name', 'shp1:solid', // shapes-2d-3d
  'whereis:up', 'whereis:between', // where-is
  'cmplen:pencil', 'cmplen:tower', // compare-length
  'oc1:read', 'oc1:digital', 'oc1:later', // oclock
  'pgraph:most', // picture-graph
  'reo1:say', // te-reo-20
  'cmp2:biggest', 'cmp2:smallest', 'cmp2:truefalse', // compare-120
  'say2:tap', 'say2:hundred', // say-numbers
  'odd2:which', 'odd2:tap-even', // odd-even-120
  'rep2:next', 'rep2:ahead', 'rep2:unit', // repeat-pattern
  'coin2:most', // coins-notes
  'clk2:read', // clock-quarters
  'mon2:after', 'mon2:before', 'mon2:nth', 'mon2:season', // months-seasons
  'tim2:longer', // time-units-y2
  'fname2:shape', 'fname2:word', 'fname2:left', // name-fractions
  'fcmp2:unit', 'fcmp2:same', 'fcmp2:half', // fraction-compare-small
  'shape2:flat', 'shape2:solid', // shape-names-y2
  'turnsz:right', 'turnsz:left', // turn-size
  'grps:times', 'grps:add', // groups-sentence
  'cmp3:biggest', 'cmp3:smallest', 'cmp3:true', // compare-1000
  'oe3:even', 'oe3:odd', // odd-even-1000
  'ord3:list', 'ord3:between', // order-numbers
  'ordb:after', 'ordb:line', // ordinals-big
  'miss3:true', // missing-y3
  'tidy:which', // tidy-tricks
  'pats:three', // pattern-steps
  'clock5:read', 'clock5:words', // clock-read
  'clk4:read', // clock-minute
  'pt4:words', // time-past-to
  'barread:which', // bar-read
  'est3:add', 'est3:take', // estimate-y3
  'coinm:make', 'coinm:change', // coins-make
  'big4:biggest', 'big4:smallest', // compare-10000
  'open4:true', // open-sentences
  'bal4:undo', // balance-sides
  'fn3:shaded', 'fn3:unshaded', // fraction-names
  'cf3:on', 'cf3:back', // count-fractions
  'hw3:half', // fraction-half-whole
  'fgrp:part', 'fgrp:not', // fraction-group
  'bondf1:small', 'bondf1:big', 'bondf1:take', // fraction-bonds
  'fc4:bottom', 'fc4:top', 'fc4:bottom-small', 'fc4:top-small', // fraction-compare-same
  'mult4:in', 'mult4:not', // multiples
  'turn4:name', // turns-degrees
  'poly4:name', // polygon-sides
  'un3:length', 'un3:mass', 'un3:capacity', // units-y3
  'cal3:week', 'cal3:next', 'cal3:before', // calendar
  'turn3:arrow', 'turn3:face', 'turn3:twice', // turns-lr
  'mapgr:what', 'mapgr:where', // map-grid
  'symm:letter', 'symm:mirror', // symmetry
  'flipst:name', 'flipst:word', // flip-slide-turn
  'lik4:least', 'lik4:most', 'lik4:word', // likely-y4
  'graph:most', // graphs
  'tenth:to-fraction', 'tenth:to-decimal', // tenths
  'tc4:biggest', 'tc4:smallest', // tenths-compare
  'big5:biggest', 'big5:smallest', // compare-big
  'factor:pick', // factor-pairs
  'cz:back', // count-zero
  'pvany:worth', 'pvany:build', // place-any
  'cmpany:biggest', 'cmpany:smallest', 'cmpany:true', // compare-any
  't24:to12', 't24:to24', // time-24
  'colstep:which', // column-step
  'ang5:size', 'ang5:pic', 'ang5:clue', // angle-types
  'comp5:quarter', 'comp5:half', 'comp5:three', // compass-4
  'linepr:name', 'linepr:which', // line-pairs
  'nets:which', // nets
  'deceq:pick', 'deceq:to-fraction', 'deceq:compare', // decimal-equivalents
  'pct:to-fraction', // percent-basic
  'dorder:biggest', 'dorder:smallest', // decimal-order
  'mony6:enough', // money-y6
  'sense:about', 'sense:unit', // measure-sense
  'equiv:same-as', 'equiv:simplify', // equivalent-fractions
  'fa6:same', 'fa6:double', // fraction-add-y6
  'mix5:tap', // mixed-improper
  'tritype:name', // triangle-types
  'fdp:pct-to-frac', 'fdp:match', // fdp-equivalents
  'chw:event', 'chw:number', // chance-words
  'grptab:row', // group-table
  'spin:part', 'spin:rest', // spinner
  'linegr:when', // line-graph
  'bedmas:mul-first', 'bedmas:div-first', 'bedmas:left-to-right', 'bedmas:brackets-first', 'bedmas:brackets-div', 'bedmas:mixed', 'bedmas:mixed-brackets', // bedmas
  'tf6:fact', 'tf6:sides', // true-false-y6
  'int:smallest', 'int:inverse-pick', // int-compare
  'int:down', 'int:neg-minus', 'int:temp-down', // int-add-sub
  'pow:same', // powers-10
  'exp:repeat', // exponents
  'prime:which', 'prime:not', // primes
  'divis:by', // divisibility
  'nf:est-times', // estimate
  'nf:fadd', 'nf:fsub', // fraction-add-easy
  'nf:fdiv-frac', // fraction-divide
  'alg:pat-rule', // patterns-rule
  'alg:tf-whole', 'alg:tf-dec', // true-false-sentences
  'prob:bag', 'prob:dice', // probability
  'int:compare-dec', // int-negatives
  'pf:which', // prime-factors
  'negpow:dec', 'negpow:exp', // neg-powers
  'nf:ftimes', // fraction-times
  'alg:eq2-two', // equations-2
  'fdp8:dec', 'fdp8:pct', 'fdp8:third', // fdp-y8
  'quad8:which', 'quad8:read', // four-quadrants
  'two8:chance', // two-events
]);

/** Right answers each of a skill's question types needs, so the 70% of them that tick it off add up to `SKILL_RIGHTS`. */
export const rightsEach = (types: number, share: number): number => Math.ceil(SKILL_RIGHTS / Math.max(1, Math.ceil(types * share - 1e-9)));

/** The needs of every fact that has any, from the ladder's skills. `share` is the part of a skill that must be secure. */
export function factNeeds(skills: readonly { keys: readonly string[]; built: boolean; inAuto?: false }[], share: number): ReadonlyMap<string, FactNeed> {
  const out = new Map<string, FactNeed>();
  for (const skill of skills) {
    if (!skill.built || skill.inAuto === false) continue;
    const rights = rightsEach(skill.keys.length, share);
    for (const key of skill.keys) {
      const need = { rights: Math.max(rights > 2 ? rights : 0, out.get(key)?.rights ?? 0), run: PICK_ONE_KEYS.has(key) ? PICK_ONE_RUN : 0 };
      if (need.rights || need.run) out.set(key, need);
    }
  }
  return out;
}
