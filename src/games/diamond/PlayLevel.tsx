/**
 * Playing one level (docs/DIAMOND-PLAN.md, section 7): the shared engine stepped at a fixed rate, drawn on a canvas from
 * its state, with one big Drop button (also Space, Enter or tapping the field). The tick of each Drop that counts is
 * recorded and sent to the server at the end, which replays the level to get the result. A slip pauses the steps and
 * shows the Hold on! question; the server's mark decides whether the claw holds on. Nothing here changes a rule: the
 * picture only reads the engine's state. Nugget's guided first go and first-time tips come from ./guide.ts.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { CLAW_R, FIELD_H, FIELD_W, LAST_LEVEL, PIVOT, RARE_TIER_NAME, TICKS_PER_SECOND, chanceWords, gemOf, isRare, levelSpec, rareOf, type DigTier, type GemId, type RareId } from '../../../shared/diamond/config';
import { TIER_RULES, digTierOf, goalWords, type Caught } from '../../../shared/diamond/caverns';
import { answer as answerSlip, startLevel, step, type LevelState, type Phase } from '../../../shared/diamond/engine';
import { AMMONITE, FIND_TIER_NAMES, chanceWords as findChance, findOf, isFind } from '../../../shared/diamond/fossils';
import { direction, monstersIn, rareIn, shownAt, thingAt, type Thing } from '../../../shared/diamond/field';
import { drawFind, drawFossil, drawFossilLabel, fossilName } from './art/fossils';
import { drawBlackHole, drawShower, drawSpaceFind, drawSpaceLabel } from './art/space';
import { SHOOTING_STAR, STAR_HEART, showerNow, spaceName } from '../../../shared/diamond/space';
import { levelName } from './levelNames';
import { drawBoss, drawWeakSpot } from './art/boss';
import { patrolDir } from '../../../shared/diamond/bosses';
import { TIER_COLOUR, artLevel, drawMonster, monsterName, monsterUrl } from './art/monsters';
import { Effects, NUGGET_SPOT, drawRareAura, drawRareGleam, drawAmbient, drawClaw, drawCrab, drawGem, drawNugget, drawRock, drawRope, drawSack, drawTrail, drawWideBackground, drawWinch } from './art/draw';
import type { Worn } from './art/items';
import { drawWornJewel } from './art/jewels';
import { paintFile, paintNow } from './art/paint';
import type { DiamondBackend, Ended, Started } from './backend';
import { factText } from './factText';
import { Sprite } from './Sprite';
import { TIPS, guideStep, showsTip, type Help, type TipId } from './guide';
import { stepsPerSecond, type DiamondPrefs } from './prefs';
import { SNIFF_SECONDS, petOf, type PetKind } from '../../../shared/diamond/pets';
import { drawPet, drawSniffGlow } from './art/pets';

/** How far below the winch the claw hangs while it swings (looks only). */
const HANG = 40;

interface Hud {
  seconds: number;
  banked: number;
  /** Monsters brought up (Monster Dig). */
  monsters: number;
  /** Fossils brought up (Fossil Dig). */
  fossils: number;
  /** Space finds brought up (Asteroid Mine). */
  space: number;
  /** Hits on the boss (boss fights). */
  hits: number;
  coins: number;
  passed: boolean;
  busy: boolean;
}

interface Tumble { gem: GemId; id: number; from: [number, number]; to: [number, number]; start: number }

const hudOf = (s: LevelState): Hud => ({
  seconds: Math.ceil(Math.max(0, s.endTick - s.tick) / TICKS_PER_SECOND),
  banked: s.banked,
  monsters: s.monsters.length,
  fossils: s.fossils.length,
  space: s.space.length,
  hits: s.bossHits,
  coins: s.coins,
  passed: s.passTick !== null,
  busy: s.phase !== 'swing',
});

