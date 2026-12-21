import type * as THREE from 'three'

/** The backdrop group (the rooftop), hidden from the minimap's top-down pass. Was in the original's photo-mode Stage.tsx. */
export const stageGroupRef: { current: THREE.Group | null } = { current: null }
