/**
 * Captain ranks, crew and ship pets (docs/plans/trader-frontier/PLAN.md, A.2), on the Ship screen: the rank card, the
 * crew on board and the bar's people looking for work, and the pets found so far (one rides on the bridge).
 */
import { DEFENDER_TITLE } from '../../../shared/trader/queen';
import { CREW_BAR_TECH, CREW_JOBS, CREW_MAX, CREW_NAMES, PETS, RANKS, crewOffers, crewWages, rankOf, toNextRank, type CrewMember } from '../../../shared/trader/crew';
import type { Galaxy } from '../../../shared/trader/galaxy';
import type { Action, Game } from '../../../shared/trader/server';
import { crewArt, pearlArt, petArt, rankArt, relicArt } from './art/paint';
import { RELICS } from '../../../shared/trader/relics';
import { KRAKEN_PEARL } from '../../../shared/trader/bosses';

const cr = (n: number): string => `${n.toLocaleString('en-NZ')} cr`;

export function RankBadge({ rank, size = 28 }: { rank: number; size?: number }) {
  const r = RANKS[rank];
  const art = rankArt(rank);
  return art ? <img src={art} alt="" width={size} height={size} className="st-rankbadge" decoding="async" /> : <span aria-hidden="true" style={{ fontSize: size * 0.8 }}>{r.badge}</span>;
}

export function PetIcon({ id, size = 28 }: { id: string; size?: number }) {
  const pet = PETS.find((p) => p.id === id);
  if (!pet) return null;
  const art = petArt(id);
  return art ? <img src={art} alt="" width={size} height={size} className="st-peticon" decoding="async" /> : <span aria-hidden="true" style={{ fontSize: size * 0.8 }}>{pet.icon}</span>;
}

function Face({ c }: { c: CrewMember }) {
  const art = crewArt(c.job, c.who);
  return art ? <img src={art} alt="" width={48} height={48} className="st-crewface" decoding="async" /> : <span className="st-crewface st-crewface--icon" aria-hidden="true">{CREW_JOBS[c.job].icon}</span>;
}

