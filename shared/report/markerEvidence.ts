/**
 * The progress marker report's rules: from a pupil's maths records, what evidence there is towards each NZC progress
 * marker. Fixed rules only, never AI (James, 20 and 29 Nov 2026). No database or browser code here.
 *
 * A ladder step gets a level from the pupil's answers on its facts:
 *   strong   the step is secure by the ladder's own rule (70% of its facts in box 2 or higher)
 *   some     at least 10 answers and at least 80% of them right
 *   started  answered, but less than that
 *   none     never answered
 * A marker then lists the steps linked to it in ladder-markers.json. Strong and partial links count as evidence; weak
 * links are shown as "related" only. The report says "evidence towards" a marker and never that a marker is achieved:
 * a marker asks for more (explaining, using materials) than answers in a game can show.
 */
import { LADDER } from '../maths/ladder';
import type { FactStats } from '../maths/leitner';
import { STEP_SECURE_SHARE } from '../maths/selector';
import { foldBondPairs } from '../maths/skillPacks/bondPairs';
import { countsAsEvidence, keysForLink, MARKER_YEARS, PROGRESS_MARKERS, STEP_MARKERS, type MarkerLink, type MarkerYear, type ProgressMarker, type StepMarkers } from './ladderMarkers';

export type EvidenceLevel = 'strong' | 'some' | 'started' | 'none';
export const EVIDENCE = { someAnswers: 10, someRight: 0.8, secureShare: STEP_SECURE_SHARE } as const;
export const LEVEL_WORDS: Record<EvidenceLevel, string> = { strong: 'Strong', some: 'Some', started: 'Started', none: 'Not tried yet' };

/** One fact's record as the database sends it: key, times answered, times right, box, last day (YYYY-MM-DD). */
export type FactRow = [key: string, attempts: number, correct: number, box: number, last: string | null];

export interface ReportPupil {
  id: string;
  name: string;
  realName: string | null;
  /** School year 0 (new entrant) to 8, or null when nobody has set it. */
  year: number | null;
  /** 'pupil' when the pupil picked their own year. */
  yearBy: string | null;
  classes: string[];
  facts: FactRow[];
  /** Their literacy ladder records, kept apart from maths (shared/report/literacyMarkers.ts). */
  literacy?: FactRow[];
  /** Their finished weekly spelling tests, second goes left out; null before the first. */
  spelling?: SpellingTests | null;
}

export interface SpellingTests {
  tests: number;
  words: number;
  right: number;
  last: string | null;
}

export interface StepEvidence {
  step: Pick<StepMarkers, 'id' | 'label'>;
  link: MarkerLink;
  level: EvidenceLevel;
  /** How many of the facts that count have been answered, are secure (box 2 or higher), and there are. */
  seen: number;
  secure: number;
  facts: number;
  answers: number;
  right: number;
  /** The newest day any of them was answered. */
  last: string | null;
}

export interface MarkerEvidence {
  marker: ProgressMarker;
  /** Steps whose link counts as evidence, in ladder order. Empty when the ladder has no step for the marker. */
  steps: StepEvidence[];
  /** Weak links: shown as related, never counted. */
  related: StepEvidence[];
  /** The best level any counted step has reached. */
  best: EvidenceLevel;
  /** True when no ladder step counts towards this marker at all, so the hub can never show evidence for it. */
  noStep: boolean;
}

export interface MarkerReport {
  pupil: ReportPupil;
  /** The marker years that are the pupil's own (a new entrant or Year 1 has two), or none when the year isn't known. */
  ownYears: MarkerYear[];
  own: MarkerEvidence[];
  /** Markers of other years that have some evidence, youngest year first. */
  other: MarkerEvidence[];
  answers: number;
  /** Answers on facts that are on the ladder and linked to at least one marker that counts. */
  countedAnswers: number;
  firstDay: string | null;
  lastDay: string | null;
}

const ORDER: EvidenceLevel[] = ['none', 'started', 'some', 'strong'];
const better = (a: EvidenceLevel, b: EvidenceLevel) => (ORDER.indexOf(a) >= ORDER.indexOf(b) ? a : b);

/** The marker years for a school year: Year 6 → Y6; a new entrant or Year 1 → first 6 months and Year 1. */
export function markerYearsOf(year: number | null): MarkerYear[] {
  if (year === null || year < 0 || year > 8) return [];
  if (year <= 1) return ['6M', 'Y1'];
  return [`Y${year}` as MarkerYear];
}

/** The level those numbers give, on every ladder. */
export function levelOf(secure: number, facts: number, answers: number, right: number): EvidenceLevel {
  if (facts > 0 && secure / facts >= EVIDENCE.secureShare) return 'strong';
  if (answers >= EVIDENCE.someAnswers && right / answers >= EVIDENCE.someRight) return 'some';
  return answers > 0 ? 'started' : 'none';
}

