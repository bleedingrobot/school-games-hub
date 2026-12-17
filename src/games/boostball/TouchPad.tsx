/**
 * Touch controls for iPads and phones: a stick on the left (up drives, down reverses, sideways steers) and Boost, Jump and Slide
 * buttons on the right. They write straight into the engine's `touch` state, which game/input.ts reads every frame.
 */
import { useEffect, useRef, useState } from 'react';
import type { Engine } from './engine/mount';

/** True on a touch screen (iPads, phones), and from the first touch on a laptop with one. */
export function useTouchScreen(): boolean {
  const [on, setOn] = useState(() => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches);
  useEffect(() => {
    const seen = (e: PointerEvent) => { if (e.pointerType === 'touch') setOn(true); };
    window.addEventListener('pointerdown', seen);
    return () => window.removeEventListener('pointerdown', seen);
  }, []);
  return on;
}

const R = 60; // stick reach, px

export function TouchPad({ engine }: { engine: Engine }) {
  const t = engine.touch;
  const [knob, setKnob] = useState<[number, number]>([0, 0]);
  const stickId = useRef<number | null>(null);
  const centre = useRef<[number, number]>([0, 0]);

  useEffect(() => {
    t.active = true;
    return () => { t.active = false; t.x = 0; t.y = 0; t.jump = false; t.boost = false; t.slide = false; };
  }, [t]);

  const move = (x: number, y: number) => {
    let dx = x - centre.current[0], dy = y - centre.current[1];
    const len = Math.hypot(dx, dy);
    if (len > R) { dx = (dx / len) * R; dy = (dy / len) * R; }
    setKnob([dx, dy]);
    t.x = dx / R;
    t.y = -dy / R;
  };

  const hold = (key: 'jump' | 'boost' | 'slide', label: string, cls: string) => (
    <button
      type="button" className={`bb-tbtn ${cls}`} aria-label={label}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); t[key] = true; }}
      onPointerUp={() => { t[key] = false; }}
      onPointerCancel={() => { t[key] = false; }}
      onContextMenu={(e) => e.preventDefault()}
    >{label}</button>
  );

  return (
    <div className="bb-touch">
      <div
        className="bb-stick"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          stickId.current = e.pointerId;
          const r = e.currentTarget.getBoundingClientRect();
          centre.current = [r.left + r.width / 2, r.top + r.height / 2];
          move(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => { if (stickId.current === e.pointerId) move(e.clientX, e.clientY); }}
        onPointerUp={() => { stickId.current = null; setKnob([0, 0]); t.x = 0; t.y = 0; }}
        onPointerCancel={() => { stickId.current = null; setKnob([0, 0]); t.x = 0; t.y = 0; }}
        aria-hidden="true"
      >
        <span className="bb-stick__knob" style={{ transform: `translate(${knob[0]}px, ${knob[1]}px)` }} />
      </div>
      <div className="bb-tbtns">
        {hold('slide', 'Slide', 'bb-tbtn--slide')}
        {hold('jump', 'Jump', 'bb-tbtn--jump')}
        {hold('boost', 'Boost', 'bb-tbtn--boost')}
      </div>
    </div>
  );
}
