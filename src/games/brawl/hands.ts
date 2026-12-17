/**
 * The pupil's hands in a fight: the keys held and the touch buttons held, turned into the rules' input mask each step
 * (shared/brawl/config.ts BTN). A press lasts at least TAP_STEPS steps, so a quick tap or key stab is never missed between two
 * steps; a button still held stays on. Keys (docs/BRAWL-PLAN.md section 6): A/D or ←/→ walk, W/↑ jump, S/↓ crouch, J punch,
 * K kick, L block, I or Space Special, U or Enter Super, P/Esc pause (the screen handles those).
 */
import { BTN } from '../../../shared/brawl/config';

export const TAP_STEPS = 3;

const KEY_BITS: Record<string, number> = {
  a: BTN.LEFT, arrowleft: BTN.LEFT, d: BTN.RIGHT, arrowright: BTN.RIGHT, w: BTN.UP, arrowup: BTN.UP, s: BTN.DOWN, arrowdown: BTN.DOWN,
  j: BTN.PUNCH, k: BTN.KICK, l: BTN.BLOCK, i: BTN.SPECIAL, ' ': BTN.SPECIAL, u: BTN.SUPER, enter: BTN.SUPER,
};

/** The input bit a key presses, or 0. */
export const keyBit = (e: { key: string }): number => KEY_BITS[e.key.toLowerCase()] ?? 0;

const ALL = Object.values(BTN);

export class Hands {
  private keys = new Map<string, number>();
  /** Touch: each finger's id -> the bits it holds (a D-pad finger can hold two directions). */
  private touch = new Map<number, number>();
  private tap = new Map<number, number>();

  keyDown(key: string, bit: number): void {
    this.keys.set(key, bit);
    this.tap.set(bit, TAP_STEPS);
  }
  keyUp(key: string): void {
    this.keys.delete(key);
  }
  /** A finger holds these bits (0 lets go). */
  hold(id: number, bits: number): void {
    const had = this.touch.get(id) ?? 0;
    if (bits === 0) this.touch.delete(id);
    else this.touch.set(id, bits);
    for (const b of ALL) if (bits & b && !(had & b)) this.tap.set(b, TAP_STEPS);
  }
  /** Everything let go (the window lost focus, the fight paused). */
  clear(): void {
    this.keys.clear();
    this.touch.clear();
    this.tap.clear();
  }
  /** The bits held right now (not counting the tap hold-over). */
  get held(): number {
    let m = 0;
    for (const b of this.keys.values()) m |= b;
    for (const b of this.touch.values()) m |= b;
    return m;
  }
  /** One step's mask. */
  mask(): number {
    let m = this.held;
    for (const [b, n] of this.tap) {
      m |= b;
      if (n <= 1) this.tap.delete(b);
      else this.tap.set(b, n - 1);
    }
    return m;
  }
  get active(): boolean {
    return this.held !== 0;
  }
}