export function CrewSection({ galaxy, game, busy, onAct }: { galaxy: Galaxy; game: Game; busy: boolean; onAct: (action: Action, done: string) => void }) {
  const t = game.t;
  const rank = rankOf(game);
  const next = toNextRank(game);
  const crew = t.crew ?? [];
  const bar = galaxy.planets[t.location].tech >= CREW_BAR_TECH;
  const offers = crewOffers(galaxy, t.location, t.day).filter((o) => !crew.some((c) => c.job === o.job));
  const pets = game.pets ?? [];
  return (
    <>
      <h3 className="st-h3">Captain rank</h3>
      <div className="st-rankcard">
        <RankBadge rank={rank} size={56} />
        <div>
          <strong>{RANKS[rank].name}</strong> <span className="st-soft">(rank {rank + 1} of {RANKS.length})</span>
          {game.invasion?.queen && <div className="st-good-note">🎖️ {DEFENDER_TITLE}: you beat the Hive Queen and saved the galaxy.</div>}
          {next ? (
            <>
              <div className="st-bars__track st-rankbar" aria-hidden="true"><span className="st-bars__fill" style={{ width: `${Math.round((next.got / next.of) * 100)}%` }} /></div>
              <p className="st-sub">{next.need} more rank points to {next.next}. Earn them with good trades, beating pirates and finishing quests. Every second rank gives a ship pet!</p>
            </>
          ) : (
            <p className="st-sub">The top rank in the galaxy!</p>
          )}
        </div>
      </div>

      <h3 className="st-h3">Crew ({crew.length} of {CREW_MAX})</h3>
      {game.crewLeft?.length ? <p className="st-note">😢 {game.crewLeft.map((c) => CREW_NAMES[c.who]).join(' and ')} left this morning: there wasn't enough money for their wage.</p> : null}
      {crew.length ? (
        <ul className="st-crew">
          {crew.map((c, i) => (
            <li key={c.job}>
              <Face c={c} />
              <span><strong>{CREW_NAMES[c.who]}</strong>, {CREW_JOBS[c.job].name}<br /><span className="st-soft">{CREW_JOBS[c.job].perk} Wage {cr(CREW_JOBS[c.job].wage)} a day.</span></span>
              <button type="button" className="st-btn st-btn--small" disabled={busy} onClick={() => onAct({ type: 'fire', index: i }, `${CREW_NAMES[c.who]} has left the ship.`)}>Let go</button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="st-sub">No crew yet. Crew help on every trip and are paid a wage each morning.</p>
      )}
      {crew.length > 0 && <p className="st-sub">Wages each morning: {cr(crewWages(t))}. If you can't pay, someone leaves.</p>}
      {!bar ? (
        <p className="st-sub">No crew bar here. Bars are on planets with tech level {CREW_BAR_TECH} or more.</p>
      ) : offers.length ? (
        <>
          <h4 className="st-h4">Looking for work in the bar today</h4>
          <ul className="st-crew">
            {offers.map((c) => (
              <li key={c.job}>
                <Face c={c} />
                <span><strong>{CREW_NAMES[c.who]}</strong>, {CREW_JOBS[c.job].name}<br /><span className="st-soft">{CREW_JOBS[c.job].perk} Wage {cr(CREW_JOBS[c.job].wage)} a day.</span></span>
                <button type="button" className="st-btn st-btn--small" disabled={busy || crew.length >= CREW_MAX || t.credits < CREW_JOBS[c.job].wage} onClick={() => onAct({ type: 'hire', job: c.job }, `${CREW_NAMES[c.who]} the ${CREW_JOBS[c.job].name} is on board!`)}>
                  Hire ({cr(CREW_JOBS[c.job].wage)})
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="st-sub">Nobody else is looking for work here today.</p>
      )}

      <h3 className="st-h3">Relic shelf ({(game.relics ?? []).length} of {RELICS.length})</h3>
      {(game.relics ?? []).length ? (
        <ul className="st-relics">
          {RELICS.map((r) =>
            (game.relics ?? []).includes(r.id) ? (
              <li key={r.id} className="st-relic" title={r.story}>
                {relicArt(r.id) ? <img src={relicArt(r.id)} alt="" width={56} height={56} decoding="async" /> : <span className="st-relic__icon" aria-hidden="true">{r.icon}</span>}
                <strong>{r.name}</strong>
                <span className="st-soft">{r.story}</span>
              </li>
            ) : (
              <li key={r.id} className="st-relic st-relic--empty" aria-label="Not found yet"><span className="st-relic__icon" aria-hidden="true">❔</span></li>
            ),
          )}
        </ul>
      ) : (
        <p className="st-sub">No relics yet. Alien relics hide in wrecks, deep mines, nebulas and space junk.</p>
      )}

      {(t.cutlass || t.pearls) && (
        <>
          <h3 className="st-h3">Boss prizes</h3>
          {t.cutlass && <p className="st-sub">👑 Queen Cutlass's laser: as strong as a Military laser, and it needs no slot.</p>}
          {t.pearls ? (
            <p className="st-sub">
              {pearlArt() ? <img src={pearlArt()} alt="" width={32} height={32} className="st-peticon" /> : '🫧'} Kraken pearls: {t.pearls}{' '}
              <button type="button" className="st-btn st-btn--small" disabled={busy} onClick={() => onAct({ type: 'sellPearl' }, `Pearl sold for ${cr(KRAKEN_PEARL)}!`)}>Sell one ({cr(KRAKEN_PEARL)})</button>
            </p>
          ) : null}
        </>
      )}

      <h3 className="st-h3">Ship pets ({pets.length} of {PETS.length})</h3>
      {pets.length ? (
        <>
          <p className="st-sub">Pick the pet that rides on your bridge. It cheers when you win.</p>
          <div className="st-pets">
            {PETS.map((p) =>
              pets.includes(p.id) ? (
                <button key={p.id} type="button" className={`st-pet ${game.pet === p.id ? 'st-pet--on' : ''}`} aria-pressed={game.pet === p.id} disabled={busy} onClick={() => onAct({ type: 'pet', id: game.pet === p.id ? '' : p.id }, game.pet === p.id ? `${p.name} is having a rest.` : `${p.name} is on the bridge!`)}>
                  <PetIcon id={p.id} size={44} />
                  <span>{p.name}</span>
                </button>
              ) : (
                <span key={p.id} className="st-pet st-pet--locked" title="Not found yet">❔<span>???</span></span>
              ),
            )}
          </div>
        </>
      ) : (
        <p className="st-sub">No pets yet. Pets come with every second rank, and a lucky few hide in space junk.</p>
      )}
    </>
  );
}
