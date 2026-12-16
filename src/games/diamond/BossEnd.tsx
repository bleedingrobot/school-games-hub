/**
 * The end of a Burrow Boss fight (docs/DIAMOND-BOSS-PLAN.md): the boss runs off dizzy and drops its Boss Chest (today's
 * first win), or it's still standing (a share of the chest's coins for the hits landed). Everything shown is what the
 * server's replay said.
 */
import { useEffect, useRef } from 'react';
import { REPLAY_COIN_SHARE, levelSpec } from '../../../shared/diamond/config';
import { itemOf } from '../../../shared/diamond/workshop';
import { drawBoss } from './art/boss';
import type { Ended } from './backend';
import { Sprite } from './Sprite';

export function BossEnd({ ended, againLabel, onAgain, onMap, onShop, onBossHall }: {
  ended: Ended;
  againLabel: string;
  onAgain: () => void;
  onMap: () => void;
  onShop: () => void;
  onBossHall?: () => void;
}) {
  const r = ended.result;
  const spec = levelSpec(r.level);
  const b = spec.boss!;
  const fight = r.boss ?? { hits: 0, free: 0, health: b.health, left: 0 };
  const w = ended.boss;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const share = Math.round(REPLAY_COIN_SHARE * 100);
  return (
    <section className="dd-page dd-end" aria-labelledby="dd-end-title">
      <h2 id="dd-end-title" ref={heading} tabIndex={-1} className="dd-title">{r.passed ? `You beat ${b.name}!` : `${b.name} is still standing!`}</h2>
      <p className="dd-soft">{b.what[0].toUpperCase()}{b.what.slice(1)} · {spec.place}</p>
      <div className="dd-boss-end">
        <Sprite size={150} animate label={r.passed ? `${b.name}, dizzy` : b.name} draw={(c, t) => drawBoss(c, b.id, 50, 58, 30, t, false, 1, r.passed)} />
        {r.passed && w?.counted && <p className="dd-boss-end__chest" aria-hidden="true">🎁</p>}
      </div>
      <div className="dd-card">
        <p>Hits: <strong>{fight.hits}</strong> of {fight.health}{fight.free > 0 ? ` (${fight.free} after the 12 questions)` : ''}.</p>
        {r.questions > 0 && <p>Strike! questions: {r.held} of {r.questions} right.</p>}
        {r.passed && w?.seconds !== undefined && <p>You won in <strong>{w.seconds}</strong> seconds.{w.record ? ' A new fastest time!' : ''}</p>}
        {r.passed && w?.counted ? (
          <p className="dd-earned" role="status">Boss Chest: <strong>{ended.coins}</strong> coins!</p>
        ) : r.passed ? (
          <p>You’ve opened {b.name}’s Boss Chest today, so this rematch keeps {share}% of it: <strong>{ended.coins}</strong> coins. The chest is back tomorrow.</p>
        ) : (
          <p>Your hits were worth {r.coins} coins, and a fight that falls short keeps {share}%: <strong>{ended.coins}</strong>. Try again!</p>
        )}
        {w?.first && <p className="dd-earned" role="status">First win! The <strong>{itemOf(b.claw)?.name ?? b.claw}</strong> claw look is yours (in the Shop).</p>}
        {ended.points > 0 && <p>+{ended.points} {ended.points === 1 ? 'point' : 'points'} for the hub.</p>}
        {ended.earned.filter((id) => id !== b.claw).length > 0 && (
          <p className="dd-earned" role="status">New claw looks for you (in the Shop): {ended.earned.filter((id) => id !== b.claw).map((id) => itemOf(id)?.name ?? id).join(', ')}!</p>
        )}
      </div>
      <div className="dd-row">
        <button type="button" className="button button--play dd-btn" data-key="enter" onClick={onAgain}>{againLabel}</button>
        {onBossHall && <button type="button" className="button button--light dd-btn" onClick={onBossHall}>Boss Hall</button>}
        <button type="button" className="button button--light dd-btn" onClick={onShop}>Shop</button>
        <button type="button" className="button button--light-outline dd-btn" data-key="esc" onClick={onMap}>Level map</button>
      </div>
    </section>
  );
}
