/** A fish's picture in a box: the painting if James has painted it, otherwise the drawn stand-in (drawKit.ts). `dark`: a silhouette. */
import { useEffect, useRef } from 'react';
import { artUrl, fishArt } from './art';
import { drawFishPicture } from './drawKit';

export function FishPic({ id, width = 160, height = 100, dark = false, label }: { id: string; width?: number; height?: number; dark?: boolean; label?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const painted = !dark ? artUrl(fishArt(id)) : undefined;
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawFishPicture(ctx, id, width, height, { silhouette: dark });
  }, [id, width, height, dark]);
  if (painted) return <img className="rb-fishpic" src={painted} width={width} height={height} alt={label ?? ''} aria-hidden={label ? undefined : true} style={{ objectFit: 'contain' }} />;
  return <canvas ref={ref} className="rb-fishpic" style={{ width, height }} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} />;
}
