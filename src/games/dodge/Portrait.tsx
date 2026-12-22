import { useEffect, useRef } from 'react';
import { drawBall, drawPlayer, type Pose } from './animals';
import { MINE } from './stage';

/** One player standing still, for the menus. `dark`: not met yet, so only a shape. */
export function Portrait({ animal, size, dark = false, shirt = MINE.shirt, trim = MINE.trim, hands = 'down', left = false }: {
  animal: string; size: number; dark?: boolean; shirt?: string; trim?: string; hands?: Pose['hands']; left?: boolean;
}) {
  const el = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = el.current?.getContext('2d');
    if (!c || !el.current) return;
    el.current.width = el.current.height = size * 2;
    c.scale((size * 2) / 74, (size * 2) / 74);
    c.translate(37, 70);
    if (dark) c.filter = 'brightness(0) opacity(.35)';
    drawPlayer(c, animal, { way: left ? -1 : 1, shirt, trim, hands, step: 1 });
  }, [animal, size, dark, shirt, trim, hands, left]);
  return <canvas ref={el} className="ddg-portrait" style={{ width: size, height: size }} aria-hidden="true" />;
}

export function BallPicture({ ball, size, dark = false }: { ball: string; size: number; dark?: boolean }) {
  const el = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = el.current?.getContext('2d');
    if (!c || !el.current) return;
    el.current.width = el.current.height = size * 2;
    if (dark) c.filter = 'brightness(0) opacity(.35)';
    drawBall(c, ball, size, size, size * 0.88, 0.3);
  }, [ball, size, dark]);
  return <canvas ref={el} className="ddg-portrait" style={{ width: size, height: size }} aria-hidden="true" />;
}
