/**
 * The Star Chart (docs/DIAMOND-ASTEROID-PLAN.md): one page for each of the Asteroid Mine's 12 space finds, kept for good
 * (`lifetime.space`). A found page has its picture, count, first date and a real space fact; an unfound one is a dark
 * outline with its tier and the asteroid it turns up from. The Shooting Stars caught are counted at the top.
 */
import { FIRST_ASTEROID, STAR_CHART_CUP_STEPS } from '../../../shared/diamond/config';
import { SPACE_FINDS, SPACE_IDS, SPACE_RULES, STAR_HEART, chartKinds, type SpaceFind } from '../../../shared/diamond/space';
import type { Player } from '../../../shared/diamond/progress';
import { SPACE_TIER_COLOUR, drawSpaceFind } from './art/space';
import { Sprite } from './Sprite';

const prettyDate = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

function ChartPage({ f, page, index }: { f: SpaceFind; page?: { count: number; first: string }; index: number }) {
  const found = !!page && page.count > 0;
  const asteroid = f.from - FIRST_ASTEROID + 1;
  const hidden = !found && f.id === STAR_HEART;
  return (
    <li className={`dd-rb__page${found ? ' is-found' : ' is-locked'}`} style={{ ['--tier' as string]: SPACE_TIER_COLOUR[f.tier], ['--i' as string]: index }}>
      <div className="dd-rb__pic">
        <Sprite size={96} animate={found} label={found ? f.name : 'A space find not found yet'} draw={(c, t) => drawSpaceFind(c, f.id, f.tier, 50, 50, 26, t, !found, !found)} />
      </div>
      <div className="dd-rb__body">
        <h4 className="dd-rb__name">{hidden ? '???' : f.name}</h4>
        <p className="dd-rb__tier">{SPACE_RULES[f.tier].name}</p>
        {found ? (
          <>
            <p className="dd-rb__count">Found ×{page!.count} · first on {prettyDate(page!.first)}</p>
            <p className="dd-rb__about">{f.about}</p>
          </>
        ) : (
          <p className="dd-small dd-rb__hint">Not found yet. {f.id === STAR_HEART ? 'Deep in the last asteroid.' : `Found from asteroid ${asteroid}.`}</p>
        )}
      </div>
    </li>
  );
}

export function StarChart({ player }: { player: Player }) {
  const chart = player.lifetime.space ?? {};
  const kinds = chartKinds(chart);
  const stars = player.lifetime.shootingStars ?? 0;
  const nextCup = STAR_CHART_CUP_STEPS.find((n) => n > kinds);
  return (
    <section className="dd-rb" aria-labelledby="dd-sc-title">
      <div className="dd-mb__head">
        <span className="dd-mb__cover" aria-hidden="true">🔭</span>
        <div>
          <h3 id="dd-sc-title" className="dd-rarebook__title">The Star Chart</h3>
          <p className="dd-rarebook__lede">Every kind of space find you bring up from the Asteroid Mine goes here for good, even after a New Season.{nextCup ? ` Find ${nextCup} kinds for the next Star Chart Trophy.` : ' The Star Chart is full!'}</p>
          <div className="dd-rarebook__count" role="img" aria-label={`${kinds} of ${SPACE_IDS.length} found`}>
            <div className="dd-rarebook__bar"><div style={{ width: `${(kinds / SPACE_IDS.length) * 100}%` }} /></div>
            <span>{kinds} of {SPACE_IDS.length} found</span>
          </div>
          <p className="dd-small">🌠 Shooting Stars caught: {stars}</p>
        </div>
      </div>
      <ul className="dd-rb__grid">
        {SPACE_FINDS.map((f, i) => <ChartPage key={f.id} f={f} page={chart[f.id]} index={i} />)}
      </ul>
    </section>
  );
}
