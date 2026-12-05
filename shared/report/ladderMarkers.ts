/**
 * The ladder-to-progress-marker map (ladder-markers.json), typed. One row per step of the maths ladder: its year level,
 * the NZC maths progress markers it lines up with, and how strong each link is. The progress marker report reads it.
 *
 * The JSON is the thing to edit (one step per line). A step with no real fit has no markers and a note saying why: never
 * force a link. Marker wording is copied from maths-alignment-tool (lib/curriculum-data), which stays the source of truth.
 */
import data from './ladder-markers.json';

export type MarkerYear = '6M' | 'Y1' | 'Y2' | 'Y3' | 'Y4' | 'Y5' | 'Y6' | 'Y7' | 'Y8';
/** strong and partial count as evidence; weak is shown as "related" only (James, 29 Nov 2026). */
export type LinkStrength = 'strong' | 'partial' | 'weak';

export interface ProgressMarker {
  id: string;
  year: MarkerYear;
  strand: string;
  text: string;
  /** Set when an official update retired the marker. Kept so older work (an assessment) can still name it; no step links to it and the report leaves it out. */
  retired?: string;
}

export interface MarkerLink {
  id: string;
  strength: LinkStrength;
  /** Why the step is (or is only partly) evidence for the marker. Shown on the report. */
  why: string;
  /** When set, only the step's fact keys that start with one of these count towards this marker. */
  onlyKeys?: string[];
}

export interface StepMarkers {
  /** The ladder skill id (shared/maths/ladder.ts). */
  id: string;
  label: string;
  /** Place on the ladder, 1 for the first step: worked out from the row's place in the JSON, never typed in. */
  rung: number;
  /** The year the curriculum data first teaches the step's content. */
  year: MarkerYear;
  /** False for a step that sits beside the ladder (asked only by a junior game or a teacher's focus). */
  onLadder: boolean;
  /** Teaching-sequence practice items the step's questions match. */
  curriculum: string[];
  markers: MarkerLink[];
  /** Why there is no marker, or no marker in the step's own year. */
  note?: string;
  /** Where the year or curriculum item here differs from the ladder's own tag. */
  yearNote?: string;
}

export const MARKER_YEARS = data.years as MarkerYear[];
export const PROGRESS_MARKERS = data.markers as ProgressMarker[];
// A new ladder skill is one new line in the JSON, in ladder order (the test checks the order): rungs follow from it.
export const STEP_MARKERS: StepMarkers[] = (data.steps as Omit<StepMarkers, 'rung'>[]).map((s, i) => ({ ...s, rung: i + 1 }));

/** Does this link count as evidence, or is it only "related"? */
export const countsAsEvidence = (link: MarkerLink) => link.strength !== 'weak';

/** The step's fact keys that count towards a marker link. */
export function keysForLink(keys: readonly string[], link: MarkerLink): string[] {
  if (!link.onlyKeys) return [...keys];
  return keys.filter((k) => link.onlyKeys!.some((p) => k.startsWith(p)));
}

/** Every step linked to a marker, with its link, in ladder order. */
export function stepsForMarker(markerId: string): { step: StepMarkers; link: MarkerLink }[] {
  return STEP_MARKERS.flatMap((step) => step.markers.filter((m) => m.id === markerId).map((link) => ({ step, link })));
}
