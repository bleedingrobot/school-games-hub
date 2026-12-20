/**
 * The Workshop panel (docs/plans/potion-more/PLAN.md, James 14 Dec 2026 NZ "do them all"): today's customer orders, the
 * pets growing up, the potion lab, the class cauldron and (from shop SUN_FROM) sunstone upgrades. Every rule is in
 * shared/potion/engine.ts; this only shows them and sends what the pupil picks.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CAULDRON_SECONDS, CUSTOMERS, LAB_BONUS, LAB_INGREDIENTS, LAB_POTIONS, PETS, PET_LEVELS, PET_LEVEL_BONUS, SUN_FROM, SUN_UPGRADES } from '../../../shared/potion/config';
import { coinWords, orderReady, ordersReady, labCost, labPotion, petLevel, secondsPrize, sunGain, sunLevel, weekId, type Shop } from '../../../shared/potion/engine';
import { nzDate } from '../../../shared/kit/dayArc';
import type { CauldronView } from '../../../shared/potion/handle';
import { customerArt, grownPetArt, petArt, potionArt, sunArt, uiArt } from './art';

export type WorkshopTab = 'orders' | 'decorate' | 'fronts' | 'spells' | 'pets' | 'lab' | 'cauldron' | 'sun';
type Tab = WorkshopTab;

export interface ExtrasProps {
  shop: Shop;
  cauldron: CauldronView | null;
  onMix: (a: number, b: number) => void;
  onSun: (id: string) => void;
  onClaim: () => void;
  /** A finished order's tip collected (its index in today's list). */
  onCollect: (i: number) => void;
  onClose: () => void;
  /** The Decorate panel showing just decorations, shop fronts or spells, for those three tabs. */
  decorate: (only: 'decor' | 'fronts' | 'spells') => ReactNode;
  /** A dot on the Decorate tab: a decoration newly affordable ... */
  decorateDot: boolean;
  /** ... and on the Shop fronts tab, a shop front. */
  frontsDot?: boolean;
  /** Told each tab the pupil opens (so Decorate's dot can stop once it's been looked at). */
  onTab?: (tab: WorkshopTab) => void;
  initialTab?: WorkshopTab;
}

/** A painting if there is one, else the emoji. */
function Pic({ src, emoji, size, alt = '' }: { src?: string; emoji: string; size: number; alt?: string }) {
  // Height fixed, width follows the picture (tall bottles stay tall), never wider than its card.
  return src ? <img className="ps-xpic" src={src} alt={alt} style={{ height: size }} /> : <span className="ps-xpic ps-xpic--emoji" style={{ fontSize: size * 0.7 }} aria-hidden="true">{emoji}</span>;
}

/** Orders still to finish today (for the dot on the button). */
export const ordersLeft = (shop: Shop): number => (shop.orders?.list ?? []).filter((o) => o.done < o.need).length;
export { ordersReady };

export function ExtrasPanel({ shop, cauldron, onMix, onSun, onClaim, onCollect, onClose, decorate, decorateDot, frontsDot, onTab, initialTab = 'orders' }: ExtrasProps) {
  const [tab, setTab] = useState<Tab>(initialTab);
  useEffect(() => onTab?.(tab), [tab]); // eslint-disable-line react-hooks/exhaustive-deps
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => closeRef.current?.focus(), []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);
  const tabs: [Tab, string][] = [['orders', '🧾 Orders'], ['decorate', '🌙 Decorate'], ['fronts', '🏰 Shop fronts'], ['spells', '🪄 Spells'], ['pets', '🐾 Pets'], ['lab', '⚗️ Lab'], ['cauldron', '🫕 Class cauldron'], ['sun', '☀️ Sunstones']];
  return (
    <div className="ps-confirmbox" role="dialog" aria-modal="true" aria-labelledby="ps-extras-h" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="ps-decorate ps-extras">
        <header className="ps-decorate__top">
          <h2 id="ps-extras-h" className="ps-h2">Workshop</h2>
          <button type="button" className="ps-btn ps-btn--small" ref={closeRef} onClick={onClose}>Done</button>
        </header>
        <div className="ps-decorate__tabs" role="tablist" aria-label="Workshop">
          {tabs.map(([id, words]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} className="ps-tab" onClick={() => setTab(id)}>
              {words}{id === 'orders' && ordersReady(shop) > 0 && <span className="ps-dot" aria-hidden="true" />}
              {id === 'decorate' && decorateDot && <span className="ps-dot" aria-hidden="true" />}
              {id === 'fronts' && frontsDot && <span className="ps-dot" aria-hidden="true" />}
              {id === 'cauldron' && cauldron && !cauldron.claimed && cauldron.filled >= cauldron.goal && <span className="ps-dot" aria-hidden="true" />}
            </button>
          ))}
        </div>
        {tab === 'orders' && <Orders shop={shop} onCollect={onCollect} />}
        {tab === 'decorate' && decorate('decor')}
        {tab === 'fronts' && decorate('fronts')}
        {tab === 'spells' && decorate('spells')}
        {tab === 'pets' && <Pets shop={shop} />}
        {tab === 'lab' && <Lab shop={shop} onMix={onMix} />}
        {tab === 'cauldron' && <Cauldron shop={shop} cauldron={cauldron} onClaim={onClaim} />}
        {tab === 'sun' && <Sun shop={shop} onSun={onSun} />}
      </section>
    </div>
  );
}

