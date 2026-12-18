/**
 * Hearthlight, the pupil's iPad (docs/HEARTH-PLAN.md). The pupil is in a crew of 3 or 4 that shares one hero on the
 * big screen. Steering (the Cloudflare room says whose turn it is, shared/classlive/hearthRelay.ts): Hearthlight's own
 * phone controller (public/hearthlight/pad.html) fills the screen. Not steering: maths questions one after another
 * (a right answer is a spark) and boons for the crew's hero. Never shows anyone else's results.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { BOON_WORDS, BOONS, CREW_WORDS, MAX_SPARKS, type Boon } from '../../../shared/classlive/hearth';
import type { PlayerView, RoomView } from '../../../shared/classlive/server';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { QuestionModal, type MarkedAnswer } from '../../maths/QuestionModal';
import { useEdgeHearth } from './edgeLink';
import type { ClassLiveLink } from './link';
import { useLiveQuestion } from './liveQuestion';
import './controller.css';
import './hearth.css';

type Mine = Extract<PlayerView['game'], { kind: 'hearth' }>;
const factOf = (q: PublicQuestion, answer: number) => q.parts.map((p) => p.replace(/\?/g, String(answer))).join(' ');

/** Hearthlight's own page, with the room's address and this iPad's id in the hash (public/hearthlight/config.js). */
export function hearthPage(page: 'index.html' | 'pad.html', relay: string, id = ''): string {
  const json = JSON.stringify({ relay, id });
  const b64 = btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${import.meta.env.BASE_URL}hearthlight/${page}#${b64}`;
}

