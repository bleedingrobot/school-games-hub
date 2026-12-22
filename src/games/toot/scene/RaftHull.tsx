/** From Toot Together by Pratik Pakhale (github.com/pratikpakhale/toottogether, MIT: shared/toot/LICENSE.txt), changed for the hub. */
import { PALETTE, soft } from './materials'
import { hullKit, SLICE_GAP, sliceMats, TUBE_Y, vinyl } from './raftKit'

/** The inflatable itself: its left half Blue's, its right half Orange's. */
export function RaftHull() {
  return (
    <>
      <mesh geometry={hullKit.floor} position={[0, 0.07, 0]} material={hullKit.floorMat} />
      <mesh geometry={hullKit.tube} position={[0, TUBE_Y, 0]} material={vinyl(PALETTE.raftRing)} />
      <mesh geometry={hullKit.seams} material={soft('#e8c9a4', { vertexColors: true, rim: 0 })} />
      <mesh geometry={hullKit.band} position={[0, 0.02, 0]} material={vinyl(PALETTE.raftBand)} />
      <mesh geometry={hullKit.fittings} material={soft('#ffffff', { vertexColors: true, rim: 0, gloss: 0.6 })} />
      <mesh geometry={hullKit.rope} material={soft(PALETTE.raftHandle, { rim: 0.2 })} />
      <mesh geometry={hullKit.rings} material={soft('#ffffff', { vertexColors: true, rim: 0, gloss: 0.8 })} />
      {sliceMats.map((m, seat) => (
        <mesh key={seat} geometry={hullKit.slice} position={[0, TUBE_Y, 0]} rotation={[Math.PI / 2, 0, (seat ? 0.5 : -0.5) * Math.PI - (Math.PI - SLICE_GAP) / 2]} material={m} />
      ))}
    </>
  )
}
