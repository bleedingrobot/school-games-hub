/**
 * The results (docs/BRAWL-PLAN.md section 1): the medal drops in, the bolts count up, the rounds, hits, combos and Supers, and
 * what opened. Everything here is the server's: it replayed the fight. A fight that was lost has no medal, keeps its bolts and
 * says so kindly.
 */
import { useEffect, useRef, useState } from 'react';
import { GOLD_HP_PCT } from '../../../shared/brawl/config';
import { champOpen, rivalOpen } from '../../../shared/brawl/collection';
import { RIVAL_PAINTS } from '../../../shared/brawl/garage';
import { RIVALS, rivalByN } from '../../../shared/brawl/rivals';
import { screenUrl } from './art';
import type { FinishReply } from './api';
import { MEDAL_WORD } from './Ladder';
import { RobotCanvas } from './RobotCanvas';
import { pupilLook, rivalLook } from './sprites';
import { SueFace } from './Sue';
import { CHAMPION_WORDS, MEDAL_LINE, RESULT_LINES } from './words';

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

export function ResultsScreen({ reply, rival, gentle, maths, today, unlimited, double = false, champion = false, onNext, onAgain, onGarage, onLadder, talk }: {
  reply: FinishReply | null;
  rival: number;
  gentle: boolean;
  maths: boolean;
  today: string;
  unlimited: boolean;
  double?: boolean;
  /** A Champion rematch. */
  champion?: boolean;
  onNext: (n: number) => void;
  onAgain: () => void;
  onGarage: () => void;
  onLadder: () => void;
  talk?: (text: string) => void;
}) {
  const def = rivalByN(rival) ?? RIVALS[0];
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
    if (!reply) return talk?.(RESULT_LINES.notChecked);
    const u = reply.unlocks;
    if (reply.outcome === 'lost') return talk?.(RESULT_LINES.lost);
    if (u.champion) return talk?.(u.newPaint ? CHAMPION_WORDS.newPaint : u.champTomorrow ? CHAMPION_WORDS.tomorrow : u.champNext ? CHAMPION_WORDS.next : CHAMPION_WORDS.win);
    talk?.(u.championDown ? RESULT_LINES.champion : u.rivalTomorrow ? RESULT_LINES.tomorrow : u.newRival ? RESULT_LINES.newRival : u.newGold ? RESULT_LINES.newGold : reply.medal ? MEDAL_LINE[reply.medal] : '');
    // Said once, as the results open.
  }, []);
  const bolts = useCountUp(reply?.bolts ?? 0, 600);
  const back = screenUrl('results', true);
  const style = back ? { ['--bb-back' as string]: `url(${back})` } : undefined;
  const mine = pupilLook(reply?.progress.gear.paint ?? 'orange', reply?.progress.gear.top ?? null);

  if (!reply) {
    return (
      <section className="bb-results" aria-labelledby="bb-res-h" style={style}>
        <div className="bb-results__card">
          <h2 id="bb-res-h" className="bb-h" tabIndex={-1} ref={heading}>{def.name}</h2>
          <p>{RESULT_LINES.notChecked}</p>
          <div className="bb-row">
            <button type="button" className="bb-btn bb-btn--play bb-btn--big" data-key="enter" onClick={onAgain}>Try again</button>
            <button type="button" className="bb-btn bb-btn--ghost" data-key="esc" onClick={onLadder}>Ladder</button>
          </div>
        </div>
      </section>
    );
  }

  const { unlocks } = reply;
  const lost = reply.outcome === 'lost';
  const nextOpen = !lost && rival < RIVALS.length
    && (champion ? champOpen(reply.progress, rival + 1, today, unlimited, double) : rivalOpen(reply.progress, rival + 1, today, unlimited, double));
  const paint = unlocks.newPaint ? RIVAL_PAINTS.find((p) => p.id === unlocks.newPaint) : undefined;
  const nextRival = nextOpen ? rivalByN(rival + 1) : undefined;
  const supersRight = reply.supers.filter(Boolean).length;
  return (
    <section className="bb-results" aria-labelledby="bb-res-h" style={style}>
      <div className="bb-results__rays" aria-hidden="true" />
      <div className="bb-results__card">
        <h2 id="bb-res-h" className="bb-h" tabIndex={-1} ref={heading}>
          {champion && '👑 '}{def.name} <span className={lost ? 'bb-results__lost' : 'bb-results__won'}>{lost ? 'won this one' : champion ? CHAMPION_WORDS.win : 'powered down!'}</span>
        </h2>
        <div className="bb-results__top">
          <div className="bb-results__robots" aria-hidden="true">
            <RobotCanvas look={mine} width={110} height={140} anim={lost ? 'ko' : 'win'} still={lost} />
            <RobotCanvas look={rivalLook(def.n, champion)} width={110} height={140} face={-1} anim={lost ? 'win' : 'ko'} still />
          </div>
          {reply.medal ? (
            <div className={`bb-bigmedal bb-bigmedal--${reply.medal}`} role="img" aria-label={`${MEDAL_WORD[reply.medal]} medal`}>
              <span>{MEDAL_WORD[reply.medal]}</span>
            </div>
          ) : (
            <div className="bb-sue-note">
              <SueFace size={64} />
              <p>{lost ? RESULT_LINES.lost : 'No medal this time.'}</p>
            </div>
          )}
          <div>
            <p className="bb-results__bolts" aria-label={`${reply.bolts} bolts collected`}>
              <span className="bb-ico bb-ico--bolt" aria-hidden="true" />{bolts}<small> bolts</small>{gentle && <span title="Gentle mode" aria-label="Gentle mode"> 🪶</span>}
            </p>
            {unlocks.newGold && <p className="bb-party">🥇 {RESULT_LINES.newGold}</p>}
            {unlocks.newMedal && !unlocks.firstWin && !unlocks.newGold && <p className="bb-party">⭐ {RESULT_LINES.newMedal}</p>}
            {unlocks.championDown && <p className="bb-party">👑 {RESULT_LINES.champion}</p>}
            {paint && <p className="bb-party">🎨 {CHAMPION_WORDS.newPaint} <strong>{paint.name}</strong></p>}
            {unlocks.champNext && nextRival && <p className="bb-party">🔓 {CHAMPION_WORDS.next}</p>}
            {unlocks.champTomorrow && <p className="bb-party">🌙 {CHAMPION_WORDS.tomorrow}</p>}
            {unlocks.newRival && nextRival && <p className="bb-party">🔓 {RESULT_LINES.newRival} {nextRival.name}.</p>}
            {unlocks.rivalTomorrow && <p className="bb-party">🌙 {RESULT_LINES.tomorrow}</p>}
            {gentle && !lost && <p className="bb-dim">Gentle mode win. Gold needs normal mode.</p>}
          </div>
        </div>

        <div className="bb-results__cols">
          <table className="bb-table">
            <caption className="bb-sr">How the fight went</caption>
            <tbody>
              <tr><th scope="row">Rounds</th><td>{reply.roundsWon} won, {reply.roundsLost} lost</td></tr>
              <tr><th scope="row">Hits landed</th><td>{reply.hitsLanded}</td></tr>
              <tr><th scope="row">Best combo</th><td>{reply.bestCombo}</td></tr>
              {maths && <tr><th scope="row">Supers right</th><td>{supersRight} of {reply.supers.length}</td></tr>}
              <tr className="bb-table__total"><th scope="row">Bolts banked</th><td>+{unlocks.boltsBanked}</td></tr>
            </tbody>
          </table>
          <div className="bb-found">
            <p className="bb-found__row"><span className="bb-ico bb-ico--bolt" aria-hidden="true" /> You have <strong>{reply.progress.bolts}</strong> bolts to spend</p>
            {unlocks.capped && (
              <p className="bb-found__row"><strong>Today’s rematch bolts are used up</strong>, so this fight banked {unlocks.boltsBanked}. They come back tomorrow, and a first win always pays in full.</p>
            )}
            {!lost && reply.medal === 'bronze' && !gentle && <p className="bb-found__row bb-dim">Win both rounds for silver.</p>}
            {!lost && reply.medal === 'silver' && !gentle && <p className="bb-found__row bb-dim">Win both rounds with {GOLD_HP_PCT}% of your power left for gold.</p>}
            <p className="bb-found__row bb-dim">{RESULT_LINES.shop}</p>
          </div>
        </div>

        <div className="bb-row bb-row--end">
          {nextRival && <button type="button" className="bb-btn bb-btn--play bb-btn--big" data-key="enter" onClick={() => onNext(nextRival.n)}>Next: {nextRival.name}</button>}
          <button type="button" className={`bb-btn ${nextRival ? '' : 'bb-btn--play bb-btn--big'}`} data-key={nextRival ? undefined : 'enter'} onClick={onAgain}>{lost ? 'Try again' : 'Fight again'}</button>
          <button type="button" className="bb-btn" data-key="g" onClick={onGarage}>Garage</button>
          <button type="button" className="bb-btn bb-btn--ghost" data-key="esc" onClick={onLadder}>Ladder</button>
        </div>
      </div>
    </section>
  );
}
