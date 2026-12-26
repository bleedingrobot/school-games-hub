/**
 * Reading and writing on the progress marker report (docs/plans/literacy-markers/PLAN.md): the same rules and levels as maths
 * (markerEvidence.ts), from the literacy ladder's own records. A literacy step is practice towards a marker and never proof that it is
 * met, so the report uses its own words. The links are in reading-markers.json and writing-markers.json: a new literacy skill needs a
 * row there. Talking and listening has no progress markers in the curriculum, so it isn't here.
 */
import { literacySkillOf } from '../literacy/show';
import { LITERACY_SKILLS, SECURE } from '../literacy/skills';
import { countsAsEvidence, type MarkerLink, type ProgressMarker } from './ladderMarkers';
import { levelOf, reportOf, type EvidenceLevel, type FactRow, type MarkerEvidence, type MarkerReport, type ReportPupil, type StepEvidence } from './markerEvidence';
import reading from './reading-markers.json';
import writing from './writing-markers.json';

export type LiteracySubject = 'reading' | 'writing';
interface MarkerMap {
  markers: ProgressMarker[];
  steps: { id: string; markers: MarkerLink[]; note?: string }[];
}
export const LITERACY_MARKERS: Record<LiteracySubject, MarkerMap> = { reading: reading as MarkerMap, writing: writing as MarkerMap };

export const PRACTICE_WORDS: Record<EvidenceLevel, string> = { strong: 'Secure', some: 'Going well', started: 'Started', none: 'Not tried yet' };

const SKILLS = new Map(LITERACY_SKILLS.map((s) => [s.id, s]));

function skillEvidence(id: string, link: MarkerLink, rows: readonly FactRow[]): StepEvidence {
  const skill = SKILLS.get(id)!;
  const answers = rows.reduce((n, f) => n + f[1], 0);
  const right = rows.reduce((n, f) => n + Math.min(f[2], f[1]), 0);
  const secure = rows.filter((f) => f[3] >= SECURE).length;
  const days = rows.flatMap((f) => (f[4] ? [f[4]] : [])).sort();
  return { step: skill, link, level: levelOf(secure, skill.types, answers, right), seen: rows.length, secure, facts: skill.types, answers, right, last: days[days.length - 1] ?? null };
}

export function literacyMarkerReport(pupil: ReportPupil, subject: LiteracySubject): MarkerReport {
  const { markers, steps } = LITERACY_MARKERS[subject];
  const bySkill = new Map<string, FactRow[]>(steps.map((s) => [s.id, []]));
  for (const row of pupil.literacy ?? []) if (row[1] > 0) bySkill.get(literacySkillOf(row[0]) ?? '')?.push(row);
  const counted = new Set(steps.filter((s) => s.markers.some(countsAsEvidence)).map((s) => s.id));
  return reportOf(
    pupil,
    markers,
    (marker) => steps.flatMap((s) => s.markers.filter((l) => l.id === marker.id).map((link) => skillEvidence(s.id, link, bySkill.get(s.id)!))),
    [...bySkill.values()].flat(),
    (key) => counted.has(literacySkillOf(key) ?? ''),
  );
}

export function practiceText(e: StepEvidence): string {
  if (e.answers === 0) return 'No answers yet';
  return `${e.secure} of ${e.facts} question types secure · ${e.answers} ${e.answers === 1 ? 'answer' : 'answers'}, ${Math.round((100 * e.right) / e.answers)}% right`;
}

/** A marker in a line. One no skill counts towards says where a teacher would see it instead, so it never reads as the pupil's gap. */
export function practiceSummary(m: MarkerEvidence, subject: LiteracySubject): string {
  if (m.noStep) return subject === 'reading' || m.marker.text.startsWith('orally') ? 'Listen to them' : 'Look at their writing';
  const parts = (['strong', 'some', 'started'] as const).flatMap((level) => {
    const n = m.steps.filter((e) => e.level === level).length;
    return n ? [`${PRACTICE_WORDS[level].toLowerCase()} on ${n}`] : [];
  });
  return parts.length ? `Practice towards: ${parts.join(', ')} of ${m.steps.length} ${m.steps.length === 1 ? 'skill' : 'skills'}` : 'Not tried yet';
}

/** Each year's spelling marker, where the weekly spelling tests show: beside the level and never in it. */
const SPELLING = ['W.6M.3', 'W.Y1.2', 'W.Y2.2', 'W.Y3.2', 'W.Y4.2', 'W.Y5.2', 'W.Y6.2', 'W.Y7.2', 'W.Y8.1'];
/** The marker the tests show under: the pupil's own year's (a new entrant or Year 1 has two, so the later one). */
export const spellingMarkerOf = (report: MarkerReport): string | null => report.own.filter((m) => SPELLING.includes(m.marker.id)).at(-1)?.marker.id ?? null;
