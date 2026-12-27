/**
 * F.1 The junk run: a 24 to 30 second flight down three lanes. Rocks and a hazard to dodge, crates to scoop, and answer
 * gates to fly through (the question is on a banner first, and the world slows down until the gate is passed). The run
 * plays exactly the seeded plan from shared/trader/flight.ts. The scene starts when the component mounts: give it a new
 * `key` to fly another run.
 */
import { useEffect, useRef, useState } from 'react';
import { GOODS, RUN_ROCK_DAMAGE, SHIPS } from '../../../../shared/trader/config';
import type { JunkRunPlan, RunThing } from '../../../../shared/trader/flight';
import type { PublicQuestion } from '../../../../shared/maths/serverQuestions';
import { Figure } from '../../../maths/Figure';
import { factOr } from '../../../maths/shownQuestion';
import { Fx } from '../art/fx';
import { goodArt } from '../art/paint';
import { TAU, clamp, lerp } from '../art/util';
import { Floaters, Juice, LANES, LaneShip, LOOK_MS, REDUCED_SCROLL, REDUCED_SIZE, attachSteering, drawLanes, drawSky, laneX, makeGeo, makeStars, nearLane, runScene, sayer } from './engine';
import { drawArch, drawCrate, drawIce, drawMine, drawPlayerShip, drawRock, drawWarpGate } from './sprites';

export interface JunkRunProps {
  plan: JunkRunPlan;
  ship: number;
  /** One per plan.gates entry, in order. A gate with no entry (out of questions) is skipped (no gate drawn). */
  gates: { question: PublicQuestion; options: number[] }[];
  reducedMotion: boolean;
  sound: boolean;
  /** The gate `index` was flown through showing `value`. Resolves with the server's verdict (null: it could not be marked). The run does not wait on it. */
  onGate: (index: number, value: number, ms: number) => Promise<{ right: boolean; answer: number } | null>;
  /** The run is over. bumps = rocks + hazards hit; crates = crates picked up. */
  onDone: (result: { bumps: number; crates: number }) => void;
  /** "Let Bolt fly": the parent plays it the old way instead. */
  onBolt: () => void;
}

/** Run time (ms) before a gate that its question shows and the world slows. */
const BANNER_LEAD = 5000;
const GATE_SLOW = 0.5;
/** The ship's row is hit by a thing this close (in lanes) to its edge. */
const ROCK_HALF = 0.36;
const MINE_HALF = 0.4;
const CRATE_HALF = 0.42;
const ICE_SLOW_MS = 2000;
const END_FLOURISH = 1.5;

interface Thing {
  kind: 'rock' | 'ice' | 'mine' | 'flare' | 'crate';
  at: number;
  lane: number;
  done: boolean;
  /** Touched: a rock that shattered, a crate scooped up. It is not drawn any more. */
  hit?: boolean;
  seed: number;
  /** Mines: the automatic lane move has been made. */
  tugged?: boolean;
}

interface GateState {
  index: number;
  at: number;
  options: number[];
  labels: string[];
  shown: boolean;
  shownReal: number;
  passed: boolean;
  /** The lane flown through, for the flash. */
  lane: number;
}

interface Ui {
  banner: { text: string; figure?: PublicQuestion['figure'] } | null;
  verdict: { ok: boolean; text: string } | null;
  crates: number;
  bumps: number;
}

const labelOf = (q: PublicQuestion, v: number): string => {
  const i = q.choices && q.choiceLabels ? q.choices.indexOf(v) : -1;
  return i >= 0 && q.choiceLabels?.[i] ? q.choiceLabels[i] : String(v);
};

