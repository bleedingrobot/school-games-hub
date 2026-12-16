/**
 * The Rift on screen (B.4, docs/plans/trader-frontier/PLAN.md): the Rift planet the ship is at (Glim markets, the Glim
 * Elder, the Resistance base), hops to the others, the way home; and in the galaxy, the rift gate, the alien crate and
 * the refugee convoy.
 */
import type { Galaxy } from '../../../shared/trader/galaxy';
import { arrived, riftGate, type Invasion } from '../../../shared/trader/invasion';
import { ALIEN_BOUNTIES, ALIEN_GOODS, ALIEN_HOLD, GLIM_DELIVERIES, RIFT_FUEL, RIFT_PLANETS, TRANSLATOR_PRICE, alienSellPrice, riftPrices } from '../../../shared/trader/rift';
import type { Action } from '../../../shared/trader/server';
import type { Trader } from '../../../shared/trader/state';
import { invasionArt } from './art/paint';

const cr = (n: number): string => `${n.toLocaleString('en-NZ')} cr`;
type Act = (action: Action, done: string) => void;

const crateOf = (inv: Invasion): number[] => inv.alienCargo ?? ALIEN_GOODS.map(() => 0);

/** The Rift planet the ship is at, and where it can hop. Shown in place of the market while in the Rift. */
export function RiftPanel({ inv, t, drones, busy, onAct }: { inv: Invasion; t: Trader; drones: number; busy: boolean; onAct: Act }) {
  const at = inv.rift ?? 0;
  const p = RIFT_PLANETS[at];
  const crate = crateOf(inv);
  const used = crate.reduce((a, b) => a + b, 0);
  const prices = riftPrices(at, t.jumpNo);
  const art = invasionArt(`rift-${at}`);
  return (
    <section className="st-panel st-rift" aria-labelledby="st-rift-h">
      <h2 id="st-rift-h" className="st-h">{p.emoji} {p.name} <span className="st-soft">(in the Rift)</span></h2>
      {art ? <img className="st-alien__pic" src={art} alt="" width={320} height={180} decoding="async" /> : null}
      <p className="st-sub">{p.rule}</p>
      <p className="st-sub">👽 Alien crate: {ALIEN_GOODS.map((g, i) => `${g.emoji} ${crate[i]} ${g.name}`).join(' · ')} ({used} of {ALIEN_HOLD})</p>

      {p.sells !== undefined && (
        <div className="st-rift__box">
          <h3>Glim market</h3>
          {!inv.translator ? <p className="st-sub">The Glim talk in colours. You need a Universal translator (from the Resistance base, Haven-7) to trade here.</p> : (
            ALIEN_GOODS.map((g, i) => (
              <p key={g.id} className="st-rift__line">
                <span>{g.emoji} {g.name}: <strong>{cr(prices[i])}</strong> each{p.sells === i ? ' (cheap here!)' : ''}</span>
                <button type="button" className="st-btn st-btn--small" disabled={busy || used >= ALIEN_HOLD || t.credits < prices[i]} onClick={() => onAct({ type: 'alienGoods', good: i, qty: 1 }, `Bought 1 ${g.name}.`)}>Buy 1</button>
              </p>
            ))
          )}
        </div>
      )}

      {p.glimHome && (
        <div className="st-rift__box">
          <h3>The Glim Elder</h3>
          {inv.glim ? <p className="st-sub">🫧 Pibbli the Glim flies with you now. Alien goods sell for 10% more.</p> : !inv.translator ? <p className="st-sub">The Elder flashes colours at you. You need a Universal translator to understand.</p> : (
            <>
              <p className="st-sub">&quot;The Hive took our moons. Bring us alien goods to rebuild ({inv.glimHelp ?? 0} of {GLIM_DELIVERIES}), and one of us will fly with you.&quot;</p>
              {ALIEN_GOODS.map((g, i) => (
                <button key={g.id} type="button" className="st-btn st-btn--small" disabled={busy || crate[i] < 1} onClick={() => onAct({ type: 'glimGift', good: i }, `You gave the Elder 1 ${g.name}. The Glim glow with thanks!`)}>Give 1 {g.emoji} {g.name}</button>
              ))}
            </>
          )}
        </div>
      )}

      {p.base && (
        <div className="st-rift__box">
          <h3>Resistance base</h3>
          {!inv.translator && (
            <p className="st-rift__line">
              <span>🗣️ Universal translator: talk and trade with the Glim.</span>
              <button type="button" className="st-btn st-btn--small" disabled={busy || t.credits < TRANSLATOR_PRICE} onClick={() => onAct({ type: 'translator' }, 'Translator fitted! Now you can talk to the Glim.')}>Buy ({cr(TRANSLATOR_PRICE)})</button>
            </p>
          )}
          <p className="st-sub">👾 Alien bounty board (drones zapped so far: {drones}):</p>
          {ALIEN_BOUNTIES.map((b) => {
            const claimed = (inv.claimed ?? []).includes(b.id);
            return (
              <p key={b.id} className="st-rift__line">
                <span>Zap {b.drones} drones: {cr(b.reward)}{claimed ? ' ✓ paid' : ''}</span>
                {!claimed && <button type="button" className="st-btn st-btn--small" disabled={busy || drones < b.drones} onClick={() => onAct({ type: 'alienBounty', id: b.id }, `Bounty paid: ${cr(b.reward)}!`)}>Claim</button>}
              </p>
            );
          })}
          <p className="st-rift__line">
            <span>🚢 Refugee convoys: lead refugee ships to a safe planet in the galaxy. Drones will attack when you land: each one saved pays 300 cr.</span>
            <button type="button" className="st-btn st-btn--small" disabled={busy || !!inv.convoy} onClick={() => onAct({ type: 'convoy' }, 'The refugee convoy is following you. Fly back through the Rift and lead them home!')}>{inv.convoy ? 'Convoy following' : 'Take a convoy'}</button>
          </p>
        </div>
      )}

      <div className="st-rift__box">
        <h3>Hop to</h3>
        <div className="st-rift__hops">
          {RIFT_PLANETS.map((q, i) => i === at ? null : (
            <button key={q.name} type="button" className="st-btn st-btn--small" disabled={busy || t.fuel < RIFT_FUEL + (q.gravity ?? 0)} onClick={() => onAct({ type: 'rift', to: i }, `You hop to ${q.name}.`)}>
              {q.emoji} {q.name} ({RIFT_FUEL + (q.gravity ?? 0)} fuel){(inv.riftSeen ?? []).includes(i) ? '' : ' ✨'}
            </button>
          ))}
          <button type="button" className="st-btn st-btn--small st-btn--primary" disabled={busy || t.fuel < RIFT_FUEL} onClick={() => onAct({ type: 'rift', to: -1 }, 'You fly back through the rift into the galaxy.')}>🌀 Back to the galaxy ({RIFT_FUEL} fuel)</button>
        </div>
      </div>
    </section>
  );
}

