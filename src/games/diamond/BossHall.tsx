/**
 * The Boss Hall (docs/DIAMOND-BOSS-PLAN.md): the four Burrow Bosses, beaten or not, kept for good (`lifetime.bosses`).
 * Each card shows the boss, where its lair is, how many times it has been beaten and the fastest win, whether today's
 * Boss Chest is still there, and the claw look its first win gives. An open boss can be fought from here.
 */
import { useEffect, useRef } from 'react';
import { BOSSES, BOSS_CUP_STEPS, SPEED_STRIKE_SECONDS } from '../../../shared/diamond/config';
import { bossOpen, nzDate, type Player } from '../../../shared/diamond/progress';
import { bossesBeaten } from '../../../shared/diamond/bosses';
import { WORKSHOP_ITEMS } from '../../../shared/diamond/workshopItems';
import { drawBossFace } from './art/boss';
import { paintFile } from './art/paint';
import { levelName } from './levelNames';
import { Sprite } from './Sprite';

export function BossHall({ player, now, still, onFight, onBack }: { player: Player; now: Date; still: boolean; onFight: (level: number) => void; onBack: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const hall = player.lifetime.bosses ?? {};
  const beaten = bossesBeaten(hall);
  const today = nzDate(now);
  const cup = BOSS_CUP_STEPS.filter((n) => beaten >= n).length;
  return (
    <section className="dd-page dd-boss-hall-page" aria-labelledby="dd-bosses-title" style={paintFile('bosses', 'hall') ? { background: `linear-gradient(rgba(10,5,3,0.55), rgba(10,5,3,0.75)), url(${paintFile('bosses', 'hall')}) center / cover` } : undefined}>
      <div className="dd-page__top">
        <button type="button" className="button button--light-outline dd-btn" data-key="enter esc" onClick={onBack}>Back to the map</button>
        <h2 id="dd-bosses-title" ref={heading} tabIndex={-1} className="dd-title">Boss Hall</h2>
        <span className="dd-chip">{beaten} of {BOSSES.length} beaten</span>
      </div>
      <p className="dd-small">
        Each boss pays its <strong>Boss Chest</strong> for your first win each day. Rematches any time, for fun and a faster time.
        {' '}Boss Trophy: {cup === 0 ? `beat ${BOSS_CUP_STEPS[0]} boss for bronze` : cup === 1 ? `bronze! Beat ${BOSS_CUP_STEPS[1]} for silver` : cup === 2 ? `silver! Beat all ${BOSS_CUP_STEPS[2]} for gold` : 'gold!'}
      </p>
      <ul className="dd-boss-hall">
        {BOSSES.map((spec, i) => {
          const b = spec.boss!;
          const open = bossOpen(player, b.id);
          const rec = hall[b.id];
          const wins = rec?.wins ?? 0;
          const claw = WORKSHOP_ITEMS.find((it) => it.id === b.claw);
          const chestToday = open && rec?.last !== today;
          return (
            <li key={b.id} className={`dd-boss-card${open ? '' : ' is-locked'}${wins ? ' is-beaten' : ''}`} style={{ ['--i' as string]: i }}>
              <Sprite size={110} animate={open && !still} label={open ? b.name : 'A sleeping boss'} draw={(c, t) => drawBossFace(c, b.id, t, !open, still)} />
              <div className="dd-boss-card__body">
                <h3 className="dd-h3">{open || wins ? b.name : '???'}</h3>
                <p className="dd-small">{open ? `${b.what[0].toUpperCase()}${b.what.slice(1)} · ${spec.place}` : `Sleeping below ${levelName(b.after).toLowerCase()}. Pass it to wake the boss.`}</p>
                <p>{b.health} hits to win · Boss Chest {b.chest} coins</p>
                {wins > 0 ? (
                  <p>Beaten ×{wins} · fastest {rec?.best ?? '?'} seconds{rec?.best !== undefined && rec.best <= spec.seconds - SPEED_STRIKE_SECONDS ? ' ⚡ Speed Strike!' : ''}</p>
                ) : open ? <p>Not beaten yet.</p> : null}
                {open && <p className="dd-small">{chestToday ? '🎁 Today’s Boss Chest is waiting.' : '✅ Today’s Boss Chest is opened. Come back tomorrow!'}</p>}
                {claw && <p className="dd-small">First win: the <strong>{claw.name}</strong> claw look{player.owned.includes(claw.id) ? ' (yours!)' : ''}.</p>}
                {open && <button type="button" className="button button--play dd-btn dd-btn--small" onClick={() => onFight(spec.level)}>{wins ? 'Rematch' : 'Fight!'}</button>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
