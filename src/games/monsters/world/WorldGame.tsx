/**
 * Maths Monsters, the world: walk around, talk, find wild monsters in the long grass, meet
 * trainers, heal. The map is a canvas (pixel art); everything you read or press (the talk box,
 * the settings, the team strip, the arrows) is normal HTML so screen readers work. Battles are
 * the N.3 `BattleScreen`, shown in place of the map and handing the new team back.
 *
 * The game lives in memory; the page around it (MonstersPlay) saves it.
 */
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SkillPack } from '../../../../shared/maths/skillPack';
import type { TopicId } from '../../../../shared/maths/skillPacks';
import type { BattleSetup } from '../../../../shared/monsters/engine';
import { maxHpOf, type Monster } from '../../../../shared/monsters/rules';
import { RAW_MAPS, WORLD_MAPS } from '../../../../shared/monsters/maps';
import type { TiledMap } from '../../../../shared/monsters/world/mapLoader';
import type { Dir, GameMap, Thing, WorldState } from '../../../../shared/monsters/world/types';
import { arrivalOf } from '../RareArrival';
import { badgeName, cometBattle, finishBattle, launchTo, giantBattle, meet, placeAt, trainerBattle, wildBattle, type InteractOutcome, type Maps, type WorldOptions } from '../../../../shared/monsters/world/world';
import type { Giant } from '../../../../shared/monsters/quests/giants';
import { coldEggs, coldWords, eggWarmth } from '../../../../shared/monsters/quests/eggs';
import { nextStep } from '../../../../shared/monsters/quests/nextStep';
import { badgeStep, hatchRings, podTwinkles, puzzleTwinkles, questMarks, questOf, type QuestOptions } from '../../../../shared/monsters/world/questWorld';
import { describeLoot } from '../../../../shared/monsters/world/rewards';
import { useSound } from '../../../sound';
import { playSound, type GameSound } from '../../sounds';
import type { BattleReport } from '../../../../shared/monsters/save/check';
import { BattleScreen, type BattleResult, type LadderMaths } from '../BattleScreen';
import { MonsterArt } from '../art/MonsterArt';
import { HubButtons } from '../HubButtons';
import { monsterPic, personPic, preload, scenePic } from '../art/painted';
import { nameOf } from '../text';
import { MapMenu, type MenuPage } from './MapMenu';
import { WalkController, type ControllerEvents } from './controller';
import { drawFrame, paintedVersion, ringPhase, scaleFor, tileAt, twinklePhase, type Scene } from './render';
import type { WorldSettings } from './settings';
import { loadSheets, paintMap, TileCache } from './tiles';
import './world.css';
import { BlastOff, MoonsLit } from './BlastOff';
import type { LaunchTo } from '../../../../shared/monsters/world/planet';
import { trackUrl, useMusic, type Track } from '../../classlive/music';

export interface WorldGameProps {
  initial: WorldState;
  settings: WorldSettings;
  onSettingsChange: (s: WorldSettings) => void;
  maps?: Maps;
  rawMaps?: Record<string, TiledMap>;
  /** The test page's "More battles" switch. */
  fast?: boolean;
  /** Today's battle limit is reached: no wild battles and no trainers until tomorrow (Towers stay open). */
  resting?: boolean;
  /** The teacher turned the alien world off for the class (AW.10). */
  alienOff?: boolean;
  /** Change `nonce` to move the player: the test page's "Teleport to". */
  teleport?: { nonce: number; map: string; x: number; y: number; facing?: Dir };
  /** Change `nonce` to change the game state: the test page's "Give me all badges" and "Give me a full team and bag". */
  cheat?: { nonce: number; apply: (s: WorldState) => WorldState };
  /** True while a battle has the screen (so the test page can hide its own chrome). */
  onBattling?: (on: boolean) => void;
  onState?: (s: WorldState) => void;
  /** A battle is over: what happened in it (for saving), and the trainer if it was a trainer battle. Called before the world carries on. */
  onBattle?: (report: BattleReport, trainer?: Thing) => void;
  /** Something worth saving just happened (the nurse healed the team). */
  onMoment?: (kind: 'heal' | 'launch') => void;
  /** The topics the teacher left on (every topic when left out). */
  enabledTopics?: readonly TopicId[];
  /** Tests pass a fixed random source and fake questions. */
  random?: () => number;
  packFor?: (topic: TopicId) => SkillPack;
  /** The student's maths ladder: every battle question comes from it (see BattleScreen). */
  ladder?: LadderMaths;
  /** Tests set 0 to skip every pause. */
  timeScale?: number;
  /** Today's NZ day, the pupil, and the days of play the database has counted (quests, the notice board, eggs and weather). */
  quest?: QuestOptions;
}

