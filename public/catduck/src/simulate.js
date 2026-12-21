// The game itself: state, the fixed-step simulation, and the rules.
// main.js only owns the canvas, the loop and the input wiring; everything
// that decides how the game plays lives here, so the screenshot scenes
// (shots.js) can run the exact same game forward without a browser loop.

import { buildTable, TABLE_HEIGHT, GRAVITY, MAX_SPEED } from './table.js';
import { collideCircleSegment, collideCircleCircle, collideCircleFlipper, bezierPoint, bezierTangent } from './physics.js';
import { makeFlipper, updateFlipper } from './flippers.js';
import { makeBall, serveBall, launchBall, enterRamp } from './ball.js';
import { makeScore, addScore, pushMessage, lightRollover, lightTarget, rampDone, tickScore } from './scoring.js';
import { playSound } from './audio.js';

// Games Hub: 240 steps a second (the original had 120), so a ball at full speed can't jump through a wall and be trapped.
export const STEP = 1 / 240;
const STUCK_SECONDS = 4; // a ball that stays within STUCK_SPACE this long is trapped: it is served again, free
const AIM_SECONDS = 12; // longer by the flippers, where a pupil may hold the ball on a raised flipper to aim
const STUCK_SPACE = 25;
const RAMP_RIDE_SECONDS = 0.9;
const CHARGE_SECONDS = 1.2;
const LAUNCH_MIN_SPEED = 300;

export function createGame(tableId) {
  const table = buildTable(tableId);
  const game = {
    table,
    ball: makeBall(table.plunger),
    leftFlipper: makeFlipper(table.flippers.left),
    rightFlipper: makeFlipper(table.flippers.right),
    score: makeScore(table.layout),
    screen: 'title', // title | playing | gameover | rescue | cleared | endless (Games Hub: a level cleared, an endless save asked)
    // Games Hub: which table, and how this game is played: 'level' (reach `target` to clear `level`), 'endless' (every lost
    // ball asks a maths question to keep going) or 'free' (practice: nothing to clear).
    tableId: tableId || 'pond',
    mode: 'free',
    level: 0,
    target: 0,
    saves: 0,
    time: 0,
    charge: 0,
    charging: false,
    prevSpace: false,
    respawnTimer: 0,
    still: { x: 0, y: 0, time: 0 },
    input: { left: false, right: false, space: false },
    frozen: false,
    // Games Hub: the best score comes from the pupil's save (main.js); a rescue ball can be offered once a game.
    best: 0,
    launches: 0,
    skin: 'silver',
    rescueOffer: false,
    rescued: false,
    hooks: { onRescue() {}, onOver() {}, onCleared() {}, onEndless() {} },
  };
  return game;
}

/** A new game. lucky: the "Lucky start" maths moment was won, so the score is doubled for the first LUCKY seconds. */
export function startGame(game, opts = {}) {
  if (opts.table) game.tableId = opts.table;
  game.mode = opts.mode || 'free';
  game.level = opts.level || 0;
  game.target = game.mode === 'level' ? opts.target || 0 : 0;
  game.saves = 0;
  game.table = buildTable(game.tableId);
  game.score = makeScore(game.table.layout);
  if (game.mode === 'endless') game.score.ballsLeft = 1;
  game.score.best = game.best;
  if (opts.lucky) {
    game.score.multiplier = 2;
    game.score.multTimer = opts.luckySeconds || 30;
    pushMessage(game.score, 'LUCKY START! SCORE x2', 2.5, 0);
  }
  serveBall(game.ball, game.table.plunger);
  game.leftFlipper = makeFlipper(game.table.flippers.left);
  game.rightFlipper = makeFlipper(game.table.flippers.right);
  game.screen = 'playing';
  game.time = 0;
  game.charge = 0;
  game.charging = false;
  game.respawnTimer = 0;
  game.rescued = false;
}

/** The game is over: the best score is kept and the menu is told. */
export function endGame(game) {
  if (game.score.score > game.best) game.best = game.score.score;
  game.score.best = game.best;
  game.screen = 'gameover';
  game.hooks.onOver(game);
}

/** Games Hub: the level's target was reached: the game stops there, cleared. */
function clearLevel(game) {
  if (game.score.score > game.best) game.best = game.score.score;
  game.score.best = game.best;
  game.ball.state = 'lost';
  game.screen = 'cleared';
  playSound('fanfare');
  game.hooks.onCleared(game);
}

