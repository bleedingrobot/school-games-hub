#!/usr/bin/env node
/**
 * Plays every Snowball Siege battle with three pretend pupils (a learner, a regular and a star) and prints how often each
 * wins and reaches the bonus goal. They only do what a child can: move, aim, pack and let go. Run it after changing
 * battles.js, rules.js or brains.js in src/games/siege/fort/js/:
 *
 *   node scripts/siege-play.mjs [goes] [from] [to]
 *
 * It fails if a battle is out of a learner's reach even after a few tries (each miss makes a battle a little easier).
 */
const { BATTLES, BLIZZARD, startBattle } = await import('../src/games/siege/fort/js/battles.js');
const { DT, RING, R } = await import('../src/games/siege/fort/js/rules.js');

/** `off`: how far the aim is out (radians); `slow`: seconds lost between throws; `see`: how often a dodge is made; `lag`: seconds between decisions. */
export const PUPILS = {
  learner: { off: 0.17, slow: 1.1, see: 0.1, lag: 0.7 },
  regular: { off: 0.09, slow: 0.55, see: 0.4, lag: 0.4 },
  star: { off: 0.035, slow: 0.15, see: 0.85, lag: 0.2 },
};
const rnd = (a, b) => a + Math.random() * (b - a), apart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/** What a pretend pupil does this moment. */
export function play(run, me, mind) {
  const p = run.me, { kind } = run.job, input = { mx: 0, my: 0, pack: false, aim: null };
  mind.wait = (mind.wait ?? 0.8) - DT;
  mind.think = (mind.think ?? 0) - DT;
  const home = kind === 'boss' || kind === 'wave' || kind === 'targets';
  if (mind.think <= 0) {
    mind.think = me.lag * rnd(0.8, 1.3);
    mind.go = null;
    const ring = run.balls.find((b) => b.mark && apart(b.mark, p) < b.mark.r + R + 6);
    if (ring && Math.random() < me.see) mind.go = { x: p.x + (p.x - ring.mark.x || rnd(-1, 1)) * 60, y: p.y + (p.y - ring.mark.y) * 8 };
    else if (run.boss?.ring && apart(run.boss.ring, p) < 110 && Math.random() < me.see * 2) mind.go = { x: p.x + (p.x >= run.boss.ring.x ? 200 : -200), y: p.y + 60 };
    else if (kind === 'fish') mind.go = [...run.fish].sort((a, b) => apart(a, p) - apart(b, p))[Math.random() < me.off * 2 ? 1 : 0];
    else if (kind === 'hill') mind.go = apart(p, RING) > RING.r * 0.55 ? RING : null;
    else {
      const treat = run.powers.find((u) => apart(u, p) < 170), sore = run.standing(p).find((w) => w.hp < w.max * 0.45);
      const near = run.snowmen.some((s) => apart(s, p) < 200);
      if (treat && Math.random() < 0.5) mind.go = treat;
      else if (sore && !near && Math.random() < (home ? me.see : 0.15)) mind.go = { x: sore.x + sore.w / 2, y: sore.y + sore.h / 2 };
      else if (home) mind.go = Math.random() < 0.3 ? { x: p.spawn[0] + rnd(-60, 60), y: p.spawn[1] + rnd(-20, 20) } : null;
      else { const at = run.aimFor(p); mind.go = at && at.dist > 300 ? { x: p.x + Math.cos(at.angle) * 100, y: p.y + Math.sin(at.angle) * 100 } : Math.random() < 0.4 ? { x: p.x + rnd(-80, 80), y: p.y + rnd(-80, 80) } : null; }
    }
  }
  if (mind.go && apart(mind.go, p) > 10) { const d = apart(mind.go, p); input.mx = (mind.go.x - p.x) / d; input.my = (mind.go.y - p.y) / d; }
  if (mind.wait > 0) return input;
  if (!mind.shot) {
    const at = run.aimFor(p);
    if (!at || at.dist > 400) return input;
    mind.shot = { off: (rnd(-1, 1) + rnd(-1, 1)) * me.off, long: rnd(-1, 1) * me.off * 260 };
  }
  // Follows the target while packing, lets go a little late.
  const at = run.aimFor(p);
  if (!at) { mind.shot = null; mind.wait = 0.2; return input; }
  input.aim = { angle: at.angle + mind.shot.off, dist: Math.max(40, at.dist + mind.shot.long) };
  input.pack = true;
  if (p.stun > 0) { mind.shot = null; mind.wait = me.slow; return input; }
  if (p.packing && p.pack === mind.had) { mind.held = (mind.held ?? 0) + DT; if (mind.held > me.slow * 0.3) { input.pack = false; mind.shot = null; mind.held = 0; mind.wait = me.slow * rnd(0.6, 1.4); } }
  mind.had = p.pack;
  return input;
}

/** One go; returns the finished run. */
export function playBattle(job, me, fails = 0, most = 400) {
  const run = startBattle(job, { fails }), mind = {};
  while (run.state === 'play' && run.time < most) { run.give(0, play(run, me, mind)); run.step(); run.cues.length = 0; }
  return run;
}

if (process.argv[1]?.endsWith('siege-play.mjs')) {
  const goes = Number(process.argv[2] ?? 20), from = Number(process.argv[3] ?? 1), to = Number(process.argv[4] ?? BATTLES.length);
  let bad = 0;
  for (const job of BATTLES.slice(from - 1, to)) {
    const line = [];
    for (const [name, me] of Object.entries(PUPILS)) {
      const runs = Array.from({ length: goes }, () => playBattle(job, me)), won = runs.filter((r) => r.state === 'won');
      let later = '';
      if (name === 'learner') {
        const w = Array.from({ length: goes }, () => playBattle(job, me, 4)).filter((r) => r.state === 'won').length;
        later = `, ${w} after misses`;
        if (w < goes * 0.35) { bad++; later += ' TOO HARD'; }
      }
      line.push(`${name} ${won.length} (${won.filter((r) => r.bonus()).length} bonus, ${Math.round(runs.reduce((n, r) => n + r.time, 0) / goes)} s${later})`);
    }
    console.log(`${String(job.id).padStart(2)} ${job.name.padEnd(22)} ${job.kind.padEnd(8)} of ${goes}: ${line.join(' | ')}`);
  }
  if (to >= BATTLES.length) {
    console.log(`Blizzard waves: ${Object.entries(PUPILS).map(([n, me]) => `${n} ${Array.from({ length: Math.min(goes, 8) }, () => playBattle(BLIZZARD, me, 0, 900).wave).join(',')}`).join(' | ')}`);
  }
  if (bad) { console.error(`${bad} battles are too hard`); process.exit(1); }
}
