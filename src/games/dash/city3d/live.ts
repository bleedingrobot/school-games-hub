/**
 * What the match says now, for the drawing loop: kept here rather than in React, because it changes ten times a second and the
 * page draws sixty. `feed` takes each new picture from the match; `drive` runs this device's own car and tells the match.
 */
import type { DashMove, DashView, PackedPose } from "../../../../shared/dash/duo";
import { LEG } from "../../../../shared/dash/config";
import { courseFor, theCity, type Course } from "../../../../shared/dash/course";
import { lengthOf, route } from "../../../../shared/dash/route";
import type { Pos2, Ramp } from "../../../../shared/dash/city/city";
import { CAR_ORIGIN_HEIGHT } from "../../../../shared/dash/city/vehicle";
import { cameraPose, drivingRequests, drivingTelemetry, ownPose } from "./driving-state";
import type { OwnCarHandle } from "./own-car";
import { race, remotePositions } from "./race-state";

export type LiveSound = "gate" | "pickup" | "dropoff" | "count" | "go" | "cell";

export const live = {
  view: null as DashView | null,
  me: 0 as 0 | 1,
  /** When the newest picture came. */
  at: 0,
  course: null as Course | null,
  /** Gates or stops done: this device counts its own at once, and the match agrees a moment later. */
  goal: 0,
  goalAt: 0,
  /** Stunt points won but not yet in the match's own count. */
  points: 0,
  /** Streets to the next goal (or ramp), and where that is. */
  path: [] as Pos2[],
  target: null as { x: number; z: number } | null,
  ramp: null as Ramp | null,
  send: (_move: DashMove) => {},
  sound: (_name: LiveSound) => {},
};

/** Ms since the start of the race, running on between pictures. Below 0 in the countdown. */
export const raceMs = (now = performance.now()) =>
  live.view?.p === "go" ? live.view.t + Math.min(400, now - live.at) : 0;

// ---- the other car: a short film of where it was, played a moment late so it never jumps

interface Frame { at: number; pose: PackedPose }
let film: Frame[] = [];
let offset = 0;
/** How far behind the other car is drawn: enough for a slow school wifi's gaps. */
const BEHIND = 170;

function record(pose: PackedPose, now: number) {
  const at = pose[0];
  const last = film[film.length - 1];

  if (last && at === last.at) {
    last.pose = pose;
    return;
  }

  const gap = now - at;

  // A new driver (the computer took over, or gave the car back) has a clock of its own.
  if (!last || at < last.at || Math.abs(gap - offset) > 1500) {
    film = [{ at, pose }];
    offset = gap;
    return;
  }

  offset += (gap - offset) * (gap < offset ? 0.25 : 0.04);
  film.push({ at, pose });

  if (film.length > 20) {
    film.shift();
  }
}

export interface RivalNow { x: number; y: number; z: number; yaw: number; v: number; flip: number; roll: number; f: number }
export const rivalNow: RivalNow = { x: 0, y: 0, z: 0, yaw: 0, v: 0, flip: 0, roll: 0, f: 0 };
const turn = (a: number, b: number, u: number, whole: number) => {
  const by = ((((b - a) % whole) + whole * 1.5) % whole) - whole / 2;

  return a + by * u;
};

/** Where to draw the other car now. */
export function playRival(now: number) {
  const { length } = film;

  if (!length) {
    return rivalNow;
  }

  const at = now - offset - BEHIND;
  let i = length - 1;

  while (i > 0 && film[i].at > at) {
    i--;
  }

  const a = film[i].pose;
  const b = film[Math.min(length - 1, i + 1)].pose;
  const between = b[0] - a[0];
  const u = between > 0 ? Math.max(0, Math.min(1, (at - a[0]) / between)) : 0;
  rivalNow.x = (a[1] + (b[1] - a[1]) * u) / 10;
  rivalNow.y = (a[2] + (b[2] - a[2]) * u) / 10;
  rivalNow.z = (a[3] + (b[3] - a[3]) * u) / 10;
  rivalNow.yaw = turn(a[4], b[4], u, 628.3185) / 100;
  rivalNow.v = b[5];
  rivalNow.f = b[6];
  rivalNow.flip = turn(a[7], b[7], u, 360);
  rivalNow.roll = turn(a[8], b[8], u, 360);

  // Out of film: carry on the same way for a moment.
  if (at > b[0] && live.view?.p === "go") {
    const on = Math.min(0.3, (at - b[0]) / 1000) * b[5];
    rivalNow.x += Math.sin(rivalNow.yaw) * on;
    rivalNow.z += Math.cos(rivalNow.yaw) * on;
  }

  const seen = remotePositions.get("rival") ?? { x: 0, y: 0, z: 0, yaw: 0, speed: 0 };
  seen.x = rivalNow.x;
  seen.y = rivalNow.y + CAR_ORIGIN_HEIGHT;
  seen.z = rivalNow.z;
  seen.yaw = rivalNow.yaw;
  seen.speed = rivalNow.v;
  remotePositions.set("rival", seen);

  return rivalNow;
}

