/**
 * Tūī’s Ten Tree on the teacher pages (docs/TUI-PLAN.md): the Games table's drawer with the help setting for the
 * header's class, and one line on a student's page that opens to show their tree and the facts they find hardest.
 * Loaded only when opened. The on/off switch is in the Games table row (src/games/tui/teacher.ts). Shared parts: ./parts.
 */
import { pictureHelp, stepWords } from '../foundational/config';
import { DAYS_PER_NEST, FRIEND_NAMES, METALS, treeAfter } from '../../../shared/tui/progress';
import type { HelpSetting } from '../../../shared/tui/round';
import { fetchTuiSettings, fetchTuiStudent, saveTuiSetting } from '../../data/tui';
import { SLIP_WORDS } from '../../games/tui/words';
import { SettingChoice } from '../Settings';
import { HardestLine, JuniorDrawer, JuniorPupil, metalCounts, slipLine, when, whenDay } from './parts';

const NAME = 'Tūī’s Ten Tree';

const HELP_CHOICES = [
  { value: 'fade', label: 'Fades', detail: 'The picture help follows each child’s own challenges, for each way of asking (10 + 4, 4 + 10, 10 + ? = 14, 14 − 10): it starts at every berry counted in (level 5) and comes down a level after two good challenges at that way, comes back one after a hard one, and a way that is new to the child starts with more help while the others keep theirs. Three wrong first taps in a row bring every berry back for the rest of that challenge.' },
  { value: 'always', label: 'Always on', detail: 'Every go keeps help level 4: every berry, with the sum written under the picture.' },
  { value: 'off', label: 'Off', detail: 'Numbers only, and no Peek button. A wrong tap still brings the picture back for that go.' },
] as const;

/** The drawer on the Games table, for the header's class. */
export function TuiTeacherSettings({ classId }: { classId: string }) {
  return (
    <JuniorDrawer name={NAME} classId={classId} load={fetchTuiSettings}>
      {(settings) => (
        <SettingChoice<HelpSetting>
          label="Help"
          about="How much the berries help with each go."
          options={HELP_CHOICES}
          value={settings.value?.help ?? null}
          loadFailed={settings.failed}
          save={(help) => saveTuiSetting({ help }, classId)}
        />
      )}
    </JuniorDrawer>
  );
}

/** "tenand:4" → "10 + 4", "tenless:4" → "14 − 10". */
export const factWords = (key: string): string => {
  const m = /^ten(and|less):(\d+)$/.exec(key);
  return m ? (m[1] === 'less' ? `1${m[2]} − 10` : `10 + ${m[2]}`) : key;
};

/** "Step 3 of 6: Give 6 to 10 · 12 of 30 days done · picture help 2 of 5 · 1 Golden Nest · hardest: 10 + 4, 10 + 7", or null if they haven't played. */
export async function tuiStudentSummary(student: string): Promise<string | null> {
  const s = await fetchTuiStudent(student);
  if (!s) return null;
  const tree = treeAfter(s.daysDone);
  const parts = [stepWords('tui', s.step), `${tree.day} of ${DAYS_PER_NEST} days done`, pictureHelp(s.helpMax ?? s.level)];
  if (tree.nests) parts.push(`${tree.nests} Golden Nest${tree.nests === 1 ? '' : 's'}`);
  if (s.hardest?.length) parts.push(`hardest: ${s.hardest.map(factWords).join(', ')}`);
  if (s.slip && SLIP_WORDS[s.slip]) parts.push(`usual slip: ${SLIP_WORDS[s.slip]}`);
  return parts.join(' · ');
}

/** What a student's tree looks like now (the line on their page opens to this). */
export function TuiStudentPanel({ student }: { student: string }) {
  return (
    <JuniorPupil name={NAME} student={student} load={fetchTuiStudent}>
      {({ daysDone, lastFlowerDay, step, level: wholeLevel, helpMax, lastPlayed, hardest, slip }) => {
        const level = helpMax ?? wholeLevel;
        const tree = treeAfter(daysDone);
        return (
          <section aria-label={NAME}>
            <p>
              At {FRIEND_NAMES[tree.friend]}’s tree. Flowers: {metalCounts(METALS, tree.flowers)}. On {stepWords('tui', step)}, with {pictureHelp(level)}, the highest of the four ways of asking (5 is every berry counted in, 0 is numbers only).
              {lastFlowerDay && <> Last flower changed {whenDay(lastFlowerDay)}.</>}
            </p>
            <p>
              Last played {when(lastPlayed)}. Golden Nests so far: {tree.nests}.
            </p>
            <HardestLine hardest={hardest} words={factWords} />
            <p>{slipLine(SLIP_WORDS, slip)}.</p>
          </section>
        );
      }}
    </JuniorPupil>
  );
}