export function JunkRun(props: JunkRunProps) {
  const ref = useRef(props);
  useEffect(() => {
    ref.current = props;
  });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ui, setUi] = useState<Ui>({ banner: null, verdict: null, crates: 0, bumps: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const p0 = ref.current;
    const { plan, reducedMotion: reduced } = p0;
    const say = sayer(p0.sound);
    const handling = SHIPS[p0.ship]?.handling ?? { slideMs: 200, width: 0.6 };
    const look = reduced ? LOOK_MS / REDUCED_SCROLL : LOOK_MS;
    const size = reduced ? REDUCED_SIZE : 1;
    const crateName = GOODS[plan.crateGood];
    const crateImg = goodArt(crateName);
    const warnMs = 2000;

    const things: Thing[] = [];
    const add = (kind: Thing['kind'], list: RunThing[]): void => list.forEach((r, i) => things.push({ kind, at: r.at, lane: r.lane, done: false, seed: i + r.at }));
    add('rock', plan.rocks);
    add('crate', plan.crates);
    add(plan.hazard, plan.hazards);
    const gates: GateState[] = plan.gates.flatMap((at, index) => {
      const entry = p0.gates[index];
      if (!entry) return [];
      const options = entry.options.slice(0, LANES);
      return [{ index, at, options, labels: options.map((o) => labelOf(entry.question, o)), shown: false, shownReal: 0, passed: false, lane: 1 }];
    });

    const ship = new LaneShip(handling.slideMs);
    const juice = new Juice(reduced);
    const floaters = new Floaters();
    const fx = new Fx();
    fx.gentle = reduced;
    const stars = makeStars(70);
    let geo = makeGeo(300, 300, 8);
    let t = 0;
    let clock = 0;
    let scale = 1;
    let bumps = 0;
    let crates = 0;
    let iceLeft = 0;
    let hurt = 0;
    let endClock = -1;
    let finished = false;
    let verdictTimer = 0;
    const patch = (u: Partial<Ui>): void => setUi((prev) => ({ ...prev, ...u }));

    const bump = (x: number, y: number, what: string): void => {
      bumps += 1;
      hurt = 1;
      juice.hit();
      say('knock');
      fx.spark(x, y, 18, '#fca5a5', 220);
      floaters.add(what, geo.w / 2, geo.shipY - geo.laneW * 0.7, '#fca5a5', 36);
      patch({ bumps });
    };
    const hits = (lane: number, half: number): boolean => Math.abs(ship.pos - lane) < half + handling.width / 2;

    const gateFlown = (gt: GateState): void => {
      gt.passed = true;
      const lane = nearLane(ship.pos);
      gt.lane = lane;
      if (lane < gt.options.length) {
        const value = gt.options[lane];
        const ms = Math.round(performance.now() - (gt.shownReal || performance.now()));
        say('blip');
        floaters.add(gt.labels[lane], laneX(geo, lane), geo.shipY - geo.laneW * 0.8, '#7dd3fc', 40, 0.9);
        let res: Promise<{ right: boolean; answer: number } | null> | null = null;
        try {
          res = ref.current.onGate(gt.index, value, ms);
        } catch {
          res = null;
        }
        void Promise.resolve(res)
          .then((v) => {
            if (!v || finished) return;
            if (v.right) say('medal');
            const q = ref.current.gates[gt.index].question;
            // A literacy answer is a choice number: show the finished word.
            patch({ verdict: { ok: v.right, text: v.right ? 'RIGHT GATE! ✓' : `Not quite: it was ${factOr(q, v.answer, String(v.answer))}` } });
            window.clearTimeout(verdictTimer);
            verdictTimer = window.setTimeout(() => patch({ verdict: null }), 3800);
          })
          .catch(() => undefined);
      } else bump(laneX(geo, lane), geo.shipY, 'No gate!');
      patch({ banner: null });
    };

    const resolve = (th: Thing): void => {
      th.done = true;
      const x = laneX(geo, th.lane);
      if (th.kind === 'crate') {
        if (!hits(th.lane, CRATE_HALF)) return;
        th.hit = true;
        crates += 1;
        say('item');
        fx.spark(x, geo.shipY, 12, '#fde047', 160);
        floaters.add(`+1 ${crateName}`, x, geo.shipY - geo.laneW * 0.6, '#fde047', 34);
        patch({ crates });
      } else if (th.kind === 'flare') {
        if (Math.abs(ship.pos - th.lane) < 0.5 + handling.width / 2) bump(laneX(geo, nearLane(ship.pos)), geo.shipY, 'Solar flare!');
        fx.flash = reduced ? 0 : 0.25;
      } else if (hits(th.lane, th.kind === 'mine' ? MINE_HALF : ROCK_HALF)) {
        th.hit = true;
        bump(x, geo.shipY, th.kind === 'rock' ? 'Bump!' : th.kind === 'ice' ? 'Icy! Slow steering' : 'Mine!');
        if (th.kind === 'ice') {
          iceLeft = ICE_SLOW_MS;
          ship.slow = 3;
        }
      }
    };

    const scene = {
      resize: (w: number, h: number): void => {
        geo = makeGeo(w, h, 8, look);
      },
      update: (dt: number): void => {
        clock += dt;
        fx.update(dt);
        floaters.update(dt);
        hurt = Math.max(0, hurt - dt * 3);
        if (juice.tick(dt)) return;
        ship.update(dt * 1000);
        if (iceLeft > 0) {
          iceLeft -= dt * 1000;
          if (iceLeft <= 0) ship.slow = 1;
        }
        if (endClock >= 0) {
          endClock += dt;
          if (endClock > END_FLOURISH && !finished) {
            finished = true;
            ref.current.onDone({ bumps, crates });
          }
          return;
        }
        const live = gates.find((gt) => !gt.passed && t >= gt.at - BANNER_LEAD);
        scale = lerp(scale, live ? GATE_SLOW : 1, Math.min(1, dt * 6));
        t = Math.min(plan.ms, t + dt * 1000 * scale);
        if (live && !live.shown) {
          live.shown = true;
          live.shownReal = performance.now();
          const entry = ref.current.gates[live.index];
          const q = entry.question;
          patch({ banner: { text: [q.parts.join(' '), q.prompt].filter(Boolean).join(' '), figure: q.figure } });
        }
        // The mine tugs the ship one lane toward it (the pupil can steer back out).
        for (const th of things) {
          if (th.kind === 'mine' && !th.done && !th.tugged && t >= th.at - 1200) {
            th.tugged = true;
            if (th.lane !== ship.target && ship.goTo(ship.target + Math.sign(th.lane - ship.target))) say('cosmic');
          }
        }
        for (const th of things) if (!th.done && t >= th.at) resolve(th);
        for (const gt of gates) if (!gt.passed && t >= gt.at) gateFlown(gt);
        if (t >= plan.ms) {
          endClock = 0;
          say('warp');
          floaters.add('WARP!', geo.w / 2, geo.h * 0.4, '#a78bfa', 56, 1.4);
        }
      },
      draw: (g: CanvasRenderingContext2D, w: number, h: number): void => {
        const y = (at: number): number => geo.shipY - (at - t) * geo.px;
        const [sx, sy] = juice.offset();
        g.translate(sx, sy);
        const flourish = endClock >= 0 ? clamp(endClock / END_FLOURISH, 0, 1) : 0;
        drawSky(g, w, h, stars, t * geo.px * 0.5 + clock * 12 + flourish * flourish * 900);
        drawLanes(g, geo, t * geo.px);
        // Solar flare lanes glow red before the sweep.
        for (const th of things) {
          if (th.kind !== 'flare') continue;
          const warn = th.at - t;
          if (warn > warnMs || warn < -350) continue;
          const k = warn > 0 ? 1 - warn / warnMs : clamp(1 + warn / 350, 0, 1);
          const x = laneX(geo, th.lane) - geo.laneW / 2;
          g.fillStyle = `rgba(239,68,68,${(warn > 0 ? 0.12 + 0.18 * k * (0.6 + 0.4 * Math.sin(clock * 14)) : 0.7 * k)})`;
          g.fillRect(x, 0, geo.laneW, geo.h);
          if (warn <= 0) {
            g.fillStyle = `rgba(254,240,138,${0.6 * k})`;
            g.fillRect(x + geo.laneW * 0.2, 0, geo.laneW * 0.6, geo.h);
          } else {
            g.font = '900 28px system-ui, sans-serif';
            g.textAlign = 'center';
            g.fillStyle = `rgba(254,202,202,${0.5 + 0.5 * k})`;
            g.fillText('⚠', x + geo.laneW / 2, geo.h * 0.18);
          }
        }
        // Gates.
        for (const gt of gates) {
          const gy = y(gt.at);
          if (gy < -geo.laneW || gy > h + geo.laneW) continue;
          gt.options.forEach((_, i) => drawArch(g, laneX(geo, i), gy, geo.laneW * 0.96, gt.labels[i], clock, gt.passed && gt.lane === i ? 0.5 : 0));
        }
        // The warp gate waits at the end.
        const wy = y(plan.ms + 600);
        if (wy > -geo.laneW) drawWarpGate(g, laneX(geo, 1), wy, geo.laneW * 2.2, clock, flourish);
        for (const th of things) {
          if (th.kind === 'flare') continue;
          const ty = y(th.at);
          if (ty < -120 || ty > h + 120 || th.hit) continue;
          const x = laneX(geo, th.lane);
          const r = geo.laneW * 0.3 * size;
          if (th.kind === 'rock') {
            drawRock(g, x, ty, r, clock * 0.6 + th.seed, th.seed);
          } else if (th.kind === 'crate') {
            drawCrate(g, x, ty, geo.laneW * 0.2, crateImg, clock);
          } else if (th.kind === 'ice') drawIce(g, x, ty, r * 0.9, clock);
          else {
            const pull = clamp((th.at - t) / 1500, 0, 1);
            if (th.at - t < 1500 && th.at - t > 0) {
              g.strokeStyle = `rgba(192,132,252,${0.5 * (1 - pull)})`;
              g.lineWidth = 3;
              g.setLineDash([8, 10]);
              g.beginPath();
              g.moveTo(x, ty);
              g.lineTo(laneX(geo, ship.pos), geo.shipY);
              g.stroke();
              g.setLineDash([]);
            }
            drawMine(g, x, ty, r * 0.8, clock, th.at - t < 1500);
          }
        }
        // The ship and its trail.
        const shipLen = geo.laneW * (0.45 + 0.45 * handling.width);
        const px = laneX(geo, ship.pos);
        const lift = flourish * flourish * (geo.shipY + 120);
        if (ship.sliding || flourish > 0) {
          g.save();
          g.globalCompositeOperation = 'lighter';
          g.strokeStyle = 'rgba(125,211,252,0.35)';
          g.lineWidth = shipLen * 0.18;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(laneX(geo, ship.pos - (ship.target - ship.pos) * 0.9), geo.shipY + shipLen * 0.4);
          g.lineTo(px, geo.shipY - lift);
          g.stroke();
          g.restore();
        }
        drawPlayerShip(g, p0.ship, px, geo.shipY - lift, shipLen, ship.tilt, clock, 0.6 + flourish, hurt, 0);
        if (iceLeft > 0) {
          g.fillStyle = 'rgba(186,230,253,0.18)';
          g.beginPath();
          g.arc(px, geo.shipY - lift, shipLen * 0.7, 0, TAU);
          g.fill();
        }
        fx.draw(g);
        floaters.draw(g, w);
        if (fx.flash > 0 && !reduced) {
          g.fillStyle = `rgba(255,244,214,${fx.flash * 0.35})`;
          g.fillRect(0, 0, w, h);
        }
        if (flourish > 0.4) {
          g.fillStyle = `rgba(233,213,255,${(flourish - 0.4) * 1.1})`;
          g.fillRect(0, 0, w, h);
        }
      },
    };
    const stopLoop = runScene(canvas, scene);
    const stopInput = attachSteering(canvas, (d) => {
      if (endClock >= 0 || finished) return;
      if (ship.move(d)) say('flick');
    });
    return () => {
      finished = true;
      window.clearTimeout(verdictTimer);
      stopLoop();
      stopInput();
    };
    // The run is made once from the first props; remount (key) for another.
  }, []);

  return (
    <div className="stf-fly" role="application" aria-label="Space junk run: tap left or right, or use the arrow keys, to change lane">
      <canvas ref={canvasRef} className="stf-fly__canvas" />
      <div className="stf-fly__hud">
        <span className="stf-fly__chip">📦 {ui.crates}</span>
        <span className="stf-fly__chip" title={`Each bump costs ${RUN_ROCK_DAMAGE} hull`}>
          💥
          {Array.from({ length: Math.max(6, ui.bumps) }, (_, i) => (
            <span key={i} className={`stf-fly__pip${i < ui.bumps ? ' stf-fly__pip--on' : ''}`} />
          ))}
        </span>
      </div>
      <button type="button" className="stf-fly__bolt" onClick={() => props.onBolt()}>
        Let Bolt fly
      </button>
      {ui.banner && (
        <div className="stf-fly__banner" role="status">
          {ui.banner.figure && <Figure figure={ui.banner.figure} />}
          <span>{ui.banner.text}</span>
        </div>
      )}
      {ui.verdict && <div className={`stf-fly__verdict stf-fly__verdict--${ui.verdict.ok ? 'right' : 'wrong'}`}>{ui.verdict.text}</div>}
    </div>
  );
}
