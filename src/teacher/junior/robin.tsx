/**
 * Robin’s Berry Basket on the teacher pages (docs/ROBIN-PLAN.md): the Games table's drawer with the help setting for the
 * header's class, and one line on a student's page that opens to show their baskets, step and commonest slip.
 * Loaded only when opened. The on/off switch is in the Games table row (src/games/robin/teacher.ts). Shared parts: ./parts.
 */
import { pictureHelp, stepWords } from '../foundational/config';
import type { HelpSetting } from '../../../shared/kit/help';
import type { Slip } from '../../../shared/robin/round';
import { DAYS_PER_FEAST, METALS, basketsAfter } from '../../../shared/robin/progress';
import { FRIEND_NAMES } from '../../../shared/robin/config';
import { fetchRobinSettings, fetchRobinStudent, saveRobinSetting } from '../../data/robin';
import { SettingChoice } from '../Settings';
import { HardestLine, JuniorDrawer, JuniorPupil, metalCounts, when, whenDay } from './parts';

const NAME = 'Robin’s Berry Basket';

const HELP_CHOICES = [
  { value: 'fade', label: 'Fades', detail: 'The help follows each child’s own challenges: it starts with numbered spaces in the basket, a spoken count and the number shown (level 5), comes down a level after two good challenges, comes back one after a hard one, and two when a new step starts.' },
  { value: 'always', label: 'Always on', detail: 'Every go keeps help level 4: numbered spaces in the basket and the spoken count, but no number shown above.' },
  { value: 'off', label: 'Off', detail: 'A pile of berries and an empty basket, and no Peek button. A wrong answer still brings the help back for that go.' },
] as const;

/** The drawer on the Games table, for the header's class. */
export function RobinTeacherSettings({ classId }: { classId: string }) {
  return (
    <JuniorDrawer name={NAME} classId={classId} load={fetchRobinSettings}>
      {(settings) => (
        <SettingChoice<HelpSetting>
          label="Help"
          about="How much the numbered spaces and spoken count help with each go."
          options={HELP_CHOICES}
          value={settings.value?.help ?? null}
          loadFailed={settings.failed}
          save={(help) => saveRobinSetting({ help }, classId)}
        />
      )}
    </JuniorDrawer>
  );
}

/** "give:n7" → "giving 7", "howmany:n8:ring" → "counting 8 in a ring", "counton:5+1" → "one more than 5". */
export const factWords = (key: string): string => {
  const [kind, rest = '', layout = ''] = key.split(':');
  if (kind === 'give' || kind === 'across') return `giving ${rest.replace('n', '')}`;
  if (kind === 'howmany') return `counting ${rest.replace('n', '')} ${layout === 'line' ? 'in rows' : layout === 'ring' ? 'in a ring' : 'scattered'}`;
  if (kind === 'counton') return `one more than ${rest.split('+')[0]}`;
  return key;
};

export const SLIP_WORDS: Record<Slip, string> = {
  over: 'giving too many', under: 'giving too few', double: 'counting one twice', skip: 'missing one out', row: 'counting a row short',
  lots: 'guessing a lot too many', same: 'saying the number they started with', again: 'counting on two', one: 'saying one',
  near: 'picking a number close to the answer',
};

/** "Step 3 of 6: Give 6 to 10 · 12 of 30 days done · picture help 2 of 5 · 1 Golden Berry Feast · usual slip: giving too many", or null if they haven't played. */
export async function robinStudentSummary(student: string): Promise<string | null> {
  const s = await fetchRobinStudent(student);
  if (!s) return null;
  const row = basketsAfter(s.daysDone);
  const parts = [stepWords('robin', s.step), `${row.day} of ${DAYS_PER_FEAST} days done`, pictureHelp(s.level)];
  if (row.feasts) parts.push(`${row.feasts} Golden Berry Feast${row.feasts === 1 ? '' : 's'}`);
  if (s.slip && SLIP_WORDS[s.slip]) parts.push(`usual slip: ${SLIP_WORDS[s.slip]}`);
  if (s.hardest?.length) parts.push(`hardest: ${s.hardest.map(factWords).join(', ')}`);
  return parts.join(' · ');
}

/** What a student's baskets look like now (the line on their page opens to this). */
export function RobinStudentPanel({ student }: { student: string }) {
  return (
    <JuniorPupil name={NAME} student={student} load={fetchRobinStudent}>
      {({ daysDone, lastDay, step, level, lastPlayed, hardest, slip }) => {
        const row = basketsAfter(daysDone);
        return (
          <section aria-label={NAME}>
            <p>
              With {FRIEND_NAMES[row.friend]}’s baskets: {metalCounts(METALS, row.baskets)}. On {stepWords('robin', step)}, with {pictureHelp(level)} (5 is the most help, 0 is none).
              {lastDay && <> Last basket changed {whenDay(lastDay)}.</>}
            </p>
            <p>
              Last played {when(lastPlayed)}. Golden Berry Feasts so far: {row.feasts}.
            </p>
            {slip ? <p>Usual slip: {SLIP_WORDS[slip]}.</p> : <p>No single slip stands out yet.</p>}
            <HardestLine hardest={hardest} words={factWords} none="Nothing is giving trouble right now." />
          </section>
        );
      }}
    </JuniorPupil>
  );
}
