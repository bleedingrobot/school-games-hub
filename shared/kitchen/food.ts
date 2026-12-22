/**
 * What can be cooked in Kitchen Sync (docs/KITCHEN-PLAN.md). Food is written as short codes so a picture of the whole kitchen is
 * small to send: `to` a tomato, `to+` chopped, `pa*` cooked, `TS` a finished dish from a pot, `xx` burnt. A plate is `@` and
 * then what is on it: `@le+,to+`.
 */
export const FOOD: Readonly<Record<string, string>> = {
  le: 'lettuce', to: 'tomato', cu: 'cucumber', bu: 'bun', pa: 'burger patty', ch: 'cheese', on: 'onion', br: 'bread', mi: 'milk', co: 'chocolate',
  po: 'potato', ca: 'carrot', ku: 'kūmara', fi: 'fish', st: 'strawberry', ba: 'banana', pi: 'pineapple', ri: 'rice', no: 'seaweed', du: 'pizza dough',
  mu: 'mushroom', fl: 'flour', eg: 'egg', ki: 'kiwifruit',
  bc: 'chocolate cake mix', bk: 'carrot cake mix', bp: 'pancake mix', bm: 'pavlova mix',
};
export const CHOPS: ReadonlySet<string> = new Set(['le', 'to', 'cu', 'ch', 'on', 'co', 'po', 'ca', 'ku', 'fi', 'st', 'ba', 'pi', 'mu', 'ki']);
export const BURNT = 'xx';

/** Things that cook, by their letter on the map. */
export type Tool = 'S' | 'O' | 'V' | 'M';
export const TOOLS: Readonly<Record<Tool, string>> = { S: 'frying pan', O: 'pot', V: 'oven', M: 'mixer' };
export const isTool = (c: string): c is Tool => c === 'S' || c === 'O' || c === 'V' || c === 'M';

export interface Combo { tool: Tool; in: readonly string[]; out: string; ms: number }
export const COMBOS: readonly Combo[] = [
  { tool: 'S', in: ['pa'], out: 'pa*', ms: 6000 },
  { tool: 'S', in: ['fi+'], out: 'fi*', ms: 5000 },
  { tool: 'S', in: ['br', 'ch+'], out: 'TO', ms: 6000 },
  { tool: 'S', in: ['bp'], out: 'PC', ms: 5000 },
  { tool: 'O', in: ['to+', 'to+'], out: 'TS', ms: 8000 },
  { tool: 'O', in: ['ku+', 'ku+', 'on+'], out: 'KS', ms: 8000 },
  { tool: 'O', in: ['po+', 'ca+', 'on+'], out: 'SW', ms: 9000 },
  { tool: 'O', in: ['mi', 'co+'], out: 'HC', ms: 6000 },
  { tool: 'O', in: ['po+'], out: 'po*', ms: 6000 },
  { tool: 'O', in: ['ri'], out: 'ri*', ms: 6000 },
  { tool: 'M', in: ['st+', 'ba+', 'mi'], out: 'SM', ms: 3500 },
  { tool: 'M', in: ['pi+', 'ba+', 'mi'], out: 'PS', ms: 3500 },
  { tool: 'M', in: ['fl', 'eg', 'mi'], out: 'bp', ms: 3000 },
  { tool: 'M', in: ['fl', 'eg', 'co+'], out: 'bc', ms: 3000 },
  { tool: 'M', in: ['fl', 'eg', 'ca+'], out: 'bk', ms: 3000 },
  { tool: 'M', in: ['eg', 'eg'], out: 'bm', ms: 3000 },
  { tool: 'V', in: ['du', 'to+', 'ch+'], out: 'PZ', ms: 8000 },
  { tool: 'V', in: ['du', 'to+', 'mu+'], out: 'PM', ms: 8000 },
  { tool: 'V', in: ['bc'], out: 'CC', ms: 8000 },
  { tool: 'V', in: ['bk'], out: 'KC', ms: 8000 },
  { tool: 'V', in: ['bm'], out: 'PV', ms: 8000 },
];

