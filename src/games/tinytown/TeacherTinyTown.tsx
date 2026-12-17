/** Tiny Town's drawer on the teacher's Games table: the maths switch for the header's class. Loaded only when opened. */
import type { MathsSwitch } from '../../../shared/space/mathsSwitch';
import { SettingChoice } from '../../teacher/Settings';
import { useSetting } from '../../teacher/useSetting';
import { fetchTinyTownSettings, saveTinyTownSetting } from './teacherData';

const MATHS_CHOICES: Array<{ value: MathsSwitch; label: string; detail: string }> = [
  { value: 'off', label: 'Off', detail: 'No questions: a brick cart simply gives bricks.' },
  { value: 'choose', label: 'Choose', detail: 'Questions on, as for On (Tiny Town has no student choice).' },
  { value: 'on', label: 'On', detail: 'Each brick cart is five questions from each student’s own focus.' },
];

export function TinyTownTeacherSettings({ classId }: { classId: string }) {
  const settings = useSetting(() => fetchTinyTownSettings(classId), [classId]);
  return (
    <div className="panel teacher__switch">
      <SettingChoice
        label="Maths in Tiny Town"
        about="Right answers in a brick cart give bricks to build with. A wrong answer loses nothing and shows the right one."
        options={MATHS_CHOICES}
        value={settings.value?.maths ?? null}
        loadFailed={settings.failed}
        save={(maths) => saveTinyTownSetting({ maths }, classId)}
      />
      {settings.value?.enabled === false && <p className="panel__empty">Tiny Town is off for this class, so this only matters once it’s on.</p>}
    </div>
  );
}