/** A step's level for the facts that count towards one link. */
export function stepEvidence(step: StepMarkers, link: MarkerLink, byKey: ReadonlyMap<string, FactStats>, lastByKey: ReadonlyMap<string, string>): StepEvidence {
  const skill = LADDER.find((s) => s.id === step.id);
  const keys = skill ? keysForLink(skill.keys, link) : [];
  let seen = 0;
  let secure = 0;
  let answers = 0;
  let right = 0;
  let last: string | null = null;
  for (const key of keys) {
    const s = byKey.get(key);
    if (!s || s.attempts <= 0) continue;
    seen++;
    answers += s.attempts;
    right += Math.min(s.correct, s.attempts);
    if (s.box >= 2) secure++;
    const day = lastByKey.get(key);
    if (day && (!last || day > last)) last = day;
  }
  return { step, link, level: levelOf(secure, keys.length, answers, right), seen, secure, facts: keys.length, answers, right, last };
}

/** Sorts one subject's markers into the pupil's own years and the others, from the evidence on each marker. */
export function reportOf(
  pupil: ReportPupil,
  markers: readonly ProgressMarker[],
  evidenceOn: (marker: ProgressMarker) => StepEvidence[],
  rows: readonly FactRow[],
  counts: (key: string) => boolean,
): MarkerReport {
  const everything = markers.map((marker): MarkerEvidence => {
    const all = evidenceOn(marker);
    const steps = all.filter((e) => countsAsEvidence(e.link));
    return { marker, steps, related: all.filter((e) => !countsAsEvidence(e.link)), best: steps.reduce<EvidenceLevel>((b, e) => better(b, e.level), 'none'), noStep: steps.length === 0 };
  });
  const ownYears = markerYearsOf(pupil.year);
  const days = rows.map((f) => f[4]).filter((d): d is string => !!d).sort();
  return {
    pupil,
    ownYears,
    own: everything.filter((m) => ownYears.includes(m.marker.year)),
    other: everything
      .filter((m) => !ownYears.includes(m.marker.year) && m.best !== 'none')
      .sort((a, b) => MARKER_YEARS.indexOf(a.marker.year) - MARKER_YEARS.indexOf(b.marker.year)),
    answers: rows.reduce((n, f) => n + f[1], 0),
    countedAnswers: rows.filter((f) => counts(f[0])).reduce((n, f) => n + f[1], 0),
    firstDay: days[0] ?? null,
    lastDay: days[days.length - 1] ?? null,
  };
}

/** The whole maths report for one pupil. */
export function markerReport(pupil: ReportPupil): MarkerReport {
  const rows = pupil.facts.filter((f) => f[1] > 0);
  const stats: FactStats[] = rows.map(([key, attempts, correct, box, last]) => ({ key, attempts, correct, avgMs: 0, box, lastSeen: last ? Date.parse(last) : 0, quickDays: [] }));
  const byKey = new Map(foldBondPairs(stats).map((s) => [s.key, s]));
  const lastByKey = new Map(rows.filter((f) => f[4]).map((f) => [f[0], f[4] as string]));
  const counted = new Set<string>();
  for (const step of STEP_MARKERS) {
    const skill = LADDER.find((s) => s.id === step.id);
    if (!skill) continue;
    for (const link of step.markers) if (countsAsEvidence(link)) for (const k of keysForLink(skill.keys, link)) counted.add(k);
  }
  return reportOf(
    pupil,
    PROGRESS_MARKERS.filter((m) => !m.retired),
    (marker) => STEP_MARKERS.flatMap((step) => step.markers.filter((l) => l.id === marker.id).map((link) => stepEvidence(step, link, byKey, lastByKey))),
    rows,
    (key) => counted.has(key),
  );
}

/** "12 of 20 facts secure · 46 answers, 93% right": the evidence behind a step's level, in words. */
export function evidenceText(e: StepEvidence): string {
  if (e.answers === 0) return 'No answers yet';
  const pct = Math.round((100 * e.right) / e.answers);
  return `${e.secure} of ${e.facts} ${e.facts === 1 ? 'fact' : 'facts'} secure · ${e.answers} ${e.answers === 1 ? 'answer' : 'answers'}, ${pct}% right`;
}

/** A marker in a line: "Strong evidence on 3 of 11 steps", "Started only", "No evidence yet". */
export function markerSummary(m: MarkerEvidence): string {
  if (m.noStep) return m.related.some((e) => e.level !== 'none') ? 'No step counts as direct evidence. Related steps are below.' : 'No step counts as direct evidence';
  const count = (level: EvidenceLevel) => m.steps.filter((e) => e.level === level).length;
  const of = `of ${m.steps.length} ${m.steps.length === 1 ? 'step' : 'steps'}`;
  if (m.best === 'none') return 'No evidence yet';
  const parts: string[] = [];
  if (count('strong')) parts.push(`strong on ${count('strong')}`);
  if (count('some')) parts.push(`some on ${count('some')}`);
  if (count('started')) parts.push(`started on ${count('started')}`);
  return `Evidence towards: ${parts.join(', ')} ${of}`;
}
