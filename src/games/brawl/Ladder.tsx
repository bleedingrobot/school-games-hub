/**
 * The Neon Tower ladder (docs/BRAWL-PLAN.md section 1): the 12 rivals in 3 leagues (Rookie Yard, Neon City, Sky Tower) as portrait
 * cards. Open rivals glow, beaten ones show their medal, the next one waits for tomorrow when one new rival has opened today,
 * and the next-step line always says one thing to do. A champion ends each league. Once Mega Bolt is beaten a Champion tab shows
 * every rival's Champion rematch (gold trim, its own champion medal; docs/plans/brawl-champion/PLAN.md).
 */
import { useEffect, useState } from 'react';
import { champRecord, golds, nextStep, opensTomorrow, rivalOpen, rivalRecord, type Progress } from '../../../shared/brawl/collection';
import { LEAGUES, RIVALS, type RivalDef } from '../../../shared/brawl/rivals';
import { KeyBadge, PointingHand } from '../../kit';
import type { LoadReply } from './api';
import { rivalUrl, screenUrl } from './art';
import { HubButtons } from './HubButtons';
import { RobotCanvas } from './RobotCanvas';
import { rivalLook } from './sprites';
import { SueFace } from './Sue';
import { CHAMPION_WORDS, LEAGUE_LINE } from './words';

export const MEDAL_WORD = { gold: 'Gold', silver: 'Silver', bronze: 'Bronze' } as const;