export function PlayLevel({
  started,
  backend,
  prefs,
  still,
  worn,
  jewel,
  help,
  guided,
  seenTips,
  onSeen,
  onEnd,
  onTrouble,
  petKind,
}: {
  started: Started;
  /** The Dig Pet riding on the claw (its level and powers come from `started.pet`). */
  petKind?: PetKind;
  backend: DiamondBackend;
  prefs: DiamondPrefs;
  /** Less motion. */
  still: boolean;
  worn: Worn;
  /** The Jewel Case piece Nugget wears (Jeweller's Bench). */
  jewel?: string;
  /** How much Nugget helps (Lots / Some / Off). */
  help: Help;
  /** The guided first go (a new pupil's first level 1, or "Replay the guide"). */
  guided: boolean;
  seenTips: readonly string[];
  /** A first-time tip was shown, or the guide finished or was skipped ('guide'). */
  onSeen: (id: TipId | 'guide') => void;
  onEnd: (ended: Ended) => void;
  onTrouble: (message: string) => void;
}) {
  const spec = levelSpec(started.level);
  const last = started.level === LAST_LEVEL;
  const cavern = spec.cavern;
  const bed = spec.bed;
  const asteroid = spec.asteroid;
  /** A Burrow Boss fight (levels 101 to 104). */
  const boss = spec.boss;
  /** The level whose sparkles a fight's lair borrows (its part's last level: stars in the Asteroid Mine's). */
  const scene = boss ? boss.after : started.level;
  /** Star Scanner: show which space find each one is. */
  const scanner = started.boosts.includes('starScanner');
  /** Dig Map: show whose bone each buried fossil is. */
  const digMap = started.boosts.includes('digMap');
  /** The level whose painting this level shows (a cavern borrows one until it has its own). */
  const art = artLevel(started.level);
  const stateRef = useRef<LevelState>(null as unknown as LevelState);
  if (!stateRef.current) stateRef.current = startLevel(started.level, started.seed, started.boosts, started.starter, started.field ?? started.seed, started.pet ?? 0, started.jewel ?? false);
  const drops = useRef<number[]>([]);
  const finishAt = useRef<number | null>(null);
  const wantFinish = useRef(false);
  const ending = useRef(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  /** Where the field sits in the window: the canvas covers the whole window and draws the field here. */
  const fieldBox = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [hud, setHud] = useState<Hud>(() => hudOf(stateRef.current));
  const [paused, setPaused] = useState(false);
  const [slot, setSlot] = useState<number | null>(null);
  const [say, setSay] = useState('');
  // A rare gem in this level: a big banner when the level starts, and another when it's caught.
  const rareGem = useRef((rareIn(stateRef.current.things)?.gem ?? null) as RareId | null).current;
  const [rareBanner, setRareBanner] = useState<{ gem: RareId; caught: boolean; key: number } | null>(rareGem ? { gem: rareGem, caught: false, key: 0 } : null);
  useEffect(() => {
    if (!rareBanner) return;
    const t = window.setTimeout(() => setRareBanner(null), rareBanner.caught ? 2900 : 4800);
    return () => window.clearTimeout(t);
  }, [rareBanner]);
  // Rare Bone Book: a banner when a rare find is brought up (epic and legendary ones get the long, full show).
  const [findBanner, setFindBanner] = useState<{ id: string; key: number } | null>(null);
  useEffect(() => {
    if (!findBanner) return;
    const t = window.setTimeout(() => setFindBanner(null), ['epic', 'legendary'].includes(findOf(findBanner.id)?.tier ?? '') ? 6000 : 4200);
    return () => window.clearTimeout(t);
  }, [findBanner]);
  // Monster Dig: a banner when the cavern holds something special (the rarest buried first), and when one is caught.
  const special = useRef(bestMonster(stateRef.current.things)).current;
  const [monsterBanner, setMonsterBanner] = useState<{ m: Caught & { tier: DigTier }; caught: boolean; key: number } | null>(special ? { m: special, caught: false, key: 0 } : null);
  useEffect(() => {
    if (!monsterBanner) return;
    const t = window.setTimeout(() => setMonsterBanner(null), monsterBanner.caught ? 2900 : 4200);
    return () => window.clearTimeout(t);
  }, [monsterBanner]);
  // The pet's Sniff: said once at the start (the glow is drawn on the field).
  useEffect(() => {
    const n = stateRef.current.sniffed.length;
    if (n && petKind) setSay(`Your ${petOf(petKind).name} sniffed out ${n === 1 ? 'a treasure' : `${n} treasures`}! Look for the glow.`);
  }, [petKind]);
  useEffect(() => {
    if (rareGem) setSay(`A rare gem is hiding near the bottom: a ${rareOf(rareGem).name}! ${RARE_TIER_NAME[rareOf(rareGem).tier]}, ${chanceWords(rareOf(rareGem))}.`);
  }, [rareGem]);
  const [tip, setTip] = useState<string | null>(null);
  const [guiding, setGuiding] = useState(guided && help !== 'off');
  const guidingRef = useRef(guiding);
  guidingRef.current = guiding;
  // What's been shown on this device, kept here too so a tip shows once even before the parent re-renders.
  const seen = useRef(new Set(seenTips));
  const showTip = useCallback((id: TipId) => {
    if (guidingRef.current || !showsTip(help, id, [...seen.current])) return;
    seen.current.add(id);
    setTip(TIPS[id].text);
    onSeen(id);
  }, [help, onSeen]);
  const [checking, setChecking] = useState(false);
  const pausedRef = useRef(false);
  pausedRef.current = paused || slot !== null;
  const tumble = useRef<Tumble | null>(null);
  /** When the boss was last hit (seconds since the start), for its red flash. */
  const hitAt = useRef(-10);
  const effects = useRef(new Effects());
  const t0 = useRef(performance.now());

  useEffect(() => heading.current?.focus(), []);
  useEffect(() => {
    // The caverns' tip shows once on this device whatever the help setting: it's new to everyone who gets this far.
    if (boss) {
      if (!seen.current.has('boss')) { seen.current.add('boss'); setTip(TIPS.boss.text); onSeen('boss'); }
      return;
    }
    if (asteroid) {
      if (scanner) {
        // The Star Scanner reads out what's buried before the first drop.
        const counts = new Map<string, number>();
        for (const t of stateRef.current.things) if (t.space) counts.set(t.space.id, (counts.get(t.space.id) ?? 0) + 1);
        setTip(`Star Scanner: ${[...counts].map(([id, n]) => `${n} ${spaceName(id)}`).join(', ')}.`);
        return;
      }
      const id = asteroid.showers && seen.current.has('space') ? 'shower' : 'space';
      if (!seen.current.has(id)) { seen.current.add(id); setTip(TIPS[id].text); onSeen(id); }
      return;
    }
    if (bed) {
      if (!seen.current.has('fossil')) { seen.current.add('fossil'); setTip(TIPS.fossil.text); onSeen('fossil'); }
      return;
    }
    if (cavern) {
      if (!seen.current.has('monster')) { seen.current.add('monster'); setTip(TIPS.monster.text); onSeen('monster'); }
      return;
    }
    if (spec.crabs > 0) showTip('crab');
  }, [spec.crabs, showTip, cavern, bed, asteroid, boss, scanner, onSeen]);
  useEffect(() => {
    if (hud.passed && !last && !boss) showTip('passed');
  }, [hud.passed, last, showTip]);
  const endGuide = useCallback(() => {
    setGuiding(false);
    onSeen('guide');
  }, [onSeen]);
  // A guided first go that reaches the level's end counts as done too.
  useEffect(() => () => { if (guidingRef.current) onSeen('guide'); }, [onSeen]);

  // The picture's loop is set up once, so it reaches the tip function through a ref.
  const showTipRef = useRef(showTip);
  showTipRef.current = showTip;

  const end = useCallback(async () => {
    if (ending.current) return;
    ending.current = true;
    setChecking(true);
    const r = await backend.levelEnd(started.seed, drops.current, finishAt.current);
    if (r.ok) onEnd(r.value);
    else {
      onTrouble(r.message);
      setChecking(false);
    }
  }, [backend, onEnd, onTrouble, started.seed]);

  const drop = useCallback(() => {
    const s = stateRef.current;
    if (pausedRef.current || ending.current || s.phase !== 'swing') return;
    drops.current.push(s.tick);
    step(s, 'drop');
    setTip(null);
    setHud(hudOf(s));
  }, []);

  const finish = useCallback(() => {
    if (stateRef.current.passTick !== null) wantFinish.current = true;
  }, []);

  // Space and Enter drop the claw (a focused button takes its own Enter and Space).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      const t = e.target as HTMLElement | null;
      if (t && /^(BUTTON|INPUT|TEXTAREA|SELECT|A|SUMMARY)$/.test(t.tagName)) return;
      if (t?.closest?.('[role="dialog"]')) return;
      e.preventDefault();
      drop();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drop]);

  // The steps and the picture.
  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext?.('2d') ?? null;
    let bg: HTMLCanvasElement | null = null;
    let bgKey = '';
    let bgPainted = false;
    let frame = 0;
    let lastTime = performance.now();
    let acc = 0;
    let turn = 0;
    let announced = 0;
    const trail: [number, number][] = [];
    const stepDt = 1 / stepsPerSecond(prefs);

    const announce = () => {
      const s = stateRef.current;
      const done = s.phase === 'swing' || s.phase === 'done' ? s.shots.length : s.shots.length - 1;
      for (; announced < done; announced++) {
        const shot = s.shots[announced];
        const now = (performance.now() - t0.current) / 1000;
        if (shot.bonk) {
          setSay(`Bonk! The claw bounced off ${boss?.name}. Aim for a glowing weak spot.`);
        } else if (shot.strike === 'free') {
          hitAt.current = now;
          setSay(`Strike! A hit on ${boss?.name}. ${Math.max(0, (boss?.health ?? 0) - s.bossHits)} to go.`);
        } else if (shot.space) {
          effects.current.spawn(worn.catch, PIVOT.x, PIVOT.y + 20, now, still);
          const up = s.space.length;
          if (shot.space === SHOOTING_STAR) setSay(`A Shooting Star! Only 1 find spot in 80 has one. ${up} brought up.`);
          else if (shot.space === STAR_HEART) setSay('You brought up the Star Heart!');
          else setSay(`Brought up ${spaceName(shot.space)}! ${up} brought up.${shot.beamed ? ' The Tractor Beam held it.' : ''}`);
        } else if (shot.fossil) {
          const dug = s.fossils.length;
          effects.current.spawn(worn.catch, PIVOT.x, PIVOT.y + 20, now, still);
          if (isFind(shot.fossil)) {
            const f = findOf(shot.fossil)!;
            setFindBanner({ id: shot.fossil, key: now });
            setSay(`A rare find! A ${f.name} for your Rare Bone Book! ${dug} dug up.`);
            continue;
          }
          setSay(`Dug up ${shot.fossil === AMMONITE ? 'the Golden Ammonite' : `a ${fossilName(shot.fossil)}`}! ${dug} dug up.${shot.brushed ? ' The Fossil Brush stopped it cracking.' : ''}`);
        } else if (shot.monster) {
          const m = shot.monster;
          const tier = digTierOf(m.species);
          effects.current.spawn(worn.catch, PIVOT.x, PIVOT.y + 20, now, still);
          if (tier !== 'common' || m.shiny) setMonsterBanner({ m: { ...m, tier }, caught: true, key: now });
          setSay(`Caught ${m.shiny ? 'a shiny ' : ''}${monsterName(m.species)}! ${TIER_RULES[tier].name}. ${s.monsters.length} caught.${shot.netted ? ' The Monster Net held it.' : ''}`);
        } else if (shot.banked > 0 && shot.gem) {
          effects.current.spawn(worn.catch, PIVOT.x, PIVOT.y + 20, now, still, shot.gem);
          const name = gemOf(shot.gem).name;
          if (isRare(shot.gem)) {
            effects.current.rare(shot.gem, PIVOT.x, PIVOT.y + 20, now, still);
            setRareBanner({ gem: shot.gem, caught: true, key: now });
            setSay(`Rare gem caught! A ${name} for your Gem Book! ${s.banked} of ${spec.target}.`);
            continue;
          }
          setSay(last ? `Caught ${name === 'Heart Diamond' ? 'the Heart Diamond!' : `a ${name}!`}` : `Caught a ${name}! ${s.banked} of ${spec.target}.`);
        } else if (shot.kind === 'sack') {
          const t = s.things.find((x) => x.id === shot.grabbed);
          const p = t?.sack;
          setSay(p && 'coins' in p ? `Mystery sack: ${p.coins} coins!` : p && 'seconds' in p ? `Mystery sack: ${p.seconds} more seconds!` : 'Mystery sack: a free boost for your next level!');
          showTipRef.current('sack');
          effects.current.spawn(undefined, PIVOT.x, PIVOT.y + 20, now, still);
        } else if (shot.kind === 'rock') {
          setSay(shot.blasted ? 'Rock Blaster! The rock turned to dust.' : 'A rock. Heavy, and worth nothing.');
          if (!shot.blasted) showTipRef.current('rock');
        }
      }
    };

    const thingPos = (t: Thing, tick: number) => thingAt(t, tick);

    const drawThing = (c: CanvasRenderingContext2D, t: Thing, x: number, y: number, time: number, dir: 1 | -1 = 1, out = true) => {
      if (t.kind === 'gem' && t.gem && isRare(t.gem)) {
        drawRareAura(c, t.gem, x, y, t.r, time + t.id, still);
        drawGem(c, t.gem, x, y, t.r * 1.15, { sparkle: still ? 0.8 : 0.6 + Math.sin(time * 4) * 0.4 });
        if (!still) drawRareGleam(c, x, y, t.r * 1.15, time);
      } else if (t.kind === 'gem' && t.gem) drawGem(c, t.gem, x, y, t.r, { halo: true, sparkle: still ? 0 : Math.max(0, Math.sin(time * 2 + t.id) * 1.4 - 0.4) });
      else if (t.kind === 'rock') drawRock(c, x, y, t.r, t.id);
      else if (t.kind === 'sack') drawSack(c, x, y, t.r);
      else if (t.kind === 'crab') drawCrab(c, x, y, t.r, time, still, t.crab?.gem, dir);
      else if (t.kind === 'fossil' && t.fossil) drawFossil(c, t.fossil, x, y, t.r, time, still);
      else if (t.kind === 'space' && t.space) drawSpaceFind(c, t.space.id, t.space.tier, x, y, t.r, time, still);
      else if (t.kind === 'monster' && t.monster) drawMonster(c, t.monster, x, y, t.r, time, still, dir, out);
      else if (t.kind === 'boss' && boss && t.patrol) {
        const s = stateRef.current;
        drawBoss(c, boss.id, x, y, t.r, time, still, patrolDir(t.patrol, s.tick), s.passTick !== null, Math.max(0, 1 - (time - hitAt.current) * 2));
      } else if (t.kind === 'spot' && boss) drawWeakSpot(c, boss.id, x, y, t.r + CLAW_R, time, still);
    };

    const render = (dt: number) => {
      if (!ctx || !el) return;
      const s = stateRef.current;
      // The canvas fills the window; the field is drawn where its box sits, and the painting carries on all round it.
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = el.clientWidth || FIELD_W, ch = el.clientHeight || FIELD_H;
      const cr = el.getBoundingClientRect();
      const fr = fieldBox.current?.getBoundingClientRect();
      const fw = fr && fr.width > 0 ? fr.width : cw;
      const scale = (fw * dpr) / FIELD_W;
      const ox = Math.round((fr && fr.width > 0 ? fr.left - cr.left : 0) * dpr), oy = Math.round((fr && fr.width > 0 ? fr.top - cr.top : 0) * dpr);
      const pw = Math.round(cw * dpr), ph = Math.round(ch * dpr);
      if (el.width !== pw || el.height !== ph) { el.width = pw; el.height = ph; }
      const big = FIELD_W * scale > 1000;
      const key = `${pw}x${ph}@${ox},${oy}x${scale}`;
      if (!bg || bgKey !== key || (!bgPainted && paintNow('levels', big ? String(art) : `${art}-800`))) {
        bg = document.createElement('canvas');
        bg.width = pw; bg.height = ph;
        const b = bg.getContext('2d');
        if (b) {
          b.setTransform(scale, 0, 0, scale, ox, oy);
          bgPainted = drawWideBackground(b, started.level, big, scale, { x0: -ox / scale, y0: -oy / scale, x1: (pw - ox) / scale, y1: (ph - oy) / scale });
        }
        bgKey = key;
      }
      const time = (performance.now() - t0.current) / 1000;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(bg, 0, 0);
      ctx.setTransform(scale, 0, 0, scale, ox, oy);
      drawAmbient(ctx, scene, time, still);
      if (asteroid?.pull) drawBlackHole(ctx, time, still);
      const tum = tumble.current;
      const tumbling = tum && time - tum.start < 0.6;
      for (const t of s.things) {
        if (!s.buried.has(t.id) || (tumbling && t.id === tum!.id)) continue;
        // A rock the boss hasn't kicked up yet isn't there.
        if (t.kick && !shownAt(t, s.tick)) continue;
        const p = thingPos(t, s.tick);
        const ahead = t.crab ? thingPos(t, s.tick + 1).x - p.x : 0;
        drawThing(ctx, t, p.x, p.y, time, ahead < 0 ? -1 : 1, shownAt(t, s.tick));
        if (digMap && t.fossil) drawFossilLabel(ctx, t.fossil.bone, p.x, p.y, t.r);
        if (scanner && t.space) drawSpaceLabel(ctx, t.space.id, p.x, p.y, t.r);
        // Sniff: the pet's finds glow for the first seconds of the go (game time, so a pause keeps them lit).
        if (s.tick < SNIFF_SECONDS * TICKS_PER_SECOND && s.sniffed.includes(t.id)) {
          drawSniffGlow(ctx, p.x, p.y, t.r, time, (SNIFF_SECONDS * TICKS_PER_SECOND - s.tick) / TICKS_PER_SECOND, still);
        }
      }
      // A meteor shower sweeping through (the rocks it knocks move by the rules; these streaks are only the look).
      const shower = asteroid?.showers ? showerNow(s.tick) : null;
      if (shower !== null) drawShower(ctx, shower, still, FIELD_W, FIELD_H);
      // The claw
      const swinging = s.phase === 'swing' || s.phase === 'done';
      const deg = swinging ? s.swing / 10 : s.degree;
      const rad = (deg * Math.PI) / 180;
      const len = swinging ? HANG : Math.max(HANG, s.length);
      const dir = swinging ? { dx: Math.sin(rad), dy: Math.cos(rad) } : direction(s.degree);
      const tx = PIVOT.x + dir.dx * len, ty = PIVOT.y + dir.dy * len;
      if (s.phase === 'reel') turn += dt * 9;
      else if (s.phase === 'out') turn -= dt * 9;
      if (s.phase === 'out' || s.phase === 'reel' || s.phase === 'question') { trail.push([tx, ty]); if (trail.length > 30) trail.shift(); }
      else if (trail.length) trail.shift();
      drawTrail(ctx, trail, worn.trail, time, still);
      drawRope(ctx, PIVOT.x, PIVOT.y, tx, ty, worn.rope, time, still);
      if (s.grabbed && !(s.grabbed.kind === 'rock' && s.weight === 'empty')) {
        const g = s.grabbed;
        drawThing(ctx, g, tx + dir.dx * g.r * 0.7, ty + dir.dy * g.r * 0.7 + 6, time);
      }
      const shake = s.phase === 'question' && !still ? Math.sin(time * 40) * 0.05 : 0;
      drawClaw(ctx, tx, ty, rad + shake, s.grabbed !== null, worn.head, 40, time);
      // The Dig Pet rides on top of the claw.
      if (petKind && s.pet > 0) drawPet(ctx, petKind, tx - dir.dx * 26, ty - dir.dy * 26 - 14, 34, s.pet, time, still);
      drawWinch(ctx, PIVOT.x, PIVOT.y, worn.winch, turn, time, still);
      const pose = effects.current.dancing(time) ? 'cheer' : s.phase === 'question' ? 'oops' : s.passTick !== null ? 'cheer' : 'stand';
      drawNugget(ctx, NUGGET_SPOT.x, NUGGET_SPOT.y, 80, worn.hat, pose, time, still, -1);
      drawWornJewel(ctx, jewel, NUGGET_SPOT.x, NUGGET_SPOT.y, 80, -1);
      effects.current.draw(ctx, dt, time);
      if (tum && tumbling) {
        const k = (time - tum.start) / 0.6;
        const x = tum.from[0] + (tum.to[0] - tum.from[0]) * k;
        const y = tum.from[1] + (tum.to[1] - tum.from[1]) * k * k;
        ctx.save(); ctx.translate(x, y); if (!still) ctx.rotate(k * 6); drawGem(ctx, tum.gem, 0, 0, gemOf(tum.gem).r); ctx.restore();
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      const s = stateRef.current;
      if (!pausedRef.current && !ending.current && s.phase !== 'question' && s.phase !== 'done') {
        acc += dt;
        while (acc >= stepDt) {
          acc -= stepDt;
          if (wantFinish.current && s.phase === 'swing' && s.passTick !== null) {
            wantFinish.current = false;
            finishAt.current = s.tick;
            step(s, 'finish');
          } else step(s, null);
          announce();
          const now = s.phase as Phase;
          if (now === 'question' || now === 'done') { acc = 0; break; }
        }
        setHud((h) => {
          const n = hudOf(s);
          return n.seconds === h.seconds && n.hits === h.hits && n.banked === h.banked && n.coins === h.coins && n.passed === h.passed && n.busy === h.busy ? h : n;
        });
        const phase = s.phase as Phase;
        if (phase === 'question' && s.waitingSlot !== null) setSlot(s.waitingSlot);
        if (phase === 'done') void end();
      }
      render(dt);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
    // The level's look and speed are fixed once it starts.
  }, []);

  const q = slot !== null ? started.questions[slot] : undefined;
  const shown: ShownQuestion | null = q ? { id: started.seed * 10 + q.slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels, maxLength: q.maxLength, input: q.input, figure: q.figure } : null;

  const onSubmit = async (value: number, ms: number): Promise<MarkedAnswer> => {
    const r = await backend.answer(started.seed, slot!, value, ms);
    if (!r.ok) return { correct: false, fact: '', boxBefore: 0, boxAfter: 0 };
    return { correct: r.value.correct, fact: factText(q!, r.value.answer), boxBefore: 0, boxAfter: 0, answer: r.value.answer, reward: r.value.correct ? 'Firm grip!' : undefined };
  };

  const onAnswered = (result: MarkedAnswer) => {
    const s = stateRef.current;
    if (s.strikeSpot !== null && boss) {
      answerSlip(s, result.correct);
      if (result.correct) hitAt.current = (performance.now() - t0.current) / 1000;
      setSay(result.correct
        ? s.passTick !== null ? `${boss.name} is beaten! Dizzy!` : `Strike! A big hit on ${boss.name}. ${Math.max(0, boss.health - s.bossHits)} to go.`
        : `${boss.name} shrugged it off, and the weak spot moved. Find it again!`);
      setHud(hudOf(s));
      setSlot(null);
      return;
    }
    const carrying = s.carrying;
    const wriggler = s.carryingMonster;
    const cracker = s.carryingFossil;
    const floater = s.carryingSpace;
    const from = (() => {
      const d = direction(s.degree);
      return [PIVOT.x + d.dx * s.length, PIVOT.y + d.dy * s.length] as [number, number];
    })();
    const id = s.grabbed?.id ?? -1;
    answerSlip(s, result.correct);
    if (!result.correct && carrying) {
      const landed = s.slips[s.slips.length - 1]?.landed;
      if (landed) tumble.current = { gem: carrying, id, from, to: [landed.x, landed.y], start: (performance.now() - t0.current) / 1000 };
      setSay(`Oh no! The ${gemOf(carrying).name} fell back into the rock. You can catch it again.`);
    } else if (carrying) setSay(`Firm grip! The ${gemOf(carrying).name} is coming up.`);
    else if (floater) setSay(result.correct ? `Got it! The ${spaceName(floater)} is coming up.` : `The ${spaceName(floater)} floated back down. You can grab it again.`);
    else if (cracker) setSay(result.correct ? `Got it! The ${fossilName(cracker)} is coming up.` : `The ${fossilName(cracker)} dropped back into the ground. You can dig for it again.`);
    else if (wriggler) setSay(result.correct ? `Got it! ${monsterName(wriggler.species)} is coming up.` : `${monsterName(wriggler.species)} wriggled free and burrowed deeper. You can grab it again.`);
    setSlot(null);
  };

  // A question slot with no question (the maths maker gave fewer than the cap): it counts as not answered, as the server's replay does.
  const answeredRef = useRef(onAnswered);
  answeredRef.current = onAnswered;
  useEffect(() => {
    if (slot !== null && !started.questions[slot]) answeredRef.current({ correct: false, fact: '', boxBefore: 0, boxAfter: 0 });
  }, [slot, started.questions]);

  const target = boss ? boss.health : last ? 1 : asteroid ? Math.max(1, asteroid.goal.count) : bed ? Math.max(1, bed.goal.count) : cavern ? cavern.goal.count : spec.target;
  const guide = guiding ? guideStep({ drops: drops.current.length, banked: hud.banked, passed: hud.passed, busy: hud.busy, target: spec.target }) : null;
  const progress = boss ? Math.max(0, 1 - hud.hits / boss.health) : last ? (hud.passed ? 1 : 0) : asteroid ? (hud.passed ? 1 : asteroid.goal.heart ? 0 : Math.min(0.95, hud.space / target)) : bed ? (hud.passed ? 1 : bed.goal.megalodon ? 0 : Math.min(0.95, hud.fossils / target)) : cavern ? (hud.passed ? 1 : Math.min(0.95, hud.monsters / target)) : Math.min(1, hud.banked / target);
  const wriggling = stateRef.current.carryingMonster;
  const cracking = stateRef.current.carryingFossil;
  const wobbling = stateRef.current.carryingSpace;
  const goalText = boss ? (hud.passed ? `${boss.name} is beaten!` : `${boss.name}: ${boss.health - hud.hits} of ${boss.health} hits left`) : asteroid ? (hud.passed ? 'Goal met!' : asteroid.goal.heart ? 'Bring up the Star Heart' : `${hud.space} / ${asteroid.goal.count} finds${asteroid.goal.kinds ? ` · ${asteroid.goal.kinds} kinds` : ''}${asteroid.goal.atLeast ? ` · 1 ${asteroid.goal.atLeast} or rarer` : ''}`) : bed ? (hud.passed ? 'Goal met!' : bed.goal.megalodon ? 'Bring up the Megalodon bone' : `${hud.fossils} / ${bed.goal.count} fossils${bed.goal.skeletons ? ` · ${bed.goal.skeletons} kinds` : ''}${bed.goal.atLeast ? ` · 1 ${bed.goal.atLeast} or rarer` : ''}`) : cavern ? (hud.passed ? 'Goal met!' : `${goalWords(cavern.goal)} · ${hud.monsters} caught`) : null;

  return (
    <section className="dd-play" aria-labelledby="dd-play-title">
      {/* The level's painting, blurred, behind the whole window: it shows while paused (the canvas fills the window otherwise). */}
      {paintFile('levels', `${art}-800`) && <img className="dd-play__blur" src={paintFile('levels', `${art}-800`)} alt="" aria-hidden="true" />}
      <canvas
        ref={canvas}
        className={`dd-play__canvas${paused ? ' is-hidden' : ''}`}
        role="img"
        aria-label={`The claw swings over ${spec.place}. Press Drop to send it down.`}
        onPointerDown={(e) => { e.preventDefault(); drop(); }}
      />
      <div className="dd-play__hud">
        <h2 id="dd-play-title" ref={heading} tabIndex={-1} className="dd-play__title">
          {levelName(started.level)} <span className="dd-soft">· {spec.place}</span>
        </h2>
        <div className="dd-hud__item" role="timer" aria-label={`${hud.seconds} seconds left`}>
          <span aria-hidden="true">⏱</span> {hud.seconds}s
        </div>
        <div className="dd-hud__item dd-hud__coins" aria-label={`${hud.coins} coins this level`}>
          <span aria-hidden="true">🪙</span> {hud.coins}
        </div>
        <div className={`dd-target${boss ? ' dd-target--boss' : ''}${guide?.glow === 'bar' ? ' dd-glow' : ''}`} role="img" aria-label={goalText ?? (last ? (hud.passed ? 'Heart Diamond caught!' : 'Goal: catch the Heart Diamond') : `${hud.banked} of ${target} gem coins`)}>
          <div className={`dd-target__fill${hud.passed ? ' is-done' : ''}`} style={{ width: `${progress * 100}%` }} />
          <span className="dd-target__text">{goalText ?? (last ? (hud.passed ? 'Heart Diamond caught!' : 'Catch the Heart Diamond') : `${hud.banked} / ${target}`)}</span>
        </div>
      </div>

      <div ref={fieldBox} className={`dd-field${paused ? ' is-hidden' : ''}`}>
        {guide && (
          <div className="dd-tip dd-tip--guide" role="status">
            <span>{guide.text}</span>
            <button type="button" className="button button--light-outline dd-btn dd-btn--small" onClick={endGuide}>Skip the guide</button>
          </div>
        )}
        {rareBanner && (
          <RareBanner key={rareBanner.key} gem={rareBanner.gem} caught={rareBanner.caught} still={still} onClose={() => setRareBanner(null)} />
        )}
        {findBanner && (
          <FindBanner key={findBanner.key} id={findBanner.id} still={still} onClose={() => setFindBanner(null)} />
        )}
        {monsterBanner && (
          <MonsterBanner key={monsterBanner.key} m={monsterBanner.m} caught={monsterBanner.caught} still={still} onClose={() => setMonsterBanner(null)} />
        )}
        {tip && !guide && (
          <div className="dd-tip" role="note">
            <span>{tip}</span>
            <button type="button" className="dd-tip__close" onClick={() => setTip(null)} aria-label="Close tip">×</button>
          </div>
        )}
      </div>

      <p className="dd-sr" aria-live="polite">{say}</p>

      <div className="dd-play__controls">
        <button type="button" className="button button--light-outline dd-btn" onClick={() => setPaused(true)} disabled={checking}>Pause</button>
        <button
          type="button"
          className={`dd-drop${guide?.glow === 'drop' ? ' dd-glow' : ''}`}
          onClick={drop}
          aria-disabled={hud.busy}
          disabled={checking}
        >
          Drop
        </button>
        {hud.passed && !last && !boss && (
          <button type="button" className={`button button--play dd-btn${guide?.glow === 'finish' ? ' dd-glow' : ''}`} onClick={finish} disabled={checking}>
            Finish
          </button>
        )}
      </div>

      {paused && (
        <div className="dd-overlay" role="dialog" aria-modal="true" aria-labelledby="dd-pause-title">
          <div className="dd-card">
            <h2 id="dd-pause-title" tabIndex={-1} ref={(h) => h?.focus()}>Paused</h2>
            <p>The clock is stopped.</p>
            <div className="dd-row">
              <button type="button" className="button button--primary dd-btn" onClick={() => setPaused(false)}>Keep digging</button>
              <button type="button" className="button button--light-outline dd-btn" onClick={() => { setPaused(false); void end(); }}>Leave this level</button>
            </div>
            <p className="dd-soft dd-small">Leaving ends the level now. Gems already on the way up still count.</p>
          </div>
        </div>
      )}

      {checking && <p className="dd-checking" role="status">{boss ? 'The referee is checking the fight…' : asteroid ? 'Counting your space finds…' : bed ? 'Counting your fossils…' : 'Counting your gems…'}</p>}

      {shown && (
        <QuestionModal
          question={shown}
          title={boss && stateRef.current.strikeSpot !== null ? 'Strike!' : wriggling ? 'It’s wriggling!' : cracking ? 'It’s cracking!' : wobbling ? 'It’s wobbling loose!' : 'Hold on!'}
          note={boss && stateRef.current.strikeSpot !== null ? `You hit ${boss.name}’s weak spot! Answer right for a big hit. The clock waits for you.` : wobbling ? `The ${spaceName(wobbling)} is wobbling loose in the low gravity! Answer to hold on. The clock waits for you.` : cracking ? `The ${fossilName(cracking)} is cracking! Answer to hold on. The clock waits for you.` : wriggling ? `${monsterName(wriggling.species)} is trying to wriggle free! Answer to hold on. The clock waits for you.` : hud.passed ? 'Answer to keep your grip.' : 'Slippery! Answer to keep your grip. The clock waits for you.'}
          onSubmit={onSubmit}
          onDone={onAnswered}
          spot="diamond-hold-on"
        />
      )}
    </section>
  );
}

