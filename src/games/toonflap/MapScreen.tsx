/** The map: a cartoon trail through the 10 worlds, and World 2's 10 (Toon Studios, levels 11 to 20) (docs/TOON-FLAP-PLAN.md, section 1). Tap a lit stop to fly it. */
import { FLYERS, finishesToUnlock, levelOpen, levelRecord, nextStep, openedLevel, opensTomorrow, skyDashOpen, unlockRuns, type Progress } from '../../../shared/toonflap/collection';
import { BOSS_FLYER_WINS, BOSS_HITS } from '../../../shared/toonflap/config';
import { cupOpen } from '../../../shared/toonflap/cup';
import { BOSS_LEVELS, inSeason, isWorld2, levelById, levelLabel, LEVELS, LEVELS2, pickupOf, SEASONAL_LEVELS, seasonWords, TRAIL, trailPlace } from '../../../shared/toonflap/levels';
import { useCallback, useEffect, useState } from 'react';
import type { CupBoard } from './backend';
import { CupPanel } from './CupPanel';
import { KeyBadge } from '../../kit';
import { DASH_LINES, HELP_SETTINGS, type HelpSetting } from './guide';
import { screenArt } from './art/art';
import { HubButtons } from './HubButtons';
import { TurnPhoneCard } from '../../components/PhoneKit';

/** A painted picture as a soft page background (the list stays easy to read over it). */
export const paintedBackground = (url: string | undefined) =>
  url ? { backgroundImage: `linear-gradient(rgba(255,255,255,0.55), rgba(255,255,255,0.7)), url(${url})`, backgroundSize: 'cover', backgroundPosition: 'center top', backgroundAttachment: 'local' } : undefined;

/** The revive potion: James's painting, or the emoji until it loads. */
export function PotionIcon({ size = 22 }: { size?: number }) {
  const url = screenArt('potion');
  return url ? <img src={url} alt="" width={size} height={size} style={{ verticalAlign: 'middle' }} /> : <span aria-hidden="true">🧪</span>;
}

/** Each world's colours (top, bottom, accent) and a picture word, for its stop on the trail. */
export const LEVEL_LOOK: Array<{ a: string; b: string; icon: string }> = [
  { a: '#A9D8F0', b: '#9CCB6B', icon: '🌻' },
  { a: '#F7E3A1', b: '#D9783B', icon: '🌵' },
  { a: '#2E9BD6', b: '#FF7FA8', icon: '🫧' },
  { a: '#EFE2C2', b: '#F2C744', icon: '🧀' },
  { a: '#6FB8E8', b: '#FBE48A', icon: '🍩' },
  { a: '#2B2A5C', b: '#7FB069', icon: '👻' },
  { a: '#8FC3E8', b: '#F4F6F8', icon: '🌲' },
  { a: '#F7C77A', b: '#F26B1D', icon: '🌋' },
  { a: '#141E4A', b: '#FF3E9A', icon: '🤖' },
  { a: '#1D2340', b: '#F28C38', icon: '🪐' },
  // 11: Christmas Coast (seasonal)
  { a: '#2FB7C8', b: '#D7263D', icon: '🎄' },
  // 12 to 21: World 2, Toon Studios (levels 11 to 20)
  { a: '#cfcfcf', b: '#3a3a3a', icon: '🎞️' },
  { a: '#f4ecd6', b: '#d7263d', icon: '📰' },
  { a: '#ffd1e8', b: '#9be3c8', icon: '🍬' },
  { a: '#f29c4b', b: '#1f4d4a', icon: '🦉' },
  { a: '#ffe14d', b: '#e8344e', icon: '💥' },
  { a: '#4fb3a9', b: '#e2443b', icon: '🎩' },
  { a: '#a9d6f5', b: '#7cc576', icon: '☁️' },
  { a: '#5c94fc', b: '#4a56e8', icon: '👾' },
  { a: '#e8b21c', b: '#d6302b', icon: '🧱' },
  { a: '#f28a3b', b: '#5b2a86', icon: '⚡' },
  // 22: Matariki Sky (winter night), 23: Easter Egg Sky (pastel spring) (seasonal)
  { a: '#0b1431', b: '#f5d76e', icon: '⭐' },
  { a: '#ffb3d9', b: '#9a6a4a', icon: '🥚' },
  // 24 to 27: the bosses (Grumble Cloud, Robo Crow, Ink Blob, Big Balloon Baron)
  { a: '#4b5568', b: '#ffd166', icon: '⛈️' },
  { a: '#0a0f2e', b: '#ff3e9a', icon: '🤖' },
  { a: '#2a1f5a', b: '#f4ecd6', icon: '🖋️' },
  { a: '#ff9a5c', b: '#d6317f', icon: '🎈' },
];

