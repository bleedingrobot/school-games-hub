import { expect, it } from 'vitest';
import { allParts, getAssessment, type Selection } from './index';
import { blankParts, effectiveSelection, paperParts, pickSummary, shuffledOptions, sittingParts } from './sitting';

const y5 = getAssessment('y5')!;
const every = new Set(allParts(y5).map((r) => r.part.id));

it('the switches, the summary, the check screen and the hand-in list follow the pick', () => {
  // Q5a switched to paper; everything else as the content says.
  const pick: Selection = { chosen: every, modes: { 'Y5.Q5a': 'paper' } };
  const all = pickSummary(y5, pick);
  expect(all.parts).toBe(every.size);
  expect(all.auto + all.choice + all.teacher + all.paper).toBe(every.size);
  expect(all.paper).toBe(4);
  expect(all.noEvidence).toEqual([]);

  // "Leave out questions I'd have to mark" drops teacher and paper parts; the paper switch only paper ones.
  const noMarking = effectiveSelection(y5, pick, { marking: true, paper: false });
  expect(pickSummary(y5, noMarking)).toMatchObject({ teacher: 0, paper: 0, auto: all.auto, choice: all.choice });
  const noPaper = effectiveSelection(y5, pick, { marking: false, paper: true });
  expect(pickSummary(y5, noPaper)).toMatchObject({ teacher: all.teacher, paper: 0 });
  expect(noPaper.modes).toEqual({});

  // A marker with none of its parts chosen has no evidence.
  const notFractions = new Set([...every].filter((id) => !/^Y5\.Q[56][a-z]$/.test(id)));
  expect(pickSummary(y5, { chosen: notFractions }).noEvidence).toEqual(['MA.Y5.4']);

  // Check screen and hand-in list, for a pupil who did two parts.
  const small: Selection = { chosen: new Set(['Y5.Q1a', 'Y5.Q4c', 'Y5.Q5a', 'Y5.Q13a']), modes: { 'Y5.Q5a': 'paper' } };
  const parts = sittingParts(y5, small);
  expect(parts.map((r) => r.part.id)).toEqual(['Y5.Q1a', 'Y5.Q4c', 'Y5.Q5a', 'Y5.Q13a']);
  const answers = { 'Y5.Q1a': { boxes: { n: '406 250' } }, 'Y5.Q4c': { boxes: { total: '16.25', change: ' ' } }, 'Y5.Q5a': { paper: true as const } };
  expect(blankParts(parts, small, answers).map((r) => r.part.id)).toEqual(['Y5.Q4c', 'Y5.Q13a']);
  expect(paperParts(parts, small).map((r) => r.part.id)).toEqual(['Y5.Q5a', 'Y5.Q13a']);

  // Options shuffle per pupil, the same way every time they come back.
  const options = allParts(y5).find((r) => r.part.id === 'Y5.Q27a')!.part.boxes[0].options!;
  expect(shuffledOptions(options, 'ana:1:Y5.Q27a:pick')).toEqual(shuffledOptions(options, 'ana:1:Y5.Q27a:pick'));
  expect(shuffledOptions(options, 'ana:1:Y5.Q27a:pick').map((o) => o.text).sort()).toEqual(options.map((o) => o.text).sort());
});
