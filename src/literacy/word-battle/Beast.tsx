import { Creature, type Look } from '../Creature';

/**
 * A monster or hero: its painting if there is one (art/<id>.webp), else a drawn one, kept for good so a picture that is
 * still downloading or not painted yet never leaves a hole.
 */
const ART = import.meta.glob<string>('./art/*.webp', { eager: true, query: '?url', import: 'default' });
export const artFor = (id: string): string | undefined => ART[`./art/${id}.webp`];

const LOOKS: Record<string, Look> = {
  'bog-blob': { body: 'blob', colour: '#7bc043', dark: '#3f7d20', eyes: 3 },
  'toad-knight': { body: 'round', colour: '#5aa469', dark: '#2f6b3f', eyes: 2, helmet: true },
  'buzz-pirate': { body: 'round', colour: '#f2b134', dark: '#6b3f12', eyes: 2, wings: true },
  'mush-bandit': { body: 'tall', colour: '#f4e3c8', dark: '#c0392b', eyes: 2, helmet: true },
  'croc-chef': { body: 'tall', colour: '#3fa34d', dark: '#1d5c2b', eyes: 2, teeth: true, spikes: true },
  gobblesaurus: { body: 'blob', colour: '#4caf7d', dark: '#14532d', eyes: 2, teeth: true, spikes: true, crown: true },
  'lava-slug': { body: 'blob', colour: '#ff7043', dark: '#9f1f0a', eyes: 2, horns: true },
  'cinder-bat': { body: 'round', colour: '#5b3a5e', dark: '#ff8a3d', eyes: 2, wings: true, teeth: true },
  'magma-crab': { body: 'round', colour: '#e53935', dark: '#7f1010', eyes: 2, horns: true, spikes: true },
  'ash-ghost': { body: 'tall', colour: '#d7d3de', dark: '#6d6875', eyes: 2 },
  'rock-golem': { body: 'square', colour: '#a1887f', dark: '#4e342e', eyes: 1, teeth: true },
  scorchwing: { body: 'tall', colour: '#ff5722', dark: '#7a0f00', eyes: 2, wings: true, horns: true, teeth: true, crown: true },
  'thunder-goose': { body: 'bird', colour: '#eef3ff', dark: '#5470c6', eyes: 2, wings: true, beak: true },
  'storm-ninja': { body: 'round', colour: '#37409a', dark: '#141a4d', eyes: 2, helmet: true },
  'cloud-shark': { body: 'blob', colour: '#90b7e8', dark: '#2f5597', eyes: 2, teeth: true, spikes: true },
  'ice-knight': { body: 'square', colour: '#a5e3f7', dark: '#1c7fa6', eyes: 2, helmet: true, horns: true },
  'robo-owl': { body: 'bird', colour: '#b0bec5', dark: '#455a64', eyes: 2, wings: true, beak: true, horns: true },
  'word-eater': { body: 'blob', colour: '#7e3ff2', dark: '#2a0a66', eyes: 3, teeth: true, horns: true, crown: true },
  blaze: { body: 'tall', colour: '#fb923c', dark: '#b91c1c', eyes: 2, horns: true },
  shelly: { body: 'round', colour: '#2dd4bf', dark: '#0f766e', eyes: 2, helmet: true },
  sprout: { body: 'round', colour: '#a3e635', dark: '#3f6212', eyes: 2, horns: true },
  volt: { body: 'bird', colour: '#c084fc', dark: '#6b21a8', eyes: 2, wings: true },
  gizmo: { body: 'square', colour: '#60a5fa', dark: '#1e3a8a', eyes: 1, helmet: true },
};
export function Beast({ id, className }: { id: string; className?: string }) {
  const art = artFor(id);
  if (art) return <img className={className} src={art} alt="" draggable={false} />;
  return <Creature look={LOOKS[id] ?? LOOKS['bog-blob']} className={className} />;
}
