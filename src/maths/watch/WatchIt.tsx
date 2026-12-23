/**
 * "Watch it with Pip" in Help me: the button, and the lesson it opens over the question. The lessons are in
 * shared/maths/watch/lessons.ts; this plays them: Bella's recorded lines, the moving dots, the captions, and the pupil's own
 * last step. It never answers the question itself: at the end the pupil goes back and types the answer.
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { BOARD, HELLO, type Beat, type Lesson, type Pose, type Scene, type Shape, type Token } from '../../../shared/maths/watch/lessons';
import { voiceSlug } from '../../speech';
import wave from '../../games/isles/art/pip-wave.webp';
import point from '../../games/isles/art/pip-point.webp';
import think from '../../games/isles/art/pip-think.webp';
import cheer from '../../games/isles/art/pip-cheer.webp';
import './watch.css';

const PIP: Record<Pose, string> = { wave, point, think, cheer };
const FOLDER = 'voice/watch-it/';
const SLOW = 0.78;
const TICK = 100;
/** A clip that hasn't started by then (slow wifi) is not waited for: the lesson goes on with the words on the screen. */
const NO_SOUND = 5000;
/** Pip says hello once per visit, not before every lesson. */
let met = false;

/** How long the dots of a beat take to finish moving, so the next beat never starts over them. */
const appearGap = (n: number) => Math.min(90, 1400 / Math.max(1, n));
const moveGap = (n: number) => Math.min(260, 3200 / Math.max(1, n));

function compare(before: Scene | undefined, now: Scene) {
  const old = new Map(before?.dots.map((d) => [d.id, d]));
  const added = now.dots.filter((d) => !old.has(d.id)).map((d) => d.id);
  const moved = now.dots.filter((d) => {
    const o = old.get(d.id);
    return o && (o.x !== d.x || o.y !== d.y);
  }).map((d) => d.id);
  return { added, moved, ms: added.length * appearGap(added.length) + (moved.length ? moved.length * moveGap(moved.length) + 700 : 0) };
}

/** Bars, lines and jumps: each keeps its place in the list by its id, so it slides, grows and changes colour. */
function Drawn({ shape: s, wait }: { shape: Shape; wait: number }) {
  const look = { className: 'watch__shape', 'data-tone': s.tone };
  const later = { '--wait': `${wait}ms` } as CSSProperties;
  if (s.k === 'rect') return <rect {...look} style={{ ...later, x: `${s.x}px`, y: `${s.y}px`, width: `${s.w}px`, height: `${s.h}px` }} x={s.x} y={s.y} width={s.w} height={s.h} rx={s.round ?? 4} />;
  if (s.k === 'circle') return <circle {...look} style={later} cx={s.x} cy={s.y} r={s.r} />;
  return <path {...look} data-line={!s.fill || undefined} style={later} d={s.d} pathLength={1} strokeWidth={s.thick ?? (s.fill ? 1.5 : 4)} />;
}

function Picture({ beat, before, slow }: { beat: Beat; before?: Beat; slow: boolean }) {
  const { scene, after = 0 } = beat;
  const change = useMemo(() => compare(before?.scene, scene), [before, scene]);
  const pace = slow ? 1 / SLOW : 1;
  return (
    <svg className="watch__board" viewBox={`0 0 ${BOARD.w} ${BOARD.h}`} aria-hidden="true" focusable="false">
      {scene.boxes.map((b, i) => (
        <rect key={i} className={`watch__box watch__box--${b.kind}`} x={b.x} y={b.y} width={b.w} height={b.h} rx={b.kind === 'ring' ? 16 : 2} />
      ))}
      {scene.shapes?.map((s) => <Drawn key={s.id} shape={s} wait={Math.round(after * pace)} />)}
      {scene.dots.map((d) => {
        const wait = change.added.includes(d.id) ? after + change.added.indexOf(d.id) * appearGap(change.added.length) : change.moved.includes(d.id) ? after + change.moved.indexOf(d.id) * moveGap(change.moved.length) : after;
        return (
          <g key={d.id} className="watch__dot" data-c={d.c} style={{ transform: `translate(${d.x}px, ${d.y}px)`, '--wait': `${Math.round(wait * pace)}ms` } as CSSProperties}>
            <circle r={d.r} />
            <ellipse cx={-d.r * 0.3} cy={-d.r * 0.42} rx={d.r * 0.34} ry={d.r * 0.2} transform={`rotate(-28 ${-d.r * 0.3} ${-d.r * 0.42})`} />
          </g>
        );
      })}
      {scene.labels.map((l) => (
        <text
          key={l.slide ?? `${l.x},${l.y},${l.text}`}
          className={`watch__label watch__label--${l.on ?? 'board'}`}
          data-slide={l.slide ? true : undefined}
          style={{ ...(l.size ? { fontSize: l.size } : {}), ...(l.slide ? ({ transform: `translate(${l.x}px, ${l.y}px)`, '--wait': `${Math.round(after * pace)}ms` } as CSSProperties) : {}) }}
          {...(l.slide ? {} : { x: l.x, y: l.y })}
          data-tone={l.tone}
          data-small={(l.on === 'dot' && scene.dots.some((d) => d.r < 20)) || undefined}
        >
          {l.text}
        </text>
      ))}
    </svg>
  );
}

