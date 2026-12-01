/**
 * What a driver pressed, as one small code a step, and a race's log of changes (docs/IRON-PLAN.md, section 2).
 *
 * A log is the changes only: [step, code] means "from race step `step`, press `code`". Steps only go up, so the server
 * replays the exact same race from the seed and the logs. "40.13,95.4" is short and safe to send.
 */

export interface Input {
  /** −1 left, 1 right. */
  steer: -1 | 0 | 1;
  /** −1 brake / reverse, 1 accelerate. */
  throttle: -1 | 0 | 1;
  slide: boolean;
  nitro: boolean;
  /** Fire the weapon (Stage 3). */
  fire: boolean;
}

export const MAX_CODE = 71;
/** A log longer than this is refused (8 minutes of frantic tapping is well under it). */
export const MAX_INPUT_CHANGES = 6000;

export function inputCode(i: Input): number {
  return i.steer + 1 + 3 * (i.throttle + 1) + (i.slide ? 9 : 0) + (i.nitro ? 18 : 0) + (i.fire ? 36 : 0);
}

export function decodeInput(code: number): Input {
  return {
    steer: ((code % 3) - 1) as Input['steer'],
    throttle: ((Math.floor(code / 3) % 3) - 1) as Input['throttle'],
    slide: (Math.floor(code / 9) & 1) === 1,
    nitro: (Math.floor(code / 18) & 1) === 1,
    fire: code >= 36,
  };
}

export const NEUTRAL_INPUT: Input = { steer: 0, throttle: 0, slide: false, nitro: false, fire: false };
export const NEUTRAL = inputCode(NEUTRAL_INPUT);

export type InputChange = readonly [number, number];
export type InputLog = readonly InputChange[];

/** Records a driver: call `record(step, code)` every step. */
export function makeRecorder(): { record: (step: number, code: number) => void; log: InputChange[] } {
  const log: InputChange[] = [];
  let current = NEUTRAL;
  return {
    log,
    record(step, code) {
      if (code === current) return;
      current = code;
      log.push([step, code]);
    },
  };
}

/** Plays a log back: give it each step in order, it gives that step's code. */
export function inputPlayer(log: InputLog): (step: number) => number {
  let i = 0;
  let current = NEUTRAL;
  return (step) => {
    while (i < log.length && log[i][0] <= step) current = log[i++][1];
    return current;
  };
}

export function encodeLog(log: InputLog): string {
  return log.map(([step, code]) => `${step}.${code}`).join(',');
}

const CHANGE = /^(\d{1,6})\.(\d{1,2})$/;

/** Null if the text isn't a well-made log (steps going up, codes in range, not too long). */
export function decodeLog(text: string): InputChange[] | null {
  if (text === '') return [];
  const parts = text.split(',');
  if (parts.length > MAX_INPUT_CHANGES) return null;
  const log: InputChange[] = [];
  for (const part of parts) {
    const m = CHANGE.exec(part);
    if (!m) return null;
    const change = [Number(m[1]), Number(m[2])] as const;
    if (change[1] > MAX_CODE) return null;
    const last = log[log.length - 1];
    if (last && change[0] <= last[0]) return null;
    log.push(change);
  }
  return log;
}
