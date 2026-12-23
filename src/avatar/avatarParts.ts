import { AVATAR_ITEMS, avatarItem, isFree, itemKey, type ItemPart } from '../../shared/avatar/items';

/**
 * The avatar is a handful of short codes, e.g. { kind: 'robot', eyes: 'star', ... }.
 * That's all that gets saved, and the server only accepts short codes and colours,
 * so no text or pictures can sneak in. Unknown codes fall back to the defaults.
 */

export const AVATAR_OPTIONS = {
  kind: ['kid', 'bear', 'cat', 'dog', 'panda', 'frog', 'pig', 'robot', 'alien', 'monster'],
  colour: [
    '#ffe0bd', '#f1c7a5', '#d9a57a', '#b57a4f', '#8d5a3b', '#5c3a24',
    '#2bb3a3', '#5b8def', '#9b6bff', '#ff8a5b', '#ffcf4a', '#7ed957', '#ff6fa8', '#a0a8c0',
    '#f7f7fb', '#e5484d', '#7fe3f5', '#3f4668',
  ],
  eyes: ['round', 'happy', 'sleepy', 'wink', 'star', 'big', 'lashes', 'heart', 'cool', 'brave'],
  mouth: ['smile', 'grin', 'open', 'tongue', 'smirk', 'fangs', 'kitty', 'gum'],
  top: ['none', 'short', 'curly', 'long', 'spiky', 'bob', 'afro', 'ponytail', 'pigtails', 'bun', 'mohawk', 'hijab', 'cap', 'beanie', 'crown', 'bow', 'antenna'],
  topColour: ['#3b2a20', '#7a4a26', '#e2b347', '#d2462e', '#1d1b3a', '#5b3cc4', '#2f9e44', '#ff6fa8', '#f5f5f5', '#2f7de1', '#17c3b2', '#ff8a1f'],
  extra: ['none', 'glasses', 'freckles', 'blush', 'headphones', 'plaster', 'paint'],
  bg: ['#2bb3a3', '#5b8def', '#9b6bff', '#ff8a5b', '#ffcf4a', '#7ed957', '#ff6fa8', '#1d1b3a', '#e5484d', '#7fe3f5', '#ffffff', '#3f4668'],
} as const;

/** The parts that hold a painted piece from shared/avatar/items.ts, or 'none'. (`kind` can hold one too.) */
export const PAINTED_PARTS = ['hat', 'face', 'neck', 'buddy', 'scene'] as const;
export type PaintedPart = (typeof PAINTED_PARTS)[number];

export type AvatarPart = keyof typeof AVATAR_OPTIONS;
export type Avatar = { [P in Exclude<AvatarPart, 'kind'>]: (typeof AVATAR_OPTIONS)[P][number] } & { kind: string } & Record<PaintedPart, string>;

export const DEFAULT_AVATAR: Avatar = {
  kind: 'kid',
  colour: '#f1c7a5',
  eyes: 'round',
  mouth: 'smile',
  top: 'short',
  topColour: '#3b2a20',
  extra: 'none',
  bg: '#2bb3a3',
  hat: 'none',
  face: 'none',
  neck: 'none',
  buddy: 'none',
  scene: 'none',
};

export const PART_LABELS: Record<AvatarPart | PaintedPart, string> = {
  kind: 'Character',
  colour: 'Colour',
  eyes: 'Eyes',
  mouth: 'Mouth',
  top: 'Hair or hat',
  topColour: 'Hair or hat colour',
  extra: 'Extras',
  bg: 'Background colour',
  hat: 'Hats',
  face: 'Face wear',
  neck: 'Neck wear',
  buddy: 'Pets',
  scene: 'Scenes',
};

const PARTS = Object.keys(AVATAR_OPTIONS) as AvatarPart[];

/** A painted character has its own face, so eyes, mouth, hair and colour don't show on it. */
export const isPainted = (kind: string) => avatarItem('kind', kind) !== undefined;

/** Turns whatever the database holds into a complete, safe avatar. */
export function normaliseAvatar(saved: unknown): Avatar {
  const result = { ...DEFAULT_AVATAR } as Record<string, string>;
  if (saved && typeof saved === 'object') {
    for (const part of PARTS) {
      const value = (saved as Record<string, unknown>)[part];
      if ((AVATAR_OPTIONS[part] as readonly unknown[]).includes(value) || (part === 'kind' && avatarItem('kind', value))) {
        result[part] = value as string;
      }
    }
    for (const part of PAINTED_PARTS) {
      const value = (saved as Record<string, unknown>)[part];
      if (avatarItem(part, value)) result[part] = value as string;
    }
  }
  return result as Avatar;
}

/** A made-up look from the free pieces, plus any locked ones in `owned` ("hat:wizard"). */
export function randomAvatar(random: () => number = Math.random, owned: ReadonlySet<string> = new Set()): Avatar {
  const pick = (options: readonly string[]) => options[Math.floor(random() * options.length)];
  const mine = (part: ItemPart) => AVATAR_ITEMS.filter((i) => i.part === part && (isFree(i) || owned.has(itemKey(i)))).map((i) => i.id);
  const result = {} as Record<string, string>;
  for (const part of PARTS) result[part] = pick(part === 'kind' ? [...AVATAR_OPTIONS.kind, ...mine('kind')] : AVATAR_OPTIONS[part]);
  // Not everything at once: each painted extra is worn about half the time.
  for (const part of PAINTED_PARTS) result[part] = random() < 0.45 ? pick(mine(part)) : 'none';
  return result as Avatar;
}

/**
 * The look of the hub pages, picked by each pupil on their profile. It is saved as one more short code in the avatar
 * ({"theme":"menu"}), which the server's avatar check already accepts, so it follows the pupil to any Chromebook.
 */
export const THEMES = [
  { id: 'tidy', label: 'Tidy school' },
  { id: 'menu', label: 'Game menu' },
  { id: 'soft', label: 'Soft and bright' },
] as const;
export type HubTheme = (typeof THEMES)[number]['id'];
export const DEFAULT_THEME: HubTheme = 'tidy';

/** The theme saved with an avatar: missing or unknown is the default (Tidy school). */
export function themeOf(saved: unknown): HubTheme {
  const value = saved && typeof saved === 'object' ? (saved as Record<string, unknown>).theme : undefined;
  return THEMES.some((t) => t.id === value) ? (value as HubTheme) : DEFAULT_THEME;
}

/**
 * What to save: the avatar's parts and the theme together. Saving replaces the whole avatar, so each save carries both
 * (saving the avatar keeps the theme, and saving the theme keeps the avatar).
 */
export function avatarToSave(avatar: Avatar, theme: HubTheme): Partial<Avatar> & { theme?: HubTheme } {
  const worn: Partial<Avatar> = { ...avatar };
  for (const part of PAINTED_PARTS) if (worn[part] === 'none') delete worn[part];
  return theme === DEFAULT_THEME ? worn : { ...worn, theme };
}
