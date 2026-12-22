/**
 * Tiny Town (docs/TINYTOWN-PLAN.md): the pupil's island town, drawn by Little City's engine (./city/boot.ts, loaded on
 * open), filling the whole window. Over it: the way back to the hub, the bricks left, Get bricks (a cart of maths questions
 * in the shared question box) and Pip the guide. The town is sent to the server a moment after each change; the server
 * counts its bricks again, so nothing here decides what counts.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { World } from '../../../vendor/littlecity/src/core/world';
import { budgetGuard, bricksUsed } from '../../../shared/tinytown/bricks';
import { CART_QUESTIONS } from '../../../shared/tinytown/config';
import { nextStep, type Progress } from '../../../shared/tinytown/progress';
import { goalText, mapInfo, MAPS } from '../../../shared/tinytown/maps';
import { QuestionModal, type MarkedAnswer } from '../../maths/QuestionModal';
import { speak, stopSpeaking, useReadAloud } from '../../speech';
import { gated } from '../../lib/calls';
import { PhoneFullScreenButton } from '../../components/PhoneKit';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { AchievementPop } from '../../achievements/AchievementPop';
import { TinyTownError, type CartReply, type FinishReply, type LoadReply, type MapState, type TinyTownBackend } from './backend';
import { voiceLine } from './voiceLines';
import { artUrl } from './art';
import { CREDIT, howToPlay, mapOpenLine, PIP, VOICE_FOLDER } from './words';
import type { City } from './city/boot';
import './tinytown.css';

/** "6 × 7 = 42" from a question's parts and its answer. */
export function factText(parts: readonly string[], answer: number): string {
  if (!Number.isFinite(answer)) return '';
  return parts.some((p) => p.includes('?')) ? parts.map((p) => p.replace('?', String(answer))).join(' ') : `${parts.join(' ')} = ${answer}`;
}

type Sheet = null | 'howto' | 'welcome' | 'maps' | 'startover';

