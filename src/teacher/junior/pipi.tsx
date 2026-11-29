/**
 * Pipi's Hidden Shells on the teacher pages (docs/PIPI-PLAN.md): the Games table's drawer with the help in the sand on or
 * off for the header's class, and one line on a student's page that opens to show their beach. Loaded only when opened.
 * The on/off switch is in the Games table row (src/games/pipi/teacher.ts). Shared parts: ./parts.
 */
import { stepWords } from '../foundational/config';
import { beachAfter, DAYS_PER_PEARL, METALS } from '../../../shared/pipi/progress';
import { fetchPipiSettings, fetchPipiStudent, savePipiSetting } from '../../data/pipi';
import { FRIEND_NAMES } from '../../games/pipi/art';
import { SLIP_WORDS } from '../../games/pipi/words';
import { SettingToggle } from '../Settings';
import { JuniorDrawer, JuniorPupil, metalCounts, slipLine, when, whenDay } from './parts';

const NAME = 'Pipi’s Hidden Shells';

/** The drawer on the Games table, for the header's class. */
export function PipiTeacherSettings({ classId }: { classId: string }) {
  return (
    <JuniorDrawer name={NAME} classId={classId} load={fetchPipiSettings}>
      {(settings) => (
        <SettingToggle
          label="Help"
          about="Outlines in the sand where the hiding shells are. On: the pipi sit in a five-frame or ten-frame and the hiding ones leave an outline, bold at first, then faint, then gone, split by split as each student shows they know it. A student who gets three goes in a row wrong at the first try sees the frame and outlines again for the rest of that round. Off: no frame and no outlines, from the first day."
          value={settings.value?.help ?? null}
          loadFailed={settings.failed}
          save={(on) => savePipiSetting({ help: on }, classId)}
        />
      )}
    </JuniorDrawer>
  );
}

/** "Step 2 of 5: Halves to 10 · 12 of 30 days done · 1 Golden Pearl", or null if they haven't played. */
export async function pipiStudentSummary(student: string): Promise<string | null> {
  const s = await fetchPipiStudent(student);
  if (!s) return null;
  const beach = beachAfter(s.daysDone);
  const parts = [stepWords('pipi', s.reached), `${beach.day} of ${DAYS_PER_PEARL} days done`];
  if (beach.pearls) parts.push(`${beach.pearls} Golden ${beach.pearls === 1 ? 'Pearl' : 'Pearls'}`);
  if (s.slip && SLIP_WORDS[s.slip]) parts.push(`usual slip: ${SLIP_WORDS[s.slip]}`);
  return parts.join(' · ');
}

/** What a student's beach looks like now (the line on their page opens to this). */
export function PipiStudentPanel({ student }: { student: string }) {
  return (
    <JuniorPupil name={NAME} student={student} load={fetchPipiStudent}>
      {({ daysDone, lastShellDay, reached, lastPlayed, slip }) => {
        const beach = beachAfter(daysDone);
        return (
          <section aria-label={NAME}>
            <p>
              On the beach with {FRIEND_NAMES[beach.friend]}. Magic shells: {metalCounts(METALS, beach.shells)}. On {stepWords('pipi', reached)}.
              {lastShellDay && <> Last shell changed {whenDay(lastShellDay)}.</>}
            </p>
            <p>
              Last played {when(lastPlayed)}. Golden Pearls so far: {beach.pearls}.
            </p>
            <p>{slipLine(SLIP_WORDS, slip)}.</p>
          </section>
        );
      }}
    </JuniorPupil>
  );
}
