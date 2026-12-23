/**
 * Dungeon Scoundrel (docs/SCOUNDREL-PLAN.md): the map of dungeons and what's round it, with one go at a time played in Go.tsx.
 * This page asks the maths questions (made and marked on the server, way A), keeps the pupil's save and sends finished goes,
 * which the server plays through again to decide what they were worth.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { CHARMS, DEEP_AFTER, DUNGEONS, FLOORS, HEROES, LEVELS, MOMENTS, RULES, STAR_STREAK, VISIT_QUESTIONS, dungeonOf, type Activity } from '../../../shared/scoundrel/config';
import { dailySeed, lootOf, scoreOf, starsOf, type Setup, type State } from '../../../shared/scoundrel/rules';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { AchievementPop } from '../../achievements/AchievementPop';
import { PhoneFullScreenButton } from '../../components/PhoneKit';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { MusicButton } from '../GameMusic';
import { ScoundrelError, type FinishReply, type LoadReply, type ScoundrelBackend, type VisitReply } from './backend';
import { Pic, scene } from './Cards';
import { Go } from './Go';
import { Goals } from './Goals';
import { CharmBook, Guide, Heroes, Hideout, Ready, heroWaiting } from './Panels';
import { Keeper, readSave, type KeptGo, type ScoundrelSave } from './save';
import { OPENING, SAY_VISIT_DONE, VOICE_FOLDER, visitDone } from './words';
import './scoundrel.css';

/** A finish that can't reach the server is tried again this many times, this long apart. */
const FINISH_RETRIES = 3;
export const FINISH_RETRY_MS = 3_000;
/** A floor cleared too soon after the last go is sent again once the gap has passed. */
const TOO_SOON_MS = 15_500;

/** Sends a finished go, trying again when the server couldn't be reached (or was busy). */
export async function sendFinish(backend: ScoundrelBackend, go: KeptGo, wait = FINISH_RETRY_MS, gap = TOO_SOON_MS): Promise<FinishReply> {
  for (let tries = 0; ; tries++) {
    try {
      const r = await backend.finish(go.setup, go.moves);
      if (r.counted || !r.won || tries >= FINISH_RETRIES) return r;
      await new Promise((done) => window.setTimeout(done, gap));
    } catch (e) {
      const refused = e instanceof ScoundrelError && e.status !== undefined && e.status < 500 && e.status !== 429;
      if (refused || tries >= FINISH_RETRIES) throw e;
      await new Promise((done) => window.setTimeout(done, wait));
    }
  }
}

const shown = (q: PublicQuestion): ShownQuestion => ({
  id: q.slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels,
  maxLength: q.maxLength, input: q.input, figure: q.figure,
});
/** "6 × 7 = 42" from the question's parts, putting the answer where the question mark was. */
export function factText(parts: readonly string[], answer: number): string {
  if (!Number.isFinite(answer)) return '';
  return parts.some((p) => p.includes('?')) ? parts.map((p) => p.replace('?', String(answer))).join(' ') : `${parts.join(' ')} = ${answer}`;
}

interface Asking { activity: Activity; seed: string; question: PublicQuestion }
interface Over { setup: Setup; won: boolean; stars: number; rooms: number; score: number; loot: number; hearts: number; streak: number; hero: number; best: boolean; doubled: boolean | null; count: 'sending' | 'ok' | string }
type Panel = 'goals' | 'guide' | 'heroes' | 'hideout' | 'charms' | { ready: Pick<Setup, 'mode' | 'floor'> };
type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready' };

const STAR_BITS = [1, 2, 4] as const;
function Stars({ got, big }: { got: number; big?: boolean }) {
  return <span className={`scn-stars${big ? ' scn-stars--big' : ''}`} role="img" aria-label={`${STAR_BITS.filter((b) => got & b).length} of 3 stars`}>{STAR_BITS.map((b) => <i key={b} className={got & b ? 'on' : undefined}>★</i>)}</span>;
}
const freshSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];

