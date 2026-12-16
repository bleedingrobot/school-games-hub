/** The planet's three desks: Trade (the market), Ship (the shipyard) and Bank. */
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  GOODS, HANGAR_MAX, LOAN_MAX, LOAN_WEEKLY_PCT, LOAN_WEEK_DAYS, LOAN_REPAY_SHARE_PCT, MAX_PODS, MOON_PRICE, POD_HOLDS, POD_PRICE, SHIELDS, SHIPS, TANKS, WEAPONS,
} from '../../../shared/trader/config';
import type { Galaxy } from '../../../shared/trader/galaxy';
import { marketFor } from '../../../shared/trader/market';
import type { Action } from '../../../shared/trader/server';
import { NEWS_MAX, SPECIALS, specialTech } from '../../../shared/trader/config';
import { newsAbout, type NewsItem } from '../../../shared/trader/news';
import { bestSales } from '../../../shared/trader/priceGuide';
import { CaptainCard } from './Captain';
import type { Pushes } from '../../../shared/trader/schoolMarket';
import { fuelCost, hasShipyard, holdsOf, tankOf, tankStep, repairPrice, tradeInValue, usedHolds, type Trader } from '../../../shared/trader/state';
import { shipArt, tankArt } from './art/paint';
import { specialArt } from './art/gearArt';
import { SPECIAL_ICONS } from './text';
import { drawShip, setCometPaint, setShipLooks } from './art/ships';
import { HangarSection, PaintShop, ShipBars, TypeBadge, TypeKey } from './Hangar';
import { loadComet, saveComet } from './prefs';
import { CenturyLock, useCenturyDays } from '../../century/unlocks';
import { hasUnlock } from '../../../shared/century/unlocks';
import { goodIcon } from './text';
import { HoldView } from './HoldView';
import { emptyPlan, runPlan } from './tradePlan';
import { allPrices, bestBuy, bestBuyWorking, sellElsewhere, tradeIdeas } from './coach/advice';
import { COACH_NAME } from './text';
import { AskBolt, BoltFace, lightUp } from './coach/CoachBar';
import type { HelpLevel } from './coach/level';

const cr = (n: number): string => `${n.toLocaleString('en-NZ')} cr`;

/** A ship's extra, in a few words (A.1). */
function perkLine(s: (typeof SHIPS)[number]): string {
  const p = s.perks;
  if (!p) return '';
  if (p.jumps) return ` · +${p.jumps} jumps a day`;
  if (p.laserPct) return ` · lasers +${p.laserPct - 100}%`;
  if (p.sneakPct) return ` · meets ${p.sneakPct}% fewer pirates and customs`;
  if (p.bigTarget) return ' · tougher pirates come for it';
  return '';
}

/** What goods cost on average across the galaxy today, for "cheap here" and "dear here" tags. */
function averages(galaxy: Galaxy, day: number): number[] {
  const sums = GOODS.map(() => ({ total: 0, n: 0 }));
  for (const p of galaxy.planets) {
    for (const line of marketFor(galaxy, p.id, day)) {
      if (line.sell > 0) {
        sums[line.good].total += line.sell;
        sums[line.good].n += 1;
      }
    }
  }
  return sums.map((s) => (s.n ? s.total / s.n : 0));
}

/** The market's two steps: sell what's in the hold, then buy. */
type MarketStep = 'sell' | 'buy';
/** The step that shows a coach target: Sell all is on step 1, Buy max on step 2. */
const stepShowing = (target: string | undefined): MarketStep | null =>
  target?.startsWith('sell-all-') ? 'sell' : target?.startsWith('buy-max-') ? 'buy' : null;

