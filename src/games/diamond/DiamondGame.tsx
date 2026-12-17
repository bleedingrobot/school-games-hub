/**
 * Diamond Drop: the whole game, talking to a backend (the trial one in the browser for the preview and tests; the
 * `diamond` server function from Stage 3). It keeps which screen is showing and the pupil's saved progress as the
 * backend last sent it. Every rule is the shared one (shared/diamond/).
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useGameKeys } from '../../kit';
import { type BoostId, type Slot } from '../../../shared/diamond/config';
import { nextStep } from '../../../shared/diamond/nextStep';
import { asteroidsOpen, bedsOpen, canStart, cavernsOpen, levelsOpen, newAchievements, type Player } from '../../../shared/diamond/progress';
import { LAST_LEVEL, isAsteroid, isBed, isBoss, isCavern } from '../../../shared/diamond/config';
import { levelName as nameOf, playWords } from './levelNames';
import { BossHall } from './BossHall';
import type { DiamondBackend, Ended, Started } from './backend';
import { LevelMap, type MapButton } from './LevelMap';
import { paintFile } from './art/paint';
import { artLevel } from './art/monsters';
import { GemBook, Hall, HowToPlay, LevelEnd, Shop, type BookTab, type ShopTab } from './Pages';
import { PlayLevel } from './PlayLevel';
import { JewellerBench, type BenchTab } from './JewellerBench';
import { PetPage } from './PetPage';
import { activePet } from '../../../shared/diamond/pets';
import { helpFor, shopAdvice, type TipId } from './guide';
import { useCenturyDays } from '../../century/unlocks';
import { centuryWorn } from './centuryLooks';
import { loadPrefs, savePrefs, wantsLessMotion, type DiamondPrefs } from './prefs';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { AchievementPop } from '../../achievements/AchievementPop';
import { pretendNew } from '../../data/newAchievements';
import './diamond.css';

type Screen = 'map' | 'play' | 'end' | 'shop' | 'book' | 'how' | 'hall' | 'bosses' | 'bench' | 'pet';

export interface GameHandle {
  /** Load the pupil again from the backend (after a preview tool changed it). */
  reload(): void;
}

/** The level a pupil most likely wants next: today's new level if it's open, else their deepest. */
function bestLevel(p: Player, now: Date, unlimited = false, double = false): number {
  const open = levelsOpen(p, now, unlimited, double);
  if (open.next !== null && open.nextOpen) return open.next;
  // Then today's new cavern in the Monster Dig, if it's open to them.
  const caves = cavernsOpen(p, now, unlimited, double);
  if (caves.next !== null && caves.nextOpen) return caves.next;
  // And today's new bed in the Fossil Dig.
  const beds = bedsOpen(p, now, unlimited, double);
  if (beds.next !== null && beds.nextOpen) return beds.next;
  // And today's new asteroid in the Asteroid Mine.
  const rocks = asteroidsOpen(p, now, unlimited, double);
  if (rocks.next !== null && rocks.nextOpen) return rocks.next;
  if (p.deepest < LAST_LEVEL && caves.replays.length) return caves.replays[caves.replays.length - 1];
  return Math.max(1, p.deepest);
}

