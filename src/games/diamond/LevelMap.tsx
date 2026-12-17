/**
 * The level map, Diamond Drop's main menu (docs/DIAMOND-PLAN.md, section 7; redesigned twice, last in
 * docs/DIAMOND-MENU-PLAN.md, "Big dig cards", 17 Dec 2026): a slim top bar with the shortcuts, a big "Keep digging" card
 * with the chosen level's painting and Play, and beside it a painted card for each dig (Levels, Monster Dig, Fossil Dig,
 * Asteroid Mine) plus the Boss Hall. Tapping a dig shows its ten levels and its boss lair. Before the Monster Dig opens
 * there is only one dig, so its levels show straight away.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ASTEROIDS, BEDS, BOSSES, CAVERNS, FIRST_ASTEROID, FIRST_BED, FIRST_CAVERN, LAST_LEVEL, LEVELS, isAsteroid, isBed, isBoss, isCavern, levelSpec, type LevelSpec } from '../../../shared/diamond/config';
import { bossOpen, bossesOpen } from '../../../shared/diamond/progress';
import { drawBossFace } from './art/boss';
import { spaceGoalWords } from '../../../shared/diamond/space';
import { drawAsteroidSign } from './art/space';
import { bedGoalWords } from '../../../shared/diamond/fossils';
import { DIG_MONSTERS, goalWords } from '../../../shared/diamond/caverns';
import { asteroidOpen, asteroidsOpen, bedsOpen, cavernsOpen, digOpen, fossilOpen, levelsOpen, type Player } from '../../../shared/diamond/progress';
import { artLevel, caveTint, monsterUrl } from './art/monsters';
import type { NextStep } from '../../../shared/diamond/nextStep';
import { drawGem, drawNugget } from './art/draw';
import { drawBoneShape } from './art/fossils';
import { levelName, levelNumber, playWords } from './levelNames';
import { paintFile } from './art/paint';
import { drawRig, type Worn } from './art/items';
import { drawWornJewel } from './art/jewels';
import type { DiamondPrefs } from './prefs';
import { HubLink, SoundButton } from './HubButtons';
import { PhoneFullScreenButton, TurnPhoneCard } from '../../components/PhoneKit';
import { Sprite } from './Sprite';
import { activePet, eggsEarned, eggsWaiting, petMood, petsOf, treatOpen } from '../../../shared/diamond/pets';
import { nzDate } from '../../../shared/diamond/progress';
import { drawPet, drawPetEgg } from './art/pets';

/** The colour of each level's chamber wall, from the topsoil down to the diamond heart. */
const CHAMBER = ['#7d4f25', '#b86236', '#7f7665', '#232b45', '#33254c', '#1b344c', '#7c6d57', '#52332d', '#331512', '#24163d'];
/** A boss lair's colour, behind its own painting. */
const LAIR = '#1a0906';

/** Where a pupil stands on one level or cavern. */
export function levelState(player: Player, now: Date, unlimited: boolean, n: number, double = false) {
  if (isBoss(n)) {
    // A boss fight: open for good once its part's last level was passed, never limited; "passed" once beaten.
    const b = levelSpec(n).boss!;
    const open = bossOpen(player, b.id);
    return { passed: open && (player.lifetime.bosses?.[b.id]?.wins ?? 0) > 0, isNext: open, nextOpen: open, stars: 0 };
  }
  if (isAsteroid(n)) {
    const open = asteroidsOpen(player, now, unlimited, double);
    const deepest = FIRST_ASTEROID - 1 + (player.rocks?.deepest ?? 0);
    return { passed: asteroidOpen(player) && n <= deepest, isNext: n === open.next, nextOpen: open.nextOpen, stars: player.rocks?.stars[n - FIRST_ASTEROID] ?? 0 };
  }
  if (isBed(n)) {
    const open = bedsOpen(player, now, unlimited, double);
    const deepest = FIRST_BED - 1 + (player.beds?.deepest ?? 0);
    return { passed: fossilOpen(player) && n <= deepest, isNext: n === open.next, nextOpen: open.nextOpen, stars: player.beds?.stars[n - FIRST_BED] ?? 0 };
  }
  if (isCavern(n)) {
    const open = cavernsOpen(player, now, unlimited, double);
    const deepest = FIRST_CAVERN - 1 + (player.caves?.deepest ?? 0);
    return { passed: digOpen(player) && n <= deepest, isNext: n === open.next, nextOpen: open.nextOpen, stars: player.caves?.stars[n - FIRST_CAVERN] ?? 0 };
  }
  const open = levelsOpen(player, now, unlimited, double);
  return { passed: n <= player.deepest, isNext: n === open.next, nextOpen: open.nextOpen, stars: player.stars[n - 1] ?? 0 };
}

