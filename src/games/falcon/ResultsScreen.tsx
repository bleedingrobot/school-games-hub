/**
 * The results (docs/FALCON-PLAN.md section 1): the medal drops in, the stars count up, how much of the Swarm was popped, the
 * crates, and what opened. Everything here is the server's: it replayed the flight. A flight that limped home has no medal,
 * keeps its stars and says so kindly.
 */
import { useEffect, useRef, useState } from 'react';
import { waveOpen } from '../../../shared/falcon/collection';
import { WAVES, waveByN } from '../../../shared/falcon/waves';
import { screenUrl } from './art';
import type { FinishReply } from './api';
import { KeaFace } from './Kea';
import { MEDAL_WORD } from './MapScreen';
import { PAINTS } from '../../../shared/falcon/gear';
import { MEDAL_LINE, RESULT_LINES } from './words';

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

export function ResultsScreen({ reply, wave, gentle, maths, today, unlimited, double = false, onNext, onAgain, onHangar, onMap, talk }: {
  reply: FinishReply | null;
  wave: number;
  gentle: boolean;
  maths: boolean;
  today: string;
  unlimited: boolean;
  double?: boolean;
  onNext: (n: number) => void;
  onAgain: () => void;
  onHangar: () => void;
  onMap: () => void;
  talk?: (text: string) => void;
}) {
  const def = waveByN(wave) ?? WAVES[0];
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
    if (!reply) return talk?.(RESULT_LINES.notChecked);
    const u = reply.unlocks;
    if (reply.outcome === 'limped') return talk?.(RESULT_LINES.limped);
    talk?.(u.waveTomorrow ? RESULT_LINES.tomorrow : u.newWave ? RESULT_LINES.newWave : u.newGold ? RESULT_LINES.newGold : reply.medal ? MEDAL_LINE[reply.medal] : '');
    // Said once, as the results open.
  }, []);
  const stars = useCountUp(reply?.stars ?? 0, 600);
  const back = screenUrl('results', true);
  const style = back ? { ['--ff-back' as string]: `url(${back})` } : undefined;

  if (!reply) {
    return (
      <section className="ff-results" aria-labelledby="ff-res-h" style={style}>
        <div className="ff-results__card">
          <h2 id="ff-res-h" className="ff-h" tabIndex={-1} ref={heading}>{def.name}</h2>
          <p>{RESULT_LINES.notChecked}</p>
          <div className="ff-row">
            <button type="button" className="ff-btn ff-btn--play ff-btn--big" data-key="enter" onClick={onAgain}>Try again</button>
            <button type="button" className="ff-btn ff-btn--ghost" data-key="esc" onClick={onMap}>Map</button>
          </div>
        </div>
      </section>
    );
  }

  const { unlocks } = reply;
  const limped = reply.outcome === 'limped';
  const pct = reply.poppable > 0 ? Math.round((reply.popped / reply.poppable) * 100) : 100;
  const cratesRight = reply.crates.filter(Boolean).length;
  const nextOpen = !limped && wave < WAVES.length && waveOpen(reply.progress, wave + 1, today, unlimited, double);
  const nextWave = nextOpen ? waveByN(wave + 1) : undefined;
  return (
    <section className="ff-results" aria-labelledby="ff-res-h" style={style}>
      <div className="ff-results__rays" aria-hidden="true" />
      <div className="ff-results__card">
        <h2 id="ff-res-h" className="ff-h" tabIndex={-1} ref={heading}>
          {def.name} <span className={limped ? 'ff-results__limp' : 'ff-results__done'}>{limped ? 'Limped home' : 'cleared!'}</span>
        </h2>
        <div className="ff-results__top">
          {reply.medal ? (
            <div className={`ff-bigmedal ff-bigmedal--${reply.medal}`} role="img" aria-label={`${MEDAL_WORD[reply.medal]} medal`}>
              <span>{MEDAL_WORD[reply.medal]}</span>
            </div>
          ) : (
            <div className="ff-kea-note">
              <KeaFace size={72} />
              <p>{RESULT_LINES.limped}</p>
            </div>
          )}
          <div>
            <p className="ff-results__stars" aria-label={`${reply.stars} stars collected`}>
              <span className="ff-ico ff-ico--star" aria-hidden="true" />{stars}<small> stars</small>{gentle && <span title="Gentle mode" aria-label="Gentle mode"> 🪶</span>}
            </p>
            {unlocks.newGold && <p className="ff-party">🥇 {RESULT_LINES.newGold}</p>}
            {unlocks.newBest && !unlocks.firstClear && !unlocks.newGold && <p className="ff-party">⭐ {RESULT_LINES.newBest}</p>}
            {unlocks.bossDown && <p className="ff-party">💥 Boss beaten!</p>}
            {unlocks.bossDown && PAINTS.find((p) => p.wave === wave) && <p className="ff-party">🎨 New paint job: {PAINTS.find((p) => p.wave === wave)?.name}! Pick it in the Hangar.</p>}
            {gentle && !limped && <p className="ff-dim">Gentle mode clear. Gold needs normal mode.</p>}
          </div>
        </div>

        <div className="ff-results__cols">
          <table className="ff-table">
            <caption className="ff-sr">How the flight went</caption>
            <tbody>
              <tr><th scope="row">Swarm popped</th><td>{reply.popped} of {reply.poppable} ({pct}%)</td></tr>
              {maths && <tr><th scope="row">Crates right</th><td>{cratesRight} of {reply.crates.length}</td></tr>}
              <tr><th scope="row">Bombs used</th><td>{reply.bombsUsed}</td></tr>
              <tr><th scope="row">Shield left</th><td>{Math.round(reply.shieldLeft)}</td></tr>
              <tr className="ff-table__total"><th scope="row">Stars banked</th><td>+{unlocks.starsBanked}</td></tr>
            </tbody>
          </table>
          <div className="ff-found">
            <p className="ff-found__row">
              <span className="ff-ico ff-ico--star" aria-hidden="true" /> You have <strong>{reply.progress.stars}</strong> stars to spend
            </p>
            {unlocks.replay && !unlocks.capped && (
              <p className="ff-found__row">Replay: you keep a quarter of the stars ({unlocks.starsBanked} of {unlocks.starsEarned}). New waves pay in full.</p>
            )}
            {unlocks.capped && (
              <p className="ff-found__row"><strong>Today’s replay stars are used up</strong>, so this flight banked {unlocks.starsBanked}. They come back tomorrow, and new waves always pay in full.</p>
            )}
            {!limped && pct < 60 && <p className="ff-found__row ff-dim">Pop 60% of the Swarm for silver.</p>}
            {!limped && pct >= 60 && pct < 85 && <p className="ff-found__row ff-dim">Pop 85% and keep half your shield for gold.</p>}
          </div>
        </div>

        {(unlocks.newWave || unlocks.waveTomorrow) && (
          <div className="ff-unlocks" role="status">
            {unlocks.newWave && <p>🗺️ {RESULT_LINES.newWave}</p>}
            {unlocks.waveTomorrow && <p>🌙 {RESULT_LINES.tomorrow}</p>}
          </div>
        )}

        <div className="ff-row ff-row--end">
          {nextWave && <button type="button" className="ff-btn ff-btn--play ff-btn--big" data-key="enter" onClick={() => onNext(nextWave.n)}>Next wave: {nextWave.name}</button>}
          <button type="button" className={nextWave ? 'ff-btn' : 'ff-btn ff-btn--play ff-btn--big'} data-key={nextWave ? 'a' : 'enter'} onClick={onAgain}>{limped ? 'Try again' : 'Fly again'}</button>
          <button type="button" className="ff-btn" data-key="h" onClick={onHangar}>Hangar</button>
          <button type="button" className="ff-btn ff-btn--ghost" data-key="esc" onClick={onMap}>Map</button>
        </div>
      </div>
    </section>
  );
}