function Orders({ shop, onCollect }: { shop: Shop; onCollect: (i: number) => void }) {
  const list = shop.orders?.list ?? [];
  return (
    <>
      <p className="ps-decorate__note">Three customers come in each day. Every right answer works on the first order. Finish one, then tap it here to collect the customer’s tip. Special customers tip three times as much!</p>
      <ul className="ps-decorate__grid ps-xorders">
        {list.map((o, i) => {
          const c = CUSTOMERS[o.who];
          const p = LAB_POTIONS[o.potion];
          const done = o.done >= o.need;
          const ready = orderReady(o);
          return (
            <li key={i} className="ps-dcard ps-xorder" data-owned={o.paid || undefined} data-ready={ready || undefined} data-special={c.special || undefined}>
              <Pic src={customerArt(c.id)} emoji={c.emoji} size={72} />
              <b className="ps-dcard__name">{c.name}</b>
              <small>wants a {p.name.toLowerCase()}</small>
              <span className="ps-xbar" aria-hidden="true"><span style={{ width: `${(o.done / o.need) * 100}%` }} /></span>
              {ready ? (
                <button type="button" className="ps-btn ps-btn--buy ps-btn--small ps-xorder__collect" onClick={() => onCollect(i)}>
                  🪙 Collect {coinWords(secondsPrize(shop, o.tip))} coins
                </button>
              ) : (
                <small>{o.paid ? 'Tip collected 🪙' : `${o.done} of ${o.need} right answers`}</small>
              )}
              {!done && <small>Tip: {coinWords(secondsPrize(shop, o.tip))} coins{c.special ? ' ⭐' : ''}</small>}
            </li>
          );
        })}
      </ul>
    </>
  );
}

function Pets({ shop }: { shop: Shop }) {
  const any = shop.pets.some((n) => n > 0);
  return (
    <>
      <p className="ps-decorate__note">
        {any ? 'Your pets grow with every right answer.' : 'Hatch a Dragon egg to get a pet. Then it grows with every right answer.'} Each level makes your whole shop {Math.round(PET_LEVEL_BONUS * 100)}% faster, and at level {PET_LEVELS.length} a pet is fully grown.
      </p>
      <ul className="ps-decorate__grid">
        {PETS.map((p, i) => {
          const owned = shop.pets[i] > 0;
          const level = petLevel(shop, i);
          const next = PET_LEVELS[level];
          const xp = shop.petXp[i] ?? 0;
          const prev = level > 0 ? PET_LEVELS[level - 1] : 0;
          return (
            <li key={p.id} className="ps-dcard" data-owned={owned || undefined}>
              {owned ? <Pic src={level >= PET_LEVELS.length ? grownPetArt(p.id) : petArt(p.id)} emoji={p.emoji} size={72} alt={p.name} /> : <span className="ps-bcard__unknown" aria-hidden="true">?</span>}
              <b className="ps-dcard__name">{owned ? p.name : '???'}</b>
              {owned && (next !== undefined ? (
                <>
                  <small>Level {level} of {PET_LEVELS.length}</small>
                  <span className="ps-xbar" aria-hidden="true"><span style={{ width: `${((xp - prev) / (next - prev)) * 100}%` }} /></span>
                  <small>{next - xp} more right answers to level {level + 1}</small>
                </>
              ) : <small>🌟 Fully grown!</small>)}
            </li>
          );
        })}
      </ul>
    </>
  );
}

