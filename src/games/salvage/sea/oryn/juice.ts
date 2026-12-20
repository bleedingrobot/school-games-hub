/**
 * Small tweens for the HUD and screens. The original used GSAP (its own "standard" licence, not open source), so this
 * is a tiny stand-in with only what Deep Salvage uses: `to`, `fromTo`, `from`, a chained `timeline`, `killTweensOf`.
 * DOM targets tween autoAlpha, opacity, x, y, scale, letterSpacing (em) and brightness; plain objects tween their numbers.
 */
type Vars = Record<string, unknown>;
type Target = Element | string | ArrayLike<Element> | Record<string, number>;

interface Tween {
  target: object;
  stop(): void;
}

const running = new Set<Tween>();
const looks = new WeakMap<Element, Record<string, number>>();
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

const EASES: Record<string, (t: number) => number> = {
  none: (t) => t,
  'power1.out': (t) => 1 - (1 - t) ** 2,
  'power2.out': (t) => 1 - (1 - t) ** 3,
  'power2.in': (t) => t ** 3,
  'power3.out': (t) => 1 - (1 - t) ** 4,
  'power4.in': (t) => t ** 5,
};
function easeOf(name: unknown): (t: number) => number {
  if (typeof name !== 'string') return EASES['power1.out'];
  if (EASES[name]) return EASES[name];
  if (name.startsWith('back')) {
    const s = Number(/\(([\d.]+)\)/.exec(name)?.[1] ?? 1.7);
    return (t) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2;
  }
  if (name.startsWith('elastic')) return (t) => (t === 0 || t === 1 ? t : 2 ** (-10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1);
  return EASES['power1.out'];
}

function elements(target: Target | null): Element[] {
  if (!target) return [];
  if (typeof target === 'string') return [...document.querySelectorAll(target)];
  if (target instanceof Element) return [target];
  if (typeof (target as ArrayLike<Element>).length === 'number') return Array.from(target as ArrayLike<Element>).filter((n) => n instanceof Element);
  return [];
}

const DOM_KEYS = ['autoAlpha', 'opacity', 'x', 'y', 'scale', 'letterSpacing', 'brightness'];
const DEFAULTS: Record<string, number> = { autoAlpha: 1, opacity: 1, x: 0, y: 0, scale: 1, letterSpacing: 0, brightness: 1 };

function domVars(v: Vars): Record<string, number> {
  const out: Record<string, number> = {};
  for (const key of DOM_KEYS) {
    const raw = key === 'brightness' ? /brightness\(([\d.]+)\)/.exec(String(v.filter ?? ''))?.[1] : v[key];
    if (raw !== undefined) out[key] = parseFloat(String(raw));
  }
  return out;
}

function paint(node: Element, look: Record<string, number>) {
  const style = (node as HTMLElement).style;
  if (!style) return;
  if ('autoAlpha' in look) {
    style.opacity = String(look.autoAlpha);
    style.visibility = look.autoAlpha <= 0 ? 'hidden' : 'inherit';
  }
  if ('opacity' in look) style.opacity = String(look.opacity);
  if ('x' in look || 'y' in look || 'scale' in look) style.transform = `translate(${look.x ?? 0}px, ${look.y ?? 0}px) scale(${look.scale ?? 1})`;
  if ('letterSpacing' in look) style.letterSpacing = `${look.letterSpacing}em`;
  if ('brightness' in look) style.filter = `brightness(${look.brightness})`;
}

function clear(node: Element, props: unknown) {
  const style = (node as HTMLElement).style;
  if (!style || typeof props !== 'string') return;
  for (const p of props.split(',')) {
    if (p === 'transform') style.transform = '';
    if (p === 'opacity') style.opacity = '';
    if (p === 'filter') style.filter = '';
  }
  looks.delete(node);
}

function run(target: object, from: Record<string, number>, to: Record<string, number>, v: Vars, apply: (now: Record<string, number>) => void, delayExtra = 0): Promise<void> {
  if (v.overwrite) killTweensOf(target);
  const duration = Math.max(0, Number(v.duration ?? 0.5)) * 1000;
  const delay = (Number(v.delay ?? 0) + delayExtra) * 1000;
  const ease = easeOf(v.ease);
  return new Promise((done) => {
    let frame = 0;
    let start = -1;
    const tween: Tween = { target, stop: () => (cancelAnimationFrame(frame), running.delete(tween), done()) };
    running.add(tween);
    const finish = () => {
      apply(to);
      running.delete(tween);
      (v.onComplete as (() => void) | undefined)?.();
      done();
    };
    if (reduced() || duration === 0) {
      apply(from);
      frame = requestAnimationFrame(finish);
      return;
    }
    apply(from);
    const step = (time: number) => {
      if (start < 0) start = time;
      const t = Math.min(1, Math.max(0, (time - start - delay) / duration));
      const k = ease(t);
      const now: Record<string, number> = {};
      for (const key of Object.keys(to)) now[key] = (from[key] ?? to[key]) + (to[key] - (from[key] ?? to[key])) * k;
      apply(now);
      (v.onUpdate as (() => void) | undefined)?.();
      if (t < 1) frame = requestAnimationFrame(step);
      else finish();
    };
    frame = requestAnimationFrame(step);
  });
}

function tweenAll(target: Target | null, fromV: Vars | null, toV: Vars, reverse = false): Promise<void> {
  const nodes = elements(target);
  if (!target) return Promise.resolve();
  if (!nodes.length && typeof target === 'object' && !(target instanceof Element)) {
    const obj = target as Record<string, number>;
    const to: Record<string, number> = {};
    const from: Record<string, number> = {};
    for (const [k, val] of Object.entries(toV)) if (typeof val === 'number' && k in obj) (to[k] = val), (from[k] = fromV && typeof fromV[k] === 'number' ? (fromV[k] as number) : obj[k]);
    return run(obj, from, to, toV, (now) => Object.assign(obj, now));
  }
  const gap = Number(toV.stagger ?? 0);
  return Promise.all(nodes.map((node, i) => {
    const look = looks.get(node) ?? {};
    looks.set(node, look);
    const given = domVars(reverse ? toV : toV);
    const current: Record<string, number> = {};
    for (const key of Object.keys(given)) current[key] = look[key] ?? DEFAULTS[key];
    const from = reverse ? given : { ...current, ...(fromV ? domVars(fromV) : {}) };
    const to = reverse ? current : given;
    const vars = { ...toV, onComplete: () => {
      if (toV.clearProps) clear(node, toV.clearProps);
      if (i === nodes.length - 1) (toV.onComplete as (() => void) | undefined)?.();
    } };
    return run(node, from, to, vars, (now) => (Object.assign(look, now), paint(node, look)), gap * i);
  })).then(() => undefined);
}

export function killTweensOf(target: Target | object) {
  const set = new Set<object>(typeof target === 'object' && !(target instanceof Element) && !('length' in target) ? [target] : elements(target as Target));
  for (const tween of [...running]) if (set.has(tween.target)) tween.stop();
}

interface Timeline {
  to(target: Target, v: Vars): Timeline;
  fromTo(target: Target, from: Vars, to: Vars): Timeline;
}

export const gsap = {
  to: (target: Target | null, v: Vars) => tweenAll(target, null, v),
  fromTo: (target: Target | null, from: Vars, to: Vars) => tweenAll(target, from, to),
  from: (target: Target, v: Vars) => tweenAll(target, null, v, true),
  killTweensOf,
  timeline(opts: Vars = {}): Timeline {
    let chain: Promise<void> = new Promise((done) => setTimeout(done, Number(opts.delay ?? 0) * 1000));
    const line: Timeline = {
      to: (t, v) => ((chain = chain.then(() => tweenAll(t, null, v))), line),
      fromTo: (t, f, v) => ((chain = chain.then(() => tweenAll(t, f, v))), line),
    };
    return line;
  },
};

const shown = new WeakMap<Element, { value: number }>();

interface CountUp {
  /** Where to start; by default the value the element shows now. */
  from?: number;
  duration?: number;
  format?: (value: number) => string;
}

/** Counts the element's number up (or down) to `to`. */
export function countUp(element: Element, to: number, { from, duration = 0.6, format = (value: number) => Math.round(value).toLocaleString() }: CountUp = {}) {
  const state = shown.get(element) ?? { value: Number(element.textContent?.replace(/[^\d.-]/g, '')) || 0 };
  if (from !== undefined) state.value = from;
  shown.set(element, state);
  killTweensOf(state);
  return gsap.to(state, { value: to, duration, ease: 'power2.out', onUpdate: () => void (element.textContent = format(state.value)) }).then(() => {
    element.textContent = format(to);
  });
}

/** Pops in with an overshoot: pickups, new HUD items. */
export function pop(target: Target, delay = 0) {
  return gsap.fromTo(target, { scale: 0.3, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.45, delay, ease: 'back.out(2.6)' });
}

/** Shakes the target, e.g. the dials on a big impact. */
export function shake(target: Target, strength = 10, duration = 0.35) {
  if (reduced()) return Promise.resolve();
  let line = gsap.timeline();
  for (let step = 0; step < 8; step++) {
    const f = strength * (1 - step / 8);
    line = line.to(target, { x: (Math.random() * 2 - 1) * f, y: (Math.random() * 2 - 1) * f, duration: duration / 9, ease: 'none' });
  }
  line.to(target, { x: 0, y: 0, duration: duration / 9, ease: 'none' });
  return Promise.resolve();
}

/** Brings a list in one after another: rewards, a results breakdown. */
export function stagger(targets: Target, delay = 0) {
  return gsap.from(targets, { y: 28, opacity: 0, duration: 0.42, delay, stagger: 0.07, ease: 'back.out(1.7)', clearProps: 'transform,opacity' });
}