/** The big banner for a rare gem: when a level starts with one buried, and when it's caught. It doesn't stop the clock. */
function RareBanner({ gem, caught, still, onClose }: { gem: RareId; caught: boolean; still: boolean; onClose: () => void }) {
  const g = rareOf(gem);
  return (
    <div className={`dd-rare-banner is-${g.tier}${caught ? ' is-caught' : ''}${still ? ' is-still' : ''}`} aria-hidden="true" onPointerDown={(e) => { e.stopPropagation(); onClose(); }}>
      <div className="dd-rare-banner__rays" />
      <div className="dd-rare-banner__gem">
        <Sprite size={92} animate={!still} draw={(c, t) => { drawRareAura(c, gem, 50, 50, 20, t, still); drawGem(c, gem, 50, 50, 24); }} />
      </div>
      <div className="dd-rare-banner__words">
        <span className="dd-rare-banner__kicker">{caught ? 'Rare gem caught!' : '✨ A rare gem appeared! ✨'}</span>
        <strong className="dd-rare-banner__name">{g.name}</strong>
        <span className="dd-rare-banner__tier">{RARE_TIER_NAME[g.tier]} · {chanceWords(g)}{caught ? ' · added to your Gem Book' : ' · buried near the bottom'}</span>
      </div>
      {!still && <div className="dd-rare-banner__glitter">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ ['--i' as string]: i }} />)}</div>}
    </div>
  );
}

