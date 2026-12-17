// Ported from WYRDLOOM src/engine/iso.ts (MIT, (c) 2026 WYRDLOOM contributors; see shared/deepglow/WYRDLOOM-LICENSE.txt).
/**
 * Isometric maths for the screens. A tile is a 2:1 diamond. World (tx, ty) are tile coordinates (floats are fine: the hero and
 * critters stand between tile centres); screen (sx, sy) are pixels before the camera.
 *
 * Exports (keep stable): TILE_W, TILE_H, TileCoord, ScreenCoord, tileToScreen(tx, ty), screenToTile(sx, sy), roundTile(tx, ty),
 * tileDistance(a, b), depthFor(tx, ty)
 */

export const TILE_W = 64;
export const TILE_H = 32;

export interface TileCoord {
  tx: number;
  ty: number;
}

export interface ScreenCoord {
  sx: number;
  sy: number;
}

/** Tile (tx, ty) -> screen pixels. Origin (0,0) maps to (0,0); +tx is south-east, +ty is south-west. */
export function tileToScreen(tx: number, ty: number): ScreenCoord {
  return {
    sx: (tx - ty) * (TILE_W / 2),
    sy: (tx + ty) * (TILE_H / 2),
  };
}

/** Screen pixels -> fractional tile coordinates (round with roundTile). */
export function screenToTile(sx: number, sy: number): { tx: number; ty: number } {
  return {
    tx: sy / TILE_H + sx / TILE_W,
    ty: sy / TILE_H - sx / TILE_W,
  };
}

/** The nearest whole tile. */
export function roundTile(tx: number, ty: number): TileCoord {
  return { tx: Math.round(tx), ty: Math.round(ty) };
}

/** Manhattan distance in tiles. */
export function tileDistance(a: TileCoord, b: TileCoord): number {
  return Math.abs(a.tx - b.tx) + Math.abs(a.ty - b.ty);
}

/** Depth-sort key: higher is drawn on top. South (high tx + ty) draws over north. */
export function depthFor(tx: number, ty: number): number {
  return (tx + ty) * 1000;
}