/** In the galaxy: the rift gate, the alien crate to sell, the convoy following. */
export function RiftGalaxyCard({ galaxy, inv, t, busy, onAct }: { galaxy: Galaxy; inv: Invasion | undefined; t: Trader; busy: boolean; onAct: Act }) {
  if (!inv || !arrived(inv)) return null;
  const crate = crateOf(inv);
  const gate = riftGate(galaxy);
  const tech = galaxy.planets[t.location].tech;
  if (t.location !== gate && !crate.some((n) => n > 0) && !inv.convoy) return null;
  return (
    <div className="st-invasion st-invasion--decode st-rift__card">
      <div>
        {t.location === gate && (
          <p className="st-rift__line">
            <span>🌀 <strong>The Rift</strong> is open here: eight alien planets lie beyond it.</span>
            <button type="button" className="st-btn st-btn--small st-btn--primary" disabled={busy || t.fuel < RIFT_FUEL} onClick={() => onAct({ type: 'rift', to: 1 }, 'Through the rift! You arrive at Haven-7, the Resistance base.')}>Go through ({RIFT_FUEL} fuel)</button>
          </p>
        )}
        {inv.convoy && <p className="st-sub">🚢 {inv.convoy.ships} refugee ships are following you to <strong>{galaxy.planets[inv.convoy.to].name}</strong>.</p>}
        {ALIEN_GOODS.map((g, i) => crate[i] > 0 && (
          <p key={g.id} className="st-rift__line">
            <span>{g.emoji} {crate[i]} {g.name}: sells here for <strong>{cr(alienSellPrice(i, tech, !!inv.glim))}</strong> each.</span>
            <button type="button" className="st-btn st-btn--small" disabled={busy} onClick={() => onAct({ type: 'alienGoods', good: i, qty: -1 }, `Sold 1 ${g.name}!`)}>Sell 1</button>
          </p>
        ))}
      </div>
    </div>
  );
}
