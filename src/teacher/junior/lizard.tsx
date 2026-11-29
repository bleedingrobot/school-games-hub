/**
 * Lizard’s Bundles on the teacher pages (docs/LIZARD-PLAN.md): the Games table's drawer with the help setting for the
 * header's class, and one line on a student's page that opens to show their den, the keys they find hardest and the slip they
 * make most. Loaded only when opened. The on/off switch is in the Games table row (src/games/lizard/teacher.ts). Shared parts: ./parts.
 */
import { pictureHelp, stepWords } from '../foundational/config';
import { DAYS_PER_RAFT, FRIEND_NAMES, METALS, denAfter } from '../../../shared/lizard/progress';
import { usualSlip, SLIP_WORDS } from '../../../shared/lizard/teacher';
import { type HelpSetting } from '../../../shared/lizard/round';
import { fetchLizardSettings, fetchLizardStudent, saveLizardSetting } from '../../data/lizard';
import { SettingChoice } from '../Settings';
import { HardestLine, JuniorDrawer, JuniorPupil, metalCounts, when, whenDay } from './parts';

const NAME = 'Lizard’s Bundles';

const HELP_CHOICES = [
  { value: 'fade', label: 'Fades', detail: 'The help follows each child’s own challenges: it starts with a labelled mat and every count shown (level 5) and comes down a level after two good challenges, comes back one after a hard one, and two when a new step starts.' },
  { value: 'always', label: 'Always on', detail: 'Every go keeps help level 4: the labelled mat and colours, without the counts.' },
  { value: 'off', label: 'Off', detail: 'Numbers only, and no Peek button. A wrong try still brings the bundles back for that go.' },
] as const;

/** The drawer on the Games table, for the header's class. */
export function LizardTeacherSettings({ classId }: { classId: string }) {
  return (
    <JuniorDrawer name={NAME} classId={classId} load={fetchLizardSettings}>
      {(settings) => (
        <SettingChoice<HelpSetting>
          label="Help"
          about="How much of the bundles and counts is shown for each go."
          options={HELP_CHOICES}
          value={settings.value?.help ?? null}
          loadFailed={settings.failed}
          save={(help) => saveLizardSetting({ help }, classId)}
        />
      )}
    </JuniorDrawer>
  );
}

/** "pvbuild:n47" becomes "Build 47", "pvten:+47" becomes "Ten more than 47". */
export const keyWords = (key: string): string => {
  const [family, rest] = key.split(':');
  const n = /(\d+)$/.exec(key)?.[1] ?? rest;
  switch (family) {
    case 'pvbuild': return rest.startsWith('t') ? `Tie ${n} sticks` : `Build ${n}`;
    case 'pvread': return `Read ${n}`;
    case 'pvzero': return `Read ${n} (a zero)`;
    case 'pvregroup': return rest.startsWith('b') ? `Tie ${n} sticks into bundles` : `Untie a bundle of ${n}`;
    case 'pvten': return `Ten ${rest.startsWith('+') ? 'more' : 'less'} than ${n}`;
    case 'pvbuild3': return `Build ${n}`;
    case 'pvread3': return `Read ${n}`;
    case 'pvhun': return `A hundred ${rest.startsWith('+') ? 'more' : 'less'} than ${n}`;
    default: return key;
  }
};

/** "Step 3 of 6: Give 6 to 10 · 12 of 30 days done · picture help 2 of 5 · 1 Golden Raft · hardest: ...", or null if they haven't played. */
export async function lizardStudentSummary(student: string): Promise<string | null> {
  const s = await fetchLizardStudent(student);
  if (!s) return null;
  const den = denAfter(s.daysDone);
  const parts = [stepWords('lizard', s.step), `${den.day} of ${DAYS_PER_RAFT} days done`, pictureHelp(s.level)];
  if (den.prizes) parts.push(`${den.prizes} Golden Raft${den.prizes === 1 ? '' : 's'}`);
  const slips = usualSlip(s.slip, s.recent ?? []);
  if (slips.top && SLIP_WORDS[slips.top]) parts.push(`usual slip: ${SLIP_WORDS[slips.top]}`);
  if (s.hardest?.length) parts.push(`hardest: ${s.hardest.slice(0, 3).map(keyWords).join(', ')}`);
  return parts.join(' · ');
}

/** What a student's den looks like now (the line on their page opens to this). */
export function LizardStudentPanel({ student }: { student: string }) {
  return (
    <JuniorPupil name={NAME} student={student} load={fetchLizardStudent}>
      {({ daysDone, lastDay, step, level, lastPlayed, hardest, recent, slip }) => {
        const den = denAfter(daysDone);
        const slips = usualSlip(slip, recent ?? []);
        return (
          <section aria-label={NAME}>
            <p>
              In {FRIEND_NAMES[den.friend]}’s den. Bundles: {metalCounts(METALS, den.bundles, (metal) => (metal === 'twine' ? 'unchanged' : metal))}. On {stepWords('lizard', step)}, with {pictureHelp(level)} (5 is a labelled mat with counts, 0 is numbers only).
              {lastDay && <> Last bundle changed {whenDay(lastDay)}.</>}
            </p>
            <p>
              Last played {when(lastPlayed)}. Golden Rafts so far: {den.prizes}.
            </p>
            {slips.top ? (
              <p>
                Usual slip: {SLIP_WORDS[slips.top]}
                {slips.fromServer ? '.' : <> ({slips.count} of their last {slips.wrong} wrong first tries).</>}
              </p>
            ) : (
              <p>No single slip stands out yet.</p>
            )}
            <HardestLine hardest={hardest} words={keyWords} none="Nothing is giving trouble right now." />
          </section>
        );
      }}
    </JuniorPupil>
  );
}
