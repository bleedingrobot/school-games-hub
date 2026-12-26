/** The results: the time, the medal, where every second went, and what you unlocked (docs/TOON-FLAP-PLAN.md, section 7). */
import { useEffect, useRef } from 'react';
import { FLYERS, TRAILS, levelOpen } from '../../../shared/toonflap/collection';
import { BOSS_HITS, BUMP_PENALTY_STEPS, CHECK_BONUS_STEPS, SMASH_TAILWIND_STEPS, STEPS_PER_SECOND, TAILWIND_STEPS } from '../../../shared/toonflap/config';
import { levelByN, LEVELS, pickupOf, TRAIL, trailPlace } from '../../../shared/toonflap/levels';
import type { FinishReply } from './backend';
import { FlyerCanvas, TrailCanvas } from './Hangar';
import { MEDAL_ICON, MEDAL_WORD, PotionIcon, fmtSeconds } from './MapScreen';
import { factText } from './PlayScreen';
import { bossLossText, bossWinText, MEDAL_LINE, RESULT_LINES } from './guide';

const secs = (steps: number) => (steps / STEPS_PER_SECOND).toFixed(1);

export function ResultsScreen({ reply, today, level, gentle, maths, onNext, onAgain, onMap, talk }: {
  reply: FinishReply;
  today: string;
  level: number;
  gentle: boolean;
  maths: boolean;
  onNext: (n: number) => void;
  onAgain: () => void;
  onMap: () => void;
  talk?: (text: string) => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
    // Bella: the medal, then the best news (one line, so it stays short).
    if (!reply.valid) return talk?.(RESULT_LINES.notChecked);
    const u = reply.unlocks;
    const allGifts = !!reply.presents && reply.presents.got === reply.presents.of;
    const pickLine = levelByN(level)?.id === 'xmas' ? RESULT_LINES.allPresents : RESULT_LINES.allFound;
    const bossLine = u.boss ? (u.boss.win ? RESULT_LINES.bossWin : RESULT_LINES.bossLoss) : null;
    const news = bossLine && !u.flyers.length ? bossLine : u.levelTomorrow ? RESULT_LINES.tomorrow : u.newLevel ? RESULT_LINES.newLevel : u.flyers.length ? RESULT_LINES.flyer : allGifts ? pickLine : u.flyers.length ? RESULT_LINES.flyer : u.newGold ? RESULT_LINES.newGold : u.potion ? RESULT_LINES.potion : u.trails.length ? RESULT_LINES.trail : null;
    talk?.(news ?? MEDAL_LINE[reply.medal]);
    // Said once, as the results open.
  }, []);
  const def = levelByN(level) ?? LEVELS[0];
  const { score, unlocks } = reply;
  const pick = pickupOf(def);
  const bossName = def.boss?.name ?? def.name;
  const giftFlyer = FLYERS.find((f) => f.allPresents === def.id);
  if (!reply.valid) {
    return (
      <section className="tf-results" aria-labelledby="tf-res-h">
        <h2 id="tf-res-h" className="tf-h" tabIndex={-1} ref={heading}>{def.name}</h2>
        <p className="tf-card-note">{RESULT_LINES.notChecked}</p>
        <div className="tf-row">
          <button type="button" className="tf-btn tf-btn--big" data-key="enter" onClick={onAgain}>Fly again</button>
          <button type="button" className="tf-btn tf-btn--ghost" data-key="esc" onClick={onMap}>Map</button>
        </div>
      </section>
    );
  }
  const bumps = Math.round(score.bumpSteps / BUMP_PENALTY_STEPS);
  const checks = Math.round(score.checkBonus / CHECK_BONUS_STEPS);
  const tails = Math.round(score.tailwind / (def.features.includes('smash') ? SMASH_TAILWIND_STEPS : TAILWIND_STEPS));
  const nextDef = trailPlace(level) > 0 ? TRAIL[trailPlace(level)] : undefined;
  const nextOpen = !!nextDef && levelOpen(reply.progress, nextDef.n, today);
  const newFlyers = unlocks.flyers.map((id) => FLYERS.find((f) => f.id === id)).filter((f) => !!f);
  const newTrails = unlocks.trails.map((id) => TRAILS.find((t) => t.id === id)).filter((t) => !!t);
  const celebrate = unlocks.newLevel || newFlyers.length > 0 || newTrails.length > 0 || unlocks.potion || unlocks.newGold || unlocks.newBest;
  return (
    <section className="tf-results" aria-labelledby="tf-res-h">
      <h2 id="tf-res-h" className="tf-h" tabIndex={-1} ref={heading}>{def.name}</h2>
      <div className="tf-results__main">
        <div className="tf-results__big">
          <p className="tf-results__time" aria-label={`Your time: ${fmtSeconds(score.seconds)}`}>
            {score.seconds.toFixed(1)}<small> s</small>
            {gentle && <span className="tf-feather" title="Gentle wings" role="img" aria-label="Gentle wings">🪶</span>}
          </p>
          <p className="tf-results__medal">
            <span className="tf-results__medalicon" aria-hidden="true">{MEDAL_ICON[reply.medal]}</span> {MEDAL_WORD[reply.medal]}
          </p>
          {gentle && <p className="tf-dim">Gentle wings finish. Gold needs normal wings.</p>}
        </div>

        <table className="tf-table">
          <caption className="tf-sr">Where your seconds went</caption>
          <tbody>
            <tr><th scope="row">Flying time</th><td>{secs(score.flying)} s</td></tr>
            <tr><th scope="row">Bumps ({bumps} × 3 s)</th><td>+{secs(score.bumpSteps)} s</td></tr>
            {score.potion && <tr><th scope="row"><PotionIcon size={18} /> Potion</th><td>−{secs(BUMP_PENALTY_STEPS)} s</td></tr>}
            {maths && <tr><th scope="row">Checks right ({checks} × 3 s)</th><td>−{secs(score.checkBonus)} s</td></tr>}
            {maths && def.answerWalls > 0 && <tr><th scope="row">Tailwinds ({tails} × 2 s)</th><td>−{secs(score.tailwind)} s</td></tr>}
            <tr className="tf-table__total"><th scope="row">Your time</th><td>{score.seconds.toFixed(1)} s</td></tr>
          </tbody>
        </table>
      </div>

      {maths && reply.signs.length > 0 && (
        <div className="tf-signs">
          <h3 className="tf-h3">Answer signs</h3>
          <ul>
            {reply.signs.map((s, i) => {
              const ok = s.picked !== null && s.picked === s.right;
              return (
                <li key={i} className={ok ? 'tf-sign-row tf-sign-row--ok' : 'tf-sign-row'}>
                  <span className="tf-sign-row__sum">{s.text ?? factText(s.parts, s.answer)}</span>
                  <span>{ok ? '✓ Right gap. Tailwind!' : s.picked === null ? 'No gap picked' : 'Different gap this time'}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {reply.presents && (
        <p className="tf-gifts" role="status">
          {pick.emoji} {reply.presents.got === reply.presents.of ? `Every ${pick.one}! All ${reply.presents.of}.` : `${reply.presents.got} of ${reply.presents.of} ${pick.many}.`}
          {reply.presents.got < reply.presents.of && giftFlyer && !reply.progress.seasonal?.[def.id]?.allPresents ? ` Grab them all in one flight to unlock the ${giftFlyer.name}.` : ''}
        </p>
      )}

      {unlocks.boss && (
        <div className={unlocks.boss.win ? 'tf-party tf-bossline tf-bossline--win' : 'tf-card-note tf-bossline'} role="status">
          {unlocks.boss.win ? (
            <>
              <p className="tf-party__line">💥 {bossWinText(bossName)}</p>
              {unlocks.boss.first && <p className="tf-party__line">🎉 Your very first win against {bossName}! Beat it again to earn its flyer.</p>}
            </>
          ) : (
            <p><strong>{bossLossText(bossName, Math.min(unlocks.boss.hits, BOSS_HITS), BOSS_HITS)}</strong></p>
          )}
        </div>
      )}

      {celebrate && (
        <div className="tf-party" role="status">
          {unlocks.newGold && <p className="tf-party__line">🥇 A new gold! That flyer is shiny now.</p>}
          {unlocks.newBest && !unlocks.firstFinish && <p className="tf-party__line">⭐ New best time!</p>}
          {unlocks.potion && <p className="tf-party__line"><PotionIcon size={28} /> {unlocks.potionFromPresents ? '3 presents made a revive potion!' : 'You earned a revive potion!'}</p>}
          {unlocks.newLevel && <p className="tf-party__line">🗺️ {RESULT_LINES.newLevel}</p>}
          {newFlyers.map((f) => f && (
            <div key={f.id} className="tf-party__item">
              <FlyerCanvas flyer={f.id} gold={false} size={72} />
              <p className="tf-party__line">You unlocked a new flyer! <strong>{f.name}</strong></p>
            </div>
          ))}
          {newTrails.map((t) => t && (
            <div key={t.id} className="tf-party__item">
              <TrailCanvas trail={t.id} size={56} />
              <p className="tf-party__line">{RESULT_LINES.trail} <strong>{t.name}</strong></p>
            </div>
          ))}
        </div>
      )}

      {unlocks.levelTomorrow && <p className="tf-card-note" role="status">{RESULT_LINES.tomorrow}</p>}
      <div className="tf-row tf-row--end">
        {nextOpen && nextDef && <button type="button" className="tf-btn tf-btn--big tf-btn--play" data-key="enter" onClick={() => onNext(nextDef.n)}>Next level: {nextDef.name}</button>}
        <button type="button" className={nextOpen ? 'tf-btn' : 'tf-btn tf-btn--big tf-btn--play'} data-key={nextOpen ? undefined : 'enter'} onClick={onAgain}>Fly again</button>
        <button type="button" className="tf-btn tf-btn--ghost" data-key="esc" onClick={onMap}>Map</button>
      </div>
    </section>
  );
}
