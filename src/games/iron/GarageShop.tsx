/**
 * The Garage shop (docs/IRON-PLAN.md, section 12; Stage 8b): spend race coins on looks for the chosen car. A turntable
 * shows the car as it will race; tabs for paint, decals, rims, flames and horns; each look is bought once and can then be
 * worn on any car. The server (`buy`, `wear`) checks the coins and keeps it all; nothing here changes how a car drives.
 */
import { useEffect, useRef, useState } from 'react';
import { carById } from '../../../shared/iron/config';
import { GARAGE, lookOf, type GarageItem, type GarageSlot, type GarageState } from '../../../shared/iron/garage';
import { horn } from './audio';
import { IronError, type GarageReply, type IronBackend } from './backend';
import type { Turntable } from './garagePreview';
import { CenturyLock, useCenturyDays } from '../../century/unlocks';
import { hasUnlock } from '../../../shared/century/unlocks';
import { LADDER_UNLOCK, ladderPicked, pickLadder, withLadder } from './ladderStripe';
import { carArt } from './paintings';

const TABS: { slot: GarageSlot; name: string; icon: string }[] = [
  { slot: 'paint', name: 'Paint', icon: '🎨' },
  { slot: 'decal', name: 'Decals', icon: '⚡' },
  { slot: 'wheels', name: 'Rims', icon: '🛞' },
  { slot: 'flames', name: 'Flames', icon: '🔥' },
  { slot: 'horn', name: 'Horns', icon: '📯' },
];

function Swatch({ item }: { item: GarageItem }) {
  if (item.slot === 'horn') return <span className="ir-shop__swatch" aria-hidden="true">📯</span>;
  const c = item.colours ?? ['#888'];
  const bg = c.length > 1 ? `linear-gradient(135deg, ${c.map((x, i) => `${x} ${(i * 100) / c.length}% ${((i + 1) * 100) / c.length}%`).join(', ')})` : c[0];
  return <span className="ir-shop__swatch" aria-hidden="true" style={{ background: bg }} />;
}

export function GarageShop({ backend, carId, coins, garage, soundOn, play, onSaved, onBack }: {
  backend: IronBackend;
  carId: string;
  coins: number;
  garage: GarageState;
  soundOn: boolean;
  play(s: 'click' | 'arm' | 'oops'): void;
  onSaved(r: GarageReply): void;
  onBack(): void;
}) {
  const [tab, setTab] = useState<GarageSlot>('paint');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const canvas = useRef<HTMLCanvasElement>(null);
  const table = useRef<Turntable | null>(null);
  const car = carById(carId);
  const wearing = garage.wear[carId] ?? {};
  const days = useCenturyDays();
  const [ladderOn, setLadderOn] = useState(ladderPicked);
  const ladderOpen = hasUnlock(LADDER_UNLOCK, days ?? 0);
  const ladder = ladderOn && ladderOpen;
  const look = withLadder(lookOf(garage, carId), ladder);
  const stripeArt = carArt('century-stripe');

  useEffect(() => {
    let alive = true;
    void import('./garagePreview').then((m) => {
      if (!alive || !canvas.current) return;
      try {
        table.current = m.createTurntable(canvas.current);
      } catch {
        return; // No WebGL: the list still works.
      }
      table.current.set(carId, look);
    });
    return () => {
      alive = false;
      table.current?.stop();
      table.current = null;
    };
    // Built once; `set` below follows the looks.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    table.current?.set(carId, look);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [carId, JSON.stringify(look)]);

  const send = async (job: () => Promise<GarageReply>, ok: 'click' | 'arm') => {
    if (busy) return;
    setBusy(true);
    setProblem('');
    try {
      onSaved(await job());
      play(ok);
    } catch (e) {
      play('oops');
      setProblem(e instanceof IronError ? e.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ir-shop">
      <div className="ir-shop__head">
        <h2>🛠️ Garage · {car.name}</h2>
        <p className="ir-wallet"><span>🪙 {coins}</span></p>
        <button type="button" className="ir-glass" onClick={onBack}>Back to racing</button>
      </div>
      <canvas ref={canvas} className="ir-shop__car" aria-label={`${car.name} with its looks`} />
      <div className="ir-shop__tabs" role="tablist" aria-label="Looks">
        {TABS.map((t) => (
          <button key={t.slot} type="button" role="tab" aria-selected={tab === t.slot} className={`ir-chip${tab === t.slot ? ' is-on' : ''}`} onClick={() => { play('click'); setTab(t.slot); }}>
            <span aria-hidden="true">{t.icon}</span> {t.name}
          </button>
        ))}
      </div>
      {problem && <p className="ir-problem" role="alert">{problem}</p>}
      <ul className="ir-shop__list">
        {GARAGE.filter((g) => g.slot === tab).map((item) => {
          const owned = garage.owned.includes(item.id);
          const worn = wearing[tab] === item.id;
          return (
            <li key={item.id} className={`ir-shop__item${worn ? ' is-worn' : ''}`}>
              <Swatch item={item} />
              <span className="ir-shop__name">{item.name}</span>
              {item.slot === 'horn' && (
                <button type="button" className="ir-chip" onClick={() => soundOn && item.notes && horn(item.notes)} disabled={!soundOn} title={soundOn ? undefined : 'Turn the sound on to hear it'}>
                  ▶ Hear
                </button>
              )}
              {!owned ? (
                <button type="button" className="ir-chip ir-shop__buy" disabled={busy || coins < item.price} onClick={() => void send(() => backend.buy(item.id), 'arm')}>
                  Buy · 🪙 {item.price}
                </button>
              ) : worn ? (
                <button type="button" className="ir-chip is-on" disabled={busy} onClick={() => void send(() => backend.wear(carId, tab, null), 'click')}>
                  ✓ On · take off
                </button>
              ) : (
                <button type="button" className="ir-chip" disabled={busy} onClick={() => void send(() => backend.wear(carId, tab, item.id), 'click')}>
                  Put on {car.name}
                </button>
              )}
            </li>
          );
        })}
        {tab === 'decal' && (
          <li className={`ir-shop__item${ladder ? ' is-worn' : ''}`}>
            {stripeArt ? <img className="ir-shop__swatch" src={stripeArt} alt="" /> : <span className="ir-shop__swatch ir-shop__swatch--ladder" aria-hidden="true" />}
            <span className="ir-shop__name">Ladder Stripe</span>
            {!ladderOpen ? (
              <CenturyLock unlock={LADDER_UNLOCK} />
            ) : (
              <button type="button" className={`ir-chip${ladder ? ' is-on' : ''}`} onClick={() => { play('click'); pickLadder(!ladderOn); setLadderOn(!ladderOn); }}>
                {ladder ? '✓ On · take off' : `Wear on ${car.name}`}
              </button>
            )}
          </li>
        )}
      </ul>
      <p className="ir-modeinfo">Looks only: they never change how a car drives. Buy once, then wear it on any car. Horns honk on the start line.</p>
    </div>
  );
}
