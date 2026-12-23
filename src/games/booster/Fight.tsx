/**
 * A battle on the screen (docs/BOOSTER-PLAN.md): the steps shared/booster/battle.ts worked out, played one after another. The front
 * ones meet in the middle. `flip`: I am the second line, and mine is always on the left (or at the bottom on a tall screen).
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { battle, type BattleOptions, type Fighter, type Line, type Side, type Step } from '../../../shared/booster/battle';
import { CARDS, TEAMS } from '../../../shared/booster/cards';
import { MOST_BATTLE_MS } from '../../../shared/booster/config';
import { battleMs, stepMs } from '../../../shared/booster/table';
import { useSound } from '../../sound';
import { Creature } from './Card';
import { playCue } from './sound';

/** Where the one at `i` in its line stands, as a share of the arena, for the line on the left (or below). */
function spot(i: number, many: number, tall: boolean): { x: number; y: number; s: number } {
  if (tall) {
    if (i === 0) return { x: 50, y: 62, s: 1 };
    const row = Math.floor((i - 1) / 4);
    const inRow = Math.min(4, many - 1 - row * 4);
    return { x: 50 + ((i - 1) % 4 - (inRow - 1) / 2) * 23, y: 79 + row * 14, s: 0.68 };
  }
  if (i === 0) return { x: 41, y: 56, s: 1 };
  const step = Math.min(8.6, 32 / Math.max(1, many - 1));
  return { x: 33.5 - (i - 1) * step, y: i % 2 ? 40 : 71, s: 0.7 };
}

