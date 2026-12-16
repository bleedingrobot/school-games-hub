/**
 * Claw looks, the Shop's second tab (the Claw Workshop of docs/DIAMOND-PLAN.md, section 3.5): looks-only upgrades in
 * 6 slots, the special of the week first, earned ones showing how to win them, "try it on" on a swinging claw, then buy
 * and wear. The Shop page (Pages.tsx) holds the heading and the coins.
 */
import { useRef, useState } from 'react';
import { SLOTS, type Slot, type WorkshopItem } from '../../../shared/diamond/config';
import type { Player } from '../../../shared/diamond/progress';
import { canBuy, priceOf, weekNumber, weeklySpecial } from '../../../shared/diamond/workshop';
import { WORKSHOP_ITEMS } from '../../../shared/diamond/workshopItems';
import { nzDate } from '../../../shared/diamond/progress';
import { drawClaw, drawNugget, drawRope } from './art/draw';
import { drawItem, drawRig } from './art/items';
import { useCenturyDays, CenturyLock } from '../../century/unlocks';
import { centuryUnlock, hasUnlock } from '../../../shared/century/unlocks';
import { CENTURY_LOOKS, centuryWorn } from './centuryLooks';
import { Sprite } from './Sprite';

const SLOT_NAME: Record<Slot, string> = { head: 'Claw heads', rope: 'Ropes', trail: 'Trails', catch: 'Catch effects', winch: 'Winches', hat: 'Hats for Nugget' };
const RARITY_NAME = { common: 'Common', cool: 'Cool', epic: 'Epic', legendary: 'Legendary' } as const;
const HOW_TO_WIN: Record<string, string> = {
  diamond_found: 'Win it by catching the Heart Diamond.',
  diamond_stars: 'Win it with 3 stars on every level.',
  diamond_kinds: 'Win it by catching every kind of gem.',
  diamond_grips: 'Win it by holding on to 10 slipping gems.',
  diamond_boss_mole: 'Win it by beating Grumble the Giant Mole.',
  diamond_boss_worm: 'Win it by beating Queen Wriggla, the cave worm.',
  diamond_boss_dragon: 'Win it by beating Old Bonejaw, the fossil dragon.',
  diamond_boss_king: 'Win it by beating the Meteor Mole King.',
};

