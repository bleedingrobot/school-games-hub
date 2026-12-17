/**
 * Keys and touch into one input a step (docs/IRON-PLAN.md, section 5): arrows or W A S D, Shift to powerslide, E for
 * nitro and Q for the weapon, next to W A S D (James, 17 Dec 2026; B, N and Space still work too). On a touch screen the car accelerates by itself; big left and right buttons
 * steer, and Brake, Slide and Nitro buttons sit on the right.
 */
import type { Input } from '../../../shared/iron/inputs';

type Key = 'left' | 'right' | 'gas' | 'brake' | 'slide' | 'nitro' | 'fire';
const KEYS: Record<string, Key> = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'brake',
  KeyS: 'brake', ShiftLeft: 'slide', ShiftRight: 'slide', KeyE: 'nitro', KeyQ: 'fire', KeyB: 'nitro', KeyN: 'nitro', Space: 'fire',
};

export class Controls {
  private held = new Set<Key>();
  touch: Record<'left' | 'right' | 'brake' | 'slide' | 'nitro' | 'fire', boolean> = { left: false, right: false, brake: false, slide: false, nitro: false, fire: false };
  /** A touch screen is being used: the throttle is on unless braking. */
  autoGas = false;

  /** True if the key is one the race uses (so the page shouldn't scroll). */
  press(code: string): boolean {
    const k = KEYS[code];
    if (!k) return false;
    this.held.add(k);
    this.autoGas = false;
    return true;
  }

  release(code: string): void {
    const k = KEYS[code];
    if (k) this.held.delete(k);
  }

  clear(): void {
    this.held.clear();
    this.touch = { left: false, right: false, brake: false, slide: false, nitro: false, fire: false };
  }

  /** `countdown`: before GO the automatic throttle waits (holding it then would stall the engine). */
  input(countdown = false): Input {
    const left = this.held.has('left') || this.touch.left;
    const right = this.held.has('right') || this.touch.right;
    const brake = this.held.has('brake') || this.touch.brake;
    const gas = this.held.has('gas') || (this.autoGas && !brake && !countdown);
    return {
      steer: left === right ? 0 : left ? -1 : 1,
      throttle: brake ? -1 : gas ? 1 : 0,
      slide: this.held.has('slide') || this.touch.slide,
      nitro: this.held.has('nitro') || this.touch.nitro,
      fire: this.held.has('fire') || this.touch.fire,
    };
  }
}