export const lookOf = (n: number) => LEVEL_LOOK[n - 1] ?? LEVEL_LOOK[0];

export const MEDAL_ICON = { gold: '🥇', silver: '🥈', bronze: '🥉' } as const;
export const MEDAL_WORD = { gold: 'Gold', silver: 'Silver', bronze: 'Bronze' } as const;

export const fmtSeconds = (s: number | null): string => (s === null ? '' : `${s.toFixed(1)} s`);

export function MapScreen({ progress, today, winsLeft, dashesLeft, maths, gentle, onGentle, onPlay, onDash, onHangar, onHowTo, busy, error, help = 'lots', onHelp, onReplayGuide, voice, talk, loadCup }: {
  progress: Progress;
  /** The Weekly Cup's board (the Cup button shows once Donut Town is finished). */
  loadCup?: () => Promise<CupBoard>;
  /** Sky Dash (open after level 5). */
  onDash?: () => void;
  /** The NZ day, for the one-new-level-a-day rule. */
  today: string;
  /** Level wins and Sky Dash goes left today (null: Unlimited today; undefined: not known, so no count shown). */
  winsLeft?: number | null;
  dashesLeft?: number | null;
  maths: boolean;
  gentle: boolean;
  onGentle: (on: boolean) => void;
  onPlay: (n: number) => void;
  onHangar: () => void;
  onHowTo: () => void;
  busy: boolean;
  error: string | null;
  /** First-time tips: Lots, Some or Off. */
  help?: HelpSetting;
  onHelp?: (h: HelpSetting) => void;
  onReplayGuide?: () => void;
  voice?: { on: boolean; setOn: (on: boolean) => void; available: boolean };
  talk?: (text: string) => void;
}) {
  const step = nextStep(progress, today);
  // Bella says what to do next as the map opens.
  useEffect(() => talk?.(step), [step, talk]);
  const outOfWins = winsLeft === 0;
  const dashOpen = skyDashOpen(progress);
  const outOfDashes = dashesLeft === 0;
  const next = TRAIL.find((l) => levelRecord(progress, l.id).finishes === 0 && levelOpen(progress, l.n, today));
  // World 2 (Toon Studios) shows once Cosmic Storm is done; the map opens on the world the pupil is flying in.
  const world2Open = levelRecord(progress, LEVELS[LEVELS.length - 1].id).finishes > 0;
  const [cup, setCup] = useState(false);
  const cupLoad = useCallback(() => (loadCup ?? (() => Promise.reject(new Error('no cup'))))(), [loadCup]);
  const [world, setWorld] = useState<1 | 2>(() => (world2Open && (!next || isWorld2(next)) ? 2 : 1));
  const shown = world === 2 && world2Open ? LEVELS2 : LEVELS;
  // Bosses show under their world: the ones whose level comes first on this page.
  const bossesHere = BOSS_LEVELS.filter((b) => shown.some((l) => l.id === b.boss?.after));
  return (
    <section className="tf-map" aria-labelledby="tf-map-h" style={paintedBackground(screenArt('map'))}>
      {/* A side-scrolling flyer: on a phone it plays best sideways (James, 30 Nov 2026). */}
      <TurnPhoneCard want="landscape" game="toonflap" />
      <header className="tf-map__top">
        <div>
          <h2 id="tf-map-h" className="tf-h">Toon Flap</h2>
          <p className="tf-next" role="status">{step}</p>
        </div>
        <div className="tf-map__buttons">
          {winsLeft === null && dashesLeft === null ? (
            <span className="tf-chip tf-chip--turns">♾️ Unlimited today</span>
          ) : typeof winsLeft === 'number' && (
            <span className="tf-chip tf-chip--turns" title="Wins and Sky Dash goes left today">
              🏁 {winsLeft} {winsLeft === 1 ? 'win' : 'wins'} left{dashOpen && typeof dashesLeft === 'number' ? ` · ☄️ ${dashesLeft} ${dashesLeft === 1 ? 'dash' : 'dashes'}` : ''}
            </span>
          )}
          {progress.potions > 0 && <span className="tf-chip tf-chip--potion" title="Revive potions: each cancels one bump in a run"><PotionIcon /> × {progress.potions}</span>}
          {loadCup && cupOpen(progress) && <button type="button" className="tf-btn" aria-pressed={cup} onClick={() => setCup((o) => !o)}>🏆 Weekly Cup</button>}
          <button type="button" className="tf-btn" onClick={onHangar}>Hangar</button>
          <button type="button" className="tf-btn tf-btn--ghost" onClick={onHowTo}>How to play</button>
          {voice?.available && (
            <button type="button" className="tf-btn tf-btn--ghost" aria-pressed={voice.on} onClick={() => voice.setOn(!voice.on)}>
              {voice.on ? '🔊 Voice on' : '🔈 Voice off'}
            </button>
          )}
          <HubButtons />
        </div>
      </header>

      <label className="tf-gentle">
        <input type="checkbox" checked={gentle} onChange={(e) => onGentle(e.target.checked)} />
        <span>
          <strong>Gentle wings 🪶</strong>
          <small>Slower and wider gaps. Gold needs normal wings.</small>
        </span>
      </label>
      {onHelp && (
        <div className="tf-help" role="group" aria-label="Tips">
          <span className="tf-help__label">Tips:</span>
          {HELP_SETTINGS.map((h) => (
            <button key={h.id} type="button" className="tf-btn tf-btn--small tf-btn--ghost" aria-pressed={help === h.id} onClick={() => onHelp(h.id)}>{h.name}</button>
          ))}
          {onReplayGuide && (progress.levels.garden?.finishes ?? 0) > 0 && (
            <button type="button" className="tf-btn tf-btn--small tf-btn--ghost" disabled={busy} onClick={onReplayGuide}>Replay the guide</button>
          )}
        </div>
      )}
      {error && <p className="tf-error" role="alert">{error}</p>}
      {cup && loadCup && cupOpen(progress) && <CupPanel load={cupLoad} onPlay={onPlay} busy={busy} outOfWins={outOfWins} />}
      {outOfWins && !error && <p className="tf-done-today" role="status">That’s all your wins today. Great flying! New wins tomorrow.</p>}

      {SEASONAL_LEVELS.filter((l) => inSeason(l, today)).map((l) => {
        const rec = levelRecord(progress, l.id);
        const open = levelOpen(progress, l.n, today);
        const look = lookOf(l.n);
        const best = maths ? rec.best : rec.bestPlain;
        const sleigh = FLYERS.find((f) => f.level === l.id);
        const left = finishesToUnlock(progress, l.id);
        const xmas = l.id === 'xmas';
        const special = xmas ? 'Christmas' : l.name.split(' ')[0];
        const pick = pickupOf(l);
        return (
          <div key={l.id} className="tf-stop tf-festive" data-open={open} style={{ ['--tf-a' as string]: look.a, ['--tf-b' as string]: look.b }}>
            <button type="button" className="tf-stop__btn" data-key="0" disabled={!open || busy || outOfWins} onClick={() => onPlay(l.n)} aria-label={`${l.name}, special ${special} level${open ? '' : ', locked'}${rec.medal ? `, ${MEDAL_WORD[rec.medal]} medal` : ''}`}>
              <KeyBadge k="0" />
              <span className="tf-stop__node" aria-hidden="true"><span className="tf-stop__icon">{open ? look.icon : '🔒'}</span></span>
              <span className="tf-stop__body">
                <span className="tf-stop__name">{l.name} <span className="tf-festive__tag">{special} special</span></span>
                {open ? (
                  <>
                    <span className="tf-stop__line">
                      {rec.medal ? <span title={MEDAL_WORD[rec.medal]}>{MEDAL_ICON[rec.medal]}</span> : <span className="tf-dim">No medal yet</span>}
                      {best !== null && <span className="tf-stop__best">{fmtSeconds(best)}</span>}
                      <span className="tf-dim">{xmas ? 'Here until the end of January' : `Here in ${seasonWords(l)}`}</span>
                    </span>
                    <span className="tf-stop__line tf-dim">3 {pick.many} = 1 revive potion{xmas && progress.sack ? ` (${progress.sack} of 3 in your sack)` : ''}</span>
                    {sleigh && <span className="tf-stop__flyer">{left === 0 ? `${sleigh.name} unlocked` : `${unlockRuns(l.id) - left} of ${unlockRuns(l.id)} to unlock the ${sleigh.name}`}</span>}
                  </>
                ) : (
                  <span className="tf-stop__line tf-dim">Finish Toon Garden to open it.</span>
                )}
              </span>
            </button>
            {xmas && <p className="tf-festive__kids">Our pupils’ ideas and drawings: the trees, presents, grumpy Santa, Elf Snow Globe and Santa’s factory.</p>}
          </div>
        );
      })}

      {world2Open && (
        <div className="tf-worlds" role="group" aria-label="Worlds">
          <button type="button" className="tf-btn tf-btn--small" aria-pressed={world === 1} onClick={() => setWorld(1)}>World 1: Toon Trail</button>
          <button type="button" className="tf-btn tf-btn--small" aria-pressed={world === 2} onClick={() => setWorld(2)}>🎬 World 2: Toon Studios</button>
        </div>
      )}
      <ol className="tf-trail" data-world={world}>
        {shown.map((l) => {
          const rec = levelRecord(progress, l.id) as ReturnType<typeof levelRecord> | undefined;
          const num = levelLabel(l);
          const key = world === 2 ? (num - 10) % 10 : num;
          const open = levelOpen(progress, l.n, today);
          const flyer = FLYERS.find((f) => f.level === l.id);
          const left = finishesToUnlock(progress, l.id);
          const best = maths ? rec?.best ?? null : rec?.bestPlain ?? null;
          const isNext = next?.n === l.n;
          const look = lookOf(l.n);
          return (
            <li key={l.id} className="tf-stop" data-open={open} data-next={isNext || undefined} style={{ ['--tf-a' as string]: look.a, ['--tf-b' as string]: look.b }}>
              <button
                type="button"
                className="tf-stop__btn"
                data-key={[key >= 1 && key <= 9 ? String(key) : '', isNext ? 'enter' : ''].filter(Boolean).join(' ') || undefined}
                disabled={!open || busy || outOfWins}
                onClick={() => onPlay(l.n)}
                aria-label={`${l.name}${open ? '' : ', locked'}${rec?.medal ? `, ${MEDAL_WORD[rec.medal]} medal` : ''}`}
              >
                {key >= 1 && key <= 9 && <KeyBadge k={String(key)} />}
                <span className="tf-stop__node" aria-hidden="true">
                  <span className="tf-stop__icon">{open ? look.icon : '🔒'}</span>
                </span>
                <span className="tf-stop__body">
                  <span className="tf-stop__name">{world === 2 && <span className="tf-stop__num">{num}</span>}{l.name}</span>
                  {open ? (
                    <>
                      <span className="tf-stop__line">
                        {rec?.medal ? <span title={MEDAL_WORD[rec.medal]}>{MEDAL_ICON[rec.medal]}</span> : <span className="tf-dim">No medal yet</span>}
                        {best !== null && <span className="tf-stop__best">{fmtSeconds(best)}</span>}
                      </span>
                      {flyer && (
                        <span className="tf-stop__flyer">
                          {left === 0 ? `${flyer.name} unlocked` : `${unlockRuns(l.id) - left} of ${unlockRuns(l.id)} to unlock the ${flyer.name}`}
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="tf-stop__line tf-dim">{trailPlace(l.n) === openedLevel(progress) + 1 && opensTomorrow(progress, today) ? 'Opens tomorrow. One new level a day.' : 'Locked. Finish the one before.'}</span>
                  )}
                  {isNext && <span className="tf-stop__go">Fly this one!</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {bossesHere.length > 0 && (
        <div className="tf-bosses" role="group" aria-label="Showdowns">
          <h3 className="tf-h3">Showdowns 💥</h3>
          <ul className="tf-bosses__list">
            {bossesHere.map((l) => {
              const rec = levelRecord(progress, l.id);
              const open = levelOpen(progress, l.n, today);
              const look = lookOf(l.n);
              const after = levelById(l.boss?.after ?? '');
              const wins = rec.wins ?? 0;
              const flyer = FLYERS.find((f) => f.bossWins === l.id);
              const best = maths ? rec.best : rec.bestPlain;
              return (
                <li key={l.id} className="tf-stop tf-boss" data-open={open} data-beaten={wins > 0 || undefined} style={{ ['--tf-a' as string]: look.a, ['--tf-b' as string]: look.b }}>
                  <button type="button" className="tf-stop__btn" disabled={!open || busy || outOfWins} onClick={() => onPlay(l.n)} aria-label={`${l.boss?.name}, boss flight${open ? '' : ', locked'}${wins > 0 ? `, beaten ${wins} ${wins === 1 ? 'time' : 'times'}` : ''}`}>
                    <span className="tf-stop__node" aria-hidden="true"><span className="tf-stop__icon">{open ? look.icon : '🔒'}</span></span>
                    <span className="tf-stop__body">
                      <span className="tf-stop__name">{l.boss?.name}{wins > 0 && <span className="tf-boss__badge">Beaten!</span>}</span>
                      {open ? (
                        <>
                          <span className="tf-stop__line">
                            <span>{wins} {wins === 1 ? 'win' : 'wins'}</span>
                            {best !== null && <span className="tf-stop__best">{fmtSeconds(best)}</span>}
                          </span>
                          <span className="tf-stop__line tf-dim">Hit {l.boss?.name} {BOSS_HITS} times with right answer gaps.</span>
                          {flyer && <span className="tf-stop__flyer">{wins >= BOSS_FLYER_WINS ? `${flyer.name} unlocked` : `${wins} of ${BOSS_FLYER_WINS} wins to unlock ${flyer.name}`}</span>}
                        </>
                      ) : (
                        <span className="tf-stop__line tf-dim">Finish {after?.name ?? 'the level before'} to open it.</span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {onDash && (
        <div className="tf-stop tf-dash" data-open={skyDashOpen(progress)} style={{ ['--tf-a' as string]: '#1D2340', ['--tf-b' as string]: '#7B5CFF' }}>
          <button type="button" className="tf-stop__btn" data-key={LEVELS.length < 9 ? String(LEVELS.length + 1) : undefined} disabled={!dashOpen || busy || outOfDashes} onClick={onDash} aria-label={`Sky Dash${skyDashOpen(progress) ? '' : ', locked'}`}>
            {LEVELS.length < 9 && <KeyBadge k={String(LEVELS.length + 1)} />}
            <span className="tf-stop__node" aria-hidden="true"><span className="tf-stop__icon">{skyDashOpen(progress) ? '☄️' : '🔒'}</span></span>
            <span className="tf-stop__body">
              <span className="tf-stop__name">{DASH_LINES.name}</span>
              {skyDashOpen(progress) ? (
                <span className="tf-stop__line">{outOfDashes ? 'That’s all your dashes today. Back tomorrow!' : 'One bump ends it. How far can you fly?'}{progress.dashBest ? <span className="tf-stop__best">Best {progress.dashBest} walls</span> : null}</span>
              ) : (
                <span className="tf-stop__line tf-dim">{DASH_LINES.locked}</span>
              )}
            </span>
          </button>
        </div>
      )}
    </section>
  );
}
