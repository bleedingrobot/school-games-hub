/**
 * Deepglow on the teacher pages: the Games table's drawer with the maths setting and "gentle for all" for the header's
 * class. Loaded only when opened. The on/off switch is in the Games table row (src/games/deepglow/teacher.ts).
 */
import type { MathsSwitch } from '../../../shared/space/mathsSwitch';
import { SettingChoice, SettingToggle } from '../../teacher/Settings';
import { useSetting } from '../../teacher/useSetting';
import { fetchDeepglowSettings, saveDeepglowSetting } from './teacherData';

const MATHS_CHOICES: Array<{ value: MathsSwitch; label: string; detail: string }> = [
  { value: 'off', label: 'Off', detail: 'No questions: chests give loot, doors open, a boss’s weak spot takes the big hit and Smith purchases need no question.' },
  { value: 'choose', label: 'Choose', detail: 'Questions on, as for On (Deepglow has no student choice yet).' },
  { value: 'on', label: 'On', detail: 'A question from each student’s own focus at every chest, rune door and boss weak spot, and before every Smith purchase.' },
];

/** The drawer on the Games table, for the header's class. */
export function DeepglowTeacherSettings({ classId }: { classId: string }) {
  const settings = useSetting(() => fetchDeepglowSettings(classId), [classId]);
  return (
    <div className="panel teacher__switch">
      <SettingChoice
        label="Maths in Deepglow"
        about="A right answer opens a chest’s loot or a rune door, or buys the Smith upgrade. A wrong answer loses nothing and shows the right one (a chest still gives a few gems, and a door opens after three wrong tries)."
        options={MATHS_CHOICES}
        value={settings.value?.maths ?? null}
        loadFailed={settings.failed}
        save={(maths) => saveDeepglowSetting({ maths }, classId)}
      />
      <SettingToggle
        label="Gentle mode for everyone"
        about="Every run in this class is Gentle: enemies are slower and hit half as hard. Clearing a floor still opens the next one; gold needs normal mode."
        value={settings.value?.gentle ?? null}
        loadFailed={settings.failed}
        save={(gentle) => saveDeepglowSetting({ gentle }, classId)}
      />
      {settings.value?.enabled === false && <p className="panel__empty">Deepglow is off for this class, so these only matter once it’s on.</p>}
    </div>
  );
}
