/**
 * Floating "+coins" numbers over the shop (James, 29 Nov 2026: "part of the joy is seeing the numbers increase ... get more
 * and more as the game progresses"). Every kind the shop owns sends up its own little "+N" as it sells, more often the more
 * of that kind there are; a right answer sends up one big "+burst" with a shower of coins. Only for looks: the coins
 * themselves come from the server.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { MAKERS } from '../../../shared/potion/config';
import { coinWords, kindSpeed, slowSpeed, type Shop } from '../../../shared/potion/engine';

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
  kind: 'sell' | 'burst' | 'coin';
  /** A shop "+N" rises from its own maker in the scene (James, 29 Nov 2026: "so you can see what upgrades are contributing"). */
  maker?: number;
  /** Sideways drift in px. */
  drift: number;
}

/** The most on screen at once (keeps old iPads smooth). */
const MAX_ON_SCREEN = 44;
/** The most shop "+N"s at once, so a big shop looks busy but each number can still be read. */
const MAX_SELLING = 16;
const TICK_MS = 250;

/** How big a "+N" is: bigger numbers are drawn bigger, so the shop's growth shows. */
export const floatSize = (n: number): number => Math.min(1.7, 0.9 + 0.11 * Math.log10(Math.max(1, n)));

/** The chance a kind sends up its "+N" this tick: one cauldron now and then, a hundred of them nearly every tick. */
export const emitChance = (owned: number): number => Math.min(0.5, 0.1 + 0.07 * Math.log2(1 + owned));

export function useFloaters(shop: Shop | null, paused: boolean, stopped = false) {
  const [floaters, setFloaters] = useState<Floater[]>([]);
  const nextId = useRef(1);
  const shopRef = useRef(shop);
  shopRef.current = shop;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const stoppedRef = useRef(stopped);
  stoppedRef.current = stopped;
  /** Coins each kind has sold since its last "+N". */
  const sold = useRef<number[]>(MAKERS.map(() => 0));

  const selling = useRef(0);
  const add = useCallback((list: Omit<Floater, 'id'>[]) => {
    if (!list.length) return;
    const sells = list.filter((f) => f.kind === 'sell').length;
    selling.current += sells;
    window.setTimeout(() => { selling.current -= sells; }, Math.max(...list.map((f) => f.secs)) * 1000 + 100);
    const made = list.map((f) => ({ ...f, id: nextId.current++ }));
    setFloaters((now) => [...now, ...made].slice(-MAX_ON_SCREEN));
    const longest = Math.max(...made.map((f) => f.secs));
    const ids = new Set(made.map((f) => f.id));
    window.setTimeout(() => setFloaters((now) => now.filter((f) => !ids.has(f.id))), longest * 1000 + 100);
  }, []);

  // Each kind sells a little every tick; now and then it shows what it sold.
  useEffect(() => {
    const t = window.setInterval(() => {
      const s = shopRef.current;
      if (!s || document.hidden) return;
      const factor = s.magic > 0 ? 1 : stoppedRef.current ? 0 : slowSpeed(s);
      const owned = MAKERS.map((_, i) => i).filter((i) => s.owned[i] > 0);
      const out: Omit<Floater, 'id'>[] = [];
      owned.forEach((kind) => {
        sold.current[kind] += kindSpeed(s, kind) * factor * (TICK_MS / 1000);
        const n = Math.floor(sold.current[kind]);
        if (n < 1 || pausedRef.current || selling.current + out.length >= MAX_SELLING || Math.random() > emitChance(s.owned[kind])) return;
        sold.current[kind] -= n;
        // Above that kind's spot in the scene, spread a little.
        // From the top of that maker's picture, wobbling a little so a busy one sends up a fountain.
        out.push({ text: `+${coinWords(n)}`, x: 50 + (Math.random() - 0.5) * 30, y: 15 + Math.random() * 15, size: floatSize(n), secs: 1.5 + Math.random() * 0.6, kind: 'sell', drift: (Math.random() - 0.5) * 30, maker: kind });
      });
      add(out);
    }, TICK_MS);
    return () => window.clearInterval(t);
  }, [add]);

  /** A right answer: one big "+burst" and a shower of coins (more coins the bigger the burst). */
  const burst = useCallback((coins: number) => {
    if (coins < 1) return;
    const shower = Math.min(22, 6 + Math.round(2.2 * Math.log10(coins)));
    const out: Omit<Floater, 'id'>[] = [
      { text: `+${coinWords(coins)}`, x: 50, y: 40, size: Math.min(3.2, floatSize(coins) * 1.5), secs: 2.4, kind: 'burst', drift: 0 },
    ];
    for (let i = 0; i < shower; i++) {
      out.push({ text: '🪙', x: 20 + Math.random() * 60, y: 45 + Math.random() * 30, size: 1 + Math.random() * 0.8, secs: 1.2 + Math.random() * 1.2, kind: 'coin', drift: (Math.random() - 0.5) * 160 });
    }
    add(out);
  }, [add]);

  return { floaters, burst };
}

/** The floaters over the whole shop, or (with `maker`) only those rising from that maker. */
export function FloaterLayer({ floaters, maker }: { floaters: Floater[]; maker?: number }) {
  const mine = floaters.filter((f) => f.maker === maker);
  return (
    <div className={maker === undefined ? 'ps-floaters' : 'ps-floaters ps-floaters--maker'} aria-hidden="true">
      {mine.map((f) => (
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
