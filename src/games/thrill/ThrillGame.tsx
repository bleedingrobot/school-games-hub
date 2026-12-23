/**
 * Thrill Park (docs/THRILL-PLAN.md): the pupil's theme park, run by OpenCoaster in a frame (public/thrill/, built from
 * vendor/opencoaster) filling the window under the hub's slim bar. The bar has the way back to the hub, Park grant (maths
 * questions in the shared question box that add park money) and Kiri the guide. The park is sent to the server every few
 * minutes, on Save my park and on leaving. The frame and this page talk through `window.__thrillHost` (here) and the frame's
 * `__oc` (vendor/opencoaster/hub.patch, src/hub.ts there); both are on the school site, so nothing leaves it.
 */
import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { GRANT_QUESTIONS } from '../../../shared/thrill/config';
import { NEXT_STEPS, nextStep, type Progress } from '../../../shared/thrill/progress';
import { QuestionModal, type MarkedAnswer } from '../../maths/QuestionModal';
import { MusicButton } from '../GameMusic';
import { speak, stopSpeaking, useReadAloud } from '../../speech';
import { gated, pollEvery } from '../../lib/calls';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { TurnPhoneCard } from '../../components/PhoneKit';
import { AchievementPop } from '../../achievements/AchievementPop';
import { ThrillError, type FinishReply, type GrantReply, type LoadReply, type ThrillBackend } from './backend';
import { voiceLine } from './voiceLines';
import { artUrl } from './art';
import { CREDIT, dollars, howToPlay, KIRI, VOICE_FOLDER } from './words';
import './thrill.css';

/** How often an open park saves itself. */
const SAVE_EVERY_MS = 3 * 60_000;

/** "6 × 7 = 42" from a question's parts and its answer. */
export function factText(parts: readonly string[], answer: number): string {
  if (!Number.isFinite(answer)) return '';
  return parts.some((p) => p.includes('?')) ? parts.map((p) => p.replace('?', String(answer))).join(' ') : `${parts.join(' ')} = ${answer}`;
}

interface Park {
  scenarioId: string;
  scenarioName: string;
}

/** What the game in the frame offers (vendor/opencoaster/hub.patch: `window.__oc`). */
interface Oc {
  save(): Promise<Uint8Array>;
  load(bytes: Uint8Array, park: Park): Promise<void>;
  park(): Park | null;
  addCash(cents: number): void;
  stats(): { cash: number; loan: number; rides: number } | null;
  hold(on: boolean): void;
  toTitle(): void;
}

async function zip(bytes: Uint8Array): Promise<string> {
  const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new CompressionStream('gzip'));
  const out = new Uint8Array(await new Response(stream).arrayBuffer());
  let text = '';
  for (let i = 0; i < out.length; i += 0x8000) text += String.fromCharCode(...out.subarray(i, i + 0x8000));
  return btoa(text);
}

