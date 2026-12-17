/**
 * Bolt Brawlers on the teacher pages: the Games table's drawer with the maths setting and "gentle for all" for the header's
 * class. Loaded only when opened. The on/off switch is in the Games table row (src/games/brawl/teacher.ts).
 */
import type { MathsSwitch } from '../../../shared/space/mathsSwitch';
import { SettingChoice, SettingToggle } from '../../teacher/Settings';
import { useSetting } from '../../teacher/useSetting';
import { fetchBrawlSettings, saveBrawlSetting } from './teacherData';

const MATHS_CHOICES: Array<{ value: MathsSwitch; label: string; detail: string }> = [
  { value: 'off', label: 'Off', detail: 'No questions: every Super fires at once and Garage purchases need no question.' },
  { value: 'choose', label: 'Choose', detail: 'Questions on, as for On (Bolt Brawlers has no student choice yet).' },
  { value: 'on', label: 'On', detail: 'A question from each student’s own focus at every Super and before every Garage purchase.' },
];

/** The drawer on the Games table, for the header's class. */
export function BrawlTeacherSettings({ classId }: { classId: string }) {
  const settings = useSetting(() => fetchBrawlSettings(classId), [classId]);
  return (
    <div className="panel teacher__switch">
      <SettingChoice
        label="Maths in Bolt Brawlers"
        about="A right answer fires the Super move or buys the Garage part. A wrong answer loses nothing but half the Super bar and shows the right answer."
        options={MATHS_CHOICES}
        value={settings.value?.maths ?? null}
        loadFailed={settings.failed}
        save={(maths) => saveBrawlSetting({ maths }, classId)}
      />
      <SettingToggle
        label="Gentle mode for everyone"
        about="Every fight in this class is Gentle: the rival thinks slower, blocks less and hits softer. Winning still opens the next rival; gold needs normal mode."
        value={settings.value?.gentle ?? null}
        loadFailed={settings.failed}
        save={(gentle) => saveBrawlSetting({ gentle }, classId)}
      />
      {settings.value?.enabled === false && <p className="panel__empty">Bolt Brawlers is off for this class, so these only matter once it’s on.</p>}
    </div>
  );
}
