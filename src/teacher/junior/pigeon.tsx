/**
 * Pigeon’s Number Line on the teacher pages (docs/PIGEON-PLAN.md): the Games table's drawer with the help setting for the
 * header's class, and one line on a student's page that opens to show their branch, the keys they find hardest and how they
 * place numbers on the line. Loaded only when opened. The on/off switch is in the Games table row (src/games/pigeon/teacher.ts).
 * Shared parts: ./parts.
 */
import { pictureHelp, stepWords } from '../foundational/config';
import { DAYS_PER_BRANCH, FRIEND_NAMES, METALS, branchAfter } from '../../../shared/pigeon/progress';
import { placingSummary } from '../../../shared/pigeon/teacher';
import { type HelpSetting, type Slip } from '../../../shared/pigeon/round';
import { fetchPigeonSettings, fetchPigeonStudent, savePigeonSetting } from '../../data/pigeon';
import { SettingChoice } from '../Settings';
import { HardestLine, JuniorDrawer, JuniorPupil, metalCounts, when, whenDay } from './parts';

const NAME = 'Pigeon’s Number Line';

const HELP_CHOICES = [
  { value: 'fade', label: 'Fades', detail: 'The help follows each child’s own challenges: it starts with every number marked on the branch (level 5) and comes down a level after two good challenges, comes back one after a hard one, and two when a new step starts.' },
  { value: 'always', label: 'Always on', detail: 'Every go keeps help level 4: every ten marked on the branch.' },
  { value: 'off', label: 'Off', detail: 'Only the two ends of the branch are marked, and there is no Peek button. A wrong tap still brings the marks back for that go.' },
] as const;

/** The drawer on the Games table, for the header's class. */
export function PigeonTeacherSettings({ classId }: { classId: string }) {
  return (
    <JuniorDrawer name={NAME} classId={classId} load={fetchPigeonSettings}>
      {(settings) => (
        <SettingChoice<HelpSetting>
          label="Help"
          about="How many numbers are marked on the branch for each go."
          options={HELP_CHOICES}
          value={settings.value?.help ?? null}
          loadFailed={settings.failed}
          save={(help) => savePigeonSetting({ help }, classId)}
        />
      )}
    </JuniorDrawer>
  );
}

/** "place100:n63" → "Place 63 on 0 to 100", "tens100:+63" → "Ten more than 63". */
export const keyWords = (key: string): string => {
  const [family, rest] = key.split(':');
  const n = /(\d+)$/.exec(key)?.[1] ?? rest;
  switch (family) {
    case 'place100': return `Place ${n} on 0 to 100`;
    case 'read100': return `Read ${n} on 0 to 100`;
    case 'tens100': return `Ten ${rest.startsWith('+') ? 'more' : 'less'} than ${n}`;
    case 'near10': return `Nearest ten to ${n}`;
    case 'zoom': return `Zoomed line (${rest.split(':')[0] ?? ''}) at ${n}`;
    case 'place1000': return `Place ${n} on 0 to 1000`;
    case 'read1000': return `Read ${n} on 0 to 1000`;
    case 'near100': return `Nearest hundred to ${n}`;
    default: return key;
  }
};

/** The usual slip behind a wrong card, in a few words (a wrong place on the line has a distance, not a slip). */
export const SLIP_WORDS: Record<Slip, string> = {
  reverse: 'turning the digits round (36 for 63)',
  ten: 'picking the wrong ten',
  one: 'picking a number a little off',
  mirror: 'counting from the wrong end, or going the wrong way',
  near: 'picking the further ten',
};

/** "Step 3 of 6: Give 6 to 10 · 12 of 30 days done · picture help 2 of 5 · 1 Golden Berry Branch · hardest: ...", or null if they haven't played. */
export async function pigeonStudentSummary(student: string): Promise<string | null> {
  const s = await fetchPigeonStudent(student);
  if (!s) return null;
  const branch = branchAfter(s.daysDone);
  const parts = [stepWords('pigeon', s.step), `${branch.day} of ${DAYS_PER_BRANCH} days done`, pictureHelp(s.level)];
  if (branch.prizes) parts.push(`${branch.prizes} Golden Berry Branch${branch.prizes === 1 ? '' : 'es'}`);
  if (s.slip && SLIP_WORDS[s.slip]) parts.push(`usual slip: ${SLIP_WORDS[s.slip]}`);
  if (s.hardest?.length) parts.push(`hardest: ${s.hardest.slice(0, 3).map(keyWords).join(', ')}`);
  return parts.join(' · ');
}

/** What a student's branch looks like now (the line on their page opens to this). */
export function PigeonStudentPanel({ student }: { student: string }) {
  return (
    <JuniorPupil name={NAME} student={student} load={fetchPigeonStudent}>
      {({ daysDone, lastDay, step, level, lastPlayed, hardest, recent, slip }) => {
        const branch = branchAfter(daysDone);
        const placing = placingSummary(recent ?? []);
        return (
          <section aria-label={NAME}>
            <p>
              On {FRIEND_NAMES[branch.friend]}’s branch. Clusters: {metalCounts(METALS, branch.clusters, (metal) => (metal === 'green' ? 'unchanged' : metal))}. On {stepWords('pigeon', step)}, with {pictureHelp(level)} (5 is every number marked, 0 is the two ends only).
              {lastDay && <> Last cluster changed {whenDay(lastDay)}.</>}
            </p>
            <p>
              Last played {when(lastPlayed)}. Golden Berry Branches so far: {branch.prizes}.
            </p>
            {placing.averageOff !== null && (
              <p>
                Placing numbers (last {placing.taps} first taps): on average {placing.averageOff.toFixed(1)}% of the line away.
                {placing.squashed && <> Big numbers are put too far back (about {Math.abs(placing.bigOff!).toFixed(0)}% short): the line may look squashed to them.</>}
              </p>
            )}
            {slip ? <p>Usual slip: {SLIP_WORDS[slip]}.</p> : <p>No single slip stands out yet.</p>}
            <HardestLine hardest={hardest} words={keyWords} none="Nothing is giving trouble right now." />
          </section>
        );
      }}
    </JuniorPupil>
  );
}
