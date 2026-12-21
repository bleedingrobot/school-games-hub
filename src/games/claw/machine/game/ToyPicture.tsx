import type { ToyTypeKey } from '../config/gameConfig'

/** The painted album pictures (docs/claw-art/config.json), once painted; until then each toy shows its stand-in emoji. */
const PAINTED = import.meta.glob<string>('../../art/toy-*.webp', { eager: true, query: '?url', import: 'default' })
const STAND_IN: Record<ToyTypeKey, string> = {
  kiwi: '🐤', sheep: '🐑', tui: '🐦', penguin: '🐧', pukeko: '🐦', kea: '🦜', tuatara: '🦎', kakapo: '🌟',
  fish: '🐠', crab: '🦀', seal: '🦭', octopus: '🐙', turtle: '🐢', dolphin: '🐬', orca: '🐋', whale: '🐳',
  egg: '🥚', stego: '🦕', tricera: '🦕', ptero: '🦅', longneck: '🦕', raptor: '🦖', trex: '🦖', dragon: '🐉',
  star: '⭐', planet: '🪐', alien: '👽', rocket: '🚀', robot: '🤖', bunny: '🐰', ufo: '🛸', unicorn: '🦄',
  santa: '🎅', partycat: '🐱', icecream: '🍦', surfdog: '🐶', bear: '🧸', frog: '🐸', pig: '🐷', snail: '🐌',
}

export function toyPictureUrl(toy: ToyTypeKey): string | null {
  return PAINTED[`../../art/toy-${toy}.webp`] ?? null
}

export function ToyPicture({ toy, size = 56 }: { toy: ToyTypeKey; size?: number }) {
  const url = toyPictureUrl(toy)
  if (url) return <img src={url} alt="" width={size} height={size} style={{ borderRadius: 12, objectFit: 'cover' }} />
  return <span style={{ fontSize: size * 0.7, lineHeight: 1 }}>{STAND_IN[toy]}</span>
}
