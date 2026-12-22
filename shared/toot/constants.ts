/** Toot Together's numbers (docs/TOOT-PLAN.md), most of them the original's (LICENSE.txt). */
export const RAFT_RADIUS = 1.55

export const WALK_SPEED = 4.6
export const HIPPO_GAP = 0.6

/** Push of one tooting hippo, m/s². */
export const TOOT_ACCEL = 10.5
export const TOOT_SPIN = 0.55
export const STAMINA_DRAIN = 0.3
export const STAMINA_REGEN = 0.42
export const STAMINA_REGEN_DELAY = 0.35
export const EXHAUST_RECOVER = 0.3
export const BURST_DV = 5.4
export const BURST_COST = 0.34
export const BURST_COOLDOWN = 1.1

/** Both start tooting within this many seconds, the same way: a rainbow Toot Sync. */
export const SYNC_WINDOW = 0.35
export const SYNC_ANGLE = 0.95
export const SYNC_BONUS = 0.55
export const SYNC_DURATION = 1.6

export const WATER_DRAG = 1.15
export const ICE_DRAG = 0.12
export const ANGULAR_DRAG = 1.6
export const ICE_ANGULAR_DRAG = 0.8
/** Turns the raft to point down river, so each hippo keeps its own side. */
export const KEEL = 14
export const SLOPE_GRAVITY = 15
export const MAX_SPEED = 15

export const SPIKE_INSET = 0.26
export const SPIKE_LENGTH = 0.55
export const SPIKE_REACH = SPIKE_INSET + SPIKE_LENGTH / 2
export const WALL_RESTITUTION = 0.45
export const WALL_SPIN = 0.32
export const BUMPER_RESTITUTION = 1.35
export const BUMPER_MIN_SPEED = 7

export const POP_DURATION = 1.7
export const FALL_DURATION = 1.3
export const RESPAWN_GRACE = 1.5
/** Nothing can hurt the raft for this long after a bubble took a hit. */
export const SHIELD_GRACE = 2
export const RESPAWN_AHEAD_OF_CHECKPOINT = 12
export const FALL_GRAVITY = 26

export const BUFF_DURATION = { beans: 6, chili: 6, prune: 5.5 } as const
