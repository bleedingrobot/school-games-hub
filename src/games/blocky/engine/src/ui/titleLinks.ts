import type { Rect } from './selectLayout';

/**
 * The title screen's links (specs/028-opening-first research.md R7, data-model.md `Title link`,
 * `Link press`): a link opens when a press that started on it is released on it by the same pointer.
 * No Phaser here: unit-tested in tests/ui/titleLinks.test.ts.
 */

export interface TitleLink {
  readonly text: string;
  /** Opened exactly as written. */
  readonly url: string;
}

/** In the order of the layout's `footer.links`. */
// Games Hub: no links out of the game for pupils (the credit is in the hub's How to play).
export const TITLE_LINKS: readonly TitleLink[] = [];

/** A press that started on link `index`, waiting for its release. */
export interface LinkPress {
  readonly pointerId: number;
  readonly index: number;
}

/** The press that starts at (x, y) when that is on a link, else null. */
export function pressLink(
  links: readonly Rect[],
  pointerId: number,
  x: number,
  y: number,
): LinkPress | null {
  const index = links.findIndex(
    (r) => x >= r.x && x < r.x + r.width && y >= r.y && y < r.y + r.height,
  );
  return index < 0 || TITLE_LINKS[index] === undefined ? null : { pointerId, index };
}

/** The address to open when `pointerId` is released at (x, y), or null when nothing opens. */
export function releaseLink(
  press: LinkPress | null,
  links: readonly Rect[],
  pointerId: number,
  x: number,
  y: number,
  canceled: boolean,
): string | null {
  if (press === null || canceled || press.pointerId !== pointerId) return null;
  if (pressLink(links, pointerId, x, y)?.index !== press.index) return null;
  return TITLE_LINKS[press.index]?.url ?? null;
}
