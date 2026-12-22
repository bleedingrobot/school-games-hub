/**
 * One match on the screen (docs/BOUNDSHOT-PLAN.md): the field (scene.ts), the bars and buttons round it, the question break and
 * the result. A friend's match when `match` is a number; otherwise the computer, as `solo` says.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BATTLES, COST, MAX_CHARGE, PATCH_COST, PLACES, TANKS } from '../../../shared/boundshot/config';
import { bound, type BoundView } from '../../../shared/boundshot/duo';
import type { Gained, Stash } from '../../../shared/boundshot/road';
import type { DuoEnd, DuoRules } from '../../../shared/duo/types';
import { DuoAgain, DuoCheers, DuoNotice, DuoWait } from '../../duo/DuoBits';
import { DuoQuestion } from '../../duo/DuoQuestion';
import { useBreakQuestions } from '../../duo/useBreakQuestions';
import type { DuoBackend } from '../../duo/backend';
import { useDuoMatch } from '../../duo/useDuoMatch';
import { TankPicker } from './Garage';
import { Scene } from './scene';
import { setBoundSound, sounds } from './sounds';

const rules = bound as unknown as DuoRules;
export type Mode = { battle: number; ease: number } | 'hill' | 'friend';

export interface BattleProps {
  backend: DuoBackend;
  match: number | null;
  mode: Mode;
  stash: Stash;
  soundOn: boolean;
  onPick: (p: { tank?: number; paint?: number }) => void;
  /** Puts the finished round in the save, and says what it won. */
  onFinished: (end: DuoEnd, seat: 0 | 1) => Gained;
  onCounted: () => void;
  onLeave: () => void;
  /** On to the next battle, or the same one again (null: there is none to go to). */
  next: { label: string; go: () => void } | null;
  again: () => void;
  children?: React.ReactNode;
}

/** How far the dotted line shows: the whole way in the first battles. */
const dotsFor = (mode: Mode) => (typeof mode === 'object' && mode.battle < 3 ? [400, 150, 100][mode.battle] : 72);

/** A dialog that is really on the screen (the hidden "turn your phone" card is always in the page). */
const dialogShowing = () => [...document.querySelectorAll<HTMLElement>('[role="dialog"]')].some((d) => d.getClientRects().length > 0);

