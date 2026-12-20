/**
 * Thrill Park's painted pictures (docs/THRILL-ART-PLAN.md), found by name under art/paint/. Until a picture is painted the game
 * draws its stand-in (Kiri is an SVG).
 */
const FILES = import.meta.glob('./art/paint/**/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export const artUrl = (path: string): string | undefined => FILES[`./art/paint/${path}.webp`];
