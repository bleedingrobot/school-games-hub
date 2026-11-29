/**
 * Penguin Pairs on the teacher pages (docs/KORORA-PLAN.md): the Games table's drawer with the help setting for the
 * header's class, and one line on a student's page that opens to show their pool and the facts they find hardest.
 * Loaded only when opened. The on/off switch is in the Games table row (src/games/korora/teacher.ts). Shared parts: ./parts.
 */
import { stepWords } from '../foundational/config';
import { DAYS_PER_FISH, METALS, poolAfter } from '../../../shared/korora/progress';
import type { HelpSetting } from '../../../shared/korora/server';
import { fetchKororaSettings, fetchKororaStudent, saveKororaSetting } from '../../data/korora';
import { FRIEND_NAMES } from '../../games/korora/art';
import { SLIP_WORDS } from '../../games/korora/words';
import { SettingChoice } from '../Settings';
import { HardestLine, JuniorDrawer, JuniorPupil, metalCounts, slipLine, when, whenDay } from './parts';

const NAME = 'Penguin Pairs';

const HELP_CHOICES = [
  { value: 'fade', label: 'Fades', detail: 'Each go’s picture is full while that fact is new for the student, then faint, then words and numbers only, fact by fact as each student shows they know it. It comes back after a slip, and for the rest of a round after three goes in a row wrong at the first try. Hints still come after wrong taps.' },
  { value: 'always', label: 'Always on', detail: 'The full pictures every day: the reflection with lines to each fish, and halves shared out one by one.' },
  { value: 'off', label: 'Off', detail: 'Words and numbers only, from the first day. Hints still come after wrong taps.' },
] as const;

/** The drawer on the Games table, for the header's class. */
export function KororaTeacherSettings({ classId }: { classId: string }) {
  return (
    <JuniorDrawer name={NAME} classId={classId} load={fetchKororaSettings}>
      {(settings) => (
        <SettingChoice<HelpSetting>
          label="Help"
          about="How much the pictures help with each double and half."
          options={HELP_CHOICES}
          value={settings.value?.help ?? null}
          loadFailed={settings.failed}
          save={(help) => saveKororaSetting({ help }, classId)}
        />
      )}
    </JuniorDrawer>
  );
}

/** "dbl:7" → "double 7", "half:14" → "half of 14", "oddeven:9" → "is 9 odd or even?" */
export const factWords = (key: string): string => {
  const [kind, n] = key.split(':');
  return kind === 'dbl' ? `double ${n}` : kind === 'half' ? `half of ${n}` : `is ${n} odd or even?`;
};

/** "Step 2 of 5: Halves to 10 · 12 of 30 days done · 1 pair of gold shoes", or null if they haven't played. */
export async function kororaStudentSummary(student: string): Promise<string | null> {
  const s = await fetchKororaStudent(student);
  if (!s) return null;
  const pool = poolAfter(s.daysDone);
  const parts = [stepWords('korora', s.reached), `${pool.day} of ${DAYS_PER_FISH} days done`];
  if (pool.fish) parts.push(`${pool.fish} ${pool.fish === 1 ? 'pair' : 'pairs'} of gold shoes`);
  if (s.hardest?.length) parts.push(`hardest: ${s.hardest.map(factWords).join(', ')}`);
  if (s.slip && SLIP_WORDS[s.slip]) parts.push(`usual slip: ${SLIP_WORDS[s.slip]}`);
  return parts.join(' · ');
}

/** What a student's pool looks like now (the line on their page opens to this). */
export function KororaStudentPanel({ student }: { student: string }) {
  return (
    <JuniorPupil name={NAME} student={student} load={fetchKororaStudent}>
      {({ daysDone, lastPebbleDay, reached, lastPlayed, hardest, slip }) => {
        const pool = poolAfter(daysDone);
        return (
          <section aria-label={NAME}>
            <p>
              Crossing with {FRIEND_NAMES[pool.friend]}. Stepping stones: {metalCounts(METALS, pool.pebbles)}. On {stepWords('korora', reached)}.
              {lastPebbleDay && <> Last pebble changed {whenDay(lastPebbleDay)}.</>}
            </p>
            <p>
              Last played {when(lastPlayed)}. Gold dancing shoes so far: {pool.fish}.
            </p>
            <HardestLine hardest={hardest} words={factWords} />
            <p>{slipLine(SLIP_WORDS, slip)}.</p>
          </section>
        );
      }}
    </JuniorPupil>
  );
}
