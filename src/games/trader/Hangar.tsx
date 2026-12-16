/**
 * The Hangar and the paint shop (docs/plans/trader-frontier/PLAN.md, A.1): ship types with badges and bars so pupils
 * know what each ship is good for, the ships kept in the Hangar (swap to fly one, or sell it), and the paint shop.
 */
import { useState } from 'react';
import { PAINTS, SHIPS, SHIP_NAME_PRICE, SHIP_TYPES, STRIPES, TRAILS, type ShipRule, type ShipType } from '../../../shared/trader/config';
import { TYPED_NAME_MAX } from '../../../shared/trader/names';
import type { QuestConfig } from '../../../shared/trader/quests';
import type { Action } from '../../../shared/trader/server';
import { storedValue, usedHolds, type StoredShip, type Trader } from '../../../shared/trader/state';
import { shipArt } from './art/paint';

const cr = (n: number): string => `${n.toLocaleString('en-NZ')} cr`;

/** 1 to 5 for each bar, from the ship's numbers. */
export function shipBars(s: ShipRule): { cargo: number; fight: number; speed: number; sneak: number } {
  const clamp = (n: number) => Math.max(1, Math.min(5, Math.round(n)));
  const fight = (s.weaponSlots * 35 * ((s.perks?.laserPct ?? 100) / 100) + s.shieldSlots * 20 + s.hull / 4) / 25;
  const speed = (s.fuelTank - 10) / 3.5 + (s.perks?.jumps ?? 0) + (10 - s.fuelTenths) / 6;
  const sneak = s.fleePct / 22 + (s.perks?.sneakPct ?? 0) / 25 - (s.perks?.bigTarget ? 1 : 0);
  return { cargo: clamp(s.holds / 20 + 0.5), fight: clamp(fight), speed: clamp(speed), sneak: clamp(sneak) };
}

export function TypeBadge({ ship }: { ship: number }) {
  const type = SHIP_TYPES[SHIPS[ship].type];
  return (
    <span className="st-typebadge" style={{ ['--tc' as string]: type.colour }} title={type.good}>
      {type.name}
    </span>
  );
}