interface TalkState {
  speaker?: string;
  pages: string[];
  at: number;
  after?: () => void;
}

type Scene2 = { kind: 'walk' } | { kind: 'flash'; setup: BattleSetup; trainer?: Thing; giant?: Giant; comet?: string } | { kind: 'battle'; setup: BattleSetup; trainer?: Thing; giant?: Giant; comet?: string; key: number };

const KEYS: Record<string, Dir> = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right',
};
const TALK_KEYS = new Set([' ', 'Enter', 'e', 'E']);

/** What changes the quest "!" marks: flags, quest steps and bits (team levels change only after a battle, which redraws anyway). */
const questKey = (w: WorldState) => {
  const q = w.quest;
  return q ? `${q.flags.length}|${Object.values(q.quests).map((s) => `${s.step}.${s.n}${s.ready ? 'r' : ''}`).join()}|${Object.values(q.bits).join()}|${w.badges.length}` : '';
};

export function WorldGame({
  initial, settings, onSettingsChange, maps = WORLD_MAPS, rawMaps = RAW_MAPS, fast = false, resting = false, alienOff = false, teleport, cheat, onBattling, onState, onBattle, onMoment, enabledTopics, random, packFor, ladder, timeScale = 1, quest = {},
}: WorldGameProps) {
  const [world, setWorld] = useState<WorldState>(initial);
  const [scene, setScene] = useState<Scene2>({ kind: 'walk' });
  /** The rocket is blasting off to this world (alien world plan AW.2). */
  const [blast, setBlast] = useState<LaunchTo | null>(null);
  /** The ending: the Star Keeper beaten or caught (alien world plan AW.5). */
  const [ending, setEnding] = useState(false);
  const [talk, setTalk] = useState<TalkState | null>(null);
  const [menu, setMenu] = useState<{ page: MenuPage; from: 'menu' | 'object'; puzzle?: string } | null>(null);
  const [sheets, setSheets] = useState<TileCache | null>(null);
  const [loadError, setLoadError] = useState(false);
  // Planet Numora's own music (AW.11): the Star Domes, the Star Keeper's hall, and the planet outside. Earth keeps the
  // game's track (GameMusic on the game page); a missing file falls back to it too.
  const area = WORLD_MAPS[world.map]?.area ?? 0;
  const planetTrack: Track | null = world.map === 'keeper-hall' ? 'game-monsters-keeper' : world.map.startsWith('dome-') ? 'game-monsters-dome' : area >= 7 ? 'game-monsters-numora' : null;
  useMusic(planetTrack && trackUrl(planetTrack) ? planetTrack : null, true);

  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const size = useRef({ w: 0, h: 0, dpr: 1, scale: 2 });
  const scenes = useRef(new Map<string, Scene>());
  const fade = useRef({ at: -1e9 });
  const battleKey = useRef(0);
  const opts = useMemo<WorldOptions>(() => ({ maps, fast, resting, ...quest, ...(alienOff ? { alienOff } : {}) }), [maps, fast, resting, alienOff, quest.day, quest.player, quest.playDays]); // eslint-disable-line react-hooks/exhaustive-deps

  // Always-current copies, so the controller's callbacks never use an old one.
  const { soundOn } = useSound();
  const live = useRef({ scene, talk, menu, settings, onState, onBattle, onMoment, timeScale, soundOn });
  live.current = { scene, talk, menu, settings, onState, onBattle, onMoment, timeScale, soundOn };
  const playDays = useRef(0);
  playDays.current = quest.playDays ?? 0;
  /** Plays a sound, but only when the hub's speaker button is on. */
  const cue = useCallback((sound: GameSound) => {
    if (live.current.soundOn) playSound(sound);
  }, []);

  const ctrl = useRef<WalkController | null>(null);

  const startBattle = useCallback((setup: BattleSetup, trainer?: Thing, giant?: Giant, comet?: string) => {
    const ts = live.current.timeScale;
    cue('flash');
    // You have now met these monsters: they go in the monster book even if you run away.
    ctrl.current!.patch(meet(ctrl.current!.state, setup.foes));
    // Fetch the pictures during the flash, so the battle doesn't stutter while they arrive: the two monsters, the background and the trainer.
    const mine = setup.team.find((m) => m.hp > 0);
    const scene = scenePic(ctrl.current!.state.map);
    preload(
      monsterPic(setup.foes[0].species, setup.foes[0].shiny),
      mine && monsterPic(mine.species, mine.shiny),
      window.matchMedia?.('(max-width: 900px)').matches ? scene.small : scene.wide,
      trainer && personPic(trainer.name),
    );
    const go = () => setScene({ kind: 'battle', setup, trainer, giant, comet, key: ++battleKey.current });
    if (ts === 0) go();
    else {
      setScene({ kind: 'flash', setup, trainer, giant, comet });
      window.setTimeout(go, 520 * ts);
    }
  }, [cue]);

  const showTalk = useCallback((t: { speaker?: string; pages: string[]; after?: () => void }) => {
    ctrl.current!.lock();
    cue('blip');
    setTalk({ ...t, at: 0 });
  }, [cue]);

  if (!ctrl.current) {
    const events: ControllerEvents = {
      onState: (s) => {
        setWorld(s);
        live.current.onState?.(s);
      },
      onWild: (t) => startBattle(wildBattle(ctrl.current!.state, t)),
      onTrainer: (trainer) => {
        const state = ctrl.current!.state;
        showTalk({ speaker: trainer.name, pages: trainer.pages, after: () => startBattle(trainerBattle(state, opts, trainer), trainer) });
      },
      onTalk: (out: InteractOutcome) => {
        if (out.cue) cue(out.cue);
        if (out.cue === 'heal') live.current.onMoment?.('heal');
        showTalk({
          speaker: out.talk!.speaker,
          pages: out.talk!.pages,
          after: out.challenge
            ? () => startBattle(trainerBattle(ctrl.current!.state, opts, out.challenge!), out.challenge)
            : out.giant
              ? () => startBattle(giantBattle(ctrl.current!.state, opts, out.giant!), undefined, out.giant)
              : out.comet
              ? () => startBattle(cometBattle(ctrl.current!.state, opts, out.comet!), undefined, undefined, out.comet)
              : out.open
              ? () => setMenu({ page: out.open!, from: 'object', puzzle: out.puzzle })
              : out.launch
              ? () => {
                  ctrl.current!.lock();
                  setBlast(out.launch!);
                }
              : undefined,
        });
      },
      onLines: (lines) => showTalk({ pages: lines }),
      onEnter: () => {
        // Walking through a door fades in from white: skipped for people who asked their computer for less motion.
        if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) fade.current.at = performance.now();
        cue('door');
      },
    };
    ctrl.current = new WalkController(initial, opts, events, timeScale);
  }
  useEffect(() => ctrl.current!.setOptions(opts), [opts]);

  // A new game or a loaded one starts with the keyboard on the map, not lost on the page behind.
  useEffect(() => {
    stage.current?.focus({ preventScroll: true });
  }, []);

  // Load the pictures.
  useEffect(() => {
    let live = true;
    loadSheets().then(
      (s) => {
        if (!live) return;
        const cache = new TileCache(s, Object.values(rawMaps)[0].tilesets);
        // Paint every map now, so walking through a door never has to wait for one.
        for (const m of Object.values(maps)) scenes.current.set(m.id, { map: m, frames: paintMap(m, rawMaps[m.id], cache), cache });
        setSheets(cache);
      },
      () => live && setLoadError(true),
    );
    return () => {
      live = false;
    };
  }, [rawMaps]); // eslint-disable-line react-hooks/exhaustive-deps

  const sceneFor = (cache: TileCache, map: GameMap): Scene => {
    let s = scenes.current.get(map.id);
    if (!s) {
      s = { map, frames: paintMap(map, rawMaps[map.id], cache), cache };
      scenes.current.set(map.id, s);
    }
    return s;
  };

  // Teleport (test page).
  const lastNonce = useRef(teleport?.nonce);
  useEffect(() => {
    if (!teleport || teleport.nonce === lastNonce.current) return;
    lastNonce.current = teleport.nonce;
    setTalk(null);
    setMenu(null);
    setScene({ kind: 'walk' });
    ctrl.current!.unlock();
    ctrl.current!.jump({ ...placeAt(ctrl.current!.state, teleport.map, teleport.x, teleport.y, teleport.facing), beaten: [] });
  }, [teleport]);

  // The test page's "Give me ..." buttons.
  const lastCheat = useRef(cheat?.nonce);
  useEffect(() => {
    if (!cheat || cheat.nonce === lastCheat.current) return;
    lastCheat.current = cheat.nonce;
    ctrl.current!.patch(cheat.apply(ctrl.current!.state));
  }, [cheat]);

  // Eggs: checked once the map is ready. Gone cold (4 days in a row without a battle) or getting cold today.
  const eggsChecked = useRef(false);
  useEffect(() => {
    if (eggsChecked.current || !quest.day || !sheets) return;
    eggsChecked.current = true;
    const q = questOf(ctrl.current!.state);
    const r = coldEggs(q, quest.day);
    if (r.lost.length) {
      ctrl.current!.patch({ ...ctrl.current!.state, quest: r.q });
      showTalk({ pages: [coldWords.lost(r.lost.length)] });
    } else if (eggWarmth(q, quest.day) === 'cooling') showTalk({ pages: [coldWords.cooling] });
  }, [quest.day, sheets, showTalk]);

  const walking = scene.kind === 'walk' && !talk && !menu;
  useEffect(() => {
    onBattling?.(scene.kind === 'battle');
  }, [scene.kind, onBattling]);

  // Walking is locked whenever something else has the screen.
  useEffect(() => {
    if (walking) ctrl.current!.unlock();
    else ctrl.current!.lock();
  }, [walking]);

  // The clock for walking: about 60 times a second, on a timer so it also runs in tests.
  useEffect(() => {
    const id = window.setInterval(() => ctrl.current!.tick(performance.now()), 16);
    return () => window.clearInterval(id);
  }, []);

  // Drawing.
  useEffect(() => {
    const el = canvas.current;
    const holder = stage.current;
    if (!el || !holder || !sheets || scene.kind !== 'walk') return;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    const resize = () => {
      const r = holder.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      size.current = { w: Math.max(1, Math.round(r.width * dpr)), h: Math.max(1, Math.round(r.height * dpr)), dpr, scale: scaleFor(r.height, dpr) };
      el.width = size.current.w;
      el.height = size.current.h;
      lastKey = '';
    };
    let lastKey = '';
    let raf = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const c = ctrl.current!;
      const view = c.view(now);
      const sc = sceneFor(sheets, maps[view.state.map]);
      const f = Math.max(0, 1 - (now - fade.current.at) / 280);
      const water = sc.frames.length > 1 ? Math.floor(now / 700) % 2 : 0;
      const twinkles = [...podTwinkles(view.state, maps[view.state.map]), ...puzzleTwinkles(view.state, maps[view.state.map])];
      const rings = hatchRings(view.state, maps[view.state.map], playDays.current);
      const actors = [...view.actors].map(([id, a]) => `${id}${a.x.toFixed(2)}${a.y.toFixed(2)}${a.facing}`).join();
      const key = `${view.x.toFixed(3)},${view.y.toFixed(3)},${view.state.facing},${view.state.map},${water},${f.toFixed(2)},${view.noticed},${actors},${view.walking},${view.state.badges.length},${view.state.chests.length},${questKey(view.state)},${paintedVersion()},${twinkles.map((_, i) => twinklePhase(now, i)).join('')},${rings.length ? `${rings.map((r) => `${r.x}.${r.y}`).join()}:${ringPhase(now)}` : ''}`;
      if (key === lastKey) return;
      lastKey = key;
      const t0 = performance.now();
      drawFrame(ctx, { width: size.current.w, height: size.current.h, scale: size.current.scale, scene: sc, view, now, fade: f, quests: questMarks(view.state, maps[view.state.map]), twinkles, rings });
      perf.draws += 1;
      perf.drawMs += performance.now() - t0;
      perf.worst = Math.max(perf.worst, performance.now() - t0);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(holder);
    resize();
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheets, scene.kind, maps, rawMaps]);

  const advance = useCallback(() => {
    const t = live.current.talk;
    if (!t) return;
    if (t.at + 1 < t.pages.length) {
      cue('blip');
      setTalk({ ...t, at: t.at + 1 });
    } else {
      setTalk(null);
      t.after?.();
      stage.current?.focus();
    }
  }, [cue]);

  // The keyboard.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest('input, select, textarea, [role="dialog"], .mb')) return;
      const L = live.current;
      if (L.scene.kind !== 'walk') return;
      if (L.menu) return; // the menu handles its own keys
      if (L.talk) {
        if (TALK_KEYS.has(e.key) || e.key === 'Escape') {
          if (target?.closest('.mw-talk__next')) return; // the button handles its own press
          e.preventDefault();
          advance();
        }
        return;
      }
      if (e.key === 'm' || e.key === 'M' || e.key === 'Escape') {
        e.preventDefault();
        if (!e.repeat) setMenu({ page: 'main', from: 'menu' });
        return;
      }
      const dir = KEYS[e.key];
      if (dir) {
        e.preventDefault();
        if (!e.repeat) ctrl.current!.press(dir, performance.now());
      } else if (TALK_KEYS.has(e.key) && !target?.closest('button')) {
        e.preventDefault();
        if (!e.repeat) ctrl.current!.talk();
      }
    };
    const onUp = (e: KeyboardEvent) => {
      const dir = KEYS[e.key];
      if (dir) ctrl.current!.release(dir);
    };
    const onBlur = () => (['up', 'down', 'left', 'right'] as Dir[]).forEach((d) => ctrl.current!.release(d));
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [advance]);

  // Focus the Next button when someone starts talking, so Space / Enter work and screen readers land there.
  const nextButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (talk) nextButton.current?.focus({ preventScroll: true });
  }, [talk?.at, !!talk]); // eslint-disable-line react-hooks/exhaustive-deps

  const onCanvasTap = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (live.current.talk) {
      advance();
      return;
    }
    if (!walking) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * size.current.w;
    const py = ((e.clientY - r.top) / r.height) * size.current.h;
    const view = ctrl.current!.view(performance.now());
    const [tx, ty] = tileAt(px, py, { width: size.current.w, height: size.current.h, scale: size.current.scale, scene: scenes.current.get(view.state.map)!, view });
    ctrl.current!.tap(tx, ty);
  };

  /** The map after a battle, and what it earned. Pure, so the Victory page can show the prizes before they are given. */
  const settle = (result: BattleResult) => {
    const trainer = scene.kind === 'battle' ? scene.trainer : undefined;
    const giant = scene.kind === 'battle' ? scene.giant : undefined;
    const comet = scene.kind === 'battle' ? scene.comet : undefined;
    const foes = scene.kind === 'battle' ? scene.setup.foes : [];
    return finishBattle(ctrl.current!.state, { ...result, foes: foes.map((f) => f.species), ...(result.outcome === 'caught' ? { caught: foes[0] } : {}), ...(giant ? { giant } : {}), ...(comet ? { comet } : {}) }, trainer, opts);
  };
  /** The prize lines for the Victory page: a trainer's items, a badge, then bits and quest news. */
  const prizeFor = (result: BattleResult): string[] => {
    if (result.outcome === 'lost' || result.outcome === 'ran') return [];
    const trainer = scene.kind === 'battle' ? scene.trainer : undefined;
    const { prize } = settle(result);
    return [
      ...(prize.loot && trainer ? [`${trainer.name} gave you ${describeLoot(prize.loot)}.`] : []),
      ...(prize.badge ? [`You earned the ${badgeName(prize.badge)}!`] : []),
      ...(prize.lines ?? []),
    ];
  };

  const onBattleDone = (result: BattleResult) => {
    const c = ctrl.current!;
    const trainer = scene.kind === 'battle' ? scene.trainer : undefined;
    const giant = scene.kind === 'battle' ? scene.giant : undefined;
    const comet = scene.kind === 'battle' ? scene.comet : undefined;
    if (scene.kind === 'battle') {
      live.current.onBattle?.(
        {
          id: crypto.randomUUID(), map: c.state.map, ...(trainer ? { trainer: trainer.id } : {}), ...(giant ? { giant: giant.id } : {}), ...(comet ? { comet } : {}),
          setup: structuredClone(scene.setup), steps: result.steps, outcome: result.outcome,
        },
        trainer,
      );
    }
    const { state: next } = settle(result);
    c.jump(next);
    setScene({ kind: 'walk' });
    if (result.outcome === 'lost') {
      showTalk({ speaker: undefined, pages: ['Your team is tired, so you hurried back to your last healing spot. Everyone is rested and nothing was lost!'] });
      return;
    }
    // The Star Keeper: the moons light up again.
    if (giant?.id === 'starkeeper' && (result.outcome === 'won' || result.outcome === 'caught')) {
      c.lock();
      setEnding(true);
      return;
    }
    // The prizes were shown on the Victory page; a beaten trainer still has their say.
    if (result.outcome === 'won' && trainer) {
      showTalk({ speaker: trainer.name, pages: trainer.winPages?.length ? trainer.winPages : ['Well battled!'] });
    }
  };

  const map = maps[world.map];
  const portrait = talk?.speaker ? personPic(talk.speaker, true) : undefined;
  const dpadButton = (dir: Dir, label: string, glyph: string) => (
    <button
      key={dir}
      type="button"
      className={`mw-dpad__${dir}`}
      aria-label={label}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture?.(e.pointerId);
        ctrl.current!.press(dir, performance.now());
      }}
      onPointerUp={() => ctrl.current!.release(dir)}
      onPointerCancel={() => ctrl.current!.release(dir)}
      onClick={(e) => {
        if (e.detail === 0) {
          ctrl.current!.press(dir, performance.now());
          ctrl.current!.release(dir);
        }
      }}
    >
      <span aria-hidden="true">{glyph}</span>
    </button>
  );

  if (scene.kind === 'battle') {
    return (
      <div className="mw-battle">
        <h1 className="sr-only">Maths Monsters battle</h1>
        <BattleScreen
          key={scene.key}
          setup={scene.setup}
          settings={settings}
          onSettingsChange={(s) => onSettingsChange({ ...settings, ...s })}
          onFinish={onBattleDone}
          prizeFor={prizeFor}
          random={random}
          packFor={packFor}
          ladder={ladder}
          timeScale={timeScale}
          enabledTopics={enabledTopics}
          place={world.map}
          trainer={scene.trainer?.name}
          powerUp
          look={world.look}
          owned={world.owned}
        />
      </div>
    );
  }

  return (
    <div className="mw">
      <h1 className="sr-only">Maths Monsters</h1>
      <p className="sr-only" role="status">{`You are in ${map.name}.`}</p>
      <div
        className={`mw-stage${scene.kind === 'flash' ? ` is-flash${scene.setup.kind === 'wild' ? ` is-flash--${arrivalOf(scene.setup.foes[0])?.tone ?? 'plain'}` : ''}` : ''}`}
        ref={stage}
        tabIndex={-1}
        data-testid="mw-stage"
        data-map={world.map}
        data-x={world.x}
        data-y={world.y}
        data-facing={world.facing}
      >
        <canvas
          ref={canvas}
          className="mw-canvas"
          role="img"
          aria-label={`The map of ${map.name}. Walk with the arrow keys or W A S D, or tap a spot. Press Space to talk.`}
          onPointerDown={onCanvasTap}
        />
        {ending && (
          <MoonsLit
            onDone={() => {
              setEnding(false);
              ctrl.current!.unlock();
              showTalk({ pages: [
                'Both moons shine over Planet Numora again! Every alien monster wakes up happy.',
                'Zib runs in, jumping up and down. "You did it! You are a hero of TWO worlds!"',
                'Your rocket is still on the pad. Fly home any time, and come back to catch every alien.',
              ] });
            }}
          />
        )}
        {blast && (
          <BlastOff
            to={blast}
            onDone={() => {
              const landed = launchTo(ctrl.current!.state, blast, opts);
              setBlast(null);
              ctrl.current!.jump(landed.state);
              ctrl.current!.unlock();
              cue('door');
              live.current.onMoment?.('launch');
              const hello = blast === 'numora' ? ['Welcome to Planet Numora! Everything here is alien: the monsters, the plants, even the rocks.', 'Your Earth monsters get space helmets. Out here a different type wheel counts.'] : ['Home sweet Earth! The rocket is parked on the pad. Hop in any time to fly back.'];
              showTalk({ pages: [...hello, ...landed.lines] });
            }}
          />
        )}
        {!sheets && <p className="mw-loading">{loadError ? 'The map pictures did not load. Try reloading.' : 'Loading the map…'}</p>}
        <div className="mw-hud">
          <HubButtons />
          <span className="mw-place">{map.name}</span>
          <TeamStrip team={world.team} />
          {settings.tips ? (
            <div className="mw-next">
              <NextLine world={world} quest={quest} />
              <button type="button" className="mw-next__hide" onClick={() => onSettingsChange({ ...settings, tips: false })} aria-label="Hide tips" title="Hide tips">✕</button>
            </div>
          ) : (
            <button type="button" className="mw-tipsbtn" onClick={() => onSettingsChange({ ...settings, tips: true })} aria-label="Show tips" title="Show tips">
              <span aria-hidden="true">💡</span>
            </button>
          )}
          <button type="button" className="mw-gear" onClick={() => setMenu({ page: 'main', from: 'menu' })} aria-haspopup="dialog" aria-keyshortcuts="M Escape">Menu</button>
        </div>
        {settings.dpad && (
          <div className="mw-controls">
            <div className="mw-dpad">
              {dpadButton('up', 'Walk up', '▲')}
              {dpadButton('left', 'Walk left', '◀')}
              {dpadButton('right', 'Walk right', '▶')}
              {dpadButton('down', 'Walk down', '▼')}
            </div>
            <button type="button" className="mw-talkbtn" onClick={() => ctrl.current!.talk()}>Talk</button>
          </div>
        )}
        {menu && (
          <MapMenu
            page={menu.page}
            from={menu.from}
            world={world}
            settings={settings}
            onSettingsChange={onSettingsChange}
            onGo={(page) => setMenu({ page, from: 'menu' })}
            onClose={() => {
              setMenu(null);
              stage.current?.focus({ preventScroll: true });
            }}
            onChange={(next) => ctrl.current!.patch(next)}
            onTravel={(next, lines) => {
              setMenu(null);
              ctrl.current!.jump(next);
              stage.current?.focus({ preventScroll: true });
              if (lines.length) showTalk({ pages: lines });
            }}
            map={map}
            questOpts={quest}
            puzzle={menu.puzzle}
          />
        )}
      </div>
      <div className={`mw-talk${!talk && !settings.tips ? ' is-quiet' : ''}${!talk ? ' is-idle' : ''}`} onClick={talk ? advance : undefined}>
        {/* Decorative: the name is in the words beside it. */}
        {portrait && <img className="mw-talk__face" src={portrait} alt="" decoding="async" draggable={false} />}
        <div className="mw-talk__text" role="status" aria-live="polite" aria-atomic="true">
          {talk && (
            <>
              {talk.speaker && <strong className="mw-talk__who">{talk.speaker}: </strong>}
              {talk.pages[talk.at]}
            </>
          )}
        </div>
        {talk ? (
          <button type="button" className="mw-talk__next mw-btn" ref={nextButton} onClick={(e) => { e.stopPropagation(); advance(); }}>
            {talk.at + 1 < talk.pages.length ? 'Next' : 'Done'}
          </button>
        ) : settings.tips && (
          <p className="mw-talk__hint">
            <span className="mw-hint-keys">Arrow keys or W A S D to walk · Space to talk · or tap the map</span>
            <span className="mw-hint-touch">Tap the map to walk · tap a person or sign to talk to them</span>
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * The little team picture strip. It only changes when the team does, so walking (a new world state every step)
 * does not draw six monster pictures again each step: on a slow Chromebook that was most of the cost of a step.
 */
const TeamStrip = memo(function TeamStrip({ team }: { team: readonly Monster[] }) {
  return (
    <ul className="mw-team" aria-label="Your team">
      {team.map((m, i) => {
        const hp = m.hp / maxHpOf(m);
        return (
          <li key={i} aria-label={`${nameOf(m.species)}, level ${m.level}, ${hp >= 1 ? 'full health' : hp <= 0 ? 'tired' : `${Math.round(hp * 100)} percent health`}`}>
            <MonsterArt species={m.species} shiny={m.shiny} size={30} still />
            <span className="mw-team__bar" aria-hidden="true"><span style={{ width: `${Math.round(hp * 100)}%` }} className={hp < 0.3 ? 'is-low' : ''} /></span>
          </li>
        );
      })}
    </ul>
  );
});

/** The "what next" line: one sentence saying what to do now. */
const NextLine = memo(function NextLine({ world, quest }: { world: WorldState; quest: QuestOptions }) {
  const q = questOf(world);
  const step = nextStep(q, { badges: world.badges, playDays: quest.playDays ?? 0, day: quest.day, player: quest.player, badgeStep: badgeStep(world) });
  return <p className="mw-next__text" aria-live="polite"><span aria-hidden="true">➜ </span>{step.text}</p>;
});

/** Drawing cost, kept for the test page's smoothness check (read from the browser console: `__mmPerf`). */
const perf = { draws: 0, drawMs: 0, worst: 0 };
(globalThis as { __mmPerf?: typeof perf }).__mmPerf = perf;
