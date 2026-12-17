/**
 * The Alien Invasion on screen (B.1, docs/plans/trader-frontier/PLAN.md): the Decode quest card, the red alert bar and
 * invasion news once the aliens are here, and the Arrival day scene. All per pupil.
 */
import type { Galaxy } from '../../../shared/trader/galaxy';
import { DECODE_STEPS, GRID_PRICE, OCCUPIED_COUNT, SCIENTIST, arrived, decodeTarget, decoded, isOccupied, occupiedPlanets, type Invasion } from '../../../shared/trader/invasion';
import { CODEX, RAID_BOUNTY, RAID_DRONES } from '../../../shared/trader/alientech';
import { DEFENDER_TITLE, ENDINGS, type Ending } from '../../../shared/trader/queen';
import { invasionArt } from './art/paint';
import { speak, stopSpeaking } from '../../speech';
import { useEffect } from 'react';
import { ARRIVAL_LINE, NEWS_VOICE_FOLDER, newsVoiceLine } from './newsVoice';

/** 🔊 Bella reads a news line (her clip when there is one, else the device's voice). */
function HearNews({ text }: { text: string }) {
  const say = newsVoiceLine(text);
  return (
    <button type="button" className="st-linkbtn st-invasion__hear" aria-label="Hear the news" title="Hear the news" onClick={() => (say ? speak(say, NEWS_VOICE_FOLDER) : speak(text))}>
      🔊
    </button>
  );
}

/** The Decode card (before Arrival day) or the red alert bar and the news (after). Nothing before the signal. */
export function InvasionStrip({ galaxy, invasion, here, day, credits = 0, onShowMap, busy = false, onZapProbe, onGrid, onDefend, onEnding }: { galaxy: Galaxy; invasion: Invasion | undefined; here?: number; /** Today (for a Forge raid, B.5). */ day?: number; credits?: number; onShowMap: (planet: number) => void; busy?: boolean; onZapProbe?: () => void; onGrid?: () => void; onDefend?: () => void; /** B.6: pick or change the ending. */ onEnding?: (pick: Ending) => void }) {
  if (!invasion) return null;
  const news = [...(invasion.news ?? [])].reverse().slice(0, 3);
  if (!decoded(invasion)) {
    const step = DECODE_STEPS[invasion.step];
    const target = decodeTarget(galaxy, invasion.step);
    const picture = invasionArt(`signal-${invasion.step}`);
    return (
      <section className="st-invasion st-invasion--decode" aria-label="Decode the signal">
        {picture ? <img src={picture} alt="" width={96} height={96} className="st-invasion__pic" draggable={false} /> : <span className="st-invasion__emoji" aria-hidden="true">📡</span>}
        <div>
          <strong>{SCIENTIST.emoji} Decode the signal</strong> (fragment {invasion.step + 1} of {DECODE_STEPS.length}): {step.hint}
          {target !== null && (
            <>
              {' '}
              <button type="button" className="st-linkbtn" onClick={() => onShowMap(target)}>Show {galaxy.planets[target].name} on the chart</button>
            </>
          )}
          {news[0] && <p className="st-invasion__news">📰 {news[0].text} <HearNews text={news[0].text} /></p>}
        </div>
      </section>
    );
  }
  if (invasion.queen) {
    const now = invasion.ending;
    const other: Ending | null = now ? (now === 'peace' ? 'victory' : 'peace') : null;
    return (
      <section className="st-invasion st-invasion--decode st-invasion--over" aria-label="The invasion is over">
        <div>
          <strong>👑 The Hive Queen is beaten! You are a {DEFENDER_TITLE}.</strong>
          {!now ? (
            <>
              <p className="st-sub">How should the invasion end? Both are good, and the Glim will let you change your mind later.</p>
              {(Object.keys(ENDINGS) as Ending[]).map((k) => (
                <p key={k} className="st-rift__line">
                  <span>{ENDINGS[k].emoji} <strong>{ENDINGS[k].name}</strong>: {ENDINGS[k].what}</span>
                  {onEnding && <button type="button" className="st-btn st-btn--small st-btn--primary" disabled={busy} onClick={() => onEnding(k)}>Choose {ENDINGS[k].name}</button>}
                </p>
              ))}
            </>
          ) : (
            <>
              <p className="st-sub">{ENDINGS[now].emoji} You chose <strong>{ENDINGS[now].name}</strong>. {ENDINGS[now].what}</p>
              {other && onEnding && <button type="button" className="st-linkbtn" disabled={busy} onClick={() => onEnding(other)}>🫧 Ask the Glim Elder to change it to {ENDINGS[other].name}</button>}
            </>
          )}
          <ul className="st-invasion__list">
            {news.slice(0, 2).map((n, i) => <li key={i}>📰 {n.text} <HearNews text={n.text} /></li>)}
          </ul>
          <Codex seen={invasion.codex ?? []} />
        </div>
      </section>
    );
  }
  return (
    <section className="st-invasion st-invasion--alert" aria-label="Red alert">
      <p className="st-invasion__alert"><span aria-hidden="true">🚨</span> RED ALERT: the aliens are in your galaxy.</p>
      {invasion.probe && (
        <p className="st-invasion__probe">
          📡 A Watcher probe is following you! Destroy it within {invasion.probe.jumps} {invasion.probe.jumps === 1 ? 'jump' : 'jumps'} or it calls a mothership.{' '}
          {onZapProbe && <button type="button" className="st-btn st-btn--small st-btn--primary" disabled={busy} onClick={onZapProbe}>Zap the probe!</button>}
        </p>
      )}
      {invasion.raid && invasion.raid.day === day && onDefend && (
        <p className="st-invasion__probe">
          🌟 Alien drones are raiding your Forge system! Its tech zapped {invasion.raid.defended} already; {RAID_DRONES - invasion.raid.defended} are left. Beat them off for {RAID_BOUNTY.toLocaleString('en-NZ')} cr.{' '}
          <button type="button" className="st-btn st-btn--small st-btn--primary" disabled={busy} onClick={onDefend}>Defend my system!</button>
        </p>
      )}
      <p className="st-invasion__war">
        👾 The Hive holds {occupiedPlanets(galaxy).filter((p) => isOccupied(galaxy, invasion, p)).length} of {OCCUPIED_COUNT} planets (shown 👾 on the chart). Land on one to fight for it. Planets near them pay double for Food, Medicine and Machines.
      </p>
      {here !== undefined && (invasion.freed ?? []).includes(here) && !(invasion.grids ?? []).includes(here) && onGrid && (
        <p className="st-invasion__probe">
          🛡️ You freed {galaxy.planets[here].name}. A defence grid stops the Hive taking it back.{' '}
          <button type="button" className="st-btn st-btn--small" disabled={busy || credits < GRID_PRICE} onClick={onGrid}>Build a grid ({GRID_PRICE.toLocaleString('en-NZ')} cr)</button>
        </p>
      )}
      <ul className="st-invasion__list">
        {news.map((n, i) => <li key={i}>📰 {n.text} <HearNews text={n.text} /></li>)}
      </ul>
      <Codex seen={invasion.codex ?? []} />
    </section>
  );
}

