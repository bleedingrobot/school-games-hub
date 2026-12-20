// Games Hub: online play is taken out (the original's src/net.js and src/net-server.js are not here). The game still
// asks `Net` a few questions; this answers "not online" to all of them and sends nothing anywhere.
var Net = new Proxy({ active: false, role: null }, {
  get: function (target, key) {
    if (key in target) return target[key];
    return function () { return false; };
  },
});

// The original keeps these three pure physics helpers (no network) in net.js; copied here unchanged.
function malletImpulseVelocity(s) {
  const vn = (s.puckVx - s.malletVx) * s.nx + (s.puckVy - s.malletVy) * s.ny;
  if (vn >= 0) return null; // separating: no impulse
  // Speed-dependent restitution: a slow mallet smothers the puck, a driven
  // one bounces it lively.
  const msp = Math.hypot(s.malletVx, s.malletVy);
  const e = 0.35 + (0.92 - 0.35) * Math.min(1, Math.max(0, msp / 1200));
  const mvn = s.malletVx * s.nx + s.malletVy * s.ny; // >0: mallet driving into puck
  let j = -(1 + e) * vn;
  if (mvn > 0) j += mvn * SMACK_BONUS;
  return { vx: s.puckVx + s.nx * j, vy: s.puckVy + s.ny * j, vn, mvn, msp, e, j };
}

/* A genuinely driven hit never dies; nothing exceeds the pro-smash speed cap. */
function limitMalletRebound(vx, vy, nx, ny, malletSpeed) {
  if (Math.hypot(vx, vy) < 250 && malletSpeed > 800) { vx = nx * 250; vy = ny * 250; }
  const top = Math.hypot(vx, vy);
  if (top > PUCK_MAX) { vx *= PUCK_MAX / top; vy *= PUCK_MAX / top; }
  return { vx, vy };
}

/* English: tangential mallet velocity at contact becomes puck spin. */
function malletSpinDelta(malletVx, malletVy, puckVx, puckVy, nx, ny) {
  return ((malletVx - puckVx) * -ny + (malletVy - puckVy) * nx) / 260;
}

const NET_LAG_GHOST_S = 0.04; // only used by online play, kept so game.js reads it