export function TradePanel({ galaxy, t, busy, news = [], pushes, want, level = 'lots', quest, onTrade, onPlan, onShowMap }: {
  galaxy: Galaxy;
  /** The quest cargo on board, for the hold's gold boxes. */
  quest?: readonly string[];
  t: Trader;
  busy: boolean;
  /** The school news today. */
  news?: readonly NewsItem[];
  /** The school's pushes on prices now (for "sells best at"). */
  pushes?: Pushes;
  /** What Bolt is pointing at (a `data-coach` name, maybe with a "#n" on the end so pointing again counts). Opens its step. */
  want?: string;
  /** Bolt's help level: the ⭐ best buy is on Lots only, the "sell there instead?" warning on Lots and Some. */
  level?: HelpLevel;
  /** Carry out the plan (the game may ask a maths check first). Gives a message to show, or null. */
  onTrade: (plan: number[]) => Promise<string | null>;
  /** Tells the game what is picked but not traded yet (for First Flight), and null when the market closes. */
  onPlan?: (plan: number[] | null) => void;
  /** The hold card's "Show on star chart". */
  onShowMap?: (planet: number) => void;
}) {
  const [plan, setPlan] = useState<number[]>(emptyPlan);
  const [message, setMessage] = useState('');
  const avg = useMemo(() => averages(galaxy, t.day), [galaxy, t.day]);
  // Prices with no school push, to show which ones the school's trading has moved.
  const normal = useMemo(() => marketFor(galaxy, t.location, t.day), [galaxy, t.location, t.day]);
  const local = newsAbout(news, t.location).filter((n) => n.kind !== 'event');
  const headlines = news.slice(0, NEWS_MAX);
  // Where each good sells best within a full tank's reach (today's prices; they can change before you land).
  const best = useMemo(() => bestSales(galaxy, t, pushes), [galaxy, t, pushes]);
  // Bolt's ⭐ best buy (docs/TRADER-HINTS-PLAN.md, 5.1): the biggest profit on a load the pupil can buy now.
  const star = useMemo(() => (level === 'lots' ? bestBuy(tradeIdeas(galaxy, t, allPrices(galaxy, t.day, pushes))) : null), [galaxy, t, pushes, level]);
  const [colHelp, setColHelp] = useState(false);
  // A new planet, or anything that changes the hold (a finished trade, a friendly trader, pirates), starts a fresh plan.
  // Otherwise an old "sell 3" would be left over for goods that have gone, and every button would quietly fail on top of it.
  const holdKey = t.cargo.join(',');
  useEffect(() => setPlan(emptyPlan()), [t.location, t.day, t.jumpNo, holdKey]);
  useEffect(() => onPlan?.(plan), [plan, onPlan]);
  useEffect(() => () => onPlan?.(null), [onPlan]);
  const here = runPlan(t, plan);
  const out = here.ok ? here.out : null;

  // Landing opens step 1 (sell) when the hold has something this planet buys, otherwise step 2 (buy). After a trade
  // here it stays put (so what was just bought isn't offered straight back), unless step 1 has nothing left to sell.
  // Bolt pointing at Sell all or Buy max opens that step. Worked out while drawing, so the button he means is already
  // on screen when he lights it.
  const sellable = t.market.some((l) => l.sell > 0 && t.cargo[l.good] > 0);
  const stopKey = `${t.location},${t.day},${t.jumpNo}`;
  const [step, setStep] = useState<MarketStep>(() => stepShowing(want) ?? (sellable ? 'sell' : 'buy'));
  const [seen, setSeen] = useState({ stop: stopKey, hold: holdKey, want });
  if (seen.stop !== stopKey || seen.hold !== holdKey || seen.want !== want) {
    setSeen({ stop: stopKey, hold: holdKey, want });
    const kept = seen.stop !== stopKey ? (sellable ? 'sell' : 'buy') : step === 'sell' && !sellable ? 'buy' : step;
    setStep((seen.want !== want ? stepShowing(want) : null) ?? kept);
  }

  function bump(good: number, by: number) {
    const next = [...plan];
    next[good] += by;
    const r = runPlan(t, next);
    if (r.ok) {
      setPlan(next);
      setMessage('');
    } else {
      setMessage(r.reason);
    }
  }
  function setMax(good: number, direction: 1 | -1) {
    const next = [...plan];
    let guard = 0;
    let why = '';
    for (;;) {
      const trial = [...next];
      trial[good] += direction;
      const r = runPlan(t, trial);
      if (!r.ok) why = r.reason;
      if (guard++ > 200 || !r.ok) break;
      next[good] = trial[good];
    }
    setPlan(next);
    // Say why when not even one more could be added, so the button never seems to do nothing.
    setMessage(next[good] === plan[good] ? why : '');
  }
  const any = plan.some((q) => q !== 0);
  const selling = plan.flatMap((q, good) => (q < 0 ? [`${-q} ${GOODS[good]}`] : []));
  const buying = plan.flatMap((q, good) => (q > 0 ? [`${q} ${GOODS[good]}`] : []));
  const picked = selling.length && buying.length ? `Sell ${selling.join(', ')}, then buy ${buying.join(', ')}.`
    : selling.length ? `Sell ${selling.join(', ')}.`
    : buying.length ? `Buy ${buying.join(', ')}.`
    : step === 'sell' ? 'Nothing picked yet. Press + or Sell all.' : 'Nothing picked yet. Press + or Buy max.';
  // Step 1 lists what's in the hold; step 2 what this planet sells (and anything already picked).
  const lines = t.market.filter((l) => (step === 'sell' ? t.cargo[l.good] > 0 || plan[l.good] < 0 : l.buy > 0 || plan[l.good] > 0));
  const notSold = t.market.filter((l) => l.buy <= 0).map((l) => GOODS[l.good]);
  const priceHelp = (label: string) => (
    <button type="button" className="st-info" aria-label={`What does ${label} mean?`} aria-expanded={colHelp} aria-controls="st-colhelp" onClick={() => setColHelp(!colHelp)}>ⓘ</button>
  );

  return (
    <section className="st-panel st-market" aria-labelledby="st-trade-h">
      <h2 id="st-trade-h" className="st-h">Market</h2>
      {local.map((n) => <p key={`${n.good}-${n.kind}`} className="st-news">📰 {n.text}</p>)}
      {headlines.length > 0 && (
        <details className="st-newsbox" data-coach="news">
          <summary>📰 School news ({headlines.length})</summary>
          <ul>{headlines.map((n) => <li key={`${n.planet}-${n.good}-${n.kind}`}>{n.text}</li>)}</ul>
          <p className="st-soft">Prices here were fixed when you landed. When lots of traders sell something on a planet it gets cheaper there; when lots buy, it gets dearer. Prices drift back overnight.</p>
        </details>
      )}
      <div className="st-hold-inpanel">
        <HoldView t={t} after={any ? out?.state : null} galaxy={galaxy} pushes={pushes} onShowMap={onShowMap} want={want} quest={quest} />
      </div>
      <div className="st-steps" role="group" aria-label="Market steps">
        <button type="button" className={`st-stepbtn ${step === 'sell' ? 'st-stepbtn--on' : ''}`} aria-pressed={step === 'sell'} onClick={() => setStep('sell')} data-coach="market-sell">
          <span className="st-stepbtn__n" aria-hidden="true">1</span> Sell{selling.length > 0 && <span className="st-stepbtn__tick" aria-label="(picked)"> ✓</span>}
        </button>
        <span className="st-steps__arrow" aria-hidden="true">▶</span>
        <button type="button" className={`st-stepbtn ${step === 'buy' ? 'st-stepbtn--on' : ''}`} aria-pressed={step === 'buy'} onClick={() => setStep('buy')} data-coach="market-buy">
          <span className="st-stepbtn__n" aria-hidden="true">2</span> Buy{buying.length > 0 && <span className="st-stepbtn__tick" aria-label="(picked)"> ✓</span>}
        </button>
      </div>
      <p className="st-sub">
        {step === 'sell'
          ? <>Sell what's in your hold first: it frees up holds and credits for buying.</>
          : <>Pick what to buy, then press <strong>Trade</strong>.</>}
      </p>
      <button type="button" className="st-btn st-btn--small st-colhelp-narrow" aria-expanded={colHelp} aria-controls="st-colhelp" onClick={() => setColHelp(!colHelp)}>ⓘ Which price is mine?</button>
      {colHelp && (
        <p id="st-colhelp" className="st-advice st-colhelp" role="note">
          <strong className="st-advice__who">{COACH_NAME}:</strong> <strong>You buy at</strong> is what you pay the planet. <strong>You sell at</strong> is what the planet pays you. Buying always costs a little more than selling, so a trade only makes money when you sell <strong>somewhere else</strong>.
          <button type="button" className="st-btn st-btn--small st-colhelp__ok" onClick={() => setColHelp(false)}>Got it</button>
        </p>
      )}
      {lines.length === 0 ? (
        step === 'sell' ? (
          <p className="st-soft st-market__empty">Your hold is empty, so there's nothing to sell. <button type="button" className="st-btn st-btn--small" onClick={() => setStep('buy')}>Go to 2. Buy</button></p>
        ) : (
          <p className="st-soft st-market__empty">This planet has nothing to sell.</p>
        )
      ) : (
        <div className={`st-table st-table--${step}`} role="table" aria-label={step === 'sell' ? 'Goods in your hold' : 'Goods for sale here'}>
          <div className="st-row st-row--head" role="row">
            <span role="columnheader">Good</span>
            {step === 'sell' ? (
              <span role="columnheader">You sell at {priceHelp('You sell at')}</span>
            ) : (
              <>
                <span role="columnheader">You buy at {priceHelp('You buy at')}</span>
                <span role="columnheader">In stock</span>
              </>
            )}
            <span role="columnheader">In hold</span>
            <span role="columnheader">{step === 'sell' ? 'How many to sell' : 'How many to buy'}</span>
          </div>
          {lines.map((line) => {
            const name = GOODS[line.good];
            const q = plan[line.good];
            const tag = line.sell > 0 && avg[line.good] > 0 ? (line.sell <= avg[line.good] * 0.88 ? 'cheap' : line.sell >= avg[line.good] * 1.12 ? 'dear' : '') : '';
            const base = normal[line.good]?.sell ?? 0;
            // The school's trading moved this price (by 3% or more).
            const moved = base > 0 && line.sell > 0 && Math.abs(line.sell - base) * 100 >= base * 3 ? (line.sell < base ? 'down' : 'up') : '';
            return (
              <div key={name} className="st-row" role="row">
                <span role="cell" className="st-good"><span aria-hidden="true">{goodIcon(line.good)}</span> {name}{tag && <em className={`st-tag st-tag--${tag}`}>{tag}</em>}{moved && <em className={`st-tag st-tag--${moved}`} title={moved === 'down' ? 'Lots of traders sold this here, so the price went down' : 'Lots of traders bought this here, so the price went up'}>{moved === 'down' ? '📉 lots sold' : '📈 lots bought'}</em>}
                  {step === 'buy' && star?.good === line.good ? (
                    <small className="st-best st-best--star">⭐ Best buy: {bestBuyWorking(galaxy, star)}</small>
                  ) : best[line.good] && best[line.good]!.sell > Math.max(line.sell, 0) && (
                    <small className="st-best">Sells best: {galaxy.planets[best[line.good]!.planet].name} {best[line.good]!.sell}{step === 'buy' && best[line.good]!.sell > line.buy ? ` (+${best[line.good]!.sell - line.buy} each)` : ''}</small>
                  )}
                </span>
                {step === 'sell' ? (
                  <span role="cell" className="st-num" data-label="Sell at">{line.sell > 0 ? line.sell : '—'}</span>
                ) : (
                  <>
                    <span role="cell" className="st-num" data-label="Buy at">{line.buy}</span>
                    <span role="cell" className="st-num" data-label="Stock">{line.stock}</span>
                  </>
                )}
                <span role="cell" className="st-num" data-label="Hold">{t.cargo[line.good]}</span>
                <span role="cell" className="st-step">
                  {step === 'sell' ? (
                    line.sell <= 0 ? (
                      <span className="st-soft">{galaxy.planets[t.location].name} doesn't buy {name}</span>
                    ) : (
                      <>
                        <button type="button" className="st-btn st-btn--round" onClick={() => bump(line.good, 1)} aria-label={`Sell one fewer ${name}`} disabled={busy || q >= 0}>−</button>
                        <output className={`st-qty ${q < 0 ? 'st-qty--sell' : ''}`} aria-label={`${name}: ${q < 0 ? `selling ${-q}` : 'none'}`}>{Math.max(-q, 0)}</output>
                        <button type="button" className="st-btn st-btn--round" onClick={() => bump(line.good, -1)} aria-label={`Sell one ${name}`} disabled={busy}>+</button>
                        <button type="button" className="st-btn st-btn--small" onClick={() => setMax(line.good, -1)} aria-label={`Sell all ${name}`} disabled={busy || t.cargo[line.good] === 0} data-coach={`sell-all-${line.good}`}>Sell all</button>
                      </>
                    )
                  ) : q < 0 ? (
                    <span className="st-soft">Selling {-q} in step 1</span>
                  ) : (
                    <>
                      <button type="button" className="st-btn st-btn--round" onClick={() => bump(line.good, -1)} aria-label={`Buy one fewer ${name}`} disabled={busy || q <= 0}>−</button>
                      <output className={`st-qty ${q > 0 ? 'st-qty--buy' : ''}`} aria-label={`${name}: ${q > 0 ? `buying ${q}` : 'none'}`}>{q}</output>
                      <button type="button" className="st-btn st-btn--round" onClick={() => bump(line.good, 1)} aria-label={`Buy one ${name}`} disabled={busy}>+</button>
                      <button type="button" className="st-btn st-btn--small" onClick={() => setMax(line.good, 1)} aria-label={`Buy as many ${name} as you can`} disabled={busy} data-coach={`buy-max-${line.good}`}>Buy max</button>
                    </>
                  )}
                </span>
              </div>
            );
          })}
        </div>
      )}
      {step === 'buy' && notSold.length > 0 && <p className="st-soft st-market__none">Not sold here: {notSold.join(', ')}.</p>}
      {/* The trade bar stays at the bottom of the screen, so Trade is never a scroll away. */}
      <div className="st-tradebar" data-coach="trade-bar">
        <p className="st-tradebar__what" aria-live="polite">{picked}</p>
        <div className="st-total">
          {out && any && (
            <>
              <span>Spend <strong>{cr(out.spent)}</strong></span>
              <span>Earn <strong>{cr(out.earned)}</strong></span>
            </>
          )}
          <span>You will have <strong>{cr((out?.state ?? t).credits)}</strong></span>
          <span>Holds <strong>{usedHolds(out?.state ?? t)} of {holdsOf(t)}</strong> full</span>
        </div>
        {plan.map((q, good) => (q < 0 && level !== 'off' ? sellElsewhere(galaxy, t, good, best) : null)).filter(Boolean).map((line) => (
          <p key={line} className="st-advice st-advice--warn"><strong className="st-advice__who">{COACH_NAME}:</strong> {line}</p>
        ))}
        {message && <p className="st-warn" role="status">{message}</p>}
        <div className="st-actions">
          <button type="button" className="st-btn st-btn--primary" disabled={busy || !any} onClick={async () => setMessage((await onTrade(plan)) ?? '')} data-coach="trade-go">Trade</button>
          {step === 'sell' && <button type="button" className="st-btn" onClick={() => setStep('buy')}>Next: 2. Buy ▶</button>}
          <button type="button" className="st-btn" disabled={busy || !any} onClick={() => setPlan(emptyPlan())}>Clear</button>
        </div>
      </div>
    </section>
  );
}

