/**
 * F.3 The real-time dogfight, F.4 the flee chase, F.5 the Gear-shop specials and F.6 Rust-Beard's three phases, on one
 * canvas. It plays exactly the seeded DogfightPlan (and ChasePlan) from shared/trader/flight.ts and reports what happened
 * as a LiveReport; the server plays the same plan again and keeps every number inside its caps. The scene starts when
 * the component mounts: give it a new `key` for another fight.
 */
import { useEffect, useRef, useState } from 'react';
import { PIRATE_TIERS, RUN_ROCK_DAMAGE, SHIPS } from '../../../../shared/trader/config';
import type { Fight } from '../../../../shared/trader/fight';
import { BREAK_MS, WARN_MS, WARN_MS_SLOW, armadaShip, bossPhase, hitPirate, phantomShows, type ChasePlan, type DogfightPlan, type LiveReport, type Volley } from '../../../../shared/trader/flight';
import { Fx } from '../art/fx';
import { TAU, clamp, lerp, rgba } from '../art/util';
import { Floaters, Juice, LaneShip, LOOK_MS, REDUCED_SCROLL, REDUCED_SIZE, attachSteering, drawLanes, drawSky, laneX, makeGeo, makeStars, nearLane, runScene, sayer } from './engine';
import { drawMeter, drawPirateTop, drawPlayerShip, drawRock, drawWarpGate } from './sprites';

type Item = 'missile' | 'emp' | 'decoy';

export interface DogfightProps {
  plan: DogfightPlan;
  /** Starting state: pirateHull/pirateShield/hull/shield/bank/tier/boss/wanted. */
  fight: Fight;
  ship: number;
  shipHullMax: number;
  shieldMax: number;
  /** Gear-shop specials on board, not yet used. */
  items: Item[];
  /** The chase plan for when the pupil flees (a function since `boosted` is only known later). */
  chase: (boosted: boolean) => ChasePlan;
  reducedMotion: boolean;
  sound: boolean;
  /** Title words, e.g. "Rust-Beard", a wanted pirate's name, or the tier name. */
  pirateName: string;
  /** At a wave break: ask a top-up question. Resolves with the charge added (100 or 50) or null. Null prop: no top-ups. */
  askCharge: (() => Promise<number | null>) | null;
  /** In the chase, at plan.boostAt: ask the boost question. Resolves true if it was right. */
  askBoost: () => Promise<boolean>;
  onDone: (report: LiveReport) => void;
  /** "Let Bolt fly" (only offered before anything has happened: hidden after 3 s of play). */
  onBolt: () => void;
}

/** The slow motion while a question box is open over the scene. */
const SLOW = 0.15;
/** How long a shot takes to cross from the gun to the ship's row (ms). */
const TRAVEL = 380;
const SHIELD_UP_MS = 700;
const SHIELD_COOL_MS = 4000;
const GLIDE_MS = 110;
const END_MS = 1600;
const BOLT_PX_PER_S = 1500;
const COLOURS: Record<Volley['kind'], string> = { normal: '#fbbf24', big: '#ef4444', triple: '#fb923c', sweep: '#f43f5e' };

interface Ui {
  mode: 'fight' | 'chase';
  beams: number;
  beamFrac: number;
  shield: 'ready' | 'up' | 'cool';
  shieldFrac: number;
  items: Item[];
  armed: boolean;
  bolt: boolean;
  wave: boolean;
  flee: boolean;
  hasBeam: boolean;
}

interface VState {
  warned: boolean;
  done: boolean;
  skip: boolean;
}

interface Missile {
  sx: number;
  sy: number;
  p: number;
  side: number;
}

const ITEM_LABEL: Record<Item, string> = { missile: '🚀 Missile', emp: '🌀 EMP', decoy: '🪤 Decoy' };

