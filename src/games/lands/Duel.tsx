/**
 * One duel on the screen (docs/LANDS-PLAN.md), with a friend or a wizard: the table, the hand, the question breaks and the end card.
 * The rules (shared/lands/duo.ts) decide everything; this keeps only what is picked and shows what happened.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { CARDS, DRAW_SPARKS, GUARD, isCreature, LANDS, MOST_HAND, MOST_LANDS, WIZARDS } from '../../../shared/lands/config';
import { aimOf, fiveLands, isLand, ME, READY, THEM, type CreatureView, type Happened, type LandsView, type Pick, type Setup, type SideView } from '../../../shared/lands/duo';
import type { DuoRules } from '../../../shared/duo/types';
import type { DuoBackend } from '../../duo/backend';
import { DuoCoach, useCoach } from '../../duo/DuoCoach';
import { DuoAgain, DuoCheers, DuoNotice, DuoWait } from '../../duo/DuoBits';
import { DuoQuestion } from '../../duo/DuoQuestion';
import { useBreakQuestions } from '../../duo/useBreakQuestions';
import { useDuoMatch } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak } from '../../speech';
import { CardFace, cardLabel, cardWords, creatureLabel, CreatureFace, Face, landPicture } from './Cards';
import { coach, firstLand } from './coach';
import { aimsOf, canPlay, hint, targetsOf, whyNot } from './hint';
import { music, playCue, type Cue } from './sound';
import { cardSay, landSay, VOICE_FOLDER } from './words';

const rules = fiveLands as DuoRules;
const QUESTIONS = 2;
const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export interface DuelEnd { won: 'me' | 'them' | 'draw'; hearts: number; turns: number; sent: number }
const isCreatureCard = (c: number) => !isLand(c) && isCreature(CARDS[c]);
type Picked = { kind: 'card' | 'beast' | 'look'; u: number } | null;
/** A creature on its way out: drawn a moment longer, where it was. */
interface Ghost { it: CreatureView; mine: boolean; at: number }
interface Pop { key: number; x: number; y: number; words: string; kind: string }

