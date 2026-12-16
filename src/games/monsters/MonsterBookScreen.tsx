/**
 * The monster book as a screen: all the monsters in book order. The ones you have met or own show
 * in full; the others are a dark shape with a "?". Each tile shows how rare
 * the monster is: stars and a coloured tile for uncommon, rare and ultra rare. Pick one to read its type, family,
 * attacks and when it grows. Normal HTML (buttons, a list, a live detail panel), keyboard and touch.
 */
import { useState } from 'react';
import { ALIEN_BOOK, MONSTER_BOOK, speciesOf, type Rarity } from '../../../shared/monsters/monsterBook';
import { TYPE_LABEL } from '../../../shared/monsters/types';
import { MonsterArt } from './art/MonsterArt';
import { TypeChip } from './ui';
import { hasUnlock } from '../../../shared/century/unlocks';
import { CenturyLock, useCenturyDays } from '../../century/unlocks';
import { centuryPic } from './art/painted';

/** Century Club companions: look-only den buddies (not in the book, never in battles), so they cost and change nothing. */
const COMPANIONS = [
  { unlock: 'monsters-rungo', pic: 'rungo', name: 'Rungo', emoji: '🪜', note: 'A ladder-climbing monster that lives in your den.' },
  { unlock: 'monsters-rungo-gold', pic: 'rungo-gold', name: 'Golden Rungo', emoji: '✨', note: 'The shiny golden Rungo.' },
];

