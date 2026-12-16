/** The things that can happen on a jump: space junk, customs, a friendly trader, and the pirate fight. */
import { useEffect, useRef, useState } from 'react';
import './fightui.css';
import { GOODS, PIRATE_TIERS, SHIPS } from '../../../shared/trader/config';
import type { Encounter } from '../../../shared/trader/encounter';
import type { Fight } from '../../../shared/trader/fight';
import { KRAKEN_TENTACLES, KRAKEN_TRIES } from '../../../shared/trader/bosses';
import { CRYSTAL_CREDITS, MINE_DEPTH, ORE_PER_DRILL, WRECK_PICKS, WRECK_ROOMS } from '../../../shared/trader/salvage';
import { krakenArt } from './art/paint';
import { fightPower, pirateMaxHull, shieldPower, type FightItem } from '../../../shared/trader/fight';
import { nextShot } from '../../../shared/trader/flight';
import { NAVY_LASER } from '../../../shared/trader/quests';
import type { Trader } from '../../../shared/trader/state';
import { dealAdvice, type FightAdvice } from './coach/advice';
import { BoltFace } from './coach/CoachBar';
import type { HelpLevel } from './coach/level';
import { COACH_NAME, pirateName, SHOT_WORDS, SPECIAL_ICONS, goodIcon } from './text';
import { SPECIALS } from '../../../shared/trader/config';
import { wantedById } from '../../../shared/trader/bounty';

const cr = (n: number): string => `${n.toLocaleString('en-NZ')} cr`;

export function Meter({ label, value, max, tone }: { label: string; value: number; max: number; tone: 'hull' | 'shield' | 'pirate' }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <div className="st-meter" role="meter" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={max}>
      <span className="st-meter__label">{label}</span>
      <span className="st-meter__track"><span className={`st-meter__fill st-meter__fill--${tone} ${pct < 30 ? 'st-meter__fill--low' : ''}`} style={{ width: `${pct}%` }} /></span>
      <span className="st-meter__num">{Math.round(value)}</span>
    </div>
  );
}

export function JunkPanel({ busy, onSteer, onFly }: { busy: boolean; onSteer: () => void; /** Take the controls: fly the junk run yourself (F.1). */ onFly?: () => void }) {
  return (
    <section className="st-panel st-panel--small" aria-labelledby="st-junk-h">
      <h2 id="st-junk-h" className="st-h">Space junk ahead! 🪨</h2>
      <p className="st-sub">A field of rocks and old parts is drifting across your path. Steer round it with a quick maths check. If you bump it, you only lose a little hull.</p>
      <div className="st-actions">
        <button type="button" className="st-btn st-btn--primary st-btn--big" disabled={busy} onClick={onSteer} data-key="go">Steer through</button>
        {onFly && <button type="button" className="st-btn st-btn--big" disabled={busy} onClick={onFly}>🕹️ Take the controls</button>}
      </div>
    </section>
  );
}

export function SummaryPanel({ title, lines, button, onDone }: { title: string; lines: string[]; button: string; onDone: () => void }) {
  return (
    <section className="st-panel st-panel--small" aria-labelledby="st-sum-h">
      <h2 id="st-sum-h" className="st-h">{title}</h2>
      {lines.map((l) => (
        <p key={l} className="st-sub">{l}</p>
      ))}
      <div className="st-actions">
        <button type="button" className="st-btn st-btn--primary st-btn--big" onClick={onDone} data-key="go">{button}</button>
      </div>
    </section>
  );
}

export function DealPanel({ offer, here, busy, hideVerdict = false, level = 'lots', onAccept, onDecline }: {
  offer: Extract<Encounter, { kind: 'trader' }>;
  here: Trader;
  busy: boolean;
  /** Keep Bolt's working and verdict behind "Help me decide", so the pupil compares the numbers first (after 3 deals). */
  hideVerdict?: boolean;
  /** Bolt's help level: no deal helper at all on Off. */
  level?: HelpLevel;
  onAccept: () => void;
  onDecline: () => void;
}) {
  const name = GOODS[offer.good];
  const total = offer.price * offer.qty;
  const advice = dealAdvice(offer, here);
  const [open, setOpen] = useState(!hideVerdict);
  return (
    <section className="st-panel st-panel--small" aria-labelledby="st-deal-h">
      <h2 id="st-deal-h" className="st-h">A friendly trader! 👋</h2>
      <p className="st-sub">
        {offer.sells ? `They will sell you ${offer.qty} ${name}` : `They will buy ${offer.qty} of your ${name}`} at <strong>{offer.price} each</strong> ({cr(total)} in all).
      </p>
      <p className="st-sub">
        {goodIcon(offer.good)} On this planet {name} {offer.sells ? 'costs' : 'sells for'} {offer.fair}. Is that a good deal for you? You have {cr(here.credits)}.
      </p>
      {level !== 'off' && <div className="st-advice" aria-live="polite">
        {advice.checks.map((c) => <p key={c.text} className={c.ok ? 'st-advice__ok' : 'st-advice__no'}>{c.text}</p>)}
        {open ? (
          <>
            <p><strong className="st-advice__who">{COACH_NAME}:</strong> {advice.working}</p>
            <p className="st-advice__verdict">{advice.verdict}</p>
          </>
        ) : (
          <button type="button" className="st-btn st-btn--small" onClick={() => setOpen(true)}>Help me decide</button>
        )}
      </div>}
      <div className="st-actions">
        <button type="button" className="st-btn st-btn--primary" disabled={busy} onClick={onAccept} data-key="yes">Take the deal</button>
        <button type="button" className="st-btn" disabled={busy} onClick={onDecline} data-key="no">No thanks</button>
      </div>
    </section>
  );
}

