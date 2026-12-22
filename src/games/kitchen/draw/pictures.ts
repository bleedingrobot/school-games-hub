/** Food and chefs as little pictures for the menus and tickets: drawn once each and kept. */
import type { Seat } from '../../../../shared/duo/types';
import { drawChef } from './chef';
import { drawFood, type Ctx } from './food';

const kept = new Map<string, string>();
function picture(key: string, draw: (c: Ctx) => void): string {
  const had = kept.get(key);
  if (had !== undefined) return had;
  const el = document.createElement('canvas');
  el.width = el.height = 160;
  const c = el.getContext('2d');
  if (c) draw(c);
  const url = c ? el.toDataURL() : '';
  kept.set(key, url);
  return url;
}
/** A raw or chopped food, a cooked one, a whole meal on its plate (`@…`), or a tool's sign. */
export const foodPicture = (item: string) => picture(item, (c) => {
  c.translate(80, 80);
  c.scale(146, 146);
  drawFood(c, item);
});
export const chefPicture = (seat: Seat, hat: number) => picture(`chef${seat}:${hat}`, (c) => {
  c.translate(80, 146);
  c.scale(92, 92);
  drawChef(c, { seat, hat, d: 2, step: null, hold: false, busy: false, t: 0.5, happy: true });
});
