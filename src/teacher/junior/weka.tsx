/**
 * Weka’s Stepping Stones on the teacher pages (docs/WEKA-PLAN.md): the Games table's drawer with the help setting for the
 * header's class, and one line on a student's page that opens to show their stream and the facts they find hardest.
 * Loaded only when opened. The on/off switch is in the Games table row (src/games/weka/teacher.ts). Shared parts: ./parts.
 */
import { stepWords } from '../foundational/config';
import { DAYS_PER_BASKET, METALS, streamAfter } from '../../../shared/weka/progress';
import { parseKey } from '../../../shared/weka/round';
import type { HelpSetting } from '../../../shared/weka/server';
import { fetchWekaSettings, fetchWekaStudent, saveWekaSetting } from '../../data/weka';
import { FRIEND_NAMES } from '../../games/weka/art';
import { SLIP_WORDS } from '../../games/weka/words';
import { SettingChoice } from '../Settings';
import { HardestLine, JuniorDrawer, JuniorPupil, metalCounts, slipLine, when, whenDay } from './parts';

const NAME = 'Weka’s Stepping Stones';

const HELP_CHOICES = [
  { value: 'fade', label: 'Fades', detail: 'Each fact gets help to match the child’s record of it: every stone and two steps (to the big rock, then on) while they are learning it, then the child splitting the number first, faint stones once it is fluent, numbers only once they know it well. Pebble ten-frames follow a right answer while help is full or split. Help comes back if they slip.' },
  { value: 'always', label: 'Always on', detail: 'Every stone numbered and the two steps on every go: “8 and 2 make 10, then 3 more”.' },
  { value: 'off', label: 'Off', detail: 'Numbers only, from the first day. Hints still come after wrong taps.' },
] as const;

/** The drawer on the Games table, for the header's class. */
export function WekaTeacherSettings({ classId }: { classId: string }) {
  return (
    <JuniorDrawer name={NAME} classId={classId} load={fetchWekaSettings}>
      {(settings) => (
        <SettingChoice<HelpSetting>
          label="Help"
          about="How much the stepping stones help with each sum."
          options={HELP_CHOICES}
          value={settings.value?.help ?? null}
          loadFailed={settings.failed}
          save={(help) => saveWekaSetting({ help }, classId)}
        />
      )}
    </JuniorDrawer>
  );
}

/** "add:5+8" → "8 + 5" (bigger first, as the game shows it). */
export const factWords = (key: string): string => {
  const fact = parseKey(key);
  return fact ? `${fact.big} + ${fact.small}` : key;
};

/** "Step 2 of 5: Halves to 10 · 12 of 30 days done · 1 Golden Picnic Basket", or null if they haven't played. */
export async function wekaStudentSummary(student: string): Promise<string | null> {
  const s = await fetchWekaStudent(student);
  if (!s) return null;
  const stream = streamAfter(s.daysDone);
  const parts = [stepWords('weka', s.reached), `${stream.day} of ${DAYS_PER_BASKET} days done`];
  if (stream.baskets) parts.push(`${stream.baskets} Golden Picnic Basket${stream.baskets === 1 ? '' : 's'}`);
  if (s.hardest?.length) parts.push(`hardest: ${s.hardest.map(factWords).join(', ')}`);
  if (s.slip && SLIP_WORDS[s.slip]) parts.push(`usual slip: ${SLIP_WORDS[s.slip]}`);
  return parts.join(' · ');
}

/** What a student's stream looks like now (the line on their page opens to this). */
export function WekaStudentPanel({ student }: { student: string }) {
  return (
    <JuniorPupil name={NAME} student={student} load={fetchWekaStudent}>
      {({ daysDone, lastStoneDay, reached, lastPlayed, hardest, slip }) => {
        const stream = streamAfter(daysDone);
        return (
          <section aria-label={NAME}>
            <p>
              Crossing with {FRIEND_NAMES[stream.friend]}. Stones: {metalCounts(METALS, stream.stones)}. On {stepWords('weka', reached)}.
              {lastStoneDay && <> Last stone changed {whenDay(lastStoneDay)}.</>}
            </p>
            <p>
              Last played {when(lastPlayed)}. Golden Picnic Baskets so far: {stream.baskets}.
            </p>
            <HardestLine hardest={hardest} words={factWords} />
            <p>{slipLine(SLIP_WORDS, slip)}.</p>
          </section>
        );
      }}
    </JuniorPupil>
  );
}
