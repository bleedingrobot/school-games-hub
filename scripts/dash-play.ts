/**
 * Pretend pupils race every rival on Bay Road, with the real car, the real drawing loop's `drive` and the real match rules:
 *   npx tsx scripts/dash-play.ts [little|steady|keen] [goes] [first] [last]
 * little: keys held down, slow to react, clips corners, no turbo; half of the maths right. steady: brakes for corners, some turbo and
 * flips. keen: turbo and drifts whenever it can. A rival that takes a `little` more than about 5 goes, or that nobody loses to, needs
 * a new skill in shared/dash/config.ts.
 */
import dash, { type DashState, type DashView } from '../shared/dash/duo';
import { MAX_EASE, RIVALS } from '../shared/dash/config';
import { theCity } from '../shared/dash/course';
import { clearLive, drive, feed, live, wayYaw } from '../src/games/dash/city3d/live';
import { drivingTelemetry, ownPose } from '../src/games/dash/city3d/driving-state';
import { createOwnCar } from '../src/games/dash/city3d/own-car';
import { race } from '../src/games/dash/city3d/race-state';
import { updateTraffic } from '../src/games/dash/city3d/traffic';

type Pupil = 'little' | 'steady' | 'keen';
const PUPILS: Record<Pupil, { react: number; dead: number; slow: number; turbo: number; flip: number; right: number; drift: boolean }> = {
  little: { react: 0.34, dead: 0.3, slow: 0, turbo: 0, flip: 0.25, right: 0.5, drift: false },
  steady: { react: 0.2, dead: 0.16, slow: 24, turbo: 0.5, flip: 0.7, right: 0.75, drift: false },
  keen: { react: 0.12, dead: 0.09, slow: 26, turbo: 0.95, flip: 0.95, right: 0.9, drift: true },
};

let clock = 0;
performance.now = () => clock;
const car = createOwnCar({ city: theCity(), spawn: { x: 0, z: 0, yaw: 0 } });
const STEP = 1 / 30;
const spread = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));

interface Outcome { won: boolean; legs: string; secs: number; stuck: number }
export function play(who: Pupil, rival: number, ease: number, seed: number): Outcome {
  const p = PUPILS[who];
  const setup = { rival, ease };
  let s: DashState = dash.start({ seed, setup, bots: [false, true], picks: [dash.readPick(null, 0, setup), dash.readPick(null, 1, setup)] });
  let random = seed;
  const roll = () => (random = (random * 16807) % 2147483647) / 2147483647;
  clearLive();
  car.drop();
  race.auto = false;
  live.send = (m) => dash.input(s, 0, m);
  let turn = 0;
  let sees = 0;
  let next = 0;
  let until = 0;
  let turbo = false;
  let flown = false;
  let recovered = drivingTelemetry.recoverySequence;
  let stuck = 0;
  const legs: string[] = [];
  let shown = -1;
  const from = clock;
  const hold = (key: string, on: boolean) => car.press(key, on);
  while (!dash.over(s)) {
    if (s.pause && s.pause.answered[0] < 2) dash.boost(s, 0, { id: `${s.leg}:${s.pause.answered[0]}`, right: roll() < p.right, quick: false });
    dash.input(s, 0, 'set');
    for (let i = 0; i < 3; i++) {
      clock += STEP * 1000;
      updateTraffic(theCity(), clock / 1000);
      drive(car, STEP, clock / 1000);
      if (!race.driving) continue;
      if (drivingTelemetry.recoverySequence !== recovered) {
        recovered = drivingTelemetry.recoverySequence;
        stuck++;
      }
      // What the pupil saw a moment ago.
      if (clock >= next) {
        next = clock + p.react * 1000;
        sees = spread((wayYaw() ?? ownPose.yaw) - ownPose.yaw);
        turn = Math.abs(sees) < p.dead ? 0 : Math.sign(sees);
        until = clock + Math.max(60, (Math.abs(sees) / 2) * 1000 * (0.75 + roll() * 0.5));
        turbo = Math.abs(sees) < 0.3 && roll() < p.turbo;
      }
      if (clock > until) turn = 0;
      hold('a', turn > 0);
      hold('d', turn < 0);
      const braking = p.slow > 0 && Math.abs(sees) > 0.6 && ownPose.speed > p.slow;
      hold('w', !braking);
      hold('s', braking);
      hold(' ', p.drift && Math.abs(sees) > 0.9 && ownPose.speed > 16);
      if (process.env.TRACE && Math.round(clock / 33.333) % 8 === 0) console.log(s.kind, Math.round(s.ms / 100) / 10, ownPose.x.toFixed(0), ownPose.z.toFixed(0), 'v', ownPose.speed.toFixed(0), 'yaw', ownPose.yaw.toFixed(2), 'way', spread((wayYaw() ?? 0) - ownPose.yaw).toFixed(2), 'sees', sees.toFixed(2), 'turn', turn, 'rec', drivingTelemetry.recoverySequence, 'air', drivingTelemetry.airTime.toFixed(2), drivingTelemetry.callout, live.ramp && [live.ramp.x, live.ramp.z, live.ramp.yaw.toFixed(1), live.ramp.length], s.cars[0].points, JSON.stringify(live.path.map((q) => q.map(Math.round))));
      if (!drivingTelemetry.airborne) flown = false;
      else if (!flown && drivingTelemetry.airTime > 0.12) {
        flown = true;
        if (roll() < p.flip) {
          hold('e', true);
          hold('e', false);
        }
      }
      if (!drivingTelemetry.airborne) hold('shift', turbo);
    }
    dash.tick(s, 100);
    if (clock - from > 900_000) throw new Error('never ended');
    const v = JSON.parse(JSON.stringify(dash.view(s, 0))) as DashView;
    feed(v, 0);
    if (v.r && v.l !== shown) {
      shown = v.l;
      legs.push(`${v.k[0]}${v.r.w === 0 ? '✓' : v.r.w === 1 ? '✗' : '='}${v.k === 'stunts' ? `${v.s[0]}/${v.s[1]}` : `${v.g[0]}/${v.g[1]}`}`);
    }
    if (clock % 5000 < 100) s = JSON.parse(JSON.stringify(s)) as DashState;
  }
  return { won: dash.over(s)?.winner === 0, legs: legs.join(' '), secs: Math.round((clock - from) / 1000), stuck };
}

const [who = 'little', goes = '6', first = '1', last = String(RIVALS.length)] = process.argv.slice(2);
for (let rival = Number(first) - 1; rival < Number(last); rival++) {
  const took: string[] = [];
  let firstGo = 0;
  let line = '';
  // `goes` pupils, each trying until they win.
  for (let pupil = 0; pupil < Number(goes); pupil++) {
    for (let lost = 0; ; lost++) {
      const r = play(who as Pupil, rival, Math.min(MAX_EASE, lost), 1 + pupil * 977 + lost * 131 + rival * 7);
      if (!lost && r.won) firstGo++;
      line = `${r.legs} ${r.secs}s stuck ${r.stuck}`;
      if (r.won || lost >= 9) {
        took.push(r.won ? String(lost + 1) : 'NEVER');
        break;
      }
    }
  }
  console.log(`${String(rival + 1).padStart(2)} ${RIVALS[rival].name.padEnd(12)} ${who} goes to win: ${took.join(' ')} (won first go ${firstGo} of ${goes}) | last: ${line}`);
}
