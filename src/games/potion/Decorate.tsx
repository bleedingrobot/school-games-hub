/**
 * Moonstone decorations (docs/POTION-DECOR-PLAN.md, stage D.2): what the pupil has bought, standing in the workshop, and the
 * Decorate panel to buy, hide and show them. Spending moonstones never slows the shop (James, 1 Dec 2026): speed comes from
 * moonstones EARNED (shop.stones), and buying only lowers moonstones TO SPEND (stonesToSpend).
 */
import { useEffect, useRef, useState } from 'react';
import { DECOR, FRONTS, SHOP_SPELLS, SPELL_LATE_SHOP, STONE_BONUS } from '../../../shared/potion/config';
import { coinWords, decorOnSale, nextSpell, spellLevel, stonesToSpend, type Shop } from '../../../shared/potion/engine';
import { CenturyLock } from '../../century/unlocks';
import { hasUnlock } from '../../../shared/century/unlocks';
import { DecorArt, frontBack, LanternArt, MoonstoneArt, TOWER_BACK_SMALL } from './art';
import { LANTERN, TOWER } from './looks';

/**
 * Where each decoration stands in the workshop painting: x and y (its feet) as % of the painting, h its height as % of the
 * painting's width. The same numbers work on upright screens (CSS places them by the painting's own width there), so the
 * room only needs one table. `flat` lies on the floor; `drift` floats about; `burn` cycles its colours (rainbow fire).
 * The golden cauldron isn't here: it turns the big cauldron gold.
 */
const DECOR_SPOTS: Record<string, { x: number; y: number; h: number; look?: 'flat' | 'drift' | 'burn' | 'sky' }> = {
  nightsky: { x: 50, y: 15, h: 30, look: 'sky' },
  lanterns: { x: 50, y: 21, h: 9 },
  chandelier: { x: 50, y: 31, h: 6 },
  owl: { x: 41.5, y: 38, h: 3.6 },
  jelly: { x: 17, y: 53, h: 3 },
  books: { x: 41, y: 33, h: 4.5, look: 'drift' },
  starmap: { x: 60, y: 31, h: 4.6 },
  clock: { x: 50, y: 37.5, h: 3.4 },
  rainbowfire: { x: 50, y: 59, h: 5.5, look: 'burn' },
  dragon: { x: 41, y: 65, h: 5.5 },
  cushion: { x: 38.5, y: 70, h: 4 },
  fountain: { x: 61, y: 74, h: 6 },
  broom: { x: 73, y: 70, h: 8 },
  rug: { x: 50, y: 100, h: 20, look: 'flat' },
  fireflies: { x: 32, y: 42, h: 4, look: 'drift' },
  phoenix: { x: 4.5, y: 40, h: 6 }, // far left wall, above the herb garden
  treasure: { x: 70, y: 97, h: 6.5 }, // front right of the floor
  wishstar: { x: 30, y: 15, h: 5, look: 'drift' }, // under the ceiling, between the moon brewery and the lanterns
  // Event decorations (docs/plans/potion-more/PLAN.md)
  sandcastle: { x: 82, y: 96, h: 6 },
  matarikistars: { x: 70, y: 13, h: 6, look: 'drift' },
  blossomtree: { x: 90, y: 76, h: 14 },
};

/** The decorations the pupil owns and hasn't hidden, in the room. `fresh` sparkles as it moves in. */
export function RoomDecor({ shop, fresh, lantern }: { shop: Shop; fresh: string | null; lantern?: boolean }) {
  return (
    <>
      {/* The Century Club Hundred Lantern: a look, so it isn't in the shop save. */}
      {lantern && (
        <span className="ps-decor ps-decor--century" data-look="drift" style={{ ['--x' as string]: 29, ['--y' as string]: 27, ['--h' as string]: 6 }} aria-hidden="true">
          <LanternArt size={160} />
        </span>
      )}
      {shop.decor.filter((id) => !shop.hidden.includes(id) && DECOR_SPOTS[id]).map((id) => {
        const s = DECOR_SPOTS[id];
        const style = { ['--x' as string]: s.x, ['--y' as string]: s.y, ['--h' as string]: s.h };
        return (
          <span key={id} className={`ps-decor${fresh === id ? ' ps-decor--new' : ''}`} data-look={s.look} style={style} aria-hidden="true">
            <DecorArt id={id} size={160} />
            {id === 'fireflies' && <span className="ps-decor__twin"><DecorArt id={id} size={160} /></span>}
          </span>
        );
      })}
    </>
  );
}

