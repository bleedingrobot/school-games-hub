/** A small, finished drawing. */
import { useEffect, useRef } from 'react';
import { readInk } from '../../../shared/doodledash/ink';
import { drawInk, fit } from './pad';

export function InkPicture({ ink, colours, label, good = false, big = false }: { ink: string; colours: readonly string[]; label: string; good?: boolean; big?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const it = canvas.current && fit(canvas.current);
    if (!it) return;
    it.g.clearRect(0, 0, it.size, it.size);
    drawInk(it.g, readInk(ink) ?? [], it.size, colours, Math.max(2, it.size * 0.02));
  }, [ink, colours]);
  return <canvas ref={canvas} role="img" aria-label={label} className={`dda-ink${good ? ' dda-ink--good' : ''}${big ? ' dda-ink--big' : ''}`} />;
}