async function unzip(text: string): Promise<Uint8Array> {
  const raw = atob(text);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

type Sheet = null | 'howto' | 'welcome';

export function ThrillGame({ backend, onServer = false, gameUrl }: { backend: ThrillBackend; onServer?: boolean; gameUrl?: string }) {
  const [loaded, setLoaded] = useState<LoadReply | null>(null);
  const [failed, setFailed] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [grantsLeft, setGrantsLeft] = useState<number | null>(null);
  const [grant, setGrant] = useState<{ reply: GrantReply; slot: number; right: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [say, setSay] = useState<{ text: string; tone?: 'good' | 'bad' } | null>(null);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [finished, setFinished] = useState<FinishReply | null>(null);
  const [open, setOpen] = useState<Park | null>(null);
  const [rides, setRides] = useState<number | null>(null);
  const [saving, setSaving] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle');
  const [hostReady, setHostReady] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);
  /** The pupil's saved park (as the server keeps it) and which scenario it is. */
  const savedRef = useRef<{ park: string; scenario: string; name: string } | null>(null);
  const openRef = useRef<Park | null>(null);
  openRef.current = open;
  const progressRef = useRef<Progress | null>(null);
  progressRef.current = progress;
  /** Park money from a grant the pupil left open last time, added once a park is open. */
  const owedRef = useRef(0);
  const voice = useReadAloud({ defaultOn: true });
  const talk = useCallback((text: string, tone?: 'good' | 'bad') => {
    setSay({ text, tone });
    const line = voiceLine(text);
    if (voice.on && line) speak(line, VOICE_FOLDER);
  }, [voice.on]);
  useEffect(() => stopSpeaking, []);

  const oc = (): Oc | null => {
    try {
      return ((frameRef.current?.contentWindow as unknown as { __oc?: Oc } | null)?.__oc) ?? null;
    } catch {
      return null;
    }
  };

  const load = useCallback(() => {
    setFailed(false);
    backend.load().then((r) => {
      setLoaded(r);
      setProgress(r.progress);
      setGrantsLeft(r.grantsLeft);
      owedRef.current += r.owed;
      savedRef.current = r.park && r.scenario ? { park: r.park, scenario: r.scenario, name: r.name ?? 'My park' } : null;
      if (!r.progress.guideDone && r.enabled) setSheet('welcome');
    }, () => setFailed(true));
  }, [backend]);
  useEffect(load, [load]);

  /** Sends the open park to the server (one save at a time; a save already out answers null). */
  const saveNow = useCallback(async (): Promise<boolean> => {
    const game = oc();
    const park = openRef.current ?? game?.park() ?? null;
    if (!game || !park) return false;
    const out = await gated('thrill-save', async () => {
      setSaving('saving');
      try {
        const text = await zip(await game.save());
        const r = await backend.save(text, park.scenarioId, park.scenarioName);
        savedRef.current = { park: text, scenario: park.scenarioId, name: park.scenarioName };
        setProgress(r.progress);
        setRides(r.rides);
        setSaving('saved');
        if (r.won) talk(KIRI.won, 'good');
        return true;
      } catch (e) {
        setSaving('failed');
        throw e;
      }
    }, 5000);
    return out === true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backend, talk]);

  // What the game in the frame may ask of this page. Set before the frame loads, so its title screen sees it.
  useEffect(() => {
    const host = {
      hasPark: () => savedRef.current !== null,
      wins: () => progressRef.current?.wins ?? [],
      continuePark: () => {
        const saved = savedRef.current;
        const game = oc();
        if (!saved || !game) return;
        void unzip(saved.park)
          .then((bytes) => game.load(bytes, { scenarioId: saved.scenario, scenarioName: saved.name }))
          .catch(() => setSay({ text: 'Your park couldn’t be opened. Please try again.', tone: 'bad' }));
      },
      saveNow: async () => {
        if (!(await saveNow())) throw new Error('Your park couldn’t be saved. Please try again.');
      },
      changed: (kind: 'started' | 'loaded' | 'title', park: Park | null) => {
        setOpen(park);
        openRef.current = park;
        if (kind === 'title') {
          setRides(null);
          return;
        }
        const game = oc();
        if (game && owedRef.current > 0) {
          game.addCash(owedRef.current);
          owedRef.current = 0;
        }
        setRides(game?.stats()?.rides ?? 0);
        // A new park takes the place of the saved one straight away.
        if (kind === 'started') window.setTimeout(() => void saveNow(), 4000);
      },
    };
    (window as unknown as { __thrillHost?: typeof host }).__thrillHost = host;
    setHostReady(true);
    return () => {
      delete (window as unknown as { __thrillHost?: unknown }).__thrillHost;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saveNow]);

  // An open park saves itself every few minutes, and when the page hides (another app, the iPad sleeping, leaving).
  useEffect(() => {
    if (!open) return;
    const stop = pollEvery(SAVE_EVERY_MS, () => saveNow(), { now: false });
    const hide = () => {
      if (document.visibilityState === 'hidden') void saveNow();
    };
    document.addEventListener('visibilitychange', hide);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', hide);
    };
  }, [open, saveNow]);

  // The ride count for Kiri's next-step line follows the park.
  useEffect(() => {
    if (!open) return;
    return pollEvery(5000, () => {
      const r = oc()?.stats()?.rides;
      if (typeof r === 'number') setRides(r);
    }, { now: false });
  }, [open]);

  // The park holds still while a question or a sheet is open.
  const holding = grant !== null || sheet !== null;
  useEffect(() => {
    oc()?.hold(holding);
    if (holding) frameRef.current?.blur();
  }, [holding]);

  const leave = async (event: MouseEvent<HTMLAnchorElement>) => {
    if (!openRef.current) return;
    event.preventDefault();
    setSay({ text: 'Saving your park…' });
    await saveNow().catch(() => false);
    window.location.hash = '#/';
  };

  const getGrant = async () => {
    if (busy) return;
    if (!openRef.current) {
      talk(KIRI.openPark, 'bad');
      return;
    }
    setBusy(true);
    setFinished(null);
    try {
      const reply = await backend.grant();
      if (!reply.maths || reply.questions.length === 0) afterGrant(await backend.finish(reply.seed));
      else {
        setGrant({ reply, slot: 0, right: 0 });
        talk(KIRI.grant);
      }
    } catch (e) {
      if (e instanceof ThrillError && e.code === 'turns') {
        setGrantsLeft(0);
        talk(KIRI.noGrants, 'bad');
      } else setSay({ text: e instanceof Error && e.message ? e.message : 'Couldn’t get a park grant. Please try again.', tone: 'bad' });
    }
    setBusy(false);
  };

  const afterGrant = (done: FinishReply) => {
    setProgress(done.progress);
    setGrantsLeft(done.grantsLeft);
    setFinished(done);
    const game = oc();
    if (game && openRef.current) game.addCash(done.cash);
    else owedRef.current += done.cash;
    talk(done.perfect ? KIRI.grantPerfect : done.right > 0 || !loaded?.maths ? KIRI.grantGood : KIRI.grantSome, 'good');
    window.setTimeout(() => void saveNow(), 1500);
  };

  const nextQuestion = async (slot: number, right: number) => {
    if (!grant) return;
    if (slot + 1 < grant.reply.questions.length) {
      setGrant({ ...grant, slot: slot + 1, right });
      return;
    }
    const seed = grant.reply.seed;
    setGrant(null);
    try {
      afterGrant(await backend.finish(seed));
    } catch (e) {
      setSay({ text: e instanceof Error && e.message ? e.message : 'Your park grant will be there next time.', tone: 'bad' });
    }
  };

  if (failed) {
    return (
      <Window>
        <div className="th-card" role="alert">
          <p>Thrill Park couldn’t load.</p>
          <div className="th-row"><button type="button" className="th-btn th-btn--go" onClick={load}>Try again</button><a className="th-btn" href="#/">⌂ Hub</a></div>
        </div>
      </Window>
    );
  }
  if (!loaded || !progress) {
    return <Window><p className="th-card th-loading" role="status">Opening the gates…</p></Window>;
  }
  if (!loaded.enabled) {
    return (
      <Window>
        <div className="th-card" role="status"><p>Thrill Park isn’t switched on for your class yet.</p><a className="th-btn" href="#/">⌂ Hub</a></div>
      </Window>
    );
  }

  const step = nextStep(progress, open ? rides : null, grantsLeft);
  const q = grant ? grant.reply.questions[grant.slot] : null;
  const src = gameUrl ?? `${import.meta.env.BASE_URL}thrill/index.html?hub=1`;
  return (
    <Window>
      <div className="th-bar">
        <a className="th-btn th-btn--small" href="#/" onClick={(e) => void leave(e)}><span aria-hidden="true">⌂</span> Hub</a>
        <button type="button" className={`th-btn th-btn--go${open && grantsLeft !== 0 && rides !== null && rides > 0 && progress.grants === 0 ? ' th-btn--pulse' : ''}`} disabled={busy || grantsLeft === 0} onClick={() => void getGrant()}>
          <span aria-hidden="true">💰</span> Park grant{grantsLeft !== null ? ` (${grantsLeft} left)` : ''}
        </button>
        <div className={`th-kiri${say?.tone ? ` th-kiri--${say.tone}` : ''}`} aria-live="polite">
          <KiriFace />
          <p>{finished ? `+${dollars(finished.cash)}! ${say?.text ?? ''}` : (say?.text ?? step)}</p>
          {say && <button type="button" className="th-kiri__x" aria-label="Close" onClick={() => { setSay(null); setFinished(null); }}>×</button>}
        </div>
        {open && <span className={`th-saved th-saved--${saving}`} title="Your park saves by itself every few minutes">{saving === 'saving' ? 'Saving…' : saving === 'failed' ? 'Not saved yet' : saving === 'saved' ? 'Saved' : ''}</span>}
        <button type="button" className="th-btn th-btn--small" onClick={() => setSheet('howto')} aria-label="How to play">?</button>
        <button type="button" className="th-btn th-btn--small" aria-pressed={voice.on} onClick={() => voice.setOn(!voice.on)} title="Kiri’s voice">{voice.on ? '🗣️' : '🔇'}</button>
        <MusicButton className="th-btn th-btn--small" />
      </div>
      {hostReady && <iframe ref={frameRef} className="th-frame" src={src} title="Thrill Park" allow="fullscreen" />}
      {hostReady && <TurnPhoneCard want="landscape" game="thrill" />}
      {grant && q && (
        <QuestionModal
          key={`${grant.reply.seed}:${grant.slot}`}
          question={{ id: q.slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels, maxLength: q.maxLength, input: q.input, figure: q.figure }}
          title={`Park grant: question ${grant.slot + 1} of ${GRANT_QUESTIONS}`}
          note={`${grant.right} right so far. Each right answer gives park money.`}
          spot="thrill"
          onClose={() => void nextQuestion(grant.slot, grant.right)}
          closeLabel="Skip"
          onSubmit={async (value, ms): Promise<MarkedAnswer> => {
            try {
              const r = await backend.answer(grant.reply.seed, q.slot, value, ms);
              return { correct: r.correct, fact: factText(q.parts, r.answer), boxBefore: 0, boxAfter: 0, answer: r.answer, ...(r.correct ? { reward: '+ park money!' } : {}) };
            } catch {
              return { correct: false, fact: '', boxBefore: 0, boxAfter: 0 };
            }
          }}
          onDone={(res) => void nextQuestion(grant.slot, grant.right + (res.correct ? 1 : 0))}
        />
      )}
      {sheet === 'welcome' && (
        <Sheet onClose={() => { setSheet(null); void backend.guideDone().then(setProgress, () => undefined); talk(NEXT_STEPS.start); }} label="Let’s build!">
          <KiriFace big />
          <h2>{KIRI.welcome}</h2>
          <p>{KIRI.build}</p>
          <p>{KIRI.money}</p>
          <p>Tap <b>Park grant</b> for {GRANT_QUESTIONS} questions. Right answers give your park more money.</p>
        </Sheet>
      )}
      {sheet === 'howto' && (
        <Sheet onClose={() => setSheet(null)} label="Back to my park">
          <h2>How to play</h2>
          {howToPlay().map((h) => (
            <p key={h.title}><b>{h.title}.</b> {h.text} <button type="button" className="th-say" aria-label={`Read “${h.title}” aloud`} onClick={() => talk(h.text)}>🔊</button></p>
          ))}
          <p className="th-credit">{CREDIT}</p>
        </Sheet>
      )}
      <TrophyWonLine games={['thrill']} watch={`${progress.wins.length}`} off={!onServer} />
      <AchievementPop games={['thrill']} watch={finished ?? `${progress.ridesBest}:${progress.guestsBest}:${progress.wins.length}`} off={!onServer} />
    </Window>
  );
}

function Sheet({ children, onClose, label }: { children: ReactNode; onClose: () => void; label: string }) {
  return (
    <div className="th-sheet-back" role="dialog" aria-modal="true">
      <div className="th-sheet">
        {children}
        <button type="button" className="th-btn th-btn--go" autoFocus onClick={onClose}>{label}</button>
      </div>
    </div>
  );
}

/** Kiri: a kea park manager (olive green, orange under the wings, red cap), drawn until the painting arrives. */
export function KiriFace({ big = false }: { big?: boolean }) {
  const s = big ? 96 : 40;
  const painted = artUrl('guide/kiri');
  if (painted) return <img className="th-kiriface" src={painted} width={s} height={s} alt="" />;
  return (
    <svg className="th-kiriface" width={s} height={s} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="38" r="22" fill="#5f7a2e" />
      <path d="M12 44 Q16 58 28 56 L20 40 Z" fill="#e0752b" />
      <path d="M52 44 Q48 58 36 56 L44 40 Z" fill="#e0752b" />
      <circle cx="32" cy="36" r="15" fill="#7b9a3c" />
      <path d="M28 38 Q32 52 38 44 Q36 38 32 37 Z" fill="#4a4036" />
      <circle cx="25" cy="33" r="4.5" fill="#fff" /><circle cx="39" cy="33" r="4.5" fill="#fff" />
      <circle cx="26" cy="33" r="2.2" fill="#111" /><circle cx="38" cy="33" r="2.2" fill="#111" />
      <path d="M12 22 Q32 2 52 22 Z" fill="#e8392b" stroke="#8a1c13" strokeWidth="2" />
      <rect x="30" y="18" width="30" height="5" rx="2.5" fill="#e8392b" stroke="#8a1c13" strokeWidth="2" />
    </svg>
  );
}

/** Thrill Park covers the whole window, over the hub's bar (docs/game-guide/3-files-and-clashes.md "Full window"). */
function Window({ children }: { children: ReactNode }) {
  return <div className="th-window">{children}</div>;
}
