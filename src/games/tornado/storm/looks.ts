// Games Hub: twister looks. The first is every pupil's; the others are won with stars and a right answer.
type C3 = [number, number, number];
export interface LookDef {
  id: string;
  name: string;
  icon: string;
  stars: number;
  /** Lit side, shaded side, the dust at its foot, and a glow. Nothing: the storm's own colours. */
  light?: C3;
  dark?: C3;
  dust?: C3;
  glow?: C3;
  /** Rainbow: share of the colour, bands up the funnel, bands round it. */
  rainbow?: [number, number, number];
  /** 0..1 sparkles. */
  sparkle?: number;
  /** Colours of the small bits that fly round it. */
  bits?: string[];
}
export const LOOKS: LookDef[] = [
  { id: "storm", name: "Storm grey", icon: "🌪️", stars: 0 },
  { id: "snow", name: "Snow swirl", icon: "❄️", stars: 2, light: [0.95, 1.05, 1.2], dark: [0.3, 0.42, 0.62], dust: [0.85, 0.93, 1.05], bits: ["#ffffff", "#dff1ff", "#bfe2ff"] },
  { id: "candy", name: "Candyfloss", icon: "🍭", stars: 4, light: [1.15, 0.5, 0.75], dark: [0.42, 0.14, 0.32], dust: [1, 0.6, 0.8], bits: ["#ff9fc4", "#ffd0e2", "#a8e0ff", "#ffffff"] },
  { id: "fire", name: "Fire whirl", icon: "🔥", stars: 6, light: [1.1, 0.36, 0.06], dark: [0.24, 0.03, 0.01], dust: [0.7, 0.2, 0.05], glow: [2.4, 0.9, 0.12], bits: ["#ffcf3a", "#ff7a1a", "#ff3b1a"] },
  { id: "leaves", name: "Autumn leaves", icon: "🍂", stars: 9, light: [0.8, 0.42, 0.12], dark: [0.2, 0.09, 0.03], dust: [0.55, 0.32, 0.1], bits: ["#e8641a", "#f5a51f", "#b8341a", "#d9c21f"] },
  { id: "slime", name: "Slime spout", icon: "🟢", stars: 12, light: [0.45, 1.1, 0.12], dark: [0.05, 0.28, 0.04], dust: [0.35, 0.75, 0.12], glow: [0.12, 0.5, 0.02], bits: ["#8cf02a", "#4fc41f", "#d3ff6a"] },
  { id: "water", name: "Waterspout", icon: "💦", stars: 15, light: [0.3, 0.8, 1.1], dark: [0.03, 0.16, 0.34], dust: [0.6, 0.88, 1], bits: ["#bfeaff", "#6fc8f5", "#ffffff"] },
  { id: "gold", name: "Golden twister", icon: "🏆", stars: 19, light: [1.25, 0.86, 0.2], dark: [0.36, 0.18, 0.02], dust: [0.9, 0.66, 0.2], sparkle: 0.7, bits: ["#ffd84a", "#fff2b0", "#e8a51f"] },
  { id: "bubble", name: "Bubble bath", icon: "🫧", stars: 23, light: [0.85, 0.9, 1.15], dark: [0.34, 0.3, 0.55], dust: [0.9, 0.9, 1], rainbow: [0.32, 2.5, 1], sparkle: 0.4, bits: ["#ffffff", "#d8c8ff", "#b8f0ff"] },
  { id: "glow", name: "Glow-worm", icon: "✨", stars: 28, light: [0.08, 0.3, 0.32], dark: [0.01, 0.05, 0.08], dust: [0.06, 0.24, 0.26], glow: [0.02, 0.35, 0.3], sparkle: 1, bits: ["#5affd0", "#a8fff0", "#2ad0b0"] },
  { id: "lightning", name: "Lightning", icon: "🌩️", stars: 33, light: [0.42, 0.42, 1.05], dark: [0.05, 0.04, 0.22], dust: [0.3, 0.3, 0.7], glow: [0.5, 0.6, 2], bits: ["#c8d8ff", "#8f9fff", "#ffffff"] },
  { id: "midnight", name: "Midnight", icon: "🌙", stars: 39, light: [0.26, 0.14, 0.5], dark: [0.02, 0.01, 0.07], dust: [0.18, 0.1, 0.34], sparkle: 0.5, bits: ["#7a5ad0", "#c8b8ff", "#2a1a5a"] },
  { id: "confetti", name: "Confetti", icon: "🎉", stars: 46, light: [1, 1, 1], dark: [0.35, 0.32, 0.4], dust: [0.95, 0.85, 0.9], rainbow: [0.55, 7, 3], bits: ["#ff4a6a", "#ffc21f", "#3ac46a", "#33a8e0", "#b36be0"] },
  { id: "rainbow", name: "Rainbow", icon: "🌈", stars: 53, light: [1, 1, 1], dark: [0.3, 0.3, 0.34], dust: [0.9, 0.9, 0.95], rainbow: [0.92, 1.1, 0], bits: ["#ff4a4a", "#ffb21f", "#5cc04a", "#33a8e0", "#b36be0"] },
  { id: "galaxy", name: "Galaxy", icon: "🌌", stars: 62, light: [0.5, 0.2, 0.9], dark: [0.02, 0.01, 0.1], dust: [0.3, 0.14, 0.55], glow: [0.35, 0.08, 0.8], rainbow: [0.3, 1.5, 1], sparkle: 1, bits: ["#ff9fe8", "#9fd0ff", "#ffffff", "#7a3ad0"] },
];
export const lookOf = (id: string) => LOOKS.find((l) => l.id === id) ?? LOOKS[0];
