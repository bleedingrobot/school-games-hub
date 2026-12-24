/**
 * One match on the screen (docs/CUTTLE-PLAN.md), with a friend or a rival: the table, my hand, what a card can do, tricks waiting to
 * be snipped, the question breaks and the end card. The rules (shared/cuttle/duo.ts) decide everything; this keeps only what
 * I have picked and shows what happened.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HELPERS, JACK, KING, MOST_HAND, POWERS, QUEEN, RANKS, rankOf, SEAS, TABLES, TEN, TWO } from '../../../shared/cuttle/config';
import { cuttle, type CuttleView, type Setup, type SideView, type SpotView } from '../../../shared/cuttle/duo';
import { waysOf, type Around, type Play } from '../../../shared/cuttle/table';
import type { DuoRules } from '../../../shared/duo/types';
import type { DuoBackend } from '../../duo/backend';
import { DuoAgain, DuoCheers, DuoNotice, DuoWait } from '../../duo/DuoBits';
import { DuoQuestion } from '../../duo/DuoQuestion';
import { useBreakQuestions } from '../../duo/useBreakQuestions';
import { useDuoMatch } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak } from '../../speech';
import { CardBack, CardFace, Face, seaPicture } from './Cards';
import type { MyLook } from './save';
import { music, playCue, type Cue } from './sound';
import { cardLabel, cardName, powerSay, tell, VOICE_FOLDER } from './words';

const rules = cuttle as DuoRules;
const QUESTIONS = 2;

export interface MatchEnd { won: 'me' | 'them' | 'draw'; turns: number; mine: number; theirs: number; pearls: number;
  /** The points the winner needed, if kings had made it fewer (else 0). */
  kings: number }
export interface Foe { name: string; rival?: number; emoji: string; look: MyLook }
/** A card in my hand (or from a 7) that I'm looking at, and how I've chosen to play it once it needs something picked. */
interface Picked { c: number; as: Play['as'] | null }
/** A card on its way off the table: drawn a moment longer. */
interface Ghost { c: number; side: 'me' | 'them'; row: 'pts' | 'help'; at: number }

const seen = (v: CuttleView, held: readonly number[]): Around => ({
  them: { pts: v.them.pts.map(([c, j, b]) => ({ c, j, b })), help: v.them.help.map(([c, j, b]) => ({ c, j, b })) }, hand: held, scrap: v.scrap, deck: v.deck, on: v.on,
});
const allCards = (s: SideView): [number, 'pts' | 'help', number][] => [...s.pts.map((x, i) => [x[0], 'pts', i] as [number, 'pts', number]), ...s.help.map((x, i) => [x[0], 'help', i] as [number, 'help', number])];
const CUES: Record<string, Cue> = { d: 'draw', e: 'draw', n: 'no', p: 'place', s: 'splash', t: 'trick', c: 'snip', f: 'no', b: 'pop', v: 'draw', g: 'draw', k: 'pearl', u: 'bubble', o: 'pick' };

