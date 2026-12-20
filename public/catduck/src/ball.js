// The ball: position, velocity, and the three states it can be in.
//  - plunger: resting in the launch lane, waiting for the player.
//  - play: free on the table under gravity.
//  - ramp: riding a raised ramp track (a fixed Bezier path, no gravity).
//  - lost: drained; the game decides what happens next.

import { BALL_RADIUS } from './table.js';

export function makeBall(plunger) {
  return {
    x: plunger.x,
    y: plunger.restY,
    vx: 0,
    vy: 0,
    r: BALL_RADIUS,
    state: 'plunger',
    ramp: null,
    rampT: 0,
    rampTime: 0,
  };
}

/** Put the ball back on the plunger for the next serve. */
export function serveBall(ball, plunger) {
  ball.x = plunger.x;
  ball.y = plunger.restY;
  ball.vx = 0;
  ball.vy = 0;
  ball.state = 'plunger';
  ball.ramp = null;
  ball.rampT = 0;
  ball.rampTime = 0;
}

/** Launch from the plunger. power is 0..1 from how long Space was held. */
export function launchBall(ball, power) {
  const speed = 1000 + 1000 * power;
  ball.vx = 0;
  ball.vy = -speed;
  ball.state = 'play';
}

/** Send the ball onto a ramp track. */
export function enterRamp(ball, ramp) {
  ball.state = 'ramp';
  ball.ramp = ramp;
  ball.rampT = 0;
  ball.rampTime = 0;
  ball.vx = 0;
  ball.vy = 0;
}
