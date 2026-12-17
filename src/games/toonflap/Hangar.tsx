/** The Hangar: pick any flyer and trail you have unlocked. They only change how the bird looks, never how it flies. */
import { useEffect, useRef } from 'react';
import { FLYERS, TRAILS, flyersUnlocked, finishesToUnlock, shiny, trailsUnlocked, unlockRuns, type Flyer, type Progress } from '../../../shared/toonflap/collection';
import { screenArt } from './art/art';
import { paintedBackground } from './MapScreen';
import { BOSS_FLYER_WINS } from '../../../shared/toonflap/config';
import { levelById, pickupOf, seasonWords } from '../../../shared/toonflap/levels';
import { COLOURS, HATS, STICKERS, hatsUnlocked, stickersUnlocked, type Look } from '../../../shared/toonflap/workshop';
import type { Picks } from './backend';
import { CenturyLock } from '../../century/unlocks';
import { hasUnlock } from '../../../shared/century/unlocks';
import { LARK, LARK_UNLOCK, RUNG_TRAIL, TRAIL_UNLOCK } from './century';
import { drawFlyer, drawTrailSwatch } from './renderer';

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A small canvas that draws a flyer (and, if given, its trail behind it) with the same code the run uses. */
export function FlyerCanvas({ flyer, trail, gold, size, label, look }: { flyer: string; trail?: string | null; gold: boolean; size: number; label?: string; look?: Look }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const lookKey = `${look?.colour ?? ''}|${look?.hat ?? ''}|${look?.sticker ?? ''}`;
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = trail ? size * 2 : size;
    canvas.width = w * dpr;
    canvas.height = size * dpr;
    const still = reducedMotion();
    let raf = 0;
    let lastDraw = 0;
    const draw = (now: number) => {
      if (now - lastDraw > 50 || still) {
        lastDraw = now;
        const t = still ? 0 : now / 1000;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, size);
        if (trail) drawTrailSwatch(ctx, trail, size * 1.1, size, t);
        drawFlyer(ctx, flyer, trail ? size * 1.5 : size / 2, size / 2 + (still ? 0 : Math.sin(t * 3) * size * 0.03), size * 0.78, 'glide', gold, t, look);
      }
      if (!still) raf = requestAnimationFrame(draw);
    };
    draw(0);
    if (!still) raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [flyer, trail, gold, size, lookKey]);
  return <canvas ref={ref} className="tf-fcanvas" style={{ width: trail ? size * 2 : size, height: size }} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} />;
}

export function TrailCanvas({ trail, size }: { trail: string; size: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = size * 2 * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawTrailSwatch(ctx, trail, size * 2, size, 0);
  }, [trail, size]);
  return <canvas ref={ref} className="tf-fcanvas" style={{ width: size * 2, height: size }} aria-hidden="true" />;
}

