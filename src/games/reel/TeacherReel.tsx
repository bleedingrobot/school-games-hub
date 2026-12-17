/**
 * Reel Bay on the teacher pages: the Games table's drawer with the maths setting and "gentle for all" for the header's
 * class. Loaded only when opened. The on/off switch is in the Games table row (src/games/reel/teacher.ts).
 */
import type { MathsSwitch } from '../../../shared/space/mathsSwitch';
import { SettingChoice, SettingToggle } from '../../teacher/Settings';
import { useSetting } from '../../teacher/useSetting';
import { fetchReelSettings, saveReelSetting } from './teacherData';

const MATHS_CHOICES: Array<{ value: MathsSwitch; label: string; detail: string }> = [
  { value: 'off', label: 'Off', detail: 'No questions: every bite hooks the fish and tackle shed purchases need no question.' },
  { value: 'choose', label: 'Choose', detail: 'Questions on, as for On (Reel Bay has no student choice yet).' },
  { value: 'on', label: 'On', detail: 'A question from each student’s own focus at every bite and before every tackle shed purchase.' },
];

/** The drawer on the Games table, for the header's class. */
export function ReelTeacherSettings({ classId }: { classId: string }) {
  const settings = useSetting(() => fetchReelSettings(classId), [classId]);
  return (
    <div className="panel teacher__switch">
      <SettingChoice
        label="Maths in Reel Bay"
        about="A right answer hooks the fish (or buys the gear). A wrong answer means the fish steals the bait: the cast is used up, nothing else is lost, and the right answer is shown."
        options={MATHS_CHOICES}
        value={settings.value?.maths ?? null}
        loadFailed={settings.failed}
        save={(maths) => saveReelSetting({ maths }, classId)}
      />
      <SettingToggle
        label="Gentle mode for everyone"
        about="Every trip in this class is Gentle: the green band on the tension bar is much wider and the line never snaps. Fish still need reeling in, and every catch counts."
        value={settings.value?.gentle ?? null}
        loadFailed={settings.failed}
        save={(gentle) => saveReelSetting({ gentle }, classId)}
      />
      {settings.value?.enabled === false && <p className="panel__empty">Reel Bay is off for this class, so these only matter once it’s on.</p>}
    </div>
  );
}