export function Battle({ backend, match, mode, stash, soundOn, onPick, onFinished, onCounted, onLeave, next, again, children }: BattleProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene | null>(null);
  const early = useRef<unknown>(null);
  const [view, setView] = useState<BoundView | null>(null);
  const [, redraw] = useState(0);
  const [rights, setRights] = useState(0);
  const [gained, setGained] = useState<{ n: number; g: Gained } | null>(null);
  const seat = useRef<0 | 1>(0);
  const go = useRef(Math.random());
  const solo = useMemo(() => {
    if (match !== null || mode === 'friend') return null;
    const setup = mode === 'hill' ? { mode: 'hill', go: go.current } : { mode: 'road', ...mode, go: go.current };
    return { rival: mode === 'hill' ? 'Rival' : BATTLES[mode.battle].rival, me: 'You', setup };
  }, [match, mode]);

  const onView = useCallback((v: unknown) => {
    early.current = v;
    scene.current?.see(v as BoundView, seat.current);
  }, []);
  const duo = useDuoMatch({ backend, rules, match, solo, onView, onCounted });
  const { info, end } = duo;
  seat.current = info?.seat ?? 0;
  const duoRef = useRef(duo);
  duoRef.current = duo;

  useEffect(() => setBoundSound(soundOn), [soundOn]);

  // The picture runs by itself; React only hears when the bars or buttons change.
  useEffect(() => {
    const s = new Scene(canvas.current as HTMLCanvasElement, {
      send: (m) => duoRef.current.input(m),
      changed: (v) => setView(v),
      ticked: () => redraw((n) => n + 1),
    });
    scene.current = s;
    (window as unknown as { __boundshot?: unknown }).__boundshot = new URLSearchParams(location.search).has('debug') ? s : undefined;
    if (early.current) s.see(early.current as BoundView, seat.current);
    let last = performance.now();
    let id = requestAnimationFrame(function run(now) {
      s.frame(now - last);
      last = now;
      id = requestAnimationFrame(run);
    });
    return () => {
      cancelAnimationFrame(id);
      scene.current = null;
    };
  }, []);
  if (scene.current) scene.current.dots = dotsFor(mode);

  // A new round starts from a clean field.
  const n = info?.n ?? 0;
  const phase = info?.phase;
  const round = useRef('');
  useEffect(() => {
    const key = `${n}:${phase === 'play'}`;
    if (phase === 'play' && round.current !== key) {
      if (round.current) {
        scene.current?.reset();
        if (early.current) scene.current?.see(early.current as BoundView, seat.current);
      }
      setRights(0);
      setView(scene.current?.shown ?? null);
      duoRef.current.warm();
    }
    if (phase) round.current = phase === 'play' ? key : `${n}`;
  }, [n, phase]);

  // Against the computer there is nobody to wait for.
  useEffect(() => {
    if (solo && phase === 'wait') duoRef.current.ready({ tank: stash.tank, paint: stash.paint });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solo, phase]);

  const done = useRef<DuoEnd | null>(null);
  useEffect(() => {
    if (!end || done.current === end || done.current?.n === end.n) return;
    done.current = end;
    setGained({ n: end.n, g: onFinished(end, seat.current) });
  }, [end, onFinished]);

  const over = view?.ph === 'over' && phase === 'over' && end !== null && end.n === n;
  const won = over && end?.winner === seat.current;
  useEffect(() => {
    if (over) (won || mode === 'hill' ? sounds.win : sounds.lose)();
  }, [over, won, mode]);

  const askKey = `${n}:${view?.k ?? 0}:${view?.n}`;
  const { asking, n: asked, next: nextQuestion } = useBreakQuestions(phase === 'play' && view?.ph === 'ask', askKey, view?.a?.[0] ?? 0);
  useEffect(() => {
    if (view?.ph !== 'ask') setRights(0);
  }, [view?.ph]);

  // ---------------------------------------------------------------- keys

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const s = scene.current;
      if (!s || e.ctrlKey || e.metaKey || e.altKey || dialogShowing()) return;
      const k = e.key.toLowerCase();
      const on = document.activeElement;
      if (k === ' ') {
        if (on instanceof HTMLButtonElement && !on.classList.contains('bsh-fire')) on.blur();
        if (!e.repeat) s.hold();
      } else if (k === 'arrowleft' || k === 'a') s.roll = -1;
      else if (k === 'arrowright' || k === 'd') s.roll = 1;
      else if (k === 'arrowup' || k === 'w') s.turn = s.angle > 90 ? -1 : 1;
      else if (k === 'arrowdown' || k === 's') s.turn = s.angle > 90 ? 1 : -1;
      else if (k === '1' || k === '2' || k === '3') choose((Number(k) - 1) as 0 | 1 | 2);
      else if (k === '4') patch();
      else if (k === 'c' || k === 'escape') change();
      else return;
      e.preventDefault();
    };
    const up = (e: KeyboardEvent) => {
      const s = scene.current;
      const k = e.key.toLowerCase();
      if (!s) return;
      if (k === ' ') { s.fire(); redraw((x) => x + 1); }
      if (['arrowleft', 'arrowright', 'a', 'd'].includes(k)) s.roll = 0;
      if (['arrowup', 'arrowdown', 'w', 's'].includes(k)) s.turn = 0;
    };
    const stop = () => scene.current?.letGo();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', stop);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', stop);
    };
  });

  const s = scene.current;
  const charge = view?.c ?? 0;
  const aim = view?.ph === 'aim' && phase === 'play';
  const locked = aim && !!s?.locked;
  function choose(slot: 0 | 1 | 2) {
    if (!s || !s.aiming || s.locked || charge < COST[slot]) return;
    s.slot = slot;
    sounds.tap();
    redraw((x) => x + 1);
  }
  function patch() {
    if (!s?.aiming || !view || view.h || charge < PATCH_COST) return;
    duo.input({ h: 1 });
  }
  function change() {
    s?.change();
    redraw((x) => x + 1);
  }
  // A shot I can't pay for any more goes back to the free one.
  if (s && charge < COST[s.slot]) s.slot = 0;

  const me = seat.current;
  const them = me === 0 ? 1 : 0;
  const tank = TANKS[view?.t[me][0] ?? stash.tank];
  const names = [0, 1].map((i) => (i === me ? 'You' : view?.r || info?.seats[i as 0 | 1].name || ''));
  const theirReady = view?.t[them][6] === 1;

  /** One line, always there: what to do now. */
  const line = !view || !aim ? '' : locked ? (theirReady ? 'Here they go!' : `Ready! ${names[them]} is still aiming.`)
    : theirReady && match !== null ? `${names[them]} is ready. Hold FIRE, then let go!`
      : view.n === 1 ? 'Drag to aim. Hold FIRE, then let go!'
        : view.n === 7 ? 'The booms are getting bigger!'
          : charge >= COST[2] && s?.slot === 0 ? `You have ${charge} ⚡. Try a Haymaker!`
            : charge >= COST[1] && s?.slot === 0 ? `You have ${charge} ⚡. Try a trick shot!` : '';

  return (
    <div className="bsh-battle">
      <canvas
        ref={canvas} className="bsh-field" aria-label="The battlefield. Drag to aim your tank."
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); s?.aimAt(e.clientX, e.clientY); }}
        onPointerMove={(e) => { if (e.buttons || e.pointerType === 'touch') s?.aimAt(e.clientX, e.clientY); }}
      />
      {view && (
        <>
          <div className="bsh-top">
            {[me, them].map((i) => (
              <div key={i} className={`bsh-health bsh-health--${i === 0 ? 'left' : 'right'}`}>
                <b>{names[i]}</b>
                <span className="bsh-bar" role="meter" aria-label={`${names[i]}: health`} aria-valuenow={s?.hp[i] ?? 0} aria-valuemin={0} aria-valuemax={view.t[i][4]}>
                  <i className={(s?.hp[i] ?? 0) < view.t[i][4] * 0.3 ? 'bsh-low' : ''} style={{ width: `${(100 * (s?.hp[i] ?? 0)) / view.t[i][4]}%` }} />
                </span>
              </div>
            ))}
            <div className="bsh-middle">
              <span className="bsh-wind" aria-label={`Wind ${Math.abs(view.w)} to the ${view.w > 0 ? 'right' : 'left'}`}>
                <span aria-hidden="true">{view.w < 0 ? '⬅' : ''} 💨 {Math.abs(view.w)} {view.w > 0 ? '➡' : ''}</span>
              </span>
              {aim && <span className={view.s <= 5 ? 'bsh-clock bsh-clock--soon' : 'bsh-clock'}>{view.s}s</span>}
              {view.k !== undefined && <span className="bsh-clock">👑 {view.k}</span>}
            </div>
          </div>
          {line && <p className="bsh-line" role="status">{line}</p>}
          {phase === 'play' && !asking && (
            <div className="bsh-pad">
              <div className="bsh-roll">
                {([-1, 1] as const).map((d) => (
                  <button
                    key={d} type="button" className="bsh-btn bsh-roll__btn" aria-label={d < 0 ? 'Roll left' : 'Roll right'} disabled={!aim || locked}
                    onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); if (s) s.roll = d; }}
                    onPointerUp={() => { if (s) s.roll = 0; }} onPointerCancel={() => { if (s) s.roll = 0; }} onContextMenu={(e) => e.preventDefault()}
                  >{d < 0 ? '◀' : '▶'}</button>
                ))}
              </div>
              <div className="bsh-shots">
                <span className="bsh-charge" aria-label={`${charge} power`}>
                  {Array.from({ length: MAX_CHARGE }, (_, i) => <i key={i} className={i < charge ? 'on' : ''} aria-hidden="true">⚡</i>)}
                </span>
                {tank.shots.map((shot, i) => (
                  <button key={shot.name} type="button" className={`bsh-shot bsh-shot--${i}${s?.slot === i ? ' bsh-shot--on' : ''}`} aria-pressed={s?.slot === i} disabled={!aim || locked || charge < COST[i]} onClick={() => choose(i as 0 | 1 | 2)}>
                    <b>{shot.name}</b><span>{COST[i] ? `${COST[i]} ⚡` : 'Free'}</span>
                  </button>
                ))}
                <button type="button" className="bsh-shot bsh-shot--patch" disabled={!aim || locked || charge < PATCH_COST || view.h === 1 || view.t[me][3] >= view.t[me][4]} onClick={patch}>
                  <b>Patch 🩹</b><span>{PATCH_COST} ⚡</span>
                </button>
              </div>
              {locked
                ? <div className="bsh-firebox"><span className="bsh-power bsh-power--none" /><button type="button" className="bsh-fire bsh-fire--change" onClick={change}>Change</button></div>
                : <FireButton scene={s} ready={aim} onFired={() => redraw((x) => x + 1)} />}
            </div>
          )}
        </>
      )}

      {phase === 'play' && view?.ph === 'ask' && !asking && <p className="bsh-waiting" role="status">⚡ {charge ? 'Loading up…' : 'Loading…'} {match !== null && 'Your friend is finishing.'}</p>}
      {asking && (
        <DuoQuestion
          key={`${askKey}:${asked}`} duo={duo} game="boundshot" activity="power" title="Power up! ⚡"
          note="Right answers give you ⚡ for bigger shots." reward={rights ? '+1 ⚡' : '+2 ⚡'} secondsLeft={Math.max(0, 30 - (view?.s ?? 0))}
          onDone={(r) => { if (r?.correct) setRights((x) => x + 1); nextQuestion(); }}
        />
      )}

      {over && end && gained?.n === end.n && (
        <div className="bsh-cover bsh-cover--clear">
          <section className="bsh-card" role="dialog" aria-modal="true" aria-labelledby="bsh-result">
            <h2 id="bsh-result">{mode === 'hill' ? `👑 You beat ${end.add?.[me].rivals ?? 0} ${end.add?.[me].rivals === 1 ? 'rival' : 'rivals'}!` : end.winner === null ? 'Double knock-out!' : won ? '🎉 You won!' : `${names[them]} won this one!`}</h2>
            {typeof mode === 'object' && won && (
              <p className="bsh-stars" aria-label={`${gained.g.stars} of 3 stars`}>{[1, 2, 3].map((x) => <span key={x} className={x <= gained.g.stars ? 'on' : ''} aria-hidden="true">★</span>)}</p>
            )}
            {typeof mode === 'object' && won && gained.g.stars < 3 && (
              <p>{(end.best?.[me].health ?? 0) < 50 ? 'Another star: keep half your health.' : `Another star: win in ${BATTLES[mode.battle].by} shots.`}</p>
            )}
            {!won && mode !== 'hill' && <p>{end.winner === null ? 'Boom! You both went at once.' : typeof mode === 'object' ? 'So close! Your rival will go a bit easier next time.' : 'Good battle! Want another go?'}</p>}
            {view?.y === 'time' && <p>Time’s up: the tank with more health wins.</p>}
            <p className="bsh-facts">
              <span>Best shot <b>{end.best?.[me].hit ?? 0}</b></span>
              <span>Bullseyes <b>{end.add?.[me].direct ?? 0}</b></span>
              {(end.add?.[me].clash ?? 0) > 0 && <span>Sky clashes <b>{end.add?.[me].clash}</b></span>}
            </p>
            {gained.g.best && <p className="bsh-new">🏅 {gained.g.best === 'hill' ? 'Your best Hill King yet!' : 'Your biggest shot yet!'}</p>}
            {gained.g.tank !== null && <p className="bsh-new">🎁 New tank: {TANKS[gained.g.tank].name}!</p>}
            {gained.g.paint !== null && <p className="bsh-new">🎨 New paint in the garage!</p>}
            {match !== null ? <DuoAgain duo={duo} onLeave={onLeave} label="Rematch!" /> : (
              <div className="bsh-row">
                <button type="button" className="bsh-btn" onClick={onLeave}>Menu</button>
                <button type="button" className={next ? 'bsh-btn' : 'bsh-btn bsh-btn--main'} onClick={again}>Play again</button>
                {next && <button type="button" className="bsh-btn bsh-btn--main" onClick={next.go}>{next.label}</button>}
              </div>
            )}
          </section>
        </div>
      )}

      <div className="bsh-corner">
        {children}
        {!over && <button type="button" className="bsh-btn bsh-btn--small" onClick={onLeave}>✕ Leave</button>}
      </div>
      <DuoNotice duo={duo} />
      <DuoCheers duo={duo} />
      {match !== null && (
        <DuoWait duo={duo} title="Pick your tank" pick={{ tank: stash.tank, paint: stash.paint }} onLeave={onLeave}>
          <TankPicker stash={stash} onPick={onPick} small />
        </DuoWait>
      )}
      {!view && match === null && <p className="bsh-waiting" role="status">Rolling out…</p>}
      <span className="bsh-place">{view ? PLACES[view.pl].name : ''}</span>
    </div>
  );
}

