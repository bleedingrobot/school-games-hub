/** The bounty board (docs/plans/trader-flight/PLAN.md, F.6): this week's three wanted pirates and where each was last seen. */
import { BestShip } from './Hangar';
import { bountyBoard, caughtThisWeek, type Bounties } from '../../../shared/trader/bounty';
import { PIRATE_TIERS } from '../../../shared/trader/config';
import { coordText, type Galaxy } from '../../../shared/trader/galaxy';
import { wantedArt } from './art/gearArt';

const STYLE_WORDS = { zigzag: 'Zigzags all over the sky', sniper: 'Fires big shots', swarm: 'Fires triple shots', mines: 'Drops space mines in your lane', phantom: 'Fades away, so hit it while it shows', armada: 'Three ships, one after another' } as const;

export function BountyBoard({ galaxy, seed, day, bounties, showXY, onShowMap }: {
  galaxy: Galaxy;
  seed: string;
  day: number;
  bounties: Bounties | undefined;
  /** Show the star chart squares (hidden with Bolt Off, like the quest trail). */
  showXY: boolean;
  onShowMap: (planet: number) => void;
}) {
  const board = bountyBoard(galaxy, seed, day);
  const caught = caughtThisWeek(bounties, day);
  const left = board.filter((p) => !caught.includes(p.id)).length;
  return (
    <section className="stb-board st-panel" aria-label="Bounty board">
      <h3 className="stb-board__title">📜 Wanted this week: {left ? `${left} pirate${left === 1 ? '' : 's'} still out there` : 'all caught! 🎉'}</h3>
      <BestShip type="fighter" />
      <p className="st-soft">Fly to where a pirate was last seen (or near it) to meet them. Beat them for a big bounty. A new board every week.</p>
      <div className="stb-posters">
        {board.map((p) => {
          const art = wantedArt(p.id);
          const planet = galaxy.planets[p.planet];
          const got = caught.includes(p.id);
          return (
            <article key={p.id} className={`stb-poster ${got ? 'stb-poster--caught' : ''}`}>
              <h4>WANTED</h4>
              {art ? <img className="stb-poster__face" src={art} alt={`${p.name}'s wanted poster`} loading="lazy" decoding="async" /> : <div className="stb-poster__face" aria-hidden="true">🏴‍☠️</div>}
              <div className="stb-poster__name">{p.name}</div>
              <div className="stb-poster__seen">{PIRATE_TIERS[p.tier].name}. {STYLE_WORDS[p.style]}. {p.crime}</div>
              <div className="stb-poster__bounty">Bounty {p.bounty} cr</div>
              {got ? (
                <span className="stb-poster__stamp">CAUGHT</span>
              ) : (
                <button type="button" className="st-btn st-btn--small" onClick={() => onShowMap(p.planet)}>
                  Last seen: {planet.name}{showXY ? ` ${coordText(planet)}` : ''}
                </button>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