export function Fight({ lines, seed, flip, options, names, onDone, quick }: {
  lines: [Line, Line]; seed: number; flip: boolean; options: BattleOptions; names: [string, string]; onDone: () => void;
  /** A button to go faster or skip (at home only). */
  quick?: boolean;
}) {
  const { soundOn } = useSound();
  const steps = useMemo(() => battle(lines[0], lines[1], seed, options).steps, [lines, seed, options]);
  const [at, setAt] = useState(0);
  const [fast, setFast] = useState(false);
  const arena = useRef<HTMLDivElement>(null);
  const [tall, setTall] = useState(false);
  useLayoutEffect(() => {
    const el = arena.current;
    if (!el) return;
    const look = () => setTall(el.clientHeight > el.clientWidth * 0.95);
    look();
    const o = new ResizeObserver(look);
    o.observe(el);
    return () => o.disconnect();
  }, []);
  // Every battle fits in the class's clock, however long it is.
  const pace = Math.min(1, MOST_BATTLE_MS / battleMs(steps)) * (fast ? 0.4 : 1);
  const step = steps[at];
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const t = setTimeout(() => (at + 1 < steps.length ? setAt(at + 1) : done.current()), stepMs(step) * pace);
    return () => clearTimeout(t);
  }, [at, steps, step, pace]);
  useEffect(() => {
    if (!soundOn) return;
    if (step.kind === 'bump' || step.kind === 'quick') playCue('bump');
    else if (step.kind === 'zap' || step.kind === 'bubble' || step.kind === 'grow' || step.kind === 'pop' || step.kind === 'out' || step.kind === 'cheer' || step.kind === 'meet') playCue(step.kind);
  }, [step, soundOn]);

  const mine = (s: Side) => (s === 0) !== flip;
  // Anyone leaving in this step is still drawn, floating off.
  const before = steps[Math.max(0, at - 1)];
  const drawn = ([0, 1] as const).flatMap((s) => {
    const now = step.lines[s];
    const gone = step.kind === 'out' ? before.lines[s].filter((f) => step.on?.some((o) => o.id === f.id)) : [];
    return [...now.map((f, i) => ({ f, i, many: now.length, s, gone: false })), ...gone.map((f) => ({ f, i: before.lines[s].indexOf(f), many: before.lines[s].length, s, gone: true }))];
  });
  const cheer = step.kind === 'cheer' ? TEAMS[step.by as number] : null;
  const words = said(step);
  return (
    <div className={`bst-arena${tall ? ' bst-arena--tall' : ''}`} ref={arena}>
      <span className="bst-arena__name bst-arena__name--me">{names[flip ? 1 : 0]}</span>
      <span className="bst-arena__name bst-arena__name--them">{names[flip ? 0 : 1]}</span>
      {drawn.sort((a, b) => a.f.id - b.f.id).map(({ f, i, many, s, gone }) => {
        const me = mine(s);
        const p = spot(i, many, tall);
        const x = me || tall ? p.x : 100 - p.x;
        const y = me || !tall ? p.y : 100 - p.y;
        const on = step.on?.find((o) => o.id === f.id);
        const bumping = (step.kind === 'bump' && (i === 0) && (!step.by || step.by === f.id)) || (step.kind === 'quick' && step.by === f.id);
        const moves = [bumping ? `bst-f--lunge-${tall ? (me ? 'up' : 'down') : me ? 'right' : 'left'}` : '', step.by === f.id && !bumping && step.kind !== 'cheer' ? 'bst-f--acts' : '', gone ? 'bst-f--out' : '', on && !gone ? `bst-f--${step.kind === 'bump' || step.kind === 'quick' ? 'hit' : step.kind}` : ''].filter(Boolean).join(' ');
        return (
          <div key={f.id} className="bst-f" style={{ left: `${x}%`, top: `${y}%`, zIndex: i === 0 ? 5 : 4 - (i % 2), '--s': p.s } as React.CSSProperties}>
            <div key={moves ? `${at}` : 'still'} className={`bst-f__in ${moves}`}>
              <Token f={f} />
              {on && !gone && <b className={`bst-f__n${on.n < 0 ? ' bst-f__n--off' : ''}`}>{on.blocked ? 'Pop!' : on.n < 0 ? on.n : on.n > 0 ? `+${on.n}` : ''}</b>}
            </div>
          </div>
        );
      })}
      {step.kind === 'meet' && <strong className="bst-shout">Ready… bump!</strong>}
      {cheer && <strong className={`bst-shout bst-shout--cheer${mine(step.side as Side) ? '' : ' bst-shout--them'}`} style={{ background: cheer.colour }}>{cheer.emoji} Go {cheer.name}!</strong>}
      <p className="bst-arena__says" aria-live="off">{words}</p>
      {quick && <span className="bst-arena__fast"><button type="button" className="bst-chip" aria-pressed={fast} onClick={() => setFast(!fast)}>⏩ Fast</button><button type="button" className="bst-chip" onClick={() => setAt(steps.length - 1)}>Skip</button></span>}
    </div>
  );
}

function Token({ f }: { f: Fighter }) {
  return (
    <span className={`bst-token${f.mini ? ' bst-token--mini' : ''}`}>
      <Creature n={f.card} />
      {f.bubble && <span className="bst-token__bubble" />}
      {f.tough > 0 && <span className="bst-token__tough">🛡️{f.tough}</span>}
      {f.l > 1 && <span className="bst-pal__level">{'★'.repeat(f.l)}</span>}
      <span className="bst-num bst-num--bump">{f.bump}</span>
      <span className="bst-num bst-num--hearts">{Math.max(0, f.hearts)}</span>
    </span>
  );
}

function said(s: Step): string {
  const who = s.by !== undefined && s.kind !== 'cheer' ? [...s.lines[0], ...s.lines[1]].find((f) => f.id === s.by) : undefined;
  const name = who ? CARDS[who.card].name : '';
  switch (s.kind) {
    case 'cheer': return TEAMS[s.by as number].name + ' cheer together!';
    case 'quick': return `${name} is quick!`;
    case 'zap': return name ? `${name} zaps!` : 'Zap!';
    case 'grow': return name ? `${name} gives a boost.` : '';
    case 'bubble': return name ? `${name} blows a bubble.` : 'A bubble!';
    case 'pop': return 'A little friend pops up!';
    case 'out': return 'Off for a rest!';
    default: return '';
  }
}