export interface DecoratePanelProps {
  shop: Shop;
  onBuy: (id: string) => void;
  onHide: (id: string, on: boolean) => void;
  /** Buy a shop front (and move in). */
  onBuyFront: (id: string) => void;
  /** Move into a shop front already owned. */
  onShowFront: (id: string) => void;
  /** Buys a spell's next level. */
  onSpell: (id: string) => void;
  onClose: () => void;
  /** Century Club looks (free, local): the pupil's daily-100 days, which are switched on, and a switch. */
  days: number | null;
  worn: (id: string) => boolean;
  onLook: (id: string) => void;
  /** Shown as a tab of the Workshop: no box, header or Escape key of its own. */
  embedded?: boolean;
  /** Things already looked at (see newToBuy): the Shop fronts dot shows only for a new one. */
  seen?: readonly string[];
  /** In the Workshop, decorations, shop fronts and spells are tabs of their own (James, 20 Dec 2026 NZ): show just this one. */
  only?: 'decor' | 'fronts' | 'spells';
}

/** The Decorate panel: moonstones earned and to spend, and a card for each decoration. */
export function DecoratePanel({ shop, onBuy, onHide, onBuyFront, onShowFront, onSpell, onClose, days, worn, onLook, embedded, seen, only }: DecoratePanelProps) {
  const spend = stonesToSpend(shop);
  const [picked, setTab] = useState<'decor' | 'fronts' | 'spells'>('decor');
  const tab = only ?? picked;
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => closeRef.current?.focus(), []);
  useEffect(() => {
    if (embedded) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose, embedded]);
  const body = (
    <>
        <p className="ps-decorate__stones">
          <MoonstoneArt size={28} />
          <span><b>{shop.stones}</b> moonstones earned: everything {Math.round(shop.stones * STONE_BONUS * 100)}% faster</span>
          <span className="ps-decorate__spend"><b>{spend}</b> to spend</span>
        </p>
        <p className="ps-decorate__note">Spending moonstones never slows your shop. Your speed comes from every moonstone you’ve earned.</p>
        {!only && <div className="ps-decorate__tabs" role="tablist" aria-label="What to buy">
          <button type="button" role="tab" aria-selected={tab === 'decor'} className="ps-tab" onClick={() => setTab('decor')}>Decorations</button>
          <button type="button" role="tab" aria-selected={tab === 'fronts'} className="ps-tab" onClick={() => setTab('fronts')}>
            Shop fronts{newToBuy(shop, seen ?? []).some((id) => id.startsWith('front:')) && <span className="ps-dot" aria-hidden="true" />}
          </button>
          <button type="button" role="tab" aria-selected={tab === 'spells'} className="ps-tab" onClick={() => setTab('spells')}>Spells</button>
        </div>}
        {tab === 'spells' ? (
          <ul className="ps-decorate__grid ps-decorate__grid--spells">
            {SHOP_SPELLS.map((sp) => {
              const level = spellLevel(shop, sp.id);
              const next = nextSpell(shop, sp.id);
              const short = next ? next.cost - spend : 0;
              return (
                <li key={sp.id} className="ps-dcard ps-scard" data-owned={level > 0 || undefined}>
                  <span className="ps-dcard__art ps-scard__art" aria-hidden="true">{SPELL_ICONS[sp.id]}</span>
                  <b className="ps-dcard__name">{sp.name}{sp.costs.length > 1 ? ` (${level}/${sp.costs.length})` : ''}</b>
                  <small className="ps-scard__does">{level > 0 ? sp.levels[level - 1] : sp.levels[0]}</small>
                  {next && level > 0 && <small className="ps-scard__next">Next: {sp.levels[next.level - 1]}</small>}
                  {!next ? (
                    <small className="ps-dcard__owned">All yours</small>
                  ) : next.locked ? (
                    <small className="ps-scard__next">🔒 More ranks from Shop {SPELL_LATE_SHOP}</small>
                  ) : short > 0 ? (
                    <button type="button" className="ps-btn ps-btn--small" disabled aria-label={`${sp.name}: ${next.cost} moonstones, you need ${short} more`}>
                      <MoonstoneArt size={16} /> {coinWords(next.cost)} · need {coinWords(short)} more
                    </button>
                  ) : (
                    <button type="button" className="ps-btn ps-btn--buy ps-btn--small" onClick={() => onSpell(sp.id)} aria-label={`Buy the ${sp.name.toLowerCase()} for ${next.cost} moonstones`}>
                      <MoonstoneArt size={16} /> {level > 0 ? 'Upgrade' : 'Buy'} · {coinWords(next.cost)}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        ) : tab === 'fronts' ? (
          <ul className="ps-decorate__grid ps-decorate__grid--fronts">
            {FRONTS.map((f) => {
              const owned = f.cost === 0 || shop.fronts.includes(f.id);
              const here = shop.front === f.id;
              const short = f.cost - spend;
              const pic = frontBack(f.id).small;
              return (
                <li key={f.id} className="ps-dcard ps-fcard" data-owned={owned || undefined} data-here={here || undefined}>
                  <span className="ps-fcard__art" style={pic ? { backgroundImage: `url(${pic})` } : undefined} aria-hidden="true" />
                  <b className="ps-dcard__name">{f.name}</b>
                  {here ? (
                    <small className="ps-fcard__here">Your shop now</small>
                  ) : owned ? (
                    <button type="button" className="ps-btn ps-btn--small" onClick={() => onShowFront(f.id)}>Move in</button>
                  ) : short > 0 ? (
                    <button type="button" className="ps-btn ps-btn--small" disabled aria-label={`${f.name}: ${f.cost} moonstones, you need ${short} more`}>
                      <MoonstoneArt size={16} /> {coinWords(f.cost)} · need {coinWords(short)} more
                    </button>
                  ) : (
                    <button type="button" className="ps-btn ps-btn--buy ps-btn--small" onClick={() => onBuyFront(f.id)} aria-label={`Buy the ${f.name.toLowerCase()} for ${f.cost} moonstones`}>
                      <MoonstoneArt size={16} /> Buy · {coinWords(f.cost)}
                    </button>
                  )}
                </li>
              );
            })}
            {/* Century Club shop front: free, never sold, locked until the daily-100 days are done. */}
            <li className="ps-dcard ps-fcard" data-here={worn(TOWER) || undefined}>
              <span className="ps-fcard__art ps-fcard__art--tower" style={TOWER_BACK_SMALL ? { backgroundImage: `url(${TOWER_BACK_SMALL})` } : undefined} aria-hidden="true" />
              <b className="ps-dcard__name">Ladder Tower</b>
              {hasUnlock(TOWER, days ?? 0) ? (
                <button type="button" className="ps-btn ps-btn--small" aria-pressed={worn(TOWER)} onClick={() => onLook(TOWER)}>
                  {worn(TOWER) ? 'Move out' : 'Move in'}
                </button>
              ) : <CenturyLock unlock={TOWER} />}
            </li>
          </ul>
        ) : (
        <ul className="ps-decorate__grid">
          {DECOR.map((d) => {
            const owned = shop.decor.includes(d.id);
            const hidden = shop.hidden.includes(d.id);
            const short = d.cost - spend;
            // Event decorations (docs/plans/potion-more/PLAN.md) are only on sale in their months.
            if (!owned && !decorOnSale(d, shop.at)) {
              return (
                <li key={d.id} className="ps-dcard" data-event>
                  <span className="ps-dcard__art"><DecorArt id={d.id} size={72} /></span>
                  <b className="ps-dcard__name">{d.name}</b>
                  <small>🎉 Event: on sale in {(d.months ?? []).map((m) => MONTHS[m - 1]).join(' and ')}</small>
                </li>
              );
            }
            return (
              <li key={d.id} className="ps-dcard" data-owned={owned || undefined}>
                <span className="ps-dcard__art"><DecorArt id={d.id} size={72} /></span>
                <b className="ps-dcard__name">{d.name}</b>
                {owned ? (
                  <span className="ps-dcard__owned">
                    <small>{hidden ? 'Hidden' : 'In your shop'}</small>
                    <button type="button" className="ps-btn ps-btn--small" onClick={() => onHide(d.id, !hidden)} aria-label={`${hidden ? 'Show' : 'Hide'} the ${d.name.toLowerCase()}`}>
                      {hidden ? 'Show' : 'Hide'}
                    </button>
                  </span>
                ) : short > 0 ? (
                  <button type="button" className="ps-btn ps-btn--small" disabled aria-label={`${d.name}: ${d.cost} moonstones, you need ${short} more`}>
                    <MoonstoneArt size={16} /> {coinWords(d.cost)} · need {coinWords(short)} more
                  </button>
                ) : (
                  <button type="button" className="ps-btn ps-btn--buy ps-btn--small" onClick={() => onBuy(d.id)} aria-label={`Buy the ${d.name.toLowerCase()} for ${d.cost} moonstones`}>
                    <MoonstoneArt size={16} /> Buy · {coinWords(d.cost)}
                  </button>
                )}
              </li>
            );
          })}
          <li className="ps-dcard" data-owned={worn(LANTERN) || undefined}>
            <span className="ps-dcard__art"><LanternArt size={72} /></span>
            <b className="ps-dcard__name">Hundred Lantern</b>
            {hasUnlock(LANTERN, days ?? 0) ? (
              <button type="button" className="ps-btn ps-btn--small" aria-pressed={worn(LANTERN)} onClick={() => onLook(LANTERN)}>
                {worn(LANTERN) ? 'Hide' : 'Show'}
              </button>
            ) : <CenturyLock unlock={LANTERN} />}
          </li>
        </ul>
        )}
    </>
  );
  // Inside the Workshop (James, 14 Dec 2026 NZ: "merge the decorate menu into the workshop menu").
  if (embedded) return body;
  return (
    <div className="ps-confirmbox" role="dialog" aria-modal="true" aria-labelledby="ps-decor-h" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="ps-decorate">
        <header className="ps-decorate__top">
          <h2 id="ps-decor-h" className="ps-h2">Decorate your shop</h2>
          <button type="button" className="ps-btn ps-btn--small" ref={closeRef} onClick={onClose}>Done</button>
        </header>
        {body}
      </section>
    </div>
  );
}

/** Is there a shop front the pupil can buy now? */
export const canBuyFront = (shop: Shop): boolean => FRONTS.some((f) => f.cost > 0 && !shop.fronts.includes(f.id) && f.cost <= stonesToSpend(shop));

/** Is there a decoration or shop front the pupil can buy now? */
export const canDecorate = (shop: Shop): boolean =>
  DECOR.some((d) => !shop.decor.includes(d.id) && d.cost <= stonesToSpend(shop) && decorOnSale(d, shop.at)) || canBuyFront(shop);

/** Ids of the decorations and shop fronts the pupil could buy now. */
export const decorToBuy = (shop: Shop): string[] => [
  ...DECOR.filter((d) => !shop.decor.includes(d.id) && d.cost <= stonesToSpend(shop) && decorOnSale(d, shop.at)).map((d) => d.id),
  ...FRONTS.filter((f) => f.cost > 0 && !shop.fronts.includes(f.id) && f.cost <= stonesToSpend(shop)).map((f) => `front:${f.id}`),
];

/** The gold dot on Decorate (and the Workshop button) only shows for something newly affordable: once the pupil has
 * looked at Decorate, things they chose not to buy stop lighting it up (James, 18 Dec 2026 NZ: "constantly shows"). */
export const newToBuy = (shop: Shop, seen: readonly string[]): string[] => decorToBuy(shop).filter((id) => !seen.includes(id));

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** Each spell's picture (an emoji for now). */
export const SPELL_ICONS: Record<string, string> = {
  slowmo: '🐌', frost: '❄️', burst: '💥', farsight: '🫧', crazytime: '⏰', clover: '🍀', call: '🔔', shine: '✨', shield: '🛡️', net: '🥅', longbrew: '⏳', longrush: '⚡', star: '🌟', quickhands: '👆', gamemaster: '🎲', nest: '🪺', gift: '🎁', hotstreak: '🔥',
};
