/**
 * Rare bubbles and the Bubble Book (docs/plans/potion-bubbles/PLAN.md, James 3 Dec 2026). The server rolls them (after a
 * right answer) and keeps the book; this file only shows them: the rare bubble rising in the cauldron, the "new bubble!"
 * celebration, and the book itself. Each tier looks grander than the one before: more glow, then sparkles, a trail, light
 * rays, colour shifts and, at the very top, orbiting stars (potion.css, `.ps-rare[data-tier]`).
 */
import { useEffect, useRef } from 'react';
import { RARE_BUBBLES, RARE_STAY } from '../../../shared/potion/config';
import { bookCount, coinWords, rarePrize, type Shop } from '../../../shared/potion/engine';
import { prizeWords } from './words';

const FILES = import.meta.glob('./art/paint/bubbles/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

/** Each tier's own colour, for the drawn stand-in and its glow (same order as RARE_BUBBLES). */
export const BUBBLE_COLOURS = [
  '#b6f36a', '#7ff0d8', '#ff9ccf', '#ffd34d', '#ff8a7a', '#bfe8ff', '#ff6bd6', '#ff9a4d', '#6d8bff',
  '#c49cff', '#e6ecff', '#ff6fb8', '#ff5a1f', '#9a5dff', '#ffb347', '#ffc6f5', '#fff3b0',
];

/** What a tier's looks switch on (also read by the CSS through data- attributes). */
export const bubbleFx = (tier: number) => ({
  sparkle: tier >= 3,
  trail: tier >= 6,
  rays: tier >= 9,
  shift: tier >= 12,
  orbit: tier >= 15,
});

/** One rare bubble's picture: the painting if there is one, else a drawn glass bubble in its colour. */
export function BubbleArt({ tier, size }: { tier: number; size: number }) {
  const b = RARE_BUBBLES[tier];
  const src = b ? FILES[`./art/paint/bubbles/${b.id}.webp`] : undefined;
  const c = BUBBLE_COLOURS[tier] ?? '#fff';
  const fx = bubbleFx(tier);
  return (
    <span className="ps-rare" data-tier={tier} data-sparkle={fx.sparkle || undefined} data-trail={fx.trail || undefined} data-rays={fx.rays || undefined}
      data-shift={fx.shift || undefined} data-orbit={fx.orbit || undefined} style={{ ['--c' as string]: c, ['--t' as string]: tier, width: size, height: size }} aria-hidden="true">
      {fx.rays && <span className="ps-rare__rays" />}
      {src ? (
        <img className="ps-rare__img" src={src} width={size} height={size} alt="" draggable={false} />
      ) : (
        <span className="ps-rare__glass" />
      )}
      {fx.sparkle && <span className="ps-rare__sparks" />}
      {fx.orbit && <span className="ps-rare__orbit"><i /><i /><i /></span>}
    </span>
  );
}

/**
 * A rare bubble rising out of the cauldron over RARE_STAY seconds, then gone. `since`: seconds since it floated up (the
 * animation starts that far in, so a reload shows it where it should be). Its spot across the cauldron comes from its tier.
 */
export function RareBubbleButton({ tier, since, onPop, disabled }: { tier: number; since: number; onPop(): void; disabled: boolean }) {
  const b = RARE_BUBBLES[tier];
  const style = { ['--rt' as string]: tier, left: `${20 + ((tier * 37) % 55)}%`, animationDuration: `${RARE_STAY}s`, animationDelay: `${-since}s` };
  return (
    <button type="button" className="ps-bubble ps-bubble--rare" data-tier={tier} style={style} onClick={onPop} disabled={disabled}
      aria-label={`A rare bubble: the ${b.name}! Pop it for a maths question`}>
      <BubbleArt tier={tier} size={120} />
    </button>
  );
}

/** "A new bubble!" over the room: big, with its name and odds. Repeat finds get the small version. */
export function BubbleFound({ tier, first, onClose }: { tier: number; first: boolean; onClose(): void }) {
  const b = RARE_BUBBLES[tier];
  useEffect(() => {
    const t = window.setTimeout(onClose, first ? 6000 : 2600);
    return () => window.clearTimeout(t);
  }, [first, onClose]);
  return (
    <div className={`ps-found${first ? ' ps-found--first' : ''}`} data-tier={tier} role="status" onClick={onClose}>
      <BubbleArt tier={tier} size={first ? 200 : 96} />
      <p>
        {first && <b className="ps-found__new">New for your Bubble Book!</b>}
        <span className="ps-found__name">{b.name}</span>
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
        <ul className="ps-book__grid">
          {RARE_BUBBLES.map((b, i) => {
            const found = shop.found[i] ?? 0;
            return (
              <li key={b.id} className="ps-bcard" data-found={found > 0 || undefined}>
                <span className="ps-bcard__art">{found > 0 ? <BubbleArt tier={i} size={84} /> : <span className="ps-bcard__unknown" aria-hidden="true">?</span>}</span>
                <b>{found > 0 ? b.name : '???'}</b>
                <small>1 in {b.odds.toLocaleString('en-NZ')}</small>
                {found > 0 ? (
                  <small>Found {found === 1 ? 'once' : `${found} times`}{shop.foundOn[i] ? `, first on ${dayWords(shop.foundOn[i])}` : ''}</small>
                ) : (
                  <small>Prize: {prizeWords(b.seconds)} of coins (+{coinWords(rarePrize(shop, i))} now)</small>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

/** '2026-12-03' as "3 Dec 2026". */
function dayWords(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months[m - 1] ? `${d} ${months[m - 1]} ${y}` : day;
}