/** A derelict wreck (A.6): pick up to three rooms; each is one question. */
export function WreckPanel({ searched, busy, onRoom, onLeave }: { searched: number[]; busy: boolean; onRoom: (room: number) => void; onLeave: () => void }) {
  return (
    <section className="st-panel st-panel--small" aria-labelledby="st-wreck-h">
      <h2 id="st-wreck-h" className="st-h">A derelict wreck! 🛸</h2>
      <p className="st-sub">An old ship drifts in the dark, nobody on board. You can search {WRECK_PICKS - searched.length} more room{WRECK_PICKS - searched.length === 1 ? '' : 's'}. Each room is one question: right finds what is there. Careful: some rooms have a sleeping robot!</p>
      <div className="st-rooms">
        {WRECK_ROOMS.map((r, i) => (
          <button key={r.id} type="button" className="st-room" disabled={busy || searched.includes(i)} onClick={() => onRoom(i)}>
            <span className="st-room__icon" aria-hidden="true">{r.icon}</span>
            <strong>{r.name}</strong>
            <span className="st-soft">{searched.includes(i) ? 'Searched' : r.what}</span>
          </button>
        ))}
      </div>
      <div className="st-actions">
        <button type="button" className="st-btn" disabled={busy} onClick={onLeave}>Fly on</button>
      </div>
    </section>
  );
}

/** Asteroid mining (A.6): each right answer drills deeper. Stop any time; a wrong answer ends the run. */
export function MinePanel({ depth, busy, onDrill, onStop }: { depth: number; busy: boolean; onDrill: () => void; onStop: () => void }) {
  const next = depth + 1;
  const prize = next <= 2 ? `${ORE_PER_DRILL} Ore` : next < MINE_DEPTH ? `crystals worth ${CRYSTAL_CREDITS * (next - 2)} cr` : 'a rare Star diamond!';
  return (
    <section className="st-panel st-panel--small" aria-labelledby="st-mine-h">
      <h2 id="st-mine-h" className="st-h">Asteroid mine ⛏️</h2>
      <div className="st-minebar" aria-label={`Depth ${depth} of ${MINE_DEPTH}`}>
        {Array.from({ length: MINE_DEPTH }, (_, i) => <span key={i} className={i < depth ? 'st-minebar--dug' : ''} />)}
      </div>
      <p className="st-sub">Depth {depth} of {MINE_DEPTH}. Next drill: {prize} A right answer drills deeper. A wrong one and the drill jams (you keep what you found). Stop any time.</p>
      <div className="st-actions">
        <button type="button" className="st-btn st-btn--primary" disabled={busy} onClick={onDrill} data-key="yes">Drill deeper ⛏️</button>
        <button type="button" className="st-btn" disabled={busy} onClick={onStop} data-key="no">Stop here</button>
      </div>
    </section>
  );
}

/** The Space Kraken (A.4): its tentacles hold the ship. Each right answer pries one off. */
export function KrakenPanel({ left, tries, busy, onPry, onLetGo }: { left: number; tries: number; busy: boolean; onPry: () => void; onLetGo: () => void }) {
  const art = krakenArt();
  return (
    <section className="st-panel st-panel--small" aria-labelledby="st-kraken-h">
      <h2 id="st-kraken-h" className="st-h">The Space Kraken! 🦑</h2>
      {art ? <img className="st-kraken" src={art} alt="" width={240} height={160} decoding="async" /> : null}
      <p className="st-sub">Giant tentacles have grabbed your ship! Pry them off one by one: each right answer pulls one off. A wrong answer and it squeezes the hull.</p>
      <p className="st-kraken-arms" aria-label={`${left} tentacles left`}>{'🦑'.repeat(left)}</p>
      <p className="st-sub">{left} of {KRAKEN_TENTACLES} tentacles still holding on. It lets go by itself after {KRAKEN_TRIES} tries ({KRAKEN_TRIES - tries} left).</p>
      <div className="st-actions">
        <button type="button" className="st-btn st-btn--primary" disabled={busy} onClick={onPry} data-key="yes">Pry a tentacle off!</button>
        <button type="button" className="st-btn" disabled={busy} onClick={onLetGo} data-key="no">Wriggle free (it wins)</button>
      </div>
    </section>
  );
}