// ---- each new picture

let legKey = "";
let tp = -1;
let counted = 0;

export function feed(view: DashView, me: 0 | 1) {
  const now = performance.now();
  live.view = view;
  live.me = me;
  live.at = now;
  const key = `${view.k}:${view.i}:${view.cs}:${view.p === "snack"}`;

  if (key !== legKey) {
    legKey = key;
    live.course = courseFor(view.k, view.i, view.cs);
    live.goal = 0;
    live.points = 0;
    live.path = [];
    live.target = null;
    live.ramp = null;
    counted = 0;
    film = [];
  }

  // The match has the last word, once it has had time to hear about a gate.
  if (view.g[me] >= live.goal || now - live.goalAt > 2500) {
    live.goal = view.g[me];
  }

  if (view.s[me] !== counted) {
    live.points = Math.max(0, live.points - (view.s[me] - counted));
    counted = view.s[me];
  }

  record(view.a[me ? 0 : 1], now);
}

/** A new match: nothing kept from the last. */
export function clearLive() {
  legKey = "";
  tp = -1;
  film = [];
  live.view = null;
  live.course = null;
  race.driving = false;
  race.cells = 0;
  remotePositions.clear();
}

// ---- this device's car

let sentAt = 0;
let claimAt = 0;
let routeAt = 0;
let waiting = { points: 0, tricks: 0 };
let used: Ramp | null = null;
let usedAt = 0;
let beat = 99;

race.stunt = (points, tricks) => {
  if (live.view?.k !== "stunts" || live.view.p !== "go") {
    return;
  }

  waiting.points += Math.round(points / 10) * 10;
  waiting.tricks += tricks;
};

/** The ramp worth driving at now: near, roughly ahead, and not the one just jumped. */
function pickRamp(now: number): Ramp | null {
  if (drivingTelemetry.airborne && live.ramp && Math.hypot(ownPose.x - live.ramp.x, ownPose.z - live.ramp.z) < 30) {
    used = live.ramp;
    usedAt = now;
  }

  const lined = (ramp: Ramp) =>
    Math.cos(ownPose.yaw - ramp.yaw) > 0.8 &&
    Math.sin(ramp.yaw) * (ramp.x - ownPose.x) + Math.cos(ramp.yaw) * (ramp.z - ownPose.z) > ramp.length / 2 &&
    Math.abs((ownPose.x - ramp.x) * Math.cos(ramp.yaw) - (ownPose.z - ramp.z) * Math.sin(ramp.yaw)) < 8;
  const near = theCity()
    .ramps.filter((ramp) => ramp.kind === "kicker" && !(ramp === used && now - usedAt < 7000))
    .map((ramp) => ({ ramp, far: Math.hypot(ramp.x - ownPose.x, ramp.z - ownPose.z) }))
    .sort((a, b) => a.far - b.far)
    .slice(0, 5);
  let best: Ramp | null = null;
  let least = Infinity;

  // The quickest to drive to, by the streets.
  for (const { ramp, far } of near) {
    const cost = lined(ramp) ? far * 0.6 : lengthOf(route(theCity(), ahead(), runUp(ramp))) + 30 - (ramp === live.ramp ? 40 : 0);

    if (cost < least) {
      least = cost;
      best = ramp;
    }
  }

  return best;
}

/** Where to line up for a ramp. */
const runUp = ({ x, z, yaw, length }: Ramp): Pos2 => [x - Math.sin(yaw) * (length / 2 + 22), z - Math.cos(yaw) * (length / 2 + 22)];

/** Where the car will be in a moment: ways start there, so they seldom ask for a turn right round. */
function ahead(): Pos2 {
  const on = Math.min(16, Math.max(0, ownPose.speed - 6) * 0.6);

  return [ownPose.x + Math.sin(ownPose.yaw) * on, ownPose.z + Math.cos(ownPose.yaw) * on];
}

function findWay(now: number) {
  if (now - routeAt < 450) {
    return;
  }

  routeAt = now;
  const { course, view } = live;

  if (!course || !view) {
    return;
  }

  let to: { x: number; z: number } | null = course.goals[live.goal] ?? null;

  if (view.k === "stunts") {
    live.ramp = pickRamp(now);
    to = null;

    if (live.ramp) {
      const { x, z, yaw } = live.ramp;
      const lined =
        Math.cos(ownPose.yaw - yaw) > 0.75 &&
        Math.abs((ownPose.x - x) * Math.cos(yaw) - (ownPose.z - z) * Math.sin(yaw)) < 8;
      const [rx, rz] = runUp(live.ramp);
      to = lined ? { x, z } : { x: rx, z: rz };

      if (lined) {
        live.target = to;
        live.path = [[ownPose.x, ownPose.z], [to.x, to.z]];

        return;
      }
    }
  }

  live.target = to;
  live.path = to ? [[ownPose.x, ownPose.z], ...route(theCity(), ahead(), [to.x, to.z]), [to.x, to.z]] : [];
}

