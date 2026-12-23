/**
 * One go at a dungeon (docs/SCOUNDREL-PLAN.md): the room of cards, the hero's bar along the bottom, and what waits between rooms
 * (Stops.tsx). The rules are shared/scoundrel/rules.ts; this screen plays moves on them and shows what happened.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CHARMS, DEEP, DUNGEONS, FLOORS, HEROES, dungeonOf, type Activity } from '../../../shared/scoundrel/config';
import { suggest } from '../../../shared/scoundrel/bot';
import { attackOf, begin, bossOf, canGo, canPower, canRun, canSharpen, legal, play, pockets, replay, thump, type Card, type Happened, type State } from '../../../shared/scoundrel/rules';
import { PhoneFullScreenButton } from '../../components/PhoneKit';
import { useSound } from '../../sound';
import { speak } from '../../speech';
import { MusicButton } from '../GameMusic';
import { CardFace, Pic, cardLabel, lookOf, scene } from './Cards';
import { movesOf, type KeptGo } from './save';
import { playCue, type Cue } from './sound';
import { Stop } from './Stops';
import { VOICE_FOLDER, tipFor } from './words';

interface Float { key: number; text: string; tone: 'good' | 'bad' | 'gold' | 'big'; at: number | 'me' }
interface Ghost { key: number; card: Card; slot: number; how: 'bopped' | 'used' }
let keys = 0;

/** Keeps every card in its own place on the table while others go; new cards fill the gaps. */
function placed(slots: readonly (number | null)[], room: readonly Card[]): (number | null)[] {
  const here = room.filter((c) => c.kind !== 'boss').map((c) => c.n);
  const next = slots.map((n) => (n !== null && here.includes(n) ? n : null));
  for (const n of here) if (!next.includes(n)) { const gap = next.indexOf(null); if (gap >= 0) next[gap] = n; else next.push(n); }
  return next.slice(0, Math.max(4, here.length));
}

