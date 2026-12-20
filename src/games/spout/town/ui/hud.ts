import { ABILITIES, type AbilityId } from '../config/balance';
import { OBJECT_TYPES } from '../config/objects';
import { levelToEat, mapDef } from '../core/economy';
import { formatCash, formatDuration, formatPercent } from '../core/format';
import type { PerspectiveCamera } from 'three';
import { Vector3 } from 'three';
import { HINT_FIT, SMOKE_ARROW_URL, type PlotMarks } from '../render/plotMarks';
import { PLOT, type World } from '../core/world';
import { h, setText, toggleClass } from './dom';

interface AbilityButton {
  id: AbilityId;
  el: HTMLButtonElement;
  cd: HTMLDivElement;
  label: HTMLDivElement;
}

/** Arrows at the screen edge toward the nearest off-screen plots that fit now (last 10% help). */
const MAX_ARROWS = 3;
const _v = new Vector3();

/**
 * In-round overlay: timer, size badge, cash, combo meter, ability buttons, floaters, banners. A
 * casual Tour round has no timer or cash: the timer counts up and the cash pill shows the size goal.
 */
export class Hud {
  readonly root: HTMLDivElement;
  private timer: HTMLDivElement;
  private sizeRing: HTMLDivElement;
  private sizeNum: HTMLDivElement;
  private snack: HTMLDivElement;
  private cash: HTMLDivElement;
  private pct: HTMLDivElement;
  private combo: HTMLDivElement;
  private comboText: HTMLDivElement;
  private comboMult: HTMLDivElement;
  private comboBar: HTMLDivElement;
  private abilityBar: HTMLDivElement;
  private abilities: AbilityButton[] = [];
  private floaterLayer: HTMLDivElement;
  private bannerEl: HTMLDivElement;
  private hintEl: HTMLDivElement;
  private hintTimer = 0;
  private left: HTMLDivElement;
  private arrows: HTMLDivElement[] = [];
  private arrowDist = new Float32Array(MAX_ARROWS);
  private arrowPick = new Int32Array(MAX_ARROWS);
  private pool: HTMLDivElement[] = [];
  private shownCash = 0;
  private casual = false;
  onAbility: ((id: AbilityId) => void) | null = null;
  onPause: (() => void) | null = null;

