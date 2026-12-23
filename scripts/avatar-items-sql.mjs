// The avatar maker's pieces as SQL rows, from shared/avatar/items.ts (docs/AVATAR-PLAN.md). Paste the output into a new
// migration after changing the list; src/avatar/avatarParts.test.ts fails while the newest migration's copy is out of date.
//   node scripts/avatar-items-sql.mjs
import { AVATAR_ITEMS } from '../shared/avatar/items.ts';

const q = (v) => (v === undefined ? 'null' : `'${v}'`);
console.log(AVATAR_ITEMS.map((i) => `  ('${i.part}', '${i.id}', '${i.need.by}', ${i.need.n ?? 'null'}, ${q(i.need.id)})`).join(',\n'));