export interface Recipe { name: string; needs: readonly string[]; points: number }
export const RECIPES = {
  salad: { name: 'Garden salad', needs: ['le+', 'to+'], points: 40 },
  bigsalad: { name: 'Big salad', needs: ['le+', 'to+', 'cu+'], points: 60 },
  burger: { name: 'Burger', needs: ['bu', 'pa*'], points: 50 },
  cheeseburger: { name: 'Cheeseburger', needs: ['bu', 'pa*', 'ch+'], points: 70 },
  tomsoup: { name: 'Tomato soup', needs: ['TS'], points: 60 },
  cocoa: { name: 'Hot chocolate', needs: ['HC'], points: 50 },
  toastie: { name: 'Cheese toastie', needs: ['TO'], points: 60 },
  stew: { name: 'Hearty stew', needs: ['SW'], points: 80 },
  kumsoup: { name: 'Kūmara soup', needs: ['KS'], points: 80 },
  fruitcup: { name: 'Fruit cup', needs: ['st+', 'pi+'], points: 40 },
  fishchips: { name: 'Fish and chips', needs: ['fi*', 'po*'], points: 90 },
  smoothie: { name: 'Berry smoothie', needs: ['SM'], points: 80 },
  pinesmoothie: { name: 'Pineapple smoothie', needs: ['PS'], points: 80 },
  fishburger: { name: 'Fish burger', needs: ['bu', 'fi*', 'le+'], points: 100 },
  sushi: { name: 'Fish sushi', needs: ['ri*', 'fi+', 'no'], points: 90 },
  vegsushi: { name: 'Cucumber sushi', needs: ['ri*', 'cu+', 'no'], points: 90 },
  ricebowl: { name: 'Rice bowl', needs: ['ri*', 'fi*', 'cu+'], points: 110 },
  pizza: { name: 'Cheese pizza', needs: ['PZ'], points: 90 },
  mushpizza: { name: 'Mushroom pizza', needs: ['PM'], points: 90 },
  pancakes: { name: 'Pancakes', needs: ['PC', 'st+'], points: 110 },
  choccake: { name: 'Chocolate cake', needs: ['CC'], points: 110 },
  carrotcake: { name: 'Carrot cake', needs: ['KC'], points: 110 },
  pavlova: { name: 'Pavlova', needs: ['PV', 'ki+', 'st+'], points: 130 },
} as const satisfies Record<string, Recipe>;
export type RecipeId = keyof typeof RECIPES;

export const isPlate = (item: string) => item[0] === '@';
export const onPlate = (item: string): string[] => (item.length > 1 ? item.slice(1).split(',') : []);
export const plateOf = (things: readonly string[]) => `@${[...things].sort().join(',')}`;
/** A finished dish (or a cake) that only comes out of a pot or an oven onto a plate. */
export const needsPlate = (item: string) => /^[A-Z]/.test(item);
export const chopped = (item: string) => (CHOPS.has(item) ? `${item}+` : null);

/** `all` without `some` (each once), or null if it isn't all there. */
export function without(all: readonly string[], some: readonly string[]): string[] | null {
  const left = [...all];
  for (const x of some) {
    const i = left.indexOf(x);
    if (i < 0) return null;
    left.splice(i, 1);
  }
  return left;
}
/** Can these go on one plate for something on the menu? */
export const fits = (menu: readonly RecipeId[], things: readonly string[]) => menu.some((r) => without(RECIPES[r].needs, things));
export const orderFor = (menu: readonly RecipeId[], things: readonly string[]) => menu.find((r) => without(RECIPES[r].needs, things)?.length === 0);

/** What a menu's combos can be: only what leads to something on it. */
const combosOf = new Map<string, readonly Combo[]>();
export function combosFor(menu: readonly RecipeId[]): readonly Combo[] {
  const key = menu.join();
  const had = combosOf.get(key);
  if (had) return had;
  const want = new Set<string>(menu.flatMap((r) => RECIPES[r].needs));
  const out: Combo[] = [];
  for (let more = true; more;) {
    more = false;
    for (const c of COMBOS) {
      if (!want.has(c.out) || out.includes(c)) continue;
      out.push(c);
      c.in.forEach((x) => want.add(x));
      more = true;
    }
  }
  combosOf.set(key, out);
  return out;
}
/** Everything a recipe starts from, in the order a ticket shows it: raw things with how each is made ready. */
export function stepsOf(r: RecipeId): { raw: string; chop: boolean; tools: Tool[] }[] {
  const go = (tok: string, tools: Tool[]): { raw: string; chop: boolean; tools: Tool[] }[] => {
    const c = COMBOS.find((x) => x.out === tok);
    if (c) return c.in.flatMap((x) => go(x, [c.tool, ...tools]));
    return [{ raw: tok.replace('+', ''), chop: tok.endsWith('+'), tools }];
  };
  return RECIPES[r].needs.flatMap((n) => go(n, []));
}