  constructor(parent: HTMLElement) {
    this.timer = h('div', { class: 'spt-hud-timer' }, '1:00');
    this.sizeNum = h('div', { class: 'spt-size-num' }, '1');
    this.sizeRing = h('div', { class: 'spt-size-ring' }, this.sizeNum);
    this.snack = h('div', { class: 'spt-size-snack' });
    this.cash = h('div', { class: 'spt-hud-cash' }, '$0');
    this.pct = h('div', { class: 'spt-hud-pct' }, '0% built');
    this.left = h('div', { class: 'spt-hud-left spt-hidden', role: 'status' }, '');
    for (let i = 0; i < MAX_ARROWS; i++) this.arrows.push(h('div', { class: 'spt-edge-arrow spt-hidden', 'aria-hidden': 'true' }, h('span', null, h('img', { src: SMOKE_ARROW_URL, alt: '', draggable: 'false' }))));
    const pauseBtn = h('button', { class: 'spt-icon-btn spt-hud-pause', title: 'Pause (Esc)', 'aria-label': 'Pause' }, '⏸');
    pauseBtn.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      e.preventDefault();
    });
    // Opens on click, not pointerdown: a tap's click lands on whatever is under the finger by then,
    // which would be the menu's backdrop, and that closes the menu at once.
    pauseBtn.addEventListener('click', () => this.onPause?.());
    this.comboText = h('div', { class: 'spt-combo-text' });
    this.comboMult = h('div', { class: 'spt-combo-mult' });
    this.comboBar = h('div', { class: 'spt-combo-bar-fill' });
    this.combo = h('div', { class: 'spt-hud-combo' }, this.comboText, this.comboMult, h('div', { class: 'spt-combo-bar' }, this.comboBar));
    this.abilityBar = h('div', { class: 'spt-hud-abilities' });
    this.floaterLayer = h('div', { class: 'spt-floaters' });
    this.bannerEl = h('div', { class: 'spt-banner', role: 'status', 'aria-live': 'polite' });
    this.hintEl = h('div', { class: 'spt-hud-hint spt-hidden' });
    this.root = h(
      'div',
      { class: 'spt-hud spt-hidden' },
      h('div', { class: 'spt-hud-top' }, h('div', { class: 'spt-hud-size' }, this.sizeRing, h('div', { class: 'spt-size-info' }, h('div', { class: 'spt-size-label' }, 'SIZE'), this.snack)), this.timer, h('div', { class: 'spt-hud-right' }, this.cash, this.pct, this.left, pauseBtn)),
      this.combo,
      this.abilityBar,
      this.floaterLayer,
      this.bannerEl,
      this.hintEl,
      ...this.arrows,
    );
    parent.appendChild(this.root);
  }

  show(on: boolean): void {
    toggleClass(this.root, 'spt-hidden', !on);
  }

  /** `auto`: abilities set to fire on their own; their buttons show AUTO. */
  setup(world: World, auto: AbilityId[] = []): void {
    this.shownCash = 0;
    this.casual = world.cfg.casual;
    this.abilityBar.innerHTML = '';
    this.abilities = [];
    for (const a of ABILITIES) {
      if (world.cfg.abilities[a.id].level <= 0) continue;
      const cd = h('div', { class: 'spt-ab-cd' });
      const label = h('div', { class: 'spt-ab-key' }, a.key.split(' / ').pop()!);
      const el = h('button', { class: 'spt-ab-btn', title: `${a.name} (${a.key})`, 'aria-label': `${a.name} (${a.key})` }, h('div', { class: 'spt-ab-icon', 'aria-hidden': 'true' }, a.icon), cd, label);
      el.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        e.preventDefault();
        this.onAbility?.(a.id);
      });
      el.addEventListener('click', (e) => {
        if (e.detail === 0) this.onAbility?.(a.id);
      });
      if (auto.includes(a.id)) el.classList.add('spt-auto');
      this.abilityBar.appendChild(el);
      this.abilities.push({ id: a.id, el, cd, label });
    }
    toggleClass(this.combo, 'spt-active', false);
    this.bannerEl.className = 'spt-banner';
  }

  /** Coaching tip at the bottom of the screen; hides itself after `seconds`. */
  hint(text: string, seconds = 7): void {
    this.hintEl.textContent = text;
    this.hintEl.classList.remove('spt-hidden');
    this.hintTimer = seconds;
  }

  hideHint(): void {
    this.hintTimer = 0;
    this.hintEl.classList.add('spt-hidden');
  }

  update(world: World, dt: number): void {
    if (this.hintTimer > 0) {
      this.hintTimer -= dt;
      if (this.hintTimer <= 0) this.hideHint();
    }
    const t = world.timeLeft;
    setText(this.timer, this.casual ? formatDuration(world.endedAt || world.time) : formatDuration(Math.ceil(t)));
    toggleClass(this.timer, 'spt-urgent', !this.casual && t <= 10 && world.running);
    const lvl = world.main.level;
    setText(this.sizeNum, String(lvl + 1));
    const p = Math.round(world.levelProgress * 100);
    this.sizeRing.style.setProperty('--p', `${p}%`);
    const next = world.nextSnack();
    setText(
      this.snack,
      next ? `Next: ${OBJECT_TYPES[next.t].name} @ ${levelToEat(next.f) + 1}` : world.atMaxSize ? 'Max size! Build it all!' : 'Build it all!',
    );

    if (this.casual) {
      const goal = mapDef(world.cfg.mapId).goal;
      setText(this.cash, `${lvl >= goal ? '✅' : '🎯'} Size ${goal + 1}`);
    } else {
      // Count-up cash display.
      this.shownCash += (world.cash - this.shownCash) * Math.min(1, dt * 10);
      if (world.cash - this.shownCash < 0.5) this.shownCash = world.cash;
      setText(this.cash, formatCash(this.shownCash));
    }
    setText(this.pct, `${formatPercent(world.percentEaten)} built`);

    const c = world.combo;
    toggleClass(this.combo, 'spt-active', c >= 3);
    if (c >= 3) {
      setText(this.comboText, `COMBO ×${c}`);
      const capped = world.comboMultiplier >= world.cfg.comboCap - 1e-9;
      setText(this.comboMult, this.casual ? '' : `cash ×${world.comboMultiplier.toFixed(2)}${capped ? ' · MAX' : ''}`);
      this.comboBar.style.transform = `scaleX(${Math.max(0, world.comboTimer / world.cfg.comboWindow)})`;
      toggleClass(this.combo, 'spt-hot', c >= 25);
    }

    for (const b of this.abilities) {
      const st = world.abilities[b.id];
      const cfg = world.cfg.abilities[b.id];
      const frac = st.cd > 0 ? st.cd / cfg.cooldown : 0;
      b.cd.style.setProperty('--cd', `${Math.round(frac * 360)}deg`);
      toggleClass(b.el, 'spt-ready', frac <= 0 && world.running);
      toggleClass(b.el, 'spt-active', st.active > 0);
      setText(b.label, st.cd > 0 ? String(Math.ceil(st.cd)) : (ABILITIES.find((a) => a.id === b.id)!.key.split(' / ').pop() ?? ''));
    }
  }

  /**
   * The last-10% help: "3 plots left" under the percent, and up to three arrows at the screen edge
   * pointing to the nearest plots that fit now and are off screen. Cheap: only runs for a few plots.
   */
  updatePlotHelp(w: World, marks: PlotMarks, camera: PerspectiveCamera, width: number, height: number): void {
    const on = marks.helping && w.running;
    toggleClass(this.root, 'spt-calm', marks.calm);
    toggleClass(this.left, 'spt-hidden', !on);
    if (!on) {
      for (const a of this.arrows) toggleClass(a, 'spt-hidden', true);
      return;
    }
    setText(this.left, marks.left === 1 ? '1 plot left!' : `${marks.left} plots left`);
    // Keep the MAX_ARROWS nearest off-screen green plots (insertion into two tiny arrays).
    let n = 0;
    const objs = w.objects;
    for (let i = 0; i < objs.length; i++) {
      const o = objs[i];
      if (o.state !== PLOT || o.event || marks.hint[i] !== HINT_FIT) continue;
      _v.set(o.x, 0, o.z).project(camera);
      if (_v.z <= 1 && Math.abs(_v.x) < 0.94 && Math.abs(_v.y) < 0.9) continue;
      const d = (o.x - w.main.x) ** 2 + (o.z - w.main.z) ** 2;
      let k: number;
      if (n < MAX_ARROWS) k = n++;
      else if (d < this.arrowDist[MAX_ARROWS - 1]) k = MAX_ARROWS - 1;
      else continue;
      while (k > 0 && this.arrowDist[k - 1] > d) {
        this.arrowDist[k] = this.arrowDist[k - 1];
        this.arrowPick[k] = this.arrowPick[k - 1];
        k--;
      }
      this.arrowDist[k] = d;
      this.arrowPick[k] = i;
    }
    const cx = width / 2;
    const cy = height / 2;
    const mx = 40;
    const top = 110;
    const bottom = 120;
    // Keep clear of the top corners: the size badge and Hub button (left), cash and pause (right).
    const cornerL = width < 700 ? 200 : 290;
    const cornerR = width < 700 ? 150 : 220;
    const cornerH = width < 700 ? 150 : 175;
    for (let a = 0; a < MAX_ARROWS; a++) {
      const el = this.arrows[a];
      if (a >= n) {
        toggleClass(el, 'spt-hidden', true);
        continue;
      }
      const o = objs[this.arrowPick[a]];
      _v.set(o.x, 0, o.z).project(camera);
      // Behind the camera the projection mirrors: flip it so the arrow still points the right way.
      if (_v.z > 1) {
        _v.x = -_v.x;
        _v.y = -_v.y;
      }
      const dx = _v.x * cx;
      const dy = -_v.y * cy;
      const tx = dx === 0 ? Infinity : (dx > 0 ? width - mx - cx : cx - mx) / Math.abs(dx);
      const ty = dy === 0 ? Infinity : (dy > 0 ? height - bottom - cy : cy - top) / Math.abs(dy);
      let t = Math.min(tx, ty);
      if (!Number.isFinite(t)) t = 0;
      let x = cx + dx * t;
      let y = cy + dy * t;
      if (y < cornerH) {
        // In a top corner: slide along the edge it hit, out of the button block.
        const onTop = ty <= tx;
        if (x < cornerL) onTop ? (x = cornerL) : (y = cornerH);
        else if (x > width - cornerR) onTop ? (x = width - cornerR) : (y = cornerH);
      }
      toggleClass(el, 'spt-hidden', false);
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) rotate(${(Math.atan2(dy, dx) - Math.PI / 2).toFixed(3)}rad)`;
    }
  }

  bumpCash(): void {
    this.cash.classList.remove('spt-bump');
    void this.cash.offsetWidth;
    this.cash.classList.add('spt-bump');
  }

  floater(x: number, y: number, text: string, cls = '', scale = 1): void {
    let el = this.pool.pop();
    if (!el) el = h('div', { class: 'spt-floater' });
    el.className = `spt-floater ${cls}`;
    el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.setProperty('--s', String(scale));
    this.floaterLayer.appendChild(el);
    const done = () => {
      el!.removeEventListener('animationend', done);
      el!.remove();
      if (this.pool.length < 60) this.pool.push(el!);
    };
    el.addEventListener('animationend', done);
  }

  get floaterCount(): number {
    return this.floaterLayer.childElementCount;
  }

  banner(text: string, sub = '', cls = ''): void {
    this.bannerEl.innerHTML = '';
    this.bannerEl.append(h('div', { class: 'spt-banner-main' }, text), sub ? h('div', { class: 'spt-banner-sub' }, sub) : '');
    this.bannerEl.className = 'spt-banner';
    void this.bannerEl.offsetWidth;
    this.bannerEl.className = `spt-banner spt-show ${cls}`;
  }
}
