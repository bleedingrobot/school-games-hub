/**
 * Plays the pupil's own animal with the computer's brain (shared/kuma/pilot.ts), for testing in real browsers: open the preview
 * with ?debug&auto. It presses the same buttons a pupil does, on the pupil's own device, wifi and all.
 */
import { F } from '../../shared/kuma/duo';
import { actAt, type Mate, type Move } from '../../shared/kuma/physics';
import { newPilot, think, THINK_MS } from '../../shared/kuma/pilot';
import { KUMA, TORA, type Ctx, type Seen } from '../../shared/kuma/types';
import type { Runner } from '../../src/games/kuma/run';

export function autopilot(lamps: boolean) {
  let own: Runner | null = null;
  setInterval(() => {
    const run = (window as unknown as { __kuma?: { run: Runner } }).__kuma?.run;
    if (!run || run === own) return;
    own = run;
    const frame = run.frame.bind(run);
    let pilot = newPilot(0, lamps);
    let sp = '';
    let left = 0;
    run.frame = (ms: number, at: number, _mv: Move) => {
      left = Math.min(200, left + ms);
      while (left >= THINK_MS) {
        left -= THINK_MS;
        const v = run.v;
        const g = run.g;
        if (!v || !g || run.still || run.out) {
          frame(THINK_MS, at - left, { x: 0, jump: false, power: false });
          continue;
        }
        const mine = v.s[run.seat];
        const theirs = v.s[run.mateSeat];
        if (sp !== `${run.key}:${mine[4]}:${mine[5]}`) {
          sp = `${run.key}:${mine[4]}:${mine[5]}`;
          pilot = newPilot(mine[5], lamps);
        }
        const b = run.body;
        const p = run.mate();
        const out = !p || (p.f & F.out) > 0;
        const mate: Mate = { x: p?.x ?? 0, y: p?.y ?? 0, face: p?.face ?? 1, out };
        const under = p && p.f & F.ground ? g.l.blocks.findIndex((k, i) => { const r = g.rect(run.now, i); return r.there && k.crate === undefined && p.x > r.x0 && p.x < r.x1 && Math.abs(r.y1 - p.y) < 6; }) : -1;
        const them: Seen = { x: mate.x, y: mate.y, ground: !out && (p!.f & F.ground) > 0, block: under, ride: !out && (p!.f & F.ride) > 0, out, flag: theirs[5] };
        const c: Ctx = {
          sig: (i) => run.sig[i] === 1, act: (i) => actAt(g.l, run.now, i), crate: (i) => run.now.crates[i][0], order: (i) => v.o?.[i] ?? 0, lamp: (i) => ((v.k >> i) & 1) === 1,
          me: { x: b.x, y: b.y, ground: b.ground, block: b.block, ride: b.ride, out: false, flag: mine[5] }, mate: them,
        };
        const kill = g.l.stages[Math.min(mine[5], g.l.stages.length - 1)].kill;
        frame(THINK_MS, at - left, think(g, run.now, pilot, b, run.who === TORA ? TORA : KUMA, c, mate, kill));
      }
    };
  }, 100);
}
