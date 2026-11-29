/**
 * Hop's Glow-worm Pond on the teacher pages (docs/HOP-PLAN.md, Stage 4): the Games table's drawer with the hops' step
 * labels on or off for the header's class, and one line on a student's page that opens to show their pond. Loaded only
 * when opened. The on/off switch is in the Games table row (src/games/hop/teacher.ts). Shared parts: ./parts.
 */
import { stepWords } from '../foundational/config';
import { DAYS_PER_JAR, METALS, pondAfter } from '../../../shared/hop/progress';
import { fetchHopSettings, fetchHopStudent, saveHopSetting } from '../../data/hop';
import { FRIEND_NAMES } from '../../games/hop/art';
import { SLIP_WORDS } from '../../games/hop/words';
import { SettingToggle } from '../Settings';
import { JuniorDrawer, JuniorPupil, metalCounts, slipLine, when, whenDay } from './parts';

const NAME = 'Hop’s Glow-worm Pond';

/** The drawer on the Games table, for the header's class. */
export function HopTeacherSettings({ classId }: { classId: string }) {
  return (
    <JuniorDrawer name={NAME} classId={classId} load={fetchHopSettings}>
      {(settings) => (
        <SettingToggle
          label="Help"
          about="Step labels (like +2) over each hop. On: each hop shows its step (+2) over the arc, bold at first, then faint, then gone, fact by fact as each student shows they know it. A student who gets three hops in a row wrong at the first try sees the labels again for the rest of that round. Off: no labels, from the first day."
          value={settings.value?.labels ?? null}
          loadFailed={settings.failed}
          save={(on) => saveHopSetting({ labels: on }, classId)}
        />
      )}
    </JuniorDrawer>
  );
}

/** "Day 12 of 30 · counting in fives · 1 Golden Glow Jar", or null if they haven't played. */
export async function hopStudentSummary(student: string): Promise<string | null> {
  const s = await fetchHopStudent(student);
  if (!s) return null;
  const pond = pondAfter(s.daysDone);
  const parts = [stepWords('hop', s.reached), `${pond.day} of ${DAYS_PER_JAR} days done`];
  if (pond.jars) parts.push(`${pond.jars} Golden Glow ${pond.jars === 1 ? 'Jar' : 'Jars'}`);
  if (s.slip && SLIP_WORDS[s.slip]) parts.push(`usual slip: ${SLIP_WORDS[s.slip]}`);
  return parts.join(' · ');
}

/** What a student's pond looks like now (the line on their page opens to this). */
export function HopStudentPanel({ student }: { student: string }) {
  return (
    <JuniorPupil name={NAME} student={student} load={fetchHopStudent}>
      {({ daysDone, lastPadDay, reached, lastPlayed, slip }) => {
        const pond = pondAfter(daysDone);
        return (
          <section aria-label={NAME}>
            <p>
              Helping {FRIEND_NAMES[pond.friend]} across the pond. Lily pads: {metalCounts(METALS, pond.pads)}. On {stepWords('hop', reached)}.
              {lastPadDay && <> Last pad changed {whenDay(lastPadDay)}.</>}
            </p>
            <p>
              Last played {when(lastPlayed)}. Golden Glow Jars so far: {pond.jars}.
            </p>
            <p>{slipLine(SLIP_WORDS, slip)}.</p>
          </section>
        );
      }}
    </JuniorPupil>
  );
}