export function ClawLooks({
  player,
  now,
  still,
  onBuy,
  onWear,
  century,
  onCentury,
}: {
  player: Player;
  now: Date;
  still: boolean;
  onBuy: (id: string) => void;
  onWear: (slot: Slot, id: string | null) => void;
  /** Century Club looks worn (kept on this device) and the way to change them. */
  century: string[];
  onCentury: (ids: string[]) => void;
}) {
  const days = useCenturyDays();
  const week = weekNumber(nzDate(now));
  const special = weeklySpecial(week);
  const [slot, setSlot] = useState<Slot>(special.slot);
  const [trying, setTrying] = useState<WorkshopItem | null>(null);
  const trail = useRef<[number, number][]>([]);
  const base = centuryWorn(player.worn, century, days);
  const worn = trying ? { ...base, [trying.slot]: trying.id } : base;
  const items = WORKSHOP_ITEMS.filter((it) => it.slot === slot).sort((a, b) => (a.id === special.id ? -1 : b.id === special.id ? 1 : 0));

  const card = (it: WorkshopItem, isSpecial: boolean) => {
    const owned = player.owned.includes(it.id);
    const wearing = player.worn[it.slot] === it.id;
    const price = priceOf(it, week);
    const check = canBuy(player, it.id, now);
    return (
      <li key={`${isSpecial ? 's-' : ''}${it.id}`} className={`dd-item dd-item--${it.rarity}${isSpecial ? ' dd-item--special' : ''}`}>
        <Sprite size={64} className="dd-item__icon" draw={(c, t) => drawItem(c, it, t)} />
        <div className="dd-item__body">
          <h3 className="dd-item__name">{it.name}</h3>
          <p className="dd-item__meta">
            <span className={`dd-rarity dd-rarity--${it.rarity}`}>{RARITY_NAME[it.rarity]}</span>
            {isSpecial && <span className="dd-chip dd-chip--gold">Special this week</span>}
          </p>
          {it.earnedBy && !owned ? (
            <p className="dd-item__how">{it.earnedBy === 'diamond_monster_kinds' ? `Win it by catching ${it.needs} different monsters in the Monster Dig.` : it.earnedBy === 'diamond_fossil_skeletons' ? `Win it by finishing ${it.needs} skeletons in the Fossil Museum.` : it.earnedBy === 'diamond_space_kinds' ? `Win it by finding ${it.needs} kinds of space find for the Star Chart.` : HOW_TO_WIN[it.earnedBy]}</p>
          ) : owned ? (
            <p className="dd-item__how">{wearing ? 'You’re wearing it.' : 'Yours.'}</p>
          ) : (
            <p className="dd-item__how">
              You have {player.coins}. {it.name} {price}.{' '}
              {check.ok ? `You’ll have ${player.coins - price} left.` : `You need ${price - player.coins} more.`}
            </p>
          )}
          <div className="dd-row">
            <button type="button" className="button button--light-outline dd-btn dd-btn--small" onClick={() => setTrying(trying?.id === it.id ? null : it)} aria-pressed={trying?.id === it.id}>
              {trying?.id === it.id ? 'Take it off' : 'Try it on'}
            </button>
            {!owned && !it.earnedBy && (
              <button type="button" className="button button--primary dd-btn dd-btn--small" disabled={!check.ok} onClick={() => { onBuy(it.id); setTrying(null); }}>
                Buy for {price}
              </button>
            )}
            {owned && !wearing && <button type="button" className="button button--primary dd-btn dd-btn--small" onClick={() => onWear(it.slot, it.id)}>Wear it</button>}
            {owned && wearing && <button type="button" className="button button--light dd-btn dd-btn--small" onClick={() => onWear(it.slot, null)}>Take off</button>}
          </div>
        </div>
      </li>
    );
  };

  return (
    <>
      <p className="dd-soft">Silly looks for your claw. They only change how it looks, never how it digs. Kept for good, even after New Season.</p>
      <section className="dd-century" aria-label="Century Club looks">
        <h3 className="dd-item__name">Century Club looks</h3>
        <p className="dd-soft dd-small">Free, never sold. Win them by doing your daily 100.</p>
        <ul className="dd-list">
          {CENTURY_LOOKS.map((id) => {
            const u = centuryUnlock(id);
            if (!u) return null;
            const open = hasUnlock(id, days ?? 0);
            const on = open && century.includes(id);
            return (
              <li key={id} className="dd-item dd-item--legendary">
                <Sprite size={64} className="dd-item__icon" draw={(c, t) => centuryIcon(c, id, t)} />
                <div className="dd-item__body">
                  <h3 className="dd-item__name">{u.name}</h3>
                  {open ? (
                    <div className="dd-row">
                      <button type="button" className={`button ${on ? 'button--light' : 'button--primary'} dd-btn dd-btn--small`} aria-pressed={on} onClick={() => onCentury(on ? century.filter((x) => x !== id) : [...century, id])}>
                        {on ? 'Take off' : 'Wear it'}
                      </button>
                    </div>
                  ) : (
                    <CenturyLock unlock={id} />
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>
      <div className="dd-ws">
        <div className="dd-ws__try">
          <Sprite size={190} box={200} draw={(c, t) => drawRig(c, worn, t, still, trail.current)} animate label={trying ? `Trying on ${trying.name}` : 'Your claw as it is now'} />
          <p className="dd-soft dd-small" aria-live="polite">{trying ? `Trying on: ${trying.name}` : 'Tap “Try it on” to see an upgrade here.'}</p>
          <ul className="dd-list dd-list--special" aria-label="Special of the week">{card(special, true)}</ul>
        </div>
        <div className="dd-ws__shop">
          <div className="dd-tabs" role="group" aria-label="Kinds of upgrade">
            {SLOTS.map((sl) => (
              <button key={sl} type="button" className={`dd-tab${slot === sl ? ' is-on' : ''}`} aria-pressed={slot === sl} onClick={() => setSlot(sl)}>
                {SLOT_NAME[sl]}
              </button>
            ))}
          </div>
          <ul className="dd-list" aria-label={SLOT_NAME[slot]}>{items.filter((it) => it.id !== special.id).map((it) => card(it, false))}</ul>
        </div>
      </div>
    </>
  );
}

/** A Century Club look's icon in a 100-unit box: its painting if there is one, else drawn. */
function centuryIcon(ctx: CanvasRenderingContext2D, id: string, time: number) {
  if (id === 'diamond-party-hat') {
    drawNugget(ctx, 44, 94, 80, 'century-party-hat', 'stand', time, true);
    return;
  }
  drawRope(ctx, 50, 0, 50, 72, 'century-ladder-rope', time, true);
  drawClaw(ctx, 50, 72, 0, false, undefined, 26);
}
