/**
 * One match of Doodle Dash on the screen: the question break, the word, the page, Nib's guesses, tricks, and both drawings side
 * by side. Everything that counts is decided by the shared rules (shared/doodledash/duo.ts), on Cloudflare for a friend's match
 * and in this page against a rival or in the Marathon. Nib guesses here as you draw; the room checks before it counts.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { gotIt, guesses, look as lookAt } from '../../../shared/doodledash/brain';
import { MARATHON, PEN_COLOURS, RIVALS, TIME, TRICKS, pageOf, type Look, type Trick } from '../../../shared/doodledash/config';
import rulesOf, { type DashMove, type DashView } from '../../../shared/doodledash/duo';
import { inkLength, readInk } from '../../../shared/doodledash/ink';
import { SAMPLES } from '../../../shared/doodledash/samples';
import { WORDS } from '../../../shared/doodledash/words';
import type { DuoEnd, DuoRules, Seat } from '../../../shared/duo/types';
import type { DuoBackend } from '../../duo/backend';
import { DuoAgain, DuoCheers, DuoNotice, DuoWait } from '../../duo/DuoBits';
import { DuoQuestion } from '../../duo/DuoQuestion';
import { useBreakQuestions } from '../../duo/useBreakQuestions';
import { useDuoMatch } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak } from '../../speech';
import { Critter } from './Critter';
import { InkPicture } from './InkPicture';
import { Nib, type Face } from './Nib';
import { Pad } from './pad';
import { play, type DashSound } from './sound';
import { CALLS, TRICK_WORDS, TWIST_WORDS, VOICE_FOLDER, drawIt, itsA, soClose } from './words';

const rules = rulesOf as DuoRules;
const LOOK_EVERY_MS = 130;
const SEND_EVERY_MS = 400;

export type Solo = { rival: number; ease: number } | { marathon: true };

/** One word of the match, kept on this screen only until it is closed. */
export interface Shown {
  word: number;
  ink: [string, string];
  done: [number | null, number | null];
  thought: [number, number];
}

const secsOf = (ms: number) => (ms / 1000).toFixed(1);
const thinks = (word: number) => (word >= 0 ? `Nib thought it was ${WORDS[word].a}` : 'Nib had no idea');