export function TinyTownGame({ backend, onServer = false }: { backend: TinyTownBackend; onServer?: boolean }) {
  const [loaded, setLoaded] = useState<LoadReply | null>(null);
  const [failed, setFailed] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [used, setUsed] = useState(0);
  /** Bricks the other maps use (the bricks are shared). */
  const [othersUsed, setOthersUsed] = useState(0);
  const [maps, setMaps] = useState<MapState[]>([]);
  const [switching, setSwitching] = useState(false);
  /** Goes up each time a town is loaded, so the city starts again. */
  const [cityKey, setCityKey] = useState(0);
  const [confirmText, setConfirmText] = useState('');
  const [cartsLeft, setCartsLeft] = useState<number | null>(null);
  const [cart, setCart] = useState<{ reply: CartReply; slot: number; right: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [say, setSay] = useState<{ text: string; tone?: 'good' | 'bad' } | null>(null);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [cityReady, setCityReady] = useState(false);
  const [cityFailed, setCityFailed] = useState(false);
  const [finished, setFinished] = useState<FinishReply | null>(null);
  const [nudge, setNudge] = useState(0);
  const hostRef = useRef<HTMLDivElement>(null);
  const cityRef = useRef<City | null>(null);
  const progressRef = useRef<Progress | null>(null);
  progressRef.current = progress;
  const othersRef = useRef(0);
  othersRef.current = othersUsed;
  const voice = useReadAloud({ defaultOn: true });
  const talk = useCallback((text: string, tone?: 'good' | 'bad') => {
    setSay({ text, tone });
    const line = voiceLine(text);
    if (voice.on && line) speak(line, VOICE_FOLDER);
  }, [voice.on]);
  useEffect(() => stopSpeaking, []);

  const took = useCallback((r: LoadReply) => {
    setLoaded(r);
    setProgress(r.progress);
    setUsed(r.used);
    setOthersUsed(r.othersUsed);
    setMaps(r.maps);
    setCartsLeft(r.cartsLeft);
    setCityReady(false);
    setCityKey((k) => k + 1);
  }, []);
  const load = useCallback(() => {
    setFailed(false);
    backend.load().then((r) => {
      took(r);
      if (!r.progress.guideDone && r.enabled) setSheet('welcome');
    }, () => setFailed(true));
  }, [backend, took]);
  useEffect(load, [load]);

  // Saving the town: the newest code waits while one save is out; a refusal (too many bricks) reloads the save.
  const pending = useRef<{ code: string; map: number } | null>(null);
  const sendSave = useCallback(async (): Promise<void> => {
    const waiting = pending.current;
    if (waiting === null) return;
    const { code, map } = waiting;
    const out = await gated('tinytown-save', async () => {
      pending.current = null;
      try {
        const r = await backend.save(code, map);
        setProgress(r.progress);
        setOthersUsed(r.othersUsed);
        setMaps((ms) => ms.map((m) => (m.id === map ? { ...m, used: r.used } : r.unlocked === m.id ? { ...m, open: true } : m)));
        if (r.unlocked) talk(mapOpenLine(r.unlocked), 'good');
        return r;
      } catch (e) {
        if (e instanceof TinyTownError && e.code === 'bricks') {
          talk(PIP.noBricks, 'bad');
          return { used: 0, progress: progressRef.current } as never;
        }
        if (pending.current === null) pending.current = waiting;
        throw e;
      }
    }, 3000);
    if (out && pending.current !== null) void sendSave();
    else if (!out && pending.current !== null) setTimeout(() => void sendSave(), 3500);
  }, [backend, talk]);

  // The town itself, once the save is in.
  const enabled = loaded?.enabled === true;
  useEffect(() => {
    if (!enabled || !loaded || !hostRef.current) return;
    let city: City | null = null;
    let gone = false;
    const host = hostRef.current;
    const guard = budgetGuard(() => (progressRef.current?.bricksEarned ?? 0) - othersRef.current);
    const map = loaded.map;
    import('./city/boot')
      .then(({ startCity }) => {
        if (gone) return;
        city = startCity({
          host,
          code: loaded.town,
          kind: mapInfo(map).kind,
          guard(next: World, now: World) {
            const verdict = guard(next, now);
            if (!verdict.ok) setNudge((n) => n + 1);
            return verdict;
          },
          onChange(code, world) {
            setUsed(bricksUsed(world));
            pending.current = { code, map };
            void sendSave();
          },
          onReady: () => setCityReady(true),
        });
        cityRef.current = city;
      })
      .catch(() => setCityFailed(true));
    return () => {
      gone = true;
      city?.dispose();
      cityRef.current = null;
    };
    // The town starts again only when a town is loaded (the first load, or another map).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, cityKey]);

  // The bricks count follows each change straight away (a quick count of the town in this browser, no server call).
  useEffect(() => {
    if (!cityReady) return;
    const count = () => cityRef.current && setUsed(bricksUsed(cityRef.current.world));
    const t = window.setTimeout(count, 300);
    const every = window.setInterval(count, 500);
    return () => { window.clearTimeout(t); window.clearInterval(every); };
  }, [cityReady, nudge]);

  // Building moves Pip on from an old tip to what to do next (a warning stays until closed).
  const lastUsed = useRef<number | null>(null);
  /** Pip's next line outlasts one change of the count (Start over empties the map and says so). */
  const keepSay = useRef(false);
  useEffect(() => {
    if (lastUsed.current !== null && lastUsed.current !== used && !keepSay.current) setSay((s) => (s && s.tone !== 'bad' && !finished ? null : s));
    if (lastUsed.current !== used) keepSay.current = false;
    lastUsed.current = used;
  }, [used, finished]);

  // Out of bricks: Pip says so (once per try, not on every refused tap).
  useEffect(() => {
    if (nudge > 0) talk(cartsLeft === 0 ? PIP.noCarts : PIP.noBricks, 'bad');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nudge]);

  // Little City's keys wait while a box is open over the town.
  const holding = cart !== null || sheet !== null;
  useEffect(() => {
    document.documentElement.dataset.lcHold = holding ? '1' : '';
    return () => {
      delete document.documentElement.dataset.lcHold;
    };
  }, [holding]);

  const getBricks = async () => {
    if (busy) return;
    setBusy(true);
    setFinished(null);
    try {
      const reply = await backend.cart();
      if (!reply.maths || reply.questions.length === 0) {
        const done = await backend.finish(reply.seed);
        afterCart(done);
      } else {
        setCart({ reply, slot: 0, right: 0 });
        talk(PIP.cart);
      }
    } catch (e) {
      if (e instanceof TinyTownError && e.code === 'turns') {
        setCartsLeft(0);
        talk(PIP.noCarts, 'bad');
      } else setSay({ text: e instanceof Error && e.message ? e.message : 'Couldn’t get a brick cart. Please try again.', tone: 'bad' });
    }
    setBusy(false);
  };

  /** Saves this map now, then loads map `id` and draws it. */
  const goToMap = async (id: number) => {
    if (switching || !loaded) return;
    setSheet(null);
    if (id === loaded.map) return;
    setSwitching(true);
    cityRef.current?.flush();
    for (let i = 0; i < 20 && pending.current !== null; i++) {
      await sendSave();
      if (pending.current !== null) await new Promise((r) => setTimeout(r, 500));
    }
    try {
      const r = await backend.load(id);
      took(r);
      setFinished(null);
      talk(r.town ? PIP.maps : PIP.newMap);
    } catch {
      setSay({ text: 'Couldn’t open that map. Please try again.', tone: 'bad' });
    }
    setSwitching(false);
  };

  const afterCart = (done: FinishReply) => {
    setProgress(done.progress);
    setCartsLeft(done.cartsLeft);
    setFinished(done);
    talk(done.perfect ? PIP.cartPerfect : done.right > 0 || !loaded?.maths ? PIP.cartGood : PIP.cartSome, 'good');
  };

  const nextQuestion = async (slot: number, right: number) => {
    if (!cart) return;
    if (slot + 1 < cart.reply.questions.length) {
      setCart({ ...cart, slot: slot + 1, right });
      return;
    }
    const seed = cart.reply.seed;
    setCart(null);
    try {
      afterCart(await backend.finish(seed));
    } catch (e) {
      setSay({ text: e instanceof Error && e.message ? e.message : 'Your bricks will be there next time.', tone: 'bad' });
      load();
    }
  };

  if (failed) {
    return (
      <Window>
        <div className="tt-card" role="alert">
          <p>Tiny Town couldn’t load.</p>
          <div className="tt-row"><button type="button" className="tt-btn tt-btn--go" onClick={load}>Try again</button><a className="tt-btn" href="#/">⌂ Hub</a></div>
        </div>
      </Window>
    );
  }
  if (!loaded || !progress) {
    return <Window><p className="tt-card tt-loading" role="status">Drawing your town…</p></Window>;
  }
  if (!loaded.enabled) {
    return (
      <Window>
        <div className="tt-card" role="status"><p>Tiny Town isn’t switched on for your class yet.</p><a className="tt-btn" href="#/">⌂ Hub</a></div>
      </Window>
    );
  }

  const left = Math.max(0, progress.bricksEarned - othersUsed - used);
  const step = nextStep(progress, used + othersUsed, cartsLeft);
  const here = mapInfo(loaded.map);
  const q = cart ? cart.reply.questions[cart.slot] : null;
  return (
    <Window>
      <div className="tt-town" ref={hostRef} />
      {!cityReady && !cityFailed && <p className="tt-card tt-loading" role="status">Drawing your town…</p>}
      {cityFailed && <div className="tt-card" role="alert"><p>This device couldn’t draw the town. Try another browser or device.</p><a className="tt-btn" href="#/">⌂ Hub</a></div>}
      <div className="tt-hud">
        <a className="tt-btn tt-btn--small" href="#/" onClick={() => cityRef.current?.flush()}><span aria-hidden="true">⌂</span> Hub</a>
        <span className={`tt-bricks${left <= 5 ? ' tt-bricks--low' : ''}`} aria-live="polite">
          <span aria-hidden="true">🧱</span> <b>{left}</b> {left === 1 ? 'brick' : 'bricks'}
        </span>
        <button type="button" className={`tt-btn tt-btn--go${left <= 5 && cartsLeft !== 0 ? ' tt-btn--pulse' : ''}`} disabled={busy || cartsLeft === 0} onClick={() => void getBricks()}>
          Get bricks{cartsLeft !== null ? ` (${cartsLeft} left)` : ''}
        </button>
        <button type="button" className={`tt-btn tt-btn--small${maps.some((m) => m.open && m.used === 0 && m.id > 1) ? ' tt-btn--new' : ''}`} disabled={switching} onClick={() => { cityRef.current?.flush(); setSheet('maps'); }} title={here.name}>
          <span aria-hidden="true">🗺️</span> Maps
        </button>
        <button type="button" className="tt-btn tt-btn--small" onClick={() => setSheet('howto')} aria-label="How to play">?</button>
        <button type="button" className="tt-btn tt-btn--small" aria-pressed={voice.on} onClick={() => voice.setOn(!voice.on)} title="Pip’s voice">{voice.on ? '🗣️' : '🔇'}</button>
        <PhoneFullScreenButton className="tt-btn tt-btn--small" />
      </div>
      {cityReady && (
        <div className="tt-turn" role="group" aria-label="Turn the island">
          <button type="button" className="tt-btn tt-turn__btn" onClick={() => cityRef.current?.turn(-1)} aria-label="Turn the island left" title="Turn left"><TurnArrow /></button>
          <button type="button" className="tt-btn tt-turn__btn" onClick={() => cityRef.current?.turn(1)} aria-label="Turn the island right" title="Turn right"><TurnArrow right /></button>
        </div>
      )}
      <div className={`tt-pip${say?.tone ? ` tt-pip--${say.tone}` : ''}`}>
        <PipFace />
        <p>{finished ? `+${finished.bricks} bricks! ${say?.text ?? ''}` : (say?.text ?? step)}</p>
        {say && <button type="button" className="tt-pip__x" aria-label="Close" onClick={() => { setSay(null); setFinished(null); }}>×</button>}
      </div>
      {cart && q && (
        <QuestionModal
          key={`${cart.reply.seed}:${cart.slot}`}
          question={{ id: q.slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels, maxLength: q.maxLength, input: q.input, figure: q.figure }}
          title={`Brick cart: question ${cart.slot + 1} of ${CART_QUESTIONS}`}
          note={`${cart.right} right so far. Each right answer gives bricks.`}
          spot="tinytown"
          onClose={() => void nextQuestion(cart.slot, cart.right)}
          closeLabel="Skip"
          onSubmit={async (value, ms): Promise<MarkedAnswer> => {
            try {
              const r = await backend.answer(cart.reply.seed, q.slot, value, ms);
              return { correct: r.correct, fact: factText(q.parts, r.answer), boxBefore: 0, boxAfter: 0, answer: r.answer, ...(r.correct ? { reward: '+ bricks!' } : {}) };
            } catch {
              return { correct: false, fact: '', boxBefore: 0, boxAfter: 0 };
            }
          }}
          onDone={(res) => void nextQuestion(cart.slot, cart.right + (res.correct ? 1 : 0))}
        />
      )}
      {sheet === 'welcome' && (
        <Sheet onClose={() => { setSheet(null); void backend.guideDone().then(setProgress, () => undefined); talk(PIP.start); }} label="Let’s build!">
          <PipFace big />
          <h2>{PIP.welcome}</h2>
          <p>{PIP.bricks}</p>
          <p>Tap <b>Get bricks</b> for a brick cart of {CART_QUESTIONS} questions. Right answers give you more bricks.</p>
          <p>{PIP.special}</p>
        </Sheet>
      )}
      {sheet === 'maps' && (
        <Sheet onClose={() => setSheet(null)} label={`Stay on ${here.name}`}>
          <h2>Your maps</h2>
          <p>{PIP.maps}</p>
          <ul className="tt-maps">
            {MAPS.map((m) => {
              const state = maps.find((x) => x.id === m.id);
              const open = state?.open === true;
              const before = maps.find((x) => x.id === m.id - 1);
              const toGo = !open && before?.open ? Math.min(before.used, m.goal) : 0;
              const pic = artUrl(`maps/${m.id}`);
              return (
                <li key={m.id} className={`tt-map${open ? '' : ' tt-map--locked'}${m.id === loaded.map ? ' tt-map--here' : ''}`}>
                  <span className={`tt-map__pic tt-map__pic--${m.id}`} style={pic ? { backgroundImage: `url(${pic})` } : undefined} aria-hidden="true">{open ? '' : '🔒'}</span>
                  <span className="tt-map__text">
                    <b>{m.name}</b>
                    <span>{open ? m.blurb : goalText(m.id)}</span>
                    {open && <span className="tt-map__count">{state?.used ? `${state.used} ${state.used === 1 ? 'piece' : 'pieces'}` : 'Not built yet'}</span>}
                    {!open && before?.open && (
                      <span className="tt-map__bar" role="progressbar" aria-valuemin={0} aria-valuemax={m.goal} aria-valuenow={toGo} aria-label={`${toGo} of ${m.goal} pieces`}>
                        <span style={{ width: `${(100 * toGo) / m.goal}%` }} /><em>{toGo} / {m.goal}</em>
                      </span>
                    )}
                  </span>
                  {open && (m.id === loaded.map
                    ? (
                      <span className="tt-map__side">
                        <span className="tt-map__here">You’re here</span>
                        {used > 0 && <button type="button" className="tt-btn tt-btn--small tt-map__over" onClick={() => { setConfirmText(''); setSheet('startover'); }}>Start over</button>}
                      </span>
                    )
                    : <button type="button" className="tt-btn tt-btn--go tt-map__go" disabled={switching} onClick={() => void goToMap(m.id)}>Go</button>)}
                </li>
              );
            })}
          </ul>
        </Sheet>
      )}
      {sheet === 'startover' && (
        <div className="tt-sheet-back" role="dialog" aria-modal="true" aria-labelledby="tt-over-title">
          <form
            className="tt-sheet"
            onSubmit={(e) => {
              e.preventDefault();
              if (confirmText.trim().toLowerCase() !== 'yes') return;
              keepSay.current = true;
              cityRef.current?.startOver();
              setSheet(null);
              setFinished(null);
              talk(PIP.startedOver, 'good');
            }}
          >
            <h2 id="tt-over-title">Start {here.name} again?</h2>
            <p>Every piece on this map will go, and all {used} {used === 1 ? 'brick comes' : 'bricks come'} back to you. Your other maps stay just as they are. This can’t be undone.</p>
            <label className="tt-over__label"><span>Type <b>yes</b> to start over</span>
              <input className="tt-over__input" autoFocus autoComplete="off" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} />
            </label>
            <button type="submit" className="tt-btn tt-btn--danger" disabled={confirmText.trim().toLowerCase() !== 'yes'}>Start over</button>
            <button type="button" className="tt-btn" onClick={() => setSheet(null)}>Keep my town</button>
          </form>
        </div>
      )}
      {switching && <p className="tt-card tt-loading" role="status">Sailing to your next island…</p>}
      {sheet === 'howto' && (
        <Sheet onClose={() => setSheet(null)} label="Back to my town">
          <h2>How to play</h2>
          {howToPlay().map((h) => (
            <p key={h.title}><b>{h.title}.</b> {h.text} <button type="button" className="tt-say" aria-label={`Read “${h.title}” aloud`} onClick={() => talk(h.text)}>🔊</button></p>
          ))}
          <p className="tt-credit">{CREDIT}</p>
        </Sheet>
      )}
      <TrophyWonLine games={['tinytown']} watch={finished ?? progress.maps} off={!onServer} />
      <AchievementPop games={['tinytown']} watch={finished ?? `${progress.piecesBest}:${progress.maps}`} off={!onServer} />
    </Window>
  );
}

function Sheet({ children, onClose, label }: { children: ReactNode; onClose: () => void; label: string }) {
  return (
    <div className="tt-sheet-back" role="dialog" aria-modal="true">
      <div className="tt-sheet">
        {children}
        <button type="button" className="tt-btn tt-btn--go" autoFocus onClick={onClose}>{label}</button>
      </div>
    </div>
  );
}

/** A round arrow for the turn buttons: anticlockwise (left), or clockwise (right). */
function TurnArrow({ right = false }: { right?: boolean }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={right ? { transform: 'scaleX(-1)' } : undefined}>
      <path d="M4 4v6h6" />
      <path d="M4.6 10a8 8 0 1 1-.4 4.6" />
    </svg>
  );
}

/** Pip: a pūkeko builder (deep blue, red beak, yellow hard hat), drawn until the painting arrives. */
export function PipFace({ big = false }: { big?: boolean }) {
  const s = big ? 96 : 52;
  const painted = artUrl('guide/pip');
  if (painted) return <img className="tt-pipface" src={painted} width={s} height={s} alt="" />;
  return (
    <svg className="tt-pipface" width={s} height={s} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="38" r="22" fill="#24357a" />
      <circle cx="32" cy="40" r="16" fill="#2e4aa0" />
      <path d="M28 30 L36 30 L34 48 L30 48 Z" fill="#d8281e" />
      <circle cx="32" cy="27" r="5" fill="#d8281e" />
      <circle cx="24" cy="34" r="4.5" fill="#fff" /><circle cx="40" cy="34" r="4.5" fill="#fff" />
      <circle cx="25" cy="34" r="2.2" fill="#111" /><circle cx="39" cy="34" r="2.2" fill="#111" />
      <path d="M10 22 Q32 0 54 22 Z" fill="#ffcc1f" stroke="#a37a00" strokeWidth="2" />
      <rect x="8" y="20" width="48" height="5" rx="2.5" fill="#ffcc1f" stroke="#a37a00" strokeWidth="2" />
    </svg>
  );
}

/** Tiny Town covers the whole window, over the hub's bar (docs/game-guide/3-files-and-clashes.md "Full window"). */
function Window({ children }: { children: ReactNode }) {
  return <div className="tt-window">{children}</div>;
}