/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
export function ScoundrelGame({ backend, trial = false }: { backend: ScoundrelBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [data, setData] = useState<LoadReply | null>(null);
  const [save, setSave] = useState<ScoundrelSave | null>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [playing, setPlaying] = useState<{ go: KeptGo; key: number } | null>(null);
  const [over, setOver] = useState<Over | null>(null);
  const [asking, setAsking] = useState<Asking | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [earnKey, setEarnKey] = useState<number | null>(null);
  const [answered, setAnswered] = useState(0);
  const { soundOn, setSoundOn } = useSound();
  const keeper = useRef<Keeper | null>(null);
  const visit = useRef<VisitReply | null>(null);
  const resolver = useRef<((r: boolean) => void) | null>(null);
  const marked = useRef(false);
  const plays = useRef(0);

  const flash = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => setToast((t) => (t === text ? null : t)), 3500);
  }, []);

  /** Sends a go the server hasn't counted yet. Resolves to its reply, or the words for why not. */
  const count = useCallback(async (go: KeptGo): Promise<FinishReply | string> => {
    const paid = () => keeper.current?.put((s) => ({ ...s, owed: s.owed?.moves === go.moves && s.owed.setup.seed === go.setup.seed ? null : s.owed }));
    try {
      const r = await sendFinish(backend, go);
      paid();
      setData((d) => d && { ...d, level: r.level, leftToday: r.leftToday, tallies: r.tallies });
      if (r.counted) setEarnKey((k) => (k ?? 0) + 1);
      return r;
    } catch (e) {
      // Refused (not just out of reach): no use sending it again.
      if (e instanceof ScoundrelError && e.status !== undefined && e.status < 500 && e.status !== 429) paid();
      return e instanceof ScoundrelError ? e.message : 'Dungeon Scoundrel couldn’t be reached. Your go is kept and will be counted next time.';
    }
  }, [backend]);

  const load = useCallback(async () => {
    setStatus({ kind: 'loading' });
    try {
      const d = await backend.load();
      if (!d.enabled) return setStatus({ kind: 'off' });
      const s = readSave(d.stash);
      keeper.current = new Keeper(backend, d.version, s, setSave);
      visit.current = d.visit;
      setAnswered(d.visit?.answered ?? 0);
      setSave(s);
      setData(d);
      setStatus({ kind: 'ready' });
      if (!s.guided) setPanel('guide');
      if (s.owed) void count(s.owed);
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof ScoundrelError ? e.message : 'Dungeon Scoundrel couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend, count]);
  useEffect(() => void load(), [load]);

  // Leaving the game (the hub, another tab, the iPad asleep): keep the half-finished go now.
  useEffect(() => {
    const leave = () => keeper.current?.leave();
    const hidden = () => { if (document.hidden) leave(); };
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', leave);
    return () => { document.removeEventListener('visibilitychange', hidden); window.removeEventListener('pagehide', leave); leave(); stopSpeaking(); };
  }, []);

  // ---------------------------------------------------------------- maths

  const ask = useCallback(async (activity: Activity): Promise<boolean | null> => {
    let v = visit.current;
    try {
      if (!v || v.answered >= v.questions.length) {
        v = await backend.start();
        visit.current = v;
        setAnswered(v.answered);
      }
    } catch (e) {
      flash(e instanceof ScoundrelError ? e.message : 'Dungeon Scoundrel couldn’t get a question. Try again in a moment.');
      return null;
    }
    const question = v.questions[v.answered];
    if (!question) return null;
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
      setAsking({ activity, seed: v.seed, question });
    });
  }, [backend, flash]);

  function finishAsk(right: boolean) {
    const resolve = resolver.current;
    resolver.current = null;
    setAsking(null);
    if (marked.current) { marked.current = false; setEarnKey((k) => (k ?? 0) + 1); }
    resolve?.(right);
  }

  async function mark(a: Asking, value: number, ms: number): Promise<MarkedAnswer> {
    try {
      const r = await backend.answer(a.seed, a.question.slot, value, ms, a.activity);
      const v = visit.current;
      if (!r.again) marked.current = true;
      if (v && v.seed === a.seed && !r.again) { v.answered = a.question.slot + 1; setAnswered(v.answered); }
      if (r.finished) {
        visit.current = null;
        setAnswered(0);
        flash(visitDone(r.points));
        if (soundOn) speak(SAY_VISIT_DONE, VOICE_FOLDER);
      }
      return { correct: r.correct, fact: factText(a.question.parts, r.answer), boxBefore: 0, boxAfter: 0, answer: r.answer, ...(r.correct ? { reward: MOMENTS[a.activity].reward } : {}) };
    } catch (e) {
      // Not marked (the set moved on, or no internet): it counts as not right, and a fresh set is fetched next time.
      if (e instanceof ScoundrelError && e.code === 'ended') visit.current = null;
      return { correct: false, fact: '', boxBefore: 0, boxAfter: 0 };
    }
  }

  // ---------------------------------------------------------------- a go

  const put = useCallback((f: (s: ScoundrelSave) => ScoundrelSave) => keeper.current?.put(f), []);
  const start = useCallback((mode: Setup['mode'], floor: number) => {
    const s = keeper.current?.save;
    if (!s || !data) return;
    const setup: Setup = {
      rules: RULES, mode, floor: mode === 'floor' ? floor : 0, seed: mode === 'daily' ? dailySeed(data.today) : freshSeed(),
      hero: mode === 'daily' ? 0 : s.hero, home: mode === 'daily' ? s.home.map(() => 0) : s.home,
    };
    const go = { setup, moves: '' };
    keeper.current?.put((x) => ({ ...x, go }));
    setPanel(null);
    setOver(null);
    setPlaying({ go, key: ++plays.current });
  }, [data]);
  const onMove = useCallback((moves: string) => keeper.current?.put((s) => (s.go ? { ...s, go: { ...s.go, moves } } : s), true), []);

  const onOver = useCallback((end: State, moves: string) => {
    const go = { setup: end.setup, moves };
    const loot = lootOf(end);
    const { mode } = end.setup;
    const bests = data?.tallies;
    keeper.current?.put((s) => ({ ...s, go: null, owed: go, coins: s.coins + loot, guided: true }));
    const mine: Over = {
      setup: end.setup, won: end.phase === 'won', stars: starsOf(end), rooms: end.cleared, score: scoreOf(end), loot, hearts: end.hearts, streak: end.best, hero: end.setup.hero,
      best: !!bests && ((mode === 'deep' && end.cleared > bests.deep) || (mode === 'daily' && scoreOf(end) > bests.daily)), doubled: null, count: 'sending',
    };
    setOver(mine);
    void count(go).then((r) => setOver((o) => (o && o.setup === mine.setup ? { ...o, count: typeof r === 'string' ? r : 'ok' } : o)));
  }, [count, data]);
  const double = async () => {
    const right = await ask('bonus');
    if (right === null || !over) return;
    if (right) put((s) => ({ ...s, coins: s.coins + over.loot }));
    setOver({ ...over, doubled: right });
  };

  // ---------------------------------------------------------------- the screens

  if (status.kind !== 'ready' || !data || !save) {
    return (
      <div className="scn-window scn-window--mid">
        <div className="scn-panel" role="status">
          <h1>🦊 Dungeon Scoundrel</h1>
          <p>{status.kind === 'off' ? 'Your teacher has turned Dungeon Scoundrel off for now.' : status.kind === 'failed' ? status.why : OPENING}</p>
          <div className="scn-btns">
            <a className="scn-btn" href="#/">⌂ Hub</a>
            {status.kind === 'failed' && <button type="button" className="scn-btn scn-btn--main" onClick={() => void load()}>Try again</button>}
          </div>
        </div>
      </div>
    );
  }

  const { level, leftToday, tallies } = data;
  const next = level < LEVELS ? level + 1 : null;
  const canNext = next !== null && leftToday !== 0;
  const half = save.go;
  const waiting = heroWaiting(save, level);
  const choose = (mode: Setup['mode'], floor = 0) => (save.heroes.length > 1 && mode !== 'daily') || half ? setPanel({ ready: { mode, floor } }) : start(mode, floor);
  const nameOf = (g: Pick<Setup, 'mode' | 'floor'>) => (g.mode === 'floor' ? `Floor ${g.floor}: ${dungeonOf(g.floor).name}` : g.mode === 'deep' ? 'The Deep' : 'Daily deck');
  const aboutOf = (g: Pick<Setup, 'mode' | 'floor'>) => g.mode === 'deep' ? `How far down can you get? Your best is ${tallies.deep} ${tallies.deep === 1 ? 'room' : 'rooms'}.`
    : g.mode === 'daily' ? 'One big deck, the same for the whole school today. Just the Scoundrel, with no help from your hideout.'
      : FLOORS[g.floor - 1].boss ? `${FLOORS[g.floor - 1].rooms} rooms, then ${dungeonOf(g.floor).boss.name}!` : `${FLOORS[g.floor - 1].rooms} rooms of cards.`;
  const home = () => { setPlaying(null); setOver(null); };

  return (
    <div className="scn-window">
      {playing && !over && (
        <Go key={playing.key} go={playing.go} ask={ask} onMove={onMove} onOver={onOver} onLeave={() => { keeper.current?.leave(); setSave(keeper.current?.save ?? save); setPlaying(null); }}
          coach={level === 0 && playing.go.setup.mode === 'floor'} paused={!!asking} />
      )}
      {!playing && (
        <div className="scn-map">
          <header className="scn-map__top">
            <a className="scn-chip" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
            <h1>Dungeon Scoundrel</h1>
            <span className="scn-top__btns">
              <button type="button" className="scn-chip" aria-pressed={soundOn} aria-label="Sound" onClick={() => setSoundOn(!soundOn)}>{soundOn ? '🔊' : '🔇'}</button>
              <MusicButton className="scn-chip" />
              <PhoneFullScreenButton className="scn-chip" />
              <button type="button" className="scn-chip" onClick={() => setPanel('goals')} aria-label="Goals">🏅<span className="scn-wide"> Goals</span></button>
            </span>
          </header>
          {half ? (
            <button type="button" className="scn-next" onClick={() => setPlaying({ go: half, key: ++plays.current })}>
              <Pic folder="heroes" id={HEROES[half.setup.hero].id} emoji={HEROES[half.setup.hero].emoji} className="scn-pic--round" />
              <span><small>Carry on your trip</small><b>{nameOf(half.setup)}</b></span><strong>Go ▶</strong>
            </button>
          ) : canNext && next ? (
            <button type="button" className="scn-next" onClick={() => choose('floor', next)}>
              <Pic folder="heroes" id={HEROES[save.hero].id} emoji={HEROES[save.hero].emoji} className="scn-pic--round" />
              <span><small>{FLOORS[next - 1].boss ? 'Boss floor!' : 'Next floor'}</small><b>{nameOf({ mode: 'floor', floor: next })}</b></span><strong>Go ▶</strong>
            </button>
          ) : (
            <div className="scn-rest"><span aria-hidden="true">{next ? '🌙' : '👑'}</span><p><b>{next ? `Floor ${next} opens tomorrow.` : 'You pinched it all back!'}</b> {next ? 'Today: win more stars, try the daily deck, or see how far down you can get.' : 'Can you get every star?'}</p></div>
          )}
          <div className="scn-modes">
            <button type="button" className="scn-mode" onClick={() => choose('daily')}><span aria-hidden="true">📅</span><b>Daily deck</b><small>{tallies.daily ? `Best score: ${tallies.daily}` : 'Same cards for the whole school'}</small></button>
            <button type="button" className="scn-mode" disabled={level < DEEP_AFTER} onClick={() => choose('deep')}><span aria-hidden="true">🕳️</span><b>The Deep</b><small>{level < DEEP_AFTER ? `Opens after floor ${DEEP_AFTER}` : tallies.deep ? `Best: ${tallies.deep} rooms` : 'How far down can you go?'}</small></button>
            <button type="button" className={`scn-mode${waiting > 0 ? ' scn-mode--new' : ''}`} onClick={() => setPanel('heroes')}><span aria-hidden="true">🎭</span><b>Heroes</b><small>{waiting > 0 ? `The ${HEROES[waiting].name} wants to join!` : `${save.heroes.length} of ${HEROES.length}`}</small></button>
            <button type="button" className="scn-mode" onClick={() => setPanel('hideout')}><span aria-hidden="true">🏚️</span><b>Hideout</b><small>🪙 {save.coins} to spend</small></button>
            <button type="button" className="scn-mode" onClick={() => setPanel('charms')}><span aria-hidden="true">🍀</span><b>Charm book</b><small>{tallies.charms.length} of {CHARMS.length}</small></button>
          </div>
          <ol className="scn-dungeons">
            {DUNGEONS.map((d, at) => {
              const src = scene('dungeons', d.id);
              return (
                <li key={d.id} className={at * 4 > level ? 'scn-far' : undefined} style={{ backgroundColor: d.dark, ...(src ? { backgroundImage: `linear-gradient(90deg, rgb(18 14 44 / 72%), rgb(18 14 44 / 28%)), url("${src}")` } : {}) }}>
                  <h2>{d.emoji} {d.name}</h2>
                  <div>
                    {[1, 2, 3, 4].map((n) => {
                      const f = at * 4 + n;
                      const done = f <= level;
                      const open = done || (f === next && canNext);
                      return (
                        <button key={f} type="button" className={`scn-floor${!done && open ? ' scn-floor--next' : ''}`} disabled={!open} onClick={() => choose('floor', f)} aria-label={`Floor ${f}${n === 4 ? `, ${d.boss.name}` : ''}${open ? '' : f === next ? ', tomorrow' : ', locked'}`}>
                          {n === 4 ? <Pic folder="bosses" id={d.boss.id} emoji={d.boss.emoji} className="scn-pic--round" /> : <b>{f}</b>}
                          {done ? <Stars got={tallies.floors[String(f)] ?? 1} /> : <small>{open ? 'Go!' : f === next ? 'Tomorrow' : '🔒'}</small>}
                        </button>
                      );
                    })}
                  </div>
                </li>
              );
            })}
          </ol>
          <p className="scn-set">Maths set: {answered} of {VISIT_QUESTIONS}</p>
        </div>
      )}

      {over && <OverPanel over={over} next={over.setup.mode === 'floor' && over.won && over.count === 'ok' && canNext ? next : null} coins={save.coins} onDouble={() => void double()}
        onAgain={() => start(over.setup.mode, over.setup.floor)} onNext={(f) => start('floor', f)} onHome={home} />}

      {panel === 'goals' && <Goals tallies={{ ...tallies, level }} onClose={() => setPanel(null)} onGuide={() => setPanel('guide')} />}
      {panel === 'heroes' && <Heroes save={save} level={level} ask={ask} put={put} onClose={() => setPanel(null)} />}
      {panel === 'hideout' && <Hideout save={save} ask={ask} put={put} onClose={() => setPanel(null)} />}
      {panel === 'charms' && <CharmBook found={tallies.charms} onClose={() => setPanel(null)} />}
      {panel === 'guide' && <Guide onDone={() => { setPanel(null); if (!save.guided) { put((s) => ({ ...s, guided: true })); if (level === 0 && !half) start('floor', 1); } }} />}
      {panel && typeof panel === 'object' && <Ready title={nameOf(panel.ready)} about={aboutOf(panel.ready)} save={panel.ready.mode === 'daily' ? { ...save, heroes: [0], hero: 0 } : save} put={put} half={!!half} onGo={() => start(panel.ready.mode, panel.ready.floor)} onClose={() => setPanel(null)} />}

      {earnKey !== null && !asking && (!playing || over) && (
        <div className="scn-earn">
          <AchievementPop games={['scoundrel']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['scoundrel']} watch={earnKey} off={trial} />
        </div>
      )}
      {toast && <div className="scn-toast" role="status">{toast}</div>}
      {asking && (
        <QuestionModal
          question={shown(asking.question)}
          title={MOMENTS[asking.activity].title}
          note={MOMENTS[asking.activity].line}
          spot="scoundrel"
          {...(asking.activity === 'upgrade' || asking.activity === 'hero' ? { onClose: () => finishAsk(false), closeLabel: 'Not now', closeIsSkip: false } : {})}
          onSubmit={(value, ms) => mark(asking, value, ms)}
          onDone={(res) => finishAsk(res.correct)}
        />
      )}
    </div>
  );
}

