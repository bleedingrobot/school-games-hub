/** Shape gap card: each tapped answer checked against its picture: the right choice is right and every other is wrong. */
type Check = (parts: string[], prompt: string, right: string, wrong: string[], figure?: unknown) => void;

type Fig = {
  kind?: string;
  way?: string;
  things?: (string | { at: string; emoji: string })[];
  thing?: string;
  sizes?: number[];
  turn?: number;
  left?: boolean;
  move?: string;
  pairs?: { type: string; tilt: number }[];
  solid?: string;
};

/** Exactly the right choice passes `is`; no wrong one does. */
function only(right: string, wrong: string[], is: (label: string) => boolean) {
  if (!is(right)) throw new Error(`${right} is not right`);
  const also = wrong.filter(is);
  if (also.length) throw new Error(`also right: ${also.join(', ')}`);
}
function need(figure: unknown, kind: string): Fig {
  const f = figure as Fig | undefined;
  if (f?.kind !== kind) throw new Error(`no ${kind} picture`);
  return f;
}
const emoji = (label: string) => label.split(' ')[0];

const whereUp: Check = (_p, prompt, right, wrong, figure) => {
  const f = need(figure, 'places');
  const m = /(above|below) the (\w+)/.exec(prompt);
  const ref = [right, ...wrong].find((l) => l.endsWith(` ${m?.[2]}`));
  const things = f.things as string[];
  const at = ref ? things.indexOf(emoji(ref)) : -1;
  if (!m || f.way !== 'up' || at !== 1) throw new Error('not asked about the middle one');
  only(right, wrong, (l) => {
    const i = things.indexOf(emoji(l));
    return i >= 0 && (m[1] === 'above' ? i < at : i > at);
  });
};

const whereBetween: Check = (_p, _prompt, right, wrong, figure) => {
  const f = need(figure, 'places');
  only(right, wrong, (l) => f.way === 'across' && (f.things as string[]).indexOf(emoji(l)) === 1);
};

const compare: Check = (_p, prompt, right, wrong, figure) => {
  const f = need(figure, 'compare');
  const sizes = f.sizes!;
  const best = /shortest/.test(prompt) ? Math.min(...sizes) : Math.max(...sizes);
  if (!prompt.includes(f.thing!)) throw new Error('wrong thing');
  only(right, wrong, (l) => sizes['ABCD'.indexOf(l)] === best);
};

const turned = (side: string): Check => (_p, prompt, right, wrong, figure) => {
  const f = need(figure, 'arrow-turn');
  if (!prompt.includes(`to the ${side}`) || !!f.left !== (side === 'left')) throw new Error('wrong way');
  const quarters: Record<string, number> = { 'quarter turn': 1, 'half turn': 2, 'three-quarter turn': 3, 'full turn': 4 };
  only(right, wrong, (l) => quarters[l] === f.turn);
};

const mapThings = (figure: unknown) => need(figure, 'map').things as { at: string; emoji: string }[];
const mapWhat: Check = (_p, prompt, right, wrong, figure) => {
  const at = /at ([A-D][1-4])\?/.exec(prompt)?.[1];
  only(right, wrong, (l) => mapThings(figure).some((t) => t.at === at && t.emoji === emoji(l)));
};
const mapWhere: Check = (_p, prompt, right, wrong, figure) => {
  const asked = /Where is the (\S+) /.exec(prompt)?.[1];
  only(right, wrong, (l) => mapThings(figure).some((t) => t.emoji === asked && t.at === l));
};

const moveName: Check = (_p, _prompt, right, wrong, figure) => {
  const f = need(figure, 'moved');
  only(right, wrong, (l) => l.split(' ')[0] === f.move);
};
const moveWord: Check = (parts, _prompt, right, wrong, figure) => {
  const f = need(figure, 'moved');
  const words: Record<string, string> = { flip: 'reflection', slide: 'translation', turn: 'rotation' };
  if (!parts[0].includes(` ${f.move} `)) throw new Error('the words and the picture differ');
  only(right, wrong, (l) => l === words[f.move!]);
};

const lineName: Check = (_p, _prompt, right, wrong, figure) => {
  const [pair] = need(figure, 'line-pairs').pairs!;
  const off = Math.abs(pair.tilt) % 90;
  if (off < 15 || off > 75) throw new Error('nearly flat or upright');
  only(right, wrong, (l) => l === pair.type);
};
const lineWhich: Check = (_p, prompt, right, wrong, figure) => {
  const pairs = need(figure, 'line-pairs').pairs!;
  const want = /has (\w+) lines/.exec(prompt)?.[1];
  only(right, wrong, (l) => pairs['ABCD'.indexOf(l)]?.type === want);
};

const netWhich: Check = (_p, _prompt, right, wrong, figure) => {
  const solid = need(figure, 'net').solid!.replace('-', ' ');
  // A cube is also a cuboid.
  only(right, wrong, (l) => l === solid || (solid === 'cube' && l === 'cuboid'));
};

export const PICK_CHECKS: Record<string, Check> = {
  'whereis:up': whereUp,
  'whereis:between': whereBetween,
  'cmplen:pencil': compare,
  'cmplen:tower': compare,
  'turnsz:right': turned('right'),
  'turnsz:left': turned('left'),
  'mapgr:what': mapWhat,
  'mapgr:where': mapWhere,
  'flipst:name': moveName,
  'flipst:word': moveWord,
  'linepr:name': lineName,
  'linepr:which': lineWhich,
  'nets:which': netWhich,
};
