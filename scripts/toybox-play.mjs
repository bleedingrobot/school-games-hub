#!/usr/bin/env node
/**
 * Plays every Toybox Crew job with three pretend pupils (a learner, a regular and a star) and prints how often each wins and
 * reaches the bonus goal. Run it after changing src/games/toybox/site/js/jobs.js or anything in runs/ or crew/:
 *
 *   node scripts/toybox-play.mjs [goes] [from] [to]
 *
 * It fails if a job is out of a learner's reach even after a few tries (each miss makes a job a little easier).
 */
const { JOBS, startRun, SKY_HIGH } = await import('../src/games/toybox/site/js/jobs.js');
const { rnd } = await import('../src/games/toybox/site/js/runs/run.js');

/** `beat`: seconds between things done; `off`: how far a hand is out; `slip`: how often a wrong choice. */
export const PUPILS = {
  learner: { beat: 3.1, off: 1.7, slip: 0.12 },
  regular: { beat: 2.1, off: 1, slip: 0.05 },
  star: { beat: 1.35, off: 0.45, slip: 0.01 },
};
const gauss = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) / 0.58;

/** One thing a pretend pupil does; returns the seconds until the next. */
function act(run, me) {
  const { site } = run, { kind } = run.job, wait = me.beat * rnd(0.75, 1.3);
  if (kind === 'build' || kind === 'dominoes') {
    if (run.state === 'push') { run.push(); return 1; }
    const loose = site.blocks.filter((b) => site.isLoose(b, null) && !site.isBuilt(b));
    for (const build of site.builds.filter((b) => !b.done)) {
      const slot = build.open(site.size, site.busySlots(build))[0], block = loose[0];
      if (!slot || !block) continue;
      if (Math.random() > me.slip * 2) site.snaps.offer(block, { build, slot });
      return wait * 1.1;
    }
    return 0.5;
  }
  if (kind === 'smash') {
    if (run.flying) return 0.4;
    const up = run.builds.flatMap((b) => b.blocks);
    if (!up.length) return 1;
    // Aims at the middle of a build that still stands, with a wobble.
    const goal = [...run.builds].filter((b) => b.height > 1).sort((a, b) => b.height - a.height)[0] ?? run.builds[0], t = goal.top();
    const far = Math.hypot(t.x - run.pad.x, t.z - run.pad.z), a = Math.atan2(t.x - run.pad.x, t.z - run.pad.z) + gauss() * 0.055 * me.off;
    const power = Math.max(0.2, Math.min(1, 0.45 + far * 0.11 + gauss() * 0.12 * me.off));
    run.fire({ x: Math.sin(a), z: Math.cos(a), power });
    return wait;
  }
  if (kind === 'skip' || kind === 'sort') {
    const block = run.loose().find((b) => b.y < 1);
    if (!block) return 0.3;
    const right = run.bins.find((o) => o.tint === block.tint) ?? run.bins[0];
    run.put(block, Math.random() < me.slip ? run.bins[Math.floor(Math.random() * run.bins.length)] : right);
    return wait * 0.72;
  }
  if (kind === 'gulls') {
    const near = run.gulls.filter((g) => (g.state === 'come' && g.t > 0.6) || g.state === 'carry');
    const g = near.sort((a, b) => b.t / b.long - a.t / a.long)[0];
    if (g && Math.random() > me.slip + 0.08 * me.off) run.shoo(g);
    return wait * 0.4;
  }
  if (kind === 'photo') {
    const b = site.crew.find((c) => !c.mat && c.state !== 'fall');
    if (!b) return 0.3;
    site.temper.lifted(b);
    b.lift = 0.6;
    run.put(b, Math.random() < me.slip ? run.mats[Math.floor(Math.random() * run.mats.length)] : run.mats.find((m) => m.builder === b));
    return wait * 0.95;
  }
  if (kind === 'crane') {
    if (!run.hung || run.ready > 0) return 1 / 60;
    // Waits for the hook to come over the top slab; how well it's timed is the pupil.
    const { wide, rate, gust } = run.swing(), under = run.offOf(run.stack.at(-1)) * 0.75;
    const now = Math.sin(run.t) * wide + gust, late = me.miss ??= gauss() * 0.075 * me.off;
    if (Math.abs(now - under) > 0.03 + 0.02 * rate) return 1 / 60;
    const speed = Math.abs(Math.cos(run.t)) * wide * rate;
    const by = Math.max(0, late + 0.06) * 1;
    if (by * speed > 0 && (me.hold = (me.hold ?? 0) + 1 / 60) < by) return 1 / 60;
    me.miss = undefined;
    me.hold = 0;
    run.drop();
    return wait * 0.4;
  }
  return 1;
}

/** One go; `after(run)` may use the boost. Returns the finished run. */
export function playJob(job, me, fails = 0, most = 240) {
  const run = startRun(job, { fails }), who = { ...me };
  let next = 1.2;
  for (let t = 0; t < most && (run.state === 'play' || run.state === 'push'); t += 1 / 60) {
    run.update(1 / 60);
    run.cues.length = 0;
    if (t >= next) next = t + act(run, who);
  }
  return run;
}

if (process.argv[1]?.endsWith('toybox-play.mjs')) {
  const goes = Number(process.argv[2] ?? 4), from = Number(process.argv[3] ?? 1), to = Number(process.argv[4] ?? JOBS.length);
  let bad = 0;
  for (const job of JOBS.slice(from - 1, to)) {
    const line = [];
    for (const [name, me] of Object.entries(PUPILS)) {
      let won = 0, bonus = 0, time = 0, short = 0;
      for (let i = 0; i < goes; i++) {
        const run = playJob(job, me);
        time += run.time / goes;
        if (run.state === 'won') { won++; if (run.bonus()) bonus++; } else short += (run.have / run.need) / goes;
      }
      let later = '';
      if (name === 'learner' && won < goes) {
        const w = Array.from({ length: goes }, () => playJob(job, me, 4)).filter((r) => r.state === 'won').length;
        later = `, ${w}/${goes} after misses`;
        if (won + w === 0) { bad++; later += ' TOO HARD'; }
      }
      line.push(`${name} ${won}/${goes} (${bonus} bonus, ${Math.round(time)} s${later})`);
    }
    console.log(`${String(job.id).padStart(2)} ${job.name.padEnd(20)} ${job.kind.padEnd(8)} ${line.join(' | ')}`);
  }
  if (from === 1 && to >= JOBS.length || process.argv[2] === "high") {
    const high = Object.entries(PUPILS).map(([n, me]) => `${n} ${Array.from({ length: goes }, () => playJob(SKY_HIGH, me, 0, 600).high).join(',')}`);
    console.log(`Sky High: ${high.join(' | ')}`);
  }
  if (bad) { console.error(`${bad} jobs are too hard`); process.exit(1); }
}
