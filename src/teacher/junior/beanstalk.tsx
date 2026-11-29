/**
 * Kiwi's Beanstalk on the teacher pages (docs/BEANSTALK-PLAN.md, Stage 4): the Games table's drawer with the leaves'
 * dots on or off for the header's class, and one line on a student's page that opens to show their beanstalk. Loaded only
 * when opened. The on/off switch is in the Games table row (src/games/beanstalk/teacher.ts). Shared parts: ./parts.
 */
import { stepWords } from '../foundational/config';
import { dotsFor, DAYS_PER_EGG, METALS, stageTarget, stalkAfter } from '../../../shared/beanstalk/progress';
import { fetchBeanstalkSettings, fetchBeanstalkStudent, saveBeanstalkSetting } from '../../data/beanstalk';
import { FRIEND_NAMES } from '../../games/beanstalk/art';
import { SLIP_WORDS } from '../../games/beanstalk/words';
import { SettingToggle } from '../Settings';
import { JuniorDrawer, JuniorPupil, metalCounts, slipLine, whenDay } from './parts';

const NAME = 'Kiwi’s Beanstalk';

/** The drawer on the Games table, for the header's class. */
export function BeanstalkTeacherSettings({ classId }: { classId: string }) {
  return (
    <JuniorDrawer name={NAME} classId={classId} load={fetchBeanstalkSettings}>
      {(settings) => (
        <SettingToggle
          label="Help"
          about="Ten-frame dots on the leaves. On: each leaf shows a ten-frame of dots to count. Each student’s dots follow how they are doing: they fade after two good days in a row and come back after a hard one. Off: numbers only for everyone."
          value={settings.value?.dots ?? null}
          loadFailed={settings.failed}
          save={(on) => saveBeanstalkSetting({ dots: on }, classId)}
        />
      )}
    </JuniorDrawer>
  );
}

/** "Bonds to 100 · day 12 of 30 on this beanstalk · 1 Golden Egg" (their own sum), or null if they haven't played. */
export async function beanstalkStudentSummary(student: string): Promise<string | null> {
  const s = await fetchBeanstalkStudent(student);
  if (!s) return null;
  const stalk = stalkAfter(s.daysDone);
  const parts = [stepWords('beanstalk', s.stage), `${stalk.day} of ${DAYS_PER_EGG} days done`];
  if (stalk.eggs) parts.push(`${stalk.eggs} Golden ${stalk.eggs === 1 ? 'Egg' : 'Eggs'}`);
  if (s.slip && SLIP_WORDS[s.slip]) parts.push(`usual slip: ${SLIP_WORDS[s.slip]}`);
  return parts.join(' · ');
}

const DOTS = { full: 'full ten-frames', small: 'small ten-frames', none: 'numbers only' } as const;

/** What a student's beanstalk looks like now (the line on their page opens to this). */
export function BeanstalkStudentPanel({ student }: { student: string }) {
  return (
    <JuniorPupil name={NAME} student={student} load={fetchBeanstalkStudent}>
      {({ daysDone, lastLeafDay, help, stage, slip }) => {
        const stalk = stalkAfter(daysDone);
        return (
          <section aria-label={NAME}>
            <p>
              Helping {FRIEND_NAMES[stalk.friend]} with pairs that make {stageTarget({ stage })}. Leaves: {metalCounts(METALS, stalk.leaves)}.
              {lastLeafDay && <> Last leaf changed {whenDay(lastLeafDay)}.</>}
            </p>
            <p>Next time the leaves show {DOTS[dotsFor(help)]} (unless dots are off for the class). The dots follow how their days go: two good days in a row (8 or more of 10 pairs right first time) take a step off, a hard day brings one back. Golden Eggs so far: {stalk.eggs}.</p>
            <p>{slipLine(SLIP_WORDS, slip)}.</p>
          </section>
        );
      }}
    </JuniorPupil>
  );
}
