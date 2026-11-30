import { expect, it } from 'vitest';
import { getAssessment } from './index';
import { assessmentEvidence, buildReport, markerLevel, misconceptionGroups, partStats, type SittingData } from './report';

const y5 = getAssessment('y5')!;

it('marker levels, the class part list (weakest first) and grouped misconceptions follow the fixed rules', () => {
  // James's cut-offs: Strong 80%+ Correct; Some half or more Correct or Partly; waiting and not assessed are never wrong.
  expect(markerLevel(['correct', 'correct', 'correct', 'correct', 'partly'])).toBe('strong');
  expect(markerLevel(['correct', 'partly', 'not-yet', 'not-answered'])).toBe('some');
  expect(markerLevel(['partly', 'not-yet', 'not-yet'])).toBe('not-yet');
  expect(markerLevel(['correct', 'waiting'])).toBe('waiting');
  expect(markerLevel([])).toBe('not-assessed');

  // Made-up pupils: both add the denominators on 4(a); the teacher marks Tama's paper part and overrides one of Aroha's.
  const data: SittingData = {
    id: 1, assessment: 'y5', openedAt: '2026-12-01T00:00:00Z', chosen: ['Y5.Q3a', 'Y5.Q4a', 'Y5.Q13a'], modes: {},
    pupils: [
      { id: 'a', name: 'Speedy Otter 27', realName: 'aroha.t', handedInAt: null },
      { id: 't', name: 'Brave Kea 4', realName: 'tama.w', handedInAt: null },
    ],
    answers: {
      a: { 'Y5.Q3a': { boxes: { n: '8423' } }, 'Y5.Q4a': { boxes: { n: '7/16' } } },
      t: { 'Y5.Q3a': { boxes: { n: '7313' } }, 'Y5.Q4a': { boxes: { n: '7/16' } }, 'Y5.Q13a': { paper: true } },
    },
    teacher: { t: { 'Y5.Q13a': 'correct' }, a: { 'Y5.Q3a': 'partly' } },
  };
  const built = buildReport(y5, data);
  const aroha = built.pupils[0];
  // MA.Y5.3 is Q3 and Q4: Aroha has Partly (the teacher's) and Not yet → Some.
  expect(aroha.markers.find((m) => m.id === 'MA.Y5.3')).toMatchObject({ level: 'some' });
  expect(aroha.markers.find((m) => m.id === 'MA.Y5.3')!.parts[0]).toMatchObject({ final: 'partly', byTeacher: true });
  // Her ruler part waits for the teacher; Tama's is marked.
  expect(aroha.markers.find((m) => m.id === 'MA.Y5.15')?.level).toBe('waiting');
  expect(built.pupils[1].markers.find((m) => m.id === 'MA.Y5.15')?.level).toBe('strong');
  // Markers with no parts chosen are not assessed this time.
  expect(aroha.markers.find((m) => m.id === 'MA.Y5.2')?.level).toBe('not-assessed');

  // Weakest part first; a part still waiting for marking comes after the marked ones.
  expect(partStats(built).map((s) => s.ref.part.id)).toEqual(['Y5.Q4a', 'Y5.Q3a', 'Y5.Q13a']);
  const groups = misconceptionGroups(built);
  expect(groups[0]).toMatchObject({ marker: 'MA.Y5.3', pupils: [{ name: 'aroha.t' }, { name: 'tama.w' }] });
  expect(groups[0].why).toMatch(/denominators/);

  // The pupil's column in the progress marker report: the newest sitting that assessed each marker.
  const older: SittingData = { ...data, id: 0, openedAt: '2026-11-01T00:00:00Z', chosen: ['Y5.Q1a'], answers: { a: { 'Y5.Q1a': { boxes: { n: '406250' } } } }, teacher: {} };
  const column = assessmentEvidence([data, older], getAssessment, 'a');
  expect(column['MA.Y5.3'].level).toBe('some');
  expect(column['MA.Y5.2'].level).toBe('strong');
  expect(column['MA.Y5.4']).toBeUndefined();
});
