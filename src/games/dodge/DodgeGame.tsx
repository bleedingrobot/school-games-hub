/**
 * Dodgeball Duel (docs/DODGE-PLAN.md): two teams throw soft balls until one is all out. This page is the menu: the League's 20
 * animal teams, a friend's challenge, your animal and ball, and goals. A match is DodgeMatch.tsx. The shared `duo` server
 * function asks and marks the maths, keeps the save and counts matches.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useInRouterContext, useLocation, useNavigate } from 'react-router';
import { ANIMALS, BALLS, BONUS, COURTS, LEAGUE, STARTERS, courtOf, type CourtId } from '../../../shared/dodge/config';
import { afterMatch, animalsWon, ballsWon, canPlay, mergeSaves, newSave, openTeams, readSave, starCount, type DodgeSave } from '../../../shared/dodge/league';
import { SET_QUESTIONS, type LoadReply } from '../../../shared/duo/server';
import type { DuoEnd } from '../../../shared/duo/types';
import { AchievementPop } from '../../achievements/AchievementPop';
import { DuoError, type DuoBackend } from '../../duo/backend';
import { DuoFriends } from '../../duo/DuoFriends';
import { matchInAddress } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { DodgeMatch, type LeagueMatch } from './DodgeMatch';
import { Goals } from './Goals';
import { BallPicture, Portrait } from './Portrait';
import { THEIRS } from './stage';
import { CALLS, GUIDE, GUIDE_DONE, OPENING, VOICE_FOLDER } from './words';
import './dodge.css';

const COVER = Object.values(import.meta.glob<string>('../../assets/home/dodge.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;
const nameOf = (animal: string) => STARTERS.find((a) => a.id === animal)?.name ?? LEAGUE.find((r) => r.id === animal)?.name ?? animal;

type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };
type Panel = null | 'goals' | 'team' | 'court' | { friends: CourtId } | { rival: number };

/** The address as this page needs it: `?match=` (a friend's match) and `?open=friends` (the Lobby's tile). Previews have no router. */
function useAddress() {
  const router = useInRouterContext();
  // Whether there is a router never changes for a page, so this is the same hooks for its whole life.
  const search = router ? useLocation().search : `?${window.location.hash.split('?')[1] ?? ''}`;
  const go = router ? useNavigate() : null;
  const match = matchInAddress(`#${search}`) ?? (router ? null : matchInAddress(`#${window.location.search}`));
  return { match, friends: new URLSearchParams(search).get('open') === 'friends', clear: () => go?.('/dodge', { replace: true }) };
}

function Stars({ mark, big = false }: { mark: number; big?: boolean }) {
  return (
    <span className={big ? 'ddg-stars ddg-stars--big' : 'ddg-stars'} role="img" aria-label={`${starCount(mark)} of 3 stars`}>
      {[1, 2, 4].map((bit) => <i key={bit} className={mark & bit ? 'ddg-star ddg-star--on' : 'ddg-star'}>★</i>)}
    </span>
  );
}

