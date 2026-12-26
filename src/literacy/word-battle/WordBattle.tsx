/**
 * Word Battle: make words from 16 letter tiles to beat monsters. Words with the land's letter team hit twice as hard, and a
 * boss is only gone once you hear its word and spell it. A try-out for teachers: it is kept on this device only.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../../auth/AuthContext';
import { MuteButton } from '../../components/MuteButton';
import { PhoneFullScreenButton } from '../../components/PhoneKit';
import { playSound, type GameSound } from '../../games/sounds';
import { useKeepAwake } from '../../lib/keepAwake';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { artFor, Beast } from './Beast';
import { heroById, HEROES, LANDS, monsterById, powerById } from './content';
import { loadDictionary, type Dictionary } from './dictionary';
import {
  attack, FIGHTS, finishBoss, foeOf, freeTiles, goEndless, hint, hitFor, isBossFight, landOf, LEVELS, newBattle, nextMove, pickPower, shuffle, spelled, teamOf, tilesFor, whyNot,
  type Battle, type Level, type Turn,
} from './engine';
import { readBattle, readBests, saveBattle } from './record';
import { finishLine, TEAMS } from './teams';
import './wordBattle.css';

const CLIPS = `${import.meta.env.BASE_URL}voice/word-battle/`;

export function WordBattle() {
  useKeepAwake();
  const me = useAuth().profile?.id ?? '';
  const { soundOn } = useSound();
  const sound = useCallback((name: GameSound) => { if (soundOn) playSound(name); }, [soundOn]);
  const [dictionary, setDictionary] = useState<Dictionary | null>(null);
  const [failed, setFailed] = useState(false);
  const [battle, setBattle] = useState<Battle | null>(null);

  const load = useCallback(() => {
    setFailed(false);
    loadDictionary().then(setDictionary, () => setFailed(true));
  }, []);
  useEffect(load, [load]);
  useEffect(() => () => stopSpeaking(), []);

  const save = useCallback((next: Battle) => {
    setBattle(next);
    saveBattle(me, next);
  }, [me]);

  if (!battle || !dictionary) {
    return (
      <Shell land={0}>
        <Home
          me={me}
          ready={dictionary !== null}
          failed={failed}
          onRetry={load}
          onStart={(hero, level, team) => {
            if (!dictionary) return;
            sound('flash');
            save(newBattle(Math.floor(Math.random() * 2 ** 31), hero, dictionary, level, team));
          }}
          onCarryOn={setBattle}
        />
      </Shell>
    );
  }
  const leave = () => {
    stopSpeaking();
    setBattle(null);
  };
  return (
    <Shell land={landOf(battle.fight)} fight={battle.fight} onHome={leave}>
      {(battle.phase === 'fight' || battle.phase === 'finish') && <Fight key={battle.fight} battle={battle} dictionary={dictionary} sound={sound} onChange={save} />}
      {battle.phase === 'pick' && (
        <Pick
          battle={battle}
          onPick={(id) => {
            sound('chest');
            save(pickPower(battle, id, dictionary));
          }}
        />
      )}
      {battle.phase === 'won' && <End battle={battle} won onEndless={() => save(goEndless(battle))} onHome={leave} />}
      {battle.phase === 'lost' && <End battle={battle} onHome={leave} />}
    </Shell>
  );
}

function Shell({ land, fight, onHome, children }: { land: number; fight?: number; onHome?: () => void; children: ReactNode }) {
  const scene = artFor(`land-${LANDS[land].id}`);
  return (
    <div className={`wb wb--${LANDS[land].id}`} style={scene ? ({ '--wb-scene': `url(${scene})` } as CSSProperties) : undefined}>
      <header className="wb-top">
        {onHome ? (
          <button type="button" className="wb-chip" onClick={onHome}><span aria-hidden="true">←</span> <span className="wb-chip__label">Heroes</span></button>
        ) : (
          <Link className="wb-chip" to="/literacy"><span aria-hidden="true">⌂</span> Hub</Link>
        )}
        {fight !== undefined && <Trail fight={fight} />}
        <span className="wb-top__right"><PhoneFullScreenButton className="wb-chip" /><MuteButton /></span>
      </header>
      {children}
    </div>
  );
}

/** The nine fights as dots, a bigger one for each boss. */
function Trail({ fight }: { fight: number }) {
  if (fight >= FIGHTS) return <p className="wb-trail">Endless fight {fight - FIGHTS + 1}</p>;
  return (
    <p className="wb-trail" aria-label={`Fight ${fight + 1} of ${FIGHTS}`}>
      {Array.from({ length: FIGHTS }, (_, i) => (
        <span key={i} aria-hidden="true" className={`wb-dot${isBossFight(i) ? ' wb-dot--boss' : ''}${i < fight ? ' wb-dot--done' : ''}${i === fight ? ' wb-dot--now' : ''}`} />
      ))}
    </p>
  );
}