/** The most special monster buried in a cavern (a shiny, a sleeping giant or an ultra rare), for the opening banner. */
function bestMonster(things: readonly Thing[]): (Caught & { tier: DigTier }) | null {
  const ms = monstersIn(things).map((t) => t.monster!);
  const pick = ms.find((m) => m.tier === 'ultra') ?? ms.find((m) => m.tier === 'giant') ?? ms.find((m) => m.shiny) ?? null;
  return pick ? { species: pick.species, shiny: pick.shiny, tier: pick.tier } : null;
}

/** The banner for a special monster: when a cavern starts with one in it, and when a rarer one is caught. */
function MonsterBanner({ m, caught, still, onClose }: { m: Caught & { tier: DigTier }; caught: boolean; still: boolean; onClose: () => void }) {
  const look = m.tier === 'ultra' || m.shiny ? 'legendary' : m.tier === 'giant' ? 'epic' : m.tier === 'rare' ? 'rare' : 'uncommon';
  const what = m.tier === 'ultra' ? 'An ultra rare monster' : m.tier === 'giant' ? 'A sleeping giant' : m.shiny ? 'A shiny monster' : 'A rare monster';
  return (
    <div className={`dd-rare-banner is-${look}${caught ? ' is-caught' : ''}${still ? ' is-still' : ''}`} aria-hidden="true" onPointerDown={(e) => { e.stopPropagation(); onClose(); }}>
      <div className="dd-rare-banner__rays" />
      <div className="dd-rare-banner__gem">
        {monsterUrl(m.species, m.shiny) ? <img src={monsterUrl(m.species, m.shiny)} alt="" width={92} height={92} /> : <span style={{ fontSize: 60, color: TIER_COLOUR[m.tier] }}>●</span>}
      </div>
      <div className="dd-rare-banner__words">
        <span className="dd-rare-banner__kicker">{caught ? 'Monster caught!' : `✨ ${what} is hiding here! ✨`}</span>
        <strong className="dd-rare-banner__name">{m.shiny ? 'Shiny ' : ''}{caught ? monsterName(m.species) : '???'}</strong>
        <span className="dd-rare-banner__tier">{TIER_RULES[m.tier].name}{caught ? ' · added to your Monster Book' : ' · grab it before it burrows away'}</span>
      </div>
      {!still && <div className="dd-rare-banner__glitter">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ ['--i' as string]: i }} />)}</div>}
    </div>
  );
}

