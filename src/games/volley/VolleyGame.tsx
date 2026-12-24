/**
 * Blobby Beach Volley (docs/VOLLEY-PLAN.md): the whole game screen. A match is the shared live match (src/duo/, rules in
 * shared/volley/duo.ts): against a friend on their own device, or against the computer in this page. Court.tsx draws it.
 *
 * Maths, always the pupil's own ladder questions, made and marked by the `duo` server function:
 * - `stars`   the question break in a match, for both at once: stars for Super Smash and Big Blob.
 * - `gold`    the gold star after beating a rival on the Beach Tour.
 * - `double`  double shells at the end of a match.
 * - `look`    each new look (it costs shells too).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BREAK } from '../../../shared/duo/break';
import type { AnswerReply, LoadReply } from '../../../shared/duo/server';
import type { DuoRules } from '../../../shared/duo/types';
import { BEACHES, FRIEND_POINTS, HEARTS, LOOKS_TO_WIN, OPEN_RIVALS, RIVALS, kingLook, readLook, type Look, type Setup } from '../../../shared/volley/config';
import { rules as volleyRules, type VolleyView } from '../../../shared/volley/duo';
import {
  PARTS, beaten, buyLook, countStars, endKing, endMatch, freshSave, mergeSaves, owns, readSave, rivalState, winGold, type Part, type Today, type VolleySave,
} from '../../../shared/volley/save';
import { AchievementPop } from '../../achievements/AchievementPop';
import { PhoneFullScreenButton, TurnPhoneCard } from '../../components/PhoneKit';
import { DuoError, type DuoBackend } from '../../duo/backend';
import { DuoAgain, DuoCheers, DuoNotice, DuoWait } from '../../duo/DuoBits';
import { DuoFriends } from '../../duo/DuoFriends';
import { DuoQuestion } from '../../duo/DuoQuestion';
import { useDuoMatch } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { MusicButton } from '../GameMusic';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { Court } from './Court';
import { beachPicture, SKIES } from './draw';
import { Goals } from './Goals';
import { BallPicture, BeachScene, BlobPicture } from './Pictures';
import { Guess } from './predict';
import { SOUNDS } from './sounds';
import { GUIDE, GUIDE_DONE, OPENING, VOICE_FOLDER } from './words';
import './volley.css';

const shared = volleyRules as DuoRules;
/** The "Turn your phone sideways" card is over the court (an upright phone, and "Play anyway" not pressed). */
const turnCardUp = () => !!document.querySelector('.vol-window .turn-phone')
  && typeof matchMedia === 'function' && matchMedia('(max-width: 480px) and (orientation: portrait)').matches;
/** A match with the computer waits while that card is up: no ball, no score, no question timer. */
const rules: DuoRules = { ...shared, tick: (s, ms) => { if (!turnCardUp()) shared.tick(s, ms); } };
const PLAIN: Look = { c: 0, h: 0, b: 0 };

type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };
/** Playing the computer: who, and a number that makes each go a new one. */
interface Go {
  setup: Setup;
  go: number;
}
interface Result {
  won: boolean;
  mine: number;
  theirs: number;
  rally: number;
  shells: number;
  rival: number | null;
  king: boolean;
  record: boolean;
  /** What the maths after it gave. */
  gold: 'offer' | 'won' | 'missed' | 'none';
  double: 'offer' | 'won' | 'missed' | 'none';
}
type Asking = { kind: 'gold'; rival: number } | { kind: 'double' } | { kind: 'look'; part: Part; n: number };
type Screen = 'home' | 'tour' | 'looks' | 'friend';

