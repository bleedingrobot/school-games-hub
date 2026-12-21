/**
 * Runner-vs-runner contact pass.
 *
 * Racers are solid to each other: once everyone has moved for a tick, overlaps
 * are separated and momentum is traded, so bumping a rival shoves them instead
 * of ghosting through.
 */

import { RUNNER } from "../shared/constants"
import type { CrowdBody } from "../shared/crowd"
import { resolveCrowd } from "../shared/crowd"
import type { RunnerSim } from "../shared/types"
import type { NpcPack } from "./npc-pack"
import type { FeedbackPorts } from "./race-feedback"
import { applyCrowdBumps } from "./race-feedback"

/** Stable id for the local runner inside the crowd solver. */
export const SELF_BODY_ID = "self"

export function runCrowdPass(
  sim: RunnerSim,
  npcs: NpcPack,
  ports: FeedbackPorts,
): void {
  const self: CrowdBody = {
    id: SELF_BODY_ID,
    radius: RUNNER.radius,
    position: sim.position,
    velocity: sim.velocity,
    movable: true,
  }
  const bumps = resolveCrowd([self, ...npcs.bodies()])
  if (bumps.length > 0) applyCrowdBumps(bumps, ports, SELF_BODY_ID)
}