export function Duel({ backend, match, setup, wizard, deck, onEnd, onLeave, end, tips }: {
  backend: DuoBackend;
  match: number | null;
  /** What to play the computer at (null in a friend's match), and which wizard it is. */
  setup: Setup | null;
  wizard: number | null;
  deck: Pick;
  /** Once for each duel, as it ends. */
  onEnd: (e: DuelEnd) => void;
  onLeave: () => void;
  /** The end card against the computer. `again` plays the same duel again. */
  end?: (e: DuelEnd, again: () => void, duo: ReturnType<typeof useDuoMatch>) => React.ReactNode;
  /** A new pupil: light up the next thing to tap. */
  tips?: boolean;
}) {
  const [view, setView] = useState<LandsView | null>(null);
  const [ghosts, setGhosts] = useState<Ghost[]>([]);
  const [pops, setPops] = useState<Pop[]>([]);
  const [shown, setShown] = useState<{ card: number; key: number } | null>(null);
  const [banner, setBanner] = useState(0);
  const [picked, setPicked] = useState<Picked>(null);
  const [note, setNote] = useState('');
  const [over, setOver] = useState<DuelEnd | null>(null);
  const newest = useRef<LandsView | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const spots = useRef(new Map<number, HTMLElement>());
  const seen = useRef(0);
  const sent = useRef(0);
  const { soundOn, setSoundOn } = useSound();
  const sound = useRef(soundOn);
  sound.current = soundOn;
  const cue = useCallback((c: Cue) => { if (sound.current) playCue(c); }, []);

  const solo = useMemo(() => (match !== null || !setup || wizard === null ? null : { rival: WIZARDS[wizard].name, me: 'You', setup }), [match, setup, wizard]);
  const onView = useCallback((raw: unknown) => {
    const v = raw as LandsView;
    const old = newest.current;
    newest.current = v;
    if (old && v.t < old.t) {
      // A new round.
      seen.current = 0;
      sent.current = 0;
      setGhosts([]);
      setOver(null);
      setPicked(null);
    } else if (old) {
      const gone = (was: CreatureView[], now: CreatureView[], mine: boolean): Ghost[] =>
        was.flatMap((it, at) => (now.some((x) => x[0] === it[0]) ? [] : [{ it, mine, at }]));
      const left = [...gone(old.me.t, v.me.t, true), ...gone(old.them.t, v.them.t, false)];
      if (left.length) {
        setGhosts((g) => [...g, ...left]);
        setTimeout(() => setGhosts((g) => g.filter((x) => !left.includes(x))), 700);
      }
    }
    if (!v.mine) setPicked((p) => (p?.kind === 'look' ? p : null));
    setView(v);
  }, []);
  const duo = useDuoMatch({ backend, rules, match, solo, onView });
  const input = duo.input;
  // Against the computer there is nobody to wait for.
  const waiting = match === null && duo.info?.phase === 'wait';
  const ready = duo.ready;
  useEffect(() => { if (waiting) ready(deck); }, [waiting, ready, deck]);
  const them = duo.info?.seats[duo.info.seat === 0 ? 1 : 0];
  const theirName = wizard !== null ? WIZARDS[wizard].name : them?.name ?? 'Your friend';
  const playing = duo.info?.phase === 'play';

  // ---- Showing what happened ----
  const pop = useCallback((at: number, words: string, kind: string, wait = 0) => {
    const show = () => {
      const el = spots.current.get(at);
      const b = box.current?.getBoundingClientRect();
      if (!el || !b) return;
      const r = el.getBoundingClientRect();
      const p = { key: Math.random(), x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2, words, kind };
      setPops((all) => [...all, p]);
      setTimeout(() => setPops((all) => all.filter((x) => x !== p)), 1000);
    };
    if (wait) setTimeout(show, wait);
    else show();
  }, []);
  useLayoutEffect(() => {
    if (!view) return;
    const fresh = view.ev.filter((e) => e[0] > seen.current);
    if (!fresh.length) return;
    seen.current = fresh[fresh.length - 1][0];
    let late = 0;
    const happen = ([, what, who, a = 0, b = 0]: Happened) => {
      if (what === 'a') {
        const from = spots.current.get(a);
        const to = spots.current.get(b);
        if (from && to && !calm()) {
          const f = from.getBoundingClientRect();
          const t = to.getBoundingClientRect();
          const move = `translate(${(t.left + t.width / 2 - f.left - f.width / 2) * 0.8}px, ${(t.top + t.height / 2 - f.top - f.height / 2) * 0.8}px) scale(1.08)`;
          from.style.zIndex = '9';
          from.animate([{ transform: 'none' }, { transform: move, offset: 0.45 }, { transform: 'none' }], { duration: 460, easing: 'ease-in-out' }).onfinish = () => { from.style.zIndex = ''; };
        }
        cue('attack');
        late = 200;
      } else if (what === 'h') {
        pop(a, `−${b}`, 'hit', late);
        setTimeout(() => cue('hit'), late);
        if (!calm()) spots.current.get(a)?.animate([{ filter: 'brightness(2)' }, { filter: 'none' }], { duration: 300, delay: late });
      } else if (what === '+') { pop(a, `+${b}`, 'heal'); cue('heal'); }
      else if (what === 'g') { pop(a, '⬆', 'grow'); cue('heal'); }
      else if (what === 'o') { pop(a, 'Pop!', 'grow', late); cue('pop'); }
      else if (what === 'z') { pop(a, '💤', 'grow'); cue('nap'); }
      else if (what === 'x') { if (who === 1) sent.current++; setTimeout(() => cue('leave'), late); }
      else if (what === 'b') cue('spell');
      else if (what === 'k') { pop(who === 0 ? ME : THEM, `✨ +${a}`, 'heal'); cue('spark'); }
      else if (what === 'd') cue('draw');
      else if (what === 'l') cue('land');
      else if (what === 't') { pop(who === 0 ? ME : THEM, 'No cards left!', 'grow'); }
      else if (what === 's' && who === 0) { setBanner((n) => n + 1); cue('turn'); }
      else if (what === 'p') {
        cue(isCreature(CARDS[a]) ? 'play' : 'spell');
        if (who === 1) {
          const key = Date.now();
          setShown({ card: a, key });
          setTimeout(() => setShown((x) => (x?.key === key ? null : x)), 1250);
        }
      }
    };
    fresh.forEach(happen);
  }, [view, cue, pop]);
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(''), 2600);
    return () => clearTimeout(t);
  }, [note]);

  // ---- My turn ----
  const mine = !!(playing && view?.mine);
  const move = (m: Record<string, number>) => {
    if (!view) return;
    input({ t: view.t, ...m });
    setPicked(null);
    setNote('');
  };
  const handCard = picked?.kind === 'card' ? view?.me.hand.find(([u]) => u === picked.u) : undefined;
  const aims = !view || !mine ? [] : handCard ? (canPlay(view, handCard[1]) !== null ? aimsOf(view, handCard[1]) ?? [] : []) : picked?.kind === 'beast' ? targetsOf(view, picked.u) : [];
  const tapCard = (u: number, card: number) => {
    if (!view) return;
    if (picked?.kind === 'card' && picked.u === u) {
      // A second tap plays a card with nothing to pick.
      if (mine && canPlay(view, card) !== null && !aimsOf(view, card)) move(isLand(card) ? { l: u } : { c: u });
      else setPicked(null);
      return;
    }
    cue('pick');
    setNote('');
    // Land cards need no thinking about: one tap.
    if (isLand(card) && canPlay(view, card) !== null) move({ l: u });
    else setPicked({ kind: 'card', u });
  };
  const aimAt = (u: number) => {
    if (handCard) move({ c: handCard[0], x: u });
    else if (picked?.kind === 'beast') move({ a: picked.u, x: u });
  };
  const tapBeast = (it: CreatureView, isMine: boolean) => {
    if (aims.includes(it[0])) return aimAt(it[0]);
    if (picked?.kind === 'beast' && !isMine) {
      cue('no');
      setNote('A guard is in the way! Attack the guard first.');
      return;
    }
    if (picked && picked.u === it[0]) return setPicked(null);
    cue('pick');
    setPicked(isMine && mine && it[5] & READY && it[2] > 0 ? { kind: 'beast', u: it[0] } : { kind: 'look', u: it[0] });
  };
  const tapWizard = (at: number) => {
    if (aims.includes(at)) aimAt(at);
    else if (at === THEM && picked?.kind === 'beast') {
      cue('no');
      setNote('A guard is in the way! Attack the guard first.');
    } else setPicked(null);
  };
  useEffect(() => {
    const down = (e: KeyboardEvent) => { if (e.key === 'Escape') setPicked(null); };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, []);

  // ---- The question break ----
  const breakKey = `${duo.info?.n}:${view?.t}`;
  const { asking, n: mineN, next: nextQuestion } = useBreakQuestions(!!playing && view?.p === 'break', breakKey, view?.q?.mine ?? 0, QUESTIONS);
  const warm = duo.warm;
  useEffect(() => { if (view?.p === 'turn') warm(); }, [view?.p, warm]);

  // ---- The end ----
  const ended = useRef('');
  const told = useRef(onEnd);
  told.current = onEnd;
  useEffect(() => {
    if (!duo.end || view?.p !== 'over' || !view.won || !duo.info) return;
    const key = `${match}:${duo.end.n}`;
    if (ended.current === key) return;
    ended.current = key;
    const e: DuelEnd = { won: view.won, hearts: view.me.h, turns: Math.ceil(view.t / 2), sent: duo.end.add?.[duo.info.seat].sent ?? 0 };
    told.current(e);
    cue(e.won === 'them' ? 'lose' : 'win');
    // Let the last hit land before the card covers the table.
    const t = setTimeout(() => setOver(e), 1300);
    return () => clearTimeout(t);
    // Only as a duel ends: a newer picture of the same end mustn't clear the timer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [duo.end, view?.p]);

  const leave = () => {
    duo.leave();
    onLeave();
  };

  const mood = !soundOn ? null : asking ? 'quiet' : 'on';
  useEffect(() => {
    const set = () => music(mood !== null && !document.hidden, mood === 'quiet');
    set();
    document.addEventListener('visibilitychange', set);
    return () => document.removeEventListener('visibilitychange', set);
  }, [mood]);
  useEffect(() => () => music(false), []);

  const step = view && playing ? hint(view, theirName) : { say: '', light: null };
  const { read, gotIt } = useCoach();
  const lesson = setup?.kind === 'wizard' && setup.guided && view && playing && view.p === 'turn' && !asking && !picked ? coach(view, read) : null;
  const best = lesson?.at === 'land' && view ? firstLand(view) : null;
  const pickedBeast = picked && picked.kind !== 'card' && view ? [...view.me.t, ...view.them.t].find((x) => x[0] === picked.u) : undefined;
  const status = note || lesson ? note : (!view || !playing ? '' : view.p === 'break' ? (asking ? '' : `${theirName} is still answering…`)
    : handCard && mine ? (aims.length ? `${CARDS[handCard[1]].name}: tap who it’s for.` : step.say)
    : picked?.kind === 'beast' && pickedBeast ? `${CARDS[pickedBeast[1]].name} is ready! Tap who to attack.` : step.say);

  const keep = (u: number) => (el: HTMLElement | null) => {
    if (el) spots.current.set(u, el);
    else spots.current.delete(u);
  };
  const row = (team: CreatureView[], isMine: boolean) => {
    const list: { it: CreatureView; ghost: boolean }[] = team.map((it) => ({ it, ghost: false }));
    for (const g of ghosts) if (g.mine === isMine && !team.some((x) => x[0] === g.it[0])) list.splice(Math.min(g.at, list.length), 0, { it: g.it, ghost: true });
    return (
      <div className="lands-row" role="group" aria-label={isMine ? 'Your creatures' : `${theirName}’s creatures`}>
        {list.map(({ it, ghost }) => (
          <button
            key={it[0]} ref={keep(it[0])} type="button" disabled={ghost} aria-label={creatureLabel(it)} onClick={() => tapBeast(it, isMine)}
            className={['lands-tile', ghost && 'lands-tile--gone', isMine && mine && it[5] & READY && it[2] > 0 && 'lands-tile--ready', aims.includes(it[0]) && 'lands-tile--aim',
              picked?.u === it[0] && picked.kind !== 'card' && 'lands-tile--picked', tips && step.light === 'attack' && !picked && isMine && it[5] & READY && 'lands-tip',
              ((lesson?.at === 'mine' && isMine) || (lesson?.at === 'guard' && !isMine && it[5] & GUARD)) && 'duo-coach-at'].filter(Boolean).join(' ')}
          >
            <CreatureFace it={it} />
          </button>
        ))}
      </div>
    );
  };
  /** My magic left from each land, as numbers: 🌿 1/2. Theirs is how many of each land they have. */
  const magic = (s: SideView, isMine: boolean) => (
    <span className={`lands-magic${isMine && lesson?.at === 'magic' ? ' duo-coach-at' : ''}`} role="img" aria-label={s.kinds.map((k, w) => isMine ? `${s.l[w] - s.u[w]} of ${s.l[w]} magic left from ${LANDS[k].name}` : `${s.l[w]} ${s.l[w] === 1 ? 'land' : 'lands'} from ${LANDS[k].name}`).join(', ')}>
      {isMine && <small>Magic</small>}
      {s.kinds.map((k, w) => (
        <span key={k} className={s.l[w] > s.u[w] ? 'on' : undefined} style={{ '--land': LANDS[k].colour } as React.CSSProperties}>{LANDS[k].emoji}<b>{isMine ? s.l[w] - s.u[w] : s.l[w]}</b>{isMine && `/${s.l[w]}`}</span>
      ))}
    </span>
  );
  const wizardBox = (s: SideView, isMine: boolean) => {
    const at = isMine ? ME : THEM;
    return (
      <button
        ref={keep(at)} type="button" onClick={() => tapWizard(at)}
        className={`lands-wizard${aims.includes(at) ? ' lands-tile--aim' : ''}${!isMine && lesson?.at === 'them' ? ' duo-coach-at' : ''}${isMine === view?.mine && view?.p === 'turn' ? ' lands-wizard--turn' : ''}`}
        aria-label={`${isMine ? 'You' : theirName}: ${s.h} hearts, ${s.k} sparks, ${s.n} cards in hand`}
      >
        <Face wizard={isMine ? undefined : wizard ?? undefined} lands={s.kinds} />
        <b className="lands-wizard__name">{isMine ? 'You' : theirName}</b>
        <span className="lands-wizard__hearts"><span aria-hidden="true">❤️</span>{s.h}</span>
        <span className="lands-wizard__bits"><span className={isMine && lesson?.at === 'sparks' ? 'duo-coach-at' : undefined}>✨{s.k}</span>{!isMine && <span>🎴{s.n}</span>}</span>
        {magic(s, isMine)}
      </button>
    );
  };

  /** The card being looked at, big, with its words. It sits over the side that isn't being aimed at. */
  const about = handCard ? handCard[1] : picked?.kind === 'look' && pickedBeast ? pickedBeast[1] : null;
  const aboutSparks = view && handCard ? canPlay(view, handCard[1]) : null;
  const overThem = handCard && !isLand(handCard[1]) && aimOf(CARDS[handCard[1]]) === 'mine' || (picked?.kind === 'look' && view?.me.t.some((x) => x[0] === picked.u));
  const picture = landPicture(wizard !== null ? WIZARDS[wizard].land : 4);
  const buy = view && view.me.k >= DRAW_SPARKS && view.me.hand.length < MOST_HAND && view.me.d > 0;

  return (
    <div className="lands-duel" ref={box} style={picture ? { backgroundImage: `linear-gradient(rgb(20 12 50 / 38%), rgb(20 12 50 / 38%)), url("${picture}")` } : undefined}>
      <header className={`lands-top${duo.friends ? ' lands-top--friends' : ''}`}>
        <button type="button" className="lands-chip" onClick={leave}>← Leave</button>
        <p className="lands-status" role="status">{status}</p>
        {view?.s != null && playing && <span className={`lands-chip lands-clock${view.s <= 8 ? ' lands-clock--soon' : ''}`} aria-label={`${view.s} seconds left`}>⏱ {view.s}</span>}
        <button type="button" className="lands-chip" aria-pressed={soundOn} aria-label="Sound" onClick={() => setSoundOn(!soundOn)}>{soundOn ? '🔊' : '🔇'}</button>
      </header>
      {view && (
        <>
          <section className="lands-side lands-side--them">{wizardBox(view.them, false)}{row(view.them.t, false)}</section>
          <section className="lands-side lands-side--me">{wizardBox(view.me, true)}{row(view.me.t, true)}</section>
          <footer className="lands-foot">
            <div className="lands-hand" role="group" aria-label="Your cards" style={{ '--n': Math.max(5, view.me.hand.length) } as React.CSSProperties}>
              {view.me.hand.map(([u, c]) => {
                const can = playing ? canPlay(view, c) : null;
                return (
                  <button
                    key={u} type="button" aria-label={cardLabel(c)} aria-pressed={picked?.kind === 'card' && picked.u === u} onClick={() => tapCard(u, c)}
                    className={['lands-in-hand', can !== null && !lesson?.read && (best === null || c === best) && (can > 0 ? 'lands-in-hand--spark' : 'lands-in-hand--can'),
                      tips && can === 0 && !picked && !lesson?.read && (best === null || c === best) && ((step.light === 'land' && isLand(c)) || (step.light === 'card' && !isLand(c))) && 'lands-tip'].filter(Boolean).join(' ')}
                  >
                    <CardFace card={c} />
                  </button>
                );
              })}
            </div>
            <div className="lands-foot__btns">
              <button type="button" className="lands-buy" disabled={!mine || !buy} onClick={() => move({ d: 1 })} aria-label={`Draw a card for ${DRAW_SPARKS} sparks`}>🎴 +1<small>✨{DRAW_SPARKS}</small></button>
              <button type="button" className={`lands-btn lands-btn--main lands-end${mine && (step.light === 'end' || lesson?.at === 'end') ? ' lands-tip' : ''}`} disabled={!mine} onClick={() => move({ e: 1 })}>End turn</button>
            </div>
          </footer>
        </>
      )}
      {about !== null && view && (
        <section className={`lands-about${overThem ? ' lands-about--top' : ''}`} aria-label="About this card">
          <CardFace card={about} />
          <div>
            <h2>{isLand(about) ? LANDS[about - 100].name : CARDS[about].name}</h2>
            <p>{isLand(about) && view.me.l[0] + view.me.l[1] >= MOST_LANDS ? 'You have lots of lands. This one swaps for a new card.' : cardWords(about) || 'A strong, simple creature.'}</p>
            {isCreatureCard(about) && <p className="lands-about__numbers"><span><i className="lands-dot lands-dot--hit">{CARDS[about].a}</i> hit</span> <span><i className="lands-dot lands-dot--hearts">{CARDS[about].h}</i> {CARDS[about].h === 1 ? 'heart' : 'hearts'}</span></p>}
            {handCard && !isLand(about) && <p className="lands-about__cost">Costs {CARDS[about].cost} magic ({CARDS[about].own} from {LANDS[CARDS[about].land].emoji}). You have {view.me.kinds.map((k, w) => `${LANDS[k].emoji}${view.me.l[w] - view.me.u[w]}`).join(' ')}{view.me.k > 0 ? ` ✨${view.me.k}` : ''}.</p>}
            {handCard && aboutSparks === null && <p className="lands-about__no">{whyNot(view, handCard[1])}</p>}
            <div className="lands-about__row">
              <button type="button" className="lands-say" onClick={() => speak(isLand(about) ? landSay(about - 100) : cardSay(CARDS[about]), VOICE_FOLDER)} aria-label="Hear it">🔈</button>
              <button type="button" className="lands-btn lands-btn--small" onClick={() => setPicked(null)}>Back</button>
              {handCard && aboutSparks !== null && (aims.length
                ? <strong>{aboutSparks > 0 ? `Uses ✨${aboutSparks}. ` : ''}Tap who it’s for</strong>
                : <button type="button" className="lands-btn lands-btn--main" onClick={() => move(isLand(handCard[1]) ? { l: handCard[0] } : { c: handCard[0] })}>Play it{aboutSparks > 0 ? ` (✨${aboutSparks})` : ''}</button>)}
            </div>
          </div>
        </section>
      )}
      {lesson && <DuoCoach lesson={lesson} folder={VOICE_FOLDER} onGotIt={gotIt} className="lands-coach" />}
      {shown && <div className="lands-shown" key={shown.key} aria-hidden="true"><CardFace card={shown.card} words /></div>}
      {banner > 0 && mine && <p className="lands-banner" key={banner} aria-hidden="true">Your turn!</p>}
      {pops.map((p) => <span key={p.key} className={`lands-pop lands-pop--${p.kind}`} style={{ left: p.x, top: p.y }} aria-hidden="true">{p.words}</span>)}
      <DuoNotice duo={duo} />
      {asking && (
        <DuoQuestion
          key={`${breakKey}:${mineN}`} duo={duo} game="lands" activity="sparks" title="Win sparks!"
          note={`Question ${mineN + 1} of ${QUESTIONS}`} reward={mineN === 0 ? '2 sparks!' : 'Sparks!'}
          onDone={(r) => { if (!r) input({ skip: 1 }); nextQuestion(); }}
        />
      )}
      {duo.friends && <DuoCheers duo={duo} />}
      {over && view?.p === 'over' && (
        <div className="lands-over">
          {duo.friends ? (
            <section className="lands-panel" role="dialog" aria-labelledby="lands-over">
              <h2 id="lands-over">{over.won === 'me' ? '🎉 You win!' : over.won === 'draw' ? '🤝 A draw!' : `${theirName} wins!`}</h2>
              <p>{over.won === 'me' ? `You had ${over.hearts} ${over.hearts === 1 ? 'heart' : 'hearts'} left.` : `You beat ${over.sent} of their creatures.`}</p>
              <DuoAgain duo={duo} onLeave={leave} />
            </section>
          ) : end?.(over, duo.again, duo)}
        </div>
      )}
      {duo.friends && (
        <DuoWait duo={duo} pick={deck} title="Five Lands" onLeave={leave}>
          <p>Your deck: {deck.lands.map((l) => `${LANDS[l].emoji} ${LANDS[l].name}`).join(' and ')}</p>
        </DuoWait>
      )}
    </div>
  );
}
