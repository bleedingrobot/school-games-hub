/**
 * Diamond Drop's smaller screens: the level end, the Shop (boosts and claw looks), the Gem Book, the Hall of Diamond Finders and How to play. Every number on them is
 * read from shared/diamond/config.ts, so changing a number there changes the page.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ACHIEVEMENTS, BOOSTS, CAVERNS, DIG_TIERS, POINTS, EXTRA_TIME_SECONDS, GEMS, LAST_LEVEL, LEVELS, QUESTION_CAP, QUESTION_CAP_LAST, RARE_GEMS, RARE_TIER_NAME, RARITY_PRICE,
  BOSSES, BOSS_QUESTION_CAP, BOSS_SECONDS, SPEED_STRIKE_SECONDS, REPLAY_COIN_SHARE, SACK, SPECIAL_SHARE, ASTEROIDS, BEDS, LAST_ASTEROID, LAST_BED, LAST_CAVERN, LOW_GRAVITY, STAR_TWO_SECONDS, boostsFor, chanceWords, levelSpec, type BoostId, type RareGem, type Slot,
} from '../../../shared/diamond/config';
import { SHINY_CHANCE, TIER_RULES, digTierOf, goalWords } from '../../../shared/diamond/caverns';
import { AMMONITE, AMMONITE_CHANCE, BONE_COUNT, FIND_TIER_NAMES, RARE_FINDS, SKELETONS, bedGoalWords, findOf, fractionWords, parseBone } from '../../../shared/diamond/fossils';
import { asteroidOpen, boostPrice, digOpen, fossilOpen, type Player } from '../../../shared/diamond/progress';
import { SHOOTING_STAR, SHOOTING_STAR_CHANCE, SPACE_FINDS, spaceGoalWords, spaceName, spaceOf } from '../../../shared/diamond/space';
import { SPACE_TIER_COLOUR, drawSpaceFind } from './art/space';
import { StarChart } from './StarChart';
import { BossEnd } from './BossEnd';
import { DAILY_GO_XP, EGG_LEVEL, GO_XP, MAX_PETS, PETS, POWER_LINES, SECOND_EGG_AT, TREAT_QUESTIONS, TREAT_XP, activePet, petLevel, petOf, petPowers } from '../../../shared/diamond/pets';
import { TIER_COLOUR, monsterName, monsterUrl } from './art/monsters';
import { MonsterBook } from './MonsterBook';
import { FossilMuseum } from './FossilMuseum';
import { RareBoneBook } from './RareBoneBook';
import { FIND_TIER_COLOUR, FOSSIL_TIER_COLOUR, drawAmmoniteShape, drawBoneShape, drawFind } from './art/fossils';
import { levelName as nameOfLevel } from './levelNames';
import { itemOf } from '../../../shared/diamond/workshop';
import { drawGem, drawRareAura, GEM_LOOK } from './art/draw';
import { paintFile, paintNow } from './art/paint';
import { drawRig } from './art/items';
import type { DiamondBackend, Ended, HallRow } from './backend';

import { ClawLooks } from './ClawLooks';
import { Sprite } from './Sprite';
import { KeyBadge } from '../../kit';
import { JEWEL_PERK_PERCENT, MAX_SPARKLES, PIECES, POLISH_COST, POLISH_QUESTIONS, jewelPerk } from '../../../shared/diamond/jeweller';

function Page({ id, title, onBack, backLabel = 'Back to the map', children, coins }: { id: string; title: string; onBack: () => void; backLabel?: string; children: ReactNode; coins?: number }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <section className="dd-page" aria-labelledby={id}>
      <div className="dd-page__top">
        <button type="button" className="button button--light-outline dd-btn" data-key={id === 'dd-shop-title' ? 'esc' : 'enter esc'} onClick={onBack}>{backLabel}</button>
        <h2 id={id} ref={heading} tabIndex={-1} className="dd-title">{title}</h2>
        {coins !== undefined && <span className="dd-chip"><span aria-hidden="true">🪙</span> {coins} coins</span>}
      </div>
      {children}
    </section>
  );
}

const Stars = ({ n }: { n: number }) => (
  <span className="dd-stars" role="img" aria-label={`${n} of 3 stars`}>
    {[0, 1, 2].map((i) => <span key={i} className={i < n ? 'is-on' : ''} aria-hidden="true">★</span>)}
  </span>
);

const sharePercent = Math.round(REPLAY_COIN_SHARE * 100);

// ————————————————————————————————————— Level end —————————————————————————————————————

export function LevelEnd({ ended, unlimited = false, double = false, onShop, onAgain, onMap, onMuseum, onFindBook, onStarChart, onBossHall, againLabel }: {
  ended: Ended;
  unlimited?: boolean;
  double?: boolean;
  onShop: () => void;
  onAgain: () => void;
  onMap: () => void;
  /** Open the Fossil Museum (to fit new bones). */
  onMuseum?: () => void;
  /** Open the Rare Bone Book (to see new finds). */
  onFindBook?: () => void;
  /** Open the Star Chart (to see new space finds). */
  onStarChart?: () => void;
  /** Open the Boss Hall (after a boss fight). */
  onBossHall?: () => void;
  againLabel: string;
}) {
  const r = ended.result;
  const spec = levelSpec(r.level);
  const caught = GEMS.filter((g) => (r.caught[g.id] ?? 0) > 0);
  const rareCaught = RARE_GEMS.filter((g) => (r.caught[g.id] ?? 0) > 0);
  const newRare = new Set(ended.newRare ?? []);
  // The last rare gem just went in the book: the gold title The Gem Lord is won (the server gives it with the save).
  const bookDone = newRare.size > 0 && RARE_GEMS.every((g) => ended.player.lifetime.rare?.[g.id]);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  if (spec.boss) return <BossEnd ended={ended} againLabel={againLabel} onAgain={onAgain} onMap={onMap} onShop={onShop} onBossHall={onBossHall} />;
  const cavern = spec.cavern;
  const bed = spec.bed;
  const asteroid = spec.asteroid;
  const found = r.space ?? [];
  const newSpace = ended.newSpace ?? [];
  const name = nameOfLevel(r.level);
  const newBones = ended.newBones ?? [];
  const newFinds = ended.newFinds ?? [];
  const dug = r.fossils ?? [];
  const title = r.level === LAST_LEVEL && r.diamond ? 'You found the Heart Diamond!' : r.passed ? `${name} passed!` : 'So close!';
  const newPages = new Set(ended.newMonsters ?? []);
  return (
    <section className="dd-page dd-end" aria-labelledby="dd-end-title">
      <h2 id="dd-end-title" ref={heading} tabIndex={-1} className="dd-title">{title}</h2>
      <p className="dd-soft">{name} · {spec.place}</p>
      {bookDone && <GemLordWon />}
      {r.level === LAST_LEVEL && r.diamond && <p className="dd-earned" role="status">A gate has opened below the diamond: the <strong>Monster Dig</strong>! Find it at the bottom of the level map.</p>}
      {r.level === LAST_CAVERN && r.passed && ended.newLevel && <p className="dd-earned" role="status">A new dig has opened below the last cavern: the <strong>Fossil Dig</strong>! Find it on the level map, and fit your bones in the Fossil Museum.</p>}
      {r.level === LAST_BED && r.passed && ended.newLevel && <p className="dd-earned" role="status">A mining ship has landed below the last bed: the <strong>Asteroid Mine</strong>! Find it on the level map. Things move out there, so time your drops.</p>}
      {r.passed ? <Stars n={r.stars} /> : <p>{asteroid ? `${spaceGoalWords(asteroid.goal)}. You brought up ${found.length}. Try again!` : bed ? `${bedGoalWords(bed.goal)}. You dug up ${dug.length}. Try again!` : cavern ? `${goalWords(cavern.goal)}. You caught ${r.monsters.length}. Try again!` : r.level === LAST_LEVEL ? 'The Heart Diamond is still down there. Try again!' : `You banked ${r.banked} of ${spec.target}. Try again!`}</p>}
      {cavern && r.monsters.length > 0 && (
        <div className="dd-card">
          <h3 className="dd-h3">Monsters caught</h3>
          <ul className="dd-mb-caught">
            {r.monsters.map((m, i) => {
              const tier = digTierOf(m.species);
              const isNew = newPages.has(m.shiny ? `${m.species}-shiny` : m.species) && !r.monsters.slice(0, i).some((o) => o.species === m.species && o.shiny === m.shiny);
              return (
                <li key={i} className={isNew ? 'is-new' : ''} style={{ ['--tier' as string]: TIER_COLOUR[tier] }}>
                  {monsterUrl(m.species, m.shiny) && <img src={monsterUrl(m.species, m.shiny)} alt="" width={64} height={64} />}
                  <span className="dd-mb-caught__name">{m.shiny ? '✨ Shiny ' : ''}{monsterName(m.species)}</span>
                  <span className="dd-small">{TIER_RULES[tier].name}</span>
                  {isNew && <span className="dd-chip dd-chip--gold">New page!</span>}
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {bed && (
        <div className="dd-card">
          <h3 className="dd-h3">Fossils dug up</h3>
          {dug.length === 0 ? <p>No fossils this time.</p> : (
            <ul className="dd-mb-caught">
              {dug.map((d, i) => {
                const find = findOf(d.bone);
                if (find) {
                  return (
                    <li key={i} className={newFinds.includes(d.bone) ? 'is-new' : ''} style={{ ['--tier' as string]: FIND_TIER_COLOUR[find.tier] }}>
                      <Sprite size={56} draw={(c, t) => drawFind(c, find.id, 50, 50, 28, t, true)} />
                      <span className="dd-mb-caught__name">{find.name}</span>
                      <span className="dd-small">{FIND_TIER_NAMES[find.tier]} find</span>
                      {newFinds.includes(d.bone) && <span className="dd-chip dd-chip--gold">New!</span>}
                    </li>
                  );
                }
                const p = parseBone(d.bone);
                const isNew = newBones.includes(d.bone) && !dug.slice(0, i).some((o) => o.bone === d.bone);
                return (
                  <li key={i} className={isNew ? 'is-new' : ''} style={{ ['--tier' as string]: d.bone === AMMONITE ? '#f5c242' : p ? FOSSIL_TIER_COLOUR[p.skeleton.tier] : '#d8d2c4' }}>
                    <Sprite size={56} draw={(c, t) => (d.bone === AMMONITE ? drawAmmoniteShape(c, 50, 50, 28, t, true) : drawBoneShape(c, 50, 50, 30, -0.5))} />
                    {p ? (
                      <>
                        <span className="dd-mb-caught__name">{p.skeleton.name} bone</span>
                        <span className="dd-small">{fractionWords(1, p.skeleton.bones)} of the {p.skeleton.name}</span>
                      </>
                    ) : (
                      <>
                        <span className="dd-mb-caught__name">Golden Ammonite</span>
                        <span className="dd-small">A shiny showpiece!</span>
                      </>
                    )}
                    {isNew && <span className="dd-chip dd-chip--gold">New!</span>}
                  </li>
                );
              })}
            </ul>
          )}
          {newFinds.map((id) => <p key={id} className="dd-earned" role="status">New in your Rare Bone Book: <strong>{findOf(id)?.name}</strong>!</p>)}
          {newFinds.length > 0 && onFindBook && (
            <div className="dd-row">
              <button type="button" className="button button--play dd-btn" onClick={onFindBook}>Open the Rare Bone Book</button>
            </div>
          )}
          {newBones.length > 0 && onMuseum && (
            <div className="dd-row">
              <p className="dd-earned">Fit your new bones in the Fossil Museum!</p>
              <button type="button" className="button button--play dd-btn" onClick={onMuseum}>Go to the Fossil Museum</button>
            </div>
          )}
        </div>
      )}
      {asteroid && (
        <div className="dd-card">
          <h3 className="dd-h3">Space finds</h3>
          {found.length === 0 ? <p>No space finds this time.</p> : (
            <ul className="dd-mb-caught">
              {found.map((f, i) => {
                const find = spaceOf(f.id);
                const tier = find?.tier ?? 'rare';
                const isNew = newSpace.includes(f.id) && !found.slice(0, i).some((o) => o.id === f.id);
                return (
                  <li key={i} className={isNew ? 'is-new' : ''} style={{ ['--tier' as string]: f.id === SHOOTING_STAR ? '#fff3a0' : SPACE_TIER_COLOUR[tier] }}>
                    <Sprite size={56} draw={(c, t) => drawSpaceFind(c, f.id, tier, 50, 50, 26, t, true)} />
                    <span className="dd-mb-caught__name">{spaceName(f.id)}</span>
                    <span className="dd-small">{f.id === SHOOTING_STAR ? 'A shiny! 1 in 80' : `${tier === 'super' ? 'Super rare' : tier[0].toUpperCase() + tier.slice(1)}`}</span>
                    {isNew && <span className="dd-chip dd-chip--gold">New!</span>}
                  </li>
                );
              })}
            </ul>
          )}
          {newSpace.map((id) => <p key={id} className="dd-earned" role="status">New in your Star Chart: <strong>{spaceName(id)}</strong>!</p>)}
          {newSpace.length > 0 && onStarChart && (
            <div className="dd-row">
              <button type="button" className="button button--play dd-btn" onClick={onStarChart}>Open the Star Chart</button>
            </div>
          )}
        </div>
      )}
      {rareCaught.map((g) => (
        <div key={g.id} className={`dd-rare-won is-${g.tier}`} role="status">
          <Sprite size={110} animate draw={(c, t) => { drawRareAura(c, g.id, 50, 50, 18, t); drawGem(c, g.id, 50, 50, 22); }} />
          <div>
            <p className="dd-rare-won__kicker">{newRare.has(g.id) ? 'New page in your Gem Book!' : 'Rare gem caught!'}</p>
            <p className="dd-rare-won__name">{g.name}</p>
            <p className="dd-small">{RARE_TIER_NAME[g.tier]} · {chanceWords(g)}</p>
          </div>
        </div>
      ))}
      <div className="dd-card">
        <h3 className="dd-h3">Gems caught</h3>
        {caught.length === 0 ? <p>No gems this time.</p> : (
          <ul className="dd-gems">
            {[...caught, ...rareCaught].map((g) => (
              <li key={g.id}>
                <Sprite size={40} draw={(c) => drawGem(c, g.id, 50, 50, 38)} />
                <span>{g.name} × {r.caught[g.id]}</span>
              </li>
            ))}
          </ul>
        )}
        <h3 className="dd-h3">Coins</h3>
        {ended.newLevel ? (
          <p>You kept all <strong>{ended.coins}</strong> coins. A new level passed keeps every coin.</p>
        ) : (
          <p>
            Your gems were worth {r.coins} coins. {r.passed ? 'A replay' : 'A try that falls short'} keeps {sharePercent} in every 100 ({sharePercent}%), so you kept <strong>{ended.coins}</strong>.
          </p>
        )}
        <PerkLine ended={ended} />
        {r.questions > 0 && <p>Hold on! questions: you held on {r.held} of {r.questions} times.</p>}
        {r.freeBoost && <p>A mystery sack gave you a free {BOOSTS.find((b) => b.id === r.freeBoost)?.name} for your next level.</p>}
        {ended.newLevel && r.level < LAST_LEVEL && !unlimited && !(double && (ended.player.newLevelCount ?? 1) < 2) && <p>Level {r.level + 1} opens tomorrow. You can replay any level you’ve passed for stars, gems and coins.</p>}
        {ended.newLevel && asteroid && r.level < LAST_ASTEROID && !unlimited && !(double && (ended.player.rocks?.newCount ?? 1) < 2) && <p>Asteroid {r.level - LAST_BED + 1} opens tomorrow. You can replay any asteroid you’ve passed to find more for your Star Chart.</p>}
        {ended.newLevel && bed && r.level < LAST_BED && !unlimited && !(double && (ended.player.beds?.newCount ?? 1) < 2) && <p>Bed {r.level - LAST_CAVERN + 1} opens tomorrow. You can replay any bed you’ve passed to dig up more bones.</p>}
        {ended.newLevel && cavern && r.level < LAST_LEVEL + 10 && !unlimited && !(double && (ended.player.caves?.newCount ?? 1) < 2) && <p>Cavern {r.level - LAST_LEVEL + 1} opens tomorrow. You can replay any cavern you’ve passed to hunt for more monsters.</p>}
        {ended.points > 0 && <p>+{ended.points} {ended.points === 1 ? 'point' : 'points'} for the hub.</p>}
        <PetLine ended={ended} />
        {ended.earned.length > 0 && (
          <p className="dd-earned" role="status">New claw looks for you (in the Shop): {ended.earned.map((id) => itemOf(id)?.name ?? id).join(', ')}!</p>
        )}
      </div>
      <div className="dd-row">
        <button type="button" className="button button--play dd-btn" data-key="enter" onClick={onShop}>On to the shop</button>
        <button type="button" className="button button--light dd-btn" onClick={onAgain}>{againLabel}</button>
        <button type="button" className="button button--light-outline dd-btn" data-key="esc" onClick={onMap}>Level map</button>
      </div>
    </section>
  );
}

/**
 * The gem coin perks' share of the coins (engine.ts `gemBonusCoins`, already counted above): the Dig Pet's Lucky Paw and
 * the sparkly jewel Nugget wears. Nothing on a go with neither.
 */
function PerkLine({ ended }: { ended: Ended }) {
  const perk = ended.result.perkCoins ?? 0;
  if (perk <= 0) return null;
  const pet = activePet(ended.player);
  const names = [pet && petPowers(pet.level).gemBonusPercent > 0 ? `${petOf(pet.kind).name}’s Lucky Paw` : null, jewelPerk(ended.player) ? 'the sparkly jewel Nugget is wearing' : null].filter(Boolean);
  return <p>✨ +{perk} coins on your gems from {names.length ? names.join(' and ') : 'your perks'}.</p>;
}

/** What the go gave the Dig Pet: its XP and a new level. Nothing for a pupil with no pet. */
function PetLine({ ended }: { ended: Ended }) {
  const pet = activePet(ended.player);
  if (!pet) return null;
  const name = petOf(pet.kind).name;
  const xp = ended.petXp ?? 0;
  const grew = xp > 0 && petLevel(pet.page.xp - xp) < pet.level;
  return (
    <>
      {xp > 0 ? <p>Your {name} got +{xp} pet XP.</p> : <p className="dd-small">Your {name} has had all its pet XP from goes today. Try Treat Time!</p>}
      {grew && <p className="dd-earned" role="status">Your {name} grew to level {pet.level}: {POWER_LINES[pet.level - 1].name}!</p>}
    </>
  );
}

/** The big gold moment when the Rare Gem Collection is finished: a crown, rays, glitter and the title. */
function GemLordWon() {
  return (
    <div className="dd-gemlord" role="status">
      <span className="dd-gemlord__rays" aria-hidden="true" />
      <span className="dd-gemlord__glitter" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ ['--i' as string]: i }} />)}</span>
      <span className="dd-gemlord__crown" aria-hidden="true">👑</span>
      <p className="dd-gemlord__kicker">Gem Book complete! Gold title won</p>
      <p className="dd-gemlord__name">The Gem Lord</p>
      <p className="dd-gemlord__note">It shows under your name now. Change it any time in My titles.</p>
    </div>
  );
}

// ————————————————————————————————————— The Shop —————————————————————————————————————

export type ShopTab = 'boosts' | 'looks';

/** One shop with two tabs: boosts for the next level, and claw looks that are kept for good. */
export function Shop({ player, level, tab, onTab, basket, onToggle, onStart, canStart, why, advice, now, still, onBuy, onWear, century, onCentury, onBack }: {
  player: Player;
  level: number;
  tab: ShopTab;
  onTab: (t: ShopTab) => void;
  basket: BoostId[];
  onToggle: (id: BoostId) => void;
  onStart: () => void;
  canStart: boolean;
  why: string;
  /** Nugget's advice, with the working (null when help is off). */
  advice: string | null;
  now: Date;
  still: boolean;
  onBuy: (id: string) => void;
  onWear: (slot: Slot, id: string | null) => void;
  century: string[];
  onCentury: (ids: string[]) => void;
  onBack: () => void;
}) {
  const cost = basket.reduce((sum, id) => sum + (id === player.freeBoost ? 0 : boostPrice(id, level)), 0);
  const levelName = nameOfLevel(level).toLowerCase();
  const left = player.coins - cost;
  return (
    <Page id="dd-shop-title" title="Shop" onBack={onBack} coins={player.coins}>
      <div className="dd-shoptabs" role="tablist" aria-label="What to buy">
        {(['boosts', 'looks'] as const).map((t, i) => (
          <button key={t} type="button" role="tab" data-key={String(i + 1)} id={`dd-shoptab-${t}`} aria-selected={tab === t} aria-controls="dd-shoptab-panel" className={`dd-shoptab${tab === t ? ' is-on' : ''}`} onClick={() => onTab(t)}>
            <KeyBadge k={String(i + 1)} />
            <span className="dd-shoptab__name">{t === 'boosts' ? `Boosts for ${levelName}` : 'Claw looks'}</span>
            <span className="dd-shoptab__about">{t === 'boosts' ? 'Help on your next go' : 'Kept for good'}</span>
          </button>
        ))}
      </div>
      <div id="dd-shoptab-panel" role="tabpanel" aria-labelledby={`dd-shoptab-${tab}`}>
        {tab === 'looks' ? <ClawLooks player={player} now={now} still={still} onBuy={onBuy} onWear={onWear} century={century} onCentury={onCentury} /> : (
          <>
            {paintFile('field', 'stall') && <img className="dd-stall" src={paintFile('field', 'stall')} alt="" width={110} height={110} />}
            <p className="dd-soft">Boosts help on your next level only. One of each at most.</p>
            {advice && <p className="dd-advice"><strong>Nugget says:</strong> {advice}</p>}
            <ul className="dd-list">
              {boostsFor(level).map((b) => {
                const inBasket = basket.includes(b.id);
                const free = b.id === player.freeBoost;
                const price = free ? 0 : boostPrice(b.id, level);
                const affordable = inBasket || price <= left;
                return (
                  <li key={b.id} className={`dd-item${inBasket ? ' is-chosen' : ''}`}>
                    {paintFile('boosts', b.id) && <img className="dd-item__icon" src={paintFile('boosts', b.id)} alt="" width={64} height={64} />}
                    <div className="dd-item__body">
                      <h3 className="dd-item__name">{b.name}{free && <span className="dd-chip dd-chip--gold">Free from a sack!</span>}</h3>
                      <p>{b.about}</p>
                      <p className="dd-item__how">
                        {inBasket ? `In your bag.` : free ? 'Free this time.' : `You have ${left}. ${b.name} ${price}. ${affordable ? `You’ll have ${left - price} left.` : `You need ${price - left} more.`}`}
                      </p>
                      <button type="button" className={`button ${inBasket ? 'button--light' : 'button--primary'} dd-btn dd-btn--small`} aria-pressed={inBasket} disabled={!affordable} onClick={() => onToggle(b.id)}>
                        {inBasket ? 'Take it out' : free ? 'Take it (free)' : `Buy for ${price}`}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="dd-row">
              <button type="button" className="button button--play dd-btn dd-btn--big" data-key="enter" onClick={onStart} disabled={!canStart}>
                Start {levelName}{basket.length ? ` with ${basket.length} boost${basket.length > 1 ? 's' : ''}` : ''}
              </button>
            </div>
            {why && <p className="dd-why">{why}</p>}
          </>
        )}
      </div>
    </Page>
  );
}

// ————————————————————————————————————— Gem Book —————————————————————————————————————

const prettyDate = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export type BookTab = 'gems' | 'monsters' | 'fossils' | 'finds' | 'stars';

export function GemBook({ player, backend, onPlayer, onBack, onNoteSeen, start }: {
  player: Player;
  backend: DiamondBackend;
  /** The player as the server last sent it (after fitting or swapping a bone). */
  onPlayer: (p: Player) => void;
  onBack: () => void;
  onNoteSeen?: () => void;
  /** The tab to open on (the level end's "Fossil Museum" button). */
  start?: BookTab;
}) {
  // A one-time note (e.g. a rare gem taken back): kept on screen while the book is open, cleared on the server straight away.
  const [note] = useState(player.note ?? null);
  useEffect(() => { if (note) onNoteSeen?.(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const hasMonsters = digOpen(player) || Object.keys(player.lifetime.monsters ?? {}).length > 0;
  const hasFossils = fossilOpen(player) || Object.keys(player.lifetime.fossils ?? {}).length > 0;
  const hasSpace = asteroidOpen(player) || Object.keys(player.lifetime.space ?? {}).length > 0;
  const [tab, setTab] = useState<BookTab>(start && (start === 'stars' ? hasSpace : hasFossils) ? start : digOpen(player) && !note ? 'monsters' : 'gems');
  const tabs = hasMonsters || hasFossils || hasSpace ? <BookTabs tab={tab} fossils={hasFossils} monsters={hasMonsters} space={hasSpace} onPick={setTab} /> : null;
  if (tabs && tab === 'stars') {
    return (
      <Page id="dd-book-title" title="Star Chart" onBack={onBack}>
        {tabs}
        <StarChart player={player} />
      </Page>
    );
  }
  if (tabs && tab === 'fossils') {
    return (
      <Page id="dd-book-title" title="Fossil Museum" onBack={onBack}>
        {tabs}
        <FossilMuseum player={player} backend={backend} onPlayer={onPlayer} />
      </Page>
    );
  }
  if (tabs && tab === 'finds') {
    return (
      <Page id="dd-book-title" title="Rare Bone Book" onBack={onBack}>
        {tabs}
        <RareBoneBook player={player} />
      </Page>
    );
  }
  if (tabs && tab === 'monsters') {
    return (
      <Page id="dd-book-title" title="Monster Book" onBack={onBack}>
        {tabs}
        <MonsterBook book={player.lifetime.monsters ?? {}} />
      </Page>
    );
  }
  return <GemPages player={player} onBack={onBack} note={note} tabs={tabs} />;
}

function BookTabs({ tab, monsters, fossils, space, onPick }: { tab: BookTab; monsters: boolean; fossils: boolean; space: boolean; onPick: (t: BookTab) => void }) {
  const list = [
    { id: 'gems' as const, name: 'Gem Book', about: 'Gems and rare gems' },
    ...(monsters ? [{ id: 'monsters' as const, name: 'Monster Book', about: 'Monsters from the Monster Dig' }] : []),
    ...(fossils ? [{ id: 'fossils' as const, name: 'Fossil Museum', about: 'Bones from the Fossil Dig' }, { id: 'finds' as const, name: 'Rare Bone Book', about: 'Rare finds from the beds' }] : []),
    ...(space ? [{ id: 'stars' as const, name: 'Star Chart', about: 'Space finds from the Asteroid Mine' }] : []),
  ];
  return (
    <div className="dd-shoptabs" role="tablist" aria-label="Which book">
      {list.map((t, i) => (
        <button key={t.id} type="button" role="tab" data-key={String(i + 1)} aria-selected={tab === t.id} className={`dd-shoptab${tab === t.id ? ' is-on' : ''}`} onClick={() => onPick(t.id)}>
          <KeyBadge k={String(i + 1)} />
          <span className="dd-shoptab__name">{t.name}</span>
          <span className="dd-shoptab__about">{t.about}</span>
        </button>
      ))}
    </div>
  );
}

function GemPages({ player, onBack, tabs, note }: { player: Player; onBack: () => void; tabs: ReactNode; note: Player['note'] | null }) {
  const found = GEMS.filter((g) => player.gemBook[g.id]).length;
  const rare = player.lifetime.rare ?? {};
  const rareFound = RARE_GEMS.filter((g) => rare[g.id]).length;
  const cover = paintFile('rare', 'cover');
  const vault = paintFile('rare', 'vault-800') ?? paintFile('rare', 'vault');
  return (
    <Page id="dd-book-title" title="Gem Book" onBack={onBack}>
      {tabs}
      {note?.kind === 'roseRemoved' && (
        <p className="dd-booknote" role="alert">
          🌹 Fablet Rose removed for the level reset exploit. You reset {note.resets} {note.resets === 1 ? 'time' : 'times'}.
        </p>
      )}
      <section className={`dd-rarebook${rareFound === RARE_GEMS.length ? ' is-complete' : ''}`} aria-labelledby="dd-rarebook-title">
        {vault && <img className="dd-rarebook__vault" src={vault} alt="" aria-hidden="true" />}
        <div className="dd-rarebook__head">
          {cover ? <img className="dd-rarebook__cover" src={cover} alt="" aria-hidden="true" /> : <span className="dd-rarebook__cover dd-rarebook__cover--drawn" aria-hidden="true">💎</span>}
          <div>
            <h3 id="dd-rarebook-title" className="dd-rarebook__title">The Rare Gem Collection</h3>
            <p className="dd-rarebook__lede">Rare gems turn up deep down, now and then. Each one you catch is kept here for good, even after a New Season.</p>
            <div className="dd-rarebook__count" role="img" aria-label={`${rareFound} of ${RARE_GEMS.length} rare gems found`}>
              <div className="dd-rarebook__bar"><div style={{ width: `${(rareFound / RARE_GEMS.length) * 100}%` }} /></div>
              <span>{rareFound} / {RARE_GEMS.length}</span>
            </div>
          </div>
        </div>
        {rareFound === RARE_GEMS.length ? (
          <p className="dd-rarebook__done" role="status">🏆 Complete Collection! You are <span className="dd-gemlord__name">👑 The Gem Lord</span> 🏆</p>
        ) : (
          <p className="dd-rarebook__goal">Find all {RARE_GEMS.length} to win the gold title <strong>👑 The Gem Lord</strong></p>
        )}
        <ul className="dd-rarebook__grid">
          {RARE_GEMS.map((g, i) => <RarePage key={g.id} gem={g} page={rare[g.id]} index={i} />)}
        </ul>
      </section>

      <h3 className="dd-h3 dd-book__season">This season&rsquo;s gems</h3>
      <p className="dd-soft">{found} of {GEMS.length} gems found this season.</p>
      <ul className="dd-book">
        {GEMS.map((g, i) => {
          const page = player.gemBook[g.id];
          return (
            <li key={g.id} className={`dd-book__page${page ? '' : ' is-unknown'}${g.id === 'heartDiamond' ? ' is-heart' : ''}`}>
              <Sprite size={84} draw={(c) => drawGem(c, g.id, 50, 50, 38, { shadow: !page, halo: !!page, book: !!page })} label={page ? `${g.name}: ${GEM_LOOK[g.id].shape}` : 'A gem not found yet'} />
              <h3 className="dd-item__name">{page ? g.name : '???'}</h3>
              {page ? (
                <p className="dd-small">Caught {page.count} · first on {prettyDate(page.first)}</p>
              ) : (
                <p className="dd-small dd-soft">{g.id === 'heartDiamond' ? `Waits at the bottom of level ${LAST_LEVEL}.` : `First found on level ${i + 1}.`}</p>
              )}
            </li>
          );
        })}
      </ul>
    </Page>
  );
}

/** One rare gem's page: a jewel-box card with its painting, or a locked shadow until it's found. */
function RarePage({ gem: g, page, index }: { gem: RareGem; page?: { count: number; first: string }; index: number }) {
  return (
    <li className={`dd-rarepage is-${g.tier}${page ? ' is-found' : ' is-locked'}`} style={{ ['--i' as string]: index }}>
      <span className="dd-rarepage__ribbon">{RARE_TIER_NAME[g.tier]}</span>
      <div className="dd-rarepage__frame">
        <Sprite
          size={132}
          animate={!!page}
          label={page ? `${g.name}: ${GEM_LOOK[g.id].shape}` : 'A rare gem not found yet'}
          draw={(c, t) => {
            if (page) {
              if (!drawBookCard(c, g, t)) { drawRareAura(c, g.id, 50, 50, 20, t); drawGem(c, g.id, 50, 50, 26); }
            } else drawGem(c, g.id, 50, 50, 28, { shadow: true });
          }}
        />
        {!page && <span className="dd-rarepage__q" aria-hidden="true">?</span>}
        {page && <span className="dd-rarepage__shine" aria-hidden="true" />}
        {page && <span className="dd-rarepage__twinkles" aria-hidden="true"><i /><i /><i /><i /></span>}
      </div>
      <h4 className="dd-rarepage__name">{page ? g.name : '? ? ?'}</h4>
      <p className="dd-rarepage__chance">{chanceWords(g)}</p>
      {page ? (
        <>
          <p className="dd-rarepage__about">{g.about}</p>
          <p className="dd-small">Caught {page.count} · first on {prettyDate(page.first)}</p>
        </>
      ) : (
        <p className="dd-small dd-rarepage__hint">{g.tier === 'legendary' ? 'The rarest of all. Will you ever see it?' : 'Not found yet. Keep digging deep!'}</p>
      )}
    </li>
  );
}

/** The painted book card (gem on a velvet cushion) with a soft breathing glow over it. False when it hasn't downloaded. */
function drawBookCard(c: CanvasRenderingContext2D, g: RareGem, t: number): boolean {
  const img = paintNow('book', g.id);
  if (!img) return false;
  c.drawImage(img, 0, 0, 100, 100);
  c.save();
  c.globalCompositeOperation = 'lighter';
  const k = 0.18 + Math.sin(t * 2.2) * 0.1;
  const glow = c.createRadialGradient(50, 46, 2, 50, 46, 34);
  glow.addColorStop(0, `rgba(255,255,255,${k})`);
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = glow;
  c.fillRect(0, 0, 100, 100);
  c.restore();
  return true;
}

// ————————————————————————————————————— Hall of Diamond Finders —————————————————————————————————————

export function Hall({ backend, onBack }: { backend: DiamondBackend; onBack: () => void }) {
  const [rows, setRows] = useState<HallRow[] | null>(null);
  const [trouble, setTrouble] = useState('');
  useEffect(() => {
    let current = true;
    void backend.hall().then((r) => {
      if (!current) return;
      if (r.ok) setRows(r.value); else setTrouble(r.message);
    });
    return () => { current = false; };
  }, [backend]);
  return (
    <Page id="dd-hall-title" title="Hall of Diamond Finders" onBack={onBack}>
      <p className="dd-soft">Everyone at your school who has reached the Heart Diamond, newest first, with the claw they dig with.</p>
      {trouble ? <p className="dd-trouble" role="alert">{trouble}</p> : !rows ? <p role="status">Opening the Hall…</p> : rows.length === 0 ? (
        <p>Nobody has found the Heart Diamond yet. Could you be the first?</p>
      ) : (
        <ul className="dd-hall">
          {rows.map((row, i) => (
            <li key={`${row.name}-${row.found}-${i}`} className={`dd-hall__row${row.me ? ' is-me' : ''}`}>
              <Sprite size={56} box={200} className="dd-hall__claw" draw={(c) => drawRig(c, row.worn, 0.6, true, [], false)} />
              <span className="dd-hall__name">{row.name}{row.me ? ' (you)' : ''}</span>
              <span className="dd-small dd-soft">found it on {prettyDate(row.found)}</span>
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}

// ————————————————————————————————————— How to play —————————————————————————————————————

export function HowToPlay({ onBack }: { onBack: () => void }) {
  const first = LEVELS[0];
  return (
    <Page id="dd-how-title" title="How to play" onBack={onBack}>
      <div className="dd-card dd-how">
        <h3 className="dd-h3">Drop the claw</h3>
        <p>The claw swings from side to side. Press <strong>Drop</strong> (or Space, or tap the ground) and it shoots straight down its line. It grabs the first thing it touches and reels it up.</p>
        <p>Heavy things come up slowly. Rocks are heavy and worth nothing, so aim for the gems!</p>
        <h3 className="dd-h3">Pass the level</h3>
        <p>Each level has a clock and a target. Level 1 gives you {first.seconds} seconds to bank {first.target} gem coins. Reach the target before the clock runs out to pass. On level {LAST_LEVEL}, catch the Heart Diamond.</p>
        <p>After you pass, keep digging for more coins, or press Finish.</p>
        <h3 className="dd-h3">Hold on!</h3>
        <p>Big gems can slip on the way up. A maths question pops up and the clock stops while you answer. Get it right and the claw holds on. Get it wrong and the gem falls back into the rock, where you can catch it again. At most {QUESTION_CAP} questions a level ({QUESTION_CAP_LAST} on level {LAST_LEVEL}).</p>
        <h3 className="dd-h3">Rare gems</h3>
        <p>Sometimes a rare gem is buried near the bottom of a level. It sparkles so you can spot it. At most one turns up on a level, and some are very rare:</p>
        <ul>
          {RARE_GEMS.map((g) => <li key={g.id}><strong>{g.name}</strong> ({RARE_TIER_NAME[g.tier]}): {chanceWords(g)}.</li>)}
        </ul>
        <p>Catch one and it goes in your Gem Book for good, even after a new season. Collect them all for a trophy and the gold title The Gem Lord!</p>
        <h3 className="dd-h3">The Monster Dig</h3>
        <p>Catch the Heart Diamond and a gate opens below it, for good: {CAVERNS.length} caverns full of Maths Monsters. Grab a monster and it may wriggle. Answer the question to hold on; get it wrong and it burrows deeper, where you can grab it again. Each cavern has a goal, like “{goalWords(CAVERNS[0].cavern!.goal)}”. One new cavern a day, and passed caverns are always open for more hunting.</p>
        <ul>
          {DIG_TIERS.map((t) => <li key={t}><strong>{TIER_RULES[t].name}</strong>: about {Math.round(TIER_RULES[t].chance * 1000) / 10}% of monsters{t === 'ultra' ? ', only in the deepest caverns' : ''}.{t === 'uncommon' || t === 'rare' ? ' They walk about.' : t === 'giant' || t === 'ultra' ? ' They pop out, then burrow away again.' : ''}</li>)}
        </ul>
        <p>Any monster can be shiny (1 in {Math.round(1 / SHINY_CHANCE)}). Every monster you catch fills a page of your Monster Book, kept for good. In the caverns the Shop also sells the Monster Lure and the Monster Net.</p>
        <h3 className="dd-h3">The Fossil Dig</h3>
        <p>Pass the last cavern ({levelSpec(LAST_CAVERN).place}) and a new dig opens below it, for good: {BEDS.length} fossil beds, from {BEDS[0].place} to {BEDS[BEDS.length - 1].place}. Fossil bones are buried like gems. Each bed has a goal, like “{bedGoalWords(BEDS[0].bed!.goal)}”. Grab a bone and it may crack. A Hold on! question comes up from your own maths: get it right and the bone comes up; get it wrong and it drops deeper, where you can grab it again.</p>
        <p>Every bone is a <strong>fraction of a skeleton</strong>. The Moa has 2 bones (halves) and the T. rex has 8 (eighths). Bring up a new bone and it waits in the <strong>Fossil Museum</strong> (in Books, on the map). Press <strong>Fit it on!</strong> and you get one short Fit the bone fraction question, the first time each bone goes on. A wrong answer still puts the bone on, and a right one earns a ⭐. A skeleton is finished when its bones make one whole. There are {SKELETONS.length} skeletons and {BONE_COUNT} bones in all, and some skeletons are found in New Zealand.</p>
        <p>One fossil spot in {Math.round(1 / AMMONITE_CHANCE)} holds a shiny <strong>Golden Ammonite</strong>. Spare copies of a bone go in the <strong>Bone Box</strong>: swap 2 spare copies for a bone you’re missing. In the beds the Shop also sells the Fossil Brush and the Dig Map. One new bed a day, and passed beds are always open to replay.</p>
        <h3 className="dd-h3">The Rare Bone Book</h3>
        <p>Now and then a go in the fossil beds buries a <strong>rare find</strong>, like a Moa Egg or a Raptor Claw. It isn’t a skeleton bone. It’s buried deep, and it can crack like a rare bone. There are {RARE_FINDS.length} to find, from Uncommon to Legendary, and the rarest is the <strong>Lily White Bone</strong>: 1 go in {RARE_FINDS[RARE_FINDS.length - 1].oneIn}. Each find you dig up goes in your <strong>Rare Bone Book</strong> (in Books, on the map), kept for good. Every page shows its chance as a percentage, a fraction and “1 in …”, and how many you’d expect by now from the goes you’ve dug.</p>
        <h3 className="dd-h3">The Asteroid Mine</h3>
        <p>Pass the last fossil bed ({levelSpec(LAST_BED).place}) and a mining ship lands on an asteroid, for good: {ASTEROIDS.length} asteroid levels, from {ASTEROIDS[0].place} to {ASTEROIDS[ASTEROIDS.length - 1].place}. Space finds are buried like gems, and each level has a goal, like “{spaceGoalWords(ASTEROIDS[0].asteroid!.goal)}”.</p>
        <p><strong>Things move out there!</strong> Space rocks drift slowly about, some spin round a big rock in a ring, meteor showers knock loose rocks about every 20 seconds, and at the Black Hole Edge the finds slide towards the middle. Watch, then time your drop. There’s <strong>low gravity</strong> too: everything reels up {Math.round((LOW_GRAVITY - 1) * 100)}% faster.</p>
        <p>A find may wobble loose on the way up. A Hold on! question comes up from your own maths, as with gems (at most {QUESTION_CAP} a level, {QUESTION_CAP_LAST} on the last asteroid): right, and it comes up; wrong, and it floats back down where you can grab it again. Each new kind goes in your <strong>Star Chart</strong> (in Books, on the map), kept for good, with a real space fact. There are {SPACE_FINDS.length}, and the last is the <strong>Star Heart</strong>, deep in the last asteroid with big rocks orbiting round it: drop through a gap! One find spot in {Math.round(1 / SHOOTING_STAR_CHANCE)} holds a shiny <strong>Shooting Star</strong>. In the asteroids the Shop also sells the Tractor Beam and the Star Scanner.</p>
        <h3 className="dd-h3">The Jeweller’s Bench</h3>
        <p>Every gem you bring up still pays its coins, and one also drops into your <strong>Gem Pouch</strong> (rare gems and the Heart Diamond too). At the <strong>Jeweller’s Bench</strong> (on the map, next to the Shop) you make {PIECES.length} pieces of jewellery from pouch gems and coins, from a Quartz Ring ({PIECES[0].coins} coins) to the Heart Diamond Crown ({PIECES[PIECES.length - 1].coins} coins). A few also need things from the other digs: monsters in your Monster Book, a whole skeleton, or kinds in your Star Chart.</p>
        <p>Every new piece gets a <strong>Polish!</strong>: {POLISH_QUESTIONS} questions from your own maths. Each right answer adds a sparkle (up to {MAX_SPARKLES} ✨). A wrong answer never takes the piece away. Polish it again any time in the Jewel Case for {POLISH_COST} coins to add more sparkles.</p>
        <p>Your pieces stay in your <strong>Jewel Case</strong> for good. Put one on Nugget and it shows on the map and in the dig. A piece with all {MAX_SPARKLES} sparkles gives +{JEWEL_PERK_PERCENT}% coins on gems while Nugget wears it (on top of a Dig Pet’s Lucky Paw).</p>
        <h3 className="dd-h3">Dig Pets</h3>
        <p>Pass level {EGG_LEVEL} and a <strong>Pet Egg</strong> appears on the map (the Pet button). Choose who hatches: {PETS.map((p) => p.name).join(', ').replace(/, ([^,]*)$/, ' or $1')}. Your pet is yours for good and rides on top of your claw.</p>
        <p>Pets grow from pet XP: {GO_XP.passed} for a passed go and {GO_XP.other} for any other go (at most {DAILY_GO_XP} a day from goes), and from <strong>Treat Time</strong> once a day: {TREAT_QUESTIONS} questions from your own maths. Each right answer is a treat (+{TREAT_XP.right} XP); a wrong one still gives +{TREAT_XP.wrong}. Each pet level adds a power:</p>
        <ul>
          {POWER_LINES.map((p) => <li key={p.level}><strong>Level {p.level}, {p.name}</strong>: {p.text}</li>)}
        </ul>
        <p>Powers never skip a maths question. When a pet reaches level {SECOND_EGG_AT}, a second egg appears, so you can have up to {MAX_PETS} pets and choose which one rides with you.</p>
        <h3 className="dd-h3">Burrow Bosses</h3>
        <p>A boss sleeps at the bottom of each part of the dig: {BOSSES.map((b) => `${b.boss!.name} (${b.boss!.what}, after ${nameOfLevel(b.boss!.after).toLowerCase()})`).join(', ')}. Once you’ve passed that part’s last level, its <strong>lair</strong> opens for good: find it at the bottom of the level map.</p>
        <p>The boss tunnels side to side with <strong>3 glowing weak spots</strong>. Drop the claw on one for a <strong>Strike!</strong>: a question from your own maths (the clock waits). Right, and it’s a big hit. Wrong, and the boss shrugs it off and the spot moves. Hitting the boss anywhere else just bonks off. Every few seconds it kicks a rock up into the field: grab rocks that get in your way. Hit it {BOSSES.map((b) => b.boss!.health).join(', ')} times (boss by boss) in {BOSS_SECONDS} seconds to win. After {BOSS_QUESTION_CAP} questions in a fight, a weak-spot hit counts without one.</p>
        <p>Your first win of each boss each day opens its <strong>Boss Chest</strong> ({BOSSES.map((b) => b.boss!.chest).join(', ')} coins). Rematches any time, for fun and a faster time (they keep {Math.round(REPLAY_COIN_SHARE * 100)}% of the chest). Your first win of each boss gives you its claw look. The <strong>Boss Hall</strong> (on the map) shows every boss, your wins and your fastest time. Beat one with {SPEED_STRIKE_SECONDS} seconds left for <strong>Speed Strike</strong>! Your Dig Pet rides along, but pet powers and jewel perks rest in a boss fight: it’s the same fight for everyone.</p>
        <h3 className="dd-h3">One new level a day</h3>
        <p>You can try today’s new level as many times as you like. Once you pass it, the next level opens tomorrow. Levels you’ve passed are always open to replay. Some days your teacher may give unlimited new levels.</p>
        <h3 className="dd-h3">Stars and coins</h3>
        <p>1 star for passing, 2 for passing with {STAR_TWO_SECONDS} seconds left, 3 for that and catching every kind of gem on the level.</p>
        <p>Passing a new level keeps all its coins. A replay, or a try that falls short, keeps {sharePercent}% of them.</p>
        <p>Mystery sacks hold coins ({SACK.coinsLow + SACK.coinsPerLevel} or more), {SACK.seconds} extra seconds, or a free boost.</p>
        <h3 className="dd-h3">The Shop</h3>
        <p>The Shop has two tabs. <strong>Boosts</strong> help on your next level only:</p>
        <ul>
          {BOOSTS.map((b) => <li key={b.id}><strong>{b.name}</strong> ({b.base} + {b.perLevel} × the {b.asteroids ? 'asteroid' : b.beds ? 'bed' : b.caverns ? 'cavern' : 'level'} number{b.asteroids ? ', asteroids only' : b.beds ? ', beds only' : b.caverns ? ', caverns only' : ''}): {b.id === 'extraTime' ? `${EXTRA_TIME_SECONDS} more seconds.` : b.about}</li>)}
        </ul>
        <p><strong>Claw looks</strong> are kept for good. They change how your claw looks, never how it digs: Common {RARITY_PRICE.common}, Cool {RARITY_PRICE.cool}, Epic {RARITY_PRICE.epic}, Legendary {RARITY_PRICE.legendary} coins. The special of the week costs {Math.round(SPECIAL_SHARE * 100)}% of its price. A few can’t be bought: you win them.</p>
        <h3 className="dd-h3">Achievements and points</h3>
        <ul>
          {ACHIEVEMENTS.map((a) => <li key={a.id}><span aria-hidden="true">{a.emoji}</span> <strong>{a.name}</strong> – {a.for}.</li>)}
        </ul>
        <p>Points: {POINTS.firstPass} for passing a level for the first time, {POINTS.newStar} for each new star, {POINTS.diamond} for the Heart Diamond. Everyone who finds it goes in the Hall of Diamond Finders.</p>
      </div>
    </Page>
  );
}