function Home({ me, ready, failed, onRetry, onStart, onCarryOn }: {
  me: string;
  ready: boolean;
  failed: boolean;
  onRetry: () => void;
  onStart: (hero: string, level: Level, team?: string) => void;
  onCarryOn: (battle: Battle) => void;
}) {
  const [hero, setHero] = useState(HEROES[0].id);
  const [level, setLevel] = useState<Level>('easy');
  const [team, setTeam] = useState('');
  const bests = readBests(me);
  const saved = readBattle(me);
  return (
    <main className="wb-home">
      <h1>Word Battle</h1>
      <p className="wb-home__line">Make words from the letters. Big words hit hard. Beat nine monsters to save the land!</p>
      {failed && <p className="wb-note" role="alert">The word list didn’t load. <button type="button" className="wb-btn" onClick={onRetry}>Try again</button></p>}
      {saved && ready && (
        <button type="button" className="wb-btn wb-btn--gold" onClick={() => onCarryOn(saved)}>
          Carry on: {heroById(saved.hero).name}, fight {saved.fight + 1}
        </button>
      )}
      <div className="wb-heroes" role="group" aria-label="Pick a hero">
        {HEROES.map((h) => (
          <button key={h.id} type="button" className="wb-hero" aria-pressed={hero === h.id} onClick={() => setHero(h.id)} style={{ '--hero': h.colour } as CSSProperties}>
            <Beast id={h.id} className="wb-hero__pic" />
            <strong>{h.name}{bests.crowns[h.id] && <span role="img" aria-label={`Won on ${LEVELS[bests.crowns[h.id]].name}`}> 👑</span>}</strong>
            <span>{h.line}</span>
          </button>
        ))}
      </div>
      <p className="wb-heroline">{heroById(hero).line}</p>
      <div className="wb-home__row">
        <div className="wb-levels" role="group" aria-label="How hard">
          {(Object.keys(LEVELS) as Level[]).map((l) => (
            <button key={l} type="button" className="wb-chip" aria-pressed={level === l} onClick={() => setLevel(l)}>{LEVELS[l].name}</button>
          ))}
        </div>
        <label className="wb-teampick">
          Letter team
          <select value={team} onChange={(e) => setTeam(e.target.value)}>
            <option value="">Surprise me</option>
            {TEAMS.map((t) => <option key={t.id} value={t.id}>{t.id}</option>)}
          </select>
        </label>
        <button type="button" className={`wb-btn wb-btn--big${saved ? '' : ' wb-btn--gold'}`} disabled={!ready} onClick={() => onStart(hero, level, team || undefined)}>
          {ready ? (saved ? 'New battle' : 'Battle!') : 'Getting the words…'}
        </button>
      </div>
      {bests.bestHit > 0 && (
        <p className="wb-home__bests">
          Biggest hit: <strong>{bests.bestWord}</strong> for {bests.bestHit}. Longest word: <strong>{bests.longest}</strong>. Furthest: fight {bests.furthest}.
        </p>
      )}
      <p className="wb-home__small">Based on <a href="https://github.com/dtammam/lexicell" target="_blank" rel="noreferrer">Lexicell</a> by Dean Tammam (MIT). Only kept on this device.</p>
    </main>
  );
}

function Bar({ now, max, kind, label }: { now: number; max: number; kind: 'foe' | 'hero'; label: string }) {
  return (
    <div className={`wb-bar wb-bar--${kind}`} role="img" aria-label={`${label}: ${now} of ${max} health`}>
      <span className="wb-bar__fill" style={{ width: `${Math.max(0, Math.min(100, (now / max) * 100))}%` }} />
      <span className="wb-bar__text">{now} / {max}</span>
    </div>
  );
}

