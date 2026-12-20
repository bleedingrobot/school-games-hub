/** Thrill Park's drawer on the teacher's Games table: the maths switch for the header's class. Loaded only when opened. */
import type { MathsSwitch } from '../../../shared/space/mathsSwitch';
import { SettingChoice } from '../../teacher/Settings';
import { useSetting } from '../../teacher/useSetting';
import { fetchThrillSettings, saveThrillSetting } from './teacherData';

const MATHS_CHOICES: Array<{ value: MathsSwitch; label: string; detail: string }> = [
  { value: 'off', label: 'Off', detail: 'No questions: a park grant simply gives park money.' },
  { value: 'choose', label: 'Choose', detail: 'Questions on, as for On (Thrill Park has no student choice).' },
  { value: 'on', label: 'On', detail: 'Each park grant is five questions from each student’s own focus.' },
];

export function ThrillTeacherSettings({ classId }: { classId: string }) {
  const settings = useSetting(() => fetchThrillSettings(classId), [classId]);
  return (
    <div className="panel teacher__switch">
      <SettingChoice
        label="Maths in Thrill Park"
        about="Right answers in a park grant give money to build rides with. A wrong answer loses nothing and shows the right one."
        options={MATHS_CHOICES}
        value={settings.value?.maths ?? null}
        loadFailed={settings.failed}
        save={(maths) => saveThrillSetting({ maths }, classId)}
      />
      {settings.value?.enabled === false && <p className="panel__empty">Thrill Park is off for this class, so this only matters once it’s on.</p>}
    </div>
  );
}