/** Hold for power, let go to fire. A quick tap starts the bar, and another tap stops it. */
function FireButton({ scene, ready, onFired }: { scene: Scene | null; ready: boolean; onFired: () => void }) {
  const fill = useRef<HTMLElement>(null);
  const mark = useRef<HTMLElement>(null);
  const words = useRef<HTMLSpanElement>(null);
  const pressed = useRef(0);
  useEffect(() => {
    let id = requestAnimationFrame(function run() {
      const p = scene?.power ?? null;
      if (fill.current) fill.current.style.width = `${p ?? 0}%`;
      if (words.current) words.current.textContent = p === null ? 'FIRE' : String(p);
      if (mark.current) {
        mark.current.style.left = `${scene?.last ?? 0}%`;
        mark.current.hidden = scene?.last === null;
      }
      id = requestAnimationFrame(run);
    });
    return () => cancelAnimationFrame(id);
  }, [scene]);
  const release = () => {
    if (!scene || scene.power === null) return;
    if (performance.now() - pressed.current < 220) return;
    scene.fire();
    onFired();
  };
  return (
    <div className="bsh-firebox">
      <span className="bsh-power" aria-hidden="true"><i ref={fill} /><em ref={mark} hidden /></span>
      <button
        type="button" className="bsh-fire" disabled={!ready} onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          if (scene?.power !== null) {
            scene?.fire();
            onFired();
          } else {
            pressed.current = performance.now();
            scene.hold();
          }
        }}
        onPointerUp={release}
      ><span ref={words}>FIRE</span></button>
    </div>
  );
}
