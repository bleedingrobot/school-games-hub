/**
 * Sky Isles' islands (docs/plans/isles-expansions/PLAN.md, James 16 Dec 2026): Sky Isle and eight more. Every island
 * has the same rules and prices; only the names and pictures change. Finishing an island's landmark (4 stages, the
 * `lighthouse` count in the engine) lets the pupil pick one more island to sail to; islands already reached are kept
 * and can be sailed back to any time.
 */
import type { DecorationId, PlotKind } from './config';

export const THEMES = ['sky', 'frost', 'shore', 'ember', 'ngahere', 'matariki', 'oasis', 'coral', 'candy'] as const;
export type ThemeId = (typeof THEMES)[number];
export const isTheme = (v: unknown): v is ThemeId => THEMES.includes(v as ThemeId);

export interface Theme {
  id: ThemeId;
  /** The island's name, e.g. "Frost Isle". */
  name: string;
  /** One line for the "new island" card, in words a 9-year-old reads easily. */
  line: string;
  /** The landmark (4 stages, built at Grand Isle) and what "finished" looks like. */
  landmark: string;
  done: string;
  /** "lit", "raised", "hatched" ... for "Your Sky Lighthouse is lit!" */
  doneWord: string;
  buildings: Record<PlotKind, string>;
  decorations: Record<DecorationId, string>;
  /** Stand-in look until the island's own pictures are painted: a CSS filter on Sky Isle's pictures and a background. */
  filter: string;
  sky: string;
}

const SKY_BUILDINGS: Record<PlotKind, string> = { farm: 'Farm', mine: 'Mine', dock: 'Dock', house: 'House', workshop: 'Workshop', library: 'Library' };
const SKY_DECOR: Record<DecorationId, string> = {
  flowers: 'Flower beds', bench: 'Picnic bench', lantern: 'Stone lantern', cherry: 'Cherry blossom tree', chimes: 'Wind chimes',
  bridge: 'Little bridge', fountain: 'Fountain', balloon: 'Hot-air balloon', rainbow: 'Rainbow arch', flags: 'Sail flags',
  arch: 'Welcome arch', telescope: 'Star telescope',
};
const decor = (names: string[]): Record<DecorationId, string> =>
  Object.fromEntries((Object.keys(SKY_DECOR) as DecorationId[]).map((id, i) => [id, names[i]])) as Record<DecorationId, string>;
const buildings = (names: string[]): Record<PlotKind, string> =>
  Object.fromEntries((Object.keys(SKY_BUILDINGS) as PlotKind[]).map((id, i) => [id, names[i]])) as Record<PlotKind, string>;

