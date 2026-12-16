/**
 * Real-life Four Corners on the Class Live picker page and in the lobby (docs/JAIL-PLAN.md). Kept out of Projector.tsx
 * so other Class Live games built at the same time don't clash with it there.
 */
import { useState, type ComponentType } from 'react';
import { MAP_WORDS, MAPS, type CornerMap } from '../../../shared/classlive/corners';
import { DEFAULT_NEED, NEEDS, stationCode, type JailGame, type Need } from '../../../shared/classlive/jail';
import { rosterNames } from '../../../shared/classlive/jailServer';
import { QrCode } from '../../teacher/BadgeCard';
import { useEdgeChoice } from './EdgeChoice';
import { painted } from './paintedArt';
import './jail.css';

export const jailPic = () => painted('pick', 'jail', true) ?? painted('corners', 'jail-jungle', true) ?? painted('pick', 'corners', true);

export function JailCard({ busy, hostOk, onOpen, Timer, Art }: {
  busy: boolean;
  hostOk: boolean;
  onOpen: (body: Record<string, unknown>) => void;
  Timer: ComponentType<{ length: number; setLength: (m: number) => void }>;
  Art: ComponentType<{ pic: string | null }>;
}) {
  const jailRun = useEdgeChoice('jail');
  const [map, setMap] = useState<CornerMap | 'any'>('any');
  const [need, setNeed] = useState<Need>(DEFAULT_NEED);
  const [length, setLength] = useState(0);
  // "Start with my class" (James, 16 Dec 2026 NZ): the station iPads type a code, so no pupil signs in. An extra way to
  // start; pupils signing in on the stations stays the first choice.
  const [byCode, setByCode] = useState(false);
  return (
    <section className="cl-card cl-card--active" aria-label="Real-life Four Corners">
      <Art pic={jailPic()} />
      <h2 className="cl-card__name">🏫 Real-life Four Corners</h2>
      <p className="cl-card__blurb">Play Four Corners for real in the room. The big screen runs the countdown and the dice.</p>
      <div className="cl-opt">
        <span className="cl-opt__label">Jail station iPads</span>
        <div className="cl-chips" role="group" aria-label="Jail station iPads">
          <button type="button" className={`cl-choice ${!byCode ? 'cl-choice--on' : ''}`} aria-pressed={!byCode} onClick={() => setByCode(false)}>👤 Pupils sign in and join</button>
          <button type="button" className={`cl-choice ${byCode ? 'cl-choice--on' : ''}`} aria-pressed={byCode} onClick={() => setByCode(true)}>🔢 Start with my class (no sign-ins)</button>
        </div>
      </div>
      <ul className="jl-card-how">
        {byCode
          ? <li>Your class list loads by itself: tap anyone who is away. Type the code on the big screen into a few iPads (go to <b>/#/station</b> or scan the QR) and they become jail stations. Nobody signs in. "My class" only.</li>
          : <li>Put a few iPads in the middle as jail stations. Pupils sign in and join as usual.</li>}
        <li>Out? Tap your name on any station (no sign-in) and get the questions right.</li>
        <li>The big screen flashes their name: back in the game!</li>
      </ul>
      <div className="cl-opt">
        <span className="cl-opt__label">Right answers to get out</span>
        <div className="cl-chips" role="group" aria-label="Right answers to get out">
          {NEEDS.map((n) => (
            <button key={n} type="button" className={`cl-choice ${need === n ? 'cl-choice--on' : ''}`} aria-pressed={need === n} onClick={() => setNeed(n)}>{n}</button>
          ))}
        </div>
      </div>
      <div className="cl-opt">
        <span className="cl-opt__label">Which map?</span>
        <div className="cl-chips" role="group" aria-label="Map">
          <button type="button" className={`cl-choice ${map === 'any' ? 'cl-choice--on' : ''}`} aria-pressed={map === 'any'} onClick={() => setMap('any')}>Surprise me</button>
          {MAPS.map((m) => (
            <button key={m} type="button" className={`cl-choice ${map === m ? 'cl-choice--on' : ''}`} aria-pressed={map === m} onClick={() => setMap(m)}>{MAP_WORDS[m].name}</button>
          ))}
        </div>
      </div>
      <Timer length={length} setLength={setLength} />
      {jailRun.node}
      <button type="button" className="cl-btn cl-btn--go" disabled={busy || !hostOk} onClick={() => onOpen({ length, need, ...(map === 'any' ? {} : { map }), ...(byCode ? { stations: true } : {}), ...jailRun.extra })}>{busy ? 'Opening…' : 'Open the room'}</button>
    </section>
  );
}

export function JailLobbyHead({ need, byCode, stations }: { need: Need; byCode?: boolean; stations?: boolean }) {
  // "Start with my class": the station code and the away list need the room, so the head stays small.
  if (stations) {
    return (
      <>
        <h1 className="cl-lobby__title">Real-life Four Corners</h1>
        <p className="cl-lobby__ask">{need} right answers to get out of jail. Put a few iPads in the jail with the code below, then Start.</p>
      </>
    );
  }
  return (
    <>
      <h1 className="cl-lobby__title">Real-life Four Corners</h1>
      <div className="cl-lobby__fact">{need} right answers to get out of jail</div>
      <div className="jl-lobby-icons" aria-hidden="true">{['🏃', '🎲', '📱', '🎉'].map((x, i) => <i key={i} style={{ animationDelay: `${i * 0.18}s` }}>{x}</i>)}</div>
      <p className="cl-lobby__ask">{byCode ? 'Type the code and your name goes on every jail station. Then put a few iPads in the jail.' : "Join on an iPad, then put it in the jail. Everyone's name is on every jail station."}</p>
    </>
  );
}

/** Where a station iPad goes: this site's station page, with the code filled in (for the QR). */
export const stationUrl = (code: string) => `${window.location.origin}${window.location.pathname}#/station/${code}`;

/**
 * "Start with my class" in the lobby (James, 16 Dec 2026 NZ): the station code and its QR, and the class list to tap
 * pupils who are away off the stations (tap again to put them back).
 */
export function JailStationsLobby({ game, room, onAway }: { game: JailGame; room: number; onAway: (pupil: string, away: boolean) => void }) {
  if (!game.stations) return null;
  const code = stationCode(room, game.stations.pin);
  const names = rosterNames(game);
  const list = [...game.roster].sort((a, b) => (names[a.id] ?? '').localeCompare(names[b.id] ?? ''));
  const away = new Set(game.away ?? []);
  const here = list.length - list.filter((p) => away.has(p.id)).length;
  return (
    <div className="jl-st-lobby">
      <div className="jl-st-code">
        <div className="jl-st-code__qr"><QrCode text={stationUrl(code)} label="QR code for a jail station" /></div>
        <div>
          <div className="jl-st-code__say">Jail station iPads: scan, or go to <b>{`${window.location.host}${window.location.pathname}#/station`}</b> and type</div>
          <b className="jl-st-code__code" aria-label={`Station code ${code.split('').join(' ')}`}>{code}</b>
          <div className="jl-st-code__note">Nobody signs in. Type it on as many iPads as you like.</div>
        </div>
      </div>
      <div className="jl-st-away">
        <div className="jl-st-away__say">{here} of {list.length} here. Tap anyone who is away (tap again to bring them back).</div>
        <ul className="jl-st-away__names">
          {list.map((p) => {
            const off = away.has(p.id);
            return (
              <li key={p.id}>
                <button type="button" className={`jl-st-away__name ${off ? 'jl-st-away__name--off' : ''}`} aria-pressed={off} onClick={() => onAway(p.id, !off)}>
                  {off ? '🚫 ' : ''}{names[p.id] ?? 'A player'}{off ? ' (away)' : ''}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