const textOf = (t: Token) => (typeof t === 'string' ? t : t[1]);
/** Longer questions are set smaller, so the picture keeps its room. */
const long = (n: number) => (n > 44 ? 'most' : n > 26 ? 'more' : n > 15 ? 'some' : undefined);
const SumLine = ({ sum, prompt }: { sum: Token[]; prompt?: string }) => (
  <p className="watch__sum" data-long={long(sum.map(textOf).join(' ').length)}>
    {prompt && <span className="watch__prompt">{prompt}</span>}
    {sum.map((t, i) => (typeof t === 'string' ? <span key={i}>{t}</span> : <span key={`${i}-${t[1]}`} data-c={t[0]}>{t[1]}</span>))}
  </p>
);

type Part = 'lesson' | 'nearly' | 'right';

function Player({ lesson: given, onClose }: { lesson: Lesson; onClose: () => void }) {
  // The lesson as it was when it opened. A game may hand the question over as a new object every time it draws (James,
  // 24 Dec 2026: "the voice is repeating the same word over and over and it's stuck"): that must not start the lesson again.
  const [lesson] = useState(given);
  const lessonBeats = useMemo<Beat[]>(() => (met ? lesson.beats : [{ ...lesson.beats[0], say: HELLO }, ...lesson.beats]), [lesson]);
  const [at, setAt] = useState<{ part: Part; i: number; n: number }>({ part: 'lesson', i: 0, n: 0 });
  const [paused, setPaused] = useState(false);
  const [slow, setSlow] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const [wrong, setWrong] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const [talking, setTalking] = useState(true);
  const beats = at.part === 'lesson' ? lessonBeats : lesson[at.part];
  const beat = beats[at.i];
  const before = at.i > 0 ? beats[at.i - 1] : at.part === 'lesson' ? undefined : lessonBeats[lessonBeats.length - 1];
  const last = at.i === beats.length - 1;
  const asking = last && at.part !== 'right';
  const audio = useRef<HTMLAudioElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const now = useRef({ paused, slow });
  now.current = { paused, slow };
  const go = (part: Part, i: number) => {
    setPaused(false);
    setFinished(false);
    setAt((a) => ({ part, i, n: a.n + 1 }));
  };

  // A real modal dialog: it sits over a game that fills the screen, keeps the focus, and closes on Escape.
  useEffect(() => {
    met = true;
    const d = dialog.current;
    if (d && !d.open) {
      if (d.showModal) d.showModal();
      else d.setAttribute('open', '');
    }
    const sound = audio.current;
    return () => sound?.pause();
  }, []);

  // The pressed button may be gone (an answer, Watch again): keep the keys in the lesson, not in the game under it.
  useEffect(() => {
    const d = dialog.current;
    if (d && !d.contains(document.activeElement)) d.focus();
  }, [at]);

  // One line: play it, wait for the voice and the dots, then the next. One audio element for the whole lesson, because an
  // iPad only lets sound carry on by itself from an element that a tap started.
  useEffect(() => {
    const sound = audio.current;
    let heard = false;
    let silent = !sound;
    let passed = 0;
    setTalking(true);
    const end = () => {
      heard = true;
      setTalking(false);
    };
    // No sound (blocked, or the clip didn't load): the caption stays up long enough to read.
    const fail = () => (silent = true);
    if (sound) {
      sound.addEventListener('ended', end);
      sound.addEventListener('error', fail);
      sound.src = `${FOLDER}${voiceSlug(beat.say)}.mp3`;
      sound.defaultPlaybackRate = sound.playbackRate = now.current.slow ? SLOW : 1;
      sound.play()?.catch((e: { name?: string }) => {
        if (e?.name !== 'AbortError') fail();
      });
    }
    const moving = (beat.after ?? 0) + compare(before?.scene, beat.scene).ms + 250;
    const reading = beat.count ? 700 : 700 + beat.say.length * 65;
    const timer = window.setInterval(() => {
      if (now.current.paused) return;
      passed += TICK * (now.current.slow ? SLOW : 1);
      if (passed >= NO_SOUND && !heard && !sound?.currentTime) silent = true;
      if (!(heard || (silent && passed >= reading)) || passed < moving) return;
      window.clearInterval(timer);
      setTalking(false);
      if (!last) setAt((a) => ({ ...a, i: a.i + 1, n: a.n + 1 }));
      else setFinished(true);
    }, TICK);
    return () => {
      window.clearInterval(timer);
      sound?.removeEventListener('ended', end);
      sound?.removeEventListener('error', fail);
      sound?.pause();
    };
    // `at` holds everything that picks the beat; the settings are read as it plays.
  }, [at, lesson]);

  const pause = () => {
    const sound = audio.current;
    if (paused) void sound?.play()?.catch(() => undefined);
    else sound?.pause();
    setPaused(!paused);
  };
  const changeSlow = () => {
    if (audio.current) audio.current.playbackRate = slow ? 1 : SLOW;
    setSlow(!slow);
  };
  // Back and Next pass over the counted numbers.
  const stops = beats.map((b, i) => (b.count ? -1 : i)).filter((i) => i >= 0);
  const back = [...stops].reverse().find((i) => i < at.i);
  const next = stops.find((i) => i > at.i);
  const caption = [...beats.slice(0, at.i + 1)].reverse().find((b) => !b.count)?.say ?? beat.say;
  const choose = (n: string) => {
    if (n === lesson.answer) {
      go('right', 0);
      return;
    }
    setWrong((w) => [...w, n]);
    go('nearly', 0);
  };
  const longest = Math.max(...lesson.choices.map((c) => c.length));
  const done = at.part === 'right' && finished;
  // Keys stay in the lesson: never through to the question's own number keys or the game under it.
  const keys = (e: KeyboardEvent) => e.stopPropagation();

  return (
    <dialog
      ref={dialog}
      className="watch"
      aria-label="Watch it with Pip"
      tabIndex={-1}
      data-paused={paused || undefined}
      data-slow={slow || undefined}
      onKeyDown={keys}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="watch__top">
        <SumLine sum={beat.sum} prompt={lesson.prompt} />
        <button type="button" className="watch__close" onClick={onClose} aria-label="Close and go back to the question">
          ✕
        </button>
      </div>
      <div className="watch__card">
        <Picture beat={beat} before={before} slow={slow} />
      </div>
      <div className="watch__teach">
        <img className="watch__pip" src={PIP[beat.pose]} alt="" data-talk={(talking && !paused) || undefined} data-cheer={beat.pose === 'cheer' || undefined} />
        <p className="watch__say" aria-live="polite">
          {caption}
        </p>
      </div>
      {asking && (
        <div className="watch__choices" data-two={lesson.choices.length < 4 || undefined} data-long={longest > 14 ? 'most' : longest > 5 ? 'some' : undefined} role="group" aria-label="Choose an answer">
          {lesson.choices.map((n) => (
            <button key={n} type="button" disabled={wrong.includes(n)} onClick={() => choose(n)}>
              {n}
            </button>
          ))}
        </div>
      )}
      {at.part === 'right' ? (
        <div className="watch__ends">
          <button type="button" className="watch__main" onClick={onClose}>
            Now answer it yourself
          </button>
          {done && (
            <button type="button" onClick={() => { setWrong([]); go('lesson', 0); }}>
              Watch again
            </button>
          )}
        </div>
      ) : (
        <div className="watch__controls">
          <button type="button" disabled={back === undefined} onClick={() => back !== undefined && go(at.part, back)}>Back</button>
          <button type="button" disabled={asking && finished} onClick={pause}>{paused ? 'Play' : 'Pause'}</button>
          <button type="button" disabled={next === undefined} onClick={() => next !== undefined && go(at.part, next)}>Next</button>
          <button type="button" aria-pressed={slow} onClick={changeSlow}>Slower</button>
          <button type="button" aria-pressed={quiet} onClick={() => setQuiet(!quiet)}>{quiet ? 'Sound on' : 'Sound off'}</button>
        </div>
      )}
      <audio ref={audio} muted={quiet} preload="auto" />
    </dialog>
  );
}

/** The gold button at the top of open Help me, and the lesson it opens. `onOpen` tells the teacher's records. */
export function WatchIt({ lesson, onOpen, onShowing }: { lesson: Lesson; onOpen: () => void; onShowing: (open: boolean) => void }) {
  const [open, setOpen] = useState(false);
  const show = (value: boolean) => {
    setOpen(value);
    onShowing(value);
  };
  // The box may close, or move to another question, with the lesson still open.
  const tell = useRef(onShowing);
  tell.current = onShowing;
  useEffect(() => () => tell.current(false), []);
  return (
    <>
      <button
        type="button"
        className="watch-btn"
        onClick={() => {
          onOpen();
          show(true);
        }}
      >
        <img src={PIP.wave} alt="" />
        Watch it with Pip
      </button>
      {open && (
        // In a box of its own, so Help me's sizes for the things in it don't squeeze the lesson.
        <div className="watch-holder">
          <Player lesson={lesson} onClose={() => show(false)} />
        </div>
      )}
    </>
  );
}