/** A cavern's sign: a first-form monster that lives there. */
const caveMonster = (spec: LevelSpec) => {
  const h = spec.cavern!.habitat;
  return (DIG_MONSTERS.find((s) => s.stage === 1 && s.rarity !== 'ultra' && (h === 'all' ? s.family === ['fractopus', 'squaremander', 'dozepebble', 'kilokiwi'][spec.level % 4] : s.type === h)) ?? DIG_MONSTERS[0]).id;
};
/** A fossil bed's sign: a bone (the Golden Ammonite on bed 10 is for the Museum, so a bone here too). */
const bedSign = (c: CanvasRenderingContext2D, size: number) => drawBoneShape(c, 50, 50, size, -0.5);

type Tab = 'levels' | 'dig' | 'beds' | 'rocks';
/** The tab a boss's lair sits at the bottom of. */
const bossTab = (after: number): Tab => (after >= FIRST_ASTEROID ? 'rocks' : after >= FIRST_BED ? 'beds' : after >= FIRST_CAVERN ? 'dig' : 'levels');

export type MapButton = 'play' | 'shop' | 'bench' | 'book' | 'how' | 'hall' | 'pet' | 'bosses';

/** Each dig on its card: the tab it opens, its name, what its levels are called and what opens it. */
const DIGS: { tab: Tab; name: string; levels: readonly LevelSpec[]; first: number; lock: string }[] = [
  { tab: 'levels', name: 'The Dig', levels: LEVELS, first: 1, lock: '' },
  { tab: 'dig', name: 'Monster Dig', levels: CAVERNS, first: FIRST_CAVERN, lock: 'Find the Heart Diamond to open it' },
  { tab: 'beds', name: 'Fossil Dig', levels: BEDS, first: FIRST_BED, lock: 'Pass all 10 caverns to open it' },
  { tab: 'rocks', name: 'Asteroid Mine', levels: ASTEROIDS, first: FIRST_ASTEROID, lock: 'Pass all 10 fossil beds to open it' },
];