export function ShipPicture({ ship, size = 150, comet }: { ship: number; size?: number; comet?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const g = c?.getContext('2d');
    if (!c || !g) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = size * dpr;
    c.height = (size * 0.6) * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, size, size);
    drawShip(g, { side: 'trader', index: ship }, size * 0.5, size * 0.3, size / 190, { thrust: 0.35, t: 0.2 });
  }, [ship, size, comet]);
  return <canvas ref={ref} className="st-shippic" style={{ width: size, height: size * 0.6 }} aria-hidden="true" />;
}

function stat(label: string, value: string | number) {
  return <li><span className="st-soft">{label}</span> <strong>{value}</strong></li>;
}

/** Bolt's "suggests" ribbon on one item in the shipyard (5.2). */
export interface ShipSuggestion {
  /** The item's `data-coach` name. */
  target: string;
  why: string;
}

function Suggests({ s }: { s: ShipSuggestion }) {
  return <span className="st-ribbon"><strong>🤖 {COACH_NAME} suggests:</strong> {s.why}</span>;
}

export function ShipPanel({ galaxy, t, busy, suggest = null, askFirst = false, forge = false, onForge, onAct, onMoon, captain, onCaptain }: {
  galaxy: Galaxy;
  t: Trader;
  busy: boolean;
  suggest?: ShipSuggestion | null;
  /** Help level Some: Bolt's suggestion waits until the pupil asks. */
  askFirst?: boolean;
  /** Do a move (the game checks it with the shared rules and tells the pupil if it can't be done). */
  onAct: (action: Action, done: string) => void;
  onMoon: () => void;
  /** The Star Forge is open: the moon is part of the pupil's own solar system, so this card points there. */
  forge?: boolean;
  onForge?: () => void;
  /** The pupil's captain and opening the picker ("Choose your captain"). */
  captain?: string;
  onCaptain?: () => void;
}) {
  const yard = hasShipyard(galaxy, t);
  const planet = galaxy.planets[t.location];
  const rule = SHIPS[t.ship];
  const tank = tankOf(t) - t.fuel;
  const mend = rule.hull - t.hull;
  const [asked, setAsked] = useState(false);
  const shown = suggest && (!askFirst || asked) ? suggest : null;
  const box = useRef<HTMLElement>(null);
  // Century Comet paint: free, local, looks only. Locked (or still loading) means plain paint.
  const days = useCenturyDays();
  const cometOpen = hasUnlock('trader-comet', days ?? 0);
  const [cometPick, setCometPick] = useState(loadComet);
  const comet = cometPick && cometOpen;
  if (days !== null) setCometPaint(comet); // same value every render, so the canvases below draw with it
  setShipLooks(t.looks);
  return (
    <section className="st-panel" aria-labelledby="st-ship-h" ref={box}>
      <h2 id="st-ship-h" className="st-h">Your ship: {t.looks?.name ? `${t.looks.name} (${rule.name})` : rule.name} <TypeBadge ship={t.ship} /></h2>
      <div className="st-shipcard">
        {shipArt(rule.name) ? (
          <img className={`st-shippaint ${comet ? 'st-shippaint--comet' : ''}`} src={shipArt(rule.name)} alt="" width={150} height={90} decoding="async" />
        ) : (
          <ShipPicture ship={t.ship} comet={comet} />
        )}
        <ul className="st-stats">
          {stat('Holds', `${usedHolds(t)} / ${holdsOf(t)}`)}
          {stat('Fuel', `${t.fuel} / ${tankOf(t)}`)}
          {stat('Hull', `${t.hull} / ${rule.hull}`)}
          {stat('Lasers', `${t.weapons.length} / ${rule.weaponSlots}`)}
          {stat('Shields', `${t.shields.length} / ${rule.shieldSlots}`)}
          {stat('Trade-in value', cr(tradeInValue(t)))}
        </ul>
      </div>
      <ShipBars ship={t.ship} />
      <p className="st-comet">
        {cometOpen ? (
          <label>
            <input type="checkbox" checked={cometPick} onChange={(e) => { setCometPick(e.target.checked); saveComet(e.target.checked); }} /> Wear the Century Comet paint
          </label>
        ) : (
          <>
            <span>Century Comet paint </span>
            <CenturyLock unlock="trader-comet" />
          </>
        )}
      </p>
      {onCaptain && <CaptainCard captain={captain} busy={busy} onOpen={onCaptain} />}
      <div className="st-actions">
        <button type="button" className="st-btn" disabled={busy || tank < 1} onClick={() => onAct({ type: 'refuel', units: tank }, 'Tank filled.')} data-coach="ship-fuel">
          Fill the tank ({tank} fuel, {cr(fuelCost(t.ship, tank))})
        </button>
        <button type="button" className="st-btn" disabled={busy || mend < 1} onClick={() => onAct({ type: 'repair', points: mend }, 'Hull mended.')} data-coach="ship-mend">
          Mend the hull ({mend}, {cr(repairPrice(t, mend))})
        </button>
      </div>
      {yard && suggest && askFirst && !asked && (
        <button
          type="button"
          className="st-btn st-btn--small st-ask"
          onClick={() => {
            setAsked(true);
            window.setTimeout(() => lightUp(box.current, suggest.target, false));
          }}
        >
          <BoltFace size={22} /> Ask {COACH_NAME} what to buy
        </button>
      )}
      {!yard ? (
        <p className="st-sub">{planet.name} has no shipyard. Shipyards are on busier, more advanced planets (tech level 4 or more).</p>
      ) : (
        <>
          <HangarSection t={t} yard={yard} busy={busy} onAct={onAct} />
          <h3 className="st-h3">Ships for sale</h3>
          <TypeKey />
          <ul className="st-ships" data-coach="ship-list">
            {SHIPS.map((s, i) => {
              if (i === t.ship || s.alien) return null;
              const stored = (t.hangar ?? []).some((h) => h.ship === i);
              if (stored) return null;
              const cost = s.price - tradeInValue(t);
              const sold = planet.tech >= s.minTech;
              const fits = usedHolds(t) <= s.holds;
              const why = stored ? 'In your Hangar' : !sold ? `Needs a planet of tech level ${s.minTech}` : !fits ? 'Sell some cargo first' : cost > t.credits ? 'Not enough credits' : '';
              const keepWhy = why || ((t.hangar ?? []).length >= HANGAR_MAX ? 'Hangar full' : s.price > t.credits ? 'Not enough credits' : '');
              return (
                <li key={s.name} className="st-shipoffer">
                  {shipArt(s.name, true) ? (
                    <img className="st-yardpaint" src={shipArt(s.name, true)} alt="" width={120} loading="lazy" decoding="async" />
                  ) : (
                    <ShipPicture ship={i} size={120} />
                  )}
                  <div>
                    <strong>{s.name}</strong> <TypeBadge ship={i} />
                    <ShipBars ship={i} />
                    <div className="st-holds">Holds {holdsOf(t)} → {s.holds} ({s.holds >= holdsOf(t) ? '+' : '−'}{Math.abs(s.holds - holdsOf(t))})</div>
                    <div className="st-soft">{s.weaponSlots} laser · {s.shieldSlots} shields · fuel {s.fuelTank}{perkLine(s)}</div>
                    {!stored && <div>Trade in your {rule.name}: {cost > 0 ? cr(cost) : `you get ${cr(-cost)} back`} · Keep it: {cr(s.price)}</div>}
                  </div>
                  <div className="st-hangar-btns">
                    <button type="button" className="st-btn st-btn--primary" disabled={busy || !!why} onClick={() => onAct({ type: 'buyShip', ship: i }, `You now fly a ${s.name}!`)} aria-describedby={why ? `why-${i}` : undefined} data-coach={`ship-buy-${i}`}>
                      Trade in
                    </button>
                    <button type="button" className="st-btn st-btn--small" disabled={busy || !!keepWhy} onClick={() => onAct({ type: 'buyShip', ship: i, keep: true }, `You now fly a ${s.name}! Your ${rule.name} is in the Hangar.`)}>
                      Keep my {rule.name}
                    </button>
                  </div>
                  {why && <span id={`why-${i}`} className="st-soft st-why">{why}</span>}
                  {shown?.target === `ship-buy-${i}` && <Suggests s={shown!} />}
                </li>
              );
            })}
          </ul>
          <PaintShop t={t} busy={busy} onAct={onAct} />
          <h3 className="st-h3">Gear</h3>
          <ul className="st-gear">
            {WEAPONS.map((w, i) => {
              const sold = planet.tech >= w.minTech;
              const room = t.weapons.length < rule.weaponSlots;
              const why = !sold ? `Tech level ${w.minTech} needed` : !room ? 'No laser slot free' : w.price > t.credits ? 'Not enough credits' : '';
              return (
                <li key={w.name}>
                  <span>🔫 <strong>{w.name}</strong> (power {w.power}) {cr(w.price)}</span>
                  <button type="button" className="st-btn" disabled={busy || !!why} onClick={() => onAct({ type: 'buyWeapon', index: i }, `${w.name} fitted.`)} data-coach={`gear-weapon-${i}`}>Buy</button>
                  {why && <span className="st-soft st-why">{why}</span>}
                  {shown?.target === `gear-weapon-${i}` && <Suggests s={shown!} />}
                </li>
              );
            })}
            {SHIELDS.map((s, i) => {
              const sold = planet.tech >= s.minTech;
              const room = t.shields.length < rule.shieldSlots;
              const why = !sold ? `Tech level ${s.minTech} needed` : !room ? 'No shield slot free' : s.price > t.credits ? 'Not enough credits' : '';
              return (
                <li key={s.name}>
                  <span>🛡️ <strong>{s.name}</strong> (soaks {s.power}) {cr(s.price)}</span>
                  <button type="button" className="st-btn" disabled={busy || !!why} onClick={() => onAct({ type: 'buyShield', index: i }, `${s.name} fitted.`)} data-coach={`gear-shield-${i}`}>Buy</button>
                  {why && <span className="st-soft st-why">{why}</span>}
                  {shown?.target === `gear-shield-${i}` && <Suggests s={shown!} />}
                </li>
              );
            })}
            <li>
              <span>📦 <strong>Cargo pod</strong> (+{POD_HOLDS} holds, up to {MAX_PODS}) {cr(POD_PRICE)}</span>
              <button type="button" className="st-btn" disabled={busy || t.pods >= MAX_PODS || POD_PRICE > t.credits} onClick={() => onAct({ type: 'buyPod' }, 'Cargo pod fitted.')} data-coach="ship-pod">Buy</button>
              {t.pods >= MAX_PODS && <span className="st-soft st-why">Full</span>}
              {shown?.target === 'ship-pod' && <Suggests s={shown!} />}
            </li>
            {TANKS.map((k, i) => {
              const fitted = tankStep(t) > i;
              const next = tankStep(t) === i;
              const why = fitted ? 'Fitted' : !next ? `Fit the +${TANKS[i - 1].extra} tank first` : planet.tech < k.minTech ? `Tech level ${k.minTech} needed` : k.price > t.credits ? 'Not enough credits' : '';
              const art = tankArt(k.extra);
              return (
                <li key={`tank-${k.extra}`} className={fitted ? 'st-gear--fitted' : undefined}>
                  <span>
                    {art ? <img className="st-gearicon" src={art} alt="" width={28} height={28} loading="lazy" decoding="async" /> : '⛽'} <strong>Fuel tank +{k.extra}</strong> (holds {rule.fuelTank + k.extra}) {cr(k.price)}
                  </span>
                  <button type="button" className="st-btn" disabled={busy || !!why} onClick={() => onAct({ type: 'buyTank' }, `Fuel tank +${k.extra} fitted. Your tank now holds ${rule.fuelTank + k.extra}.`)} data-coach={`gear-tank-${i}`}>Buy</button>
                  {why && <span className="st-soft st-why">{fitted ? '✓ Fitted' : why}</span>}
                </li>
              );
            })}
          </ul>
          <h3 className="st-h3">Specials for pirate fights</h3>
          <ul className="st-gear">
            {SPECIALS.map((sp) => {
              const have = (t.specials ?? []).includes(sp.id);
              const why = have ? 'On board' : planet.tech < specialTech(sp.id) ? `Tech level ${specialTech(sp.id)} needed` : sp.price > t.credits ? 'Not enough credits' : '';
              const art = specialArt(sp.id);
              return (
                <li key={sp.id} className={have ? 'st-gear--fitted' : undefined}>
                  <span>
                    {art ? <img className="st-gearicon" src={art} alt="" width={28} height={28} loading="lazy" decoding="async" /> : SPECIAL_ICONS[sp.id]} <strong>{sp.name}</strong> {cr(sp.price)}
                    <span className="st-soft st-gear-what"> {sp.what}</span>
                  </span>
                  <button type="button" className="st-btn" disabled={busy || !!why} onClick={() => onAct({ type: 'buySpecial', id: sp.id }, `${sp.name} on board.`)} data-coach={`gear-special-${sp.id}`}>Buy</button>
                  {why && <span className="st-soft st-why">{have ? '✓ On board' : why}</span>}
                </li>
              );
            })}
          </ul>
          {forge ? (
            <>
              <h3 className="st-h3">Your own solar system</h3>
              <div className="st-moon" data-coach="ship-moon">
                <span aria-hidden="true">🌟</span>
                <div>
                  <strong>Your moon is now part of your own solar system.</strong>
                  <div className="st-soft">Design it for free in the Forge, then build it with credits.</div>
                </div>
                <button type="button" className="st-btn st-btn--primary" onClick={onForge}>Open the Forge</button>
              </div>
            </>
          ) : (
          <>
          <h3 className="st-h3">Your own moon</h3>
          <div className="st-moon" data-coach="ship-moon">
            <span aria-hidden="true">🌙</span>
            <div>
              <strong>A moon of your very own: {cr(MOON_PRICE)}</strong>
              <div className="st-soft">{t.credits >= MOON_PRICE ? 'You can afford it!' : `You need ${cr(MOON_PRICE - t.credits)} more.`}</div>
            </div>
            <button type="button" className="st-btn st-btn--primary" disabled={busy || t.credits < MOON_PRICE} onClick={onMoon} data-coach="moon-buy">Buy the moon</button>
          </div>
          </>
          )}
        </>
      )}
    </section>
  );
}