export function VolleyGame({ backend, match, openFriends = false, trial = false, onLeaveMatch }: {
  backend: DuoBackend;
  /** A friend's match, from the address. */
  match: number | null;
  openFriends?: boolean;
  /** The preview's pretend server: nothing is asked of the school's. */
  trial?: boolean;
  onLeaveMatch: () => void;
}) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [save, setSave] = useState<VolleySave>(freshSave);
  const [screen, setScreen] = useState<Screen>('home');
  const [go, setGo] = useState<Go | null>(null);
  const [friends, setFriends] = useState(openFriends);
  const [beach, setBeach] = useState(0);
  const [goals, setGoals] = useState(false);
  const [guide, setGuide] = useState<number | null>(null);
  const [asking, setAsking] = useState<Asking | null>(null);
  const [asks, setAsks] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [toast, setToast] = useState('');
  const [earned, setEarned] = useState<number | null>(null);
  const [hud, setHud] = useState<VolleyView | null>(null);
  const [rest, setRest] = useState<{ point: number; asked: number } | null>(null);
  const { soundOn, setSoundOn } = useSound();
  const guess = useRef(new Guess());
  if (trial) (window as unknown as { __volley?: Guess }).__volley = guess.current;
  const kept = useRef(save);
  const version = useRef(0);
  const saving = useRef<Promise<void>>(Promise.resolve());

  const today: Today = useMemo(() => (status.kind === 'ready' ? { date: status.data.today, unlimited: status.data.unlimited, double: status.data.double } : { date: '', unlimited: false, double: false }), [status]);

  const load = useCallback(async () => {
    setStatus({ kind: 'loading' });
    try {
      const data = await backend.load();
      if (!data.enabled) return setStatus({ kind: 'off' });
      version.current = data.version;
      kept.current = readSave(data.stash);
      setSave(kept.current);
      setStatus({ kind: 'ready', data });
      if (!kept.current.guided && match === null && !openFriends) setGuide(0);
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof DuoError ? e.message : 'The beach couldn’t be reached. Check the internet and try again.' });
    }
    // Only when the game opens (or Try again).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backend]);
  useEffect(() => void load(), [load]);
  useEffect(() => () => stopSpeaking(), []);

  /** Keeps a new save: here at once, then on the server, one at a time and only the newest. */
  const keep = useCallback((next: VolleySave) => {
    if (next === kept.current) return;
    kept.current = next;
    setSave(next);
    saving.current = saving.current.then(async () => {
      if (kept.current !== next) return;
      for (let tries = 0; tries < 3; tries++) {
        try {
          const r = await backend.save(version.current, { ...kept.current });
          if (r.ok) {
            version.current = r.version;
            return;
          }
          version.current = r.version;
          kept.current = mergeSaves(readSave(r.stash), kept.current);
          setSave(kept.current);
        } catch {
          await new Promise((done) => setTimeout(done, 1500 * (tries + 1)));
        }
      }
    });
  }, [backend]);

  const say = useCallback((words: string) => {
    setToast(words);
    window.setTimeout(() => setToast((t) => (t === words ? '' : t)), 3200);
  }, []);

  // ---------------------------------------------------------------- the match

  const rival = go?.setup.m === 'tour' ? go.setup.n : null;
  const king = go?.setup.m === 'king';
  const solo = useMemo(() => (match === null && go ? { me: 'You', rival: go.setup.m === 'tour' ? RIVALS[go.setup.n].name : 'Challenger', setup: { ...go.setup, go: go.go } } : null), [match, go]);
  const playing = match !== null || go !== null;
  const lastWords = useRef('');
  const onView = useCallback((raw: unknown) => {
    const v = raw as VolleyView;
    guess.current.hear(v, performance.now() / 1000);
    // Only what the words round the court need, so the page isn't drawn again 20 times a second.
    const words = JSON.stringify([v.ph, v.w[0], v.w[1], v.w[2], v.w[3], v.w[4] > 0, v.w[6], v.s, v.p, v.stars, v.q, v.a[0][5] > 0, v.a[0][6]]);
    if (words === lastWords.current) return;
    lastWords.current = words;
    setHud(v);
  }, []);
  const duo = useDuoMatch({ backend, rules, match, solo, onView, onCounted: () => setEarned(Date.now()) });
  const info = duo.info;
  const me = info?.seat ?? 0;
  const { ready, warm, input } = duo;
  const playPhase = info?.phase === 'play';

  // A new match or round: forget the last picture.
  useEffect(() => {
    guess.current = new Guess();
    lastWords.current = '';
    setHud(null);
    setResult(null);
    setRest(null);
    setAsking(null);
  }, [match, solo]);
  useEffect(() => {
    if (solo && info?.phase === 'wait') ready(kept.current.wear);
  }, [solo, info?.phase, ready]);
  useEffect(() => {
    if (!playPhase) return;
    setResult(null);
    setAsking(null);
    warm();
  }, [playPhase, info?.n, warm]);

  // The question break: BREAK.each questions, one after the other.
  const q = hud?.q ?? null;
  const point = hud?.w[1] ?? 0;
  const inRest = playPhase && !!q;
  const answered = q?.[1] ?? 0;
  useEffect(() => {
    if (!inRest) setRest(null);
    else setRest((r) => (r?.point === point ? r : { point, asked: answered }));
    // `answered` matters only as the break opens (a pupil coming back in the middle of one).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inRest, point]);
  const askStars = inRest && !!rest && rest.asked < BREAK.each;
  const button = useCallback((n: 3 | 4) => input(guess.current.press(guess.current.bits, performance.now() / 1000, n)), [input]);
  const starsDone = (reply: AnswerReply | null) => {
    if (!rest) return;
    const asked = reply ? rest.asked + 1 : BREAK.each;
    if (!reply) button(3);
    if (asked >= BREAK.each) button(4);
    setRest({ ...rest, asked });
  };

  // The end of a round, once.
  const ended = useRef<unknown>(null);
  useEffect(() => {
    const end = duo.end;
    if (!end || ended.current === end || status.kind !== 'ready') return;
    ended.current = end;
    const them = me === 0 ? 1 : 0;
    const e = { won: end.winner === me, mine: end.add?.[me].points ?? 0, theirs: end.add?.[them].points ?? 0, rally: end.best?.[me].rally ?? 0 };
    const was = kept.current;
    if (king) {
      const r = endKing(was, e, today);
      keep(r.save);
      setResult({ ...e, shells: r.shells, rival: null, king: true, record: r.best, gold: 'none', double: r.shells ? 'offer' : 'none' });
    } else {
      const r = endMatch(was, rival, e, today);
      keep(r.save);
      setResult({ ...e, shells: r.shells, rival, king: false, record: false, gold: rival !== null && e.won && !was.gold[rival] ? 'offer' : 'none', double: r.shells ? 'offer' : 'none' });
    }
    if (soundOn) SOUNDS[e.won || king ? 'won' : 'lost']();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [duo.end, status.kind]);

  const leave = () => {
    duo.leave();
    setGo(null);
    setResult(null);
    if (match !== null) {
      onLeaveMatch();
      setScreen('home');
    }
  };
  const play = (setup: Setup) => {
    stopSpeaking();
    setGo({ setup, go: (go?.go ?? 0) + 1 });
  };
  const playRival = (n: number) => play({ m: 'tour', n, e: save.lost[n] });

  const asked = (reply: AnswerReply | null) => {
    const a = asking;
    setAsking(null);
    setAsks((n) => n + 1);
    if (!a) return;
    const right = reply?.correct === true;
    if (right && soundOn) SOUNDS.star();
    if (a.kind === 'gold') {
      if (right) keep(winGold(kept.current, a.rival));
      setResult((r) => r && { ...r, gold: right ? 'won' : reply ? 'missed' : 'offer' });
    } else if (a.kind === 'double') {
      if (right && result) keep({ ...kept.current, shells: kept.current.shells + result.shells });
      setResult((r) => r && { ...r, double: right ? 'won' : reply ? 'missed' : 'offer' });
    } else if (right) {
      keep(buyLook(kept.current, a.part, a.n));
      say(`${PARTS[a.part][a.n].name} is yours!`);
    } else if (reply) say('Not this time. Your shells are safe, so have another go.');
  };

  // ---------------------------------------------------------------- the screens

  const buttons = (
    <span className="vol-corner">
      {playing ? <button type="button" className="vol-btn vol-btn--small" onClick={leave}>← Leave</button> : <a className="vol-btn vol-btn--small" href="#/"><span aria-hidden="true">⌂</span> Hub</a>}
      <button type="button" className="vol-btn vol-btn--small" aria-pressed={soundOn} aria-label="Sound" onClick={() => setSoundOn(!soundOn)}>{soundOn ? '🔊' : '🔇'}</button>
      <MusicButton className="vol-btn vol-btn--small" />
      <PhoneFullScreenButton className="vol-btn vol-btn--small" />
    </span>
  );

  if (status.kind !== 'ready') {
    return (
      <div className="vol-window">
        <BeachScene beach={0} look={PLAIN} />
        {buttons}
        <div className="vol-cover">
          <div className="vol-card vol-card--small">
            <h2>Blobby Beach Volley</h2>
            {status.kind === 'loading' ? <p role="status">{OPENING}</p> : status.kind === 'off' ? <p>Your teacher has turned this game off for now.</p> : <p role="alert">{status.why}</p>}
            {status.kind === 'failed' && <button type="button" className="vol-btn vol-btn--main" onClick={() => void load()}>Try again</button>}
          </div>
        </div>
      </div>
    );
  }

  let body: React.ReactNode;
  if (playing) {
    const seats = info?.seats;
    const them = me === 0 ? 1 : 0;
    const myLook = match !== null ? readLook(seats?.[me].pick ?? save.wear) : save.wear;
    const wears: Look = king ? kingLook(hud?.s[0] ?? 0) : rival !== null ? RIVALS[rival].look : readLook(seats?.[them].pick);
    // Never two blobs of one colour on my screen: the other one borrows the next colour along.
    const theirLook = wears.c === myLook.c ? { ...wears, c: wears.c === 1 ? 2 : 1 } : wears;
    const theirName = match !== null ? seats?.[them].name ?? 'Your friend' : rival !== null ? RIVALS[rival].name : 'Challenger';
    const over = info?.phase === 'over' && result;
    body = (
      <>
        <Court
          guess={guess.current} hud={hud} looks={[myLook, theirLook]} names={['You', theirName]}
          to={king ? 0 : rival !== null ? RIVALS[rival].points : FRIEND_POINTS} live={playPhase && !askStars} send={input} soundOn={soundOn}
          coach={rival !== null && rival < OPEN_RIVALS && save.stars[rival] === 0} finish={over ? (result.won || king ? 1 : -1) : 0}
        />
        {buttons}
        {askStars && rest && (
          <DuoQuestion
            key={`${info?.n}:${rest.point}:${rest.asked}`} duo={duo} game="volley" activity="stars" title={`Star break! ${rest.asked + 1} of ${BREAK.each}`}
            note="Right answers win stars." reward="⭐ Stars!" secondsLeft={q ? Math.max(0, (answered ? BREAK.ms : BREAK.longestMs) / 1000 - q[0]) : null} onDone={starsDone}
          />
        )}
        {inRest && !askStars && q && <p className="vol-tip" role="status">{answered && q[3] < BREAK.each ? `${theirName} is still answering. Hop about!` : 'Here we go!'}</p>}
        {over && !asking && <EndCard result={result} name={theirName} save={save} today={today} friends={match !== null} onAsk={setAsking} onSkip={() => setResult(result.gold === 'offer' ? { ...result, gold: 'none' } : { ...result, double: 'none' })} onLeave={leave} onPlay={(n) => (n === null ? play({ m: 'king' }) : playRival(n))} again={<DuoAgain duo={duo} onLeave={leave} label="Rematch!" />} />}
        <DuoNotice duo={duo} />
        <DuoCheers duo={duo} />
        {match !== null && (
          <DuoWait duo={duo} pick={save.wear} title="Beach volleyball!" onLeave={leave}>
            <BlobPicture look={save.wear} size={96} mood="cheer" />
            <p>First to {FRIEND_POINTS} points. Hit the ball onto their sand!</p>
          </DuoWait>
        )}
        <TurnPhoneCard want="landscape" game="volley" />
      </>
    );
  } else {
    const next = RIVALS.findIndex((_, n) => rivalState(save, n, today) === 'open');
    const at = Math.min(3, Math.floor((next < 0 ? Math.max(0, beaten(save) - 1) : next) / 6));
    body = (
      <>
        <BeachScene beach={at} look={screen === 'home' ? save.wear : undefined} />
        <div className={`vol-page${screen === 'home' ? ' vol-page--home' : ''}`}>
          <header className="vol-top">
            {screen === 'home' ? buttons : <button type="button" className="vol-btn vol-btn--small" onClick={() => setScreen('home')}>← Back</button>}
            <span className="vol-purse" aria-label={`${save.shells} shells`}>🐚 {save.shells}</span>
          </header>
          {screen === 'home' && (
            <main className="vol-home">
              <h1>Blobby Beach Volley</h1>
              <button type="button" className="vol-big vol-big--friend" onClick={() => setScreen('friend')}><b>🤝 Play a friend</b><span>Each on your own device</span></button>
              <button type="button" className="vol-big vol-big--tour" onClick={() => setScreen('tour')}><b>🏝️ Beach Tour</b><span>{next >= 0 ? `Next: ${RIVALS[next].name}` : beaten(save) === RIVALS.length ? 'Every rival beaten!' : 'A new rival tomorrow'} · ⭐ {countStars(save)}/{RIVALS.length * 3}</span></button>
              <button type="button" className="vol-big vol-big--king" onClick={() => play({ m: 'king' })}><b>👑 King of the Beach</b><span>{save.best.king ? `Your best: ${save.best.king} points` : `Keep going until you lose ${HEARTS} points`}</span></button>
              <div className="vol-row">
                <button type="button" className="vol-btn" onClick={() => setScreen('looks')}>🕶️ Looks</button>
                <button type="button" className="vol-btn" onClick={() => { setGoals(true); void backend.load().then((d) => setStatus({ kind: 'ready', data: d })).catch(() => {}); }}>🏆 Goals</button>
              </div>
            </main>
          )}
          {screen === 'tour' && <Tour save={save} today={today} onPlay={playRival} />}
          {screen === 'looks' && <Looks save={save} onWear={(wear) => keep({ ...save, wear })} onWin={(part, n) => setAsking({ kind: 'look', part, n })} />}
          {screen === 'friend' && (
            <main className="vol-sheet">
              <h1>Pick a beach</h1>
              <ul className="vol-beaches">
                {BEACHES.map((b, n) => (
                  <li key={b.id}>
                    <button type="button" className="vol-beach" aria-pressed={beach === n} style={beachStyle(n)} onClick={() => setBeach(n)}><b>{b.name}</b><span>{b.twist}</span></button>
                  </li>
                ))}
              </ul>
              <button type="button" className="vol-big vol-big--friend" onClick={() => setFriends(true)}><b>Choose a friend</b></button>
            </main>
          )}
        </div>
      </>
    );
  }

  return (
    <div className="vol-window">
      {body}
      {asking && (
        <DuoQuestion
          key={`ask:${asks}`} duo={duo} game="volley" activity={asking.kind} onDone={asked}
          title={asking.kind === 'gold' ? 'Win the gold star!' : asking.kind === 'double' ? 'Double your shells!' : `Win the ${PARTS[asking.part][asking.n].name}!`}
          reward={asking.kind === 'gold' ? '🌟 Gold star!' : asking.kind === 'double' ? '🐚 Double!' : 'It’s yours!'}
        />
      )}
      {friends && !playing && <DuoFriends game="volley" setup={{ m: 'duo', b: beach }} onClose={() => setFriends(false)} />}
      {goals && !playing && <Goals tallies={status.data.tallies} onClose={() => setGoals(false)} onGuide={() => { setGoals(false); setGuide(0); }} />}
      {guide !== null && !playing && (
        <div className="vol-cover">
          <div className="vol-card vol-card--small" role="dialog" aria-modal="true" aria-labelledby="vol-guide">
            <BlobPicture look={guide === 3 ? RIVALS[5].look : save.wear} size={110} mood={guide === 1 ? 'wow' : 'cheer'} />
            <h2 id="vol-guide">{GUIDE[guide].title}</h2>
            <p>{GUIDE[guide].say} <button type="button" className="vol-say" aria-label="Hear it" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>🔈</button></p>
            <div className="vol-row">
              {!save.guided && <button type="button" className="vol-btn vol-btn--small" onClick={() => { stopSpeaking(); setGuide(null); keep({ ...kept.current, guided: true }); }}>Skip</button>}
              <button
                type="button" className="vol-btn vol-btn--main" key={guide} autoFocus
                onClick={() => {
                  stopSpeaking();
                  if (guide < GUIDE.length - 1) return setGuide(guide + 1);
                  setGuide(null);
                  if (soundOn) speak(GUIDE_DONE, VOICE_FOLDER);
                  const first = !kept.current.guided;
                  keep({ ...kept.current, guided: true });
                  if (first) playRival(0);
                }}
              >{guide < GUIDE.length - 1 ? 'Next' : save.guided ? 'Done' : 'Play!'}</button>
            </div>
          </div>
        </div>
      )}
      {toast && <p className="vol-toast" role="status">{toast}</p>}
      <TrophyWonLine games={['volley']} watch={earned} off={trial} />
      <AchievementPop games={['volley']} watch={earned} off={trial} />
    </div>
  );
}

const beachStyle = (n: number): React.CSSProperties => {
  const { id } = BEACHES[n];
  const url = beachPicture(id);
  const { sky, sand } = SKIES[id];
  return { background: url ? `center / cover url(${url})` : `linear-gradient(${sky[0]}, ${sky[1]} 55%, ${sand[0]} 80%, ${sand[1]})` };
};

function Tour({ save, today, onPlay }: { save: VolleySave; today: Today; onPlay: (n: number) => void }) {
  const next = useRef<HTMLButtonElement>(null);
  useEffect(() => { next.current?.scrollIntoView({ block: 'center' }); }, []);
  const first = RIVALS.findIndex((_, n) => rivalState(save, n, today) === 'open');
  return (
    <main className="vol-sheet">
      <h1>Beach Tour</h1>
      {BEACHES.map((b, bn) => (
        <section key={b.id} className="vol-stop" style={beachStyle(bn)} aria-label={b.name}>
          <h2>{b.name} <small>{b.twist}</small></h2>
          <ol>
            {RIVALS.map((r, n) => {
              if (r.beach !== bn) return null;
              const state = rivalState(save, n, today);
              const can = state === 'beaten' || state === 'open';
              return (
                <li key={r.name}>
                  <button type="button" ref={n === first ? next : undefined} className={`vol-rival vol-rival--${state}${r.boss ? ' vol-rival--boss' : ''}${n === first ? ' vol-rival--next' : ''}`} disabled={!can} onClick={() => onPlay(n)}>
                    {state === 'locked' ? <span className="vol-rival__lock" aria-hidden="true">🔒</span> : <BlobPicture look={r.look} size={r.boss ? 84 : 72} face={-1} />}
                    <b>{state === 'locked' ? '?' : r.name}</b>
                    <span>{state === 'beaten' ? <span role="img" aria-label={`${save.stars[n]} stars${save.gold[n] ? ' and the gold star' : ''}`}>{'⭐'.repeat(save.stars[n])}{save.gold[n] ? '🌟' : ''}</span> : state === 'tomorrow' ? 'Tomorrow' : state === 'open' ? 'Play!' : 'Locked'}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </main>
  );
}

function Looks({ save, onWear, onWin }: { save: VolleySave; onWear: (l: Look) => void; onWin: (part: Part, n: number) => void }) {
  const won = save.own.c.length + save.own.h.length + save.own.b.length;
  return (
    <main className="vol-sheet">
      <h1>Looks</h1>
      <div className="vol-mirror"><BlobPicture look={save.wear} size={130} mood="cheer" /><BallPicture kind={save.wear.b} size={64} /><p>{won} of {LOOKS_TO_WIN} won. Each new look needs shells and one right answer.</p></div>
      {([['c', 'Colours'], ['h', 'Hats'], ['b', 'Balls']] as const).map(([part, title]) => (
        <section key={part}>
          <h2>{title}</h2>
          <ul className="vol-shop">
            {PARTS[part].map((p, n) => {
              const mine = owns(save, part, n);
              const on = save.wear[part] === n;
              return (
                <li key={p.name}>
                  <button type="button" className={`vol-look${on ? ' vol-look--on' : ''}${mine ? '' : ' vol-look--shut'}`} aria-pressed={on} disabled={!mine && save.shells < p.cost} onClick={() => (mine ? onWear({ ...save.wear, [part]: n }) : onWin(part, n))}>
                    {part === 'b' ? <BallPicture kind={n} size={58} /> : <BlobPicture look={part === 'c' ? { c: n, h: 0, b: 0 } : { c: save.wear.c, h: n, b: 0 }} size={74} />}
                    <b>{p.name}</b>
                    <span>{on ? 'Wearing' : mine ? 'Wear' : `🐚 ${p.cost}`}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </main>
  );
}

function EndCard({ result: r, name, save, today, friends, onAsk, onSkip, onLeave, onPlay, again }: {
  result: Result; name: string; save: VolleySave; today: Today; friends: boolean; onAsk: (a: Asking) => void; onSkip: () => void; onLeave: () => void;
  /** Plays a rival, or King of the Beach again (null). */
  onPlay: (rival: number | null) => void; again: React.ReactNode;
}) {
  const next = r.rival !== null && r.rival + 1 < RIVALS.length ? rivalState(save, r.rival + 1, today) : null;
  const offer = r.gold === 'offer' ? 'gold' : r.double === 'offer' ? 'double' : null;
  return (
    <div className="vol-end">
      <section className="vol-card vol-card--small" role="dialog" aria-labelledby="vol-end">
        <h2 id="vol-end" data-testid="result">{r.king ? (r.record ? '👑 New best!' : 'Good game!') : r.won ? '🎉 You won!' : `${name} won`}</h2>
        <p className="vol-end__score">{r.king ? <>You won <b>{r.mine}</b> points</> : <><b>{r.mine}</b> – <b>{r.theirs}</b></>}</p>
        {r.rival !== null && r.won && <p className="vol-end__stars" role="img" aria-label={`${save.stars[r.rival]} stars${save.gold[r.rival] ? ' and the gold star' : ''}`}>{'⭐'.repeat(save.stars[r.rival])}{save.gold[r.rival] ? '🌟' : ''}</p>}
        <p>🐚 {r.double === 'won' ? r.shells * 2 : r.shells} shells · longest rally {r.rally} hits</p>
        {r.rival !== null && !r.won && <p>{name} will be a little gentler next time.</p>}
        {r.gold === 'missed' && <p>No gold star this time. Beat {name} again to have another go.</p>}
        {r.double === 'missed' && <p>You keep your {r.shells} shells.</p>}
        {offer === 'gold' && r.rival !== null && <button type="button" className="double-offer" onClick={() => onAsk({ kind: 'gold', rival: r.rival as number })}>🌟 Win the gold star!</button>}
        {offer === 'double' && <button type="button" className="double-offer" onClick={() => onAsk({ kind: 'double' })}>🐚 Double your shells!</button>}
        {offer && !friends ? <button type="button" className="double-skip" onClick={onSkip}>No thanks</button> : friends ? again : (
          <div className="vol-row">
            <button type="button" className="vol-btn" onClick={onLeave}>Beach</button>
            <button type="button" className={`vol-btn${r.won && next === 'open' ? '' : ' vol-btn--main'}`} onClick={() => onPlay(r.rival)}>Play again</button>
            {r.won && (next === 'open' || next === 'beaten') && <button type="button" className="vol-btn vol-btn--main" onClick={() => onPlay((r.rival as number) + 1)}>Next rival</button>}
          </div>
        )}
        {r.won && next === 'tomorrow' && !offer && <p>A new rival comes tomorrow!</p>}
      </section>
    </div>
  );
}