/** A Star navy patrol (A.3): banned goods are on board. Run for it, or pay the fine as customs would. */
export function PatrolPanel({ banned, t, busy, maths, onRun, onPay }: { banned: number[]; t: Trader; busy: boolean; maths: boolean; onRun: () => void; onPay: () => void }) {
  const carried = banned.filter((g) => t.cargo[g] > 0);
  return (
    <section className="st-panel st-panel--small" aria-labelledby="st-patrol-h">
      <h2 id="st-patrol-h" className="st-h">Star navy patrol! 🚓</h2>
      <p className="st-sub">
        This is a Star navy planet, and you are carrying banned goods: {carried.map((g) => `${goodIcon(g)} ${t.cargo[g]} ${GOODS[g]}`).join(', ')}. A patrol ship is coming to check your hold.
      </p>
      <p className="st-sub">Run for it to keep your cargo: fast ships and a Pilot help{maths ? ', and a right answer gives your engines a big boost' : ''}. If they catch you, they take the goods and fine you. Or pay the fine now.</p>
      <div className="st-actions">
        <button type="button" className="st-btn st-btn--primary" disabled={busy} onClick={onRun} data-key="yes">Run for it! 💨</button>
        <button type="button" className="st-btn" disabled={busy} onClick={onPay} data-key="no">Pay the fine</button>
      </div>
    </section>
  );
}

/**
 * The perfect block (F.2): a ring closes on the ship; a tap as it meets the ship blocks the whole shot. The window is
 * generous (300 ms, 600 ms with less motion). Missing it is an ordinary raised shield.
 */