export function BankPanel({ t, busy, loans, onAct, sure, onSure, bolt = null, askFirst = false }: {
  t: Trader;
  busy: boolean;
  loans: boolean;
  onAct: (action: Action, done: string) => void;
  /** The first-borrow "Sure?" words for an amount, while it hasn't been asked yet on this device (section 4). */
  sure?: (amount: number) => string;
  /** The "Sure?" has been answered. */
  onSure?: () => void;
  /** Bolt's line about whether a loan is needed (5.7). */
  bolt?: string | null;
  /** Help level Some: Bolt's line waits until the pupil asks. */
  askFirst?: boolean;
}) {
  const [asking, setAsking] = useState<number | null>(null);
  const room = LOAN_MAX - t.loan.principal;
  const borrow = (n: number) => onAct({ type: 'borrow', amount: n }, `You borrowed ${cr(n)}.`);
  const interest = Math.floor((t.loan.principal * LOAN_WEEKLY_PCT) / 100);
  const toNext = t.loan.principal > 0 ? LOAN_WEEK_DAYS - ((t.day - t.loan.since) % LOAN_WEEK_DAYS) : 0;
  return (
    <section className="st-panel" aria-labelledby="st-bank-h">
      <h2 id="st-bank-h" className="st-h">Bank</h2>
      <p className="st-sub">
        Borrow up to {cr(LOAN_MAX)}. Once a week the bank adds {LOAN_WEEKLY_PCT}% of what you borrowed. Part of each sale ({LOAN_REPAY_SHARE_PCT}%) pays it back automatically. Nothing bad happens if it takes a while.
      </p>
      {!loans && <p className="st-warn">The bank is closed for your class.</p>}
      <div className="st-bankcard">
        <div>You have <strong>{cr(t.credits)}</strong></div>
        <div>You owe <strong>{cr(t.loan.owed)}</strong>{t.loan.principal > 0 && <span className="st-soft"> (you borrowed {cr(t.loan.principal)}; {cr(interest)} more in {toNext} day{toNext === 1 ? '' : 's'})</span>}</div>
      </div>
      {bolt && loans && (
        <AskBolt ask={askFirst} label={`Ask ${COACH_NAME} about loans`}>
          <p className="st-advice"><strong className="st-advice__who">{COACH_NAME} thinks:</strong> {bolt}</p>
        </AskBolt>
      )}
      <div className="st-actions">
        {[100, 200, 300, 500].map((n) => (
          <button key={n} type="button" className="st-btn" disabled={busy || !loans || n > room || asking !== null} onClick={() => (sure ? setAsking(n) : borrow(n))}>Borrow {n}</button>
        ))}
      </div>
      {asking !== null && sure && (
        <div className="st-advice st-sure" role="group" aria-label="Sure you want to borrow?">
          <p role="status"><strong className="st-advice__who">{COACH_NAME}:</strong> Sure? {sure(asking)}</p>
          <div className="st-actions">
            <button type="button" className="st-btn st-btn--primary" onClick={() => { borrow(asking); setAsking(null); onSure?.(); }}>Borrow {asking}</button>
            <button type="button" className="st-btn" onClick={() => { setAsking(null); onSure?.(); }}>Not now</button>
          </div>
        </div>
      )}
      <div className="st-actions">
        <button type="button" className="st-btn" disabled={busy || t.loan.owed < 1 || t.credits < 1} onClick={() => onAct({ type: 'repay', amount: 50 }, 'Paid back.')}>Pay back 50</button>
        <button type="button" className="st-btn" disabled={busy || t.loan.owed < 1 || t.credits < 1} onClick={() => onAct({ type: 'repay', amount: t.loan.owed }, 'Paid back.')}>Pay back all I can</button>
      </div>
    </section>
  );
}