export function Dogfight(props: DogfightProps) {
  const ref = useRef(props);
  useEffect(() => {
    ref.current = props;
  });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const api = useRef<{ beam(): void; shield(): void; item(i: Item): void; flee(): void; wave(): void } | null>(null);
  const [ui, setUi] = useState<Ui>({ mode: 'fight', beams: 0, beamFrac: 1, shield: 'ready', shieldFrac: 1, items: [], armed: false, bolt: true, wave: false, flee: true, hasBeam: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const p0 = ref.current;
    const { plan, fight, reducedMotion: reduced } = p0;
    const say = sayer(p0.sound);
    const handling = SHIPS[p0.ship]?.handling ?? { slideMs: 200, width: 0.6 };
    const tier = clamp(fight.tier, 0, PIRATE_TIERS.length - 1);
    const tierHull = PIRATE_TIERS[tier].hull;
    const pirateHullMax = Math.max(tierHull, fight.pirateHull);
    const pirateShieldMax = Math.max(PIRATE_TIERS[tier].shield, fight.pirateShield, 1);
    const warnMs = reduced ? WARN_MS_SLOW : WARN_MS;
    const look = reduced ? LOOK_MS / REDUCED_SCROLL : LOOK_MS;
    const rockSize = reduced ? REDUCED_SIZE : 1;

    const ship = new LaneShip(handling.slideMs);
    const juice = new Juice(reduced);
    const floaters = new Floaters();
    const fx = new Fx();
    fx.gentle = reduced;
    const stars = makeStars(70);
    let geo = makeGeo(300, 300, 70, look);
    let barH = 60;

    // The fight's own state (the same numbers the server plays).
    const state = { pirateHull: fight.pirateHull, pirateShield: fight.pirateShield };
    let hull = fight.hull;
    let shield = fight.shield;
    let taken = 0;
    let chaseTaken = 0;
    let events = '';
    const bank = [...(fight.bank ?? [])];
    let beams = 0;
    let lastBeam = -1e9;
    let autoNext = plan.autoEvery;
    const owned = new Set<Item>(p0.items);
    let decoyArmed = false;
    let shieldUp = 0;
    let shieldCool = 0;
    let shieldActive = false;
    const vs: VState[] = plan.volleys.map(() => ({ warned: false, done: false, skip: false }));
    const charged = plan.breaks.map(() => false);
    let phase = plan.boss ? bossPhase(state.pirateHull, tierHull) : 1;
    let raidersIn = phase >= 3 ? 1 : 0;

    let mode: 'fight' | 'chase' = 'fight';
    let t = 0;
    let clock = 0;
    let scale = 1;
    let slowFor = 0;
    let hurt = 0;
    let pirateFlash = 0;
    let pirPos = 1;
    let msAtFlee = 0;
    let ended: null | 'won' | 'lost' | 'time' | 'chase-lost' | 'chase-done' = null;
    let endClock = 0;
    let finished = false;
    let uiClock = 0;
    let lastUi = '';
    let sparkClock = 0;

    // Chase.
    let cplan: ChasePlan | null = null;
    let ct = 0;
    let cShots: VState[] = [];
    let cRocks: { done: boolean; hit: boolean }[] = [];
    let boostAsked = false;
    let boostLeft = 0;

    const timers: { left: number; fn: () => void }[] = [];
    const missiles: Missile[] = [];
    const later = (ms: number, fn: () => void): void => void timers.push({ left: ms, fn });
    const pirateX = (): number => laneX(geo, pirPos);
    const pirateLen = (): number => geo.laneW * 0.8;
    const pirateY = (): number => 72 + pirateLen() * 0.5;
    const shipLen = (): number => geo.laneW * (0.45 + 0.45 * handling.width);
    const pathLane = (at: number): number => [...plan.path].reverse().find((q) => q.at <= at)?.lane ?? 1;
    const pending = { charge: false, boost: false };

    const finish = (report: LiveReport): void => {
      if (finished) return;
      finished = true;
      ref.current.onDone(report);
    };
    const report = (): LiveReport => {
      const base = { ms: Math.round(clamp(mode === 'chase' ? msAtFlee : t, 0, plan.ms)), events, taken: Math.round(taken) };
      return mode === 'chase' ? { ...base, fled: { taken: Math.round(chaseTaken) } } : base;
    };

    /** Damage to you: shield first, then hull. */
    const takeHit = (dmg: number, chase: boolean): void => {
      if (dmg <= 0) return;
      if (chase) chaseTaken += dmg;
      else taken += dmg;
      const soak = Math.min(shield, dmg);
      shield -= soak;
      hull = Math.max(0, hull - (dmg - soak));
      hurt = 1;
      juice.hit();
      fx.spark(laneX(geo, ship.pos), geo.shipY, 16, '#fca5a5', 220);
      floaters.add(`-${dmg}`, laneX(geo, ship.pos), geo.shipY - geo.laneW * 0.55, '#fca5a5', 34);
      say('knock');
      if (hull <= 0 && !ended) {
        ended = chase ? 'chase-lost' : 'lost';
        endClock = 0;
        fx.boom(laneX(geo, ship.pos), geo.shipY, geo.laneW * 0.35);
        say('boom');
      }
    };

    const setPhase = (next: 1 | 2 | 3, first = false): void => {
      if (next <= phase && !first) return;
      phase = next;
      const text = next === 1 ? `Shields up! Dodge ${plan.who === 'cutlass' ? 'her' : 'his'} volleys` : next === 2 ? 'Engines open! Beams do DOUBLE' : 'Last stand!';
      floaters.add(text, geo.w / 2, geo.h * 0.42, next === 3 ? '#fca5a5' : '#fde047', 38, 2.2);
      say('badge');
      if (next === 3) raidersIn = 0.001;
    };

    /** A hit on the pirate lands: their shield soaks first; Rust-Beard's phases come from hitPirate itself. */
    const land = (amount: number, beam: boolean, letter: string, big = false): void => {
      if (ended || finished || mode !== 'fight' || state.pirateHull <= 0) return;
      const before = state.pirateHull + state.pirateShield;
      hitPirate(state, plan, tierHull, amount, beam);
      events += letter;
      const dealt = Math.round(before - state.pirateHull - state.pirateShield);
      const x = pirateX();
      const y = pirateY();
      pirateFlash = 1;
      fx.spark(x, y + pirateLen() * 0.3, big ? 26 : 10, big ? '#fde047' : '#bae6fd', big ? 260 : 170);
      fx.ripple(x, y, pirateLen() * 0.7, pirateLen() * 0.5, state.pirateShield > 0 || (phase === 1 && plan.boss) ? '#67e8f9' : '#fde047', 0.5);
      if (dealt > 0) floaters.add(`-${dealt}`, x + (Math.random() - 0.5) * 40, y + pirateLen() * 0.6, '#ffffff', big ? 40 : 26, 0.9);
      if (state.pirateHull <= 0) {
        ended = 'won';
        endClock = 0;
        fx.boom(x, y, pirateLen() * 0.55);
        say('boom');
        juice.hit(14);
        floaters.add('PIRATE BEATEN!', geo.w / 2, geo.h * 0.45, '#86efac', 46, 1.6);
      } else if (plan.boss) setPhase(bossPhase(state.pirateHull, tierHull));
    };

    const fireAuto = (): void => {
      const aimLane = nearLane(ship.pos);
      const x = laneX(geo, ship.pos);
      const y0 = geo.shipY - shipLen() * 0.5;
      // The Phantom (A.3): shots go straight through it while it has faded out.
      const hit = nearLane(pirPos) === aimLane && phantomShows(plan, t);
      const ty = hit ? pirateY() + pirateLen() * 0.3 : -30;
      const dur = Math.abs(y0 - ty) / BOLT_PX_PER_S;
      fx.bolt(x, y0, hit ? pirateX() : x, ty, '#7dd3fc', 4, dur);
      if (hit) later(dur * 1000, () => land(plan.autoDmg, false, 'h'));
      say('tap');
    };

    const fireBeam = (): void => {
      if (ended || mode !== 'fight' || plan.full <= 0 || beams >= bank.length || t - lastBeam < plan.beamGap) return;
      const pct = bank[beams];
      beams += 1;
      lastBeam = t;
      const dmg = Math.floor((plan.full * pct) / 100);
      const x0 = laneX(geo, ship.pos);
      const y0 = geo.shipY - shipLen() * 0.5;
      fx.bolt(x0, y0, pirateX(), pirateY() + pirateLen() * 0.3, pct >= 100 ? '#fde047' : '#fb923c', pct >= 100 ? 16 : 10, 0.3);
      say('zap');
      floaters.add(pct >= 100 ? 'FULL POWER' : 'HALF POWER', x0, geo.shipY - geo.laneW * 0.9, pct >= 100 ? '#fde047' : '#fdba74', pct >= 100 ? 44 : 32, 1.1);
      later(180, () => land(dmg, true, 'b', true));
    };

    const useItem = (id: Item): void => {
      if (ended || !owned.has(id)) return;
      if (id === 'decoy') {
        if (decoyArmed) return;
        owned.delete(id);
        decoyArmed = true;
        events += 'd';
        say('item');
        floaters.add('DECOY OUT!', laneX(geo, ship.pos), geo.shipY - geo.laneW * 0.8, '#c4b5fd', 34);
        fx.ripple(laneX(geo, ship.pos), geo.shipY, shipLen() * 0.8, shipLen() * 0.8, '#c4b5fd', 0.8);
        return;
      }
      if (mode !== 'fight') return;
      if (id === 'missile') {
        if (plan.full <= 0) return;
        owned.delete(id);
        missiles.push({ sx: laneX(geo, ship.pos), sy: geo.shipY - shipLen() * 0.5, p: 0, side: Math.random() < 0.5 ? -1 : 1 });
        say('zap');
        floaters.add('MISSILE!', laneX(geo, ship.pos), geo.shipY - geo.laneW * 0.9, '#fdba74', 34);
      } else {
        owned.delete(id);
        events += 'e';
        state.pirateShield = 0;
        fx.ripple(pirateX(), pirateY(), pirateLen() * 1.1, pirateLen() * 0.8, '#60a5fa', 0.9);
        fx.ripple(pirateX(), pirateY(), pirateLen() * 0.7, pirateLen() * 0.5, '#93c5fd', 0.6);
        floaters.add('EMP! Shield down', pirateX(), pirateY() + pirateLen() * 0.7, '#93c5fd', 36, 1.5);
        say('cosmic');
      }
    };

    const raiseShield = (): void => {
      if (ended || shieldUp > 0 || shieldCool > 0) return;
      shieldUp = SHIELD_UP_MS;
      shieldActive = true;
      say('shield');
    };

    const flee = (): void => {
      if (ended || mode !== 'fight') return;
      msAtFlee = t;
      mode = 'chase';
      cplan = ref.current.chase(false);
      ct = 0;
      cShots = cplan.shots.map(() => ({ warned: false, done: false, skip: false }));
      cRocks = cplan.rocks.map(() => ({ done: false, hit: false }));
      missiles.length = 0;
      timers.length = 0;
      pirPos = 1;
      floaters.add('FLEE! Reach the warp gate', geo.w / 2, geo.h * 0.4, '#fdba74', 38, 2);
    };

    const askForCharge = (): void => {
      const ask = ref.current.askCharge;
      const i = plan.breaks.findIndex((b) => t >= b && t < b + BREAK_MS);
      if (!ask || pending.charge || i < 0 || charged[i]) return;
      charged[i] = true;
      pending.charge = true;
      void Promise.resolve()
        .then(ask)
        .then((n) => {
          if (typeof n === 'number' && n > 0 && !finished) {
            bank.push(n);
            say('badge');
            floaters.add(n >= 100 ? 'CHARGE FULL!' : 'Half charge', laneX(geo, ship.pos), geo.shipY - geo.laneW * 0.9, '#5eead4', 38, 1.6);
          }
        })
        .catch(() => undefined)
        .finally(() => {
          pending.charge = false;
        });
    };

    api.current = { beam: fireBeam, shield: raiseShield, item: useItem, flee, wave: askForCharge };

    // --- A volley: its warning, its shot, and what it does to you.
    const volleyTick = (list: Volley[], states: VState[], now: number, chase: boolean): void => {
      list.forEach((v, i) => {
        const s = states[i];
        if (s.done) return;
        if (!s.warned && now >= v.at - warnMs) {
          s.warned = true;
          if (v.raider && phase < 3) s.skip = true;
          else if (v.kind === 'big' || v.kind === 'sweep') say('alert');
        }
        if (now < v.at) return;
        s.done = true;
        if (s.skip) return;
        const hit = v.kind === 'sweep' || nearLane(ship.pos) === v.lane;
        if (!hit) {
          floaters.add('Dodged!', laneX(geo, v.lane), geo.shipY - geo.laneW * 0.6, '#86efac', 28, 0.9);
          return;
        }
        if (decoyArmed) {
          decoyArmed = false;
          floaters.add('DECOY TOOK IT!', laneX(geo, ship.pos), geo.shipY - geo.laneW * 0.8, '#c4b5fd', 34);
          fx.spark(laneX(geo, v.lane), geo.shipY - geo.laneW * 0.4, 18, '#c4b5fd', 200);
          return;
        }
        let dmg = v.dmg;
        if (shieldUp > 0) {
          dmg = Math.floor(dmg / 2);
          floaters.add('BLOCKED!', laneX(geo, ship.pos), geo.shipY - geo.laneW * 0.95, '#5eead4', 32);
          fx.ripple(laneX(geo, ship.pos), geo.shipY, shipLen() * 0.8, shipLen() * 0.8, '#5eead4', 0.5);
        }
        takeHit(dmg, chase);
      });
    };

    const scene = {
      resize: (w: number, h: number): void => {
        geo = makeGeo(w, h, barH + 8, look);
      },
      update: (dt: number): void => {
        clock += dt;
        fx.update(dt);
        floaters.update(dt);
        hurt = Math.max(0, hurt - dt * 3);
        pirateFlash = Math.max(0, pirateFlash - dt * 4);
        const bh = barRef.current?.offsetHeight ?? barH;
        if (bh && Math.abs(bh - barH) > 1) {
          barH = bh;
          geo = makeGeo(geo.w, geo.h, barH + 8, look);
        }
        // The ship answers the pupil in real time, even in slow motion.
        if (!juice.tick(dt)) ship.update(dt * 1000);
        else return;
        uiClock += dt;
        if (uiClock > 0.09) {
          uiClock = 0;
          const snap: Ui = {
            mode,
            beams: bank.length - beams,
            beamFrac: clamp((t - lastBeam) / plan.beamGap, 0, 1),
            shield: shieldUp > 0 ? 'up' : shieldCool > 0 ? 'cool' : 'ready',
            shieldFrac: shieldUp > 0 ? 1 - shieldUp / SHIELD_UP_MS : shieldCool > 0 ? 1 - shieldCool / SHIELD_COOL_MS : 1,
            items: [...owned],
            armed: decoyArmed,
            bolt: mode === 'fight' && t < 3000 && events === '' && taken === 0 && !ended,
            wave: !!ref.current.askCharge && mode === 'fight' && !ended && !pending.charge && plan.breaks.some((b, i) => t >= b && t < b + BREAK_MS && !charged[i]),
            flee: mode === 'fight' && !ended,
            hasBeam: plan.full > 0,
          };
          const key = JSON.stringify({ ...snap, beamFrac: Math.round(snap.beamFrac * 12), shieldFrac: Math.round(snap.shieldFrac * 12) });
          if (key !== lastUi) {
            lastUi = key;
            setUi(snap);
          }
        }
        if (ended) {
          endClock += dt * 1000;
          if (ended === 'time') {
            sparkClock += dt;
            if (sparkClock > 0.12 && endClock < 1200) {
              sparkClock = 0;
              fx.crate(laneX(geo, ship.pos), geo.shipY, (pirateX() - laneX(geo, ship.pos)) * 1.2, (pirateY() - geo.shipY) * 1.2);
            }
          }
          if (endClock > END_MS) finish(report());
          return;
        }
        const wantSlow = pending.charge || pending.boost;
        slowFor = wantSlow ? SLOW : 1;
        scale = lerp(scale, slowFor, Math.min(1, dt * 12));
        const dms = dt * 1000 * scale;
        for (const tm of timers) tm.left -= dms;
        for (let i = timers.length - 1; i >= 0; i--) {
          if (timers[i].left <= 0) {
            const { fn } = timers[i];
            timers.splice(i, 1);
            fn();
          }
        }
        shieldUp = Math.max(0, shieldUp - dms);
        if (shieldActive && shieldUp <= 0) {
          shieldActive = false;
          shieldCool = SHIELD_COOL_MS;
        } else if (!shieldActive) shieldCool = Math.max(0, shieldCool - dms);
        boostLeft = Math.max(0, boostLeft - dms);

        if (mode === 'fight') {
          t = Math.min(plan.ms, t + dms);
          const target = pathLane(t);
          pirPos += (target - pirPos) * (1 - Math.exp(-dms / GLIDE_MS));
          if (plan.autoDmg > 0 && t >= autoNext) {
            autoNext += plan.autoEvery * (Math.floor((t - autoNext) / plan.autoEvery) + 1);
            if (state.pirateHull > 0) fireAuto();
          }
          if (raidersIn > 0) raidersIn = Math.min(1, raidersIn + dms / 600);
          volleyTick(plan.volleys, vs, t, false);
          if (plan.boss && phase === 2) {
            sparkClock += dt;
            if (sparkClock > 0.08) {
              sparkClock = 0;
              fx.spark(pirateX() + (Math.random() - 0.5) * pirateLen() * 0.5, pirateY() - pirateLen() * 0.35, 3, '#fde047', 130);
            }
          }
          for (let i = missiles.length - 1; i >= 0; i--) {
            const m = missiles[i];
            m.p += dms / 650;
            fx.smoke(lerp(m.sx, pirateX(), m.p) + Math.sin(m.p * 9) * 14 * m.side * (1 - m.p), lerp(m.sy, pirateY() + pirateLen() * 0.3, m.p), 1);
            if (m.p >= 1) {
              missiles.splice(i, 1);
              land(Math.floor(plan.full / 2), false, 'm', true);
            }
          }
          if (!ended && hull > 0 && t >= plan.ms) {
            ended = 'time';
            endClock = 0;
            say('alert');
            floaters.add('They grab your cargo!', geo.w / 2, geo.h * 0.45, '#fca5a5', 40, 1.6);
          }
        } else if (cplan) {
          ct += dms;
          pirPos += ((cShotLane(cplan, ct) ?? ship.pos) - pirPos) * (1 - Math.exp(-dms / 220));
          volleyTick(cplan.shots, cShots, ct, true);
          cplan.rocks.forEach((r, i) => {
            const st = cRocks[i];
            if (st.done || ct < r.at) return;
            st.done = true;
            if (Math.abs(ship.pos - r.lane) < 0.36 + handling.width / 2) {
              st.hit = true;
              takeHit(RUN_ROCK_DAMAGE, true);
              floaters.add('Bump!', laneX(geo, r.lane), geo.shipY - geo.laneW * 0.7, '#fca5a5', 34);
            }
          });
          if (!boostAsked && ct >= cplan.boostAt) {
            boostAsked = true;
            pending.boost = true;
            void Promise.resolve()
              .then(ref.current.askBoost)
              .then((ok) => {
                if (!ok || finished || !cplan) return;
                cplan = ref.current.chase(true);
                const c = cplan;
                cShots = c.shots.map((s) => ({ warned: s.at < ct, done: s.at <= ct, skip: false }));
                cRocks = c.rocks.map((r) => ({ done: r.at <= ct, hit: false }));
                boostLeft = 2500;
                say('warp');
                floaters.add('BOOST!', geo.w / 2, geo.h * 0.4, '#a78bfa', 60, 1.6);
              })
              .catch(() => undefined)
              .finally(() => {
                pending.boost = false;
              });
          }
          if (!ended && ct >= cplan.ms) {
            ended = 'chase-done';
            endClock = 0;
            say('warp');
            floaters.add('WARP!', geo.w / 2, geo.h * 0.4, '#a78bfa', 56, 1.4);
          }
        }
      },
      draw: (g: CanvasRenderingContext2D, w: number, h: number): void => {
        const chase = mode === 'chase' && cplan;
        const now = chase ? ct : t;
        const [sx, sy] = juice.offset();
        g.save();
        g.translate(sx, sy);
        const speed = (chase ? 0.9 : 0.35) * (boostLeft > 0 ? 2.2 : 1);
        drawSky(g, w, h, stars, now * geo.px * speed + clock * 10);
        drawLanes(g, geo, now * geo.px * speed);
        const myX = laneX(geo, ship.pos);
        const len = shipLen();

        if (!chase) {
          // The pirate (and Rust-Beard's raiders), the telegraphs, then your ship.
          const x = pirateX();
          const y = pirateY();
          const art = plan.boss ? `${plan.who ?? 'rustbeard'}-${phase}` : undefined;
          if (ended !== 'won') {
            const grab = ended === 'time' ? Math.min(1, endClock / 900) : 0;
            const faded = !phantomShows(plan, t);
            if (plan.hidden) g.globalAlpha = faded ? 0.15 + 0.08 * Math.sin(clock * 9) : 1;
            drawPirateTop(g, tier, x, y + grab * geo.laneW * 0.5, pirateLen() * (1 + grab * 0.15), clock, pirateFlash, art);
            g.globalAlpha = 1;
            if (state.pirateShield > 0 || (plan.boss && phase === 1)) {
              g.save();
              g.strokeStyle = plan.boss && phase === 1 ? `rgba(103,232,249,${0.55 + 0.25 * Math.sin(clock * 5)})` : `rgba(192,132,252,${0.2 + 0.5 * clamp(state.pirateShield / pirateShieldMax, 0, 1)})`;
              g.lineWidth = plan.boss && phase === 1 ? 5 : 3;
              g.fillStyle = plan.boss && phase === 1 ? 'rgba(103,232,249,0.12)' : 'rgba(192,132,252,0.07)';
              g.beginPath();
              g.ellipse(x, y, pirateLen() * 0.68, pirateLen() * 0.6, 0, 0, TAU);
              g.fill();
              g.stroke();
              g.restore();
            }
            if (plan.boss && phase === 2) {
              g.save();
              g.globalCompositeOperation = 'lighter';
              const glow = g.createRadialGradient(x, y - pirateLen() * 0.35, 2, x, y - pirateLen() * 0.35, pirateLen() * 0.45);
              glow.addColorStop(0, 'rgba(253,224,71,0.7)');
              glow.addColorStop(1, 'rgba(251,146,60,0)');
              g.fillStyle = glow;
              g.fillRect(x - pirateLen(), y - pirateLen(), pirateLen() * 2, pirateLen() * 2);
              g.restore();
            }
          }
          if (raidersIn > 0) {
            for (const side of [0, 1]) {
              const rx = lerp(side ? geo.w + 40 : -40, laneX(geo, side ? 2.45 : -0.45), raidersIn);
              drawPirateTop(g, 0, clamp(rx, 20, w - 20), y + pirateLen() * 0.4, pirateLen() * 0.5, clock + side, 0, 'raider');
            }
          }
          plan.volleys.forEach((v, i) => {
            if (vs[i].skip || vs[i].done && t - v.at > 120) return;
            const rx = v.raider ? laneX(geo, i % 2 ? 2.45 : -0.45) : x;
            drawVolley(g, v, v.at - t, rx, v.raider ? y + pirateLen() * 0.4 : y + pirateLen() * 0.35, geo.shipY, false);
          });
        } else if (cplan) {
          // The chase: rocks come down, the pirate chases from behind and shoots up the lane.
          cplan.rocks.forEach((r, i) => {
            const ry = geo.shipY - (r.at - ct) * geo.px;
            if (ry < -80 || ry > h + 80 || cRocks[i]?.hit) return;
            drawRock(g, laneX(geo, r.lane), ry, geo.laneW * 0.3 * rockSize, clock * 0.6 + i, i + r.at);
          });
          const wy = geo.shipY - (cplan.ms + 600 - ct) * geo.px;
          if (wy > -geo.laneW) drawWarpGate(g, laneX(geo, 1), wy, geo.laneW * 2.2, clock, ended === 'chase-done' ? clamp(endClock / END_MS, 0, 1) : 0);
          const by = geo.shipY + geo.laneW * 0.72;
          drawPirateTop(g, tier, pirateX(), by, pirateLen() * 0.85, clock, pirateFlash, plan.boss ? `${plan.who ?? 'rustbeard'}-${phase}` : undefined, true);
          cplan.shots.forEach((v, i) => {
            if (cShots[i]?.done && ct - v.at > 120) return;
            drawVolley(g, v, v.at - ct, pirateX(), by, geo.shipY, true);
          });
        }

        // Missiles.
        for (const m of missiles) {
          const mx = lerp(m.sx, pirateX(), m.p) + Math.sin(m.p * 9) * 14 * m.side * (1 - m.p);
          const my = lerp(m.sy, pirateY() + pirateLen() * 0.3, m.p);
          g.fillStyle = '#fdba74';
          g.beginPath();
          g.arc(mx, my, 7, 0, TAU);
          g.fill();
        }

        // Your ship, its shield bubble and decoy.
        if (!(ended === 'lost' || ended === 'chase-lost') || endClock < 60) {
          const lift = ended === 'chase-done' ? (endClock / END_MS) ** 2 * (geo.shipY + 120) : 0;
          drawPlayerShip(g, p0.ship, myX, geo.shipY - lift, len, ship.tilt, clock, 0.6 + (boostLeft > 0 ? 1 : 0), hurt, 1 - hull / Math.max(1, p0.shipHullMax));
          if (shieldUp > 0) {
            g.save();
            g.strokeStyle = 'rgba(94,234,212,0.9)';
            g.fillStyle = 'rgba(94,234,212,0.18)';
            g.lineWidth = 4;
            g.beginPath();
            g.ellipse(myX, geo.shipY, len * 0.75, len * 0.8, 0, 0, TAU);
            g.fill();
            g.stroke();
            g.restore();
          }
          if (decoyArmed) {
            g.fillStyle = `rgba(196,181,253,${0.5 + 0.3 * Math.sin(clock * 8)})`;
            g.beginPath();
            g.arc(myX + len * 0.7, geo.shipY + len * 0.2, len * 0.14, 0, TAU);
            g.fill();
          }
        }
        if (boostLeft > 0) {
          g.strokeStyle = 'rgba(196,181,253,0.5)';
          g.lineWidth = 3;
          for (let i = 0; i < 14; i++) {
            const lx = ((i * 97 + clock * 40) % w);
            const ly = (i * 61 + clock * 900) % h;
            g.beginPath();
            g.moveTo(lx, ly);
            g.lineTo(lx, ly + 60);
            g.stroke();
          }
        }
        fx.draw(g);
        g.restore();
        floaters.draw(g, w);
        if (fx.flash > 0 && !reduced) {
          g.fillStyle = `rgba(255,244,214,${fx.flash * 0.35})`;
          g.fillRect(0, 0, w, h);
        }
        drawHud(g, w);
      },
    };

    /** The lane the chasing pirate slides toward: the lane of the shot it is about to fire, else yours. */
    function cShotLane(c: ChasePlan, now: number): number | null {
      const next = c.shots.find((s, i) => !cShots[i]?.done && s.at - now < 1300);
      return next ? next.lane : null;
    }

    /** A volley's warning glow and its shot. `left` is the ms until it hits; `up` fires up the screen (the chase). */
    function drawVolley(g: CanvasRenderingContext2D, v: Volley, left: number, srcX: number, srcY: number, ty: number, up: boolean): void {
      // Minefield Mo's mines (A.3) drift slowly down their lane, so they show twice as early.
      if (v.mine) {
        const span = warnMs * 2;
        if (left > span || left < -120) return;
        const mx = laneX(geo, v.lane);
        const my = lerp(srcY, ty, clamp(1 - left / span, 0, 1));
        const mr = geo.laneW * 0.18;
        g.save();
        g.fillStyle = '#475569';
        g.strokeStyle = `rgba(248,113,113,${0.6 + 0.4 * Math.sin(clock * 10)})`;
        g.lineWidth = 3;
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU + clock;
          g.beginPath();
          g.moveTo(mx + Math.cos(a) * mr, my + Math.sin(a) * mr);
          g.lineTo(mx + Math.cos(a) * mr * 1.5, my + Math.sin(a) * mr * 1.5);
          g.stroke();
        }
        g.beginPath();
        g.arc(mx, my, mr, 0, TAU);
        g.fill();
        g.stroke();
        g.fillStyle = `rgba(248,113,113,${0.5 + 0.5 * Math.sin(clock * 10)})`;
        g.beginPath();
        g.arc(mx, my, mr * 0.35, 0, TAU);
        g.fill();
        g.restore();
        return;
      }
      if (left > warnMs || left < -120) return;
      const x = laneX(geo, v.lane);
      const colour = v.raider ? '#fb923c' : COLOURS[v.kind];
      const k = clamp(1 - left / warnMs, 0, 1);
      const pulse = 0.55 + 0.45 * Math.sin(clock * (v.kind === 'big' ? 18 : 11));
      const r = geo.laneW * (v.kind === 'big' ? 0.34 : 0.24);
      g.save();
      if (left > 0) {
        if (v.kind === 'sweep') {
          g.fillStyle = `rgba(244,63,94,${0.12 + 0.3 * k * pulse})`;
          g.fillRect(geo.x0, ty - 22, geo.laneW * 3, 44);
          g.fillStyle = `rgba(254,205,211,${0.4 + 0.5 * pulse})`;
          g.font = '900 24px system-ui, sans-serif';
          g.textAlign = 'center';
          g.fillText('SWEEP! Shield up!', geo.w / 2, ty - 30);
        } else {
          g.fillStyle = rgba(colour, 0.07 + 0.22 * k * pulse);
          g.fillRect(x - geo.laneW / 2, 0, geo.laneW, geo.h);
          g.strokeStyle = rgba(colour, 0.5 + 0.5 * pulse);
          g.lineWidth = v.kind === 'big' ? 6 : 3;
          g.beginPath();
          g.arc(x, ty, r * (1.35 - 0.35 * k), 0, TAU);
          g.stroke();
          if (v.kind === 'triple') {
            g.fillStyle = rgba(colour, 0.9);
            for (let i = 0; i < 3; i++) {
              g.beginPath();
              g.arc(x, ty - (i + 1) * r * 0.55 * (up ? -1 : 1), r * 0.16, 0, TAU);
              g.fill();
            }
          } else if (v.kind === 'big') {
            g.fillStyle = rgba('#fecaca', 0.9);
            g.font = '900 34px system-ui, sans-serif';
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            g.fillText('!', x, ty - r * 1.6 * (up ? -1 : 1));
          }
        }
        const gun = g.createRadialGradient(srcX, srcY, 0, srcX, srcY, 26 + 24 * k);
        gun.addColorStop(0, rgba(colour, 0.9));
        gun.addColorStop(1, rgba(colour, 0));
        g.fillStyle = gun;
        g.fillRect(srcX - 60, srcY - 60, 120, 120);
      }
      // The shot itself, in the last TRAVEL ms.
      if (left < TRAVEL) {
        const f = clamp(1 - left / TRAVEL, 0, 1);
        g.globalCompositeOperation = 'lighter';
        if (v.kind === 'sweep') {
          const yy = lerp(srcY, ty, f);
          g.fillStyle = 'rgba(251,113,133,0.8)';
          g.fillRect(geo.x0, yy - 10, geo.laneW * 3, 20);
        } else {
          const shots = v.kind === 'triple' ? 3 : 1;
          for (let i = 0; i < shots; i++) {
            const ff = clamp(f - i * 0.16, 0, 1);
            if (ff <= 0) continue;
            const sx2 = lerp(srcX, x, ff);
            const sy2 = lerp(srcY, ty, ff);
            const rad = v.kind === 'big' ? 17 : v.kind === 'triple' ? 8 : v.raider ? 8 : 11;
            const gl = g.createRadialGradient(sx2, sy2, 0, sx2, sy2, rad * 2);
            gl.addColorStop(0, '#ffffff');
            gl.addColorStop(0.35, rgba(colour, 0.9));
            gl.addColorStop(1, rgba(colour, 0));
            g.fillStyle = gl;
            g.beginPath();
            g.arc(sx2, sy2, rad * 2, 0, TAU);
            g.fill();
          }
        }
      }
      g.restore();
    }

    /** The meters: yours on the left, the pirate's on the right, and the time bar across the top. */
    function drawHud(g: CanvasRenderingContext2D, w: number): void {
      const mw = Math.min(w * 0.45, 250);
      const timeFrac = mode === 'chase' && cplan ? ct / cplan.ms : t / plan.ms;
      g.fillStyle = 'rgba(15,23,42,0.7)';
      g.fillRect(0, 0, w, 7);
      g.fillStyle = mode === 'chase' ? '#a78bfa' : '#38bdf8';
      g.fillRect(0, 0, w * clamp(timeFrac, 0, 1), 7);
      drawMeter(g, 8, 14, mw, 24, hull / Math.max(1, p0.shipHullMax), hull / Math.max(1, p0.shipHullMax) < 0.3 ? '#ef4444' : '#22c55e', `Hull ${Math.ceil(hull)}`);
      if (p0.shieldMax > 0) drawMeter(g, 8, 42, mw, 24, shield / p0.shieldMax, '#38bdf8', `Shield ${Math.ceil(shield)}`);
      if (mode === 'fight') {
        const x = w - mw - 8;
        drawMeter(g, x, 14, mw, 24, state.pirateHull / pirateHullMax, '#ef4444', plan.armada ? `${p0.pirateName}: ship ${armadaShip(state.pirateHull)} of 3` : `${p0.pirateName} ${Math.ceil(state.pirateHull)}`);
        if (pirateShieldMax > 1 || state.pirateShield > 0) drawMeter(g, x, 42, mw, 24, state.pirateShield / pirateShieldMax, '#c084fc', `Shield ${Math.ceil(state.pirateShield)}`);
      }
    }

    // Start: the pirate's name, and Rust-Beard's first phase.
    later(0, () => floaters.add(p0.pirateName, geo.w / 2, geo.h * 0.38, '#fca5a5', 46, 2));
    if (plan.boss) later(500, () => setPhase(phase as 1 | 2 | 3, true));

    const stopLoop = runScene(canvas, scene);
    const stopInput = attachSteering(canvas, (d) => {
      if (ended || finished) return;
      if (ship.move(d)) say('flick');
    });
    return () => {
      finished = true;
      api.current = null;
      stopLoop();
      stopInput();
    };
    // The fight is made once from the first props; remount (key) for another.
  }, []);

  const call = (fn: 'beam' | 'shield' | 'flee' | 'wave') => () => api.current?.[fn]();
  const shieldText = ui.shield === 'up' ? '🛡️ Shield!' : ui.shield === 'cool' ? '🛡️ …' : '🛡️ Shield';
  return (
    <div className="stf-fly" role="application" aria-label="Pirate fight: tap left or right, or use the arrow keys, to change lane">
      <canvas ref={canvasRef} className="stf-fly__canvas" />
      {ui.wave && (
        <div className="stf-fly__banner stf-fly__banner--wave" style={{ top: '46%', transform: 'translate(-50%, -50%)' }}>
          <span>Wave cleared: top up a laser charge?</span>
          <button type="button" className="stf-fly__go" onClick={call('wave')}>
            ⚡ Top up
          </button>
        </div>
      )}
      <div className="stf-fly__bar" ref={barRef}>
        {ui.mode === 'fight' && ui.hasBeam && (
          <button type="button" className="stf-fly__btn stf-fly__btn--beam" disabled={ui.beams <= 0 || ui.beamFrac < 1} onClick={call('beam')}>
            {ui.beamFrac < 1 && ui.beams > 0 && <span className="stf-fly__btn-fill" style={{ width: `${(1 - ui.beamFrac) * 100}%` }} />}
            <span className="stf-fly__btn-text">⚡ Beam ({ui.beams})</span>
          </button>
        )}
        <button type="button" className="stf-fly__btn stf-fly__btn--shield" disabled={ui.shield !== 'ready'} onClick={call('shield')}>
          {ui.shield === 'cool' && <span className="stf-fly__btn-fill" style={{ width: `${(1 - ui.shieldFrac) * 100}%` }} />}
          <span className="stf-fly__btn-text">{shieldText}</span>
        </button>
        {ui.items
          .filter((i) => ui.mode === 'fight' || i === 'decoy')
          .map((i) => (
            <button key={i} type="button" className="stf-fly__btn stf-fly__btn--item" disabled={i === 'missile' && !ui.hasBeam} onClick={() => api.current?.item(i)}>
              {ITEM_LABEL[i]}
            </button>
          ))}
        {ui.armed && <span className="stf-fly__chip">🪤 Decoy set</span>}
        {ui.flee && (
          <button type="button" className="stf-fly__btn stf-fly__btn--flee" onClick={call('flee')}>
            💨 Flee
          </button>
        )}
        {ui.bolt && (
          <button type="button" className="stf-fly__btn" onClick={() => props.onBolt()}>
            Let Bolt fly
          </button>
        )}
      </div>
    </div>
  );
}
