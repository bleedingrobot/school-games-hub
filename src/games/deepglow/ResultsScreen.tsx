/**
 * The results (docs/DEEPGLOW-PLAN.md): the medal slams in, the gems count up, how many Gloomlings were popped, the treasure
 * found and what opened. Everything here is the server's: it replayed the run. A run where the hero fainted has no medal, keeps
 * its gems and treasure, and says so kindly.
 */
import { useEffect, useRef, useState } from 'react';
import { floorOpen } from '../../../shared/deepglow/collection';
import { ALL_FLOORS, FLOORS, floorByN, floorTitle } from '../../../shared/deepglow/floors';
import { GOLD_HEALTH, GOLD_RATE, SILVER_RATE } from '../../../shared/deepglow/config';
import type { FinishReply } from './api';
import { PipFace } from './Pip';
import { MEDAL_WORD } from './MapScreen';
import { ItemIcon, rarityLabel } from './Portraits';
import type { RarityName } from './items';
import { DEEPER_WORDS, MEDAL_LINE, RESULT_LINES } from './words';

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

const pct = (x: number) => `${Math.round(x * 100)}%`;

export function ResultsScreen({ reply, floor, gentle, maths, today, unlimited, double = false, onNext, onAgain, onCamp, onMap, talk }: {
  reply: FinishReply | null;
  floor: number;
  gentle: boolean;
  maths: boolean;
  today: string;
  unlimited: boolean;
  double?: boolean;
  onNext: (n: number) => void;
  onAgain: () => void;
  onCamp: () => void;
  onMap: () => void;
  talk?: (text: string) => void;
}) {
  const def = floorByN(floor) ?? FLOORS[0];
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
    if (!reply) return talk?.(RESULT_LINES.notChecked);
    const u = reply.unlocks;
    if (reply.outcome === 'fainted') return talk?.(RESULT_LINES.fainted);
    talk?.(u.floorTomorrow ? RESULT_LINES.tomorrow : u.newFloor ? RESULT_LINES.newFloor : u.newGold ? RESULT_LINES.newGold : reply.medal ? MEDAL_LINE[reply.medal] : '');
    // Said once, as the results open.
  }, []);
  const gems = useCountUp(reply?.gems ?? 0, 600);

  if (!reply) {
    return (
      <section className="dg-results" aria-labelledby="dg-res-h">
        <div className="dg-results__card">
          <h2 id="dg-res-h" className="dg-h" tabIndex={-1} ref={heading}>{floorTitle(def)}</h2>
          <div className="dg-pipnote"><PipFace size={56} /><p>{RESULT_LINES.notChecked}</p></div>
          <div className="dg-row dg-row--end">
            <button type="button" className="dg-btn dg-btn--play dg-btn--big" data-key="enter" onClick={onAgain}>Try again</button>
            <button type="button" className="dg-btn dg-btn--ghost" data-key="esc" onClick={onMap}>Map</button>
          </div>
        </div>
      </section>
    );
  }

  const { unlocks } = reply;
  const fainted = reply.outcome === 'fainted';
  const rate = reply.poppable > 0 ? reply.popped / reply.poppable : 1;
  const nextOpen = !fainted && floor < ALL_FLOORS.length && floorOpen(reply.progress, floor + 1, today, unlimited, double);
  const nextFloor = nextOpen ? floorByN(floor + 1) : undefined;
  return (
    <section className="dg-results" aria-labelledby="dg-res-h">
      <div className="dg-results__rays" aria-hidden="true" />
      <div className="dg-results__card">
        <h2 id="dg-res-h" className="dg-h" tabIndex={-1} ref={heading}>
          {floorTitle(def)} <span className={fainted ? 'dg-results__faint' : 'dg-results__done'}>{fainted ? 'Pip pulled you out' : 'cleared!'}</span>
        </h2>
        <div className="dg-results__top">
          {reply.medal ? (
            <div className={`dg-bigmedal dg-bigmedal--${reply.medal}`} role="img" aria-label={`${MEDAL_WORD[reply.medal]} medal`}>
              <span>{MEDAL_WORD[reply.medal]}</span>
            </div>
          ) : (
            <div className="dg-pipnote">
              <PipFace size={64} />
              <p>{RESULT_LINES.fainted}</p>
            </div>
          )}
          <div>
            <p className="dg-results__gems" aria-label={`${reply.gems} gems collected`}>
              <span className="dg-ico dg-ico--gem" aria-hidden="true" />{gems}<small> gems</small>{gentle && <span title="Gentle mode" aria-label="Gentle mode"> 🪶</span>}
            </p>
            {unlocks.newGold && <p className="dg-party">🥇 {RESULT_LINES.newGold}</p>}
            {unlocks.newBest && !unlocks.firstClear && !unlocks.newGold && <p className="dg-party">⭐ {RESULT_LINES.newBest}</p>}
            {unlocks.bossDown && <p className="dg-party">👑 Boss beaten!</p>}
            {gentle && !fainted && <p className="dg-dim">Gentle mode clear. Gold needs normal mode.</p>}
          </div>
        </div>

        <div className="dg-results__cols">
          <table className="dg-table">
            <caption className="dg-sr">How the run went</caption>
            <tbody>
              <tr><th scope="row">Gloomlings popped</th><td>{reply.popped} of {reply.poppable} ({pct(rate)})</td></tr>
              <tr><th scope="row">Health left</th><td>{Math.max(0, Math.round(reply.hpLeft))}</td></tr>
              {maths && <tr><th scope="row">Treasure found</th><td>{reply.loot.length}</td></tr>}
              <tr className="dg-table__total"><th scope="row">Gems banked</th><td>+{unlocks.gemsBanked}</td></tr>
            </tbody>
          </table>
          <div className="dg-found">
            <p><span className="dg-ico dg-ico--gem" aria-hidden="true" /> You have <strong>{reply.progress.gems}</strong> gems to spend</p>
            {reply.loot.length > 0 && (
              <>
                <p><strong>{RESULT_LINES.loot}</strong></p>
                <ul className="dg-found__loot">
                  {reply.loot.map((it) => (
                    <li key={it.id}>
                      <ItemIcon slot={it.slot} tier={it.tier} rarity={it.rarity as RarityName} size={40} />
                      <span>{it.name} <span className="dg-dim">({rarityLabel(it.rarity as RarityName)})</span></span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {unlocks.salvaged > 0 && <p>Your bag was full, so {unlocks.salvaged} {unlocks.salvaged === 1 ? 'item was' : 'items were'} salvaged for {unlocks.salvageGems} gems.</p>}
            {unlocks.replay && !unlocks.capped && <p>Replay: you keep a quarter of the gems ({unlocks.gemsBanked} of {unlocks.gemsEarned}). New floors pay in full.</p>}
            {unlocks.capped && <p><strong>Today’s replay gems are used up</strong>, so this run banked {unlocks.gemsBanked}. They come back tomorrow, and new floors always pay in full.</p>}
            {!fainted && rate < SILVER_RATE && <p className="dg-dim">Pop {pct(SILVER_RATE)} of the Gloomlings for silver.</p>}
            {!fainted && rate >= SILVER_RATE && reply.medal !== 'gold' && !gentle && (
              <p className="dg-dim">Pop {pct(GOLD_RATE)} and keep {pct(GOLD_HEALTH)} of your health for gold.</p>
            )}
          </div>
        </div>

        {(unlocks.newFloor || unlocks.floorTomorrow) && (
          <div className="dg-unlocks" role="status">
            {unlocks.newFloor && !unlocks.floorTomorrow && <p>🗺️ {RESULT_LINES.newFloor}</p>}
            {unlocks.floorTomorrow && <p>🌙 {RESULT_LINES.tomorrow}</p>}
            {unlocks.firstClear && def.n === FLOORS.length && <p>🕳️ {DEEPER_WORDS.unlocked}</p>}
          </div>
        )}

        <div className="dg-row dg-row--end">
          {nextFloor && <button type="button" className="dg-btn dg-btn--play dg-btn--big" data-key="enter" onClick={() => onNext(nextFloor.n)}>Next floor: {nextFloor.name.replace(/^Deeper: /, nextFloor.base !== undefined ? `Deeper ${nextFloor.base}, ` : '')}</button>}
          <button type="button" className={nextFloor ? 'dg-btn' : 'dg-btn dg-btn--play dg-btn--big'} data-key={nextFloor ? 'a' : 'enter'} onClick={onAgain}>{fainted ? 'Try again' : 'Play again'}</button>
          <button type="button" className="dg-btn" data-key="c" onClick={onCamp}>Camp</button>
          <button type="button" className="dg-btn dg-btn--ghost" data-key="esc" onClick={onMap}>Map</button>
        </div>
      </div>
    </section>
  );
}
