import { readFileSync } from 'node:fs';
import { it } from 'vitest';
import { randomFromSeed } from '../shared/space/random';
import { helpCardsFor } from '../shared/maths/help';
import { LADDER, questionForKey } from '../shared/maths/ladder';
it('m', () => {
  const ids = readFileSync('/tmp/y13.txt', 'utf8').trim().split(',');
  const fam = new Map<string, string[]>();
  for (const s of LADDER.filter((s) => ids.includes(s.id))) for (const k of s.keys) {
    const f = s.id + ' ' + k.replace(/[:].*$/, '') + ':' + (k.split(':')[1] ?? '').replace(/[\d+\-x/].*$/, '');
    for (let i = 0; i < 3; i++) {
      const q = questionForKey(k, i, randomFromSeed('m' + k + i)) as any; if (!q) continue;
      const cards = helpCardsFor(q); const at = cards.findIndex((c) => c.material);
      const r = at < 0 ? '-' : `${cards[at].material!.kind}@${at}${cards[at].kind === 'base-ten' || cards[at].kind === 'hundreds-board' ? '' : '(join)'}`;
      if (!fam.has(f)) fam.set(f, []); const l = fam.get(f)!; if (!l.includes(r)) l.push(r);
    }
  }
  for (const [f, l] of fam) console.log('M', f, l.join(' '));
});
