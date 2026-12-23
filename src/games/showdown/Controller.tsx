/**
 * Class Showdown's iPad controller (docs/SHOWDOWN-PLAN.md section 3): a full-window layer where a pupil joins, picks a
 * role, and answers one question at a time. The server marks every answer; this screen only shows what it is told.
 * iPads are silent, so there is no sound button. It never shows other pupils' results.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { bossInfo, CHEST_GAMES, type Reward } from '../../../shared/showdown/bosses';
import { SHOWDOWN } from '../../../shared/showdown/config';
import type { PlayerView, RoomView } from '../../../shared/showdown/server';
import type { Role, ShowdownEvent, TeamId } from '../../../shared/showdown/types';
import { QuestionModal, type MarkedAnswer } from '../../maths/QuestionModal';
import type { ShowdownLink } from './link';
import { arenaWords } from './arenaWords';
import { actFrom, ControllerStage, type StageAct } from './ControllerStage';
import { PayMeter, SEAM_NAME, SeamPicker, seamPay, seamRoom } from './SeamPicker';
import './controller.css';
import { pollEvery } from '../../lib/calls';
import { useEdgeViewWith } from '../classlive/edgeLink';

/** How often a pupil's iPad asks for the room (ms), and when Cloudflare pushes the room view (C7) and the socket is open. */
const LOOK_MS = 2000;
const PUSHED_LOOK_MS = 8000;

type Q = { slot: number; parts: string[]; spoken: string; prompt?: string; choices?: number[]; choiceLabels?: string[]; input?: 'whole' | 'decimal'; maxLength?: number; golden: boolean };

const ROLE_ORDER: Role[] = ['striker', 'guard', 'healer'];
const TEAM_NAME: Record<TeamId, string> = { red: 'Red team', blue: 'Blue team', gold: 'Gold team', green: 'Green team' };

const paintings = import.meta.glob('./art/paint/**/*.webp', { eager: true, import: 'default' }) as Record<string, string>;
/** A role's portrait from the art, if it has been painted. */
const portrait = (role: Role) => Object.entries(paintings).find(([path]) => path.toLowerCase().includes(role))?.[1];

/** The whole fact with its answer in place of the blank, for "7 × 8 = 56". */
function factOf(q: Q, answer: number): string {
  const text = String(answer);
  const parts = q.parts.map((p) => p.replace(/\?/g, text));
  return parts.join(' ');
}

/** The painted frame round the controller, if it has been painted. */
const frameArt = Object.entries(paintings).find(([path]) => /controller-frame/i.test(path))?.[1];
const mmss = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

const RING = 2 * Math.PI * 28;
const chestShut = Object.entries(paintings).find(([path]) => path.includes('chest-shut'))?.[1];
const chestOpen = Object.entries(paintings).find(([path]) => path.includes('chest-open'))?.[1];
const dust = Object.entries(paintings).find(([path]) => path.includes('cave-in'))?.[1];

