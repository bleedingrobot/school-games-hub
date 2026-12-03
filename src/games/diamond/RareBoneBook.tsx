/**
 * The Rare Bone Book (docs/DIAMOND-RARE-BONES-PLAN.md): one page for each rare find from the Fossil Dig, kept for good. A found page
 * has its picture, count, first date, fun fact and chance; an unfound one is a dark outline with its chance and the bed it turns up from.
 */
import { FIRST_BED } from '../../../shared/diamond/config';
import { FIND_IDS, FIND_TIER_NAMES, LILY_WHITE, RARE_FINDS, chanceWords, expectedFinds, findKinds, goesFrom, type RareFind } from '../../../shared/diamond/fossils';
import type { Player } from '../../../shared/diamond/progress';
import { FIND_TIER_COLOUR, drawFind } from './art/fossils';
import { Sprite } from './Sprite';

const prettyDate = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

/** "less than 1", "about 2", "about 2 or 3", "about 12". */
export function aboutHowMany(e: number): string {
  if (e < 1) return 'less than 1';
  if (e >= 10) return `about ${Math.round(e)}`;
  const lo = Math.floor(e), hi = Math.ceil(e);
  if (e - lo < 0.25) return `about ${lo}`;
  if (hi - e < 0.25) return `about ${hi}`;
  return `about ${lo} or ${hi}`;
}

function FindPage({ f, page, bedGoes, index }: { f: RareFind; page?: { count: number; first: string }; bedGoes?: readonly number[]; index: number }) {
  const found = !!page && page.count > 0;
  const bed = f.from - FIRST_BED + 1;
  const goes = goesFrom(bedGoes, f.from);
  const hidden = !found && f.id === LILY_WHITE;
  const e = expectedFinds(f, bedGoes);
  return (
    <li className={`dd-rb__page is-${f.tier}${found ? ' is-found' : ' is-locked'}`} style={{ ['--tier' as string]: FIND_TIER_COLOUR[f.tier], ['--i' as string]: index }}>
      <div className="dd-rb__pic">
        <Sprite size={96} animate={found} label={found ? f.name : 'A rare find not found yet'} draw={(c, t) => drawFind(c, f.id, 50, 50, f.r * 1.1, t, !found, !found)} />
      </div>
      <div className="dd-rb__body">
        <h4 className="dd-rb__name">{hidden ? '???' : f.name}</h4>
        <p className="dd-rb__tier">{FIND_TIER_NAMES[f.tier]}</p>
        <p className="dd-rb__chance">{chanceWords(f)}</p>
        {found ? (
          <>
            <p className="dd-rb__count">Found ×{page!.count} · first on {prettyDate(page!.first)}</p>
            <p className="dd-rb__about">{f.about}</p>
            <p className="dd-small dd-rb__expect">You’ve dug {goes} {goes === 1 ? 'go' : 'goes'} in beds {bed}-10: {aboutHowMany(e)} would be normal.</p>
          </>
        ) : (
          <p className="dd-small dd-rb__hint">Not found yet. Found from bed {bed}.</p>
        )}
      </div>
    </li>
  );
}

export function RareBoneBook({ player }: { player: Player }) {
  const book = player.lifetime.finds ?? {};
  const bedGoes = player.lifetime.bedGoes;
  const kinds = findKinds(book);
  return (
    <section className="dd-rb" aria-labelledby="dd-rb-title">
      <div className="dd-mb__head">
        <span className="dd-mb__cover" aria-hidden="true">🦖</span>
        <div>
          <h3 id="dd-rb-title" className="dd-rarebook__title">The Rare Bone Book</h3>
          <p className="dd-rarebook__lede">Now and then a rare find is buried deep in a fossil bed. Each one you dig up is kept here for good, even after a New Season.</p>
          <div className="dd-rarebook__count" role="img" aria-label={`${kinds} of ${FIND_IDS.length} found`}>
            <div className="dd-rarebook__bar"><div style={{ width: `${(kinds / FIND_IDS.length) * 100}%` }} /></div>
            <span>{kinds} of {FIND_IDS.length} found</span>
          </div>
        </div>
      </div>
      <ul className="dd-rb__grid">
        {RARE_FINDS.map((f, i) => <FindPage key={f.id} f={f} page={book[f.id]} bedGoes={bedGoes} index={i} />)}
      </ul>
    </section>
  );
}
