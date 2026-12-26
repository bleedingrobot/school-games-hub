/** Two wrong tiles to mix in when a student builds a word: spellings that could make the same sounds. */
const LOOKALIKES: Record<string, string[]> = {
  igh: ['ie', 'y'], eigh: ['ai', 'ay'], aigh: ['ai', 'eigh'], augh: ['aw', 'or'], ough: ['ow', 'or'], ie: ['ee', 'igh'], ee: ['ea', 'ie'], ea: ['ee', 'ai'], ey: ['y', 'ay'],
  ai: ['ay', 'ei'], ay: ['ai', 'ey'], oa: ['ow', 'oe'], oe: ['oa', 'ow'], ow: ['ou', 'oa'], ou: ['ow', 'oo'], oo: ['ou', 'ew'], ew: ['ue', 'oo'], ue: ['ew', 'oo'],
  aw: ['au', 'or'], au: ['aw', 'or'], or: ['aw', 'ore'], ore: ['or', 'oar'], ar: ['er', 'or'], er: ['ur', 'ir'], ir: ['er', 'ur'], ur: ['er', 'ir'], air: ['are', 'ear'], are: ['air', 'ear'],
  ear: ['air', 'ere'], oy: ['oi', 'oe'], oi: ['oy', 'oe'], y: ['ee', 'i'], c: ['k', 's'], k: ['c', 'ck'], ck: ['k', 'c'], s: ['c', 'ss'], ss: ['s', 'c'], f: ['ph', 'ff'], ff: ['f', 'ph'], ph: ['f', 'v'],
  g: ['j', 'k'], j: ['g', 'dge'], kn: ['n', 'gn'], gn: ['n', 'kn'], wr: ['r', 'w'], mb: ['m', 'b'], sc: ['s', 'c'], wh: ['w', 'f'], tch: ['ch', 't'], dge: ['g', 'j'], ch: ['tch', 'sh'], sh: ['ch', 's'],
  tion: ['sion', 'shun'], sion: ['tion', 'cian'], cian: ['tion', 'sion'], le: ['el', 'al'], el: ['le', 'al'], al: ['le', 'el'], ous: ['us', 'ius'], able: ['ible', 'le'], ible: ['able', 'le'], ful: ['full', 'fel'],
  ed: ['d', 't'], ly: ['ley', 'li'], ment: ['mint', 'ent'], ness: ['nis', 'nes'], less: ['les', 'liss'], ture: ['cher', 'tur'], ing: ['in', 'eng'], ng: ['n', 'g'],
  a: ['e', 'u'], e: ['i', 'a'], i: ['e', 'y'], o: ['a', 'u'], u: ['o', 'a'], ā: ['a', 'ar'], ē: ['e', 'air'], ī: ['i', 'ee'], ō: ['o', 'or'], ū: ['u', 'oo'],
};
const twin = (part: string) => (/^([b-df-hj-np-tv-z])\1$/.test(part) ? part[0] : /^[b-df-hj-np-tv-z]$/.test(part) ? part + part : null);

export function tileDecoys(parts: string[]): string[] {
  const out: string[] = [];
  // The trickiest part of the word is usually its longest, so its look-alikes go in first.
  for (const part of [...parts].sort((a, b) => b.length - a.length)) {
    const single = twin(part);
    const options = LOOKALIKES[part.toLowerCase()] ?? (single ? [single] : []);
    const pick = options.find((d) => !parts.includes(d) && !out.includes(d)); // one from each part, so both aren't about the same sound
    if (pick && out.length < 2) out.push(pick);
  }
  return out;
}

/** The trickiest part of a word that can be hidden, and what to choose from: the part itself and one or two look-alikes. Null if there isn't one. */
export function hiddenPart(parts: string[]): { at: number; wrong: string[] } | null {
  let best: { at: number; wrong: string[] } | null = null;
  parts.forEach((part, at) => {
    if (part !== part.toLowerCase()) return; // a capital would give it away
    const single = twin(part);
    const wrong = [...new Set([...(LOOKALIKES[part] ?? []), ...(single ? [single] : [])])].filter((w) => w !== part).slice(0, 2);
    if (wrong.length > 0 && (!best || part.length > parts[best.at].length)) best = { at, wrong };
  });
  return best;
}