/** Which way to point the arrows: along the streets, a little ahead of the car. */
export function wayYaw(): number | null {
  // The first point is where the car was when the way was worked out.
  const path = live.path.length > 2 ? live.path.slice(1) : live.path;

  if (path.length < 2) {
    return null;
  }

  // Where along the way the car is now: a corner it has passed doesn't count.
  let at = 1;
  let [x, z] = path[0];
  let least = Infinity;

  for (let i = 1; i < path.length; i++) {
    const [ax, az] = path[i - 1];
    const dx = path[i][0] - ax;
    const dz = path[i][1] - az;
    const long = dx * dx + dz * dz;
    const u = long ? Math.max(0, Math.min(1, ((ownPose.x - ax) * dx + (ownPose.z - az) * dz) / long)) : 0;
    const off = Math.hypot(ax + dx * u - ownPose.x, az + dz * u - ownPose.z);

    if (off < least) {
      least = off;
      at = i;
      x = ax + dx * u;
      z = az + dz * u;
    }
  }

  // Look further ahead the faster it goes, but wait for a corner until it is time to turn, so the arrows never point at a building.
  const turnIn = 9 + ownPose.speed * 0.4;
  let left = turnIn + 6;

  for (let i = at; i < path.length; i++) {
    const dx = path[i][0] - x;
    const dz = path[i][1] - z;
    const far = Math.hypot(dx, dz);

    if (far >= left) {
      x += (dx / far) * left;
      z += (dz / far) * left;
      break;
    }

    [x, z] = path[i];

    if (turnIn + 6 - left + far > turnIn) {
      break;
    }

    left -= far;
  }

  return Math.hypot(x - ownPose.x, z - ownPose.z) < 1 ? ownPose.yaw : Math.atan2(x - ownPose.x, z - ownPose.z);
}

race.way = wayYaw;

/** One step of the race for this device's car: called before anything is drawn. */
export function drive(car: OwnCarHandle, dt: number, elapsed: number) {
  const { view, me } = live;

  if (!view) {
    return;
  }

  const now = performance.now();
  const ms = raceMs(now);

  if (view.n !== tp) {
    const fresh = view.p === "load" || (view.p === "go" && view.t <= 0) || tp === -1;
    tp = view.n;
    const [, x, , z, yaw] = view.a[me];
    car.reset({ x: x / 10, z: z / 10, yaw: yaw / 100 }, fresh);
    waiting = { points: 0, tricks: 0 };

    if (fresh) {
      drivingTelemetry.boost = 50;
      race.cells = view.c[me];
      beat = 99;
      used = null;
      cameraPose.yaw = yaw / 100;
    }
  }

  const going = view.p === "go" && ms >= 0;

  if (view.p === "go") {
    const next = Math.ceil(-ms / 1000);

    if (next !== beat && next >= 0 && next <= 3) {
      beat = next;
      live.sound(next ? "count" : "go");
    }
  }

  race.driving = (going || view.p === "rest") && !view.b[me];
  const cells = race.cells;
  drivingRequests.propDrag = 0;
  car.step(dt, elapsed);

  if (race.cells < cells) {
    live.sound("cell");
  }

  if (!race.driving) {
    return;
  }

  findWay(now);

  if (going) {
    const goal = live.course?.goals[live.goal];
    const radius = view.k === "gates" ? LEG.gateRadius : LEG.stopRadius;

    if (goal && ownPose.y < 9 && Math.hypot(ownPose.x - goal.x, ownPose.z - goal.z) < radius - 0.7) {
      live.sound(view.k === "gates" ? "gate" : live.goal % 2 ? "dropoff" : "pickup");
      live.goal++;
      live.goalAt = now;
      routeAt = 0;
      sentAt = 0;
    }
  }

  if (now - sentAt >= 95) {
    sentAt = now;
    const { flip, roll } = car.tricks.current;
    const degrees = (angle: number) => Math.round((angle * 180) / Math.PI) % 360;
    live.send([
      tp, Math.round(now), Math.round(ownPose.x * 10), Math.round((ownPose.y - CAR_ORIGIN_HEIGHT) * 10), Math.round(ownPose.z * 10),
      Math.round(Math.atan2(Math.sin(ownPose.yaw), Math.cos(ownPose.yaw)) * 100), Math.round(ownPose.speed),
      (drivingTelemetry.boosting || drivingTelemetry.rushTier ? 1 : 0) | (drivingTelemetry.drifting ? 2 : 0) | (drivingTelemetry.airborne ? 4 : 0),
      degrees(flip.angle), degrees(roll.angle),
    ]);
  }

  if (going && waiting.points && now - claimAt > 250) {
    claimAt = now;
    live.points += waiting.points;
    live.send(["s", tp, waiting.points, waiting.tricks]);
    waiting = { points: 0, tricks: 0 };
  }
}

