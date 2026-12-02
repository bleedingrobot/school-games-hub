/**
 * The Workshop (docs/NEONJUMP-PLAN.md section 3): spend bits and golden gears on looks for Bit Bot, and pick what he
 * wears. Looks only: nothing here changes how he plays. The server checks every buy.
 */
import { useEffect, useRef, useState } from 'react';
import { DEFAULT_WEARING, LOOKS, lookOpen, type Look, type LookSlot, type Progress, type Wearing } from '../../../shared/neonjump/collection';
import { hasUnlock } from '../../../shared/century/unlocks';
import { CenturyLock, useCenturyDays } from '../../century/unlocks';
import { screenUrl } from './art';
import { Fx } from './effects';
import { abacusWorn, ANTENNA_COLOUR, drawBot, setAbacusWorn, glow, rainbow, SHELL, TRAIL, VISOR } from './look';

const SLOTS: Array<{ id: LookSlot; name: string }> = [
  { id: 'visor', name: 'Visors' },
  { id: 'antenna', name: 'Antennas' },
  { id: 'trail', name: 'Trails' },
  { id: 'shell', name: 'Shells' },
];
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Bit Bot on the Workshop's platform, wearing `wearing`, his trail streaming behind him. */
export function BotPreview({ wearing, size, label, abacus }: { wearing: Wearing; size: number; label: string; abacus?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = size * 1.5;
    const h = size;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const still = reducedMotion();
    const fx = new Fx(still);
    const T = size / 3;
    const v = { x: (x: number) => w / 2 + x * T, y: (y: number) => h * 0.86 + y * T, T };
    let raf = 0;
    let last = performance.now();
    let clock = 0;
    const draw = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const t = still ? 0 : now / 1000;
      if (wearing.trail && !still) {
        clock += dt;
        while (clock > 0.04) {
          clock -= 0.04;
          fx.trailBit(wearing.trail, -0.45, -0.45 + Math.sin(t * 3) * 0.05, wearing.trail === 'trail-rainbow' ? rainbow(t) : TRAIL[wearing.trail] ?? '#3ef0ff');
        }
        for (const p of fx.particles) p.vx -= dt * 4;
      }
      fx.update(dt, { x: 0, y: 0 });
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      glow(ctx, '#3ef0ff', w / 2, h * 0.88, size * 0.5, 0.5);
      ctx.strokeStyle = 'rgba(62, 240, 255, 0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(w / 2, h * 0.88, size * 0.42, size * 0.07, 0, 0, Math.PI * 2);
      ctx.stroke();
      fx.draw(ctx, v);
      const bob = still ? 0 : Math.sin(t * 3) * size * 0.015;
      drawBot(ctx, w / 2, h * 0.86 + bob, size * 0.74, { pose: 'run', facing: 1, look: { wearing, time: t, abacus } });
      if (!still) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [wearing.visor, wearing.antenna, wearing.trail, wearing.shell, size, abacus]);
  return <canvas ref={ref} className="nj-preview" style={{ width: size * 1.5, height: size }} role="img" aria-label={label} />;
}

/** A small round swatch for a look. */
function Swatch({ look }: { look: Look }) {
  const colour = look.slot === 'visor' ? VISOR[look.id] : look.slot === 'shell' ? SHELL[look.id] ?? '#ff3fd8' : look.slot === 'trail' ? TRAIL[look.id] : ANTENNA_COLOUR[look.id];
  const rainbowy = look.id.endsWith('rainbow');
  return <span className={`nj-swatch nj-swatch--${look.slot}`} style={{ ['--nj-sw' as string]: rainbowy ? undefined : colour ?? '#ffffff' }} data-rainbow={rainbowy || undefined} aria-hidden="true" />;
}