/** Games Hub: endless mode's maths check was answered right: the ball comes back and play goes on. */
export function endlessSave(game) {
  game.saves += 1;
  game.score.ballsLeft = 1;
  game.screen = 'playing';
  game.respawnTimer = 0.6;
  pushMessage(game.score, 'KEEP GOING!', 1.6, game.time);
}

/** The rescue ball was won: one more ball, served after a short pause. */
export function rescueBall(game) {
  game.rescued = true;
  game.score.ballsLeft = 1;
  game.screen = 'playing';
  game.respawnTimer = 0.6;
  pushMessage(game.score, 'RESCUE BALL!', 1.6, game.time);
}

function loseBall(game) {
  if (game.ball.state === 'lost') return;
  game.score.ballsLeft -= 1;
  game.ball.state = 'lost';
  playSound('drain');
  if (game.mode === 'endless') {
    // Games Hub: in endless mode every lost ball asks a maths question; a right answer keeps the game going.
    game.score.ballsLeft = 0;
    game.screen = 'endless';
    game.hooks.onEndless(game);
  } else if (game.score.ballsLeft > 0) {
    pushMessage(game.score, 'BALL LOST', 1.4, game.time);
    game.respawnTimer = 1.0;
  } else if (game.rescueOffer && !game.rescued) {
    // Games Hub: the last ball drained; the menu offers a rescue ball for a right answer (the table waits).
    game.screen = 'rescue';
    game.hooks.onRescue(game);
  } else {
    endGame(game);
  }
}

