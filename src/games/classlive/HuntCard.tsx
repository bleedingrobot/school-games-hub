/**
 * Code Hunt on the Class Live picker page and in the lobby (docs/HUNT-PLAN.md). Kept out of Projector.tsx so other
 * Class Live games built at the same time don't clash with it there.
 *
 * The lobby goes: pupils join, the teacher taps Make teams (teams of about 4, and who keeps their device), then Start.
 * The card also prints the ten posters (QR code, number and the 4 letters) and the teacher's sheet of where they go.
 */
import qrcode from 'qrcode-generator';
import { useState, type ComponentType } from 'react';
import { DEFAULT_HUNT_LENGTH, DEFAULT_HUNT_STOPS, HUNT_LENGTHS, HUNT_POSTERS, HUNT_STAND_IN, HUNT_STOPS, HUNT_TEAMS, qrText, type HuntGame, type HuntMode } from '../../../shared/classlive/hunt';
import type { HuntPublic } from '../../../shared/classlive/huntServer';
import { stationCode } from '../../../shared/classlive/jail';
import { liveNames } from '../../../shared/liveNames';
import { QrCode } from '../../teacher/BadgeCard';
import { stationUrl } from './JailCard';
import { useEdgeChoice } from './EdgeChoice';
import { painted } from './paintedArt';
import huntMap from './art/hunt-map.svg';
import huntMapLabelled from './art/hunt-map-labelled.svg';
import './headsup.css';
import './hunt.css';
import './jail.css';

export const huntPic = () => painted('pick', 'hunt', true) ?? huntMap;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);

