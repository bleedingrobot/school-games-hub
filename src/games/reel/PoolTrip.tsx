/**
 * The Rock Pools trip: no casting and no fight. One rock for each cast slot; lift a rock, peek at the dark shape under it, answer
 * the question, and a right answer scoops the creature into the bucket (the mermaid too). A wrong answer and it scuttles away.
 * The server marks every answer; the trip finishes with an empty fight text for every slot (shared/reel/server.ts noFight).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { FISH, type FishId } from '../../../shared/reel/fish';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { useSound } from '../../sound';
import type { FinishReply, ReelBackend, StartReply } from './api';
import { artUrl, fishArt } from './art';
import { FishPic } from './FishPic';
import { playSlice } from './sounds';
import { trackUrl, useMusic } from '../classlive/music';

/** The Rock Pools' own music (made on James's PC); until it exists the game's own track keeps playing. */
const POOL_TRACK = trackUrl('game-reel-pools') ? ('game-reel-pools' as const) : null;
import './pools.css';

type RockState = 'idle' | 'peek' | 'caught' | 'gone';

const shownQ = (q: PublicQuestion): ShownQuestion => ({ id: q.slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels, maxLength: q.maxLength, input: q.input, figure: q.figure });
const factOf = (parts: readonly string[], answer: number): string => {
  if (!Number.isFinite(answer)) return '';
  return parts.some((p) => p.includes('?')) ? parts.map((p) => p.replace('?', String(answer))).join(' ') : `${parts.join(' ')} = ${answer}`;
};
const reduced = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A creature's picture: the painting (a dark silhouette with a CSS filter) or the drawn stand-in. */
function Creature({ id, size, dark = false, label }: { id: string; size: number; dark?: boolean; label?: string }) {
  const url = artUrl(fishArt(id));
  if (url) return <img className={`rp-creature${dark ? ' rp-creature--dark' : ''}`} src={url} width={size} height={Math.round(size * 0.65)} alt={label ?? ''} aria-hidden={label ? undefined : true} />;
  return <FishPic id={id} width={size} height={Math.round(size * 0.65)} dark={dark} label={label} />;
}

