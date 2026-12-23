/**
 * Every avatar piece on one page, to check how each sits on a head (docs/AVATAR-PLAN.md): `PREVIEW=avatar npx vite --config
 * vite.game-preview.config.ts`. ?part=hat shows one kind of piece, ?size=44 the small sizes, ?on=owl on that character.
 */
import { createRoot } from 'react-dom/client';
import { AVATAR_ITEMS } from '../../shared/avatar/items';
import { AvatarImage } from '../../src/avatar/AvatarImage';
import { AVATAR_OPTIONS, DEFAULT_AVATAR } from '../../src/avatar/avatarParts';

const params = new URLSearchParams(location.search);
const size = Number(params.get('size') ?? 120);
const part = params.get('part');
const on = (params.get('on') ?? 'kid,owl').split(',');
const heads = [...AVATAR_OPTIONS.kind, ...AVATAR_ITEMS.filter((i) => i.part === 'kind').map((i) => i.id)];

const looks: [string, object][] = [];
if (part === 'drawn') {
  for (const p of ['eyes', 'mouth', 'top', 'extra'] as const) for (const v of AVATAR_OPTIONS[p]) looks.push([v, { ...DEFAULT_AVATAR, [p]: v }]);
} else if (part === 'dressed') {
  const extra = Object.fromEntries([...params].filter(([k]) => ['hat', 'face', 'neck', 'buddy', 'scene', 'top', 'bg'].includes(k)));
  for (const kind of heads) looks.push([kind, { ...DEFAULT_AVATAR, kind, ...extra }]);
} else if (part === 'kind') {
  for (const kind of heads) looks.push([kind, { ...DEFAULT_AVATAR, kind }]);
} else {
  for (const i of AVATAR_ITEMS) if (i.part !== 'kind' && (!part || i.part === part)) for (const kind of on) looks.push([i.id, { ...DEFAULT_AVATAR, kind, [i.part]: i.id }]);
}

createRoot(document.getElementById('root')!).render(
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, fontFamily: 'sans-serif', fontSize: 12, textAlign: 'center' }}>
    {looks.map(([name, look], n) => (
      <div key={n}>
        <AvatarImage avatar={look} size={size} />
        <div>{name}</div>
      </div>
    ))}
  </div>,
);