export function Hangar({ progress, today, picks, days, onPick, onBack }: { progress: Progress; today: string; picks: Picks; days: number | null; onPick: (p: Picks) => void; onBack: () => void }) {
  const flyers = flyersUnlocked(progress, today);
  const trails = trailsUnlocked(progress);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const how = (f: Flyer): string => {
    if (f.window) return 'Free for everyone until Boxing Day (26 December)';
    if (f.cleanOn) return `Fly ${levelById(f.cleanOn)?.name ?? ''} with no bumps (December and January)`;
    if (f.allPresents) {
      const sky = levelById(f.allPresents);
      return `Grab every ${sky ? pickupOf(sky).one : 'present'} in one flight of ${sky?.name ?? ''} (${sky ? seasonWords(sky) : ''})`;
    }
    if (f.bossWins) return `Beat ${levelById(f.bossWins)?.boss?.name ?? 'the boss'} ${BOSS_FLYER_WINS} times`;
    if (f.id === 'silver-screen') return 'Gold on all 10 World 2 levels';
    if (f.level === null) return 'Gold on every level';
    const sky = levelById(f.level);
    const seasonal = sky?.months ? ` (${seasonWords(sky)})` : '';
    const left = finishesToUnlock(progress, f.level);
    const name = levelById(f.level)?.name ?? '';
    const runs = unlockRuns(f.level);
    return `Finish ${name} ${runs} times${left < runs ? ` (${left} to go)` : ''}${seasonal}`;
  };
  // Century Club looks: free, never sold, open with daily 100s.
  const larkOpen = hasUnlock(LARK_UNLOCK, days ?? 0);
  const rungOpen = hasUnlock(TRAIL_UNLOCK, days ?? 0);
  const lookOf = (id: string): Look => picks.looks?.[id] ?? {};
  const setLook = (id: string, next: Look) => {
    const clean: Look = {};
    if (next.colour) clean.colour = next.colour;
    if (next.hat) clean.hat = next.hat;
    if (next.sticker) clean.sticker = next.sticker;
    const looks = { ...(picks.looks ?? {}) };
    if (clean.colour || clean.hat || clean.sticker) looks[id] = clean;
    else delete looks[id];
    onPick({ ...picks, looks });
  };
  const canDress = picks.flyer !== LARK && flyers.includes(picks.flyer);
  const hats = hatsUnlocked(progress);
  const stickers = stickersUnlocked(progress);
  const current = picks.flyer === LARK ? { name: 'Ladder Lark' } : FLYERS.find((f) => f.id === picks.flyer) ?? FLYERS[0];
  return (
    <section className="tf-hangar" aria-labelledby="tf-hangar-h" style={paintedBackground(screenArt('hangar'))}>
      <header className="tf-map__top">
        <h2 id="tf-hangar-h" className="tf-h" tabIndex={-1} ref={heading}>Hangar</h2>
        <button type="button" className="tf-btn" data-key="enter esc" onClick={onBack}>Back to the map</button>
      </header>

      <div className="tf-hangar__now">
        <FlyerCanvas flyer={picks.flyer} trail={picks.trail} gold={picks.flyer === LARK ? false : shiny(progress, current as Flyer)} size={96} label={`Your flyer: ${current.name}`} look={canDress ? lookOf(picks.flyer) : undefined} />
        <p>
          <strong>{current.name}</strong>
          <br />
          <span className="tf-dim">{picks.trail ? `Trail: ${picks.trail === RUNG_TRAIL ? 'Rainbow-rung trail' : TRAILS.find((t) => t.id === picks.trail)?.name}` : 'No trail'}. Every flyer flies the same.</span>
        </p>
      </div>

      {canDress && (
        <div className="tf-shop" role="group" aria-label="Flyer Workshop">
          <h3 className="tf-h3">Flyer Workshop 🎨</h3>
          <p className="tf-dim">Dress up your {current.name}. It only changes how it looks, never how it flies.</p>
          <p className="tf-shop__label">Colour</p>
          <div className="tf-shop__row">
            <button type="button" className="tf-swatch tf-swatch--none" aria-pressed={!lookOf(picks.flyer).colour} onClick={() => setLook(picks.flyer, { ...lookOf(picks.flyer), colour: undefined })}>None</button>
            {COLOURS.map((k) => (
              <button key={k.id} type="button" className="tf-swatch" style={{ background: k.hex }} aria-label={k.name} title={k.name} aria-pressed={lookOf(picks.flyer).colour === k.id} onClick={() => setLook(picks.flyer, { ...lookOf(picks.flyer), colour: k.id })} />
            ))}
          </div>
          <p className="tf-shop__label">Hat</p>
          <div className="tf-shop__row">
            <button type="button" className="tf-extra" aria-pressed={!lookOf(picks.flyer).hat} onClick={() => setLook(picks.flyer, { ...lookOf(picks.flyer), hat: undefined })}>
              <span className="tf-extra__pic" aria-hidden="true">–</span><span className="tf-extra__name">No hat</span>
            </button>
            {HATS.map((h) => {
              const have = hats.includes(h.id);
              return (
                <button key={h.id} type="button" className="tf-extra" data-locked={!have || undefined} aria-disabled={!have || undefined} aria-pressed={have ? lookOf(picks.flyer).hat === h.id : undefined} onClick={() => have && setLook(picks.flyer, { ...lookOf(picks.flyer), hat: h.id })}>
                  <span className="tf-extra__pic" aria-hidden="true">{h.emoji}</span>
                  <span className="tf-extra__name">{h.name}</span>
                  {!have && <span className="tf-extra__how">{h.how}</span>}
                </button>
              );
            })}
          </div>
          <p className="tf-shop__label">Sticker</p>
          <div className="tf-shop__row">
            <button type="button" className="tf-extra" aria-pressed={!lookOf(picks.flyer).sticker} onClick={() => setLook(picks.flyer, { ...lookOf(picks.flyer), sticker: undefined })}>
              <span className="tf-extra__pic" aria-hidden="true">–</span><span className="tf-extra__name">No sticker</span>
            </button>
            {STICKERS.map((st) => {
              const have = stickers.includes(st.id);
              return (
                <button key={st.id} type="button" className="tf-extra" data-locked={!have || undefined} aria-disabled={!have || undefined} aria-pressed={have ? lookOf(picks.flyer).sticker === st.id : undefined} onClick={() => have && setLook(picks.flyer, { ...lookOf(picks.flyer), sticker: st.id })}>
                  <span className="tf-extra__pic" aria-hidden="true">{st.emoji}</span>
                  <span className="tf-extra__name">{st.name}</span>
                  {!have && <span className="tf-extra__how">{st.how}</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <h3 className="tf-h3">Flyers</h3>
      <ul className="tf-grid">
        {FLYERS.map((f) => {
          const have = flyers.includes(f.id);
          const gold = shiny(progress, f);
          return (
            <li key={f.id}>
              <button
                type="button"
                className="tf-card"
                data-locked={!have || undefined}
                data-gold={(have && gold) || undefined}
                aria-pressed={have ? picks.flyer === f.id : undefined}
                aria-disabled={!have || undefined}
                onClick={() => have && onPick({ ...picks, flyer: f.id })}
              >
                <FlyerCanvas flyer={f.id} gold={have && gold} size={72} look={have ? lookOf(f.id) : undefined} />
                <span className="tf-card__name">{f.name}</span>
                <span className="tf-card__sub">{have ? (gold ? 'Shiny! Gold earned' : picks.flyer === f.id ? 'Flying with this one' : 'Tap to pick') : how(f)}</span>
                {f.drawnByPupils && <span className="tf-card__sub tf-kids">Drawn by our pupils</span>}
              </button>
            </li>
          );
        })}
        <li>
          <button
            type="button"
            className="tf-card"
            data-locked={!larkOpen || undefined}
            aria-pressed={larkOpen ? picks.flyer === LARK : undefined}
            aria-disabled={!larkOpen || undefined}
            onClick={() => larkOpen && onPick({ ...picks, flyer: LARK })}
          >
            <FlyerCanvas flyer={LARK} gold={false} size={72} />
            <span className="tf-card__name">Ladder Lark</span>
            <span className="tf-card__sub">{larkOpen ? (picks.flyer === LARK ? 'Flying with this one' : 'Tap to pick') : <CenturyLock unlock={LARK_UNLOCK} />}</span>
          </button>
        </li>
      </ul>

      <h3 className="tf-h3">Trails</h3>
      <ul className="tf-grid">
        <li>
          <button type="button" className="tf-card" aria-pressed={picks.trail === null} onClick={() => onPick({ ...picks, trail: null })}>
            <span className="tf-fcanvas tf-none" aria-hidden="true">–</span>
            <span className="tf-card__name">No trail</span>
            <span className="tf-card__sub">{picks.trail === null ? 'Picked' : 'Tap to pick'}</span>
          </button>
        </li>
        {TRAILS.map((t) => {
          const have = trails.includes(t.id);
          return (
            <li key={t.id}>
              <button
                type="button"
                className="tf-card"
                data-locked={!have || undefined}
                aria-pressed={have ? picks.trail === t.id : undefined}
                aria-disabled={!have || undefined}
                onClick={() => have && onPick({ ...picks, trail: t.id })}
              >
                <TrailCanvas trail={t.id} size={56} />
                <span className="tf-card__name">{t.name}</span>
                <span className="tf-card__sub">{have ? (picks.trail === t.id ? 'Picked' : 'Tap to pick') : t.how}</span>
              </button>
            </li>
          );
        })}
        <li>
          <button
            type="button"
            className="tf-card"
            data-locked={!rungOpen || undefined}
            aria-pressed={rungOpen ? picks.trail === RUNG_TRAIL : undefined}
            aria-disabled={!rungOpen || undefined}
            onClick={() => rungOpen && onPick({ ...picks, trail: RUNG_TRAIL })}
          >
            <TrailCanvas trail={RUNG_TRAIL} size={56} />
            <span className="tf-card__name">Rainbow-rung trail</span>
            <span className="tf-card__sub">{rungOpen ? (picks.trail === RUNG_TRAIL ? 'Picked' : 'Tap to pick') : <CenturyLock unlock={TRAIL_UNLOCK} />}</span>
          </button>
        </li>
      </ul>
    </section>
  );
}
