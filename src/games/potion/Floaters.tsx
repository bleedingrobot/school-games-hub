/**
 * Floating "+coins" over the shop: a right answer sends up one big "+burst" with a shower of coins. Only for looks: the
 * coins themselves come from the server. (Each maker used to send up its own little "+N" too, from 29 Nov 2026; James took
 * those off on 21 Dec 2026 because late in the game they piled up over the makers and looked messy.)
 */
import { useCallback, useState } from 'react';
import { coinWords } from '../../../shared/potion/engine';

export interface Floater {
  id: number;
  text: string;
  /** Left and top, as % of the layer. */
  x: number;
  y: number;
  /** Font size in rem. */
  size: number;
  /** Seconds it takes to float away. */
  secs: number;
  kind: 'burst' | 'coin';
  /** Sideways drift in px. */
  drift: number;
}

/** The most on screen at once (keeps old iPads smooth). */
const MAX_ON_SCREEN = 44;

/** How big a "+N" is: bigger numbers are drawn bigger, so the shop's growth shows. */
const floatSize = (n: number): number => Math.min(1.7, 0.9 + 0.11 * Math.log10(Math.max(1, n)));

let nextId = 1;

export function useFloaters() {
  const [floaters, setFloaters] = useState<Floater[]>([]);

  /** A right answer: one big "+burst" and a shower of coins (more coins the bigger the burst). */
  const burst = useCallback((coins: number) => {
    if (coins < 1) return;
    const shower = Math.min(22, 6 + Math.round(2.2 * Math.log10(coins)));
    const out: Floater[] = [
      { id: nextId++, text: `+${coinWords(coins)}`, x: 50, y: 40, size: Math.min(3.2, floatSize(coins) * 1.5), secs: 2.4, kind: 'burst', drift: 0 },
    ];
    for (let i = 0; i < shower; i++) {
      out.push({ id: nextId++, text: '🪙', x: 20 + Math.random() * 60, y: 45 + Math.random() * 30, size: 1 + Math.random() * 0.8, secs: 1.2 + Math.random() * 1.2, kind: 'coin', drift: (Math.random() - 0.5) * 160 });
    }
    setFloaters((now) => [...now, ...out].slice(-MAX_ON_SCREEN));
    const ids = new Set(out.map((f) => f.id));
    window.setTimeout(() => setFloaters((now) => now.filter((f) => !ids.has(f.id))), Math.max(...out.map((f) => f.secs)) * 1000 + 100);
  }, []);

  return { floaters, burst };
}

/** The floaters over the whole shop. */
export function FloaterLayer({ floaters }: { floaters: Floater[] }) {
  return (
    <div className="ps-floaters" aria-hidden="true">
      {floaters.map((f) => (
        <span
          key={f.id}
          className={`ps-float ps-float--${f.kind}`}
          style={{ left: `${f.x}%`, top: `${f.y}%`, fontSize: `${f.size}rem`, animationDuration: `${f.secs}s`, ['--drift' as string]: `${f.drift}px` }}
        >
          {f.text}
        </span>
      ))}
    </div>
  );
}
