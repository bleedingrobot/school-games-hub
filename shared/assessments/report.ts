/**
 * Maths Assessments stage 4 (docs/ASSESSMENTS-PLAN.md): the reports' rules. Fixed rules, no AI.
 *
 * A part's mark is the teacher's when they set one, otherwise the app's (shared/assessments/marking.ts, worked out from
 * the answers the same way every time). A marker's level comes from the marks on its parts used in the sitting (James,
 * 1 Dec 2026): Strong when at least 80% of them are Correct; Some when half or more are Correct or Partly; otherwise Not
 * yet. While any of its parts wait for the teacher it shows "waiting for teacher marking"; a marker whose parts were all
 * left out is "not assessed this time". Always worded as evidence towards a marker, never "achieved".
 */
import { allParts, modeIn, type PartRef, type Selection } from './index';
import { finalMark, markPupil, type AutoMark, type Flag, type Mark, type PartResult } from './marking';
import type { PartAnswer } from './sitting';
import type { Assessment } from './types';

export type MarkerLevel = 'strong' | 'some' | 'not-yet' | 'waiting' | 'not-assessed';
export const LEVEL_LABEL: Record<MarkerLevel, string> = {
  strong: 'Strong evidence towards',
  some: 'Some evidence towards',
  'not-yet': 'Not yet',
  waiting: 'Waiting for teacher marking',
  'not-assessed': 'Not assessed this time',
};
export const LEVEL_SHORT: Record<MarkerLevel, string> = { strong: 'Strong', some: 'Some', 'not-yet': 'Not yet', waiting: 'Waiting', 'not-assessed': '–' };
/** The cut-offs (James, 1 Dec 2026). */
export const CUT_OFFS = { strong: 0.8, some: 0.5 } as const;

/** A marker's level from the final marks of its parts in the sitting. */
export function markerLevel(marks: readonly AutoMark[]): MarkerLevel {
  if (!marks.length) return 'not-assessed';
  if (marks.includes('waiting')) return 'waiting';
  const correct = marks.filter((m) => m === 'correct').length;
  const some = marks.filter((m) => m === 'correct' || m === 'partly').length;
  if (correct >= CUT_OFFS.strong * marks.length) return 'strong';
  if (some >= CUT_OFFS.some * marks.length) return 'some';
  return 'not-yet';
}

/** One sitting's data as the reports need it (assessment_report / teacher_assessment_results). */
export interface SittingData {
  id: number;
  assessment: 'y5' | 'y6';
  openedAt: string;
  chosen: readonly string[];
  modes: Readonly<Record<string, string>>;
  pupils: { id: string; name: string; realName: string; classes?: string[]; handedInAt: string | null }[];
  answers: Readonly<Record<string, Readonly<Record<string, PartAnswer>>>>;
  /** The teacher's marks: pupil → part → mark. */
  teacher: Readonly<Record<string, Readonly<Record<string, Mark | null | undefined>>>>;
}

export interface PupilPart {
  ref: PartRef;
  result: PartResult;
  final: AutoMark;
  /** The teacher changed the app's mark, or marked a part the app couldn't. */
  byTeacher: boolean;
}

export interface PupilMarker {
  id: string;
  level: MarkerLevel;
  parts: PupilPart[];
}

export interface PupilReport {
  pupil: SittingData['pupils'][number];
  markers: PupilMarker[];
  flags: (Flag & { part: PartRef })[];
}

export interface Built {
  assessment: Assessment;
  selection: Selection;
  parts: PartRef[];
  pupils: PupilReport[];
}

