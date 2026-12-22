/**
 * Where the two seas and the buttons go, in page pixels (docs/SEABATTLE-PLAN.md): the sea that matters now is big, the other
 * small beside it (or under it on an upright phone or iPad). scene.ts draws the seas in these boxes; Battle.tsx puts its labels and
 * buttons over them.
 */
export interface Box { x: number; y: number; w: number; h: number }
export interface Places { them: Box; me: Box; panel: Box; wide: boolean }
/** place: only my sea. aim, show: their sea is big. hit: mine is. over: both the same. */
export type Look = 'place' | 'aim' | 'show' | 'hit' | 'over';

export const TOP = 54;

export function placesFor(W: number, H: number, look: Look): Places {
  const wide = W > H * 1.12;
  const top = TOP;
  if (wide) {
    const col = Math.round(Math.max(236, Math.min(430, W * 0.33)));
    const ctrl = Math.round(Math.min(H * 0.52, 224));
    const main: Box = { x: 0, y: top, w: W - col, h: H - top };
    const showing = look === 'show' || look === 'hit';
    const side: Box = { x: W - col, y: top, w: col, h: H - top - (showing ? 74 : ctrl) };
    const panel: Box = { x: W - col, y: H - (showing ? 74 : ctrl), w: col, h: showing ? 74 : ctrl };
    if (look === 'over') {
      const half = Math.round(W / 2);
      return { them: { x: 0, y: top, w: half, h: H - top }, me: { x: half, y: top, w: W - half, h: H - top }, panel, wide };
    }
    if (look === 'place') return { them: { x: 0, y: top, w: 0, h: 0 }, me: main, panel: { ...panel, y: top, h: H - top }, wide };
    return look === 'hit' ? { them: side, me: main, panel, wide } : { them: main, me: side, panel, wide };
  }
  const ctrl = 158;
  const body = H - top - ctrl;
  const panel: Box = { x: 0, y: H - ctrl, w: W, h: ctrl };
  if (look === 'place') return { them: { x: 0, y: top, w: 0, h: 0 }, me: { x: 0, y: top, w: W, h: body }, panel, wide };
  const first = look === 'over' ? 0.5 : look === 'hit' ? 0.36 : 0.64;
  const cut = Math.round(body * first);
  return { them: { x: 0, y: top, w: W, h: cut }, me: { x: 0, y: top + cut, w: W, h: body - cut }, panel, wide };
}
