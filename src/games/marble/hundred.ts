/** Whether the pupil picked the Hundred Marble (Century Club look). Kept on this device only; colours only, no effect on a run. */
const KEY = 'marble-hundred-look';

export function loadHundred(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export function saveHundred(on: boolean): void {
  try {
    localStorage.setItem(KEY, on ? '1' : '0');
  } catch {
    /* private mode: the pick just isn't kept */
  }
}