/** The banner for a rare find brought up from a fossil bed. Epic and legendary finds get more rays and glitter. */
function FindBanner({ id, still, onClose }: { id: string; still: boolean; onClose: () => void }) {
  const f = findOf(id)!;
  const big = f.tier === 'epic' || f.tier === 'legendary';
  return (
    <div className={`dd-rare-banner is-${f.tier} is-caught${big ? ' is-big' : ''}${still ? ' is-still' : ''}`} aria-hidden="true" onPointerDown={(e) => { e.stopPropagation(); onClose(); }}>
      <div className="dd-rare-banner__rays" />
      <div className="dd-rare-banner__gem">
        <Sprite size={92} animate={!still} draw={(c, t) => drawFind(c, id, 50, 50, f.r * 1.1, t, still)} />
      </div>
      <div className="dd-rare-banner__words">
        <span className="dd-rare-banner__kicker">{big ? '🌟 A rare find! 🌟' : 'A rare find!'}</span>
        <strong className="dd-rare-banner__name">{f.name}</strong>
        <span className="dd-rare-banner__tier">{FIND_TIER_NAMES[f.tier]} · {findChance(f)} · added to your Rare Bone Book</span>
      </div>
      {!still && <div className="dd-rare-banner__glitter">{Array.from({ length: big ? 28 : 14 }, (_, i) => <i key={i} style={{ ['--i' as string]: i % 14 }} />)}</div>}
    </div>
  );
}