function Lab({ shop, onMix }: { shop: Shop; onMix: (a: number, b: number) => void }) {
  const [pick, setPick] = useState<number[]>([]);
  const found = shop.lab.filter((n) => n > 0).length;
  const cost = labCost(shop);
  const potion = pick.length === 2 ? labPotion(pick[0], pick[1]) : -1;
  const known = potion >= 0 && shop.lab[potion] > 0;
  const toggle = (i: number) => setPick((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i].slice(-2)));
  return (
    <>
      <p className="ps-decorate__note">
        Pick two ingredients and mix them to find a new potion. Every potion you find makes your whole shop {Math.round(LAB_BONUS * 100)}% faster, for good. <b>{found} of {LAB_POTIONS.length}</b> found.
      </p>
      <div className="ps-xlab">
        {LAB_INGREDIENTS.map((g, i) => (
          <button key={g.id} type="button" className="ps-btn ps-xlab__ing" aria-pressed={pick.includes(i)} onClick={() => toggle(i)}>
            <span aria-hidden="true">{g.emoji}</span> {g.name}
          </button>
        ))}
      </div>
      <p className="ps-xlab__mix">
        {pick.length < 2 ? (
          <small>Pick {2 - pick.length} more ingredient{pick.length === 1 ? '' : 's'}.</small>
        ) : known ? (
          <small>You know this one: {LAB_POTIONS[potion].name}. Try another pair!</small>
        ) : (
          <button type="button" className="ps-btn ps-btn--buy" disabled={shop.coins < cost} onClick={() => { onMix(pick[0], pick[1]); setPick([]); }}>
            Mix · {coinWords(cost)} coins
          </button>
        )}
      </p>
      <ul className="ps-book__grid">
        {LAB_POTIONS.map((p, i) => (
          <li key={p.id} className="ps-bcard" data-found={shop.lab[i] > 0 || undefined}>
            <span className="ps-bcard__art ps-xlab__art">{shop.lab[i] > 0 ? <Pic src={potionArt(p.id)} emoji="🧪" size={160} alt={p.name} /> : <span className="ps-bcard__unknown" aria-hidden="true">?</span>}</span>
            <b>{shop.lab[i] > 0 ? p.name : '???'}</b>
            {shop.lab[i] > 0 && <small>{LAB_INGREDIENTS[p.a].emoji} + {LAB_INGREDIENTS[p.b].emoji}</small>}
          </li>
        ))}
      </ul>
    </>
  );
}

function Cauldron({ shop, cauldron, onClaim }: { shop: Shop; cauldron: CauldronView | null; onClaim: () => void }) {
  if (!cauldron) return <p className="ps-decorate__note">The class cauldron needs a class. Ask your teacher to add you to one.</p>;
  const full = cauldron.filled >= cauldron.goal;
  return (
    <div className="ps-xcauldron">
      <Pic src={uiArt('classcauldron')} emoji="🫕" size={140} />
      <p className="ps-decorate__note">
        Your whole class fills this cauldron together. Every right answer anyone in your class gets this week adds a drop. Fill it by Sunday and everyone gets a prize: <b>{coinWords(secondsPrize(shop, CAULDRON_SECONDS))} coins</b> for you.
      </p>
      <span className="ps-xbar ps-xbar--big" aria-hidden="true"><span style={{ width: `${Math.min(100, (cauldron.filled / cauldron.goal) * 100)}%` }} /></span>
      <p><b>{cauldron.filled}</b> of {cauldron.goal} right answers this week. You put in <b>{shop.week.id === weekId(nzDate(new Date())) ? shop.week.right : 0}</b>.</p>
      {cauldron.claimed ? <p>✅ Prize taken this week. A new cauldron starts on Monday.</p> : full ? <button type="button" className="ps-btn ps-btn--buy" onClick={onClaim}>Take the prize!</button> : null}
    </div>
  );
}

function Sun({ shop, onSun }: { shop: Shop; onSun: (id: string) => void }) {
  const left = shop.sunstones - shop.sunSpent;
  const gain = sunGain(shop);
  return (
    <>
      <p className="ps-decorate__note ps-xsun">
        <Pic src={uiArt('sunstone')} emoji="☀️" size={40} />
        <span>
          From shop {SUN_FROM}, every new shop also brings sunstones. They buy upgrades that last for good.{' '}
          {gain > 0 ? <>Your next new shop brings <b>{gain}</b>.</> : <>You’re on shop {shop.shops + 1}: {SUN_FROM - shop.shops - 1} more new shops to go.</>}
          {' '}You have <b>{left}</b> to spend.
        </span>
      </p>
      <ul className="ps-decorate__grid ps-decorate__grid--spells">
        {SUN_UPGRADES.map((u) => {
          const level = sunLevel(shop, u.id);
          const cost = u.costs[level];
          return (
            <li key={u.id} className="ps-dcard ps-scard" data-owned={level > 0 || undefined}>
              <Pic src={sunArt(u.id)} emoji={u.emoji} size={56} />
              <b className="ps-dcard__name">{u.name}{u.costs.length > 1 ? ` (${level}/${u.costs.length})` : ''}</b>
              <small className="ps-scard__does">{u.each}{['sunfire', 'suncoin', 'sunmagic'].includes(u.id) ? ' each level' : ''}</small>
              {cost === undefined ? <small className="ps-dcard__owned">All yours</small> : (
                <button type="button" className="ps-btn ps-btn--buy ps-btn--small" disabled={left < cost} onClick={() => onSun(u.id)} aria-label={`${u.name}: ${cost} sunstones`}>
                  ☀️ {level > 0 ? 'Upgrade' : 'Buy'} · {cost}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