const clockText = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export function HearthPad({ link, room, view, me, setMe, setView, clock }: {
  link: ClassLiveLink; room: number | null; view: RoomView; me: PlayerView | null;
  setMe: (m: PlayerView) => void; setView: (f: (v: RoomView | null) => RoomView | null) => void;
  clock: () => number;
}) {
  const mg: Mine | null = me && me.game.kind === 'hearth' ? me.game : null;
  const live = view.state === 'live';
  const { hl, url } = useEdgeHearth(link, room, live);
  const steering = live && !!hl?.you;
  const [, setFrame] = useState(0);
  const [say, setSay] = useState<{ n: number; text: string; good?: boolean } | null>(null);
  const sayN = useRef(0);
  const toast = useCallback((text: string, good?: boolean) => setSay({ n: ++sayN.current, text, good }), []);
  const tNow = () => (view.startedAt === null ? 0 : clock() - view.startedAt);

  // ---------- questions (not steering) ----------
  const asking = useRef(false);
  const pendingMe = useRef<{ me?: PlayerView; view?: RoomView } | null>(null);
  const [askAgain, setAskAgain] = useState(0);
  const wantQuestion = live && !!mg && !steering;
  const asked = useLiveQuestion({ toast, live, wanted: () => wantQuestion, goneLine: () => (steering ? '🎮 Your turn to steer!' : undefined) });
  const question = asked.question;
  useEffect(() => {
    if (!wantQuestion || question || asking.current || room === null) return;
    asking.current = true;
    let got = false;
    const go = async () => {
      const out = await link.send({ action: 'ask', room });
      const b = out.body as { question?: PublicQuestion };
      if (out.status === 200 && b.question) { got = true; asked.start(b.question); }
    };
    void go().catch(() => undefined).finally(() => {
      window.setTimeout(() => { asking.current = false; if (!got) setAskAgain((n) => n + 1); }, got ? 300 : 2000);
    });
  }, [wantQuestion, question, room, link, askAgain, asked]);

  const onSubmit = async (value: number, ms: number): Promise<MarkedAnswer> => {
    const q = question as PublicQuestion;
    asked.marking(true);
    let out;
    try {
      out = await link.send({ action: 'answer', room, slot: q.slot, answer: value, ms });
    } catch {
      asked.marking(false);
      throw new Error('We lost the connection. Try again.');
    }
    const b = out.body as { right?: boolean; answer?: number; me?: PlayerView; view?: RoomView; error?: string; reason?: string };
    if (out.status !== 200) throw asked.refused(out.status, b.reason, b.error);
    pendingMe.current = { me: b.me, view: b.view };
    return { correct: b.right === true, fact: factOf(q, b.answer as number), boxBefore: 0, boxAfter: 0, answer: b.answer as number };
  };
  const onDone = () => {
    const was = mg?.sparks ?? 0;
    const next = pendingMe.current;
    pendingMe.current = null;
    if (next?.me) setMe(next.me);
    if (next?.view) setView(() => next.view as RoomView);
    const now = next?.me?.game.kind === 'hearth' ? next.me.game : null;
    if (now && now.sparks > was) toast(`✨ A spark! You have ${now.sparks}.`, true);
    else if (now && now.sparks >= MAX_SPARKS) toast('✨ Your sparks are full. Send your hero a boon!', true);
    asked.close();
  };

  const send = async (kind: Boon) => {
    if (room === null) return;
    const out = await link.send({ action: 'play', room, boon: kind }).catch(() => null);
    const b = out?.body as { me?: PlayerView; view?: RoomView; error?: string } | undefined;
    if (b?.me) setMe(b.me);
    if (b?.view) setView(() => b.view as RoomView);
    if (out?.status === 200) toast(`${BOON_WORDS[kind].emoji} ${BOON_WORDS[kind].name} sent to your hero!`, true);
    else if (b?.error) toast(b.error);
  };

  // A clock for the countdowns.
  useEffect(() => {
    if (!live) return;
    const id = window.setInterval(() => setFrame((x) => (x + 1) % 1_000_000), 500);
    return () => window.clearInterval(id);
  }, [live]);

  // Told once: your crew; your turn to steer.
  const told = useRef('');
  useEffect(() => {
    if (!live || !mg) return;
    const key = `crew:${mg.crew}`;
    if (told.current === key) return;
    told.current = key;
    const w = CREW_WORDS[mg.crew];
    if (w) toast(`${w.emoji} You're in ${w.name}!`, true);
  }, [live, mg, toast]);

  const toastBox = (
    <div className="cl-c-fb fc-fb" aria-live="polite">
      {say && <div key={say.n} className={`cl-s-card${say.good ? ' cl-s-card--right' : ''}`}><p className="cl-s-card__text">{say.text}</p></div>}
    </div>
  );

  if (view.state === 'lobby') {
    return (
      <div className="cl-c-center hl-pad-lobby">
        <h1 className="cl-c-title">You're in! Look at the big screen.</h1>
        <div className="hl-pad-lamp" aria-hidden="true">🏮</div>
        <p className="cl-c-say">You'll be in a crew that shares one hero. Take turns to steer. When you're not steering, answer questions for sparks and send your hero help!</p>
      </div>
    );
  }
  if (!mg) return <div className="cl-c-center"><p className="cl-c-say">Getting ready…</p></div>;
  const crew = CREW_WORDS[mg.crew] ?? { name: `Crew ${mg.crew + 1}`, emoji: '🏮' };
  if (view.state === 'over') {
    return (
      <div className="cl-c-center">
        <h1 className="cl-c-title">Well played, {crew.name}!</h1>
        <ul className="fc-pad-stats">
          {([
            ['🧮', mg.right, 'right answers'],
            ['✨', mg.boons, mg.boons === 1 ? 'boon for your hero' : 'boons for your hero'],
            ['🔥', mg.bestStreak, 'in a row, your best'],
          ] as const).filter(([, n]) => n > 0).map(([e, n, w]) => <li key={w}><span aria-hidden="true">{e}</span> <b>{n}</b> {w}</li>)}
        </ul>
        <p className="cl-c-look">Look at the big screen!</p>
      </div>
    );
  }

  const left = hl && hl.until ? hl.until - Date.now() : 0;
  if (steering && url) {
    return (
      <div className="hl-steer">
        <header className="hl-steer__top">
          <b>{crew.emoji} {crew.name}: you're steering!</b>
          <span className={left < 20_000 ? 'is-low' : ''} role="timer">{clockText(left)}</span>
        </header>
        <iframe key={`${room}:steer`} className="hl-steer__pad" title="Hearthlight controller" src={hearthPage('pad.html', `${url}&role=pad`, me?.player ?? '')} allow="autoplay; fullscreen" />
      </div>
    );
  }

  const t = tNow();
  const cool = Math.max(0, Math.ceil((mg.coolUntil - t) / 1000));
  const status = !hl ? 'Finding your crew…'
    : !hl.driver ? 'Your hero is waiting for someone to steer.'
      : `A crewmate is steering. Swap in ${clockText(left)}.`;
  return (
    <div className="fc-pad hl-pad">
      <header className="fc-pad__top hl-pad__top">
        <b>{crew.emoji} {crew.name}</b>
        <span>{mg.crewmates.length} in your crew</span>
      </header>
      <p className="hl-pad__status" role="status">{status}</p>
      <div className="hl-sparks" aria-label={`${mg.sparks} sparks`}>
        <span>✨ Sparks</span>
        {Array.from({ length: MAX_SPARKS }, (_, i) => <i key={i} className={i < mg.sparks ? 'on' : ''} />)}
      </div>
      <div className="hl-boons" role="group" aria-label="Boons for your hero">
        {BOONS.map((k) => {
          const w = BOON_WORDS[k];
          return (
            <button key={k} type="button" className="hl-boon" disabled={cool > 0 || mg.sparks < w.cost} onClick={() => void send(k)} title={w.how}>
              <span className="hl-boon__emoji" aria-hidden="true">{w.emoji}</span><span>{w.name}</span><small>{w.cost} ✨</small>
            </button>
          );
        })}
      </div>
      {cool > 0 && <p className="hl-pad__note">You can send again in {cool}s.</p>}
      {question && (
        <div className="fc-q hl-q">
          <QuestionModal
            key={question.slot}
            question={{ id: question.slot, parts: question.parts, spoken: question.spoken, prompt: question.prompt, choices: question.choices, choiceLabels: question.choiceLabels, input: question.input, maxLength: question.maxLength }}
            title="Earn a spark" note="Each right answer is a spark for your hero."
            spot="Hearthlight" inline scribble={false} onSubmit={onSubmit} onDone={onDone}
          />
        </div>
      )}
      {toastBox}
    </div>
  );
}
