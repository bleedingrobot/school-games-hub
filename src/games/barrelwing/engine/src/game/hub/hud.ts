/** What is on the screen while playing, as page elements (sharp and readable at every size). Written only when something changes. */
import { POWER_META } from '../data/powerups';
import type { PowerKind } from '../data/levels/types';

const root = () => document.getElementById('hud')!;
const px = (name: string, cls = '') => `<img class="px ${cls}" src="./assets/ui/${name}.png" alt="">`;
const TEX_FILE: Record<string, string> = { ui_paw: 'paw', ui_heart: 'heart', ui_heart_gold: 'heart_gold' };
const clock = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;

class Parts {
  private readonly was = new Map<string, string>();
  constructor(html: string) { root().innerHTML = html; root().hidden = false; }
  set(id: string, html: string): void {
    if (this.was.get(id) === html) return;
    this.was.set(id, html);
    const el = root().querySelector<HTMLElement>(`[data-p="${id}"]`);
    if (el) el.innerHTML = html;
  }
  style(id: string, name: string, value: string): void {
    const key = `${id}:${name}`;
    if (this.was.get(key) === value) return;
    this.was.set(key, value);
    root().querySelector<HTMLElement>(`[data-p="${id}"]`)?.style.setProperty(name, value);
  }
  show(id: string, on: boolean): void {
    const key = `${id}?`;
    if (this.was.get(key) === String(on)) return;
    this.was.set(key, String(on));
    const el = root().querySelector<HTMLElement>(`[data-p="${id}"]`);
    if (el) el.hidden = !on;
  }
  destroy(): void { root().innerHTML = ''; root().hidden = true; }
}

const hearts = (n: number, max: number) => Array.from({ length: Math.max(max, n) }, (_, i) => px(i < n ? 'heart' : 'heart_empty')).join('');

export interface HudState {
  hearts: number; maxHearts: number; lives: number; coins: number; score: number; gems: [boolean, boolean, boolean];
  flapCharges: number; maxFlaps: number; dashProgress: number; timeMs: number; flight: boolean;
  bossHp: number | null; bossMax: number;
  powers: { kind: PowerKind; ratio: number }[];
}

let toastTimer = 0;
let toastUntil = 0;
/** One line in the middle of the screen for a moment. */
export function toast(text: string, colour = '#fff4da', hold = 1200): void {
  const el = document.getElementById('toast')!;
  el.textContent = text;
  el.style.color = colour;
  el.classList.add('on');
  // Long enough to read: a child reads about two words a second.
  const ms = Math.max(hold, 700 + text.split(' ').length * 330);
  toastUntil = performance.now() + ms;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.classList.remove('on'), ms);
}
export const toastUp = (): boolean => performance.now() < toastUntil;
export function noToast(): void { toastUntil = 0; window.clearTimeout(toastTimer); document.getElementById('toast')!.classList.remove('on'); }

export class Hud {
  private readonly p = new Parts(`
    <div class="hud__left"><div class="plate"><span class="hearts" data-p="hearts"></span><span class="stat" data-p="lives"></span></div>
      <div class="plate plate--small"><span class="flaps" data-p="flaps"></span><i class="dash"><i data-p="dash"></i></i></div>
      <div class="powers" data-p="powers"></div></div>
    <div class="hud__mid" data-p="boss" hidden><b>The Storm Baron</b><i class="bar"><i data-p="bossbar"></i></i></div>
    <div class="hud__right"><div class="plate"><span class="stat" data-p="coins"></span><span class="gems" data-p="gems"></span></div>
      <div class="plate plate--small"><span data-p="time"></span><span data-p="score"></span></div></div>`);

  update(s: HudState): void {
    const p = this.p;
    p.set('hearts', hearts(s.hearts, s.maxHearts));
    p.set('lives', `×${Math.max(0, s.lives)}`);
    p.set('coins', `${px('acorn')}${s.coins}`);
    p.set('gems', s.gems.map(g => px('gem', g ? '' : 'off')).join(''));
    p.set('time', clock(s.timeMs));
    p.set('score', s.score.toLocaleString('en-NZ'));
    p.set('flaps', Array.from({ length: s.maxFlaps }, (_, i) => px('wing', i < s.flapCharges ? '' : 'off')).join(''));
    p.style('dash', 'width', `${Math.round(s.dashProgress * 20) * 5}%`);
    p.set('powers', s.powers.map(w => {
      const m = POWER_META[w.kind];
      return `<span class="power" style="--c:${m.hex};--r:${Math.round(w.ratio * 20) * 5}%">${w.kind === 'stormcoat' ? '<b>🧥</b>' : px(TEX_FILE[m.tex] ?? m.tex)}</span>`;
    }).join(''));
    p.show('boss', s.bossHp !== null);
    if (s.bossHp !== null) p.style('bossbar', 'width', `${Math.round(s.bossHp / s.bossMax * 100)}%`);
  }
  toast(text: string, colour?: string, hold?: number): void { toast(text, colour, hold); }
  get toastActive(): boolean { return toastUp(); }
  destroy(): void { this.p.destroy(); noToast(); }
}

export class SprintHud {
  private readonly p = new Parts(`<div class="hud__left"><div class="plate"><span class="hearts" data-p="hearts"></span></div></div>
    <div class="hud__mid hud__mid--score"><b data-p="score"></b><small data-p="far"></small></div>
    <div class="hud__right"><div class="plate plate--small"><span data-p="best"></span></div></div>`);
  update(n: number, max: number, score: number, metres: number, best: number): void {
    this.p.set('hearts', hearts(n, max));
    this.p.set('score', score.toLocaleString('en-NZ'));
    this.p.set('far', `${Math.floor(metres).toLocaleString('en-NZ')} metres`);
    this.p.set('best', `Best ${best.toLocaleString('en-NZ')}`);
  }
  destroy(): void { this.p.destroy(); noToast(); }
}

export class BrawlHud {
  private readonly p = new Parts(`<div class="hud__left"><div class="plate plate--us"><span data-p="us"></span></div></div>
    <div class="hud__mid"><b class="clock" data-p="clock"></b></div>
    <div class="hud__right"><div class="plate plate--them"><span data-p="them"></span></div></div>`);
  side(id: 'us' | 'them', name: string, lives: string, bump: number): void {
    const heat = bump < 50 ? '#fff4da' : bump < 100 ? '#ffd23f' : bump < 160 ? '#ff9a3f' : '#ff6b5e';
    this.p.set(id, `<b>${name}</b><em style="color:${heat}">${Math.floor(bump)}</em><small>${lives}</small>`);
  }
  clock(text: string): void { this.p.set('clock', text); }
  destroy(): void { this.p.destroy(); noToast(); }
}