export const THEME: Record<ThemeId, Theme> = {
  sky: {
    id: 'sky', name: 'Sky Isle', line: 'Green meadows, cottages and windmills in the clouds.',
    landmark: 'Sky Lighthouse', done: 'Your Sky Lighthouse is lit!', doneWord: 'lit',
    buildings: SKY_BUILDINGS, decorations: SKY_DECOR, filter: 'none', sky: 'linear-gradient(#bfe3ff, #fdf6e3)',
  },
  frost: {
    id: 'frost', name: 'Frost Isle', line: 'Snow, igloos and the northern lights.',
    landmark: 'Aurora Beacon', done: 'Your Aurora Beacon lights up the sky!', doneWord: 'glowing',
    buildings: buildings(['Snow greenhouse', 'Ice crystal mine', 'Iceberg dock', 'Igloo', 'Snow windmill', 'Frost library']),
    decorations: decor(['Snowman', 'Ice bench', 'Icicle lantern', 'Snowy pine', 'Ice chimes', 'Frozen bridge', 'Frozen fountain', 'Aurora balloon', 'Northern-lights arch', 'Penguin flags', 'Snow arch', 'Aurora telescope']),
    filter: 'saturate(0.5) hue-rotate(170deg) brightness(1.15)', sky: 'linear-gradient(#cfe8ff, #eef7ff)',
  },
  shore: {
    id: 'shore', name: 'Sunny Shores', line: 'Golden sand, rock pools and a beach bach.',
    landmark: 'Great Sandcastle', done: 'The flag flies on your Great Sandcastle!', doneWord: 'finished',
    buildings: buildings(['Fruit grove', 'Pearl cave', 'Surf jetty', 'Bach', 'Surfboard shed', 'Shell library']),
    decorations: decor(['Sandcastle', 'Beach umbrella', 'Shell lantern', 'Pōhutukawa tree', 'Shell chimes', 'Driftwood bridge', 'Rock pool', 'Giant kite', 'Whale-spout arch', 'Beach bunting', 'Surfboard arch', 'Spyglass']),
    filter: 'sepia(0.45) saturate(1.3) brightness(1.08)', sky: 'linear-gradient(#8fd8f0, #fff1c4)',
  },
  ember: {
    id: 'ember', name: 'Ember Isle', line: 'Black rock, glowing lava and steam.',
    landmark: 'Phoenix Nest', done: 'Your phoenix has hatched!', doneWord: 'hatched',
    buildings: buildings(['Hot-spring garden', 'Obsidian mine', 'Basalt dock', 'Stone hut', 'Lava forge', 'Ember observatory']),
    decorations: decor(['Glowing rocks', 'Stone bench', 'Lava lantern', 'Fire-flower bush', 'Obsidian chimes', 'Stone bridge', 'Geyser', 'Steam balloon', 'Lava-glow arch', 'Ember flags', 'Basalt gate', 'Lava telescope']),
    filter: 'sepia(0.6) hue-rotate(-30deg) saturate(1.6) brightness(0.85)', sky: 'linear-gradient(#ffb38a, #5a2d2d)',
  },
  ngahere: {
    id: 'ngahere', name: 'Ngahere Isle', line: 'Giant kauri, ferns, tūī and kererū.',
    landmark: 'Singing Tree', done: 'Your Singing Tree is in bloom!', doneWord: 'blooming',
    buildings: buildings(['Kūmara garden', 'Glow-worm cave', 'River landing', 'Treehouse', 'Water-wheel mill', 'Treetop library']),
    decorations: decor(['Ferns', 'Log bench', 'Glow-worm lantern', 'Kauri sapling', 'Tūī feeder', 'Rope bridge', 'Waterfall', 'Kererū nest', 'Fern arch', 'Leaf flags', 'Fern gateway', 'Canopy lookout']),
    filter: 'saturate(1.4) hue-rotate(15deg) brightness(0.92)', sky: 'linear-gradient(#cde8c8, #7fae86)',
  },
  matariki: {
    id: 'matariki', name: 'Matariki Isle', line: 'Stars, moonlight and glowing mushrooms.',
    landmark: 'Star Kite', done: 'Your Star Kite flies and the nine stars shine!', doneWord: 'flying',
    buildings: buildings(['Moon garden', 'Star crystal mine', 'Moonbeam dock', 'Lantern house', 'Star workshop', 'Stargazer library']),
    decorations: decor(['Glowing mushrooms', 'Moon bench', 'Paper lantern', 'Glowing tree', 'Star chimes', 'Moonbeam bridge', 'Wishing well', 'Ruru perch', 'Star arch', 'Star flags', 'Lantern gate', 'Star telescope']),
    filter: 'hue-rotate(200deg) saturate(0.8) brightness(0.75)', sky: 'linear-gradient(#0d1b3d, #2e3f7a)',
  },
  oasis: {
    id: 'oasis', name: 'Oasis Isle', line: 'Sand dunes, palm trees and a cool blue pool.',
    landmark: 'Sun Fountain', done: 'Your Sun Fountain bursts into life!', doneWord: 'flowing',
    buildings: buildings(['Date-palm garden', 'Sandstone quarry', 'Oasis dock', 'Sandstone house', 'Sun workshop', 'Dome library']),
    decorations: decor(['Cactus pots', 'Rug and cushions', 'Brass lantern', 'Palm tree', 'Bell chimes', 'Stone bridge', 'Oasis pool', 'Flying carpet', 'Sun arch', 'Silk flags', 'Palm gate', 'Sundial']),
    filter: 'sepia(0.7) saturate(1.5) hue-rotate(-10deg)', sky: 'linear-gradient(#ffd98a, #fff4d6)',
  },
  coral: {
    id: 'coral', name: 'Coral Isle', line: 'Coral, bubbles and a sunken pearl palace.',
    landmark: 'Pearl Palace', done: 'Your Pearl Palace opens on a glowing pearl!', doneWord: 'open',
    buildings: buildings(['Kelp farm', 'Pearl mine', 'Submarine dock', 'Bubble house', 'Coral workshop', 'Shell library']),
    decorations: decor(['Sea anemones', 'Clam bench', 'Jellyfish lantern', 'Coral tree', 'Bubble chimes', 'Sea-glass bridge', 'Treasure chest', 'Little submarine', 'Whale arch', 'Fin flags', 'Coral gate', 'Periscope']),
    filter: 'hue-rotate(140deg) saturate(1.3)', sky: 'linear-gradient(#6fd3e6, #1d5f8a)',
  },
  candy: {
    id: 'candy', name: 'Candy Isle', line: 'Gingerbread houses and chocolate fountains.',
    landmark: 'Giant Birthday Cake', done: 'Your Giant Birthday Cake candles are lit!', doneWord: 'lit',
    buildings: buildings(['Candy-cane field', 'Chocolate mine', 'Lolly-boat dock', 'Gingerbread house', 'Sweet factory', 'Cake library']),
    decorations: decor(['Lollipops', 'Marshmallow bench', 'Gumdrop lantern', 'Candy-floss tree', 'Candy chimes', 'Wafer bridge', 'Chocolate fountain', 'Cupcake balloon', 'Lolly rainbow', 'Lolly flags', 'Gingerbread gate', 'Sprinkle telescope']),
    filter: 'hue-rotate(290deg) saturate(1.4) brightness(1.1)', sky: 'linear-gradient(#ffd1ec, #c9e9ff)',
  },
};