function OverPanel({ over: o, next, coins, onDouble, onAgain, onNext, onHome }: { over: Over; next: number | null; coins: number; onDouble: () => void; onAgain: () => void; onNext: (f: number) => void; onHome: () => void }) {
  const { mode, floor } = o.setup;
  const d = dungeonOf(Math.max(1, floor));
  const h = HEROES[o.hero];
  const offer = o.loot > 0 && o.doubled === null;
  const title = mode === 'floor' ? (o.won ? (FLOORS[floor - 1].boss ? `You beat ${d.boss.name}!` : `Floor ${floor} cleared!`) : 'Nearly! Home for a nap.')
    : mode === 'deep' ? `${o.rooms} ${o.rooms === 1 ? 'room' : 'rooms'} deep!` : o.won ? 'You beat the daily deck!' : 'The deck wins this time.';
  const goals = [[1, 'Clear the floor'], [2, 'Keep half your hearts'], [4, `${STAR_STREAK} perfect bops in a row`]] as const;
  return (
    <div className="scn-cover scn-cover--over">
      <section className="scn-panel" role="dialog" aria-modal="true" aria-labelledby="scn-over">
        <Pic folder="heroes" id={h.id} emoji={h.emoji} className="scn-pic--round scn-pic--big" />
        <h2 id="scn-over">{title}</h2>
        {mode === 'floor' && o.won && <><Stars got={o.stars} big /><ul className="scn-ticks">{goals.map(([b, words]) => <li key={b} className={o.stars & b ? 'on' : undefined}>{o.stars & b ? '★' : '☆'} {words}</li>)}</ul></>}
        {mode === 'daily' && <p className="scn-score">Score {o.score}</p>}
        {o.best && <p><b>That’s your best ever!</b></p>}
        <p>You got away with <b>🪙 {o.doubled ? o.loot * 2 : o.loot}</b>{o.doubled ? <b> Double loot!</b> : null}. That makes {coins}.</p>
        {o.count === 'sending' ? <p className="scn-soft">Counting your trip…</p> : o.count !== 'ok' && <p className="scn-said">{o.count}</p>}
        {offer && <button type="button" className="scn-gold" onClick={onDouble}><span aria-hidden="true">💰</span><b>Double my loot!</b><small>🪙 {o.loot} more</small></button>}
        <div className="scn-btns">
          <button type="button" className={offer ? 'scn-skip' : 'scn-btn'} onClick={onHome}>Map</button>
          <button type="button" className={offer ? 'scn-skip' : `scn-btn${next ? '' : ' scn-btn--main'}`} onClick={onAgain}>{o.won && mode === 'floor' ? 'Again' : 'Try again'}</button>
          {next !== null && <button type="button" className={offer ? 'scn-skip' : 'scn-btn scn-btn--main'} onClick={() => onNext(next)}>Floor {next} ▶</button>}
        </div>
      </section>
    </div>
  );
}
