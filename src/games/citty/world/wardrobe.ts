import type { BiText } from './text';

export type CosmeticSlot = 'hat' | 'outfit' | 'shoes' | 'face';

export interface CosmeticItem {
  id: string;
  slot: CosmeticSlot;
  icon: string;
  name: BiText;
  desc: BiText;
  cost: number;
}

export const COSMETIC_CATALOG: readonly CosmeticItem[] = [
  // ===== HATS (6) =====
  {
    id: 'witch-hat',
    slot: 'hat',
    icon: '🧙',
    name: { de: 'Sternen-Hexenhut', en: 'Starlight Witch Hat' },
    desc: { de: 'Spitzer Zauberhut mit goldenem Band', en: 'Pointy midnight hat with a golden band' },
    cost: 2,
  },
  {
    id: 'flower-crown',
    slot: 'hat',
    icon: '🌸',
    name: { de: 'Blumenkranz', en: 'Flower Crown' },
    desc: { de: 'Bunter Blütenring für Zauber-Kätzchen', en: 'Colorful blooming garland around your ears' },
    cost: 2,
  },
  {
    id: 'magic-bow',
    slot: 'hat',
    icon: '🎀',
    name: { de: 'Zauber-Schleife', en: 'Magic Ribbon Bow' },
    desc: { de: 'Rosa Schleife mit goldenem Funkel-Knoten', en: 'Pink ribbon bow with a golden sparkle knot' },
    cost: 2,
  },
  {
    id: 'glasses',
    slot: 'hat',
    icon: '👓',
    name: { de: 'Eulen-Lesebrille', en: 'Owl Reading Glasses' },
    desc: { de: 'Schlaue runde Brille für Mathe-Profis', en: 'Clever round specs for math pros' },
    cost: 3,
  },
  {
    id: 'crown',
    slot: 'hat',
    icon: '👑',
    name: { de: 'Goldene Katzenkrone', en: 'Golden Cat Crown' },
    desc: { de: 'Funkelnde Krone mit Zauberjuwel', en: 'Sparkling royal crown with magic gem' },
    cost: 4,
  },
  {
    id: 'moon-halo',
    slot: 'hat',
    icon: '🌙',
    name: { de: 'Mondlaternen-Heiligenschein', en: 'Moon-Lantern Halo' },
    desc: { de: 'Schwebender Mondring aus Sternenlicht', en: 'Floating ring of pure moonlight' },
    cost: 5,
  },

  // ===== CLOTHES / OUTFITS (4) =====
  {
    id: 'cozy-sweater',
    slot: 'outfit',
    icon: '🧶',
    name: { de: 'Kuschel-Pulli', en: 'Cozy Striped Sweater' },
    desc: { de: 'Warmer rosa-cremefarbener Strickpulli', en: 'Warm rose-and-cream knitted sweater' },
    cost: 2,
  },
  {
    id: 'star-cape',
    slot: 'outfit',
    icon: '🧥',
    name: { de: 'Sternen-Umhang', en: 'Starlight Cape' },
    desc: { de: 'Lila Magier-Umhang mit Goldspange', en: 'Midnight-violet wizard cape with gold clasp' },
    cost: 3,
  },
  {
    id: 'fairy-wings',
    slot: 'outfit',
    icon: '🦋',
    name: { de: 'Glitzer-Feenflügel', en: 'Shimmer Fairy Wings' },
    desc: { de: 'Flattern sanft genau wie bei Lumia!', en: 'Flutter softly just like Lumia’s wings!' },
    cost: 4,
  },
  {
    id: 'royal-cloak',
    slot: 'outfit',
    icon: '👑',
    name: { de: 'Königs-Mantel', en: 'Royal Velvet Cloak' },
    desc: { de: 'Edler rubinroter Mantel mit Goldsaum', en: 'Regal crimson velvet cloak with gold trim' },
    cost: 5,
  },

  // ===== SHOES / BOOTS (4) =====
  {
    id: 'red-boots',
    slot: 'shoes',
    icon: '🥾',
    name: { de: 'Rote Zauberstiefel', en: 'Ruby Magic Boots' },
    desc: { de: 'Leuchtend rote Stiefel für alle 4 Pfoten', en: 'Bright ruby boots for all 4 paws' },
    cost: 2,
  },
  {
    id: 'sparkle-sneakers',
    slot: 'shoes',
    icon: '👟',
    name: { de: 'Glitzer-Sneaker', en: 'Starlight Sneakers' },
    desc: { de: 'Türkise Flitzer-Schuhe mit weißer Sohle', en: 'Teal speedy sneakers with crisp white soles' },
    cost: 2,
  },
  {
    id: 'rainbow-socks',
    slot: 'shoes',
    icon: '🌈',
    name: { de: 'Regenbogen-Pfoten', en: 'Rainbow Paws' },
    desc: { de: 'Vier bunte Pastell-Stiefelchen!', en: 'Four colorful pastel boots!' },
    cost: 3,
  },
  {
    id: 'gold-slippers',
    slot: 'shoes',
    icon: '✨',
    name: { de: 'Gold-Pantöffelchen', en: 'Golden Slippers' },
    desc: { de: 'Funkelnde Goldschuhe aus Sternenstaub', en: 'Gleaming golden stardust slippers' },
    cost: 4,
  },

  // ===== FACE LOOKS (5) =====
  {
    id: 'classic',
    slot: 'face',
    icon: '😺',
    name: { de: 'Klassisch (Bernstein)', en: 'Classic Amber' },
    desc: { de: 'Natürliches Kätzchen-Gesicht mit warmen Augen', en: 'Natural tabby look with warm amber eyes' },
    cost: 0,
  },
  {
    id: 'starry-eyes',
    slot: 'face',
    icon: '🤩',
    name: { de: 'Sternen-Augen & Bäckchen', en: 'Starry Eyes & Blush' },
    desc: { de: 'Leuchtend blaue Augen & süße rosa Wangen', en: 'Glowing aqua eyes & rosy pink cheeks' },
    cost: 2,
  },
  {
    id: 'calico-cute',
    slot: 'face',
    icon: '😻',
    name: { de: 'Glückskatze (Wimpern)', en: 'Calico Cutie' },
    desc: { de: 'Smaragd-Augen, Wimpern & Schneefleck', en: 'Emerald eyes, cute lashes & snowy tuft' },
    cost: 2,
  },
  {
    id: 'cool-shades',
    slot: 'face',
    icon: '😎',
    name: { de: 'Coole Sonnenbrille', en: 'Cool Shades' },
    desc: { de: 'Dunkle Sonnenbrille mit Neon-Streifen', en: 'Sleek dark shades with a neon stripe' },
    cost: 3,
  },
  {
    id: 'midnight-mystic',
    slot: 'face',
    icon: '🔮',
    name: { de: 'Mond-Mystik', en: 'Moon Mystic' },
    desc: { de: 'Magische lila Augen & goldener Stirnstern', en: 'Glowing violet eyes & golden forehead star' },
    cost: 3,
  },
];

export function getCosmeticsBySlot(slot: CosmeticSlot): readonly CosmeticItem[] {
  return COSMETIC_CATALOG.filter((item) => item.slot === slot);
}