function BlockRing({ slow, onDone }: { slow: boolean; onDone: (perfect: boolean) => void }) {
  const CLOSE = slow ? 1600 : 1200;
  const WINDOW = slow ? 300 : 150;
  const start = useRef(performance.now());
  const done = useRef(false);
  const finish = (perfect: boolean) => {
    if (done.current) return;
    done.current = true;
    onDone(perfect);
  };
  useEffect(() => {
    const id = window.setTimeout(() => finish(false), CLOSE + WINDOW + 150);
    return () => window.clearTimeout(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <button type="button" className="stb-block" autoFocus onClick={() => finish(Math.abs(performance.now() - start.current - CLOSE) <= WINDOW)} aria-label="Tap when the ring meets your ship to block it all">
      <span className="stb-block__ship" aria-hidden="true">🛡️</span>
      <span className="stb-block__ring" style={{ animationDuration: `${CLOSE}ms` }} aria-hidden="true" />
      <span className="stb-block__text">Tap when the ring meets your ship!</span>
    </button>
  );
}

export function FightPanel({ t, fight, tier, log, busy, advice: suggestion, askFirst = false, quest, slow = false, bolt = false, onAct, onItem, onFly }: {
  t: Trader;
  /** A quest fight's own heading (Rust-Beard) and line, from questFightWords. */
  quest?: { title: string; line: string };
  fight: Fight;
  tier: number;
  log: string[];
  busy: boolean;
  /** Bolt's suggestion: a button and why (5.5). Advice only: every button still works. */
  advice?: FightAdvice | null;
  /** Help level Some: the suggestion waits until the pupil asks. */
  askFirst?: boolean;
  /** Less motion: a slower ring and a wider perfect-block window. */
  slow?: boolean;
  /** Help level Lots: Bolt says what the pirate's glow means. */
  bolt?: boolean;
  onAct: (action: 'charge' | 'shield' | 'flee', perfect?: boolean) => void;
  /** Use a Gear-shop special (F.5). */
  onItem?: (item: FightItem) => void;
  /** Take the controls: fly the fight in real time (only before the first round). */
  onFly?: () => void;
}) {
  const [ring, setRing] = useState(false);
  const shot = nextShot(fight);
  const words = SHOT_WORDS[shot];
  const bank = fight.bank ?? [];
  const items = SPECIALS.filter((sp) => sp.id !== 'capacitor' && sp.id !== 'tractor' && sp.id !== 'cloak' && (t.specials ?? []).includes(sp.id) && !(fight.used ?? []).includes(sp.id as FightItem));
  const wanted = wantedById(fight.wanted);
  const pirate = PIRATE_TIERS[tier];
  const armed = fightPower(t, fight) > 0;
  const ship = SHIPS[t.ship];
  const shieldMax = shieldPower(t);
  const [asked, setAsked] = useState(false);
  const advice = suggestion && (!askFirst || asked) ? suggestion : null;
  return (
    <section className="st-panel st-panel--fight" aria-labelledby="st-fight-h">
      <h2 id="st-fight-h" className="st-h">{quest?.title || (wanted ? `WANTED: ${wanted.name}! ☠️` : `${pirateName(tier, fight.style)} attack! ☠️`)}</h2>
      {ring && <BlockRing slow={slow} onDone={(perfect) => { setRing(false); onAct('shield', perfect); }} />}
      {fight.gentle && <p className="st-sub stq-fight">{quest?.line ?? `⭐ One of the Rust Raiders! Commander Vex's ${NAVY_LASER.name} is fitted for this fight. If you lose, they take nothing.`}</p>}
      <div className="st-meters">
        <Meter label="Your hull" value={fight.hull} max={ship.hull} tone="hull" />
        {shieldMax > 0 && <Meter label="Your shields" value={fight.shield} max={shieldMax} tone="shield" />}
        <Meter label={`${pirate.name} hull`} value={fight.pirateHull} max={pirateMaxHull(fight)} tone="pirate" />
      </div>
      <p className="st-soft st-fight-round">Round {Math.min(fight.round + 1, 6)} of 6</p>
      <p className={`stb-tell stb-tell--${shot}`} aria-live="polite"><span aria-hidden="true">{words.icon}</span> The pirate is glowing: <strong>{words.text}</strong> next{bolt ? <span className="stb-tell__bolt"> {COACH_NAME}: {words.bolt}</span> : null}</p>
      {bank.length > 0 && <p className="stb-bank">⚡ Banked charges: {bank.map((p, i) => <span key={i} className={`stb-charge ${p < 100 ? 'stb-charge--half' : ''}`}>{p < 100 ? 'half' : 'full'}</span>)}</p>}
      <div className="st-actions st-actions--fight">
        {(['charge', 'shield', 'flee'] as const).map((move) => {
          const tip = advice?.move === move;
          return (
            <button
              key={move}
              type="button"
              className={`st-btn st-btn--big ${move === 'charge' ? 'st-btn--primary' : ''} ${tip ? 'st-btn--suggest' : ''}`}
              disabled={busy || ring || (move === 'charge' && !armed)}
              onClick={() => (move === 'shield' ? setRing(true) : onAct(move))}
              aria-describedby={tip ? 'st-fight-tip' : undefined}
              data-coach={`fight-${move}`}
            >
              {move === 'charge' ? (bank.length ? `⚡ Fire a banked charge (${bank.length})` : '⚡ Charge the lasers') : move === 'shield' ? '🛡️ Raise shields' : `💨 Flee (${ship.fleePct}%)`}
              {tip && <span className="st-suggest" aria-hidden="true">{COACH_NAME} suggests</span>}
            </button>
          );
        })}
      </div>
      {items.length > 0 && onItem && (
        <div className="st-actions stb-items">
          {items.map((sp) => (
            <button key={sp.id} type="button" className="st-btn" disabled={busy || ring || (sp.id === 'missile' && !armed)} onClick={() => onItem(sp.id as FightItem)} title={sp.what}>
              {SPECIAL_ICONS[sp.id]} {sp.name}
            </button>
          ))}
        </div>
      )}
      {onFly && fight.round === 0 && <button type="button" className="st-btn st-btn--small" onClick={onFly}>🕹️ Take the controls</button>}
      {suggestion && !advice && (
        <button type="button" className="st-btn st-btn--small st-ask" onClick={() => setAsked(true)}><BoltFace size={22} /> Ask {COACH_NAME} what to do</button>
      )}
      {advice && (
        <p id="st-fight-tip" className="st-advice st-advice--fight">
          <strong className="st-advice__who">{COACH_NAME} suggests {advice.move === 'charge' ? '⚡ Charge' : advice.move === 'shield' ? '🛡️ Raise shields' : '💨 Flee'}:</strong> {advice.why}
        </p>
      )}
      {!armed && <p className="st-soft st-fight-hint">Your {ship.name} has no lasers yet, so all you can do is raise shields or run. Buy a laser at a shipyard!</p>}
      {armed && <p className="st-soft st-fight-hint">{bank.length ? 'A banked charge fires straight away.' : 'Charging asks a maths check: right is a full-power shot, wrong is a half-power shot.'} Raise shields, then tap as the ring meets your ship for a PERFECT BLOCK.</p>}
      <ul className="st-log" aria-live="polite">
        {log.map((l, i) => (
          <li key={`${i}-${l}`}>{l}</li>
        ))}
      </ul>
    </section>
  );
}
