/**
 * The results (docs/NEONJUMP-PLAN.md sections 1 and 6): the medal slams down, the time and where every second went, the
 * items counted up one by one, the answer doors, and what opened. Everything here is the server's: it replayed the run.
 */
import { useEffect, useRef, useState } from 'react';
import { LOOKS, levelOpen } from '../../../shared/neonjump/collection';
import { BUMP_PENALTY_STEPS, DOOR_BONUS_STEPS, STATION_BONUS_STEPS, STEPS_PER_SECOND } from '../../../shared/neonjump/config';
import { levelByN, LEVELS } from '../../../shared/neonjump/levels';
import { backdropUrl } from './art';
import type { FinishReply } from './backend';
import { fmtSeconds, MEDAL_WORD } from './MapScreen';
import { factText } from './PlayScreen';
import { MEDAL_LINE, RESULT_LINES } from './words';

const secs = (steps: number) => (steps / STEPS_PER_SECOND).toFixed(1);
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Counts from 0 up to `to` over about a second (straight to it with reduced motion). */
function useCountUp(to: number, delay = 0): number {
  const [n, setN] = useState(() => (reducedMotion() ? to : 0));
  useEffect(() => {
    if (reducedMotion()) return setN(to);
    let raf = 0;
    const startAt = performance.now() + delay;
    const tick = (now: number) => {
      const k = Math.max(0, Math.min(1, (now - startAt) / 1100));
      setN(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, delay]);
  return n;
}

export function ResultsScreen({ reply, level, gentle, maths, today, unlimited, double = false, onNext, onAgain, onMap, talk }: {
  reply: FinishReply | null;
  level: number;
  gentle: boolean;
  maths: boolean;
  today: string;
  unlimited: boolean;
  double?: boolean;
  onNext: (n: number) => void;
  onAgain: () => void;
  onMap: () => void;
  talk?: (text: string) => void;
}) {
  const def = levelByN(level) ?? LEVELS[0];
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
    if (!reply) return talk?.(RESULT_LINES.notChecked);
    const u = reply.unlocks;
    talk?.(u.levelTomorrow ? RESULT_LINES.tomorrow : u.newLevel ? RESULT_LINES.newLevel : u.newGold ? RESULT_LINES.newGold : MEDAL_LINE[reply.medal]);
    // Said once, as the results open.
  }, []);
  const bits = useCountUp(reply?.items.bits ?? 0, 700);
  const back = backdropUrl(def.id, true);
  const style = back ? { ['--nj-back' as string]: `url(${back})` } : undefined;

  if (!reply) {
    return (
      <section className="nj-results" aria-labelledby="nj-res-h" style={style}>
        <div className="nj-results__card">
          <h2 id="nj-res-h" className="nj-h" tabIndex={-1} ref={heading}>{def.name}</h2>
          <p>{RESULT_LINES.notChecked}</p>
          <div className="nj-row">
            <button type="button" className="nj-btn nj-btn--play nj-btn--big" data-key="enter" onClick={onAgain}>Again</button>
            <button type="button" className="nj-btn nj-btn--ghost" data-key="esc" onClick={onMap}>Map</button>
          </div>
        </div>
      </section>
    );
  }

  const { score, unlocks, items } = reply;
  const bumps = Math.round(score.bumpSteps / BUMP_PENALTY_STEPS);
  const stations = Math.round(score.stationBonus / STATION_BONUS_STEPS);
  const doors = Math.round(score.doorBonus / DOOR_BONUS_STEPS);
  const nextOpen = level < LEVELS.length && levelOpen(reply.progress, level + 1, today, unlimited, double);
  const looks = unlocks.looks.map((id) => LOOKS.find((l) => l.id === id)?.name).filter(Boolean);
  return (
    <section className="nj-results" aria-labelledby="nj-res-h" style={style}>
      <div className="nj-results__rays" aria-hidden="true" />
      <div className="nj-results__card">
        <h2 id="nj-res-h" className="nj-h" tabIndex={-1} ref={heading}>{def.name} <span className="nj-results__done">cleared!</span></h2>
        <div className="nj-results__top">
          <div className={`nj-bigmedal nj-bigmedal--${reply.medal}`} role="img" aria-label={`${MEDAL_WORD[reply.medal]} medal`}>
            <span>{MEDAL_WORD[reply.medal]}</span>
          </div>
          <div>
            <p className="nj-results__time" aria-label={`Your time: ${fmtSeconds(score.seconds)}`}>
              {score.seconds.toFixed(1)}<small> s</small>{gentle && <span title="Gentle mode" aria-label="Gentle mode"> 🪶</span>}
            </p>
            {unlocks.newBest && !unlocks.firstFinish && <p className="nj-party">⭐ {RESULT_LINES.newBest}</p>}
            {unlocks.newGold && <p className="nj-party">🥇 {RESULT_LINES.newGold}</p>}
            {gentle && <p className="nj-dim">Gentle mode finish. Gold needs normal mode.</p>}
          </div>
        </div>

        <div className="nj-results__cols">
          <table className="nj-table">
            <caption className="nj-sr">Where your seconds went</caption>
            <tbody>
              <tr><th scope="row">Running</th><td>{secs(score.running)} s</td></tr>
              <tr><th scope="row">Bumps ({bumps} × {secs(BUMP_PENALTY_STEPS).replace('.0', '')} s)</th><td className="nj-plus">+{secs(score.bumpSteps)} s</td></tr>
              {maths && <tr><th scope="row">Stations right ({stations} × {secs(STATION_BONUS_STEPS).replace('.0', '')} s)</th><td className="nj-minus">−{secs(score.stationBonus)} s</td></tr>}
              {maths && def.n >= 3 && <tr><th scope="row">Right doors ({doors} × {secs(DOOR_BONUS_STEPS).replace('.0', '')} s)</th><td className="nj-minus">−{secs(score.doorBonus)} s</td></tr>}
              <tr className="nj-table__total"><th scope="row">Your time</th><td>{score.seconds.toFixed(1)} s</td></tr>
            </tbody>
          </table>

          <div className="nj-found" aria-label={`Found ${items.bits} of ${items.bitsOf} bits, ${items.chips.filter(Boolean).length} of ${items.chipsOf} data chips${items.gear ? ' and the golden gear' : ''}`}>
            <p className="nj-found__row"><span className="nj-ico nj-ico--bit" aria-hidden="true" /> Bits <strong>{bits}</strong><span className="nj-dim">/{items.bitsOf}</span></p>
            <p className="nj-found__row">
              <span className="nj-ico nj-ico--chip" aria-hidden="true" /> Chips
              {items.chips.map((c, i) => <span key={i} className={`nj-tick${c ? ' nj-tick--on' : ''}`} style={{ animationDelay: `${1.4 + i * 0.35}s` }} aria-hidden="true">{c ? '✓' : '·'}</span>)}
            </p>
            <p className="nj-found__row">
              <span className="nj-ico nj-ico--gear" aria-hidden="true" /> Gear
              <span className={`nj-tick${items.gear ? ' nj-tick--on nj-tick--gold' : ''}`} style={{ animationDelay: '2.5s' }} aria-hidden="true">{items.gear ? '✓' : '·'}</span>
            </p>
            {items.stomps > 0 && <p className="nj-found__row nj-dim">Drones popped: {items.stomps}</p>}
            {reply.boss && <p className="nj-found__row">{reply.boss.beaten ? '💥 Boss beaten!' : `Boss hits: ${reply.boss.hits}`}</p>}
            <p className="nj-found__row nj-dim">+{unlocks.bitsBanked} bits banked{unlocks.capped ? ' (today’s replay bits are full)' : ''}</p>
          </div>
        </div>

        {maths && reply.doors.length > 0 && (
          <div className="nj-doorlist">
            <h3 className="nj-h3">Answer doors</h3>
            <ul>
              {reply.doors.map((d, i) => {
                const ok = d.picked !== null && d.picked === d.right;
                return (
                  <li key={i} className={ok ? 'nj-doorrow nj-doorrow--ok' : 'nj-doorrow'}>
                    <span className="nj-doorrow__sum">{d.text ?? factText(d.parts, d.answer)}</span>
                    <span>{ok ? '✓ Shortcut!' : d.picked === null ? 'No door picked' : 'The long way this time'}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {(unlocks.newLevel || unlocks.levelTomorrow || looks.length > 0) && (
          <div className="nj-unlocks" role="status">
            {unlocks.newLevel && <p>🗺️ {RESULT_LINES.newLevel}</p>}
            {unlocks.levelTomorrow && <p>🌙 {RESULT_LINES.tomorrow}</p>}
            {looks.map((name) => <p key={name}>🤖 New look: <strong>{name}</strong></p>)}
          </div>
        )}

        <div className="nj-row nj-row--end">
          {nextOpen && <button type="button" className="nj-btn nj-btn--play nj-btn--big" data-key="enter" onClick={() => onNext(level + 1)}>Next level: {LEVELS[level].name}</button>}
          <button type="button" className={nextOpen ? 'nj-btn' : 'nj-btn nj-btn--play nj-btn--big'} data-key={nextOpen ? 'a' : 'enter'} onClick={onAgain}>Again</button>
          <button type="button" className="nj-btn nj-btn--ghost" data-key="esc" onClick={onMap}>Map</button>
        </div>
      </div>
    </section>
  );
}
