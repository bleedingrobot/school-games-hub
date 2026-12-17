/**
 * The touch pad (docs/BRAWL-PLAN.md section 6): a D-pad on the left (← → ↑ ↓, a finger can slide to a corner for a diagonal),
 * Punch, Kick, Block and Special on the right and a big glowing SUPER. Every finger is its own pointer, so several buttons work
 * at once. The pad only feeds the Hands (hands.ts); the fight reads them.
 */
import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { BTN } from '../../../shared/brawl/config';
import type { Hands } from './hands';

/** Which directions a point inside the D-pad (-1..1 each way from its middle) holds. */
export function dpadBits(x: number, y: number): number {
  let m = 0;
  if (x < -0.28) m |= BTN.LEFT;
  else if (x > 0.28) m |= BTN.RIGHT;
  if (y < -0.28) m |= BTN.UP;
  else if (y > 0.28) m |= BTN.DOWN;
  return m;
}

function DPad({ hands }: { hands: Hands }) {
  const [bits, setBits] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const read = (e: ReactPointerEvent): number => {
    const r = (box.current as HTMLDivElement).getBoundingClientRect();
    return dpadBits(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const set = (e: ReactPointerEvent, b: number) => {
    hands.hold(e.pointerId, b);
    setBits(b);
  };
  return (
    <div
      ref={box} className="bb-dpad" role="group" aria-label="Direction pad: left, right, jump, crouch"
      onPointerDown={(e) => {
        (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
        set(e, read(e));
        e.preventDefault();
      }}
      onPointerMove={(e) => {
        if (e.buttons || e.pointerType === 'touch') {
          if (box.current?.hasPointerCapture?.(e.pointerId)) set(e, read(e));
        }
      }}
      onPointerUp={(e) => set(e, 0)}
      onPointerCancel={(e) => set(e, 0)}
      onLostPointerCapture={(e) => set(e, 0)}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span className="bb-dpad__hub" aria-hidden="true" />
      <span className="bb-dpad__arrow bb-dpad__arrow--up" data-on={(bits & BTN.UP) !== 0 || undefined} aria-hidden="true">▲</span>
      <span className="bb-dpad__arrow bb-dpad__arrow--down" data-on={(bits & BTN.DOWN) !== 0 || undefined} aria-hidden="true">▼</span>
      <span className="bb-dpad__arrow bb-dpad__arrow--left" data-on={(bits & BTN.LEFT) !== 0 || undefined} aria-hidden="true">◀</span>
      <span className="bb-dpad__arrow bb-dpad__arrow--right" data-on={(bits & BTN.RIGHT) !== 0 || undefined} aria-hidden="true">▶</span>
    </div>
  );
}

function ActionButton({ hands, bit, label, className, children }: { hands: Hands; bit: number; label: string; className: string; children: React.ReactNode }) {
  const [down, setDown] = useState(false);
  const id = useRef(0);
  const press = (e: ReactPointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    id.current = e.pointerId;
    hands.hold(e.pointerId, bit);
    setDown(true);
    e.preventDefault();
  };
  const release = (e: ReactPointerEvent) => {
    hands.hold(e.pointerId, 0);
    setDown(false);
  };
  return (
    <button
      type="button" className={`bb-act ${className}`} data-down={down || undefined} aria-label={label} tabIndex={-1}
      onPointerDown={press} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release} onContextMenu={(e) => e.preventDefault()}
    >
      {children}
    </button>
  );
}

export function TouchPad({ hands, superReady }: { hands: Hands; superReady: boolean }) {
  return (
    <div className="bb-pad" data-bbplay>
      <DPad hands={hands} />
      <div className="bb-actions">
        <ActionButton hands={hands} bit={BTN.PUNCH} label="Punch" className="bb-act--punch"><span aria-hidden="true">👊</span><b>Punch</b></ActionButton>
        <ActionButton hands={hands} bit={BTN.KICK} label="Kick" className="bb-act--kick"><span aria-hidden="true">🦶</span><b>Kick</b></ActionButton>
        <ActionButton hands={hands} bit={BTN.BLOCK} label="Block" className="bb-act--block"><span aria-hidden="true">🛡️</span><b>Block</b></ActionButton>
        <ActionButton hands={hands} bit={BTN.SPECIAL} label="Special" className="bb-act--special"><span aria-hidden="true">⚡</span><b>Special</b></ActionButton>
        <ActionButton hands={hands} bit={BTN.SUPER} label={superReady ? 'Super, ready' : 'Super, not ready yet'} className={`bb-act--super${superReady ? ' bb-act--ready' : ''}`}>
          <span aria-hidden="true">★</span><b>SUPER</b>
        </ActionButton>
      </div>
    </div>
  );
}