/** Every pupil's marks, marker levels and misconceptions for one sitting. */
export function buildReport(a: Assessment, data: SittingData): Built {
  const selection: Selection = { chosen: new Set(data.chosen), modes: data.modes as Selection['modes'] };
  const parts = allParts(a).filter(({ part }) => selection.chosen.has(part.id));
  const pupils = data.pupils.map((pupil): PupilReport => {
    const results = markPupil(parts, selection, data.answers[pupil.id] ?? {});
    const teacher = data.teacher[pupil.id] ?? {};
    const marked = parts.map((ref): PupilPart => {
      const result = results[ref.part.id];
      const t = teacher[ref.part.id] ?? undefined;
      return { ref, result, final: finalMark(result.auto, t), byTeacher: !!t && t !== result.auto };
    });
    const markers = a.markers.map((m): PupilMarker => {
      const mine = marked.filter((p) => p.ref.question.marker === m.id);
      return { id: m.id, level: markerLevel(mine.map((p) => p.final)), parts: mine };
    });
    // Misconceptions count only where the final mark isn't Correct (a teacher who marked it right has overruled them).
    const flags = marked.filter((p) => p.final !== 'correct').flatMap((p) => p.result.flags.map((f) => ({ ...f, part: p.ref })));
    return { pupil, markers, flags };
  });
  return { assessment: a, selection, parts, pupils };
}

export interface PartStats {
  ref: PartRef;
  mode: string;
  correct: number;
  partly: number;
  notYet: number;
  notAnswered: number;
  waiting: number;
  /** Correct counts 1, Partly ½, out of the pupils marked (not waiting). Null when nobody is marked yet. */
  score: number | null;
}

/** How the class did on each part, weakest first (parts still waiting for marking last). */
export function partStats(built: Built): PartStats[] {
  return built.parts
    .map((ref): PartStats => {
      const marks = built.pupils.map((p) => p.markers.flatMap((m) => m.parts).find((x) => x.ref.part.id === ref.part.id)!.final);
      const n = (m: AutoMark) => marks.filter((x) => x === m).length;
      const marked = marks.length - n('waiting');
      return {
        ref,
        mode: modeIn(built.selection, ref.part),
        correct: n('correct'),
        partly: n('partly'),
        notYet: n('not-yet'),
        notAnswered: n('not-answered'),
        waiting: n('waiting'),
        score: marked > 0 ? (n('correct') + n('partly') / 2) / marked : null,
      };
    })
    .sort((x, y) => (x.score ?? 2) - (y.score ?? 2) || x.ref.question.n - y.ref.question.n);
}

export interface MisconceptionGroup {
  why: string;
  marker: string;
  /** The parts it showed up on, as booklet labels. */
  parts: PartRef[];
  pupils: { id: string; name: string }[];
}

/** The class's misconceptions grouped ("6 children added the denominators: …"), most children first. */
export function misconceptionGroups(built: Built): MisconceptionGroup[] {
  const groups = new Map<string, MisconceptionGroup>();
  for (const p of built.pupils) {
    for (const f of p.flags) {
      const key = `${f.part.question.marker}|${f.why.trim().toLowerCase()}`;
      const g = groups.get(key) ?? { why: f.why.trim(), marker: f.part.question.marker, parts: [], pupils: [] };
      if (!g.parts.some((r) => r.part.id === f.part.part.id)) g.parts.push(f.part);
      if (!g.pupils.some((x) => x.id === p.pupil.id)) g.pupils.push({ id: p.pupil.id, name: p.pupil.realName || p.pupil.name });
      groups.set(key, g);
    }
  }
  return [...groups.values()].sort((a, b) => b.pupils.length - a.pupils.length || a.marker.localeCompare(b.marker));
}

/** For the Progress markers pupil report: the newest assessment evidence for each marker (marker id → result). */
export function assessmentEvidence(
  sittings: readonly SittingData[],
  getAssessment: (id: string) => Assessment | undefined,
  pupilId: string,
): Record<string, { level: MarkerLevel; when: string; title: string; parts: PupilPart[] }> {
  const out: Record<string, { level: MarkerLevel; when: string; title: string; parts: PupilPart[] }> = {};
  const newestFirst = [...sittings].sort((a, b) => b.openedAt.localeCompare(a.openedAt));
  for (const s of newestFirst) {
    const a = getAssessment(s.assessment);
    if (!a) continue;
    const me = buildReport(a, { ...s, pupils: s.pupils.filter((p) => p.id === pupilId) }).pupils[0];
    if (!me) continue;
    for (const m of me.markers) if (m.level !== 'not-assessed' && !out[m.id]) out[m.id] = { level: m.level, when: s.openedAt, title: a.title, parts: m.parts };
  }
  return out;
}