function Companions() {
  const days = useCenturyDays();
  return (
    <section className="bk-companions" aria-label="Century Club den buddies">
      <h3>Den buddies</h3>
      <p className="bk-sub">Just for company: they join no battles.</p>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        {COMPANIONS.map((c) => {
          const open = hasUnlock(c.unlock, days ?? 0);
          const gold = c.pic.endsWith('gold');
          const pic = centuryPic(c.pic);
          return (
            <li key={c.unlock} className={`bk-tile bk-tile--${open ? 'owned' : 'unknown'}`} style={{ cursor: 'default', textAlign: 'center', padding: 8, minWidth: 120 }}>
              <span aria-hidden={!open} style={{ display: 'block', width: 64, height: 64, margin: '0 auto', filter: open ? undefined : 'grayscale(1) brightness(0.3)' }}>
                {pic ? (
                  <img src={pic} alt={open ? c.name : ''} width={64} height={64} decoding="async" draggable={false} />
                ) : (
                  // Stand-in: a round monster with a little ladder, gold when shiny.
                  <span style={{ fontSize: 40, lineHeight: '64px', display: 'block', borderRadius: '50%', background: gold ? 'radial-gradient(circle at 35% 30%, #fff3a3, #f5b301 60%, #b87a00)' : 'radial-gradient(circle at 35% 30%, #c7f9cc, #38b000 60%, #1b6b00)' }}>{c.emoji}</span>
                )}
              </span>
              <span className="bk-name">{open ? c.name : '?'}</span>
              {open ? <span className="bk-sub">{c.note}</span> : <CenturyLock unlock={c.unlock} />}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export interface BookProps {
  seen: readonly string[];
  owned: readonly string[];
}

type Status = 'owned' | 'seen' | 'unknown';

/** Commons are plain; the rarer a monster, the more stars and the brighter its tile. */
const RARITY_LABEL: Record<Rarity, string> = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', ultra: 'Ultra rare' };
const RARITY_STARS: Record<Rarity, string> = { common: '', uncommon: '★', rare: '★★', ultra: '★★★' };

function RarityChip({ rarity }: { rarity: Rarity }) {
  return <span className={`bk-rarity bk-rarity--${rarity}`}>{RARITY_STARS[rarity] && <span aria-hidden="true">{RARITY_STARS[rarity]} </span>}{RARITY_LABEL[rarity]}</span>;
}


export function MonsterBookScreen({ seen, owned }: BookProps) {
  const status = (id: string): Status => (owned.includes(id) ? 'owned' : seen.includes(id) ? 'seen' : 'unknown');
  // The alien book (Planet Numora) appears once you have met your first alien.
  const metAlien = ALIEN_BOOK.some((s) => status(s.id) !== 'unknown');
  const [tab, setTab] = useState<'earth' | 'alien'>('earth');
  const BOOK = tab === 'alien' && metAlien ? ALIEN_BOOK : MONSTER_BOOK;
  const [selected, setSelected] = useState(() => (MONSTER_BOOK.find((s) => status(s.id) !== 'unknown') ?? MONSTER_BOOK[0]).id);
  const pickTab = (t: 'earth' | 'alien') => {
    setTab(t);
    const book = t === 'alien' ? ALIEN_BOOK : MONSTER_BOOK;
    setSelected((book.find((s) => status(s.id) !== 'unknown') ?? book[0]).id);
  };
  const shown = speciesOf(selected);
  const shownStatus = status(selected);
  const number = BOOK.findIndex((s) => s.id === selected) + 1;
  const ownedCount = BOOK.filter((s) => status(s.id) === 'owned').length;
  const seenCount = BOOK.filter((s) => status(s.id) !== 'unknown').length;
  const before = shown.stage > 1 ? speciesOf(`${shown.family}-${shown.stage - 1}`) : null;
  const next = shown.evolvesTo ? speciesOf(shown.evolvesTo) : null;
  // Rare families have two forms and ultra rares one, so count the forms from the book itself.
  const forms = BOOK.filter((s) => s.family === shown.family);

  return (
    <div className="bk">
      <div className="bk-list">
        {metAlien && (
          <div className="bk-tabs" role="group" aria-label="Which book">
            <button type="button" className="bk-tab" aria-pressed={tab === 'earth'} onClick={() => pickTab('earth')}>Earth monsters</button>
            <button type="button" className="bk-tab" aria-pressed={tab === 'alien'} onClick={() => pickTab('alien')}>Alien monsters</button>
          </div>
        )}
        <p className="bk-count" aria-live="polite">
          <strong>{ownedCount}</strong> owned · <strong>{seenCount}</strong> met · {BOOK.length} in all
        </p>
        <p className="bk-key" aria-hidden="true">
          <RarityChip rarity="common" /> <RarityChip rarity="uncommon" /> <RarityChip rarity="rare" /> <RarityChip rarity="ultra" />
        </p>
        <ol className="bk-grid" aria-label={BOOK === ALIEN_BOOK ? 'All the alien monsters' : 'All the monsters'}>
          {BOOK.map((s, i) => {
            const st = status(s.id);
            return (
              <li key={s.id}>
                <button
                  type="button"
                  className={`bk-tile bk-tile--${st} bk-tile--${s.rarity}${selected === s.id ? ' is-selected' : ''}`}
                  aria-pressed={selected === s.id}
                  aria-label={`${st === 'unknown' ? `Number ${i + 1}, not met yet` : `Number ${i + 1}, ${s.name}, ${st === 'owned' ? 'owned' : 'met'}`}${s.rarity === 'common' ? '' : `, ${RARITY_LABEL[s.rarity].toLowerCase()}`}`}
                  onClick={() => setSelected(s.id)}
                >
                  {s.rarity !== 'common' && <span className="bk-stars" aria-hidden="true">{RARITY_STARS[s.rarity]}</span>}
                  <span className={st === 'unknown' ? 'bk-dark' : 'bk-art'} aria-hidden="true">
                    <MonsterArt species={s.id} size={52} still nameless={st === 'unknown'} />
                  </span>
                  <span className="bk-name" aria-hidden="true">{st === 'unknown' ? '?' : s.name}</span>
                </button>
              </li>
            );
          })}
        </ol>
        {BOOK === MONSTER_BOOK && <Companions />}
      </div>
      <section className="bk-detail" aria-label="About this monster" aria-live="polite" tabIndex={0}>
        {shownStatus === 'unknown' ? (
          <>
            <div className="bk-detail__art bk-dark" aria-hidden="true"><MonsterArt species={shown.id} size={110} still nameless /></div>
            <h3>? ? ?</h3>
            <p className="bk-sub">Number {number}</p>
            <p><RarityChip rarity={shown.rarity} /></p>
            <p>{BOOK === ALIEN_BOOK ? 'You have not met this alien yet. Look for it on Planet Numora!' : 'You have not met this monster yet. Look for it in the long grass, in a Tower, or ask a trainer!'}</p>
          </>
        ) : (
          <>
            <div className="bk-detail__art"><MonsterArt species={shown.id} size={110} /></div>
            <h3>{shown.name}</h3>
            <p className="bk-sub">
              Number {number} · {shownStatus === 'owned' ? 'You own one' : 'Met, not owned yet'}
            </p>
            <dl className="bk-facts">
              <dt>Rarity</dt>
              <dd><RarityChip rarity={shown.rarity} /></dd>
              <dt>Type</dt>
              <dd><TypeChip species={shown.id} /> {TYPE_LABEL[shown.type]}</dd>
              <dt>Family</dt>
              <dd>{forms.length > 1 ? `${forms[0].name} family, form ${shown.stage} of ${forms.length}` : 'One of a kind'}</dd>
              <dt>Attacks</dt>
              <dd>{shown.attacks.map((a) => a.name).join(', ')}</dd>
              <dt>Growth</dt>
              <dd>
                {next ? `Grows into ${next.name} at level ${shown.evolveAt}.` : 'Fully grown.'}
                {before ? ` Grew from ${before.name}.` : ''}
              </dd>
            </dl>
          </>
        )}
      </section>
    </div>
  );
}
