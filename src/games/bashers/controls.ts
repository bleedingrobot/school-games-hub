/**
 * Keys, game controllers and the touch buttons, turned into the fight's Inputs. One player can use either half of the
 * keyboard; with two, the first has W A S D with F G H and the second has the arrows with J K L.
 */
import type { Input } from './engine/sim';

type TouchButton = 'jump' | 'bash' | 'power' | 'shield';
type Button = 'left' | 'right' | 'up' | 'down' | 'jump' | 'bash' | 'power' | 'shield';
const KEYS: Record<string, { who: 0 | 1; b: Button }[]> = {
  KeyA: [{ who: 0, b: 'left' }], KeyD: [{ who: 0, b: 'right' }], KeyW: [{ who: 0, b: 'jump' }, { who: 0, b: 'up' }], KeyS: [{ who: 0, b: 'down' }],
  Space: [{ who: 0, b: 'jump' }], KeyF: [{ who: 0, b: 'bash' }], KeyG: [{ who: 0, b: 'power' }], KeyH: [{ who: 0, b: 'shield' }],
  ArrowLeft: [{ who: 1, b: 'left' }], ArrowRight: [{ who: 1, b: 'right' }], ArrowUp: [{ who: 1, b: 'jump' }, { who: 1, b: 'up' }], ArrowDown: [{ who: 1, b: 'down' }],
  KeyJ: [{ who: 1, b: 'bash' }], KeyK: [{ who: 1, b: 'power' }], KeyL: [{ who: 1, b: 'shield' }],
};

export class Controls {
  /** The touch stick and buttons, written by the screen. */
  readonly touch = { x: 0, y: 0, jump: false, bash: false, power: false, shield: false };
  private readonly down = new Set<string>();
  /** Pressed since the last look: a tap shorter than a slow frame still counts once. */
  private readonly tapped = new Set<string>();
  private readonly touched = new Set<TouchButton>();

  constructor(private readonly players: 1 | 2) {
    window.addEventListener('keydown', this.press);
    window.addEventListener('keyup', this.lift);
    window.addEventListener('blur', this.clear);
  }
  private readonly press = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!KEYS[e.code]) return;
    e.preventDefault();
    this.down.add(e.code);
    this.tapped.add(e.code);
  };
  private readonly lift = (e: KeyboardEvent) => { this.down.delete(e.code); };
  readonly clear = () => {
    this.down.clear();
    this.tapped.clear();
    this.touched.clear();
    Object.assign(this.touch, { x: 0, y: 0, jump: false, bash: false, power: false, shield: false });
  };

  /** A touch button goes down or up. */
  button(b: TouchButton, on: boolean): void {
    this.touch[b] = on;
    if (on) this.touched.add(b);
  }

  read(who: 0 | 1): Input {
    const held = new Set<Button>();
    for (const code of new Set([...this.down, ...this.tapped])) {
      for (const k of KEYS[code]) {
        if (this.players === 2 && k.who !== who) continue;
        held.add(k.b);
        this.tapped.delete(code);
      }
    }
    const i: Input = {
      x: (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0), y: (held.has('up') ? 1 : 0) - (held.has('down') ? 1 : 0),
      jump: held.has('jump'), bash: held.has('bash'), power: held.has('power'), shield: held.has('shield'),
    };
    const pads = typeof navigator.getGamepads === 'function' ? [...navigator.getGamepads()].filter((p): p is Gamepad => !!p && p.connected) : [];
    // One controller with two players belongs to the second; the first keeps the keyboard.
    const pad = this.players === 1 ? pads[0] : pads.length > 1 ? pads[who] : who === 1 ? pads[0] : undefined;
    if (pad) {
      const b = (n: number) => pad.buttons[n]?.pressed ?? false;
      const x = pad.axes[0] ?? 0;
      const y = -(pad.axes[1] ?? 0);
      if (Math.abs(x) > 0.25) i.x = x;
      if (Math.abs(y) > 0.35) i.y = y;
      if (b(14)) i.x = -1;
      if (b(15)) i.x = 1;
      if (b(12)) i.y = 1;
      if (b(13)) i.y = -1;
      i.jump ||= b(0);
      i.bash ||= b(2);
      i.power ||= b(1) || b(3);
      i.shield ||= b(4) || b(5) || b(6) || b(7);
    }
    if (who === 0) {
      const t = this.touch;
      if (Math.abs(t.x) > 0.2) i.x = t.x;
      if (Math.abs(t.y) > 0.5) i.y = t.y;
      i.jump ||= t.jump || this.touched.has('jump');
      i.bash ||= t.bash || this.touched.has('bash');
      i.power ||= t.power || this.touched.has('power');
      i.shield ||= t.shield || this.touched.has('shield');
      this.touched.clear();
    }
    return i;
  }
  dispose(): void {
    window.removeEventListener('keydown', this.press);
    window.removeEventListener('keyup', this.lift);
    window.removeEventListener('blur', this.clear);
  }
}