export function DiamondGame({ backend, extra, onServer = false }: { backend: DiamondBackend; /** The school's server is behind `backend`, so trophies can be won. */ onServer?: boolean; extra?: (h: GameHandle) => ReactNode }) {
  const [player, setPlayer] = useState<Player | null>(null);
  const [clock, setClock] = useState<{ server: number; at: number }>({ server: Date.now(), at: Date.now() });
  const [screen, setScreen] = useState<Screen>('map');
  const [selected, setSelected] = useState(1);
  const [basket, setBasket] = useState<BoostId[]>([]);
  const [shopTab, setShopTab] = useState<ShopTab>('boosts');
  /** The Books page opens on this tab (the level end's Fossil Museum button), else on its usual one. */
  const [benchTab, setBenchTab] = useState<BenchTab>('bench');
  const [bookStart, setBookStart] = useState<BookTab | undefined>(undefined);
  const [started, setStarted] = useState<Started | null>(null);
  const [ended, setEnded] = useState<Ended | null>(null);
  const [achieved, setAchieved] = useState<ReturnType<typeof newAchievements>>([]);
  const [trouble, setTrouble] = useState('');
  const [glow, setGlow] = useState<MapButton | null>(null);
  const [prefs, setPrefsState] = useState<DiamondPrefs>(loadPrefs);
  const [busy, setBusy] = useState(false);
  const [unlimited, setUnlimited] = useState(false);
  const [double, setDouble] = useState(false);
  /** Coins from a quest's Game Coins pouch, opened as the game loaded (said once, on the map). */
  const [pouch, setPouch] = useState(0);
  const still = wantsLessMotion(prefs);
  const centuryDays = useCenturyDays();
  const glowTimer = useRef(0);
  const rootRef = useRef<HTMLDivElement>(null);
  // Keys press the on-screen buttons; off while playing (Space and Enter drop the claw).
  useGameKeys(rootRef, screen !== 'play');

  const now = useCallback(() => new Date(clock.server + (Date.now() - clock.at)), [clock]);

  const load = useCallback(async () => {
    const r = await backend.load();
    if (!r.ok) { setTrouble(r.message); return; }
    setPlayer(r.value.player);
    setUnlimited(r.value.unlimited === true);
    setDouble(r.value.double === true);
    if (r.value.pouch && r.value.pouch.amount > 0) setPouch(r.value.pouch.amount);
    setClock({ server: r.value.now, at: Date.now() });
    setSelected(bestLevel(r.value.player, new Date(r.value.now), r.value.unlimited === true, r.value.double === true));
    setScreen((s) => (s === 'play' ? s : 'map'));
  }, [backend]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => () => window.clearTimeout(glowTimer.current), []);

  const setPrefs = (p: DiamondPrefs) => { setPrefsState(p); savePrefs(p); };
  const onSeen = useCallback((id: TipId | 'guide') => {
    setPrefsState((p) => {
      const next = id === 'guide' ? { ...p, guideAgain: false } : { ...p, seenTips: p.seenTips.includes(id) ? p.seenTips : [...p.seenTips, id] };
      savePrefs(next);
      return next;
    });
  }, []);

  const step = useMemo(() => (player ? nextStep(player, now(), unlimited, double) : null), [player, now, unlimited, double]);

  if (!player || !step) {
    return (
      <div className="dd-root">
        <p className="dd-loading" role="status">{trouble || 'Lowering the claw…'}</p>
      </div>
    );
  }

  const go = (s: Screen) => { setTrouble(''); setGlow(null); setScreen(s); };

  const start = async (level: number) => {
    if (busy) return;
    setBusy(true);
    const r = await backend.levelStart(level, basket);
    setBusy(false);
    if (!r.ok) { setTrouble(r.message); return; }
    setPlayer(r.value.player);
    setBasket([]);
    setStarted(r.value);
    setEnded(null);
    go('play');
  };

  const onEnd = (e: Ended) => {
    setAchieved(newAchievements(player, e.player));
    setPlayer(e.player);
    setEnded(e);
    const p = e.player;
    // After a level, the shop and "again" offer the same level if it wasn't passed, else the best next one.
    // A bed or cavern passed with nothing new open stays on that level, rather than jumping back up to the last level.
    const best = bestLevel(p, now());
    // A boss fight stays on that boss (rematch any time).
    setSelected(isBoss(e.result.level) ? e.result.level : e.result.passed && !((isAsteroid(e.result.level) || isBed(e.result.level) || isCavern(e.result.level)) && best === Math.max(1, p.deepest)) ? best : e.result.level);
    go('end');
  };

  const showMe = () => {
    const b: MapButton = step.button === 'workshop' ? 'shop' : step.button === 'museum' ? 'book' : step.button === 'pet' ? 'pet' : 'play';
    if (step.level) setSelected(step.level);
    setGlow(b);
    window.clearTimeout(glowTimer.current);
    glowTimer.current = window.setTimeout(() => setGlow(null), 4000);
  };

  const buy = async (id: string) => {
    const r = await backend.buy(id);
    if (r.ok) setPlayer(r.value); else setTrouble(r.message);
  };
  const wear = async (slot: Slot, id: string | null) => {
    const r = await backend.wear(slot, id);
    if (r.ok) setPlayer(r.value); else setTrouble(r.message);
  };

  const today = now();
  const help = helpFor(prefs.help, player.lifetime.plays);
  // A new pupil's map lights up Play until they've played once.
  const mapGlow = glow ?? (player.lifetime.plays === 0 && help !== 'off' ? 'play' : null);
  const startable = canStart(player, selected, today, unlimited, double);
  const nextOf = (n: number) => (isAsteroid(n) ? asteroidsOpen(player, today, unlimited, double) : isBed(n) ? bedsOpen(player, today, unlimited, double) : isCavern(n) ? cavernsOpen(player, today, unlimited, double) : levelsOpen(player, today, unlimited, double)).next;
  const why = startable ? '' : selected === nextOf(selected) ? `${nameOf(selected)} opens tomorrow.` : `${nameOf(selected)} is still locked.`;
  const againLabel = ended && isBoss(ended.result.level) ? `Fight ${nameOf(ended.result.level)} again` : ended && ended.result.passed && selected !== ended.result.level ? playWords(selected) : `Play ${nameOf(ended?.result.level ?? selected).toLowerCase()} again`;

  return (
    <div ref={rootRef} className={`dd-root${screen === 'play' ? ' dd-root--play' : screen === 'map' ? ' dd-root--map' : ' dd-root--page'}${still ? ' dd-still' : ''}`}>
      {/* The other screens (Shop, books, Hall, level end…) sit on the chosen level's painting, soft and dim, like the menu. */}
      {screen !== 'play' && screen !== 'map' && (
        <div className="dd-map__art" aria-hidden="true">
          {paintFile('levels', `${artLevel(selected)}-800`) && <img className="dd-map__paint dd-map__paint--page" src={paintFile('levels', `${artLevel(selected)}-800`)} alt="" />}
          <div className="dd-map__shade" />
        </div>
      )}
      {trouble && <p className="dd-trouble" role="alert">{trouble}</p>}
      {screen === 'map' && (
        <LevelMap
          player={player}
          now={today}
          unlimited={unlimited}
          double={double}
          selected={selected}
          onSelect={setSelected}
          onOpen={(b) => {
            if (b === 'play') { void start(selected); return; }
            // The map's Shop opens on claw looks when that's what the next-step line is about.
            if (b === 'shop') setShopTab(step.button === 'workshop' ? 'looks' : 'boosts');
            if (b === 'book') setBookStart(undefined);
            if (b === 'bench') setBenchTab('bench');
            go(b);
          }}
          step={step}
          glow={mapGlow}
          onShowMe={showMe}
          still={still}
          prefs={prefs}
          worn={centuryWorn(player.worn, prefs.century, centuryDays)}
          jewel={player.jewelWorn}
          onPrefs={setPrefs}
        />
      )}
      {screen === 'play' && started && (
        <PlayLevel
          key={started.seed}
          started={started}
          backend={backend}
          prefs={prefs}
          still={still}
          worn={centuryWorn(player.worn, prefs.century, centuryDays)}
          jewel={player.jewelWorn}
          help={help}
          guided={started.level === 1 && (started.starter || prefs.guideAgain)}
          seenTips={prefs.seenTips}
          onSeen={onSeen}
          onEnd={onEnd}
          onTrouble={setTrouble}
          petKind={activePet(player)?.kind}
        />
      )}
      {screen === 'end' && ended && (
        <LevelEnd
          ended={ended}
          unlimited={unlimited}
          double={double}
          againLabel={againLabel}
          onShop={() => { setShopTab('boosts'); go('shop'); }}
          onAgain={() => void start(canStart(player, selected, today, unlimited, double) ? selected : ended.result.level)}
          onMap={() => go('map')}
          onMuseum={() => { setBookStart('fossils'); go('book'); }}
          onFindBook={() => { setBookStart('finds'); go('book'); }}
          onStarChart={() => { setBookStart('stars'); go('book'); }}
          onBossHall={() => go('bosses')}
        />
      )}
      {screen === 'shop' && (
        <Shop
          player={player}
          level={selected}
          tab={shopTab}
          onTab={setShopTab}
          basket={basket}
          onToggle={(id) => setBasket((b) => (b.includes(id) ? b.filter((x) => x !== id) : [...b, id]))}
          onStart={() => void start(selected)}
          canStart={startable && !busy}
          why={why}
          advice={shopAdvice(help, player, selected)}
          now={today}
          still={still}
          onBuy={buy}
          onWear={wear}
          century={prefs.century}
          onCentury={(century) => setPrefs({ ...prefs, century })}
          onBack={() => go('map')}
        />
      )}
      {screen === 'book' && <GemBook player={player} backend={backend} onPlayer={setPlayer} start={bookStart} onBack={() => go('map')} onNoteSeen={() => { void backend.noteSeen().then((r) => { if (r.ok) setPlayer(r.value); }); }} />}
      {screen === 'bench' && <JewellerBench player={player} backend={backend} onPlayer={setPlayer} tab={benchTab} onTab={setBenchTab} still={still} onBack={() => go('map')} />}
      {screen === 'how' && <HowToPlay onBack={() => go('map')} />}
      {screen === 'pet' && <PetPage player={player} backend={backend} now={today} still={still} onPlayer={setPlayer} onBack={() => go('map')} />}
      {screen === 'hall' && <Hall backend={backend} onBack={() => go('map')} />}
      {screen === 'bosses' && <BossHall player={player} now={today} still={still} onFight={(level) => { setSelected(level); void start(level); }} onBack={() => go('map')} />}
      {pouch > 0 && screen === 'map' && (
        <p className="dd-pouch" role="status">
          💰 Quest pouch: +{pouch} coins!
          <button type="button" className="dd-pouch__ok" onClick={() => setPouch(0)}>OK</button>
        </p>
      )}
      {extra && screen !== 'play' && extra({ reload: () => void load() })}
      <TrophyWonLine games={['diamond']} watch={ended} off={!onServer} />
      <AchievementPop games={['diamond']} watch={ended} off={!onServer} pretend={pretendNew('diamond', achieved.map((a) => ({ ...a, how: a.for })))} />
    </div>
  );
}