function TeamPicker({ save, onPick, small = false }: { save: DodgeSave; onPick: (p: { animal?: string; ball?: string }) => void; small?: boolean }) {
  const animals = animalsWon(save);
  const balls = ballsWon(save);
  return (
    <>
      <div className={small ? 'ddg-pick ddg-pick--small' : 'ddg-pick'} role="radiogroup" aria-label="Your animal">
        {ANIMALS.filter((a) => !small || animals.includes(a)).map((a) => (
          <button key={a} type="button" role="radio" aria-checked={save.animal === a} aria-label={animals.includes(a) ? nameOf(a) : 'Not won yet'} disabled={!animals.includes(a)}
            className={save.animal === a ? 'ddg-choice ddg-choice--on' : 'ddg-choice'} onClick={() => onPick({ animal: a })}>
            <Portrait animal={a} size={64} dark={!animals.includes(a)} />
          </button>
        ))}
      </div>
      {!small && (
        <>
          <h3>Ball</h3>
          <div className="ddg-pick" role="radiogroup" aria-label="Your ball">
            {BALLS.map((b) => (
              <button key={b.id} type="button" role="radio" aria-checked={save.ball === b.id} aria-label={balls.includes(b.id) ? b.name : `${b.name}: ${b.stars} stars`} disabled={!balls.includes(b.id)}
                className={save.ball === b.id ? 'ddg-choice ddg-choice--on' : 'ddg-choice'} onClick={() => onPick({ ball: b.id })}>
                <BallPicture ball={b.id} size={44} dark={!balls.includes(b.id)} />
                <span>{balls.includes(b.id) ? b.name : `★ ${b.stars}`}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </>
  );
}

/** `trial`: the preview's own pretend server, so nothing is asked of the real one. */
export function DodgeGame({ backend, trial = false }: { backend: DuoBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [save, setSave] = useState<DodgeSave>(newSave);
  const [panel, setPanel] = useState<Panel>(null);
  const [playing, setPlaying] = useState<LeagueMatch | null>(null);
  const [won, setWon] = useState<{ rival: number; joined: boolean; balls: string[] } | null>(null);
  const [guide, setGuide] = useState<number | null>(null);
  const [earnKey, setEarnKey] = useState<number | null>(null);
  const [visit, setVisit] = useState(0);
  const { soundOn, setSoundOn } = useSound();
  const address = useAddress();
  const saveRef = useRef(save);
  const version = useRef(0);
  const saving = useRef<Promise<void>>(Promise.resolve());
  const day = useRef({ today: '', unlimited: false, double: false });

  const say = useCallback((line: string) => { if (soundOn) speak(line, VOICE_FOLDER); }, [soundOn]);

  /** Keeps a change on the screen and on the server: one save at a time, and a clash with another device keeps the best of both. */
  const keep = useCallback((next: DodgeSave) => {
    saveRef.current = next;
    setSave(next);
    saving.current = saving.current.then(async () => {
      for (const pause of [0, 1500, 5000]) {
        if (pause) await new Promise((r) => setTimeout(r, pause));
        try {
          const r = await backend.save(version.current, saveRef.current as unknown as Record<string, unknown>);
          version.current = r.version;
          if (r.ok) return;
          saveRef.current = mergeSaves(saveRef.current, readSave(r.stash));
          setSave(saveRef.current);
        } catch {
          // Tried again, and the next change saves it too.
        }
      }
    });
  }, [backend]);

  const load = useCallback(async () => {
    setStatus({ kind: 'loading' });
    try {
      const data = await backend.load();
      if (!data.enabled) return setStatus({ kind: 'off' });
      version.current = data.version;
      day.current = { today: data.today, unlimited: data.unlimited, double: data.double };
      const kept = readSave(data.stash);
      const opened = openTeams(kept, day.current);
      saveRef.current = opened;
      setSave(opened);
      if (JSON.stringify(opened) !== JSON.stringify(kept)) keep(opened);
      setVisit(data.set?.answered ?? 0);
      setStatus({ kind: 'ready', data });
      if (!opened.guided) setGuide(0);
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof DuoError ? e.message : 'Dodgeball Duel couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend, keep]);
  useEffect(() => void load(), [load]);
  useEffect(() => () => stopSpeaking(), []);

  const loadTallies = useCallback(async () => (await backend.load()).tallies, [backend]);
  const ready = status.kind === 'ready';
  useEffect(() => {
    if (ready && address.friends && !address.match) setPanel('court');
  }, [ready, address.friends, address.match]);
  useEffect(() => {
    if (guide !== null && ready && !address.match) say(GUIDE[guide].say);
  }, [guide, ready, say, address.match]);

  const next = useMemo(() => save.stars.findIndex((m, i) => !(m & 1) && canPlay(save, i)), [save]);
  const beaten = save.board.teams;

  const endGuide = () => {
    setGuide(null);
    if (!saveRef.current.guided) keep({ ...saveRef.current, guided: true });
  };
  const start = (rival: number) => {
    stopSpeaking();
    setPanel(null);
    setWon(null);
    setPlaying({ rival, soft: saveRef.current.lost.rival === rival ? saveRef.current.lost.times : 0 });
  };
  const leagueEnd = (end: DuoEnd) => {
    if (!playing) return;
    const r = afterMatch(saveRef.current, playing.rival, end);
    setWon({ rival: playing.rival, joined: r.joined, balls: r.balls });
    keep(day.current.unlimited ? openTeams(r.save, day.current) : r.save);
    if (r.joined) setTimeout(() => say(CALLS.joined), 1600);
  };
  const home = () => {
    setPlaying(null);
    setWon(null);
    stopSpeaking();
    address.clear();
    void backend.load().then((d) => setVisit(d.set?.answered ?? 0), () => undefined);
  };
  const counted = useCallback(() => setEarnKey(Date.now()), []);
  const choose = (p: { animal?: string; ball?: string }) => keep({ ...saveRef.current, ...p });

  if (!ready) {
    return (
      <div className="ddg-window">
        <div className="ddg-cover ddg-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="ddg-card" role="status">
            <h1 className="ddg-logo">Dodgeball Duel</h1>
            {status.kind === 'loading' && <p>{OPENING}</p>}
            {status.kind === 'off' && <p>Your teacher has turned Dodgeball Duel off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="ddg-btn ddg-btn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="ddg-btn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      </div>
    );
  }

  const chosen = panel && typeof panel === 'object' && 'rival' in panel ? panel.rival : null;
  const inMatch = address.match !== null || playing !== null;
  const friendsOff = !status.data.friends && !trial;
  const wearing = won && save.animal === LEAGUE[won.rival].id;

  return (
    <div className="ddg-window">
      {inMatch ? (
        <DodgeMatch
          key={address.match ?? `r${playing?.rival}:${playing?.soft}`}
          backend={backend} friend={address.match} league={address.match === null ? playing : null} pick={{ animal: save.animal, ball: save.ball }} tip={beaten < 2}
          picker={<TeamPicker save={save} onPick={choose} small />} onLeagueEnd={leagueEnd} onCounted={counted} onLeave={home}
        >
          {(end, again) => won && (
            <div className="ddg-cover ddg-cover--soft">
              <div className="ddg-card ddg-end" role="dialog" aria-modal="true" aria-labelledby="ddg-end-title">
                <h2 id="ddg-end-title">{end.winner === 0 ? `You beat the ${LEAGUE[won.rival].name}!` : end.winner === null ? CALLS.draw : `The ${LEAGUE[won.rival].name} win this time`}</h2>
                {end.winner === 0 && <Stars mark={save.stars[won.rival]} big />}
                <p>You got {end.add?.[0].outs ?? 0} out and caught {end.add?.[0].catches ?? 0}.</p>
                {end.winner === 0 && save.stars[won.rival] !== 7 && (
                  <p>Next star: {!(save.stars[won.rival] & 2) ? 'win without losing a round' : BONUS[LEAGUE[won.rival].bonus].replace(/^./, (c) => c.toLowerCase())}.</p>
                )}
                {end.winner !== 0 && <p>So close! Get your team talk questions right for a shield and a super throw.</p>}
                {won.joined && (
                  <div className="ddg-gift">
                    <Portrait animal={LEAGUE[won.rival].id} size={104} hands="cheer" />
                    <div>
                      <b>You can play as the {LEAGUE[won.rival].name} now!</b>
                      <button type="button" className="ddg-btn" onClick={() => choose({ animal: LEAGUE[won.rival].id })} disabled={!!wearing}>{wearing ? 'That’s you!' : 'Be them'}</button>
                    </div>
                  </div>
                )}
                {won.balls.map((b) => (
                  <div key={b} className="ddg-gift">
                    <BallPicture ball={b} size={60} />
                    <div>
                      <b>New ball: {BALLS.find((x) => x.id === b)?.name}!</b>
                      <button type="button" className="ddg-btn" onClick={() => choose({ ball: b })} disabled={save.ball === b}>{save.ball === b ? 'Using it' : 'Use it'}</button>
                    </div>
                  </div>
                ))}
                {won.joined && next === -1 && beaten < LEAGUE.length && <p>A new team comes to the League tomorrow!</p>}
                <div className="ddg-row">
                  <button type="button" className="ddg-btn" onClick={home}>Back to the League</button>
                  {end.winner === 0 && next !== -1
                    ? <button type="button" className="ddg-btn ddg-btn--main" onClick={() => { setPlaying(null); setWon(null); setPanel({ rival: next }); }}>Next: {LEAGUE[next].name}</button>
                    : <button type="button" className="ddg-btn ddg-btn--main" onClick={() => { if (saveRef.current.lost.times) start(won.rival); else { setWon(null); again(); } }}>Play again</button>}
                </div>
              </div>
            </div>
          )}
        </DodgeMatch>
      ) : (
        <div className="ddg-home">
          <header className="ddg-top">
            <a className="ddg-btn" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
            <h1 className="ddg-logo">Dodgeball Duel</h1>
            <span className="ddg-visit" aria-label={`Maths set: ${visit} of ${SET_QUESTIONS}`}>Maths {Array.from({ length: SET_QUESTIONS }, (_, i) => <i key={i} className={i < visit ? 'ddg-dot ddg-dot--on' : 'ddg-dot'} />)}</span>
            <button type="button" className="ddg-btn" onClick={() => setPanel('goals')}>Goals</button>
            <button type="button" className="ddg-btn" onClick={() => setSoundOn(!soundOn)} aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}>{soundOn ? '🔊' : '🔇'}</button>
          </header>
          <div className="ddg-main">
            <section className="ddg-you" aria-label="Your team">
              <div className="ddg-team">
                <Portrait animal={save.animal} size={84} />
                <Portrait animal={save.animal} size={132} hands="hold" />
                <Portrait animal={save.animal} size={84} left />
                <BallPicture ball={save.ball} size={40} />
              </div>
              <button type="button" className="ddg-btn" onClick={() => setPanel('team')}>Change your team</button>
              {next !== -1
                ? <button type="button" className="ddg-btn ddg-btn--main ddg-btn--big" onClick={() => setPanel({ rival: next })}>Play the {LEAGUE[next].name}!</button>
                : <p className="ddg-you__done">{beaten === LEAGUE.length ? 'You beat the whole League! Go for every star.' : 'A new team comes tomorrow. Win more stars today!'}</p>}
              <button type="button" className="ddg-btn ddg-btn--friend ddg-btn--big" onClick={() => setPanel('court')} disabled={friendsOff}>Play a friend</button>
              {friendsOff && <p className="ddg-you__done">Friends’ games are off just now.</p>}
            </section>
            <section className="ddg-league" aria-label="The League">
              <h2>The League <small>{save.board.stars} of {LEAGUE.length * 3} stars</small></h2>
              {COURTS.map((court) => (
                <div key={court.id} className={`ddg-court ddg-court--${court.id}`}>
                  <p><b>{court.name}</b> {court.about}</p>
                  <ul>
                    {LEAGUE.map((r, i) => r.court === court.id && (
                      <li key={r.id}>
                        <button type="button" className={i === next ? 'ddg-rival ddg-rival--next' : 'ddg-rival'} disabled={!canPlay(save, i)} onClick={() => setPanel({ rival: i })}
                          aria-label={canPlay(save, i) ? `${r.name}, team ${i + 1}` : `Team ${i + 1}, not here yet`}>
                          <Portrait animal={r.id} size={74} dark={!canPlay(save, i)} shirt={THEIRS.shirt} trim={THEIRS.trim} left />
                          <b>{canPlay(save, i) ? r.name : '?'}</b>
                          <Stars mark={save.stars[i]} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          </div>
        </div>
      )}

      {!inMatch && chosen !== null && (
        <div className="ddg-cover ddg-cover--soft" onClick={() => setPanel(null)}>
          <div className="ddg-card" role="dialog" aria-modal="true" aria-labelledby="ddg-rival-title" onClick={(e) => e.stopPropagation()}>
            <div className="ddg-meet">
              <Portrait animal={LEAGUE[chosen].id} size={120} shirt={THEIRS.shirt} trim={THEIRS.trim} hands="hold" />
              <div>
                <h2 id="ddg-rival-title">{LEAGUE[chosen].name}</h2>
                <p className="ddg-says">“{LEAGUE[chosen].says}” <button type="button" className="ddg-say" onClick={() => speak(LEAGUE[chosen].says, VOICE_FOLDER)} aria-label="Hear it">🔈</button></p>
                <p><b>{courtOf(LEAGUE[chosen].court).name}.</b> {courtOf(LEAGUE[chosen].court).about}</p>
              </div>
            </div>
            <ul className="ddg-aims">
              {['Win the match', 'Win without losing a round', BONUS[LEAGUE[chosen].bonus]].map((aim, i) => (
                <li key={aim}><i className={save.stars[chosen] & (1 << i) ? 'ddg-star ddg-star--on' : 'ddg-star'} aria-label={save.stars[chosen] & (1 << i) ? 'Got it' : 'Not yet'}>★</i> {aim}</li>
              ))}
            </ul>
            <div className="ddg-row">
              <button type="button" className="ddg-btn" onClick={() => setPanel(null)}>Back</button>
              <button type="button" className="ddg-btn ddg-btn--main" onClick={() => start(chosen)} autoFocus>Play!</button>
            </div>
          </div>
        </div>
      )}
      {!inMatch && panel === 'court' && (
        <div className="ddg-cover ddg-cover--soft" onClick={() => setPanel(null)}>
          <div className="ddg-card" role="dialog" aria-modal="true" aria-labelledby="ddg-court-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="ddg-court-title">Where will you play?</h2>
            <div className="ddg-courts">
              {COURTS.map((court) => (
                <button key={court.id} type="button" className={`ddg-court--${court.id}`} onClick={() => setPanel({ friends: court.id })}>
                  <b>{court.name}</b>
                  <span>{court.about}</span>
                </button>
              ))}
            </div>
            <div className="ddg-row"><button type="button" className="ddg-btn" onClick={() => { setPanel(null); address.clear(); }}>Back</button></div>
          </div>
        </div>
      )}
      {!inMatch && panel && typeof panel === 'object' && 'friends' in panel && (trial
        ? <div className="ddg-cover ddg-cover--soft"><div className="ddg-card" role="dialog" aria-modal="true" aria-label="Play a friend"><p>Friends need the real hub. This is the preview.</p><button type="button" className="ddg-btn" onClick={() => setPanel(null)}>Close</button></div></div>
        : <DuoFriends game="dodge" setup={{ court: panel.friends }} onClose={() => { setPanel(null); address.clear(); }} />)}
      {!inMatch && panel === 'team' && (
        <div className="ddg-cover ddg-cover--soft" onClick={() => setPanel(null)}>
          <div className="ddg-card" role="dialog" aria-modal="true" aria-labelledby="ddg-team-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="ddg-team-title">Your team: {nameOf(save.animal)}</h2>
            <p>Beat a team to play as them. Win stars for new balls.</p>
            <TeamPicker save={save} onPick={choose} />
            <div className="ddg-row"><button type="button" className="ddg-btn ddg-btn--main" onClick={() => setPanel(null)} autoFocus>Done</button></div>
          </div>
        </div>
      )}
      {panel === 'goals' && <Goals load={loadTallies} onClose={() => setPanel(null)} onGuide={() => { setPanel(null); setGuide(0); }} />}

      {guide !== null && !address.match && !inMatch && (
        <div className="ddg-cover ddg-cover--soft">
          <div className="ddg-card ddg-guide" role="dialog" aria-modal="true" aria-labelledby="ddg-guide-title">
            <p>{guide + 1} of {GUIDE.length}</p>
            <h2 id="ddg-guide-title">{GUIDE[guide].title}</h2>
            <Portrait animal={['cat', 'dog', 'kiwi', 'cat', 'dog'][guide]} size={116} hands={(['cheer', 'throw', 'catch', 'down', 'hold'] as const)[guide]} />
            <p>{GUIDE[guide].say}</p>
            <div className="ddg-row">
              <button type="button" className="ddg-btn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="ddg-btn" onClick={endGuide}>Skip</button>
              <button type="button" className="ddg-btn ddg-btn--main" autoFocus onClick={() => {
                if (guide < GUIDE.length - 1) return setGuide(guide + 1);
                endGuide();
                say(GUIDE_DONE);
                // Here to play a friend? Their choice of court is waiting underneath.
                if (next !== -1 && !panel) setPanel({ rival: next });
              }}>{guide >= GUIDE.length - 1 ? GUIDE_DONE : 'Next'}</button>
            </div>
          </div>
        </div>
      )}
      {earnKey !== null && (
        <div className="ddg-earn">
          <AchievementPop games={['dodge']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['dodge']} watch={earnKey} off={trial} />
        </div>
      )}
    </div>
  );
}