/** The print page: one A4 poster per QR code, then the teacher's sheet (where each goes) and the pupils' map. */
export function posterPage(base: string): string {
  const posters = HUNT_POSTERS.map((p) => {
    const qr = qrcode(0, 'M');
    qr.addData(qrText(p));
    qr.make();
    return `<section class="poster">
      <h1>Code Hunt</h1>
      <div class="qr">${qr.createSvgTag({ cellSize: 12, margin: 2, scalable: true })}</div>
      <p class="code">${esc(p.code.split('').join(' '))}</p>
      <p class="how">Scan me with your team's device.<br>Camera not working? Type the 4 letters.</p>
      <p class="num">Poster ${p.n}</p>
    </section>`;
  }).join('');
  const rows = HUNT_POSTERS.map((p) => `<tr><td>${p.n}</td><td>${esc(p.code)}</td><td>${esc(p.place)}</td><td><b>${esc(p.square)}</b></td></tr>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>Code Hunt posters</title><base href="${esc(base)}">
<style>
  @page { size: A4 portrait; margin: 12mm; }
  body { margin: 0; font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; color: #12303a; }
  .poster, .sheet { page-break-after: always; break-after: page; height: 270mm; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 6mm; }
  .poster h1 { margin: 0; font-size: 42pt; letter-spacing: 1px; color: #1f4e79; }
  .qr { width: 150mm; height: 150mm; }
  .qr svg { width: 100%; height: 100%; }
  .code { margin: 0; font-size: 54pt; font-weight: 800; letter-spacing: 6px; }
  .how { margin: 0; font-size: 15pt; }
  .num { margin: 0; font-size: 12pt; color: #6a7c82; }
  .sheet { justify-content: flex-start; }
  .sheet h1 { margin: 0; font-size: 22pt; }
  .sheet table { border-collapse: collapse; font-size: 13pt; width: 100%; }
  .sheet th, .sheet td { border: 1px solid #b9c6ca; padding: 2.5mm 4mm; text-align: left; }
  .sheet img { width: 100%; height: auto; }
  .note { font-size: 11pt; color: #4b5d63; margin: 0; }
  @media screen { body { background: #e8eef0; } .poster, .sheet { background: #fff; margin: 10mm auto; width: 190mm; box-shadow: 0 2px 10px rgba(0,0,0,.15); padding: 8mm; box-sizing: border-box; } }
</style></head><body>
<section class="sheet">
  <h1>Code Hunt: where the posters go (teacher's copy)</h1>
  ${HUNT_STAND_IN ? '<p class="note">These are stand-in spots until James picks the ten places.</p>' : ''}
  <table><tr><th>Poster</th><th>Letters</th><th>Place</th><th>Square</th></tr>${rows}</table>
  <img src="${esc(huntMapLabelled)}" alt="School map with every place named">
</section>
<section class="sheet">
  <h1>Douglas Park School Map</h1>
  <p class="note">The pupils' map: streets and room numbers only. Print one for each team if you like.</p>
  <img src="${esc(huntMap)}" alt="School map with a grid, A to U and 1 to 17">
</section>
${posters}
<script>window.addEventListener('load', () => setTimeout(() => window.print(), 400));</script>
</body></html>`;
}

function printPosters() {
  const w = window.open('', '_blank');
  if (!w) return;
  w.document.open();
  w.document.write(posterPage(window.location.href));
  w.document.close();
}

export function HuntCard({ busy, hostOk, onOpen, Art }: {
  busy: boolean;
  hostOk: boolean;
  onOpen: (body: Record<string, unknown>) => void;
  Art: ComponentType<{ pic: string | null }>;
}) {
  const run = useEdgeChoice('hunt');
  const [stops, setStops] = useState<number>(DEFAULT_HUNT_STOPS);
  const [length, setLength] = useState<number>(DEFAULT_HUNT_LENGTH);
  const [mode, setMode] = useState<HuntMode>('grid');
  const [chest, setChest] = useState(false);
  const [reo, setReo] = useState(true);
  // "Start with my class" (James, 17 Dec 2026): the class list, tap away pupils off, team iPads type a code.
  const [byCode, setByCode] = useState(false);
  const chips = <T extends number,>(label: string, list: readonly T[], value: T, set: (v: T) => void, word: (v: T) => string) => (
    <div className="cl-opt">
      <span className="cl-opt__label">{label}</span>
      <div className="cl-chips" role="group" aria-label={label}>
        {list.map((v) => (
          <button key={v} type="button" className={`cl-choice ${value === v ? 'cl-choice--on' : ''}`} aria-pressed={value === v} onClick={() => set(v)}>{word(v)}</button>
        ))}
      </div>
    </div>
  );
  return (
    <section className="cl-card cl-card--active" aria-label="Code Hunt">
      <Art pic={huntPic()} />
      <h2 className="cl-card__name">🗺️ Code Hunt</h2>
      <p className="cl-card__blurb">A map treasure hunt round the school. Answer a question, get a clue (coordinates or compass directions), find the poster and scan it.</p>
      <ul className="ch-card-how">
        <li>Put up the 10 posters first: <button type="button" className="ch-link" onClick={printPosters}>🖨 Print the posters and the map</button></li>
        <li>Pupils join on their own devices. You tap Make teams; each team's first pupil keeps their device.</li>
        <li>Every team gets its own route, so following another team never works.</li>
      </ul>
      <div className="cl-opt">
        <span className="cl-opt__label">Team iPads</span>
        <div className="cl-chips" role="group" aria-label="Team iPads">
          <button type="button" className={`cl-choice ${!byCode ? 'cl-choice--on' : ''}`} aria-pressed={!byCode} onClick={() => setByCode(false)}>👤 Pupils sign in and join</button>
          <button type="button" className={`cl-choice ${byCode ? 'cl-choice--on' : ''}`} aria-pressed={byCode} onClick={() => setByCode(true)}>🔢 Start with my class (no sign-ins)</button>
        </div>
      </div>
      {byCode && <p className="ch-card-note">Your class list loads: tap anyone who is away, then Make teams. One pupil from each team is picked to get an iPad, go to <b>/#/station</b> and type their team's code. "My class" only.</p>}
      {HUNT_STAND_IN && <p className="ch-card-note">The posters' places are stand-ins until James picks the ten spots.</p>}
      <div className="cl-opt">
        <span className="cl-opt__label">Clues</span>
        <div className="cl-chips" role="group" aria-label="Clues">
          {([['grid', '🔢 Grid Map: coordinates like F8'], ['compass', '🧭 Compass Points: Raki, Tonga, Rāwhiti, Uru']] as const).map(([v, word]) => (
            <button key={v} type="button" className={`cl-choice ${mode === v ? 'cl-choice--on' : ''}`} aria-pressed={mode === v} onClick={() => setMode(v)}>{word}</button>
          ))}
        </div>
      </div>
      {mode === 'compass' && (
        <div className="cl-opt">
          <span className="cl-opt__label">Compass words</span>
          <div className="cl-chips" role="group" aria-label="Compass words">
            <button type="button" className={`cl-choice ${reo ? 'cl-choice--on' : ''}`} aria-pressed={reo} onClick={() => setReo(true)}>Te reo + English: Raki (north)</button>
            <button type="button" className={`cl-choice ${!reo ? 'cl-choice--on' : ''}`} aria-pressed={!reo} onClick={() => setReo(false)}>English only: North</button>
          </div>
        </div>
      )}
      <div className="cl-opt">
        <span className="cl-opt__label">Chest Code</span>
        <div className="cl-chips" role="group" aria-label="Chest Code">
          <button type="button" className={`cl-choice ${!chest ? 'cl-choice--on' : ''}`} aria-pressed={!chest} onClick={() => setChest(false)}>Off</button>
          <button type="button" className={`cl-choice ${chest ? 'cl-choice--on' : ''}`} aria-pressed={chest} onClick={() => setChest(true)}>🔐 On: each poster gives a digit, open the chest to finish</button>
        </div>
      </div>
      {chips('Posters each team finds', HUNT_STOPS, stops, setStops, (v) => `${v}`)}
      {chips('Timer', HUNT_LENGTHS, length, setLength, (v) => `${v} min`)}
      {run.node}
      <button type="button" className="cl-btn cl-btn--go" disabled={busy || !hostOk} onClick={() => onOpen({ stops, length, mode, chest, reo, ...(byCode ? { stations: true } : {}), ...run.extra })}>{busy ? 'Opening…' : 'Open the room'}</button>
    </section>
  );
}

/** The lobby's middle: who joined, then (after Make teams) the teams and who keeps their device. */
export function HuntLobbyHead({ game, showNames, byCode }: { game: HuntPublic; showNames: boolean; byCode?: boolean }) {
  if (game.stations) {
    const ready = game.teams.filter((t) => t.ready).length;
    return (
      <>
        <h1 className="cl-lobby__title">Code Hunt</h1>
        <div className="cl-lobby__fact">{game.made ? `${ready} of ${game.teams.length} iPads ready` : 'Who is here?'}</div>
      </>
    );
  }
  if (!game.made) {
    return (
      <>
        <h1 className="cl-lobby__title">Code Hunt</h1>
        <div className="cl-lobby__fact">Teams of about 4</div>
        <p className="cl-lobby__ask">{byCode ? 'Type the code to join.' : 'Join on your own device.'} Each team finds {game.stops} posters{game.mode === 'compass' ? ' by compass' : ''}{game.chest ? ', then opens their chest' : ''}. When everyone is in, your teacher makes the teams.</p>
      </>
    );
  }
  return (
    <>
      <h1 className="cl-lobby__title">Code Hunt</h1>
      <div className="cl-lobby__fact">{game.teams.length} {game.teams.length === 1 ? 'team' : 'teams'}</div>
      <div className="hu-lobby-teams">
        {game.teams.map((t) => (
          <div key={t.name} className="hu-lobby-team" style={{ borderColor: t.colour }}>
            <b style={{ color: t.colour }}>{t.name}</b>
            {showNames && t.device ? (
              <>
                <span className="hu-lobby-team__first">📱 {t.device.name} keeps their device</span>
                <span>{t.order.filter((p) => p.id !== t.device?.id).map((p) => p.name).join(', ')}</span>
              </>
            ) : <span>{t.size} players</span>}
          </div>
        ))}
      </div>
      <p className="cl-lobby__ask">Sit with your team. Only the 📱 device stays out. Everyone else, put yours away! Each team finds {game.stops} posters.</p>
    </>
  );
}

/**
 * "Start with my class" on the teacher's screen (James, 17 Dec 2026): before Make teams, the class list (tap anyone away);
 * after, each team's starter, its iPad code and QR, and ✅ once the iPad has typed it.
 */
export function HuntStationsLobby({ game, room, onAway }: { game: HuntGame; room: number; onAway: (pupil: string, away: boolean) => void }) {
  if (!game.stations) return null;
  const names = liveNames(Object.fromEntries(game.roster.map((p) => [p.id, p.name])));
  if (!game.made) {
    const list = [...game.roster].sort((a, b) => (names[a.id] ?? '').localeCompare(names[b.id] ?? ''));
    const away = new Set(game.away ?? []);
    return (
      <div className="jl-st-lobby">
        <div className="jl-st-away">
          <div className="jl-st-away__say">{list.length - away.size} of {list.length} here. Tap anyone who is away (tap again to bring them back), then Make teams.</div>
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
  return (
    <div className="jl-st-lobby">
      <div className="jl-st-code__say ch-st-say">Starters: get an iPad, go to <b>{`${window.location.host}${window.location.pathname}#/station`}</b> (or scan) and type your team's code.</div>
      <div className="ch-st-teams">
        {game.teams.map((t, i) => {
          const st = game.stations?.teams[i];
          const code = st ? stationCode(room, st.pin) : '';
          const colour = HUNT_TEAMS[i % HUNT_TEAMS.length];
          return (
            <div key={i} className={`ch-st-team ${t.ready ? 'ch-st-team--ready' : ''}`} style={{ borderColor: colour.colour }}>
              <b className="ch-st-team__name" style={{ color: colour.colour }}>{colour.name} team</b>
              <span className="ch-st-team__starter">⭐ {t.device ? names[t.device] ?? 'A player' : '—'}</span>
              {t.ready
                ? <span className="ch-st-team__ready">✅ Ready!</span>
                : <>
                  <b className="ch-st-team__code" aria-label={`Code ${code.split('').join(' ')}`}>{code}</b>
                  {code && <div className="ch-st-team__qr"><QrCode text={stationUrl(code)} label={`QR code for the ${colour.name} team iPad`} /></div>}
                </>}
              <span className="ch-st-team__rest">{t.order.filter((id) => id !== t.device).map((id) => names[id] ?? 'A player').join(', ')}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
