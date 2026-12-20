/**
 * Rare bubbles and the Bubble Book (docs/plans/potion-bubbles/PLAN.md, James 3 Dec 2026). The server rolls them (after a
 * right answer) and keeps the book; this file only shows them: the rare bubble rising in the cauldron, the "new bubble!"
 * celebration, and the book itself. Each tier looks grander than the one before: more glow, then sparkles, a trail, light
 * rays, colour shifts and, at the very top, orbiting stars (potion.css, `.ps-rare[data-tier]`).
 */
import { useEffect, useRef } from 'react';
import { ALL_BUBBLES, RARE_BUBBLES, RARE_STAY, SEASONAL_BUBBLES, SHINY_FINDS, SHINY_TIMES } from '../../../shared/potion/config';
import { bookCount, coinWords, firstFoundOn, rarePrize, timesFound, type Shop } from '../../../shared/potion/engine';
import { charmWords, prizeWords, shopCharmWords } from './words';

const FILES = import.meta.glob('./art/paint/bubbles/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

/** Each tier's own colour, for the drawn stand-in and its glow (same order as RARE_BUBBLES). */
export const BUBBLE_COLOURS = [
  '#b6f36a', '#7ff0d8', '#ff9ccf', '#ffd34d', '#ff8a7a', '#bfe8ff', '#ff6bd6', '#ff9a4d', '#6d8bff',
  '#c49cff', '#e6ecff', '#ff6fb8', '#ff5a1f', '#9a5dff', '#ffb347', '#ffc6f5', '#fff3b0',
  // Seasonal: the Christmas bauble.
  '#e8283c',
];

/** What a tier's looks switch on (also read by the CSS through data- attributes). */
export const bubbleFx = (tier: number) =>
  tier >= RARE_BUBBLES.length
    ? { sparkle: true, trail: true, rays: false, shift: false, orbit: false }
    : { sparkle: tier >= 3, trail: tier >= 6, rays: tier >= 9, shift: tier >= 12, orbit: tier >= 15 };

/** One rare bubble's picture: the painting if there is one, else a drawn glass bubble in its colour. A shiny one sparkles gold. */
export function BubbleArt({ tier, size, shiny = false }: { tier: number; size: number; shiny?: boolean }) {
  const b = ALL_BUBBLES[tier];
  const src = b ? FILES[`./art/paint/bubbles/${b.id}.webp`] : undefined;
  const c = BUBBLE_COLOURS[tier] ?? '#fff';
  const fx = bubbleFx(tier);
  return (
    <span className="ps-rare" data-tier={tier} data-sparkle={fx.sparkle || undefined} data-trail={fx.trail || undefined} data-rays={fx.rays || undefined}
      data-shift={fx.shift || undefined} data-orbit={fx.orbit || undefined} data-shiny={shiny || undefined} style={{ ['--c' as string]: c, ['--t' as string]: tier, width: size, height: size }} aria-hidden="true">
      {fx.rays && <span className="ps-rare__rays" />}
      {src ? (
        <img className="ps-rare__img" src={src} width={size} height={size} alt="" draggable={false} />
      ) : (
        <span className="ps-rare__glass" />
      )}
      {fx.sparkle && <span className="ps-rare__sparks" />}
      {fx.orbit && <span className="ps-rare__orbit"><i /><i /><i /></span>}
      {shiny && <span className="ps-rare__shiny" />}
    </span>
  );
}

/**
 * A rare bubble rising out of the cauldron over RARE_STAY seconds, then gone. `since`: seconds since it floated up (the
 * animation starts that far in, so a reload shows it where it should be). Its spot across the cauldron comes from its tier.
 */
/** Where a waiting bubble stops in its rise: before the fade-out at 88% (ps-rare-rise in potion.css). */
const HOLD_AT = 0.85;
const HELD_AT = { animation: 'none', translate: '-0.5cqw -29.5cqh', opacity: 1 } as const;

export function RareBubbleButton({ tier, shiny = false, since, stay = RARE_STAY, frozen = false, netted = false, hold = false, onPop, tapsLeft = 0, disabled }: { tier: number; shiny?: boolean; since: number; stay?: number; frozen?: boolean; netted?: boolean; hold?: boolean; onPop(): void; tapsLeft?: number; disabled: boolean }) {
  const b = ALL_BUBBLES[tier];
  // A frozen one (frost spell) rises over the usual time then waits near the top; with the net ready (net spell) it waits
  // there too. `hold`: it stops at HOLD_AT of its rise, before the fade-out (it used to stop at the very end, where it is
  // see-through, so frozen and netted bubbles were invisible: James, 20 Dec 2026 NZ "never seen the net").
  const keep = frozen || netted || hold;
  const rise = frozen ? Math.min(stay, RARE_STAY) : stay;
  const stop = keep ? rise * HOLD_AT : rise;
  // Once it reaches its stop it stands still there (no animation: pausing one whose delay moves on each render left it
  // past its end, faded out). HELD_AT is ps-rare-rise at 85%, halfway from its 70% to its 100% frame.
  const held = keep && since >= stop - 0.1;
  const style = { ['--rt' as string]: tier, left: `${20 + ((tier * 37) % 55)}%`, ...(held ? HELD_AT : { animationDuration: `${rise}s`, animationDelay: `${-Math.min(since, rise - 0.05)}s` }) };
  return (
    <button type="button" className={`ps-bubble ps-bubble--rare${frozen ? ' ps-bubble--frozen' : ''}${netted ? ' ps-bubble--netted' : ''}`} data-tier={tier} data-taps={tapsLeft || undefined} style={style} onClick={onPop} disabled={disabled}
      aria-label={`A ${shiny ? 'shiny ' : ''}rare bubble: the ${b.name}${frozen ? ', frozen and waiting' : ''}${netted ? ', caught in your net' : ''}! Pop it for a maths question`}>
      <BubbleArt tier={tier} size={120} shiny={shiny} />
    </button>
  );
}

/** "A new bubble!" over the room: big, with its name and odds. Repeat finds get the small version. */
export function BubbleFound({ tier, first, shiny = false, onClose }: { tier: number; first: boolean; shiny?: boolean; onClose(): void }) {
  const b = ALL_BUBBLES[tier];
  useEffect(() => {
    const t = window.setTimeout(onClose, first ? 6000 : 2600);
    return () => window.clearTimeout(t);
  }, [first, onClose]);
  return (
    <div className={`ps-found${first ? ' ps-found--first' : ''}`} data-tier={tier} role="status" onClick={onClose}>
      <BubbleArt tier={tier} size={first || shiny ? 200 : 96} shiny={shiny} />
      <p>
        {first && <b className="ps-found__new">New for your Bubble Book!</b>}
        {shiny && <b className="ps-found__new">✨ A shiny one! {SHINY_TIMES} times the prize!</b>}
        <span className="ps-found__name">{shiny ? `Shiny ${b.name}` : b.name}</span>
        <small>1 in {b.odds.toLocaleString('en-NZ')} · answer right for its big prize!</small>
      </p>
    </div>
  );
}

/** The Bubble Book: every rare bubble, found ones painted with their count and first day, the rest as "???". */
export function BubbleBook({ shop, onClose }: { shop: Shop; onClose(): void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { closeRef.current?.focus(); }, []);
  const n = bookCount(shop);
  return (
    <div className="ps-confirmbox" role="dialog" aria-modal="true" aria-labelledby="ps-book-h" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="ps-decorate ps-book">
        <header className="ps-decorate__top">
          <h2 id="ps-book-h" className="ps-h2">Bubble Book</h2>
          <button type="button" className="ps-btn ps-btn--small" ref={closeRef} onClick={onClose}>Done</button>
        </header>
        <p className="ps-decorate__note">
          <b>{n} of {RARE_BUBBLES.length}</b> found. Now and then a rare bubble floats up out of the cauldron. Pop it before it drifts away to keep it here, then answer its question right for a big prize.
        </p>
        <p className="ps-decorate__note ps-book__charms">
          <b>Charms:</b> every rare bubble you find gives your shop a lasting charm, and they add up (a shiny one counts {SHINY_FINDS} times). Your charms make every maker <b>{shopCharmWords(shop)}</b> faster.
        </p>
        <ul className="ps-book__grid">{RARE_BUBBLES.map((b, i) => <BookCard key={b.id} shop={shop} tier={i} />)}</ul>
        <h3 className="ps-book__h3">Seasonal bubbles</h3>
        <p className="ps-decorate__note">These only float up at their time of year. Shiny bubbles (about 1 in 20 rare ones) sparkle gold and pay {SHINY_TIMES} times the prize.</p>
        <ul className="ps-book__grid">
          {SEASONAL_BUBBLES.map((b, j) => <BookCard key={b.id} shop={shop} tier={RARE_BUBBLES.length + j} when={monthWords(b.months)} />)}
        </ul>
      </section>
    </div>
  );
}

/** One page of the Bubble Book: found ones painted with their count, first day and shiny count; the rest as "???". */
function BookCard({ shop, tier, when }: { shop: Shop; tier: number; when?: string }) {
  const b = ALL_BUBBLES[tier];
  const found = timesFound(shop, tier);
  const shiny = shop.shiny[tier] ?? 0;
  const on = firstFoundOn(shop, tier);
  const charm = charmWords(shop, tier);
  return (
    <li className="ps-bcard" data-found={found > 0 || undefined} data-shiny={shiny > 0 || undefined}>
      <span className="ps-bcard__art">{found > 0 ? <BubbleArt tier={tier} size={84} shiny={shiny > 0} /> : <span className="ps-bcard__unknown" aria-hidden="true">?</span>}</span>
      <b>{found > 0 ? b.name : '???'}</b>
      <small>{when ? `${when} only · ` : ''}1 in {b.odds.toLocaleString('en-NZ')}</small>
      {found > 0 ? (
        <small>Found {found === 1 ? 'once' : `${found} times`}{on ? `, first on ${dayWords(on)}` : ''}</small>
      ) : (
        <small>Prize: {prizeWords(b.seconds)} of coins (+{coinWords(rarePrize(shop, tier))} now)</small>
      )}
      {shiny > 0 && <small className="ps-bcard__shiny">✨ Shiny × {shiny}</small>}
      {charm && <small className="ps-bcard__charm">🔮 Charm: {charm.each}{found > 0 ? ` (now ${charm.now})` : ''}</small>}
    </li>
  );
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const monthWords = (months: readonly number[]): string => months.map((m) => MONTHS[m - 1]).join(' and ');

/** '2026-12-03' as "3 Dec 2026". */
function dayWords(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months[m - 1] ? `${d} ${months[m - 1]} ${y}` : day;
}