interface Fx {
  id: number;
  foe?: string;
  hero?: string;
  big?: boolean;
}
const WHY = { short: 'Words need 3 letters or more.', used: 'You have used that word. Find a new one!', unknown: 'That’s not in our word book. Try another!' };

function Fight({ battle, dictionary, sound, onChange }: { battle: Battle; dictionary: Dictionary; sound: (name: GameSound) => void; onChange: (b: Battle) => void }) {
  /** What is on the screen while a turn is acted out; the real state is `battle`. */
  const [show, setShow] = useState<Battle | null>(null);
  const view = show ?? battle;
  const [picked, setPicked] = useState<number[]>([]);
  /** Letters typed on a keyboard that only the team tile could finish ("i", "ig" on the way to "igh"). */
  const [half, setHalf] = useState('');
  const [note, setNote] = useState('');
  const [fx, setFx] = useState<Fx | null>(null);
  const fxId = useRef(0);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const foe = foeOf(view);
  const team = teamOf(view);
  const word = spelled(view, picked);
  const move = nextMove(view);
  const busy = show !== null;
  const boss = Boolean(foe.boss);
  const hit = word.length >= 3 ? hitFor(view, word) : null;

  const pop = (next: Omit<Fx, 'id'>) => setFx({ ...next, id: ++fxId.current });
  const later = (ms: number, then: () => void) => { timers.current.push(window.setTimeout(then, ms)); };

  const act = (turn: Turn) => {
    setPicked([]);
    setHalf('');
    setNote('');
    onChangeQuiet(turn);
  };
  /** Shows the hit, then the monster's go. The new state is saved at the start, so leaving halfway loses nothing. */
  const onChangeQuiet = (turn: Turn) => {
    const { middle, battle: after } = turn;
    if (turn.hit) {
      setShow(middle);
      sound(turn.hit.damage >= 40 ? 'boom' : 'capture');
      pop({ foe: `${turn.hit.team ? 'Team! ' : ''}${turn.hit.damage}`, hero: turn.healed ? `+${turn.healed}` : undefined, big: turn.hit.damage >= 40 || turn.hit.team });
    } else setShow(middle);
    later(turn.hit ? 850 : 100, () => {
      setShow(after);
      if (turn.hurt || turn.extra) pop({ foe: turn.extra ? `${turn.extra}` : undefined, hero: turn.hurt ? `-${turn.hurt}` : undefined });
      if (turn.hurt) sound('knock');
      if (turn.tricked) {
        sound('zap');
        const kind = foeOf(middle).trick?.kind;
        setNote(kind === 'lock' ? 'It chained up some tiles!' : kind === 'sting' ? 'Some tiles sting now. They hurt to use.' : kind === 'scramble' ? 'It ate your letters! Here are new ones.' : 'It put up a shield.');
      }
      later(after.phase === 'fight' ? 350 : 900, () => {
        if (after.phase === 'pick' || after.phase === 'won') sound('win');
        if (after.phase === 'lost') sound('end');
        setShow(null);
        onChange(after);
      });
    });
  };

  const tap = (id: number) => {
    if (busy) return;
    sound('tap');
    setNote('');
    setHalf('');
    setPicked((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  };
  const fire = () => {
    if (busy || battle.phase !== 'fight') return;
    if (half) {
      setNote(`There is no ${half[0].toUpperCase()} tile for that.`);
      return;
    }
    const why = whyNot(battle, word, dictionary);
    if (why) {
      setNote(WHY[why]);
      sound('end');
      return;
    }
    act(attack(battle, picked, dictionary));
  };
  const rub = () => {
    setNote('');
    if (half) setHalf(half.slice(0, -1));
    else setPicked((list) => list.slice(0, -1));
  };
  const type = (letter: string) => {
    if (busy) return;
    setNote('');
    const typed = word + half + letter;
    const ids = tilesFor(battle, typed);
    if (ids) {
      setPicked(ids);
      setHalf('');
      return;
    }
    const start = half + letter;
    if (team.id.startsWith(start) && freeTiles(battle).some((t) => t.text === team.id && !picked.includes(t.id))) setHalf(start);
    else setNote(`No spare ${letter.toUpperCase()} tile.`);
  };
  const swap = () => {
    if (busy) return;
    sound('swap');
    act(shuffle(battle, dictionary));
  };
  const showHint = () => {
    if (busy) return;
    const got = hint(battle, dictionary);
    if (!got) return;
    sound('item');
    onChange(got.battle);
    setHalf('');
    setPicked(tilesFor(got.battle, got.word) ?? []);
    setNote(`Try ${got.word}.`);
  };

  const keys = useRef({ type, rub, fire });
  keys.current = { type, rub, fire };
  useEffect(() => {
    if (battle.phase !== 'fight') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[a-z]$/i.test(e.key)) keys.current.type(e.key.toLowerCase());
      else if (e.key === 'Backspace') keys.current.rub();
      else if (e.key === 'Enter') keys.current.fire();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [battle.phase]);

  if (battle.phase === 'finish' && !show) return <Finish battle={battle} dictionary={dictionary} sound={sound} onDone={onChange} />;
  return (
    <main className="wb-fight">
      <section className="wb-arena" aria-label="The fight">
        <div className={`wb-foe${boss ? ' wb-foe--boss' : ''}`}>
          <h1>{foe.name}{boss && <span className="wb-bosstag">Boss</span>}</h1>
          <Bar now={view.foe.hp} max={view.foe.max} kind="foe" label={foe.name} />
          <p className="wb-badges">
            {view.foe.poison > 0 && <span className="wb-badge wb-badge--poison">☠️ {view.foe.poison}</span>}
            {view.foe.guard > 0 && <span className="wb-badge">🛡️ {view.foe.guard}</span>}
            {foe.armour && <span className="wb-badge">Armour {foe.armour}</span>}
            {foe.regen && <span className="wb-badge">Heals {foe.regen}</span>}
            {foe.wants && <span className="wb-badge">Wants {foe.wants}+ letters</span>}
          </p>
          <div className="wb-foe__stage">
            <span key={fx?.foe ? `f${fx.id}` : 'still'} className={`wb-foe__pic${fx?.foe ? ' wb-shake' : ''}${view.foe.hp <= 0 ? ' wb-gone' : ''}`}><Beast id={foe.id} /></span>
            {fx?.foe && <span key={fx.id} className={`wb-pop${fx.big ? ' wb-pop--big' : ''}`} aria-hidden="true">{fx.foe}</span>}
          </div>
          <p className="wb-next">
            {view.foe.hp <= 0 ? 'Down it goes!' : <>Next: {move.hit ? <strong>hits you for {move.hit}</strong> : <strong>takes a breath</strong>}{move.trick && <strong> and plays a trick</strong>}</>}
          </p>
          <p className="wb-tipline">{foe.tip}</p>
        </div>
        <div className="wb-you">
          <span key={fx?.hero ? `h${fx.id}` : 'calm'} className={`wb-you__pic${fx?.hero?.startsWith('-') ? ' wb-shake' : ''}`}><Beast id={view.hero} /></span>
          <div className="wb-you__info">
            <Bar now={view.hp} max={view.maxHp} kind="hero" label={heroById(view.hero).name} />
            <p className="wb-badges">
              {view.shield > 0 && <span className="wb-badge">🛡️ {view.shield}</span>}
              {view.powers.map((id) => <span key={id} className="wb-power" role="img" aria-label={`${powerById(id).name}: ${powerById(id).line}`} title={`${powerById(id).name}: ${powerById(id).line}`}>{powerById(id).icon}</span>)}
            </p>
          </div>
          {fx?.hero && <span key={fx.id} className={`wb-pop wb-pop--you${fx.hero.startsWith('+') ? ' wb-pop--heal' : ''}`} aria-hidden="true">{fx.hero}</span>}
        </div>
      </section>
      <section className="wb-play" aria-label="Your letters">
        <p className="wb-teamline"><span className="wb-teamtag">{team.id}</span> words hit twice as hard</p>
        <div className="wb-wordrow">
          <p className={`wb-word${hit?.team ? ' wb-word--team' : ''}`}>
            {word || half ? <span>{word}<span className="wb-word__half">{half}</span></span> : <span className="wb-word__empty">Tap letters to make a word</span>}
          </p>
          <button type="button" className="wb-btn wb-delete" onClick={() => { sound('tap'); rub(); }} disabled={busy || (!word && !half)}><span aria-hidden="true">⌫</span> Delete</button>
        </div>
        <p className="wb-note" role="status">
          {note || (hit ? <>If it’s a word, it hits for <strong>{hit.damage}</strong>{hit.halved ? ' (half: too short for this one)' : ''}</> : null)}
        </p>
        <div className="wb-grid" role="group" aria-label="Letter tiles">
          {view.tiles.map((t) => {
            const at = picked.indexOf(t.id);
            const isTeam = t.text.length > 1;
            return (
              <button
                key={t.id}
                type="button"
                className={`wb-tile${isTeam ? ' wb-tile--team' : ''}${t.sting ? ' wb-tile--sting' : ''}${t.locked ? ' wb-tile--locked' : ''}`}
                aria-pressed={at >= 0}
                aria-label={`${t.text}${t.locked ? `, chained up for ${t.locked} more` : ''}${t.sting ? `, stings for ${t.sting}` : ''}`}
                disabled={busy || t.locked > 0}
                onClick={() => tap(t.id)}
              >
                {t.text}
                {t.locked > 0 && <span className="wb-tile__mark" aria-hidden="true">⛓️{t.locked}</span>}
                {t.sting > 0 && <span className="wb-tile__mark" aria-hidden="true">🔥</span>}
              </button>
            );
          })}
        </div>
        <div className="wb-buttons">
          <button type="button" className="wb-btn" onClick={swap} disabled={busy}>
            <span aria-hidden="true">🔀</span> New letters <small>{view.shuffles ? `${view.shuffles} free` : 'costs a turn'}</small>
          </button>
          <button type="button" className="wb-btn" onClick={showHint} disabled={busy || view.hints <= 0}><span aria-hidden="true">💡</span> Hint <small>{view.hints} left</small></button>
          <button type="button" className="wb-btn wb-btn--attack" onClick={fire} disabled={busy || word.length < 3}>Attack!</button>
        </div>
      </section>
    </main>
  );
}

const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

/** The boss is wobbling: hear the word, spell it, and it's gone. Our own keys, so an iPad can't offer the finished word. */
function Finish({ battle, dictionary, sound, onDone }: { battle: Battle; dictionary: Dictionary; sound: (name: GameSound) => void; onDone: (b: Battle) => void }) {
  const team = teamOf(battle);
  const target = team.words.find((w) => w.word === battle.finish?.word) ?? team.words[0];
  const again = (battle.finish?.misses ?? 0) > 0;
  const [typed, setTyped] = useState('');
  const [result, setResult] = useState<{ right: boolean; next: Battle } | null>(null);
  const say = useCallback(() => speak(finishLine(target), CLIPS), [target]);
  useEffect(() => { say(); }, [say]);

  const check = () => {
    if (!typed || result) return;
    const { battle: next, right } = finishBoss(battle, typed, dictionary);
    sound(right ? 'ultra' : 'end');
    setResult({ right, next });
  };
  const go = () => {
    stopSpeaking();
    if (result) onDone(result.next);
  };
  const keys = useRef({ check, go, done: false });
  keys.current = { check, go, done: result !== null };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Enter') (keys.current.done ? keys.current.go : keys.current.check)();
      else if (keys.current.done) return;
      else if (/^[a-z]$/i.test(e.key)) setTyped((t) => (t + e.key.toLowerCase()).slice(0, 14));
      else if (e.key === 'Backspace') setTyped((t) => t.slice(0, -1));
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const [before, after] = [target.word.slice(0, target.word.indexOf(team.id)), target.word.slice(target.word.indexOf(team.id) + team.id.length)];
  return (
    <main className="wb-finish">
      <span className={`wb-finish__pic${result?.right ? ' wb-gone' : ' wb-wobble'}`}><Beast id={battle.foe.id} /></span>
      <div className="wb-card">
        <h1>{result ? (result.right ? `${monsterById(battle.foe.id).name} is gone!` : 'Not quite') : 'Finishing spell!'}</h1>
        {result ? (
          <>
            <p className="wb-finish__word">{before}<mark>{team.id}</mark>{after}</p>
            <p>
              {result.right
                ? 'You spelled it. You get 15 health back.'
                : result.next.phase === 'fight'
                  ? 'Look at how it is spelled. The boss got up again, so knock it down and spell this word once more.'
                  : 'Look at how it is spelled. The boss has run away this time.'}
            </p>
            <button type="button" className="wb-btn wb-btn--gold" onClick={go}>Go on</button>
          </>
        ) : (
          <>
            <p>{again ? 'Here is that word again. ' : ''}Listen, then spell the word. It has <strong>{team.id}</strong> in it: {team.says}.</p>
            <button type="button" className="wb-btn" onClick={say}><span aria-hidden="true">🔊</span> Hear it again</button>
            <p className="wb-word wb-word--type" aria-label={typed ? `You have typed ${[...typed].join(' ')}` : 'Nothing typed yet'}>{typed || <span className="wb-word__empty">Spell it here</span>}</p>
            <div className="wb-keys">
              {KEY_ROWS.map((row, r) => (
                <div key={row}>
                  {[...row].map((l) => <button key={l} type="button" className="wb-key" onClick={() => { sound('tap'); setTyped((t) => (t + l).slice(0, 14)); }}>{l}</button>)}
                  {r === 2 && <button type="button" className="wb-key wb-key--wide" aria-label="Rub out" onClick={() => setTyped((t) => t.slice(0, -1))}>⌫</button>}
                </div>
              ))}
            </div>
            <button type="button" className="wb-btn wb-btn--attack" disabled={!typed} onClick={check}>Cast the spell!</button>
          </>
        )}
      </div>
    </main>
  );
}

function Pick({ battle, onPick }: { battle: Battle; onPick: (id: string | null) => void }) {
  const gold = battle.offers.some((id) => powerById(id).rank === 3);
  const next = battle.fight + 1;
  const newLand = next % 3 === 0;
  return (
    <main className="wb-pick">
      <h1>{gold ? 'A golden power!' : 'You won! Pick a power'}</h1>
      {newLand && <p className="wb-pick__land">Next stop: <strong>{LANDS[landOf(next)].name}</strong>. Its letter team is <span className="wb-teamtag">{battle.teams[landOf(next)]}</span></p>}
      <div className="wb-offers">
        {battle.offers.map((id) => {
          const power = powerById(id);
          return (
            <button key={id} type="button" className={`wb-offer wb-offer--${power.rank}`} onClick={() => onPick(id)}>
              <span className="wb-offer__icon" aria-hidden="true">{power.icon}</span>
              <strong>{power.name}</strong>
              <span>{power.line}</span>
            </button>
          );
        })}
      </div>
      {battle.offers.length === 0 && <button type="button" className="wb-btn wb-btn--gold" onClick={() => onPick(null)}>You have every power. Go on!</button>}
      <p className="wb-pick__hp">{battle.hp} of {battle.maxHp} health</p>
    </main>
  );
}

function End({ battle, won = false, onEndless, onHome }: { battle: Battle; won?: boolean; onEndless?: () => void; onHome: () => void }) {
  const { stats } = battle;
  const practise = stats.missed;
  return (
    <main className="wb-end">
      <div className="wb-card">
        <h1>{won ? 'You beat the Word Eater!' : `${monsterById(battle.foe.id).name} got you`}</h1>
        <span className="wb-end__pic"><Beast id={won ? battle.hero : battle.foe.id} /></span>
        <dl className="wb-stats">
          <div><dt>Fights won</dt><dd>{battle.fight + (won ? 1 : 0)}</dd></div>
          <div><dt>Words made</dt><dd>{stats.words}</dd></div>
          <div><dt>Team words</dt><dd>{stats.teamWords}</dd></div>
          <div><dt>Biggest hit</dt><dd>{stats.bestWord ? `${stats.bestWord} (${stats.bestHit})` : 'none yet'}</dd></div>
          <div><dt>Longest word</dt><dd>{stats.longest || 'none yet'}</dd></div>
        </dl>
        {practise.length > 0 && <p>Words to practise: <strong>{practise.join(', ')}</strong></p>}
        {won && onEndless && <button type="button" className="wb-btn wb-btn--gold wb-btn--big" onClick={onEndless}>Keep fighting: endless!</button>}
        <button type="button" className={`wb-btn${won ? '' : ' wb-btn--gold wb-btn--big'}`} onClick={onHome}>{won ? 'Finish here' : 'Try again'}</button>
      </div>
    </main>
  );
}
