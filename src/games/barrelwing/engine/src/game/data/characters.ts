export const CHARACTERS = {
  pip: { name: 'Pip', species: 'squirrel', sheet: 'pip', speed: 1, extraHeart: 0, cost: 0,
    trait: 'Hold jump when you land on a baddie to bounce extra high.' },
  fenn: { name: 'Fenn', species: 'fox', sheet: 'fenn', speed: 1.1, extraHeart: 0, cost: 6,
    trait: 'Runs faster. Smash a barrel with a dash and you can dash again.' },
  mallow: { name: 'Mallow', species: 'grey squirrel', sheet: 'mallow', speed: 0.92, extraHeart: 1, cost: 10,
    trait: 'One extra heart and a strong dash, but a bit slower.' },
  reed: { name: 'Reed', species: 'frog', sheet: 'reed', speed: 1, extraHeart: 0, cost: 14,
    trait: 'Dash in the air to win back a flap.' },
  clover: { name: 'Clover', species: 'rabbit', sheet: 'clover', speed: 1, extraHeart: 0, cost: 18,
    trait: 'Jumps the highest from the ground.' },
} as const;
export type CharacterId = keyof typeof CHARACTERS;
export const COURIERS = Object.keys(CHARACTERS) as CharacterId[];
export function characterId(value: unknown): CharacterId {
  return typeof value === 'string' && Object.hasOwn(CHARACTERS, value) ? value as CharacterId : 'pip';
}
