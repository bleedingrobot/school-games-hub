/**
 * The parts every junior game's teacher page shares (docs/plans/teacher-shared/PLAN.md, stage T3): the Games table
 * drawer around the help setting, the loading and "not played" lines on a pupil's page, and the date, hardest and slip
 * lines. Each game's own file (src/teacher/junior/<game>.tsx) keeps only its words and its game-specific lines.
 */
import type { ReactNode } from 'react';
import { useSetting } from '../Settings';

/** "Tuesday 25 November": the date style the pupil panels use. */
export const DAY: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' };

export const when = (iso: string, options: Intl.DateTimeFormatOptions = DAY) => new Date(iso).toLocaleDateString('en-NZ', options);

/** A saved day ("2026-11-25"), read at midday so no time zone moves it to another date. */
export const whenDay = (day: string) => when(`${day}T12:00:00`);

/** The commonest kind of first wrong choice, in plain words, or that none stands out yet. */
export const slipLine = <K extends string>(words: Record<K, string>, slip: K | null | undefined): string =>
  slip ? `Usual slip: ${words[slip]}` : 'No single slip stands out yet';

/** "Finding these hardest: 8 + 5, 7 + 6." or, with none, `none`. */
export function HardestLine({ hardest, words, none = 'No fact is giving trouble right now.' }: { hardest: string[] | null | undefined; words: (key: string) => string; none?: string }) {
  return hardest?.length ? <p>Finding these hardest: {hardest.map(words).join(', ')}.</p> : <p>{none}</p>;
}

/** The Games table drawer: the help setting (`children`, given the class's settings) and a note when the game is off. */
export function JuniorDrawer<S extends { enabled: boolean }>({ name, classId, load, children }: {
  /** The game's full name: "Weka’s Stepping Stones". */
  name: string;
  classId: string;
  load: (classId: string) => Promise<S>;
  children: (settings: { value: S | null; failed: boolean }) => ReactNode;
}) {
  const settings = useSetting(() => load(classId), [classId]);
  return (
    <div className="panel teacher__switch">
      {children(settings)}
      {settings.value?.enabled === false && <p className="panel__empty">{name} is off for this class, so this only matters once it’s on.</p>}
    </div>
  );
}

/** A pupil's panel: loading, couldn't load and not played yet, then `children` with their progress. */
export function JuniorPupil<P>({ name, student, load, children }: {
  name: string;
  student: string;
  load: (student: string) => Promise<P | null>;
  children: (progress: P) => ReactNode;
}) {
  // Wrapped, because useSetting's null means "still loading" and the server's null means "not played".
  const loaded = useSetting(async () => ({ progress: await load(student) }), [student]);
  if (loaded.failed) return <p className="panel__empty">We couldn’t load {name} for this student.</p>;
  if (!loaded.value) return <p className="panel__empty">Loading…</p>;
  if (!loaded.value.progress) return <p className="panel__empty">Not played yet.</p>;
  return <>{children(loaded.value.progress)}</>;
}

/** Counts of each metal, in METALS order, skipping none: "2 gold, 1 silver" (`label` renames a metal, e.g. 'twine' → 'unchanged'). */
export const metalCounts = <M extends string>(metals: readonly M[], have: readonly M[], label: (metal: M) => string = (m) => m): string =>
  metals.map((metal) => [metal, have.filter((m) => m === metal).length] as const)
    .filter(([, n]) => n > 0)
    .map(([metal, n]) => `${n} ${label(metal)}`)
    .join(', ');
