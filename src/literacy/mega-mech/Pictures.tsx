import { Creature, type Look } from '../Creature';

/** The mech and the monsters: a painting if there is one (art/<id>.webp), else a drawn one, kept for good. */
const ART = import.meta.glob<string>('./art/*.webp', { eager: true, query: '?url', import: 'default' });
export const artFor = (id: string): string | undefined => ART[`./art/${id}.webp`];

const LOOKS: Record<string, Look> = {
  mech: { body: 'square', colour: '#ffb61e', dark: '#c0392b', eyes: 1, helmet: true, horns: true },
  crabzilla: { body: 'round', colour: '#ef5350', dark: '#8e1b1b', eyes: 2, horns: true, spikes: true },
  mothballs: { body: 'round', colour: '#c9b38c', dark: '#7a5c34', eyes: 2, wings: true },
  gloopy: { body: 'blob', colour: '#66d17a', dark: '#1f7a35', eyes: 3 },
  'king-croak': { body: 'round', colour: '#4caf50', dark: '#1b5e20', eyes: 2, crown: true },
  beakasaurus: { body: 'bird', colour: '#ffd54f', dark: '#c62828', eyes: 2, beak: true, spikes: true },
  hedgehulk: { body: 'round', colour: '#a5784f', dark: '#4e2f15', eyes: 2, spikes: true, teeth: true },
  'sky-squid': { body: 'blob', colour: '#ff8ac2', dark: '#9c2767', eyes: 2, wings: true },
  'thunder-yeti': { body: 'tall', colour: '#e3f2fd', dark: '#1565c0', eyes: 2, horns: true, teeth: true, crown: true },
  'robo-worm': { body: 'tall', colour: '#b0bec5', dark: '#37474f', eyes: 1, teeth: true },
  'cheese-golem': { body: 'square', colour: '#ffca28', dark: '#b26a00', eyes: 2, teeth: true },
  'star-muncher': { body: 'blob', colour: '#5e6ad2', dark: '#1a237e', eyes: 3, teeth: true },
  galactopus: { body: 'blob', colour: '#9c4dff', dark: '#38006b', eyes: 3, teeth: true, horns: true, crown: true },
};

export function Picture({ id, className }: { id: string; className?: string }) {
  const art = artFor(id);
  return art ? <img className={className} src={art} alt="" draggable={false} /> : <Creature look={LOOKS[id] ?? LOOKS.gloopy} className={className} />;
}