export function Controller({ link, me, room: roomProp }: { link: ShowdownLink; me: string; room?: number }) {
  const [room, setRoom] = useState<number | null>(null);
  const [view, setView] = useState<RoomView | null>(null);
  const [mine, setMine] = useState<PlayerView | null>(null);
  const [question, setQuestion] = useState<Q | null>(null);
  const [said, setSaid] = useState<string | null>(null);
  const [joinTries, setJoinTries] = useState(0);
  const [askTries, setAskTries] = useState(0);
  const [burst, setBurst] = useState(0);
  const [act, setAct] = useState<StageAct | null>(null);
  const [rolesOpen, setRolesOpen] = useState(true);
  const [seamsOpen, setSeamsOpen] = useState(false);
  const [seamSaid, setSeamSaid] = useState<string | null>(null);
  const askedSeam = useRef(false);
  const state = view?.state;
  const [, tick] = useState(0);
  const offset = useRef(0);
  const pending = useRef<{ question: Q | null; me?: PlayerView; view?: RoomView } | null>(null);
  const joining = useRef(false);

  useEffect(() => {
    void link.clockOffset().then((ms) => (offset.current = ms)).catch(() => undefined);
    const t = setInterval(() => tick((n) => n + 1), 200);
    return () => clearInterval(t);
  }, [link]);

  // The room comes from every reply, and a look every 2 seconds: each iPad listening to every change of the room row went
  // over Realtime's messages-per-second limit with a class of iPads, changes were dropped, and pupils were left waiting
  // after the round had ended (24 Nov 2026). The pupil's own row is still live (one message per change, to one iPad).
  const pushAt = useRef(0);
  const getTicket = useCallback(() => link.send({ action: 'edge', room }), [link, room]);
  const pushed = useEdgeViewWith(room === null ? null : `sd:${room}`, getTicket, !!view?.edge, (v) => { pushAt.current = Date.now(); setView(v as RoomView); });
  const lookMs = pushed ? PUSHED_LOOK_MS : LOOK_MS;
  useEffect(() => {
    if (room === null) return;
    const b = link.watchMe(room, me, setMine);
    let stop = false;
    // One look at a time, and a longer rest (with a random extra so a class doesn't come back together) after a failed one:
    // a slow database got a new look from every iPad before the last finished, and the pile-up crashed it (26 Nov 2026).
    const look = () => { const sentAt = Date.now(); return link.send({ action: 'look', room }).then((out) => {
      if (out.status >= 500 || out.status === 429) return false;
      if (stop || out.status !== 200) return;
      // A view Cloudflare pushed while this look was on its way is newer.
      if (out.body.view && pushAt.current <= sentAt) setView(out.body.view as RoomView);
      if (out.body.me) setMine(out.body.me as PlayerView);
    }); };
    const stopLooking = pollEvery(lookMs, look, { now: false });
    return () => {
      stop = true;
      stopLooking();
      b();
    };
  }, [link, room, me, lookMs]);

  const join = useCallback(async () => {
    if (joining.current) return;
    joining.current = true;
    try {
      const out = await link.send({ action: 'join', ...(roomProp ? { room: roomProp } : {}) });
      if (out.status !== 200) {
        setSaid(String(out.body.error ?? 'We couldn’t join just now.'));
        if (out.status >= 500 || out.body.code === 'none') window.setTimeout(() => setJoinTries((n) => n + 1), Math.min(8000, 1000 * 2 ** joinTries));
        return;
      }
      setSaid(null);
      setRoom(out.body.room as number);
      setView(out.body.view as RoomView);
      setMine(out.body.me as PlayerView);
      if (out.body.question) setQuestion(out.body.question as Q);
    } catch {
      setSaid('We lost the connection. Trying again…');
      window.setTimeout(() => setJoinTries((n) => n + 1), Math.min(8000, 1000 * 2 ** joinTries));
    } finally {
      joining.current = false;
    }
  }, [link, roomProp, joinTries]);

  // Join on its own when the hub sent a room, and again after an error.
  const [wantsJoin, setWantsJoin] = useState(roomProp !== undefined);
  useEffect(() => {
    if (wantsJoin && room === null) void join();
  }, [wantsJoin, room, joinTries]); // eslint-disable-line react-hooks/exhaustive-deps

  // The teacher pressed "Again?": the room is a lobby again, so the old question goes and a new one is asked once it is live.
  useEffect(() => {
    if (state !== 'lobby') return;
    pending.current = null;
    setQuestion(null);
    setAskTries(0);
    setRolesOpen(true);
    setSaid(null);
    setSeamsOpen(false);
    setSeamSaid(null);
    askedSeam.current = false;
  }, [state]);

  // Gold Rush: the seam picker opens by itself once, when the dig starts (pupils who skip it get the roomiest seam).
  useEffect(() => {
    if (state === 'live' && view?.arena === 'goldrush' && !askedSeam.current) {
      askedSeam.current = true;
      setSeamsOpen(true);
    }
  }, [state, view?.arena]);

  // Live and no question (first time, or after a dropped connection): ask, with backoff.
  useEffect(() => {
    if (room === null || state !== 'live' || question) return;
    let stop = false;
    const wait = askTries === 0 ? 0 : Math.min(8000, 500 * 2 ** askTries);
    const timer = window.setTimeout(() => {
      link.send({ action: 'ask', room }).then(
        (out) => {
          if (stop) return;
          if (out.body.question) setQuestion(out.body.question as Q);
          else {
            // The round has ended (or gone back to the lobby): the reply carries the room, so move on with it.
            if (out.body.view) setView(out.body.view as RoomView);
            if (out.body.me) setMine(out.body.me as PlayerView);
            setAskTries((n) => n + 1);
          }
        },
        () => !stop && setAskTries((n) => n + 1),
      );
    }, wait);
    return () => {
      stop = true;
      window.clearTimeout(timer);
    };
  }, [link, room, state, question, askTries]);

  const choose = async (role: Role) => {
    const out = await link.send({ action: 'choose', room, role });
    if (out.body.me) setMine(out.body.me as PlayerView);
    setSaid(out.status === 200 ? null : String(out.body.error ?? 'That didn’t work.'));
    if (out.status === 200) setRolesOpen(false);
  };

  const pickSeam = async (seam: number) => {
    const out = await link.send({ action: 'choose', room, seam });
    if (out.body.me) setMine(out.body.me as PlayerView);
    if (out.body.view) setView(out.body.view as RoomView);
    if (out.status === 200) {
      setSeamSaid(null);
      setSeamsOpen(false);
    } else setSeamSaid(out.body.code === 'dry' ? 'That seam just ran dry! Pick another.' : String(out.body.error ?? 'That didn’t work.'));
  };

  const [bidSaid, setBidSaid] = useState<{ text: string; good: boolean } | null>(null);
  const placeBid = async (amount: number) => {
    const out = await link.send({ action: 'choose', room, bid: amount });
    if (out.body.me) setMine(out.body.me as PlayerView);
    if (out.body.view) setView(out.body.view as RoomView);
    setBidSaid(out.status === 200 ? { text: `🔨 You bid ${amount}!`, good: true } : { text: String(out.body.error ?? 'That bid didn’t work.'), good: false });
  };

  const t = view?.startedAt ? (view.pausedAt ?? Date.now() + offset.current) - view.startedAt : 0;
  const dazed = !!mine && mine.dazedUntil > t;
  const team = mine?.team ?? null;
  const live = view?.state === 'live';
  const gr = view?.arena === 'goldrush';
  const W = arenaWords(view?.arena);
  const ROLES = ROLE_ORDER.map((role) => ({ role, ...W.roles[role] }));

  const onSubmit = async (value: number, ms: number): Promise<MarkedAnswer> => {
    const q = question as Q;
    let out;
    try {
      out = await link.send({ action: 'answer', room, slot: q.slot, answer: value, ms });
    } catch {
      throw new Error('We lost the connection. Try again.');
    }
    if (out.status !== 200) {
      if (out.body.me) setMine(out.body.me as PlayerView);
      if (out.body.view) setView(out.body.view as RoomView);
      const code = out.body.code;
      if (code === 'answered' || code === 'not_live' || out.status === 404) {
        pending.current = { question: null };
        setQuestion(null);
      }
      throw new Error(code === 'too_soon' ? 'Wait for the ring to fill!' : code === 'dazed' ? 'You’re dazed! A Healer can wake you.' : String(out.body.error ?? 'Try again.'));
    }
    const right = out.body.right === true;
    const answer = out.body.answer as number;
    pending.current = { question: (out.body.question as Q | undefined) ?? null, me: out.body.me as PlayerView, view: out.body.view as RoomView };
    if (right) setBurst((n) => n + 1);
    // What this answer did to the boss, for the iPad's own animation (James, 24 Nov 2026: not just a static picture).
    setAct((a) => actFrom(a, right, (out.body.events as ShowdownEvent[] | undefined) ?? [], String(mine?.player ?? ''), mine?.role ?? 'striker'));
    return { correct: right, fact: factOf(q, answer), boxBefore: 0, boxAfter: 0, answer };
  };
  const onDone = () => {
    const next = pending.current;
    pending.current = null;
    if (next?.me) setMine(next.me);
    if (next?.view) setView(next.view);
    setAskTries(0);
    setQuestion(next?.question ?? null);
  };

  // The filling ring: from the last answer until the pupil's next one is allowed.
  const waitLeft = mine ? Math.max(0, mine.nextAt - t) : 0;
  const fill = live ? 1 - Math.min(1, waitLeft / SHOWDOWN.paceMs) : 1;
  const dazeLeft = mine ? Math.max(0, mine.dazedUntil - t) : 0;
  const windUp = !!view?.windUp && live;
  const golden = !!question?.golden;
  const streak = mine?.streak ?? 0;
  const myRole = ROLES.find((r) => r.role === mine?.role);
  const canSwap = !!view && !!mine && view.mode !== 'solo' && view.state !== 'over' && (view.state === 'lobby' || view.roleSwapUntil > t);

  useEffect(() => {
    if (!canSwap) setRolesOpen(false);
  }, [canSwap]);
  // On a phone the role buttons push the keypad off the screen: fold them into the role chip once the round starts.
  useEffect(() => {
    if (state === 'live' && window.matchMedia?.('(max-width: 520px)').matches) setRolesOpen(false);
  }, [state]);
  const healthPct = view && view.state !== 'lobby' ? Math.max(0, Math.min(100, (view.boss.hp / Math.max(1, view.boss.max)) * 100)) : 100;
  const bossPct = W.fills ? 100 - healthPct : healthPct;
  const left = view ? Math.max(0, view.lengthMin * 60000 - (live || view.state === 'over' ? t : 0)) : 0;
  const questionTitle = golden ? 'Golden question!' : W.titles[mine?.role ?? 'striker'];
  const mySeamRow = gr && view ? view.seams.find((x) => x.id === mine?.seam) ?? null : null;

  let body;
  if (room === null || !view || !mine) {
    body = (
      <div className="sd-c-center">
        <h1 className="sd-c-title">Class Showdown</h1>
        <button type="button" className="sd-c-big" onClick={() => { setWantsJoin(true); void join(); }}>Join the showdown!</button>
        {said && <p className="sd-c-say" role="alert">{said}</p>}
      </div>
    );
  } else if (view.state === 'over') {
    body = (
      <div className="sd-c-center">
        <h1 className="sd-c-title">Well played, {mine.name}!</h1>
        {W.overLine && <p className="sd-c-gold">{W.overLine(view.result === 'beaten', Math.floor(bossPct))}</p>}
        <dl className="sd-c-results" aria-label="Your results">
          <div><dt>Right answers</dt><dd>{mine.correct}</dd></div>
          <div><dt>Best streak</dt><dd>{mine.bestStreak}</dd></div>
          <div><dt>Your score</dt><dd>{mine.score}</dd></div>
        </dl>
        {view.mode === 'solo' && mine.topTen && <p className="sd-c-topten">🏆 You finished in the top 10!</p>}
        {mine.reward && <ChestReveal key={`${mine.reward.chest.game}${mine.reward.chest.amount}${mine.reward.points}`} reward={mine.reward} />}
        <p className="sd-c-look">Look at the big screen!</p>
      </div>
    );
  } else {
    body = (
      <>
        {view.state === 'lobby' && <><h1 className="sd-c-title">Get ready!</h1><p className="sd-c-roar">{gr ? 'Grab your pickaxe! Pick a seam when we start.' : view.arena === 'skyclimb' ? 'Rope on! Every right answer is a step up.' : view.arena === 'island' ? 'Right answers move you inland, away from the water!' : view.arena === 'hill' ? 'Score the most in 30 seconds to wear the crown!' : view.arena === 'auction' ? 'Earn coins, save up, and bid for treasure!' : bossInfo(view.bossId).roar}</p></>}
        {view.mode === 'solo' && view.state === 'live' && mine.topTen && <p className="sd-c-topten" role="status">🏆 You're in the top 10!</p>}
        {myRole && !(canSwap && rolesOpen) && (
          canSwap ? (
            <button type="button" className="sd-c-rolechip" onClick={() => setRolesOpen(true)}>Role: {myRole.emoji} {myRole.name} <u>(change)</u></button>
          ) : (
            <p className="sd-c-rolechip sd-c-rolechip--fixed">Role: {myRole.emoji} {myRole.name}</p>
          )
        )}
        {canSwap && rolesOpen && (
          <div className={`sd-c-roles${live ? ' sd-c-roles--compact' : ''}`} role="group" aria-label={live ? 'Change your role now' : 'Pick your role'}>
            {ROLES.map((r) => {
              const img = portrait(r.role);
              return (
                <button key={r.role} type="button" className="sd-c-role" aria-pressed={mine.role === r.role} onClick={() => void choose(r.role)}>
                  {img ? <img src={img} alt="" className="sd-c-role__img" /> : <span className="sd-c-role__emoji" aria-hidden="true">{r.emoji}</span>}
                  <strong>{r.name}</strong>
                  <span>{r.line}</span>
                </button>
              );
            })}
          </div>
        )}
        {live && (
          <div className={`sd-c-play${golden ? ' sd-c-play--gold' : ''}`}>
            {gr && view && (
              <button type="button" className={`sd-c-myseam${mySeamRow ? ` sd-c-myseam--${mySeamRow.kind}` : ' sd-c-myseam--none'}`} onClick={() => { setSeamSaid(null); setSeamsOpen(true); }}>
                {mySeamRow ? (
                  <>
                    <span className="sd-c-myseam__what">⛏ {SEAM_NAME[mySeamRow.kind]}</span>
                    <PayMeter pay={seamPay(view, mySeamRow, mySeamRow.diggers)} crowded={mySeamRow.diggers > seamRoom(view, mySeamRow.kind)} />
                  </>
                ) : <span className="sd-c-myseam__what">{mine.seam === null ? '⛏ Pick a seam' : '⛏ Your seam ran dry!'}</span>}
                <u>Move seam</u>
              </button>
            )}
            {streak >= 3 && <p className="sd-c-streak">{streak} in a row!</p>}
            {dazed ? (
              <div className="sd-c-dazed" role="status">
                <div className="sd-c-stars" aria-hidden="true"><span>⭐</span><span>⭐</span><span>⭐</span></div>
                <p>You’re dazed! A Healer can wake you</p>
                <p className="sd-c-small">{Math.ceil(Math.min(5000, dazeLeft) / 1000)}s</p>
              </div>
            ) : question ? (
              <div className="sd-c-qrow">
                <svg className="sd-c-ring" viewBox="0 0 64 64" role="img" aria-label={fill >= 1 ? 'Ready' : 'Getting ready'}>
                  <circle cx="32" cy="32" r="28" className="sd-c-ring__bg" />
                  <circle cx="32" cy="32" r="28" className="sd-c-ring__fg" strokeDasharray={RING} strokeDashoffset={RING * (1 - fill)} transform="rotate(-90 32 32)" />
                  <text x="32" y="38" textAnchor="middle" className="sd-c-ring__txt">{fill >= 1 ? 'GO' : ''}</text>
                </svg>
                <div className="sd-c-q">
                  <QuestionModal
                    key={question.slot}
                    question={{ id: question.slot, parts: question.parts, spoken: question.spoken, prompt: question.prompt, choices: question.choices, choiceLabels: question.choiceLabels, input: question.input, maxLength: question.maxLength }}
                    title={questionTitle} spot="Class Showdown" inline scribble={false} onSubmit={onSubmit} onDone={onDone}
                  />
                </div>
              </div>
            ) : <p className="sd-c-say" role="status">Getting your question…</p>}
            {said && <p className="sd-c-say" role="alert">{said}</p>}
          </div>
        )}
        {burst > 0 && <div key={burst} className={`sd-c-flash${team ? ` sd-c-flash--${team}` : ''}${gr ? ' sd-c-flash--gold' : ''}`} aria-hidden="true"><span className="sd-c-burst">{gr ? '⛏' : view?.arena === 'skyclimb' ? '🧗' : view?.arena === 'island' ? '🔨' : view?.arena === 'hill' ? '🧱' : view?.arena === 'auction' ? '🪙' : '✨'}</span>{gr && <span className="sd-c-dig">{Array.from({ length: 10 }, (_, i) => <i key={i} style={{ '--a': `${(i / 10) * 360}deg`, '--r': `${70 + (i % 3) * 34}px`, '--d': `${(i % 4) * 0.04}s` } as React.CSSProperties}>🪙</i>)}</span>}</div>}
        {gr && windUp && <div className="sd-c-cave" aria-hidden="true">{[0, 1, 2].map((i) => <span key={i} style={{ left: `${i * 34 - 4}%`, '--i': i } as React.CSSProperties}>{dust ? <img src={dust} alt="" /> : null}</span>)}</div>}
      </>
    );
  }

  const bossName = W.goal ?? bossInfo(view?.bossId).name;
  // Questions on the left, the boss with its health and what's happening on the right (James, 24 Nov 2026).
  const split = room !== null && !!view && !!mine && view.state !== 'over';
  return (
    <div className={`sd-c${split ? ' sd-c--split' : ''}${gr ? ' sd-c--gr' : ''}${windUp ? ' sd-c--windup' : ''}${gr && windUp ? ' sd-c--cavein' : ''}${golden && live && !dazed ? ' sd-c--golden' : ''}${team ? ` sd-c--team-${team}` : ''}`} role="region" aria-label="Class Showdown controller">
      {frameArt && <img className="sd-c-frame" src={frameArt} alt="" aria-hidden="true" />}
      <div className="sd-c-top">
        <a className="sd-c-hub" href="#/"><span aria-hidden="true">⌂</span><span className="sd-c-hub__word"> Hub</span></a>
        {view && view.state !== 'over' ? (
          <>
            <div className="sd-c-boss" role="progressbar" aria-label={`${bossName} health`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(bossPct)}>
              <span className="sd-c-boss__name">{bossName}</span>
              <span className="sd-c-boss__bar"><i style={{ transform: `scaleX(${bossPct / 100})` }} /></span>
            </div>
            {team && <span className="sd-c-teamtag">{TEAM_NAME[team]}</span>}
            <span className="sd-c-clock" aria-label="Time left">{mmss(left)}</span>
          </>
        ) : <span className="sd-c-boss__name sd-c-top__title">Class Showdown</span>}
      </div>
      {split && view && mine ? (
        <div className="sd-c-body sd-c-body--split">
          <div className="sd-c-main">{body}</div>
          <ControllerStage view={view} t={t} hit={burst} act={act} team={team} me={mine.player} role={mine.role} streak={mine.streak} coins={mine.coins ?? 0} vault={mine.vault ?? 0} onBid={(n) => void placeBid(n)} bidSaid={bidSaid} />
        </div>
      ) : <div className="sd-c-body">{body}</div>}
      {gr && live && seamsOpen && view && <SeamPicker view={view} mySeam={mine?.seam ?? null} onPick={(id) => void pickSeam(id)} onClose={() => setSeamsOpen(false)} said={seamSaid} />}
    </div>
  );
}

/** The end-of-round chest: it shakes, bursts open, coins fly out, then says what is in it. */
function ChestReveal({ reward }: { reward: Reward }) {
  const calm = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const [step, setStep] = useState<0 | 1 | 2>(calm ? 2 : 0);
  useEffect(() => {
    if (calm) return;
    const a = setTimeout(() => setStep(1), 1500);
    const b = setTimeout(() => setStep(2), 2300);
    return () => [a, b].forEach(clearTimeout);
  }, [calm]);
  const game = CHEST_GAMES[reward.chest.game];
  const open = step >= 1;
  return (
    <div className={`sd-c-chest sd-c-chest--${step}`} aria-label="Your chest">
      <button type="button" className="sd-c-chest__box" onClick={() => setStep((n) => (n === 0 ? 1 : n))} aria-label={open ? 'Chest open' : 'Open the chest'}>
        {chestShut && chestOpen ? (
          <span className="sd-c-chest__art" aria-hidden="true">
            <span className="sd-c-chest__glow sd-c-chest__glow--art" />
            <img className="sd-c-chest__shut" src={chestShut} alt="" draggable={false} />
            <img className="sd-c-chest__open" src={chestOpen} alt="" draggable={false} />
          </span>
        ) : (
          <svg viewBox="0 0 120 100" aria-hidden="true">
            <g className="sd-c-chest__glow"><circle cx="60" cy="52" r="46" /></g>
            <rect x="12" y="48" width="96" height="46" rx="8" fill="#9a5a1c" stroke="#4a2808" strokeWidth="4" />
            <rect x="12" y="62" width="96" height="8" fill="#ffc83d" />
            <g className="sd-c-chest__lid">
              <path d="M10 50 Q10 14 60 14 Q110 14 110 50 Z" fill="#b8721f" stroke="#4a2808" strokeWidth="4" />
              <rect x="10" y="40" width="100" height="10" fill="#ffc83d" />
            </g>
            <rect x="52" y="52" width="16" height="20" rx="4" fill="#ffd95a" stroke="#4a2808" strokeWidth="3" />
          </svg>
        )}
        {open && <span className="sd-c-chest__coins" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ '--a': `${(i / 14) * 360}deg`, '--r': `${90 + (i % 4) * 26}px`, '--d': `${(i % 5) * 0.05}s` } as React.CSSProperties}>🪙</i>)}</span>}
      </button>
      {step === 2 && (
        <div className="sd-c-chest__prize" role="status">
          <strong>+{reward.chest.amount} {game.coin} for {game.name}</strong>
          <span>+{reward.points} hub {reward.points === 1 ? 'point' : 'points'}</span>
        </div>
      )}
    </div>
  );
}