export function Go({ go, ask, onMove, onOver, onLeave, coach, paused }: {
  go: KeptGo;
  /** Asks a maths question. Null: no question could be had, so nothing changes. */
  ask: (a: Activity) => Promise<boolean | null>;
  onMove: (moves: string) => void;
  onOver: (s: State, moves: string) => void;
  onLeave: () => void;
  /** Point at a good move all the way through the first floor. */
  coach: boolean;
  paused: boolean;
}) {
  const [s, setS] = useState<State>(() => replay(go.setup, movesOf(go.moves)) ?? begin(go.setup));
  const moves = useRef(movesOf(go.moves));
  const now = useRef(s);
  const [slots, setSlots] = useState(() => placed([null, null, null, null], s.room));
  const slotsNow = useRef(slots);
  const [ghosts, setGhosts] = useState<Ghost[]>([]);
  const [floats, setFloats] = useState<Float[]>([]);
  const [line, setLine] = useState('');
  const [shake, setShake] = useState(0);
  const [hint, setHint] = useState<string | null>(null);
  const [giveUp, setGiveUp] = useState(false);
  const asking = useRef(false);
  const timers = useRef(new Set<number>());
  const { soundOn, setSoundOn } = useSound();
  const cue = useCallback((c: Cue) => { if (soundOn) playCue(c); }, [soundOn]);
  const later = useCallback((ms: number, f: () => void) => {
    const t = window.setTimeout(() => { timers.current.delete(t); f(); }, ms);
    timers.current.add(t);
  }, []);
  useEffect(() => { const all = timers.current; return () => all.forEach((t) => window.clearTimeout(t)); }, []);

  const float = useCallback((text: string, tone: Float['tone'], at: Float['at'], wait = 0) => later(wait, () => {
    const key = ++keys;
    setFloats((l) => [...l.slice(-7), { key, text, tone, at }]);
    later(1300, () => setFloats((l) => l.filter((f) => f.key !== key)));
  }), [later]);

  const show = useCallback((happened: Happened[], before: State, after: State) => {
    const at = (c: Card): Float['at'] => { const i = slotsNow.current.indexOf(c.n); return i < 0 ? 'me' : i; };
    let said = '';
    let gold = 0;
    const cues: Cue[] = [];
    for (const h of happened) {
      switch (h.t) {
        case 'bop':
          cues.push(h.hurt ? 'ouch' : h.perfect ? 'perfect' : 'bop');
          if (h.thunder) float('⚡ Thunder!', 'big', at(h.card));
          if (h.hurt) { float(`−${h.hurt} ❤️`, 'bad', 'me'); setShake(++keys); }
          said = h.why === 'smoke' ? 'It missed you in the smoke!' : h.why === 'cloak' ? 'It couldn’t see you!' : h.why === 'duck' ? 'You ducked!'
            : h.perfect ? (after.streak > 1 ? `Perfect! ${after.streak} in a row!` : 'Perfect bop!') : `${lookOf(before, h.card).name} scampers off.`;
          float(h.perfect ? 'Perfect!' : h.hurt ? 'Bop!' : 'Missed you!', h.hurt ? 'big' : 'good', at(h.card));
          break;
        case 'boss': cues.push('perfect'); float(`${h.thunder ? '⚡ ' : ''}−${h.attack}`, 'big', -1); said = h.left ? `${h.left} to go!` : ''; break;
        case 'thump': cues.push('thump'); float(`Thump! −${h.hurt} ❤️`, 'bad', 'me'); setShake(++keys); said = `${bossOf(before).boss.name} calls for help. Thump!`; break;
        case 'broke': cues.push('broke'); float('Snap!', 'bad', 'me', 250); if (!said) said = 'Your weapon broke.'; break;
        case 'heal': cues.push('heal'); float(`+${h.n} ❤️`, 'good', 'me', 150); break;
        case 'hurt': cues.push('ouch'); float(`−${h.n} ❤️`, 'bad', 'me'); setShake(++keys); break;
        case 'poured': said = 'You’re full! You pour that one away.'; break;
        case 'gold': gold += h.n; break;
        case 'weapon': cues.push('weapon'); said = 'A new weapon!'; break;
        case 'special': cues.push('magic'); break;
        case 'swept': cues.push('magic'); said = `${lookOf(before, h.card).name} is gone!`; break;
        case 'charm': cues.push('charm'); float(`${CHARMS[h.id].emoji} ${CHARMS[h.id].name}!`, 'big', 'me'); said = CHARMS[h.id].about; break;
        case 'say': said = h.text; break;
        case 'power': cues.push('magic'); break;
        case 'deal': cues.push('deal'); break;
        case 'ran': cues.push('run'); said = 'You leg it!'; break;
        case 'bossdown': cues.push('win'); said = `${bossOf(before).boss.name} gives up!`; break;
        case 'phoenix': cues.push('charm'); float('🦅 Back up!', 'big', 'me'); said = 'The Phoenix Feather picks you up!'; break;
        case 'won': cues.push('win'); break;
        case 'lost': case 'down': cues.push('lose'); break;
        default: break;
      }
    }
    if (gold) float(`+${gold} 🪙`, 'gold', 'me', 350);
    [...new Set(cues)].slice(0, 3).forEach((c, i) => later(i * 160, () => cue(c)));
    setLine(said || (after.phase === 'room' && happened.some((h) => h.t === 'cleared') ? 'On you sneak…' : ''));
  }, [cue, float, later]);

  const move = useCallback((m: string) => {
    const before = now.current;
    if (!legal(before).includes(m) && m !== 'g') { cue('no'); return; }
    const { state, happened } = play(before, m);
    moves.current = [...moves.current, m];
    setHint(null);
    // Cards that have left the table fly off from where they were.
    const left = before.room.filter((c) => c.kind !== 'boss' && !state.room.some((x) => x.n === c.n));
    const gone = left.map((card): Ghost => ({ key: ++keys, card, slot: slotsNow.current.indexOf(card.n), how: card.kind === 'monster' && m !== 'r' && m !== 'n' ? 'bopped' : 'used' }));
    if (gone.length) {
      setGhosts((l) => [...l, ...gone]);
      later(480, () => setGhosts((l) => l.filter((g) => !gone.includes(g))));
    }
    show(happened, before, state);
    now.current = state;
    slotsNow.current = placed(slotsNow.current, state.room);
    setSlots(slotsNow.current);
    setS(state);
    const text = moves.current.join(' ');
    if (state.phase === 'won' || state.phase === 'lost') later(state.phase === 'won' ? 900 : 700, () => onOver(state, text));
    else onMove(text);
  }, [cue, later, onMove, onOver, show]);

  /** A move that needs a right answer first. */
  const maths = useCallback(async (a: Activity, right: string, wrong: string) => {
    if (asking.current) return;
    asking.current = true;
    const r = await ask(a);
    asking.current = false;
    if (r !== null) move(r ? right : wrong);
  }, [ask, move]);

  // The coach on the first floor: always pointing at a good move.
  const coached = useMemo(() => {
    if (!coach || s.phase !== 'room') return null;
    const weapon = s.weapon ? -1 : s.room.findIndex((c) => c.kind === 'weapon');
    return weapon >= 0 ? `c${weapon}` : suggest(s, () => false, 5);
  }, [coach, s]);
  const point = hint ?? coached;
  const boss = s.room[0]?.kind === 'boss' ? s.room[0] : null;
  const { boss: bossIs } = bossOf(s);
  const fight = !!boss;
  const says = useRef(false);
  useEffect(() => {
    if (fight && !says.current) { setLine(`“${bossIs.says}”`); if (soundOn) speak(bossIs.says, VOICE_FOLDER); }
    says.current = fight;
  }, [fight, bossIs, soundOn]);

  const hero = HEROES[s.setup.hero];
  const floor = s.setup.floor;
  const place = s.setup.mode === 'floor' ? dungeonOf(floor) : s.setup.mode === 'deep' ? DUNGEONS[s.bosses % 6] : DUNGEONS[0];
  const backdrop = scene('dungeons', place.id);
  const total = s.setup.mode === 'floor' ? FLOORS[floor - 1].rooms + (FLOORS[floor - 1].boss ? 1 : 0) : 0;
  const where = s.setup.mode === 'floor' ? `Floor ${floor} · room ${Math.min(total, s.cleared + 1)} of ${total}`
    : s.setup.mode === 'deep' ? `The Deep · room ${s.cleared + 1}` : `Daily deck · ${s.deck.length + s.room.filter((c) => c.kind !== 'boss').length} cards left`;
  const roomIndex = (n: number) => s.room.findIndex((c) => c.n === n);
  const free = s.pocket.length < pockets(s);
  const attack = attackOf(s);
  const next = canGo(s);
  const canStone = canSharpen(s);
  const marks = [s.smoke && '💨', s.swing && '💪', s.sauce > 0 && `🌶️${s.sauce}`, s.sneak && '👣', s.dance > 0 && `💃${s.dance}`, s.rage > 0 && `📣${s.rage}`].filter(Boolean);
  const peek = s.charms.some((c) => CHARMS[c].does.peek) ? s.deck.slice(0, 3) : [];

  return (
    <div className="scn-go" style={{ backgroundColor: place.dark, ...(backdrop ? { backgroundImage: `linear-gradient(rgb(18 14 44 / 45%), rgb(18 14 44 / 62%)), url("${backdrop}")` } : {}) }}>
      <header className="scn-top">
        <button type="button" className="scn-chip" onClick={onLeave}><span aria-hidden="true">🗺️</span> Map</button>
        <span className="scn-where">{where}</span>
        <span className="scn-top__btns">
          <button type="button" className="scn-chip" aria-pressed={soundOn} aria-label="Sound" onClick={() => setSoundOn(!soundOn)}>{soundOn ? '🔊' : '🔇'}</button>
          <MusicButton className="scn-chip" />
          <PhoneFullScreenButton className="scn-chip" />
          <button type="button" className="scn-chip" disabled={s.phase !== 'room'} aria-label="Show me a good move" onClick={() => { const m = suggest(now.current, () => true, 5); setHint(m === 'w0' ? 'w1' : m); setLine(tipFor(now.current, m)); cue('tap'); }}>💡</button>
          <button type="button" className="scn-chip" aria-label="Give up this go" onClick={() => setGiveUp(true)}>🏳️</button>
        </span>
      </header>

      <main className="scn-table">
        <p className="scn-line" role="status">{coached && !hint ? tipFor(s, coached) : line || (s.stage === 'tough' ? 'Watch out! This lot are extra tough.' : 'Which one first?')}</p>
        {s.phase === 'room' && (
          <div className={`scn-room${boss ? ' scn-room--boss' : ''}`}>
            {boss && (
              <button type="button" className={`scn-slot scn-boss${point === 'c0' ? ' scn-point' : ''}`} disabled={!s.weapon} onClick={() => move('c0')} aria-label={cardLabel(s, boss)}>
                <CardFace s={s} card={boss} />
                <span className="scn-boss__bar" aria-hidden="true"><i style={{ width: `${(100 * boss.v) / (boss.base ?? boss.v)}%` }} /></span>
                <span className="scn-floats">{floats.filter((f) => f.at === -1).map((f) => <b key={f.key} className={`scn-float scn-float--${f.tone}`}>{f.text}</b>)}</span>
              </button>
            )}
            <div className="scn-cards">
              {slots.map((n, slot) => {
                const i = n === null ? -1 : roomIndex(n);
                const card = i < 0 ? null : s.room[i];
                return (
                  <div key={slot} className="scn-slot">
                    {card && (
                      <button key={card.n} type="button" className={`scn-tap${point === `c${i}` ? ' scn-point' : ''}`} style={{ animationDelay: `${slot * 70}ms` }} onClick={() => move(`c${i}`)} aria-label={cardLabel(s, card)}>
                        <CardFace s={s} card={card} />
                      </button>
                    )}
                    {card && card.kind !== 'monster' && free && (
                      <button type="button" className={`scn-keep${point === `h${i}` ? ' scn-point' : ''}`} onClick={() => { move(`h${i}`); cue('tap'); }} aria-label={`Put ${lookOf(s, card).name} in your pocket`}>👜</button>
                    )}
                    {ghosts.filter((g) => g.slot === slot).map((g) => <span key={g.key} className={`scn-ghost scn-ghost--${g.how}`} aria-hidden="true"><CardFace s={s} card={g.card} /></span>)}
                    <span className="scn-floats">{floats.filter((f) => f.at === slot).map((f) => <b key={f.key} className={`scn-float scn-float--${f.tone}`}>{f.text}</b>)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {s.phase === 'room' && (
          <div className="scn-moves">
            {peek.length > 0 && <span className="scn-peek" aria-label="Next cards">🗺️ {peek.map((c) => `${lookOf(s, c).emoji}${c.kind === 'special' ? '' : c.v}`).join(' ')}</span>}
            {hero.power && <button type="button" className={`scn-btn${point === 'a' ? ' scn-point' : ''}`} disabled={!canPower(s)} onClick={() => move('a')} title={hero.power.about}>{hero.power.emoji} {hero.power.name}{s.wait > 0 ? ` (${s.wait})` : ''}</button>}
            {!s.touched && !fight && <button type="button" className={`scn-btn${point === 'r' ? ' scn-point' : ''}`} disabled={!canRun(s)} onClick={() => move('r')}>💨 Run away</button>}
            {canStone && <button type="button" className={`scn-btn scn-btn--gold${point === 'w1' ? ' scn-point' : ''}`} onClick={() => void maths('sharpen', 'w1', 'w0')}>✨ Sharpen</button>}
            {(s.touched || fight) && <button type="button" className={`scn-btn scn-btn--main${point === 'n' ? ' scn-point' : ''}`} disabled={!next} onClick={() => move('n')}>{!next ? `Use ${s.touched ? Math.max(1, s.room.length - (fight ? 2 : 1)) : 1} more` : fight ? `More cards (−${thump(s)} ❤️)` : 'Sneak on ▶'}</button>}
          </div>
        )}
      </main>

      <footer className={`scn-hero${shake ? ` scn-shake-${shake % 2}` : ''}`}>
        <span className="scn-hero__face"><Pic folder="heroes" id={hero.id} emoji={hero.emoji} /></span>
        <span className="scn-hero__hearts" role="img" aria-label={`${s.hearts} of ${s.most} hearts`}>
          <b>❤️ {s.hearts}<small>/{s.most}</small></b>
          <span className="scn-bar"><i className={s.hearts <= s.most / 4 ? 'low' : undefined} style={{ width: `${(100 * s.hearts) / s.most}%` }} /></span>
          <span className="scn-hero__bits">🪙 {s.gold}{s.streak > 1 && <b className="scn-streak">🔥 {s.streak}</b>}{marks.map((m) => <span key={String(m)}>{m}</span>)}</span>
        </span>
        <span className="scn-gear">
          {s.weapon ? (
            <span className="scn-gear__weapon" role="img" aria-label={`${lookOf(s, { n: 0, kind: 'weapon', v: s.weapon.look }).name}, strength ${attack}, ${s.weapon.uses} bops left`}>
              <Pic folder="cards" id={lookOf(s, { n: 0, kind: 'weapon', v: s.weapon.look }).id} emoji={lookOf(s, { n: 0, kind: 'weapon', v: s.weapon.look }).emoji} />
              <b>{attack}</b>
              <span className="scn-pips">{s.charms.some((c) => CHARMS[c].does.forever) ? '♾️' : Array.from({ length: s.weapon.most }, (_, i) => <i key={i} className={i < s.weapon!.uses ? 'on' : undefined} />)}</span>
            </span>
          ) : <span className="scn-gear__weapon scn-gear__weapon--none">✊<small>Bare hands</small></span>}
        </span>
        <span className="scn-pockets">
          {Array.from({ length: pockets(s) }, (_, i) => {
            const c = s.pocket[i];
            return c ? (
              <button key={c.n} type="button" className={`scn-pocket${point === `p${i}` ? ' scn-point' : ''}`} disabled={s.phase !== 'room'} onClick={() => move(`p${i}`)} aria-label={`From your pocket: ${cardLabel(s, c)}`}>
                <Pic folder="cards" id={lookOf(s, c).id} emoji={lookOf(s, c).emoji} />{c.kind !== 'special' && <b>{c.v}</b>}
              </button>
            ) : <span key={i} className="scn-pocket scn-pocket--none" aria-hidden="true">👜</span>;
          })}
        </span>
        {s.charms.length > 0 && <span className="scn-charms" role="img" aria-label={`Charms: ${s.charms.map((c) => CHARMS[c].name).join(', ')}`}>{s.charms.map((c) => <span key={c} title={`${CHARMS[c].name}: ${CHARMS[c].about}`}>{CHARMS[c].emoji}</span>)}</span>}
        <span className="scn-floats scn-floats--me">{floats.filter((f) => f.at === 'me').map((f) => <b key={f.key} className={`scn-float scn-float--${f.tone}`}>{f.text}</b>)}</span>
      </footer>

      {!paused && !giveUp && <Stop key={`${s.phase}-${s.moves}`} s={s} move={move} maths={maths} said={line} nextBoss={s.setup.mode === 'floor' ? s.plan[0] === 'boss' : s.setup.mode === 'deep' && (s.cleared + 1) % DEEP.bossEvery === 0} />}
      {giveUp && (
        <div className="scn-cover">
          <section className="scn-panel" role="dialog" aria-modal="true" aria-labelledby="scn-give">
            <span className="scn-panel__big" aria-hidden="true">🏳️</span>
            <h2 id="scn-give">Give up this go?</h2>
            <p>{s.setup.mode === 'deep' ? 'You keep all your gold.' : 'You keep half your gold.'} To have a break instead, tap Map: this go will wait for you.</p>
            <div className="scn-btns">
              <button type="button" className="scn-btn" onClick={() => { setGiveUp(false); move('g'); }}>Give up</button>
              <button type="button" className="scn-btn scn-btn--main" onClick={() => setGiveUp(false)}>Keep going</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