export function PoolTrip({ backend, start, talk, onFinished, onLeave }: {
  backend: ReelBackend;
  start: StartReply;
  talk?: (text: string) => void;
  onFinished: (reply: FinishReply | null) => void;
  onLeave: () => void;
}) {
  const { soundOn } = useSound();
  useMusic(POOL_TRACK, true);
  const count = start.bites.length;
  const [rocks, setRocks] = useState<RockState[]>(() => Array.from({ length: count }, () => 'idle'));
  const [active, setActive] = useState<number | null>(null);
  const [asking, setAsking] = useState<number | null>(null);
  const [msg, setMsg] = useState<{ text: string; good: boolean } | null>(null);
  const [saving, setSaving] = useState<'saving' | 'failed' | null>(null);
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const finishing = useRef(false);
  const sendRef = useRef<() => void>(() => undefined);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };
  useEffect(() => {
    talk?.('Lift a rock and see who is hiding.');
    const list = timers.current;
    return () => list.forEach(clearTimeout);
    // Said once.
  }, []);
  const snd = (name: Parameters<typeof playSlice>[0]) => {
    if (soundOn) playSlice(name, { vol: 0.6 });
  };

  const backdrop = artUrl('spot-pools');
  const rockPic = artUrl('rock');
  const low = start.tide.tide === 'low';
  const caughtIds = useMemo(() => rocks.flatMap((s, i) => (s === 'caught' ? [start.bites[i].fish] : [])), [rocks, start.bites]);
  const lifted = rocks.filter((s) => s !== 'idle').length;
  const allDone = rocks.every((s) => s === 'caught' || s === 'gone');

  const finish = () => {
    if (finishing.current) return;
    finishing.current = true;
    setSaving('saving');
    const fights = start.bites.map(() => '');
    const send = () =>
      backend.finish(start.seed, fights).then(
        (r) => {
          setSaving(null);
          later(() => onFinished(r), reduced() ? 0 : 900);
        },
        () => setSaving('failed'),
      );
    sendRef.current = () => {
      setSaving('saving');
      void send();
    };
    void send();
  };
  // Every rock lifted: the trip ends by itself after a moment.
  useEffect(() => {
    if (allDone && !finishing.current) later(finish, reduced() ? 0 : 1300);
  }, [allDone]);

  const lift = (i: number) => {
    if (rocks[i] !== 'idle' || active !== null || finishing.current) return;
    setActive(i);
    setMsg(null);
    setRocks((r) => r.map((s, k) => (k === i ? 'peek' : s)));
    snd('plop');
    if (!start.maths || !start.questions[i]) {
      later(() => settle(i, true), reduced() ? 0 : 700);
      return;
    }
    later(() => setAsking(i), reduced() ? 0 : 750);
  };
  const settle = (i: number, right: boolean) => {
    const id = start.bites[i].fish;
    setAsking(null);
    setRocks((r) => r.map((s, k) => (k === i ? (right ? 'caught' : 'gone') : s)));
    setMsg(right ? { text: 'Scooped!', good: true } : { text: 'It scuttled away!', good: false });
    snd(right ? 'coins' : 'fish-splash');
    talk?.(right ? `Scooped! ${FISH[id].name}.` : 'It scuttled away!');
    later(() => {
      setActive(null);
      setMsg(null);
    }, right ? 1500 : 1100);
  };

  const q = asking !== null ? start.questions[asking] : undefined;
  const activeFish: FishId | null = active !== null ? start.bites[active].fish : null;

  return (
    <div className="rp" data-spot="pools" style={backdrop ? { backgroundImage: `url(${backdrop})` } : undefined}>
      <header className="rp-top">
        <h2 className="rp-title">Rock Pools</h2>
        <p className="rp-tide" role="status">
          {low ? <><span aria-hidden="true">🌊</span> Low tide: 2 extra rocks!</> : <>Tap a rock to lift it.</>}
        </p>
        <span className="rp-count" aria-label={`${lifted} of ${count} rocks lifted`}>{lifted}/{count}</span>
      </header>

      <ul className="rp-grid" aria-label="Rocks">
        {rocks.map((s, i) => {
          const id = start.bites[i].fish;
          return (
            <li key={i} className="rp-cell" style={{ ['--dx' as string]: `${((i * 37) % 11) - 5}px`, ['--dy' as string]: `${((i * 53) % 13) - 6}px` }}>
              <button
                type="button"
                className={`rp-rock rp-rock--${s}`}
                disabled={s !== 'idle' || (active !== null && active !== i) || saving !== null}
                onClick={() => lift(i)}
                aria-label={s === 'idle' ? `Lift rock ${i + 1}` : s === 'caught' ? `Rock ${i + 1}: ${FISH[id].name}, scooped` : s === 'gone' ? `Rock ${i + 1}: it scuttled away` : `Rock ${i + 1}: lifting`}
              >
                {s !== 'idle' && (
                  <span className="rp-under">
                    {s === 'peek' || s === 'gone' ? <Creature id={id} size={84} dark /> : <Creature id={id} size={84} label={FISH[id].name} />}
                  </span>
                )}
                <span className="rp-lid">
                  {rockPic ? <img src={rockPic} alt="" aria-hidden="true" draggable={false} /> : <span className="rp-lid__shape" aria-hidden="true" />}
                </span>
              </button>
              {s === 'caught' && <span className="rp-name">{FISH[id].name}</span>}
            </li>
          );
        })}
      </ul>

      {msg && (
        <div className={`rp-msg rp-msg--${msg.good ? 'good' : 'bad'}`} role="status">
          {msg.text}
          {msg.good && activeFish && <span className="rp-msg__sub">{FISH[activeFish].name}</span>}
        </div>
      )}

      <footer className="rp-foot">
        <div className="rp-bucket" aria-label={`Bucket: ${caughtIds.length} ${caughtIds.length === 1 ? 'creature' : 'creatures'}`}>
          <span className="rp-bucket__ico" aria-hidden="true">🪣</span>
          {caughtIds.length === 0 && <span className="rp-bucket__empty">Your bucket is empty</span>}
          {caughtIds.map((id, k) => <Creature key={k} id={id} size={44} label={FISH[id].name} />)}
        </div>
        <div className="rp-actions">
          <button type="button" className="rb-btn rb-btn--ghost rb-btn--small" onClick={onLeave}>Back to the dock</button>
          <button type="button" className="rb-btn rb-btn--play" onClick={finish} disabled={active !== null || saving !== null}>{allDone ? 'Done' : 'Done fishing'}</button>
        </div>
      </footer>

      {saving === 'failed' && (
        <div className="rb-confirm" role="alertdialog" aria-label="Couldn’t save">
          <div className="rb-confirm__box">
            <p><strong>Your trip couldn’t be saved.</strong></p>
            <p>Check the internet, then try again.</p>
            <div className="rb-row">
              <button type="button" className="rb-btn rb-btn--play" autoFocus onClick={() => sendRef.current()}>Try again</button>
              <button type="button" className="rb-btn rb-btn--ghost" onClick={onLeave}>Dock</button>
            </div>
          </div>
        </div>
      )}

      {q && asking !== null && (
        <QuestionModal
          question={shownQ(q)}
          title="Who is under the rock?"
          note="A right answer scoops it up. A wrong answer and it scuttles away. Nothing is lost."
          spot="reel"
          onSubmit={async (value, ms): Promise<MarkedAnswer> => {
            let r: { correct: boolean; answer: number };
            try {
              r = await backend.answer(start.seed, q.slot, value, ms);
            } catch {
              r = { correct: false, answer: NaN };
            }
            return { correct: r.correct, fact: factOf(q.parts, r.answer), boxBefore: 0, boxAfter: 0, answer: r.answer, ...(r.correct ? { reward: 'Scooped!' } : {}) };
          }}
          onDone={(res) => settle(asking, res.correct)}
        />
      )}
    </div>
  );
}