/** One fixed step of the game. input is {left, right, space} held states. */
export function stepGame(game, dt) {
  game.time += dt;
  const input = game.input;
  const { table, ball, score } = game;

  // Space edge: start charging on press, launch on release.
  if (input.space && !game.prevSpace && ball.state === 'plunger' && game.screen === 'playing') {
    game.charging = true;
  }
  if (!input.space && game.prevSpace && game.charging) {
    game.charging = false;
    launchBall(ball, game.charge);
    game.launches += 1;
    game.charge = 0;
    playSound('launch');
  }
  game.prevSpace = input.space;
  if (game.charging) {
    game.charge = Math.min(1, game.charge + dt / CHARGE_SECONDS);
  }

  // Flippers follow the held keys.
  game.leftFlipper.pressed = input.left;
  game.rightFlipper.pressed = input.right;
  updateFlipper(game.leftFlipper, dt);
  updateFlipper(game.rightFlipper, dt);

  // Bumper flash decay.
  for (const b of table.bumpers) {
    if (b.flash > 0) b.flash = Math.max(0, b.flash - dt * 2.5);
  }
  tickScore(score, dt, game.time);

  if (game.screen !== 'playing') return;
  if (game.mode === 'level' && game.target > 0 && score.score >= game.target) {
    clearLevel(game);
    return;
  }

  // Respawn pause after a lost ball.
  if (ball.state === 'lost') {
    game.respawnTimer -= dt;
    if (game.respawnTimer <= 0 && score.ballsLeft > 0) {
      serveBall(ball, table.plunger);
    }
    return;
  }

  if (ball.state === 'ramp') {
    ball.rampTime += dt;
    ball.rampT = Math.min(1, ball.rampTime / RAMP_RIDE_SECONDS);
    const [p0, p1, p2, p3] = ball.ramp.path;
    const p = bezierPoint(p0, p1, p2, p3, ball.rampT);
    ball.x = p.x;
    ball.y = p.y;
    if (ball.rampT >= 1) {
      const tan = bezierTangent(p0, p1, p2, p3, 1);
      ball.vx = tan.x * ball.ramp.exitSpeed;
      ball.vy = tan.y * ball.ramp.exitSpeed + 120;
      ball.state = 'play';
      ball.ramp = null;
      rampDone(score, game.time);
      playSound('ramp-done');
    }
    return;
  }

  if (ball.state !== 'play') return;

  // Gravity and motion, with a speed cap.
  ball.vy += GRAVITY * dt;
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed > MAX_SPEED) {
    ball.vx = (ball.vx / speed) * MAX_SPEED;
    ball.vy = (ball.vy / speed) * MAX_SPEED;
  }
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;

  // Walls, slingshots and targets.
  for (const w of table.walls) {
    const hit = collideCircleSegment(ball, w.ax, w.ay, w.bx, w.by, w.rest);
    if (!hit) continue;
    if (w.tag === 'slingshot') {
      ball.vx += hit.nx * 190;
      ball.vy += hit.ny * 190;
      addScore(score, 50, 'slingshot');
      playSound('sling');
    } else if (w.tag === 'target') {
      const target = table.targets.find((t) => t.id === w.id);
      if (target && lightTarget(score, target, game.time)) {
        playSound('target');
        if (score.fishLit >= 5) {
          for (const t of table.targets) t.lit = false;
          score.fishLit = 0;
        }
      }
    }
  }

  // The launch lane's gate shuts behind the ball.
  if (ball.x < table.gate.ax - ball.r) ball.out = true;
  if (ball.out) collideCircleSegment(ball, table.gate.ax, table.gate.ay, table.gate.bx, table.gate.by, table.gate.rest);

  // Pop bumpers.
  for (const b of table.bumpers) {
    const hit = collideCircleCircle(ball, b.x, b.y, b.r, 0.4, 520);
    if (hit) {
      b.flash = 1;
      addScore(score, 100, 'bumper');
      playSound('bumper');
    }
  }

  // Flippers.
  for (const f of [game.leftFlipper, game.rightFlipper]) {
    const hit = collideCircleFlipper(ball, f.px, f.py, f.angle, f.len, 7, f.angVel, 0.25);
    if (hit && Math.abs(f.angVel) > 5) playSound('flip');
  }

  // Rollover sensors.
  for (const r of table.rollovers) {
    const dx = ball.x - r.x;
    const dy = ball.y - r.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d < r.r + ball.r && r.armed) {
      r.armed = false;
      if (lightRollover(score, table.rollovers.indexOf(r), game.time)) playSound('rollover');
    } else if (d > r.r + ball.r + 12) {
      r.armed = true;
    }
  }

  // Ramp mouths: a fast ball passing through rides the track.
  for (const ramp of table.ramps) {
    const dx = ball.x - ramp.mouth.x;
    const dy = ball.y - ramp.mouth.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    const ballSpeed = Math.hypot(ball.vx, ball.vy);
    if (d < ramp.mouth.r && ballSpeed > LAUNCH_MIN_SPEED) {
      enterRamp(ball, ramp);
      addScore(score, 500, 'ramp-enter');
      pushMessage(score, 'RAMP!', 1.2, game.time);
      playSound('ramp');
      break;
    }
  }

  // Games Hub: a trapped ball is served again, never stuck.
  const aiming = ball.y > 670 && ball.x > 130 && ball.x < 350;
  if (Math.hypot(ball.x - game.still.x, ball.y - game.still.y) > STUCK_SPACE) {
    game.still = { x: ball.x, y: ball.y, time: 0 };
  } else {
    game.still.time += dt;
    if (game.still.time > (aiming ? AIM_SECONDS : STUCK_SECONDS)) {
      serveBall(ball, table.plunger);
      pushMessage(score, 'SAVED!', 1.4, game.time);
      return;
    }
  }

  // A weak launch that falls back down the lane is always served again.
  if (!ball.out && ball.vy > 0 && ball.y > 670) {
    serveBall(ball, table.plunger);
    pushMessage(score, 'SAVED!', 1.4, game.time);
    return;
  }

  // Drain or save.
  if (ball.y > table.drainY) {
    if (ball.x > table.saveLaneX) {
      // Right lane: the ball is saved to the plunger, not lost.
      serveBall(ball, table.plunger);
      pushMessage(score, 'SAVED!', 1.4, game.time);
    } else {
      loseBall(game);
    }
  }
  if (ball.y > TABLE_HEIGHT + 40) loseBall(game);
  // A ball that came to rest on the plunger floor (a weak launch, or one
  // that fell back down the right lane) is served again, never stuck.
  if (
    ball.state === 'play' &&
    ball.x > table.saveLaneX &&
    ball.y > 690 &&
    Math.hypot(ball.vx, ball.vy) < 80
  ) {
    serveBall(ball, table.plunger);
    pushMessage(score, 'SAVED!', 1.4, game.time);
  }
}
