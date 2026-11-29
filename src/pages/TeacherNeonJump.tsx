/**
 * Neon Jump on the teacher pages (docs/NEONJUMP-PLAN.md section 5): the Games table's drawer with the maths setting for the
 * header's class, and one line on a student's page that opens to their levels and medals. Loaded only when opened. The
 * on/off switch is in the Games table row (src/games/neonjump/teacher.ts).
 */
import { chipsFound, golds, levelsFinished } from '../../shared/neonjump/collection';
import { LEVELS } from '../../shared/neonjump/levels';
import type { MathsSwitch } from '../../shared/space/mathsSwitch';
import { fetchNeonJumpSettings, fetchNeonJumpStudent, saveNeonJumpSetting } from '../data/neonjump';
import { SettingChoice, useSetting } from '../teacher/Settings';

const MATHS_CHOICES: Array<{ value: MathsSwitch; label: string; detail: string }> = [
  { value: 'off', label: 'Off', detail: 'No questions: stations are plain checkpoints, the doors show arrows and the boss pads drop the shields by themselves. Medal times allow for it.' },
  { value: 'choose', label: 'Choose', detail: 'Questions on, as for On (Neon Jump has no student choice yet).' },
  { value: 'on', label: 'On', detail: 'A question from each student’s own focus at every charging station and boss pad, and quick-fact answer doors from level 3.' },
];

/** The drawer on the Games table, for the header's class. */
export function NeonJumpTeacherSettings({ classId }: { classId: string }) {
  const settings = useSetting(() => fetchNeonJumpSettings(classId), [classId]);
  return (
    <div className="panel teacher__switch">
      <SettingChoice
        label="Maths in Neon Jump"
        about="Right answers take time off (stations 3 s, doors 2 s) and drop the bosses' shields. A wrong answer loses nothing and shows the right one."
        options={MATHS_CHOICES}
        value={settings.value?.maths ?? null}
        loadFailed={settings.failed}
        save={(maths) => saveNeonJumpSetting({ maths }, classId)}
      />
      {settings.value?.enabled === false && <p className="panel__empty">Neon Jump is off for this class, so this only matters once it’s on.</p>}
    </div>
  );
}

/** "4 of 10 levels · 2 golds · 7 of 30 data chips", or null if they haven't played. */
export async function neonJumpStudentSummary(student: string): Promise<string | null> {
  const s = await fetchNeonJumpStudent(student);
  if (!s) return null;
  const g = golds(s.progress);
  return [`${levelsFinished(s.progress)} of ${LEVELS.length} levels`, `${g} gold${g === 1 ? '' : 's'}`, `${chipsFound(s.progress)} of 30 data chips`].join(' · ');
}

const MEDAL = { gold: 'gold', silver: 'silver', bronze: 'bronze' } as const;

/** A student's levels and medals (the line on their page opens to this). */
export function NeonJumpStudentPanel({ student }: { student: string }) {
  // Wrapped, because useSetting's null means "still loading" and the server's null means "not played".
  const loaded = useSetting(async () => ({ s: await fetchNeonJumpStudent(student) }), [student]);
  if (loaded.failed) return <p className="panel__empty">We couldn’t load Neon Jump for this student.</p>;
  if (!loaded.value) return <p className="panel__empty">Loading…</p>;
  const s = loaded.value.s;
  if (!s) return <p className="panel__empty">Not played yet.</p>;
  const played = LEVELS.filter((l) => (s.progress.levels[l.id]?.finishes ?? 0) > 0);
  return (
    <section aria-label="Neon Jump">
      <p>
        {s.runs} levels finished in all. Last played {new Date(s.lastPlayed).toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'long' })}.
        {' '}{s.progress.stationsRight ?? 0} station questions and {s.progress.doorsRight} answer doors right in all.
      </p>
      {played.length ? (
        <ul>
          {played.map((l) => {
            const r = s.progress.levels[l.id];
            return (
              <li key={l.id}>
                {l.name}: {r.finishes} finish{r.finishes === 1 ? '' : 'es'}{r.medal ? `, ${MEDAL[r.medal]}` : ''}{r.best !== null && r.best !== undefined ? `, best ${r.best.toFixed(1)} s` : ''}, {r.chips.filter(Boolean).length} of 3 chips{r.gear ? ', golden gear' : ''}
              </li>
            );
          })}
        </ul>
      ) : (
        <p>No level finished yet.</p>
      )}
    </section>
  );
}