export function DashMatch({ backend, friend, solo, look, tip, onWord, onSoloEnd, onCounted, onLeave, children }: {
  backend: DuoBackend;
  /** A friend's match number, or null. */
  friend: number | null;
  solo: Solo | null;
  look: Look;
  /** A first-time player gets a line about what to do. */
  tip: boolean;
  /** Nib guessed a word of mine. */
  onWord: (word: number, ms: number) => void;
  onSoloEnd: (end: DuoEnd, words: number) => void;
  onCounted: () => void;
  onLeave: () => void;
  /** What a match on my own gave, shown at the end. */
  children?: (end: DuoEnd, gallery: React.ReactNode, again: () => void) => React.ReactNode;
}) {
  const [v, setView] = useState<DashView | null>(null);
  const [thought, setThought] = useState<{ words: string; face: Face }>({ words: '', face: 'idle' });
  const [claimed, setClaimed] = useState('');
  const [ghost, setGhost] = useState(false);
  const [inked, setInked] = useState(false);
  const [album, setAlbum] = useState<Shown[]>([]);
  const { soundOn } = useSound();
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;
  const canvas = useRef<HTMLCanvasElement>(null);
  const pad = useRef<Pad | null>(null);
  const viewRef = useRef<DashView | null>(null);

  const onView = useCallback((raw: unknown) => {
    viewRef.current = raw as DashView;
    setView(raw as DashView);
  }, []);
  const marathon = !!solo && 'marathon' in solo;
  const rival = solo && 'rival' in solo ? solo.rival : null;
  const soloMatch = solo ? { rival: rival === null ? 'Marathon' : RIVALS[rival].name, me: 'You', setup: solo } : null;
  const duo = useDuoMatch({ backend, rules, match: friend, solo: friend === null ? soloMatch : null, onView, onCounted });
  const duoRef = useRef(duo);
  duoRef.current = duo;
  const info = duo.info;
  const phase = info?.phase;
  const me: Seat = info?.seat ?? 0;
  const them: Seat = me ? 0 : 1;
  const meRef = useRef<Seat>(0);
  meRef.current = me;

  const sound = useCallback((s: DashSound) => soundRef.current && play(s), []);
  const say = useCallback((line: string) => soundRef.current && speak(line, VOICE_FOLDER), []);

  const key = `${info?.n}:${v?.n}`;
  const playing = phase === 'play';
  const part = playing ? v?.p : undefined;
  const mineDone = v?.done[me] ?? null;
  const { asking, n: mine, next: nextQuestion } = useBreakQuestions(part === 'break', key, v?.q?.a[me] ?? 0);
  const scribble = part === 'break' && !asking;
  const drawing = part === 'draw' && mineDone === null && claimed !== key;
  const colours = PEN_COLOURS[look.pen];

  useEffect(() => {
    const p = new Pad(canvas.current as HTMLCanvasElement, () => setInked(true));
    p.calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    pad.current = p;
    (window as unknown as { __dash?: unknown }).__dash = new URLSearchParams(window.location.search).has('debug') ? { pad: p, view: () => viewRef.current, duo: () => duoRef.current } : undefined;
    return () => p.close();
  }, []);

  // A match on my own starts at once. A friend's waits on its card.
  useEffect(() => {
    if (phase === 'wait' && friend === null) duoRef.current.ready(look);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, friend]);
  // The next questions are fetched while the drawing is still on.
  useEffect(() => {
    if (part === 'draw' || phase === 'wait') duoRef.current.warm();
  }, [part, phase]);

  // ---- the page
  useEffect(() => {
    pad.current?.set([]);
    setInked(false);
    setGhost(false);
    setThought({ words: '', face: 'idle' });
  }, [key, scribble]);
  useEffect(() => {
    const p = pad.current;
    if (!p) return;
    p.twist = part === 'draw' || part === 'ready' ? (v?.tw ?? 'plain') : 'plain';
    p.colours = colours;
    p.allow(drawing || scribble);
  }, [part, v?.tw, drawing, scribble, colours]);
  useEffect(() => {
    pad.current?.peek(ghost && v && v.w >= 0 ? readInk(SAMPLES[v.w][0]) : null);
    if (!ghost) return;
    const t = setTimeout(() => setGhost(false), TIME.peek);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ghost, v?.w]);

  // ---- Nib looks while I draw, and my drawing goes to the room
  const live = duo.state;
  useEffect(() => {
    if (!drawing && !scribble) return;
    const began = performance.now();
    let seen = -1;
    let sent = -1;
    let sentAt = 0;
    let spoke = 0;
    let said = -1;
    const t = setInterval(() => {
      const p = pad.current;
      const now = performance.now();
      const view = viewRef.current;
      if (!p || !view || p.version === seen && p.version === sent) return;
      const ms = now - began;
      if (p.version !== seen) {
        seen = p.version;
        const sure = lookAt(p.strokes);
        if (!sure) return;
        if (drawing && ms >= TIME.soonest + 100 && inkLength(p.strokes) >= 0.3 && gotIt(sure, view.w, ms / 1000, view.used.includes('kind'))) {
          setClaimed(`${duoRef.current.info?.n}:${view.n}`);
          claimMs.current = Math.round(ms);
          return;
        }
        const [a, b] = guesses(sure, 2);
        // Saying the word itself while not quite sure would be odd.
        const top = drawing && a.word === view.w ? null : a;
        if (now - spoke > 700 && p.strokes.length) {
          spoke = now;
          if (top && top.word !== said && top.sure > 0.25) sound('hmm');
          said = top?.word ?? -1;
          setThought(!top ? { words: 'Ooh, I nearly know this one…', face: 'wow' }
            : top.sure > 0.6 ? { words: `Is it ${WORDS[top.word].a}?`, face: 'wow' }
              : top.sure > 0.25 ? { words: `Hmm. ${cap(WORDS[top.word].a)}? Or ${WORDS[b.word].a}?`, face: 'think' }
                : { words: 'Hmm. Keep going…', face: 'think' });
        }
      }
      if (drawing && p.version !== sent && now - sentAt >= SEND_EVERY_MS) {
        sent = p.version;
        sentAt = now;
        duoRef.current.input(['i', view.n, p.text] satisfies DashMove);
      }
    }, LOOK_EVERY_MS);
    return () => clearInterval(t);
    // `live`: after a drop, the whole drawing is sent again.
  }, [drawing, scribble, key, live, sound]);

  // Nib got mine: tell the room until it says so too.
  const claimMs = useRef(0);
  const claiming = claimed === key && part === 'draw' && mineDone === null;
  useEffect(() => {
    if (!claiming) return;
    const word = viewRef.current?.w ?? 0;
    const tell = () => viewRef.current && duoRef.current.input(['g', viewRef.current.n, pad.current?.text ?? '', claimMs.current] satisfies DashMove);
    tell();
    setThought({ words: itsA(word), face: 'happy' });
    sound('got');
    say(itsA(word));
    const t = setInterval(tell, SEND_EVERY_MS);
    // If the room somehow never agrees, the pen works again.
    const back = setTimeout(() => setClaimed(''), 4000);
    return () => {
      clearInterval(t);
      clearTimeout(back);
    };
  }, [claiming, sound, say]);

  // ---- sounds and words at each turn
  useEffect(() => {
    if (part === 'ready' && v) {
      sound('word');
      say(drawIt(v.w));
    } else if (part === 'draw') sound('go');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [part, key]);
  const theirs = v?.done[them] ?? null;
  useEffect(() => {
    if (part === 'draw' && theirs !== null) sound('theirs');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theirs !== null]);
  useEffect(() => {
    if (drawing && v && v.s <= 5 && v.s > 0) sound('tick');
  }, [drawing, v?.s, sound]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (v?.splat) sound('splat');
  }, [v?.splat, sound]);

  // ---- both drawings: kept for the end, and mine for the album
  const shownKey = v?.p === 'show' ? key : '';
  const kept = useRef('');
  useEffect(() => {
    if (!shownKey || !v?.th || kept.current === shownKey) return;
    kept.current = shownKey;
    const one: Shown = { word: v.w, ink: [v.mine ?? '', v.ink], done: [v.done[me], v.done[them]], thought: [v.th[me], v.th[them]] };
    setAlbum((a) => [...(v.n === 0 ? [] : a), one]);
    const got = v.done[me];
    if (got !== null) onWord(v.w, got);
    else sound('miss');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shownKey]);

  // ---- the end
  const end = phase === 'over' ? duo.end : null;
  const ended = useRef('');
  useEffect(() => {
    if (!end || ended.current === `${end.m}:${end.n}`) return;
    ended.current = `${end.m}:${end.n}`;
    const won = marathon || end.winner === me;
    sound(won ? 'win' : 'lose');
    const call = marathon ? CALLS.marathon : end.winner === null ? CALLS.draw : won ? CALLS.won
      : soClose(end.add?.[me].points ?? 0, end.add?.[them].points ?? 0) ? CALLS.lost : null;
    if (call) setTimeout(() => say(call), 500);
    if (friend === null) onSoloEnd(end, viewRef.current ? viewRef.current.n + 1 : 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [end]);

  const names = info ? ['You', info.seats[them].name] : ['You', ''];
  const theirLook = info ? (rules.readPick(info.seats[them].pick, them, {}) as Look) : look;
  const theirColours = rival === null ? PEN_COLOURS[theirLook.pen] : [RIVALS[rival].colour];
  const page = pageOf(v?.page);
  const last = !!v && !marathon && v.n === v.of - 1;
  const leave = () => {
    duo.leave();
    onLeave();
  };
  const use = (t: Trick) => {
    if (!v || !drawing || v.pots < 1 || v.used.includes(t)) return;
    duo.input(['t', v.n, t] satisfies DashMove);
    sound('trick');
    if (t === 'peek') setGhost(true);
    if (t === 'kind') setThought({ words: 'I’m feeling kind!', face: 'happy' });
  };
  useEffect(() => {
    const undo = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        pad.current?.undo();
      }
    };
    window.addEventListener('keydown', undo);
    return () => window.removeEventListener('keydown', undo);
  }, []);

  const gallery = useMemo(() => album.length > 0 && (
    <div className="dda-gallery">
      {muddle(album, marathon ? null : names[1]) && <p className="dda-muddle">{muddle(album, marathon ? null : names[1])}</p>}
      <ul>
        {album.map((a) => (
          <li key={a.word}>
            <b>{WORDS[a.word].name}</b>
            <span className="dda-pair">
              <InkPicture ink={a.ink[0]} colours={colours} label={`Your ${WORDS[a.word].name}`} good={a.done[0] !== null} />
              {!marathon && <InkPicture ink={a.ink[1]} colours={theirColours} label={`${names[1]}’s ${WORDS[a.word].name}`} good={a.done[1] !== null} />}
            </span>
          </li>
        ))}
      </ul>
    </div>
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [album]);

  const nibSays = part === 'draw' && mineDone !== null && !marathon && theirs === null ? `Got it in ${secsOf(mineDone)}s! ${names[1]} is still drawing…`
    : scribble ? thought.words || CALLS.wait
      : thought.words || (part === 'draw' ? (tip ? 'Draw it big! I’m guessing…' : 'I’m watching…') : '');

  return (
    <div className="dda-match" style={{ '--dda-paper': page.paper, '--dda-desk': page.desk } as React.CSSProperties} data-testid="dash-match" data-part={part ?? phase ?? ''} data-word={v?.w ?? ''} data-n={v?.n ?? ''}>
      <header className="dda-bar">
        <button type="button" className="dda-btn" onClick={leave}>Leave</button>
        {v && info && phase !== 'wait' && (marathon ? (
          <div className="dda-score"><span><strong>{v.pts[0]}</strong> {v.pts[0] === 1 ? 'word' : 'words'}</span><span role="img" aria-label={`${v.h} of ${MARATHON.hearts} hearts left`}>{'❤️'.repeat(v.h ?? 0)}{'🖤'.repeat(MARATHON.hearts - (v.h ?? 0))}</span></div>
        ) : (
          <div className="dda-score">
            <span className="dda-score__side">You <strong>{v.pts[me]}</strong></span>
            <span className="dda-score__n">{last ? 'Last word ×2' : `Word ${v.n + 1} of ${v.of}`}</span>
            <span className="dda-score__side"><strong>{v.pts[them]}</strong> <span className="dda-score__name">{names[1]}</span></span>
          </div>
        ))}
      </header>
      <DuoNotice duo={duo} />

      <div className="dda-word" aria-live="polite">
        {v && (part === 'draw' || part === 'show') && v.w >= 0 && <b>{cap(WORDS[v.w].a)}</b>}
        {scribble && <b>{CALLS.wait}</b>}
        {part === 'draw' && v && <span className={v.s <= 5 ? 'dda-clock dda-clock--low' : 'dda-clock'} role="timer" aria-label={`${v.s} seconds left`}>{v.s}</span>}
      </div>

      <div className="dda-desk">
        <div className={`dda-page${claiming || (part === 'draw' && mineDone !== null) ? ' dda-page--got' : ''}`}>
          <canvas ref={canvas} data-testid="dash-page" aria-label="Your page. Draw here." role="img" />
          {!inked && drawing && <p className="dda-hint" aria-hidden="true">{TWIST_WORDS[v?.tw ?? 'plain'] || 'Draw here!'}</p>}
          {!!v?.splat && drawing && <Splat />}
        </div>
      </div>

      <div className="dda-nibbox">
        <Nib face={part === 'show' ? (v?.done[me] !== null ? 'happy' : 'sad') : claiming || mineDone !== null ? 'happy' : thought.face} hat={look.hat} size={96} />
        {nibSays && <p className="dda-bubble">{nibSays}</p>}
      </div>

      <div className="dda-tools">
        <button type="button" className="dda-btn" disabled={!drawing && !scribble} onClick={() => pad.current?.undo()}>Undo</button>
        <button type="button" className="dda-btn" disabled={!drawing && !scribble} onClick={() => pad.current?.clear()}>Clear</button>
        {!marathon && part === 'draw' && v && (
          <div className="dda-mini">
            <InkPicture ink={v.ink} colours={theirColours} label={`${names[1]}’s drawing`} good={theirs !== null} />
            <span>{theirs !== null ? `Nib got ${names[1]}’s!` : names[1]}</span>
            {rival !== null && <Critter rival={rival} size={64} />}
          </div>
        )}
      </div>

      <div className="dda-tricks" role="group" aria-label="Tricks">
        <span className="dda-pots" aria-label={`${v?.pots ?? 0} ink pots`}><i aria-hidden="true" /> {v?.pots ?? 0}</span>
        {TRICKS.filter((t) => !marathon || t !== 'splat').map((t) => (
          <button key={t} type="button" className={`dda-trick dda-trick--${t}`} disabled={!drawing || !v || v.pots < 1 || v.used.includes(t)} onClick={() => use(t)} title={TRICK_WORDS[t].about}>
            <span aria-hidden="true">{TRICK_WORDS[t].emoji}</span> {TRICK_WORDS[t].name}
          </button>
        ))}
      </div>

      {part === 'ready' && v && (
        <div className="dda-cover dda-cover--word">
          <div className="dda-ready" role="status">
            {last && <p className="dda-ready__gold">{CALLS.golden}</p>}
            <p>Draw</p>
            <strong>{WORDS[v.w].a}</strong>
            {TWIST_WORDS[v.tw] && <p className="dda-ready__twist">{TWIST_WORDS[v.tw]}</p>}
            <span className="dda-ready__count">{Math.max(1, v.s)}</span>
          </div>
        </div>
      )}
      {part === 'show' && v?.th && (
        <div className="dda-cover dda-cover--word">
          <div className={marathon ? 'dda-show dda-show--one' : 'dda-show'} role="status">
            {([me, them] as const).filter((s) => !marathon || s === me).map((s) => {
              const got = v.done[s];
              const other = v.done[s ? 0 : 1];
              return (
                <figure key={s} className={got !== null ? 'dda-shown dda-shown--got' : 'dda-shown'}>
                  <figcaption>{s === me ? 'You' : names[1]}</figcaption>
                  <InkPicture ink={(s === me ? v.mine : v.ink) ?? ''} colours={s === me ? colours : theirColours} label={`${s === me ? 'Your' : `${names[1]}’s`} drawing`} good={got !== null} big />
                  <p>{got !== null ? <><b>{!marathon && other !== null && got > other ? 'Got it too!' : 'Nib got it!'}</b> {secsOf(got)}s</> : <b>{thinks(v.th?.[s] ?? -1)}</b>}</p>
                </figure>
              );
            })}
          </div>
        </div>
      )}
      {rival !== null && part === 'ready' && <div className="dda-peep"><Critter rival={rival} size={84} /></div>}

      {asking && (
        <DuoQuestion
          key={`${key}:${mine}`} duo={duo} game="doodledash" activity="ink" title={CALLS.ink}
          note={mine ? 'One more! Both right fills three pots.' : 'A right answer fills ink pots. Spend them on tricks!'}
          reward={mine ? 'Another ink pot!' : 'Two ink pots!'} secondsLeft={friend === null ? null : Math.max(0, 45 - (v?.q?.s ?? 0))}
          onDone={(r) => {
            if (!r) duo.input('pass');
            nextQuestion();
          }}
        />
      )}

      {end && (friend === null ? children?.(end, gallery, duo.again) : (
        <div className="dda-cover dda-cover--soft">
          <div className="dda-card dda-end" role="dialog" aria-modal="true" aria-labelledby="dda-end-title">
            <h2 id="dda-end-title">{end.winner === null ? CALLS.draw : end.winner === me ? 'You won the match!' : `${names[1]} won the match!`}</h2>
            <p className="dda-end__score">{end.add?.[me].points ?? 0} – {end.add?.[them].points ?? 0}</p>
            {gallery}
            <DuoAgain duo={duo} onLeave={leave} />
          </div>
        </div>
      ))}
      {friend !== null && (
        <>
          <DuoCheers duo={duo} />
          <DuoWait duo={duo} pick={look} title="Doodle Dash" onLeave={leave}><p>Same word, same time. First one Nib can guess!</p></DuoWait>
        </>
      )}
    </div>
  );
}

const cap = (t: string) => t[0].toUpperCase() + t.slice(1);

/** The silliest wrong guess of the match, if there was one. */
function muddle(album: readonly Shown[], friend: string | null): string {
  for (const seat of [1, 0] as const) {
    if (seat && friend === null) continue;
    const one = album.find((a) => a.done[seat] === null && a.thought[seat] >= 0 && a.ink[seat]);
    if (one) return `Best muddle: Nib thought ${seat ? `${friend}’s` : 'your'} ${WORDS[one.word].name} was ${WORDS[one.thought[seat]].a}!`;
  }
  return '';
}

function Splat() {
  return (
    <svg className="dda-splat" viewBox="0 0 100 100" aria-hidden="true">
      {[[28, 30, 21, '#3b2a8c'], [68, 26, 19, '#c22a77'], [50, 55, 27, '#1d2a5c'], [22, 74, 17, '#0d7f86'], [79, 73, 21, '#3b2a8c'], [88, 44, 10, '#d9630a'], [10, 50, 9, '#c22a77'], [50, 88, 11, '#d9630a']].map(([x, y, r, c], i) => (
        <g key={i} fill={c as string}>
          <circle cx={x} cy={y} r={r} />
          {[0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={(x as number) + (r as number) * 1.12 * Math.cos(k * 1.05 + i)} cy={(y as number) + (r as number) * 1.12 * Math.sin(k * 1.05 + i)} r={(r as number) * 0.24} />)}
        </g>
      ))}
    </svg>
  );
}
