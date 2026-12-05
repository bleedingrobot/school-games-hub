/**
 * Holiday quest paintings (docs/holiday-art/config.json): for each quest a banner, the school picture the meter lights, and
 * a token (one per challenge, tinted on quests that tint). Only the addresses are bundled; a missing one is drawn instead.
 */
const FILES = import.meta.glob('./art/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

const find = (name: string) => FILES[`./art/${name}.webp`];

export const holidayBanner = (quest: string) => find(`${quest}-banner-800`) ?? find(`${quest}-banner`);
export const holidayScene = (quest: string) => find(`${quest}-scene`);
/** The quest's token: one painting per challenge (`<quest>-token-<game>`) or one for all (`<quest>-token`). */
export const holidayToken = (quest: string, game: string): string | undefined =>
  find(`${quest}-token-${game}`) ?? find(`${quest}-token-small`) ?? find(`${quest}-token`);