export function LevelMap({
  player,
  now,
  unlimited = false,
  double = false,
  selected,
  onSelect,
  onOpen,
  step,
  glow,
  onShowMe,
  still,
  prefs,
  worn,
  jewel,
  onPrefs,
}: {
  player: Player;
  now: Date;
  /** The teacher's switch: the next new level is open even after one today. */
  unlimited?: boolean;
  double?: boolean;
  selected: number;
  onSelect: (level: number) => void;
  onOpen: (b: MapButton) => void;
  step: NextStep;
  /** The button "Show me" has lit up. */
  glow: MapButton | null;
  onShowMe: () => void;
  still: boolean;
  prefs: DiamondPrefs;
  /** What's worn, with the Century Club looks on top. */
  worn: Worn;
  /** The Jewel Case piece Nugget wears (Jeweller's Bench). */
  jewel?: string;
  onPrefs: (p: DiamondPrefs) => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  const dig = digOpen(player);
  const fossils = fossilOpen(player);
  const rocks = asteroidOpen(player);
  const isOpen = (t: Tab) => (t === 'levels' ? true : t === 'dig' ? dig : t === 'beds' ? fossils : rocks);
  const tabOf = (n: number): Tab => (isBoss(n) ? bossTab(levelSpec(n).boss!.after) : rocks && isAsteroid(n) ? 'rocks' : fossils && isBed(n) ? 'beds' : dig && isCavern(n) ? 'dig' : 'levels');
  // The right-hand side shows the dig cards, or one dig's levels. With only one dig open, its levels show straight away.
  const [view, setView] = useState<Tab | 'digs'>('digs');
  const shown: Tab | 'digs' = dig ? view : 'levels';
  // "Show me" (or anything else) choosing a level in another dig opens that dig's levels, so the pupil sees it lit up.
  const lastSel = useRef(selected);
  useEffect(() => {
    if (lastSel.current !== selected && view !== 'digs' && tabOf(selected) !== view) setView(tabOf(selected));
    lastSel.current = selected;
  }, [selected]); // eslint-disable-line react-hooks/exhaustive-deps

  /** The level a pupil most likely wants in a dig: its next one, else the deepest passed. */
  const bestIn = (t: Tab) => {
    if (t === 'rocks') { const o = asteroidsOpen(player, now, unlimited, double); return o.next ?? FIRST_ASTEROID - 1 + Math.max(1, player.rocks?.deepest ?? 1); }
    if (t === 'beds') { const o = bedsOpen(player, now, unlimited, double); return o.next ?? FIRST_BED - 1 + Math.max(1, player.beds?.deepest ?? 1); }
    if (t === 'dig') { const o = cavernsOpen(player, now, unlimited, double); return o.next ?? FIRST_CAVERN - 1 + Math.max(1, player.caves?.deepest ?? 1); }
    const o = levelsOpen(player, now, unlimited, double);
    return o.next ?? Math.max(1, player.deepest);
  };
  const openDig = (t: Tab) => {
    setView(t);
    if (tabOf(selected) !== t) onSelect(bestIn(t));
  };
  const deepestIn = (t: Tab) => (t === 'rocks' ? player.rocks?.deepest ?? 0 : t === 'beds' ? player.beds?.deepest ?? 0 : t === 'dig' ? player.caves?.deepest ?? 0 : player.deepest);
  const starsIn = (t: Tab) => (t === 'rocks' ? player.rocks?.stars : t === 'beds' ? player.beds?.stars : t === 'dig' ? player.caves?.stars : player.stars)?.reduce((a, b) => a + b, 0) ?? 0;

  const settingsRef = useRef<HTMLDetailsElement>(null);
  const trail = useRef<[number, number][]>([]);
  const sel = levelState(player, now, unlimited, selected, double);
  const canPlay = sel.passed || (sel.isNext && sel.nextOpen);
  const why = sel.isNext && !sel.nextOpen ? `${levelName(selected)} opens tomorrow.` : !canPlay ? `${levelName(selected)} is still locked.` : '';

  const pick = levelSpec(selected);
  const pickPassed = sel.passed;
  const pickNext = sel.isNext;
  const pickLocked = !pickPassed && !pickNext;
  const pickStars = sel.stars;
  const pickArtLevel = artLevel(selected);
  const pickArt = paintFile('levels', `${pickArtLevel}`);
  const pickBoss = pick.boss;
  // The Pet button: from the first Pet Egg (level 5 passed) on, with the pet's own happy or sleepy face.
  const pet = activePet(player);
  const showPet = eggsEarned(player) > 0 || petsOf(player).length > 0;
  const petBadge = eggsWaiting(player) > 0 ? 'Egg!' : treatOpen(player, nzDate(now)) ? 'Treats!' : null;
  const mood = petMood(player, nzDate(now));
  const anyBoss = bossesOpen(player).length > 0;
  const beaten = BOSSES.filter((b) => (player.lifetime.bosses?.[b.boss!.id]?.wins ?? 0) > 0).length;

  /** A small picture for a level or a dig: its gem, monster, bone or asteroid. */
  const signOf = (spec: LevelSpec, size: number, className?: string): ReactNode =>
    spec.asteroid ? <Sprite size={size} className={className} draw={(c) => drawAsteroidSign(c, 30)} />
      : spec.bed ? <Sprite size={size} className={className} draw={(c) => bedSign(c, 30)} />
        : spec.cavern ? <img className={className} src={monsterUrl(caveMonster(spec))} alt="" width={size} height={size} />
          : <Sprite size={size} className={className} draw={(c) => drawGem(c, spec.gem, 50, 52, 38)} />;

  /** A shortcut in the top bar: a picture and a word (just the picture on a phone). Its number key still works, but no
   * number shows on it: James found the numbers confusing (17 Dec 2026). */
  const shortcut = (b: MapButton, key: string, icon: ReactNode, word: string, badge?: string | null, label?: string) => (
    <button type="button" className={`dd-short${glow === b ? ' dd-glow' : ''}`} data-key={key} onClick={() => onOpen(b)} aria-label={label} title={label ?? word}>
      <span className="dd-short__icon" aria-hidden="true">{icon}</span>
      <span className="dd-short__word">{word}</span>
      {badge && <span className="dd-short__badge">{badge}</span>}
    </button>
  );

  /** One level's tile in a dig: its painting, number, name and stars. */
  const tile = (spec: LevelSpec) => {
    const n = spec.level;
    const st = levelState(player, now, unlimited, n, double);
    const locked = !st.passed && !st.isNext;
    const tomorrow = st.isNext && !st.nextOpen;
    const state = st.passed ? `passed, ${st.stars} of 3 stars` : tomorrow ? 'opens tomorrow' : st.isNext ? 'open now' : 'locked';
    const deepest = levelNumber(n) === deepestIn(tabOf(n)) && st.passed;
    const art = paintFile('levels', `${artLevel(n)}-800`);
    const tint = caveTint(n);
    return (
      <li key={n}>
        <button
          type="button"
          className={`dd-lv${locked ? ' is-locked' : ''}${st.passed ? ' is-passed' : ''}${selected === n ? ' is-selected' : ''}${tomorrow ? ' is-tomorrow' : ''}${st.isNext && !tomorrow ? ' is-next' : ''}`}
          style={locked ? undefined : { backgroundImage: `${tint ? `linear-gradient(${tint}, ${tint}), ` : ''}url(${art ?? ''})`, backgroundColor: CHAMBER[artLevel(n) - 1] ?? LAIR }}
          onClick={() => onSelect(n)}
          aria-pressed={selected === n}
          aria-label={`${levelName(n)}, ${spec.place}: ${state}`}
        >
          <span className="dd-lv__num" aria-hidden="true">{levelNumber(n)}</span>
          {deepest && <span className="dd-lv__you" aria-hidden="true">Deepest</span>}
          {!locked && signOf(spec, 30, 'dd-lv__sign')}
          <span className="dd-lv__name" aria-hidden="true">{locked ? '🔒' : spec.place}</span>
          <span className="dd-lv__state" aria-hidden="true">
            {st.passed ? <>{'★★★'.slice(0, st.stars)}<span className="is-off">{'★★★'.slice(0, 3 - st.stars)}</span></> : tomorrow ? 'Tomorrow' : st.isNext ? 'Next!' : ''}
          </span>
        </button>
      </li>
    );
  };

  /** A boss's lair, under its dig's levels, with the boss's face (asleep while locked). */
  const lair = (spec: LevelSpec) => {
    const b = spec.boss!;
    const open = bossOpen(player, b.id);
    const wins = player.lifetime.bosses?.[b.id]?.wins ?? 0;
    const state = !open ? 'locked' : wins ? `beaten ${wins} ${wins === 1 ? 'time' : 'times'}` : 'open: fight it!';
    return (
      <button
        key={spec.level}
        type="button"
        className={`dd-lair${open ? '' : ' is-locked'}${wins ? ' is-passed' : ''}${selected === spec.level ? ' is-selected' : ''}`}
        onClick={() => onSelect(spec.level)}
        aria-pressed={selected === spec.level}
        aria-label={`Boss lair: ${b.name}, ${b.what}: ${state}`}
      >
        <Sprite size={40} className="dd-lair__face" draw={(c, t) => drawBossFace(c, b.id, t, !open, still)} />
        <span className="dd-lair__name" aria-hidden="true">{open ? `${b.name}’s lair` : 'Boss lair'}</span>
        <span className="dd-lair__state" aria-hidden="true">{!open ? '🔒 Pass every level above' : wins ? `🏆 × ${wins}` : 'Fight!'}</span>
      </button>
    );
  };

  /** A dig's card: its painting, its sign, how far in you are, or what opens it. */
  const digCard = (d: (typeof DIGS)[number]) => {
    const open = isOpen(d.tab);
    const deep = deepestIn(d.tab);
    const all = d.levels.length;
    const best = open ? bestIn(d.tab) : d.first;
    const art = paintFile('levels', `${artLevel(open ? best : d.first)}-800`);
    const done = deep >= all;
    const nextWords = done ? 'All done!' : `Next: ${levelName(best).toLowerCase()}`;
    return (
      <button
        key={d.tab}
        type="button"
        className={`dd-digcard${open ? '' : ' is-locked'}${tabOf(selected) === d.tab ? ' is-on' : ''}`}
        style={{ backgroundImage: art ? `url(${art})` : undefined, backgroundColor: CHAMBER[artLevel(d.first) - 1] ?? LAIR }}
        onClick={() => open && openDig(d.tab)}
        aria-disabled={!open}
        aria-label={open ? `${d.name}: ${deep} of ${all} passed, ${starsIn(d.tab)} stars. ${nextWords}` : `${d.name}: locked. ${d.lock}.`}
      >
        {open && done && <span className="dd-digcard__done" aria-hidden="true">All done</span>}
        <span className="dd-digcard__sign" aria-hidden="true">{!open ? <span className="dd-digcard__lock">🔒</span> : d.tab === 'levels' ? <Sprite size={48} draw={(c) => drawGem(c, 'heartDiamond', 50, 50, 38)} /> : signOf(d.levels[0], 48)}</span>
        <span className="dd-digcard__name" aria-hidden="true">{d.name}</span>
        <span className="dd-digcard__line" aria-hidden="true">
          {open ? <><span>{deep} of {all}</span><span>{done ? `${starsIn(d.tab)} ★` : nextWords}</span></> : <span>{d.lock}</span>}
        </span>
        {open && <span className="dd-digcard__bar" aria-hidden="true"><i style={{ width: `${Math.round((deep / all) * 100)}%` }} /></span>}
      </button>
    );
  };

  const shownDig = DIGS.find((d) => d.tab === shown);
  const goalLine = pickBoss
    ? (pickLocked ? `Pass ${levelName(pickBoss.after).toLowerCase()} to wake ${pickBoss.name}` : `Hit a weak spot ${pickBoss.health} times in ${pick.seconds} seconds`)
    : pickNext && !sel.nextOpen ? 'Opens tomorrow'
      : pickNext ? (pick.asteroid ? `${spaceGoalWords(pick.asteroid.goal)} in ${pick.seconds} seconds` : pick.bed ? `${bedGoalWords(pick.bed.goal)} in ${pick.seconds} seconds` : pick.cavern ? `${goalWords(pick.cavern.goal)} in ${pick.seconds} seconds` : `Bank ${pick.target} in ${pick.seconds} seconds`)
        : pickPassed ? null
          : pick.asteroid ? 'Pass the asteroids before it to fly out here' : pick.bed ? 'Pass the beds above to dig down here' : pick.cavern ? 'Pass the caverns above to dig down here' : 'Pass the levels above to dig down here';
  // Nugget's next-step line, unless it only says again what the card already shows (the chosen level is the next one).
  const nuggetWords = step.button === 'play' && step.level === selected && !pickBoss && sel.nextOpen ? `Your next new ${levelName(selected).split(' ')[0].toLowerCase()} is ready. Good luck!` : step.text;
  const tag = pickBoss ? (pickLocked ? 'Asleep' : 'Boss fight') : pickLocked ? 'Locked' : pickPassed ? 'Play again' : sel.nextOpen ? 'Keep digging' : 'Tomorrow';

  return (
    <section className={`dd-map${still ? ' is-still' : ''}`} aria-labelledby="dd-map-title">
      {/* The chosen level's painting, soft and dim behind everything. */}
      <div className="dd-map__art" aria-hidden="true">
        {pickArt ? <img key={selected} className="dd-map__paint" src={paintFile('levels', `${pickArtLevel}-800`) ?? pickArt} alt="" /> : <div key={selected} className="dd-map__paint" style={{ background: (CHAMBER[pickArtLevel - 1] ?? LAIR) }} />}
        <div className="dd-map__shade" />
        {!still && Array.from({ length: 10 }, (_, i) => <span key={i} className="dd-spark" style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i * 0.83) % 7}s`, animationDuration: `${6 + (i % 5)}s` }} />)}
      </div>

      <header className="dd-bar">
        <HubLink />
        <h2 id="dd-map-title" ref={heading} tabIndex={-1} className="dd-title">Diamond Drop</h2>
        <nav className="dd-shorts" aria-label="Diamond Drop places">
          {shortcut('shop', '1', '🛒', 'Shop', player.freeBoost ? 'Free!' : null)}
          {shortcut('bench', '2', <Sprite size={26} draw={(c) => drawGem(c, 'ruby', 50, 52, 34)} />, 'Bench', null, 'Jeweller’s Bench')}
          {shortcut('book', '3', '📖', dig ? 'Books' : 'Gem Book')}
          {showPet && shortcut('pet', '6', pet ? <Sprite size={26} animate={!still} draw={(c, t) => drawPet(c, pet.kind, 50, 55, 80, pet.level, t, still, mood)} /> : <Sprite size={26} animate={!still} draw={(c, t) => drawPetEgg(c, 50, 50, 80, t, still)} />, 'Pet', petBadge)}
          {shortcut('hall', '4', '🏆', 'Hall', null, 'Hall of Finders')}
        </nav>
        <span className="dd-chip dd-chip--coins"><span aria-hidden="true">🪙</span> {player.coins}<span className="dd-sr"> coins</span></span>
        <button type="button" className={`button button--light-outline dd-btn dd-btn--small dd-hubbtn dd-hubbtn--round${glow === 'how' ? ' dd-glow' : ''}`} data-key="5" onClick={() => onOpen('how')} aria-label="How to play" title="How to play"><span aria-hidden="true">❓</span></button>
        <details className="dd-settings" ref={settingsRef}>
          <summary className="dd-hubbtn dd-hubbtn--round" aria-label="Settings" title="Settings"><span aria-hidden="true">⚙️</span></summary>
          <div className="dd-settings__panel">
            <p className="dd-settings__title">Settings</p>
            <label className="dd-check">
              <input type="checkbox" checked={still} onChange={(e) => onPrefs({ ...prefs, lessMotion: e.target.checked })} />
              Less motion (no sparkles or shaking)
            </label>
            <label className="dd-check">
              <input type="checkbox" checked={prefs.slower} onChange={(e) => onPrefs({ ...prefs, slower: e.target.checked })} />
              Slower game (more time to aim)
            </label>
            <fieldset className="dd-help">
              <legend>Help from Nugget</legend>
              {(['auto', 'lots', 'some', 'off'] as const).map((h) => (
                <label key={h} className="dd-check">
                  <input type="radio" name="dd-help" checked={prefs.help === h} onChange={() => onPrefs({ ...prefs, help: h })} />
                  {h === 'auto' ? 'Less as I get better' : h === 'lots' ? 'Lots' : h === 'some' ? 'Some' : 'Off'}
                </label>
              ))}
            </fieldset>
            <div className="dd-row">
              <button
                type="button"
                className="button button--light dd-btn dd-btn--small"
                onClick={() => { onPrefs({ ...prefs, guideAgain: true, seenTips: [], help: prefs.help === 'off' ? 'auto' : prefs.help }); setView('levels'); onSelect(1); }}
              >
                Replay the guide
              </button>
              <button type="button" className="button button--play dd-btn dd-btn--small" onClick={() => { if (settingsRef.current) settingsRef.current.open = false; }}>Done</button>
            </div>
            {prefs.guideAgain && <p className="dd-small" role="status">Nugget will guide your next go at level 1.</p>}
          </div>
        </details>
        <SoundButton />
        <PhoneFullScreenButton className="button button--light-outline dd-btn dd-btn--small dd-hubbtn dd-hubbtn--round" />
      </header>
      {/* An upright phone: the dig field is wide, so it plays bigger sideways (it still works upright). */}
      <TurnPhoneCard want="landscape" game="diamond" />

      {/* The chosen level, big: its painting, the claw over its gem, what to do there, and Play. */}
      <div className={`dd-go${pickLocked ? ' is-locked' : ''}${pickBoss ? ' is-boss' : ''}`} key={selected}>
        {pickArt ? <img className="dd-go__paint" src={pickArt} alt="" style={{ background: `${(CHAMBER[pickArtLevel - 1] ?? LAIR)} url(${paintFile('levels', `${pickArtLevel}-800`) ?? ''}) center / cover` }} /> : <div className="dd-go__paint" style={{ background: (CHAMBER[pickArtLevel - 1] ?? LAIR) }} />}
        <span className="dd-go__tag">{tag}</span>
        <div className="dd-go__pic" aria-hidden="true">
          <Sprite size={110} box={200} className="dd-go__rig" draw={(c, t) => drawRig(c, worn, t, still, trail.current, false)} animate />
          {pickBoss ? <Sprite size={120} className={`dd-go__gem${still || pickLocked ? '' : ' dd-float'}`} draw={(c, t) => drawBossFace(c, pickBoss.id, t, pickLocked, still)} animate={!still && !pickLocked} />
            : pickLocked ? <span className="dd-go__lock">🔒</span>
              : <span className={`dd-go__gem${still ? '' : ' dd-float'}`}>{signOf(pick, 120)}</span>}
        </div>
        <div className="dd-go__words">
          <p className="dd-go__level">{pickBoss ? `Boss · ${pickBoss.what}` : `${dig ? `${DIGS.find((d) => d.tab === tabOf(selected))!.name} · ` : ''}${levelName(selected)}`}</p>
          <p className="dd-go__place">{pickBoss ? pickBoss.name : pickLocked ? 'Still locked' : pick.place}</p>
          {goalLine ? <p className="dd-go__goal">{goalLine}</p> : <p className="dd-go__goal dd-go__stars" aria-label={`${pickStars} of 3 stars`}>{'★★★'.slice(0, pickStars)}<span className="is-off">{'★★★'.slice(0, 3 - pickStars)}</span></p>}
          <button type="button" className={`button button--play dd-btn dd-btn--big dd-go__play${glow === 'play' ? ' dd-glow' : ''}`} data-key="enter" onClick={() => onOpen('play')} disabled={!canPlay} aria-describedby={why ? 'dd-why' : undefined}>
            <span aria-hidden="true">▶ </span>{playWords(selected)}
          </button>
          {why && <p id="dd-why" className="dd-why">{why}</p>}
          <div className="dd-nugget">
            <Sprite size={52} className="dd-nugget__kiwi" draw={(c, t) => { drawNugget(c, 46, 96, 82, worn.hat, glow ? 'point' : 'wave', t, still); drawWornJewel(c, jewel, 46, 96, 82); }} animate={!still} />
            <p className="dd-nugget__text" aria-live="polite">{nuggetWords}</p>
            <button type="button" className="dd-nugget__show" onClick={onShowMe}>Show me</button>
          </div>
        </div>
      </div>

      {/* The digs, or one dig's levels. */}
      <div className="dd-digs">
        {shown === 'digs' ? (
          <>
            <p className="dd-digs__head">Pick a dig</p>
            <div className="dd-digs__grid">{DIGS.map(digCard)}</div>
            {anyBoss && (
              <button type="button" className={`dd-bosses${glow === 'bosses' ? ' dd-glow' : ''}`} data-key="7" onClick={() => onOpen('bosses')}>
                <span className="dd-bosses__faces" aria-hidden="true">
                  {BOSSES.map((b) => <Sprite key={b.level} size={36} draw={(c, t) => drawBossFace(c, b.boss!.id, t, !bossOpen(player, b.boss!.id), still)} />)}
                </span>
                <span className="dd-bosses__name">Boss Hall</span>
                <span className="dd-bosses__count">{beaten} of {BOSSES.length} beaten</span>
              </button>
            )}
          </>
        ) : (
          <>
            <div className="dd-digs__top">
              {dig && <button type="button" className="button button--light-outline dd-btn dd-btn--small dd-hubbtn dd-back" onClick={() => setView('digs')}><span aria-hidden="true">← </span>All digs</button>}
              <p className="dd-digs__title">{shownDig!.name}</p>
              <p className="dd-digs__deepest">Deepest: {deepestIn(shown) || 'not yet'}</p>
            </div>
            <ol className="dd-lvs" aria-label={`${shownDig!.name}: the levels`}>{shownDig!.levels.map(tile)}</ol>
            {shown === 'levels' && (
              <p className="dd-heart">
                <Sprite size={34} className={still ? undefined : 'dd-pulse'} draw={(c) => drawGem(c, 'heartDiamond', 50, 50, 38, { halo: true })} />
                {player.lifetime.found > 0 ? 'The Heart Diamond: found!' : `The Heart Diamond waits at the bottom of level ${LAST_LEVEL}.`}
              </p>
            )}
            {BOSSES.filter((spec) => bossTab(spec.boss!.after) === shown).map(lair)}
          </>
        )}
      </div>
    </section>
  );
}
