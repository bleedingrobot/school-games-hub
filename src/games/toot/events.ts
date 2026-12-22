/** What the raft's news (shared/toot/raft.ts `EV`) looks and sounds like. Words come back for the page to show. */
import { type Course } from '../../../shared/toot/levels';
import { BUFFS, CAUSES, EV, type Ev } from '../../../shared/toot/raft';
import { pointAt } from '../../../shared/toot/track';
import type { Seat } from '../../../shared/duo/types';
import { audio } from './audio';
import { frame, SEAT_COLORS } from './frame';
import { fx } from './scene/Fx';
import { POPS, SNACKS } from './words';

export interface Toast { text: string; sub?: string; good?: boolean; say?: string }

const shake = (n: number) => {
  if (!frame.calm) frame.shake = Math.max(frame.shake, n);
};

export function happen([, , what, a, b]: Ev, course: Course): Toast | null {
  const view = frame.view;
  if (!view) return null;
  const r = view.rafts[0];
  const name = (seat: number) => (seat === frame.me ? 'You' : frame.names[seat] || 'Your mate');
  switch (what) {
    case EV.pop: {
      const cause = CAUSES[a];
      audio.stopAllToots();
      shake(0.8);
      if (cause === 'fall') {
        audio.fallWhistle();
        fx.splash(r.x, r.y, r.z, 0.6);
      } else if (cause === 'whirlpool') audio.slurp();
      else {
        audio.pop();
        fx.pop(r.x, r.y, r.z);
      }
      return { text: POPS[cause][0], sub: POPS[cause][1], say: POPS[cause][1] };
    }
    case EV.shield:
      frame.hitAt = view.t;
      audio.boing();
      shake(0.4);
      fx.ring(r.x, r.y, r.z, 3, '#bfeaff', 0.7);
      fx.bubbles(r.x, r.y + 0.6, r.z, 18, 1.6);
      return { text: 'A bubble saved you!', good: true };
    case EV.respawn:
      frame.cameraCuts++;
      audio.respawn();
      fx.ring(r.x, r.y, r.z, 3, '#ffffff', 0.8);
      return null;
    case EV.checkpoint: {
      audio.checkpoint();
      const g = pointAt(course, course.checkpoints[a]);
      fx.confetti(g.x, g.y + 6, g.z, 50);
      return { text: 'Checkpoint!', good: true };
    }
    case EV.start:
      audio.start();
      return { text: 'Off we go!', good: true };
    case EV.bump:
      audio.bump(a / 100);
      shake((a / 100) * 0.4);
      return null;
    case EV.bounce:
      audio.boing();
      shake(0.3);
      fx.ring(r.x, r.y, r.z, 2.5, '#ff9ec2', 0.6);
      return null;
    case EV.boost:
      audio.whoosh();
      return null;
    case EV.burst: {
      const at = r.a + view.players[a as Seat].rim;
      const ox = Math.cos(at);
      const oz = Math.sin(at);
      fx.burst(r.x + ox * 1.75, r.y + 0.75, r.z + oz * 1.75, ox, oz, SEAT_COLORS[a as Seat]);
      audio.burst(a, a ? 0.3 : -0.3);
      if (a === frame.me) shake(0.2);
      return null;
    }
    case EV.sync:
      fx.sparkle(r.x, r.y + 1.5, r.z, '#fff27a', 24);
      audio.sync(2);
      return { text: 'Toot Sync!', sub: 'Together you push much harder', good: true };
    case EV.snack: {
      const kind = BUFFS[b] as 'beans' | 'chili' | 'prune';
      fx.sparkle(r.x, r.y + 1.2, r.z, { beans: '#ffb84d', chili: '#ff5a1f', prune: '#b57cf6' }[kind], 20);
      audio.pickup(kind);
      return { text: `${name(a)} got ${SNACKS[kind][0]}`, sub: SNACKS[kind][1], good: true };
    }
    case EV.duck:
      fx.sparkle(r.x, r.y + 1.4, r.z, '#ffd23f', 30);
      audio.legendary();
      return { text: `Golden duck! ${b} of 3`, good: true };
    case EV.tired:
      audio.sputter(a);
      // Said twice a go: after that the puff bar is enough.
      return a === frame.me && frame.tired++ < 2 ? { text: 'Out of puff!', sub: 'Let go for a moment to fill up' } : null;
    case EV.finish: {
      audio.finish();
      const g = pointAt(course, Math.min(r.s, course.finishS));
      fx.confetti(g.x, g.y + 6.5, g.z, 110);
      fx.confetti(g.x, g.y + 4, g.z, 60);
      return null;
    }
    case EV.float:
      audio.whoosh();
      return { text: 'Floated on!', good: true };
    case EV.nudge:
      audio.whoosh();
      fx.ring(r.x, r.y, r.z, 4, '#ffffff', 0.9);
      return { text: 'The river helps you out!', good: true };
    case EV.more:
      audio.respawn();
      return { text: `${name(a)} won a bubble!`, good: true };
    default:
      return null;
  }
}
