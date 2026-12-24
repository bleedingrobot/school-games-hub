import { packIdOfKey, questionForKey } from '../../shared/maths/ladder';
import { keyLabel } from './TeacherMonsters';

/**
 * A key in words: "56 ÷ 8" for a division fact, the fact itself for a number fact ("3 = 1 + ?", "6 + 7 = ?": every fact of
 * "Parts of 5" used to read the same), otherwise what kind of question it is.
 */
export const factName = (key: string) => {
  const div = /^div:(\d+)\/(\d+)$/.exec(key);
  if (div) return `${div[1]} ÷ ${div[2]}`;
  const label = keyLabel(packIdOfKey(key) ?? '', key);
  // A fact key carries its numbers ("part3:1", "add:6+7"), so its question is always the same one: show it.
  if (!/\d/.test(key.slice(key.indexOf(':') + 1))) return label;
  try {
    const q = questionForKey(key, 0, () => 0.2);
    const again = questionForKey(key, 0, () => 0.8);
    const words = q?.parts.join(' ');
    if (q && words === again?.parts.join(' ') && !q.choices && !q.figure && words!.length <= 24) return words!;
  } catch {
    // fall through to the label
  }
  return label;
};