export function Workshop({ progress, onBack, onBuy, onWear }: {
  progress: Progress;
  onBack: () => void;
  /** Each gives an error to show, or null. */
  onBuy: (id: string) => Promise<string | null>;
  onWear: (slot: LookSlot, id: string | null) => Promise<string | null>;
}) {
  const [slot, setSlot] = useState<LookSlot>('visor');
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  // Abacus Bot (Century Club look): free, never sold, kept in this browser. Falls back to plain Bit Bot if locked.
  const days = useCenturyDays();
  const abacusOpen = hasUnlock('neonjump-abacus', days ?? 0);
  const [abacusPick, setAbacusPick] = useState(abacusWorn);
  const abacus = abacusOpen && abacusPick;
  const pickAbacus = (on: boolean) => {
    setAbacusPick(on);
    setAbacusWorn(on);
    setMessage(on ? 'Now wearing Abacus Bot.' : 'Taken off.');
  };
  useEffect(() => heading.current?.focus(), []);
  const back = screenUrl('workshop');
  const wearing = progress.wearing;
  const act = async (id: string, run: () => Promise<string | null>, done: string) => {
    setBusy(id);
    setMessage(null);
    const err = await run();
    setMessage(err ?? done);
    setBusy(null);
  };
  const looks = LOOKS.filter((l) => l.slot === slot);
  return (
    <section className="nj-workshop" aria-labelledby="nj-ws-h" style={back ? { ['--nj-back' as string]: `url(${back})` } : undefined}>
      <header className="nj-top">
        <div className="nj-top__title">
          <h2 id="nj-ws-h" className="nj-logo" tabIndex={-1} ref={heading}>Workshop</h2>
          <p className="nj-next">Looks only: every Bit Bot plays the same.</p>
        </div>
        <div className="nj-top__buttons">
          <span className="nj-wallet" aria-label={`${progress.bits} bits, ${progress.gears} golden gears`}>
            <span><span className="nj-ico nj-ico--bit" aria-hidden="true" />{progress.bits}</span>
            <span><span className="nj-ico nj-ico--gear" aria-hidden="true" />{progress.gears}</span>
          </span>
          <button type="button" className="nj-btn" data-key="esc" onClick={onBack}>Back to the map</button>
        </div>
      </header>
      <div className="nj-ws">
        <div className="nj-ws__stage">
          <BotPreview wearing={wearing} abacus={abacus} size={200} label="Bit Bot wearing your looks" />
        </div>
        <div className="nj-ws__shop">
          <div className="nj-tabs" role="tablist" aria-label="Kinds of look">
            {SLOTS.map((s) => (
              <button key={s.id} type="button" role="tab" aria-selected={slot === s.id} className="nj-tab" onClick={() => setSlot(s.id)}>{s.name}</button>
            ))}
          </div>
          {message && <p className="nj-ws__msg" role="status">{message}</p>}
          <ul className="nj-grid" role="tabpanel" aria-label={SLOTS.find((s) => s.id === slot)?.name}>
            {(slot === 'antenna' || slot === 'trail') && (
              <li>
                <button type="button" className="nj-card" aria-pressed={wearing[slot] === null} disabled={busy !== null} onClick={() => void act('none', () => onWear(slot, null), 'Taken off.')}>
                  <span className="nj-swatch nj-swatch--none" aria-hidden="true">–</span>
                  <span className="nj-card__name">None</span>
                  <span className="nj-card__sub">{wearing[slot] === null ? 'Wearing' : 'Take it off'}</span>
                </button>
              </li>
            )}
            {slot === 'shell' && (
              <li>
                {abacusOpen ? (
                  <button type="button" className="nj-card" data-on={abacus || undefined} aria-pressed={abacus} disabled={busy !== null}
                    onClick={() => pickAbacus(!abacus)} title="Bit Bot as a wooden abacus with sliding beads">
                    <span className="nj-swatch nj-swatch--shell" style={{ ['--nj-sw' as string]: '#d9a35a' }} aria-hidden="true" />
                    <span className="nj-card__name">Abacus Bot</span>
                    <span className="nj-card__sub">{abacus ? 'Wearing' : 'Wear it'}</span>
                  </button>
                ) : (
                  // Locked: a plain box, so the Century Club link is not inside a button.
                  <div className="nj-card" data-locked>
                    <span className="nj-swatch nj-swatch--shell" style={{ ['--nj-sw' as string]: '#d9a35a' }} aria-hidden="true" />
                    <span className="nj-card__name">Abacus Bot</span>
                    <CenturyLock unlock="neonjump-abacus" />
                  </div>
                )}
              </li>
            )}
            {looks.map((l) => {
              const owned = progress.owned.includes(l.id);
              const on = wearing[slot] === l.id || (!wearing[slot] && DEFAULT_WEARING[slot] === l.id);
              const open = lookOpen(progress, l.id);
              const afford = progress.bits >= l.bits && progress.gears >= l.gears;
              const price = [l.bits ? `${l.bits} bits` : '', l.gears ? `${l.gears} gear${l.gears === 1 ? '' : 's'}` : ''].filter(Boolean).join(' + ');
              let sub: string;
              let click: (() => void) | undefined;
              if (owned) {
                sub = on ? 'Wearing' : 'Wear it';
                click = on ? undefined : () => void act(l.id, () => onWear(slot, l.id), `Now wearing the ${l.name}.`);
              } else if (!open) sub = l.rule === 'all-chips' ? 'Find all 30 data chips' : 'Gold on all 10 levels';
              else {
                sub = afford ? `Buy: ${price}` : `${price}`;
                click = afford ? () => void act(l.id, () => onBuy(l.id), `You got the ${l.name}! Tap it to wear it.`) : undefined;
              }
              return (
                <li key={l.id}>
                  <button
                    type="button" className="nj-card" data-locked={(!owned && (!open || !afford)) || undefined} data-on={on || undefined}
                    aria-pressed={owned ? on : undefined} aria-disabled={!click || undefined} disabled={busy !== null && busy !== l.id}
                    onClick={click} title={l.look}
                  >
                    <Swatch look={l} />
                    <span className="nj-card__name">{l.name}</span>
                    <span className="nj-card__sub">{busy === l.id ? '…' : sub}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