/** Arrival day: the chart cracks open with a purple rift and Galaxy News breaks in. Shown once, when it happens. */
export function ArrivalScene({ onClose }: { onClose: () => void }) {
  const picture = invasionArt('arrival');
  useEffect(() => {
    speak(ARRIVAL_LINE, NEWS_VOICE_FOLDER);
    return stopSpeaking;
  }, []);
  return (
    <div className="st-arrival" role="dialog" aria-modal="true" aria-label="The aliens have arrived">
      <div className="st-arrival__rift" aria-hidden="true">{picture && <img src={picture} alt="" draggable={false} />}</div>
      <div className="st-arrival__card">
        <p className="st-arrival__breaking">GALAXY NEWS · BREAKING</p>
        <h2>A purple rift has torn open the edge of the galaxy!</h2>
        <p>{SCIENTIST.emoji} {SCIENTIST.name}: &quot;The message was real, Captain. Alien ships are pouring through. Keep trading, keep your shields up, and watch the news. The galaxy needs you.&quot;</p>
        <button type="button" className="st-btn st-btn--primary" onClick={onClose} autoFocus>To battle stations!</button>
      </div>
    </div>
  );
}

export const invaded = (invasion: Invasion | undefined): boolean => arrived(invasion) && !invasion?.queen;

/** The alien codex (B.5): every alien met is scanned in, with a made-up fact and a real space fact. */
function Codex({ seen }: { seen: readonly string[] }) {
  return (
    <details className="st-codex">
      <summary>📖 Alien codex ({seen.length} of {CODEX.length})</summary>
      <ul className="st-codex__list">
        {CODEX.map((c) => {
          if (!seen.includes(c.id)) return <li key={c.id} className="st-codex__entry st-codex__entry--unknown"><span className="st-codex__pic" aria-hidden="true">❓</span><div><strong>Not met yet</strong></div></li>;
          const picture = invasionArt(`codex-${c.id}`);
          return (
            <li key={c.id} className="st-codex__entry">
              {picture ? <img className="st-codex__pic" src={picture} alt="" width={72} height={72} loading="lazy" decoding="async" /> : <span className="st-codex__pic" aria-hidden="true">{c.emoji}</span>}
              <div>
                <strong>{c.name}</strong>
                <p>{c.made}</p>
                <p className="st-codex__real">🔭 Real space fact: {c.real}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </details>
  );
}

/** B.6: the ending just picked, shown once: a victory parade, or the Hive opening its shops. */
export function EndingScene({ pick, onClose }: { pick: Ending; onClose: () => void }) {
  const picture = invasionArt(`ending-${pick}`);
  useEffect(() => {
    speak(pick === 'peace' ? 'Peace! The Hive lays down its drones and opens alien shops on every planet.' : 'Victory! The Rift is closed for good, and the whole galaxy holds a parade.', NEWS_VOICE_FOLDER);
    return stopSpeaking;
  }, [pick]);
  return (
    <div className="st-arrival st-ending" role="dialog" aria-modal="true" aria-label={ENDINGS[pick].name}>
      <div className="st-arrival__rift" aria-hidden="true">{picture && <img src={picture} alt="" draggable={false} />}</div>
      <div className="st-arrival__card">
        <p className="st-arrival__breaking">GALAXY NEWS · {pick === 'victory' ? 'VICTORY' : 'PEACE'}</p>
        <h2>{pick === 'victory' ? 'The Rift is closed. The galaxy is safe!' : 'Peace! The Hive will trade, not fight.'}</h2>
        {pick === 'victory' ? (
          <p className="st-ending__parade" aria-hidden="true">🚀🎉🛸🎊🚀🎉🛸🎊🚀</p>
        ) : (
          <p className="st-ending__parade" aria-hidden="true">👾🕊️🫧🛍️👾🕊️🫧🛍️</p>
        )}
        <p>{SCIENTIST.emoji} {SCIENTIST.name}: &quot;{pick === 'victory' ? 'Every planet is cheering your name, Captain. There is a parade on every world tonight!' : 'The Glim helped the Hive see sense. Look for alien shops on every planet now.'}&quot;</p>
        <button type="button" className="st-btn st-btn--primary" onClick={onClose} autoFocus>Hooray!</button>
      </div>
    </div>
  );
}