export function Ladder({ loaded, gentle, onGentle, onPlay, onGarage, onHowTo, busy, error, voice, talk }: {
  loaded: LoadReply;
  gentle: boolean;
  onGentle: (on: boolean) => void;
  onPlay: (n: number, champion?: boolean) => void;
  onGarage: () => void;
  onHowTo: () => void;
  busy: boolean;
  error: string | null;
  voice?: { on: boolean; setOn: (on: boolean) => void; available: boolean };
  talk?: (text: string) => void;
}) {
  const { today, unlimited } = loaded;
  const progress = loaded.progress as Progress;
  const double = loaded.double === true;
  const step = nextStep(progress, today, unlimited, double);
  useEffect(() => talk?.(step), [step, talk]);
  const champ = loaded.champion ?? { open: false, rivals: [], opensTomorrow: false };
  const [tab, setTab] = useState<'ladder' | 'champion'>(champ.open ? 'champion' : 'ladder');
  const inChamp = champ.open && tab === 'champion';
  const recordOf = (id: string) => (inChamp ? champRecord(progress, id) : rivalRecord(progress, id));
  const open = (n: number) => (inChamp ? champ.rivals.includes(String(n)) : rivalOpen(progress, n, today, unlimited, double));
  const next = RIVALS.find((r) => recordOf(r.id).wins === 0 && open(r.n));
  const tomorrow = (inChamp ? champ.opensTomorrow : opensTomorrow(progress, today, unlimited, double)) ? RIVALS.find((r) => !open(r.n)) : undefined;
  const never = progress.fights === 0 && RIVALS.every((r) => rivalRecord(progress, r.id).wins === 0);
  const goldCount = golds(progress);
  const canGentle = !loaded.gentle;
  const back = screenUrl('ladder', true);
  useEffect(() => {
    if (next && next.league > 1) document.getElementById(`bb-league-${next.league}`)?.scrollIntoView({ block: 'center' });
  }, [next?.league]);

  const card = (r: RivalDef) => {
    const rec = recordOf(r.id);
    const isOpen = open(r.n);
    const isNext = next?.n === r.n;
    const isTomorrow = tomorrow?.n === r.n;
    const state = rec.wins > 0 ? 'done' : isOpen ? 'open' : isTomorrow ? 'tomorrow' : 'locked';
    const tapHere = isNext && never && r.n === 1 && !inChamp;
    const painted = rivalUrl(r.n);
    return (
      <li key={r.id} className="bb-rival">
        <button
          type="button" className="bb-rivalbtn" data-state={state} data-next={isNext || undefined} data-champion={r.champion || undefined} data-crown={inChamp || undefined}
          data-key={[r.n <= 9 ? String(r.n) : '', isNext ? 'enter' : ''].filter(Boolean).join(' ') || undefined}
          disabled={!isOpen || busy} onClick={() => onPlay(r.n, inChamp)}
          aria-label={`${inChamp ? 'Champion rematch' : 'Rival'} ${r.n}, ${r.name}${r.champion ? ', league champion' : ''}${isOpen ? '' : isTomorrow ? ', opens tomorrow' : ', locked'}${rec.medal ? `, ${MEDAL_WORD[rec.medal]} medal` : ''}`}
        >
          {r.n <= 9 && isOpen && <KeyBadge k={String(r.n)} />}
          <span className="bb-rivalbtn__pic" aria-hidden="true">
            {painted ? <img src={painted} alt="" width={96} height={110} loading="lazy" /> : <RobotCanvas look={rivalLook(r.n, inChamp)} width={96} height={110} face={-1} still={state === 'locked' || state === 'tomorrow'} />}
            {state === 'locked' && <span className="bb-rivalbtn__lock">🔒</span>}
            {rec.medal && <span className={`bb-medal bb-medal--${rec.medal}`} />}
            {inChamp && <span className="bb-rivalbtn__crown">👑</span>}
          </span>
          <span className="bb-rivalbtn__n">{r.champion && !inChamp ? '👑' : r.n}</span>
          <span className="bb-rivalbtn__name">{r.name}</span>
          <span className="bb-rivalbtn__style">{r.style}</span>
          <span className="bb-rivalbtn__line">
            {state === 'done' && <span className="bb-rivalbtn__best">{rec.wins} {rec.wins === 1 ? 'win' : 'wins'}</span>}
            {state === 'open' && !tapHere && <span className="bb-rivalbtn__go">{isNext ? 'Fight!' : 'Rematch'}</span>}
            {inChamp && state === 'done' && <span className="bb-rivalbtn__champ">Champion win</span>}
            {state === 'tomorrow' && <span className="bb-rivalbtn__dim">Opens tomorrow</span>}
            {r.champion && state !== 'done' && !inChamp && <span className="bb-rivalbtn__boss">Champion!</span>}
          </span>
          {tapHere && <span className="bb-tapplay"><PointingHand prefix="bb" /> Tap to fight</span>}
        </button>
      </li>
    );
  };

  return (
    <section className="bb-ladder" aria-labelledby="bb-ladder-h" style={back ? { ['--bb-back' as string]: `url(${back})` } : undefined}>
      <header className="bb-top">
        <div className="bb-top__title">
          <h2 id="bb-ladder-h" className="bb-logo">Bolt <span>Brawlers</span></h2>
          <p className="bb-next" role="status"><SueFace size={26} /> {loaded.goesLeft === 0 ? 'That’s all your fights for today. Come back tomorrow!' : step}</p>
          {loaded.goesLeft !== null && loaded.goesLeft > 0 && <p className="bb-goes">{loaded.goesLeft} {loaded.goesLeft === 1 ? 'fight' : 'fights'} left today</p>}
        </div>
        <div className="bb-top__buttons">
          <span className="bb-wallet" aria-label={`${progress.bolts} bolts to spend, ${goldCount} of ${RIVALS.length} gold medals`}>
            <span><span className="bb-ico bb-ico--bolt" aria-hidden="true" />{progress.bolts}</span>
            <span><span className="bb-ico bb-ico--medal" aria-hidden="true" />{goldCount}/{RIVALS.length}</span>
          </span>
          <button type="button" className="bb-btn bb-btn--play" data-key="g" onClick={onGarage}>Garage</button>
          <button type="button" className="bb-btn bb-btn--ghost" data-key="i" onClick={onHowTo}>How to play</button>
          {voice?.available && (
            <button type="button" className="bb-btn bb-btn--ghost" aria-pressed={voice.on} onClick={() => voice.setOn(!voice.on)}>
              {voice.on ? '🗣️ Voice on' : '🔈 Voice off'}
            </button>
          )}
          <HubButtons />
        </div>
      </header>

      {error && <p className="bb-error" role="alert">{error}</p>}

      {champ.open && (
        <div className="bb-tabs" role="group" aria-label="Ladder or Champion mode">
          <button type="button" className="bb-tab" aria-pressed={!inChamp} onClick={() => setTab('ladder')}>{CHAMPION_WORDS.ladderTab}</button>
          <button type="button" className="bb-tab bb-tab--champ" aria-pressed={inChamp} data-key="c" onClick={() => setTab('champion')}>👑 {CHAMPION_WORDS.tab}</button>
        </div>
      )}
      {inChamp && <p className="bb-champintro">{CHAMPION_WORDS.intro} {CHAMPION_WORDS.oneADay}</p>}

      <div className="bb-leagues" data-champ={inChamp || undefined}>
        {LEAGUES.map((l) => {
          const rivals = RIVALS.filter((r) => r.league === l.n);
          const beaten = rivals.filter((r) => recordOf(r.id).wins > 0).length;
          const first = rivals[0];
          const locked = !open(first.n) && recordOf(first.id).wins === 0;
          return (
            <section key={l.n} id={`bb-league-${l.n}`} className={`bb-league bb-league--${l.n}`} data-locked={locked || undefined} aria-label={`${l.name}, ${beaten} of ${rivals.length} rivals beaten`}>
              <header className="bb-league__head">
                <h3 className="bb-league__name">{l.name}</h3>
                <span className="bb-league__count">{beaten}/{rivals.length}</span>
              </header>
              <p className="bb-league__line">{LEAGUE_LINE[l.n]}</p>
              <ol className="bb-rivals">{rivals.map(card)}</ol>
            </section>
          );
        })}
      </div>

      <div className="bb-ladderfoot">
        <label className="bb-gentle">
          <input type="checkbox" checked={gentle || loaded.gentle} disabled={!canGentle} onChange={(e) => onGentle(e.target.checked)} />
          <span>
            <strong>Gentle mode 🪶</strong>
            <small>{canGentle ? 'Slower, softer rivals. Gold needs normal mode.' : 'Your teacher has gentle mode on for the class.'}</small>
          </span>
        </label>
        <p className="bb-ladderfoot__note">
          {loaded.unlimited ? '♾️ Unlimited today: the next rival opens as soon as you win.' : double ? '2️⃣ Double Turns Day: two new rivals and twice the fights today.' : 'One new rival opens each day. Rematches are always free.'}
        </p>
      </div>
    </section>
  );
}