export function ShipBars({ ship }: { ship: number }) {
  const bars = shipBars(SHIPS[ship]);
  const rows: [string, number][] = [['Cargo', bars.cargo], ['Fight', bars.fight], ['Speed', bars.speed], ['Sneak', bars.sneak]];
  return (
    <ul className="st-bars" aria-label={rows.map(([n, v]) => `${n} ${v} of 5`).join(', ')}>
      {rows.map(([name, v]) => (
        <li key={name}>
          <span className="st-bars__name">{name}</span>
          <span className="st-bars__track" aria-hidden="true">
            <span className="st-bars__fill" style={{ width: `${v * 20}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

/** What a ship type is good for, as a short list under the shipyard heading. */
export function TypeKey() {
  return (
    <ul className="st-typekey">
      {Object.entries(SHIP_TYPES).map(([id, t]) => (
        <li key={id}>
          <span className="st-typebadge" style={{ ['--tc' as string]: t.colour }}>{t.name}</span> {t.good}
        </li>
      ))}
    </ul>
  );
}

export function HangarSection({ t, yard, busy, onAct }: { t: Trader; yard: boolean; busy: boolean; onAct: (action: Action, done: string) => void }) {
  const hangar = t.hangar ?? [];
  if (!hangar.length) {
    return (
      <>
        <h3 className="st-h3">Your Hangar</h3>
        <p className="st-sub">Buy a ship with "Keep" and your old one waits here, ready to swap back for the right job.</p>
      </>
    );
  }
  return (
    <>
      <h3 className="st-h3">Your Hangar ({hangar.length})</h3>
      <p className="st-sub">Pick the best ship for each trip. Swapping is free at any shipyard.</p>
      <ul className="st-ships" data-coach="hangar">
        {hangar.map((h: StoredShip, i) => {
          const s = SHIPS[h.ship];
          const room = s.holds + h.pods * 5;
          const fits = usedHolds(t) <= room;
          const why = !yard ? 'Swap at a shipyard' : !fits ? `Sell ${usedHolds(t) - room} cargo first` : '';
          return (
            <li key={`${h.ship}-${i}`} className="st-shipoffer">
              {shipArt(s.name, true) ? <img className="st-yardpaint" src={shipArt(s.name, true)} alt="" width={120} loading="lazy" decoding="async" /> : <span className="st-yardstand" aria-hidden="true">🚀</span>}
              <div>
                <strong>{h.looks?.name ? `${h.looks.name} (${s.name})` : s.name}</strong> <TypeBadge ship={h.ship} />
                <ShipBars ship={h.ship} />
                <div className="st-soft">Holds {room} · hull {h.hull} / {s.hull} · fuel {h.fuel}</div>
              </div>
              <div className="st-hangar-btns">
                <button type="button" className="st-btn st-btn--primary" disabled={busy || !!why} onClick={() => onAct({ type: 'swapShip', index: i }, `You now fly the ${s.name}. Your ${SHIPS[t.ship].name} is in the Hangar.`)}>
                  Fly this
                </button>
                {!s.alien && (
                  <button type="button" className="st-btn st-btn--small" disabled={busy || !yard} onClick={() => onAct({ type: 'sellShip', index: i }, `Sold the ${s.name} for ${cr(storedValue(h))}.`)}>
                    {storedValue(h) > 0 ? `Sell ${cr(storedValue(h))}` : 'Let it go'}
                  </button>
                )}
              </div>
              {why && <span className="st-soft st-why">{why}</span>}
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function PaintShop({ t, busy, onAct }: { t: Trader; busy: boolean; onAct: (action: Action, done: string) => void }) {
  const looks = t.looks ?? {};
  const [name, setName] = useState(looks.name ?? '');
  const paint = (part: 'paint' | 'stripe' | 'trail' | 'name', value: string, price: number, label: string) =>
    onAct({ type: 'paint', part, value }, price ? `${label} done (${cr(price)}).` : `${label} done.`);
  return (
    <>
      <h3 className="st-h3">Paint shop</h3>
      <p className="st-sub">Make your {SHIPS[t.ship].name} your own. Looks stay with this ship, even in the Hangar.</p>
      <div className="st-paint" role="group" aria-label="Paint colour">
        {PAINTS.map((p) => (
          <button key={p.id} type="button" className={`st-swatch ${looks.paint === p.id ? 'st-swatch--on' : ''}`} style={{ background: p.colour }} disabled={busy || looks.paint === p.id || p.price > t.credits} title={`${p.name} ${cr(p.price)}`} aria-label={`${p.name}, ${cr(p.price)}`} onClick={() => paint('paint', p.id, p.price, p.name)} />
        ))}
        {looks.paint && (
          <button type="button" className="st-btn st-btn--small" disabled={busy} onClick={() => paint('paint', '', 0, 'Paint taken off')}>
            Plain paint
          </button>
        )}
      </div>
      <div className="st-paint" role="group" aria-label="Stripe">
        {STRIPES.map((s) => (
          <button key={s.id} type="button" className={`st-chip ${(looks.stripe ?? 'none') === s.id ? 'st-chip--on' : ''}`} disabled={busy || (looks.stripe ?? 'none') === s.id || s.price > t.credits} onClick={() => paint('stripe', s.id, s.price, s.name)}>
            {s.name}{s.price ? ` ${cr(s.price)}` : ''}
          </button>
        ))}
      </div>
      <div className="st-paint" role="group" aria-label="Engine trail">
        {TRAILS.map((s) => (
          <button key={s.id} type="button" className={`st-chip ${(looks.trail ?? 'plain') === s.id ? 'st-chip--on' : ''}`} disabled={busy || (looks.trail ?? 'plain') === s.id || s.price > t.credits} onClick={() => paint('trail', s.id, s.price, `${s.name} trail`)}>
            {s.name} trail{s.price ? ` ${cr(s.price)}` : ''}
          </button>
        ))}
      </div>
      <form
        className="st-paint"
        onSubmit={(e) => {
          e.preventDefault();
          paint('name', name.trim(), name.trim() ? SHIP_NAME_PRICE : 0, name.trim() ? `Named "${name.trim()}"` : 'Name taken off');
        }}
      >
        <label className="st-soft" htmlFor="st-shipname">Name on the side</label>
        <input id="st-shipname" className="st-input" value={name} maxLength={TYPED_NAME_MAX} onChange={(e) => setName(e.target.value)} placeholder="Star Runner" />
        <button type="submit" className="st-btn st-btn--small" disabled={busy || name.trim() === (looks.name ?? '')}>
          {name.trim() ? `Paint it on (${cr(SHIP_NAME_PRICE)})` : 'Take it off'}
        </button>
      </form>
    </>
  );
}

/** The ship type that suits a quest best: pirates want a Fighter, big loads a Hauler, races and surveys a Scout. */
export function bestTypeFor(quest: Pick<QuestConfig, 'steps' | 'race'>): ShipType {
  const kinds = quest.steps.map((s) => s.kind);
  if (kinds.includes('pirate')) return 'fighter';
  if (kinds.includes('load') || quest.steps.some((s) => s.kind === 'buy-deliver' && (s.qty ?? 0) >= 10)) return 'hauler';
  if (quest.race || kinds.includes('explore') || kinds.filter((k) => k === 'checkpoint').length >= 3) return 'scout';
  return 'allrounder';
}

/** "Best ship: Fighter" for a quest card or the bounty board. */
export function BestShip({ type }: { type: ShipType }) {
  const t = SHIP_TYPES[type];
  return (
    <span className="st-bestship st-soft">
      Best ship: <span className="st-typebadge" style={{ ['--tc' as string]: t.colour }} title={t.good}>{t.name}</span>
    </span>
  );
}