export function Match({ backend, match, setup, foe, look, onEnd, onLeave, end, tips }: {
  backend: DuoBackend;
  match: number | null;
  /** What to play the computer at (null in a friend's match). */
  setup: Setup | null;
  /** The computer's rival; a friend's name and look come from the room. */
  foe: Foe | null;
  look: MyLook;
  /** Once for each match, as it ends. */
  onEnd: (e: MatchEnd) => void;
  onLeave: () => void;
  /** The end card against the computer, once it is over. `again` plays the same match again. */
  end?: (e: MatchEnd, again: () => void, ask: ReturnType<typeof useDuoMatch>) => React.ReactNode;
  /** A new pupil: say what to do in full. */
  tips?: boolean;
}) {
  const [view, setView] = useState<CuttleView | null>(null);
  const [picked, setPicked] = useState<Picked | null>(null);
  /** Picking one of my own cards for a bubble. */
  const [bubbling, setBubbling] = useState(false);
  /** A pearl power being read about; its own button uses it. */
  const [about, setAbout] = useState<{ label: string; does: string; cost: number; why: string; use: () => void } | null>(null);
  const [away, setAway] = useState<number[]>([]);
  const [scrapOpen, setScrapOpen] = useState(false);
  const [ghosts, setGhosts] = useState<Ghost[]>([]);
  const [log, setLog] = useState('');
  const [over, setOver] = useState<MatchEnd | null>(null);
  const newest = useRef<CuttleView | null>(null);
  const seenEv = useRef(0);
  const name = useRef('');
  const { soundOn, setSoundOn } = useSound();
  const sound = useRef(soundOn);
  sound.current = soundOn;
  const cue = useCallback((c: Cue) => { if (sound.current) playCue(c); }, []);

  const solo = useMemo(() => (match !== null || !setup || !foe ? null : { rival: foe.name, me: 'You', setup }), [match, setup, foe]);

  const onView = useCallback((raw: unknown) => {
    const v = raw as CuttleView;
    const old = newest.current;
    newest.current = v;
    setView(v);
    if (old && v.n < old.n) {
      // Another round.
      seenEv.current = 0;
      setOver(null);
      setLog('');
      setGhosts([]);
    } else if (old) {
      const now = new Set([...allCards(v.me), ...allCards(v.them)].map(([c]) => c));
      const gone = (['me', 'them'] as const).flatMap((side) => allCards(old[side]).filter(([c]) => !now.has(c)).map(([c, row, at]): Ghost => ({ c, side, row, at })));
      if (gone.length) {
        setGhosts((g) => [...g, ...gone]);
        setTimeout(() => setGhosts((g) => g.filter((x) => !gone.includes(x))), 750);
      }
    }
    if (!old || old.n !== v.n) {
      setPicked(null);
      setAway([]);
      setBubbling(false);
      setScrapOpen(false);
    }
    if (v.p === 'turn' && v.turn === 'me' && old?.p !== 'turn') cue('turn');
    for (const e of v.ev) {
      if (e[0] <= seenEv.current) continue;
      seenEv.current = e[0];
      const words = tell(e, name.current);
      if (words) setLog(words);
      const rank = rankOf(e[3] ?? 0);
      cue(e[1] === 'h' ? (rank === JACK ? 'steal' : 'helper') : e[1] === 'w' ? (rank === 0 || rank === 5 ? 'wash' : 'place') : CUES[e[1]] ?? 'pick');
    }
  }, [cue]);

  const duo = useDuoMatch({ backend, rules, match, solo, onView });
  const input = duo.input;
  // Against the computer there is nobody to wait for.
  const waiting = match === null && duo.info?.phase === 'wait';
  const ready = duo.ready;
  useEffect(() => { if (waiting) ready(look); }, [waiting, ready, look]);
  const them = duo.info?.seats[duo.info.seat === 0 ? 1 : 0];
  const theirName = foe?.name ?? them?.name ?? 'Your friend';
  name.current = theirName;
  const theirBack = foe?.look.back ?? (them?.pick as MyLook | null)?.back ?? 1;

  const playing = duo.info?.phase === 'play';
  const phase = playing ? view?.p : undefined;
  const mine = !!(playing && view?.mine);
  const myTurn = mine && phase === 'turn';
  const choosing = mine && (phase === 'turn' || phase === 'seven');
  const held = phase === 'seven' && mine ? view?.seven ?? [] : view?.me.hand ?? [];
  const n = view?.n ?? 0;
  const send = (m: Record<string, unknown>) => input({ n, ...m });

  const near = view ? seen(view, view.me.hand) : null;
  const ways = near && picked && choosing ? waysOf(near, picked.c) : [];
  const way = picked?.as ? ways.find((w) => w.as === picked.as) : undefined;
  const aims = way?.aims ?? [];
  /** A 3 picks from the used pile and a 5 from my hand; the rest pick a card on their side. */
  const from = way && picked ? (picked.as === 't' && rankOf(picked.c) === 2 ? 'scrap' : picked.as === 't' && rankOf(picked.c) === 4 ? 'hand' : 'table') : null;

  const tapHand = (c: number) => {
    if (phase === 'drop' && mine) {
      cue('pick');
      setAway((a) => (a.includes(c) ? a.filter((x) => x !== c) : [...a.slice(-1), c]));
      return;
    }
    if (from === 'hand' && picked && c !== picked.c) return play(picked.c, 't', c);
    cue('pick');
    setBubbling(false);
    setAbout(null);
    setPicked(picked?.c === c ? null : { c, as: null });
  };
  const play = (c: number, as: Play['as'], x?: number) => {
    send(x === undefined ? { c, as } : { c, as, x });
    setPicked(null);
  };
  const chooseWay = (as: Play['as'], list: number[] | null) => {
    if (!picked) return;
    if (!list) return play(picked.c, as);
    if (list.length === 1 && !(as === 't' && rankOf(picked.c) === 4)) return play(picked.c, as, list[0]);
    cue('pick');
    setPicked({ c: picked.c, as });
  };
  const tapSpot = (s: SpotView, isMine: boolean) => {
    if (bubbling && isMine && !s[2]) {
      send({ u: 'bubble', x: s[0] });
      setBubbling(false);
      return;
    }
    const x = aimAt(s);
    if (!isMine && x !== null && picked?.as) play(picked.c, picked.as, x);
  };
  /** What tapping their card would aim at: itself, or the jack on top of it. */
  const aimAt = (s: SpotView): number | null => (from !== 'table' ? null : aims.includes(s[0]) ? s[0] : aims.includes(s[1][s[1].length - 1]) ? s[1][s[1].length - 1] : null);

  // ---- The question break ----
  const breakKey = `${duo.info?.n}:${view?.t}`;
  const { asking, n: mineN, next: nextQuestion } = useBreakQuestions(phase === 'break', breakKey, view?.q?.mine ?? 0, QUESTIONS);
  const warm = duo.warm;
  useEffect(() => { if (phase === 'turn') warm(); }, [phase, warm]);

  // ---- Keys: 1 to 8 choose a card, D takes one ----
  const keys = useRef((_: KeyboardEvent) => {});
  keys.current = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || asking || over || !playing) return;
    if (/^[1-8]$/.test(e.key) && held[Number(e.key) - 1] !== undefined) tapHand(held[Number(e.key) - 1]);
    else if (e.key.toLowerCase() === 'd' && myTurn && canDraw) send({ d: 1 });
    else if (e.key === 'Escape') { setPicked(null); setBubbling(false); setAbout(null); setScrapOpen(false); } else return;
    e.preventDefault();
  };
  useEffect(() => {
    const down = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, []);

  // ---- The end ----
  const ended = useRef('');
  const told = useRef(onEnd);
  told.current = onEnd;
  useEffect(() => {
    if (!duo.end || view?.p !== 'over' || !view.won || !duo.info) return;
    const key = `${match}:${duo.end.n}:${JSON.stringify(setup)}`;
    if (ended.current === key) return;
    ended.current = key;
    const e: MatchEnd = { won: view.won, turns: Math.ceil(view.t / 2), mine: view.me.sum, theirs: view.them.sum, pearls: view.me.pearls,
      kings: view.won === 'draw' ? 0 : view[view.won].help.some(([c]) => rankOf(c) === KING) ? view[view.won].goal : 0 };
    told.current(e);
    cue(e.won === 'them' ? 'lose' : 'win');
    // Time to see the last card land.
    const t = setTimeout(() => setOver(e), 1500);
    return () => clearTimeout(t);
    // Only as a match ends: a newer picture of the same end mustn't clear the timer.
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

  // ---- What to say ----
  const canDraw = !!view && (view.deck === 0 || view.me.hand.length < MOST_HAND);
  const trick = view?.trick ?? null;
  const lastTwo = trick ? trick.twos.length : 0;
  const askMe = mine && phase === 'trick';
  const twos = (view?.me.hand ?? []).filter((c) => rankOf(c) === TWO);
  const status = !view || !playing ? '' : bubbling ? 'Tap one of your cards to put a bubble on it.'
    : phase === 'break' ? (asking ? '' : `${theirName} is still answering…`)
      : phase === 'drop' ? (mine ? 'Pick two cards to throw away.' : `${theirName} has to throw away two cards…`)
        : phase === 'turn' && mine ? (from === 'hand' ? 'Tap the card to throw away.' : from === 'table' ? 'Tap a glowing card.' : tips && view.t < 3 ? 'Your turn! Tap a card to see what it can do.' : view.me.hand.length >= MOST_HAND ? 'Your turn! Your hand is full, so play a card.' : 'Your turn! Play or take a card.')
          : phase === 'turn' ? `${theirName} is thinking…` : phase === 'seven' && !mine ? `${theirName} picks one of these…` : '';

  const table = TABLES[look.table] ?? TABLES[0];
  const picture = seaPicture(view?.sea ?? 0);
  const row = (side: 'me' | 'them', which: 'pts' | 'help') => {
    const list: { s: SpotView; ghost: boolean }[] = (view?.[side][which] ?? []).map((s) => ({ s, ghost: false }));
    for (const g of ghosts) if (g.side === side && g.row === which) list.splice(Math.min(g.at, list.length), 0, { s: [g.c, [], 0], ghost: true });
    const newestC = view?.ev.length ? view.ev[view.ev.length - 1][3] : undefined;
    return list.map(({ s, ghost }) => {
      const aim = !ghost && side === 'them' && aimAt(s) !== null;
      const own = !ghost && side === 'me' && bubbling && !s[2];
      return (
        <button
          key={`${s[0]}${ghost ? 'g' : ''}`} type="button" disabled={ghost || !(aim || own)} onClick={() => tapSpot(s, side === 'me')}
          aria-label={`${cardLabel(s[0])}${which === 'help' ? `, ${RANKS[rankOf(s[0])].power}` : ''}${s[1].length ? ', stolen with a jack' : ''}${s[2] ? ', in a bubble' : ''}`}
          className={['cuttle-spot', ghost && 'cuttle-spot--gone', aim && 'cuttle-spot--aim', own && 'cuttle-spot--own', !ghost && s[0] === newestC && 'cuttle-spot--new', which === 'help' && 'cuttle-spot--help'].filter(Boolean).join(' ')}
        >
          <CardFace c={s[0]} power={which === 'help'} />
          {s[1].length > 0 && <span className="cuttle-spot__jack" aria-hidden="true">🦜{s[1].length > 1 ? s[1].length : ''}</span>}
          {s[2] === 1 && <span className="cuttle-spot__bubble" aria-hidden="true" />}
        </button>
      );
    });
  };
  const meter = (s: SideView, label: string) => (
    <span className="cuttle-meter" role="img" aria-label={`${label}: ${s.sum} of ${s.goal} points`}>
      <i style={{ width: `${Math.min(100, (s.sum / Math.max(1, s.goal)) * 100)}%` }} />
      <b>{s.sum}<small>/{s.goal}</small></b>
    </span>
  );
  /** A tap says what the power does; the button in the sheet uses it. `why`: what stops it now. */
  const power = (id: keyof typeof POWERS, emoji: string, label: string, does: string, on: boolean, can: boolean, why: string, use: () => void) => {
    const { cost } = POWERS[id];
    const pearls = view?.me.pearls ?? 0;
    const no = pearls < cost ? `You need ${cost} ${cost === 1 ? 'pearl' : 'pearls'}. Right answers win pearls.` : can ? '' : why;
    return (
      <button type="button" className={`cuttle-power${on ? ' cuttle-power--on' : ''}${no && !on ? ' cuttle-power--no' : ''}`} disabled={!myTurn} aria-pressed={on} aria-label={`${label}, ${cost} ${cost === 1 ? 'pearl' : 'pearls'}. ${does}`}
        onClick={() => { cue('pick'); setPicked(null); if (id === 'bubble' && bubbling) { setBubbling(false); setAbout(null); return; } setBubbling(false); setAbout(about?.label === label ? null : { label, does, cost, why: on ? 'It’s on!' : no, use }); }}>
        <span aria-hidden="true">{emoji}</span><b>{label}</b><i aria-hidden="true">{'●'.repeat(cost)}</i>
      </button>
    );
  };

  /** What the picked card can do, each way as a button. */
  const sheet = () => {
    if (!view || !picked || !near) return null;
    const rank = rankOf(picked.c);
    const r = RANKS[rank];
    const on = view.on.includes(rank);
    const has = (as: Play['as']) => ways.find((w) => w.as === as);
    const helper = HELPERS.includes(rank);
    const special = has(helper ? 'h' : 't');
    const why = rank === JACK ? (view.them.pts.length && view.them.help.some(([c]) => rankOf(c) === QUEEN) ? 'Their Queen guards the cards.' : 'They have no number cards to steal yet.')
      : rank === TWO ? 'Nothing to snip now. Keep it to stop a trick!' : rank === 2 ? 'The used pile is empty.' : rank === 8 ? 'They have nothing to bounce.' : 'The pack is empty.';
    if (way) {
      return (
        <section className="cuttle-sheet cuttle-sheet--aim" aria-label="Pick a card">
          <p role="status">{picked.as === 's' ? 'Tap the card to scuttle.' : from === 'hand' ? 'Tap a card in your hand to throw away.' : from === 'scrap' ? 'Pick a card to keep.' : rank === JACK ? 'Tap the card to steal.' : rank === TWO ? 'Tap the card to snip.' : 'Tap the card to bounce.'}</p>
          <button type="button" className="cuttle-btn cuttle-btn--small" onClick={() => setPicked({ c: picked.c, as: null })}>Back</button>
        </section>
      );
    }
    return (
      <section className="cuttle-sheet" aria-label={cardLabel(picked.c)}>
        <div className="cuttle-sheet__top">
          <h2>{cardName(picked.c)} {on && r.power ? r.power : r.who}</h2>
          {on && <button type="button" className="cuttle-say" onClick={() => speak(powerSay(rank), VOICE_FOLDER)} aria-label="Hear it">🔈</button>}
          <button type="button" className="cuttle-say" onClick={() => setPicked(null)} aria-label="Close">✕</button>
        </div>
        <div className="cuttle-ways">
          {rank <= TEN && <button type="button" className="cuttle-way cuttle-way--p" disabled={!choosing} onClick={() => chooseWay('p', null)}><b>+{rank + 1} {rank ? 'points' : 'point'}</b><small>Put it on the table.</small></button>}
          {rank <= TEN && has('s') && <button type="button" className="cuttle-way cuttle-way--s" onClick={() => chooseWay('s', has('s')?.aims ?? null)}><b>💥 Scuttle</b><small>{has('s')?.aims?.length === 1 ? `Sink their ${cardName(has('s')?.aims?.[0] ?? 0)}.` : 'Sink a smaller card.'}</small></button>}
          {on && r.power && <button type="button" className="cuttle-way cuttle-way--t" disabled={!choosing || !special} onClick={() => special && chooseWay(special.as, special.aims)}><b>{r.emoji} {r.power}</b><small>{choosing && !special ? why : r.does}</small></button>}
        </div>
      </section>
    );
  };

  const sevenStuck = phase === 'seven' && mine && near && held.length > 0 && held.every((c) => !waysOf(near, c).length);
  const handBtn = (c: number, i: number, list: 'hand' | 'seven') => {
    const isPicked = picked?.c === c || away.includes(c);
    const target = from === 'hand' && picked?.c !== c && list === 'hand';
    return (
      <button
        key={c} type="button" aria-label={cardLabel(c)} aria-pressed={isPicked} onClick={() => (sevenStuck && list === 'seven' ? play(c, 'x') : tapHand(c))} style={{ '--i': i } as React.CSSProperties}
        disabled={!playing || (list === 'hand' && phase === 'seven' && !target)}
        className={['cuttle-hold', isPicked && 'cuttle-hold--on', target && 'cuttle-hold--aim'].filter(Boolean).join(' ')}
      >
        <CardFace c={c} power={!!view?.on.includes(rankOf(c))} />
      </button>
    );
  };

  return (
    <div className="cuttle-match" style={{ '--ta': table.a, '--tb': table.b, ...(picture ? { backgroundImage: `linear-gradient(rgb(4 40 60 / 35%), rgb(4 40 60 / 35%)), url("${picture}")` } : {}) } as React.CSSProperties}>
      <header className={`cuttle-top${duo.friends ? ' cuttle-top--friends' : ''}`}>
        <button type="button" className="cuttle-chip" aria-label="Leave" onClick={leave}>←<span className="cuttle-top__word"> Leave</span></button>
        <p className="cuttle-status" role="status">{status || SEAS[view?.sea ?? 0].name}</p>
        {view?.s != null && playing && <span className={`cuttle-chip cuttle-clock${view.s <= 8 ? ' cuttle-clock--soon' : ''}`} aria-label={`${view.s} seconds left`}>⏱ {view.s}</span>}
        <button type="button" className="cuttle-chip" aria-pressed={soundOn} aria-label="Sound" onClick={() => setSoundOn(!soundOn)}>{soundOn ? '🔊' : '🔇'}</button>
      </header>
      {view && (
        <>
          <section className={`cuttle-player cuttle-player--them${playing && view.turn === 'them' ? ' cuttle-player--turn' : ''}`}>
            <Face rival={foe?.rival} emoji={foe?.emoji ?? '🙂'} size={44} />
            <b className="cuttle-player__name">{theirName}</b>
            {meter(view.them, theirName)}
            <span className="cuttle-pearls" aria-label={`${view.them.pearls} pearls`}><i aria-hidden="true" />{view.them.pearls}</span>
            <span className={`cuttle-theirs${view.them.hand ? ' cuttle-theirs--seen' : ''}`} role="img" aria-label={view.them.hand ? `Their cards: ${view.them.hand.map(cardLabel).join(', ')}` : `${view.them.n} cards in hand`}>
              {view.them.hand ? view.them.hand.map((c) => <CardFace key={c} c={c} />) : Array.from({ length: view.them.n }, (_, i) => <CardBack key={i} back={theirBack} />)}
            </span>
          </section>
          <div className="cuttle-table cuttle-table--them" role="group" aria-label={`${theirName}’s cards on the table`}><div>{row('them', 'help')}</div><div>{row('them', 'pts')}</div></div>
          <div className="cuttle-middle">
            <button type="button" className={`cuttle-deck${myTurn && canDraw && !picked ? ' cuttle-deck--can' : ''}`} disabled={!myTurn || !canDraw} onClick={() => send({ d: 1 })} aria-label={view.deck ? `Take a card. ${view.deck} left in the pack` : 'Pass: the pack is empty'}>
              {view.deck ? <CardBack back={look.back} /> : <span className="cuttle-deck__none">Pass</span>}
              <small>{view.deck ? (myTurn && canDraw ? 'Take one' : `${view.deck} left`) : 'Empty'}</small>
            </button>
            <p className="cuttle-log" key={log} aria-live="polite">{log}</p>
            <button type="button" className="cuttle-deck" disabled={!view.scrap.length} onClick={() => setScrapOpen(true)} aria-label={`Used pile, ${view.scrap.length} cards. Look at them`}>
              {view.scrap.length ? <CardFace c={view.scrap[view.scrap.length - 1]} /> : <span className="cuttle-deck__none">Used</span>}
              <small>{view.scrap.length} used</small>
            </button>
          </div>
          <div className="cuttle-table cuttle-table--me" role="group" aria-label="Your cards on the table"><div>{row('me', 'pts')}</div><div>{row('me', 'help')}</div></div>
          <section className={`cuttle-player cuttle-player--me${playing && view.turn === 'me' ? ' cuttle-player--turn' : ''}`}>
            <b className="cuttle-player__name">You</b>
            {meter(view.me, 'You')}
            <span className="cuttle-pearls" aria-label={`${view.me.pearls} pearls`}><i aria-hidden="true" />{view.me.pearls}</span>
            <span className="cuttle-powers">
              {power('extra', '🎴', 'Extra', 'Take a card and still have your turn.', false, !view.extra && view.deck > 0 && view.me.hand.length < MOST_HAND, view.extra ? 'Once a turn is the most.' : view.deck ? 'Your hand is full.' : 'The pack is empty.', () => send({ u: 'extra' }))}
              {power('peek', '👀', 'Peek', 'See their cards until your turn ends.', view.peek, !view.them.hand, 'You can see their cards now.', () => send({ u: 'peek' }))}
              {power('bubble', '🫧', 'Bubble', 'Saves one of your cards on the table, then pops.', bubbling, [...view.me.pts, ...view.me.help].some((s) => !s[2]), 'Put a card on the table first.', () => setBubbling(true))}
            </span>
          </section>
          <footer className="cuttle-hand" role="group" aria-label="Your cards" style={{ '--n': Math.max(5, view.me.hand.length) } as React.CSSProperties}>
            {view.me.hand.map((c, i) => handBtn(c, i, 'hand'))}
          </footer>
        </>
      )}
      {about && myTurn && !picked && (
        <section className="cuttle-sheet" aria-label={about.label}>
          <div className="cuttle-sheet__top">
            <h2>{about.label}</h2>
            <button type="button" className="cuttle-say" onClick={() => setAbout(null)} aria-label="Close">✕</button>
          </div>
          <p role="status">{about.does} {about.why && <b>{about.why}</b>}</p>
          <div className="cuttle-row"><button type="button" className="cuttle-btn cuttle-btn--main cuttle-btn--small" disabled={!!about.why} onClick={() => { about.use(); setAbout(null); }}>Use {about.cost} {about.cost === 1 ? 'pearl' : 'pearls'}</button></div>
        </section>
      )}
      {picked && phase !== 'drop' && !askMe && sheet()}
      {phase === 'drop' && mine && (
        <section className="cuttle-sheet cuttle-sheet--aim" aria-label="Throw away two cards">
          <p>Throw away two cards.</p>
          <button type="button" className="cuttle-btn cuttle-btn--main cuttle-btn--small" disabled={away.length < 2} onClick={() => send({ g: away })}>Throw away</button>
        </section>
      )}
      {phase === 'seven' && view?.seven && !way && (
        <div className={`cuttle-show${picked ? ' cuttle-show--up' : ''}`}>
          <section className="cuttle-show__box">
            <h2>🐚 Magic Shell</h2>
            <p>{!mine ? `${theirName} plays one of these.` : sevenStuck ? 'Neither can be played. Tap one to throw away.' : 'Tap the one to play now.'}</p>
            <div className="cuttle-show__cards">{mine ? view.seven.map((c, i) => handBtn(c, i, 'seven')) : view.seven.map((c) => <CardFace key={c} c={c} power />)}</div>
          </section>
        </div>
      )}
      {phase === 'trick' && trick && view && (
        <div className="cuttle-show" key={`${trick.play.c}:${lastTwo}`}>
          <section className="cuttle-show__box" role={askMe ? 'dialog' : undefined} aria-label="A trick">
            <h2>{trick.mine ? 'You play' : `${theirName} plays`} {RANKS[rankOf(trick.play.c)].power}!</h2>
            <div className="cuttle-show__cards">
              <CardFace c={trick.play.c} power />
              {trick.twos.map((c, i) => <span key={c} className="cuttle-show__snip" style={{ zIndex: i + 1 }}><CardFace c={c} power /></span>)}
              {trick.play.x !== undefined && lastTwo === 0 && rankOf(trick.play.c) !== 4 && <><span className="cuttle-show__arrow" aria-hidden="true">➜</span><CardFace c={trick.play.x} /></>}
            </div>
            <p>{lastTwo % 2 ? `${(lastTwo % 2 === 1) === trick.mine ? theirName : 'You'} snipped it!` : lastTwo ? 'Snipped the snip!' : trick.mine ? '' : sayTo(trick.play)}</p>
            {askMe && (
              <div className="cuttle-row">
                <button type="button" className="cuttle-btn" onClick={() => send({ ok: 1 })}>Let it happen</button>
                <button type="button" className="cuttle-btn cuttle-btn--main" onClick={() => send({ two: twos[0] })}>🦀 Snip it with {cardName(twos[0] ?? 1)}</button>
              </div>
            )}
          </section>
        </div>
      )}
      {(scrapOpen || from === 'scrap') && view && (
        <div className="cuttle-cover" onClick={() => { setScrapOpen(false); if (from === 'scrap' && picked) setPicked({ c: picked.c, as: null }); }}>
          <section className="cuttle-panelcard cuttle-panelcard--wide" role="dialog" aria-modal="true" aria-label="Used pile" onClick={(e) => e.stopPropagation()}>
            <h2>{from === 'scrap' ? '🎣 Pick a card to keep' : 'Used cards'}</h2>
            <div className="cuttle-pile">
              {[...view.scrap].sort((a, b) => rankOf(a) - rankOf(b) || a - b).map((c) => (from === 'scrap' && picked
                ? <button key={c} type="button" className="cuttle-hold" aria-label={cardLabel(c)} onClick={() => play(picked.c, 't', c)}><CardFace c={c} power={view.on.includes(rankOf(c))} /></button>
                : <CardFace key={c} c={c} />))}
            </div>
            <div className="cuttle-row"><button type="button" className="cuttle-btn" onClick={() => { setScrapOpen(false); if (from === 'scrap' && picked) setPicked({ c: picked.c, as: null }); }}>{from === 'scrap' ? 'Back' : 'Close'}</button></div>
          </section>
        </div>
      )}
      <DuoNotice duo={duo} />
      {asking && (
        <DuoQuestion
          key={`${breakKey}:${mineN}`} duo={duo} game="cuttle" activity="pearls" title="Win pearls!"
          note={`Question ${mineN + 1} of ${QUESTIONS}`} reward={mineN === 0 ? '2 pearls!' : 'Pearls!'}
          onDone={(r) => { if (!r) input({ skip: 1 }); nextQuestion(); }}
        />
      )}
      {duo.friends && <DuoCheers duo={duo} />}
      {over && view?.p === 'over' && (
        <div className="cuttle-over">
          {duo.friends ? (
            <section className="cuttle-panelcard" role="dialog" aria-labelledby="cuttle-over">
              <h2 id="cuttle-over">{over.won === 'me' ? '🎉 You win!' : over.won === 'draw' ? '🤝 A draw!' : `${theirName} wins!`}</h2>
              <p>{endWords(over, theirName)}</p>
              <DuoAgain duo={duo} onLeave={leave} />
            </section>
          ) : end?.(over, duo.again, duo)}
        </div>
      )}
      {duo.friends && <DuoWait duo={duo} pick={look} title="Cuttle Cove" onLeave={leave} />}
    </div>
  );
}

/** What a trick played at me is about to do. */
function sayTo(p: Play): string {
  const x = p.x === undefined ? '' : cardName(p.x);
  return ['It washes away every number card!', `It snips your ${x}!`, `It fishes out ${x}.`, 'You will have to throw away two cards!', 'It swaps a card for three new ones.', 'It washes away every helper card!', 'It plays a card from the top of the pack.', '', `It bounces your ${x} back to the pack!`][rankOf(p.c)] ?? '';
}
/** How a match ended, in a sentence. */
export function endWords(e: MatchEnd, name: string): string {
  if (e.won === 'draw') return 'No cards left and nobody got there. So close!';
  if (e.won === 'me') return `You got to ${e.mine} points in ${e.turns} turns. ${name} had ${e.theirs}.`;
  return `${name} got to ${e.theirs} points${e.kings ? `, and only needed ${e.kings} with a King` : ''}. You had ${e.mine}.`;
}
