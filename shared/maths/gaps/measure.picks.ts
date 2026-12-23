/** Gap skills, measure card: each pick type's right choice checked right and every wrong one wrong, from the screen alone. */
type Check = (parts: string[], prompt: string, right: string, wrong: string[], figure?: unknown) => void;

const cents = (text: string) => Math.round(Number(text.replace('$', '')) * 100);

const enough: Check = (_parts, prompt, right, wrong) => {
  const m = /have (\$\d+)\. .* costs (\$[\d.]+)\. Can you buy (\d+) /.exec(prompt);
  if (!m) throw new Error(`prompt says ${prompt}`);
  const left = cents(m[1]) - Number(m[3]) * cents(m[2]);
  const holds = (label: string) => {
    const c = /^(Yes|No), (\$[\d.]+) (left|short)$/.exec(label);
    if (!c) throw new Error(`choice ${label}`);
    return c[1] === 'Yes' ? c[3] === 'left' && cents(c[2]) === left : c[3] === 'short' && cents(c[2]) === -left;
  };
  if (!holds(right) || wrong.some(holds)) throw new Error(`${right} or ${wrong.join(' / ')} against ${left}c`);
};

/** A measure in grams, millimetres or millilitres. */
const SIZE: Record<string, [string, number]> = { g: ['heavy', 1], kg: ['heavy', 1000], mm: ['long', 1], cm: ['long', 10], m: ['long', 1000], km: ['long', 1_000_000], mL: ['holds', 1], L: ['holds', 1000] };
const size = (label: string): [string, number] => {
  const m = /^([\d\s]+) (\w+)$/.exec(label);
  if (!m || !SIZE[m[2]]) throw new Error(`choice ${label}`);
  return [SIZE[m[2]][0], Number(m[1].replace(/\s/g, '')) * SIZE[m[2]][1]];
};
/** What each thing really measures, from smallest to biggest believable (g, mm or mL). */
const REAL: [RegExp, string, number, number][] = [
  [/bottle of milk/, 'heavy', 900, 1200],
  [/an apple/, 'heavy', 70, 300],
  [/paper clip/, 'heavy', 0.3, 3],
  [/child aged 10/, 'heavy', 25_000, 55_000],
  [/heavy is a car/, 'heavy', 800_000, 2_500_000],
  [/loaf of bread/, 'heavy', 400, 1000],
  [/pet cat/, 'heavy', 2500, 8000],
  [/new pencil/, 'long', 150, 200],
  [/classroom door/, 'long', 1900, 2500],
  [/fingernail/, 'long', 6, 15],
  [/rugby field/, 'long', 90_000, 130_000],
  [/grown-up/, 'long', 1500, 2000],
  [/long is a car/, 'long', 3000, 5500],
  [/thick is a coin/, 'long', 1, 4],
  [/teaspoon/, 'holds', 4, 7],
  [/drinking glass/, 'holds', 150, 500],
  [/a bath/, 'holds', 80_000, 300_000],
  [/a bucket/, 'holds', 5000, 20_000],
  [/can of soft drink/, 'holds', 250, 450],
];

const about: Check = (_parts, prompt, right, wrong) => {
  const real = REAL.find(([re]) => re.test(prompt));
  if (!real) throw new Error(`no real size for ${prompt}`);
  const [, kind, lo, hi] = real;
  const fits = (label: string) => {
    const [k, v] = size(label);
    return k === kind && v >= lo && v <= hi;
  };
  if (!fits(right) || wrong.some(fits)) throw new Error(`${prompt} ${right} / ${wrong.join(' / ')}`);
};

const UNITS: [RegExp, string][] = [
  [/classroom|swimming pool/, 'metres'],
  [/pencil|a book/, 'centimetres'],
  [/coin|an ant/, 'millimetres'],
  [/Wellington|river/, 'kilometres'],
  [/potatoes|big dog/, 'kilograms'],
  [/a letter|slice of bread/, 'grams'],
  [/a bath|petrol/, 'litres'],
  [/medicine|small cup/, 'millilitres'],
];

const unit: Check = (_parts, prompt, right, wrong) => {
  const found = UNITS.find(([re]) => re.test(prompt));
  if (!found || right !== found[1] || wrong.includes(found[1])) throw new Error(`${prompt} ${right} / ${wrong.join(' / ')}`);
};

const triangle: Check = (_parts, prompt, right, wrong) => {
  const want = /3 sides are the same|angles are 60/.test(prompt)
    ? 'equilateral'
    : /Only 2/.test(prompt)
      ? 'isosceles'
      : /different lengths|No two sides/.test(prompt)
        ? 'scalene'
        : /square corner|90°/.test(prompt)
          ? 'right-angled'
          : '';
  if (right !== want || wrong.includes(want)) throw new Error(`${prompt} ${right} / ${wrong.join(' / ')}`);
};

export const PICK_CHECKS: Record<string, Check> = { 'mony6:enough': enough, 'sense:about': about, 'sense:unit': unit, 'tritype:name': triangle };
