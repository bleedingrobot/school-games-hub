/**
 * Falcon Flight on the teacher pages: the Games table's drawer with the maths setting and "gentle for all" for the header's
 * class. Loaded only when opened. The on/off switch is in the Games table row (src/games/falcon/teacher.ts).
 */
import type { MathsSwitch } from '../../../shared/space/mathsSwitch';
import { SettingChoice, SettingToggle } from '../../teacher/Settings';
import { useSetting } from '../../teacher/useSetting';
import { fetchFalconSettings, saveFalconSetting } from './teacherData';

const MATHS_CHOICES: Array<{ value: MathsSwitch; label: string; detail: string }> = [
  { value: 'off', label: 'Off', detail: 'No questions: supply crates give their prize at once and Hangar purchases need no question.' },
  { value: 'choose', label: 'Choose', detail: 'Questions on, as for On (Falcon Flight has no student choice yet).' },
  { value: 'on', label: 'On', detail: 'A question from each student’s own focus at every supply crate and before every Hangar purchase.' },
];

/** The drawer on the Games table, for the header's class. */
export function FalconTeacherSettings({ classId }: { classId: string }) {
  const settings = useSetting(() => fetchFalconSettings(classId), [classId]);
  return (
    <div className="panel teacher__switch">
      <SettingChoice
        label="Maths in Falcon Flight"
        about="A right answer opens a crate's power-up or buys the Hangar item. A wrong answer loses nothing and shows the right one, with a few stars from the crate."
        options={MATHS_CHOICES}
        value={settings.value?.maths ?? null}
        loadFailed={settings.failed}
        save={(maths) => saveFalconSetting({ maths }, classId)}
      />
      <SettingToggle
        label="Gentle mode for everyone"
        about="Every flight in this class is Gentle: enemy shots are slower and take less shield. Clearing a wave still opens the next one; gold needs normal mode."
        value={settings.value?.gentle ?? null}
        loadFailed={settings.failed}
        save={(gentle) => saveFalconSetting({ gentle }, classId)}
      />
      {settings.value?.enabled === false && <p className="panel__empty">Falcon Flight is off for this class, so these only matter once it’s on.</p>}
    </div>
  );
}
