// Games Hub: one storm's whole simulation without a screen: the twister, what it breaks, what flies, the guide and the jobs.
// The game (main.ts) draws it; scripts/tornado-play.mjs has pretend pupils play it.
import { modsOf, type Levels } from "../lab";
import type { Storm } from "../season";
import { tuning } from "../engine/tuning";
import { PLACES, type PlaceId } from "../places";
import { Builder, type Piece, type Structure } from "../world/builder";
import { goldenUte } from "../world/extras";
import type { PlainBatches } from "../world/parts";
import { Damage } from "./damage";
import { Debris } from "./debris";
import { Guide } from "./guide";
import { Run } from "./run";
import { Tornado } from "./tornado";

export const MEGA_SECONDS = 8;
export const SECOND_WIND = 30;

export interface StormEvents {
  landed(p: Piece, speed: number): void;
  thrown(p: Piece): void;
  torn(p: Piece): void;
  down(s: Structure): void;
  spark(x: number, y: number, z: number): void;
}
const QUIET: StormEvents = { landed() {}, thrown() {}, torn() {}, down() {}, spark() {} };

export class StormSim {
  readonly builder: Builder;
  readonly tornado = new Tornado(tuning);
  readonly debris: Debris;
  readonly damage: Damage;
  readonly guide: Guide;
  run: Run | null = null;
  private place = "";

  constructor(batches: PlainBatches, on: StormEvents = QUIET) {
    this.builder = new Builder(batches);
    this.debris = new Debris(tuning, this.tornado, {
      landed: (p, speed) => {
        if (p.weight > 1.2 && speed > 9) this.damage.impact(p, speed);
        on.landed(p, speed);
      },
      thrown: on.thrown,
    });
    this.damage = new Damage(tuning, this.builder, this.tornado, this.debris, {
      torn: (p) => {
        this.guide.hit(p.s);
        on.torn(p);
      },
      down: (s) => {
        this.run?.onDown(s);
        on.down(s);
      },
      spark: on.spark,
    });
    this.guide = new Guide(this.builder, this.tornado);
    this.guide.wanted = (s) => this.run?.wants(s) === "down";
  }

  /** Builds a place (with this storm's golden ute). False if it already stands. */
  load(place: PlaceId, storm: Storm | null) {
    const key = place + (storm?.route ? storm.i : "");
    if (key === this.place && !storm?.route) return false;
    this.place = key;
    this.builder.clear();
    if (storm?.route) {
      // Spread round the loop, each on the way to its next corner.
      const n = storm.goal.k === "golden" ? storm.goal.n : 1;
      const at = (i: number) => storm.route![i % storm.route!.length];
      for (let i = 0; i < n; i++) {
        const [f, leg] = [((i * storm.route.length) / n) % 1, Math.floor((i * storm.route.length) / n)];
        goldenUte(this.builder, at(leg)[0] + (at(leg + 1)[0] - at(leg)[0]) * f, at(leg)[1] + (at(leg + 1)[1] - at(leg)[1]) * f, 0);
      }
    }
    PLACES[place].build(this.builder);
    this.builder.finish();
    return true;
  }

  /** A fresh storm: season (`storm`), or the Big Storm (null: nobody's lab counts, so it is the same for everybody). */
  begin(place: PlaceId, storm: Storm | null, lab: Levels | null, losses = 0) {
    this.debris.clear();
    this.builder.reset();
    this.damage.reset();
    this.guide.reset();
    const mods = modsOf(lab ?? { reach: 0, speed: 0, start: 0, surge: 0, charge: 0, time: 0 });
    mods.grow = (storm?.grow ?? 1) * Math.pow(0.88, Math.min(6, losses));
    // Every loss also starts the next go bigger, so nobody stays stuck as a thin rope.
    mods.start = Math.max(mods.start, Math.min(6, losses) * 0.07);
    this.tornado.mods = mods;
    this.tornado.sandbox = null;
    this.tornado.silhouette = "auto";
    const start = storm?.start ?? PLACES[place].start;
    this.tornado.reset(start.x, start.z);
    this.run = new Run(storm, mods.time + Math.min(6, losses) * 5, this.builder, this.tornado, this.damage, this.debris);
    return start;
  }

  /** The way to steer: what the player asks for, leaning a little to what can be broken, and harder the longer nothing is. */
  lean(go: { x: number; z: number }) {
    const { target, quiet } = this.guide;
    if (!target || (!go.x && !go.z)) return go;
    const { tornado } = this;
    const lost = Math.max(0, quiet - tuning.number("guide_after", 5) / 2);
    const pull = Math.max(tuning.number("guide_lean", 0.25) * (1 - tornado.growth) * Math.max(0, 1 - target.distance / 90), Math.min(tuning.number("guide_pull", 1.1), lost * (0.28 - 0.16 * tornado.growth))) / Math.max(4, target.distance);
    go.x += (target.x - tornado.shape.x) * pull;
    go.z += (target.z - tornado.shape.z) * pull;
    const l = Math.max(1, Math.hypot(go.x, go.z));
    go.x /= l;
    go.z /= l;
    return go;
  }

  step(dt: number, x: number, z: number) {
    this.tornado.update(dt, x, z);
    this.damage.update(dt);
  }
}
