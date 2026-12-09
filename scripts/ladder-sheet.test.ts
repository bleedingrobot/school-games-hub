/**
 * The question sheet (docs/game-guide/ladder-skills.md, step 5): every question type of some ladder skills written out as a
 * pupil meets it (prompt, sum, choices, read-aloud words, the Help me cards and the picture), so the wording can be read in
 * one go before merging. Most fixes after the Year 5-6 builds were wording only a person reading the question would catch
 * ("P(red) = ?", "Face north, half turn: ?", carrying in the "easy" ones).
 *
 *   npm run ladder:sheet                      the skills not in shared/maths/ladder-lock.json yet (a new build)
 *   LADDER_SHEET=perimeter,angle-types npm run ladder:sheet
 *
 * Writes ladder-sheet.md (or LADDER_SHEET_OUT). Does nothing in a normal test run. In scripts/ so it isn't in the test budget.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { it } from 'vitest';
import { randomFromSeed } from '../shared/space/random';
import { helpCardsFor } from '../shared/maths/help';
import { LADDER, questionForKey } from '../shared/maths/ladder';
import { pictureFor } from '../shared/maths/pictures';
import { SLOW_KEYS } from '../shared/maths/slow';
import { UNTIMED_SKILLS } from '../shared/maths/untimed';

const ROLLS = 3;

it.skipIf(!process.env.LADDER_SHEET_RUN)('writes the question sheet', () => {
  const asked = (process.env.LADDER_SHEET ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  const locked = new Set<string>(JSON.parse(readFileSync(resolve(__dirname, '../shared/maths/ladder-lock.json'), 'utf8')).skills.map((s: { id: string }) => s.id));
  const skills = asked.length ? LADDER.filter((s) => asked.includes(s.id)) : LADDER.filter((s) => !locked.has(s.id));
  const missing = asked.filter((id) => !LADDER.some((s) => s.id === id));
  const out: string[] = [`# Question sheet (${new Date().toISOString().slice(0, 10)})`, ''];
  if (missing.length) out.push(`Not on the ladder: ${missing.join(', ')}`, '');
  if (!skills.length) out.push('No skills to show (every skill is in the lock; name some with LADDER_SHEET=a,b).');
  for (const s of skills) {
    const at = LADDER.indexOf(s);
    out.push(`## ${s.label} (\`${s.id}\`)`, '');
    out.push(`After \`${LADDER[at - 1]?.id ?? '(bottom)'}\` · ${s.year ? `Year ${s.year}` : 'no year'} · ${s.inAuto === false ? 'beside the ladder' : 'on auto'} · ${UNTIMED_SKILLS.includes(s.id) ? 'untimed' : 'timed'} · ${s.keys.length} question types`, '');
    for (const key of s.keys.slice(0, 40)) {
      out.push(`### \`${key}\`${SLOW_KEYS.has(key) ? ' (two-step, 12 s)' : ''}`);
      const random = randomFromSeed(`sheet:${key}`);
      for (let i = 0; i < ROLLS; i++) {
        const q = questionForKey(key, i, random);
        if (!q) {
          out.push('- **No question made**');
          break;
        }
        const answer = q.choiceLabels && q.choices ? q.choiceLabels[q.choices.indexOf(q.answer)] : String(q.answer);
        out.push(`- ${q.prompt ? `*${q.prompt}* · ` : ''}**${q.parts.join(' ')}** → ${answer}${q.choiceLabels ? ` (choices: ${q.choiceLabels.join(' | ')})` : ''}`);
        if (q.spoken) out.push(`  - says: "${q.spoken}"`);
        if (i > 0) continue;
        const picture = pictureFor(q);
        const figure = (q as { figure?: { kind?: string } }).figure;
        if (figure?.kind || picture) out.push(`  - picture: ${[figure?.kind && `figure ${figure.kind}`, picture && `help picture ${picture.kind}`].filter(Boolean).join(', ')}`);
        const cards = helpCardsFor(q);
        if (!cards.length) out.push('  - **No Help me card**');
        for (const c of cards) out.push(`  - Help me, ${c.title}${c.material ? ` [drawn: ${c.material.kind}]` : ''}: ${c.steps.join(' / ')}${c.show ? ` → Show me: ${c.show.join(' ')}` : ''}`);
      }
      out.push('');
    }
    if (s.keys.length > 40) out.push(`(${s.keys.length - 40} more types not shown)`, '');
  }
  const file = process.env.LADDER_SHEET_OUT ?? resolve(__dirname, '../ladder-sheet.md');
  writeFileSync(file, out.join('\n'));
  console.log(`Question sheet: ${file} (${skills.length} skills)`);
});
