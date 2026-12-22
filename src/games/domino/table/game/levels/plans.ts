import type { ChapterId } from '../types'
import { fix, put, row, type Plan } from './make'

const MOON = 420

const study: Plan[] = [
  { name: 'First Row', hint: 'Drag a line from the hammer to the bell. Then press GO!', size: [120, 60],
    fixed: [fix('pendulum', -45, 0), fix('bell', 45, 0), fix('star', 5, 0)], solve: [row([[-42, 0], [45, 0]])] },
  { name: 'Round the Block', hint: 'A block is in the way. Draw a curve around it.', size: [130, 70],
    fixed: [fix('pendulum', -52, 0), fix('bell', 52, 0), fix('block', 0, 0, 90), fix('star', 0, 14)], solve: [row([[-49, 0], [-25, 3], [0, 14], [25, 3], [52, 0]])] },
  { name: 'Wiggle', hint: 'Bend one way, then the other way.', size: [150, 80],
    fixed: [fix('pendulum', -62, 0), fix('bell', 62, 0), fix('block', -24, 6, 90), fix('block', 22, -6, 90), fix('star', -1, 0, 40)], solve: [row([[-59, 0], [-42, -3], [-24, -11], [-1, 0], [22, 12], [42, 4], [62, 0]])] },
  { name: 'The Fork', hint: 'The star is off to the side. Start a second row from the middle of the first one.', size: [150, 80],
    fixed: [fix('pendulum', -62, -8), fix('bell', 62, -8), fix('star', 14, 20, 45)], solve: [row([[-59, -8], [62, -8]]), row([[-13, -8], [-4, 1], [5, 10], [14, 20], [18, 24]])] },
  { name: 'The Long Stretch', hint: 'It is a long way! Tall dominoes cover more ground.', size: [190, 70],
    fixed: [fix('pendulum', -82, 0), fix('bell', 82, 0), fix('star', 20, 0)], solve: [row([[-79, 0], [-55, 0]]), row([[-55, 0], [82, 0]], 'tallDomino')] },
  { name: 'U-Turn', hint: 'Go out, turn around and come back.', size: [130, 90],
    fixed: [fix('pendulum', -48, -22), fix('bell', -45, 22), fix('block', -5, 0), fix('block', -20, 0), fix('star', 43, 0, 90)], solve: [row([[-45, -22], [15, -22], [35, -15], [43, 0], [35, 15], [15, 22], [-45, 22]])] },
  { name: "Giant's Step", hint: 'Small knocks tall. Tall knocks giant. Giant knocks the flag!', size: [150, 60],
    fixed: [fix('pendulum', -62, 0), fix('flag', 60, 0), fix('star', -26, 0)], solve: [row([[-59, 0], [-20, 0]]), row([[-20, 0], [8, 0]], 'tallDomino'), row([[8, 0], [60, 0]], 'giant')] },
  { name: 'Knock the Castle', hint: 'It takes giants to bring a castle down.', size: [160, 90],
    fixed: [fix('pendulum', -65, -25), fix('castle', 58, 16), fix('star', -24, -17, 40)], solve: [row([[-62, -25], [-40, -24], [-24, -17], [-8, 0]]), row([[-8, 0], [8, 12], [22, 16]], 'tallDomino'), row([[22, 16], [58, 16]], 'giant')] },
]

const workshop: Plan[] = [
  { name: 'Step Down', hint: 'Put the stairs next to the block, then lay dominoes down the steps.', size: [140, 70],
    fixed: [fix('shelf', -45, 0), fix('pendulum', -52, 0), fix('bell', 58, 8), fix('star', 16, 7, 15)], solve: [put('stairs', -24, 0), row([[-49, 0], [-10, 0], [16, 7], [58, 8]])] },
  { name: 'Gap Crossing', hint: 'Lay the bridge across the gap first.', size: [170, 70],
    fixed: [fix('platform', -45, 0), fix('pendulum', -55, 0), fix('platform', 7, 0), fix('bell', 17, 0), fix('star', -38, 0)], solve: [put('bridge', -19, 0), row([[-52, 0], [17, 0]])] },
  { name: 'Whip Around', hint: 'Knock the seesaw down and the marble goes flying.', size: [150, 70],
    fixed: [fix('pendulum', -62, 6), fix('bell', 40, 6), fix('star', -36, 6)], solve: [put('lever', 0, 6), put('marble', 10, 6), put('domino', -10, 6), row([[-59, 6], [-14, 6]])] },
  { name: 'Downhill Roll', hint: 'Push the marble down the ramp.', size: [150, 70],
    fixed: [fix('platform', -40, 0), fix('platform', -19, 0, 90), fix('pendulum', -50, 0), fix('bell', 42, 0), fix('star', -37, 0)], solve: [put('ramp', 3, 0), put('marble', -11, 0), row([[-47, 0], [-11, 0]])] },
  { name: 'Two Bridges', hint: 'Two gaps, two bridges, one long row.', size: [190, 70],
    fixed: [fix('platform', -65, 0), fix('pendulum', -75, 0), fix('platform', -13, 0), fix('platform', 39, 0), fix('bell', 48, 0), fix('star', -13, 0)], solve: [put('bridge', -39, 0), put('bridge', 13, 0), row([[-72, 0], [48, 0]])] },
  { name: 'Corner Shelf', hint: 'Cross the bridge, turn the corner, then take the stairs down.', size: [150, 110],
    fixed: [fix('platform', -50, -30), fix('pendulum', -60, -30), fix('platform', 2, -30), fix('shelf', 2, -8, 90), fix('bell', 2, 46), fix('star', 2, 32, 90)], solve: [put('bridge', -24, -30), put('stairs', 2, 13, 90), row([[-57, -30], [-12, -30], [-3, -28], [2, -20], [2, 10], [2, 46]])] },
  { name: 'The Workshop Run', hint: 'Bridge, stairs, then a row all the way home.', size: [200, 80],
    fixed: [fix('platform', -72, 0), fix('pendulum', -82, 0), fix('platform', -20, 0), fix('shelf', 7, 0), fix('bell', 88, 8), fix('star', 60, 13)], solve: [put('bridge', -46, 0), put('stairs', 28, 0), row([[-79, 0], [40, 0], [60, 13], [88, 8]])] },
  { name: 'Castle on the Bench', hint: 'Come down the stairs, then grow: small, tall, giant!', size: [190, 80],
    fixed: [fix('shelf', -80, 0), fix('pendulum', -87, 0), fix('castle', 72, 0), fix('star', -30, 0)], solve: [put('stairs', -59, 0), row([[-84, 0], [-18, 0]]), row([[-18, 0], [14, 0]], 'tallDomino'), row([[14, 0], [72, 0]], 'giant')] },
]

const playroom: Plan[] = [
  { name: 'Wind-Up Row', hint: 'The toy car rolls ahead and starts your row.', size: [140, 80],
    fixed: [fix('car', -58, -10), fix('bell', 56, -10), fix('star', 4, 12)], solve: [row([[-51, -10], [-28, -4], [4, 12], [34, -2], [56, -10]])] },
  { name: 'Chute Chain', hint: 'The marble shoots off the chute. Put your first domino in its way.', size: [160, 100],
    fixed: [fix('marbleRamp', -58, -20), fix('bell', 46, 25), fix('star', 21, 5, 60)], solve: [row([[-36, -20], [0, -20], [12, -12], [21, 5], [31, 20], [46, 25]])] },
  { name: 'Over the Wall', hint: 'Bounce the marble over the wall with the spring.', size: [170, 80],
    fixed: [fix('marbleRamp', -60, 0), fix('block', -20, 0, 90), fix('star', 21, 0), fix('bell', 31, 0)], solve: [put('spring', -40, 0)] },
  { name: 'Two Starts', hint: 'Two rows at once! The hammer has a job too.', size: [150, 90],
    fixed: [fix('car', -62, -20), fix('pendulum', -58, 22), fix('bell', 58, -20), fix('star', 10, 22)], solve: [row([[-55, -20], [58, -20]]), row([[-55, 22], [14, 22]])] },
  { name: 'Crate Crash', hint: 'Giants can smash right through the crates.', size: [160, 80],
    fixed: [fix('car', -68, 0), fix('tower', 40, 0), fix('flag', 51, 0), fix('star', -40, 0)], solve: [row([[-61, 0], [-32, 0]]), row([[-32, 0], [-4, 0]], 'tallDomino'), row([[-4, 0], [40, 0]], 'giant')] },
  { name: 'Sink It', hint: 'The marble must hop into the cup. Use the spring.', size: [170, 90],
    fixed: [fix('marbleRamp', -60, 0), fix('pendulum', -60, -28), fix('star', -30, -28), fix('cup', 9, 0)], solve: [row([[-57, -28], [-26, -28]]), put('spring', -35, 0)] },
  { name: 'Snail Shell', hint: 'Round and round, into the middle.', size: [140, 120],
    fixed: [fix('pendulum', -50, 40), fix('bell', 2, -2), fix('star', 38, 0, -90)], solve: [row([[-47, 40], [0, 42], [30, 32], [40, 0], [28, -32], [0, -40], [-28, -30], [-36, -2], [-24, 20], [-2, 22], [14, 14], [16, 0], [2, -2]])] },
  { name: 'Big Rig', hint: 'Car, dominoes, seesaw, marble. Go, go, go!', size: [190, 90],
    fixed: [fix('car', -82, -20), fix('bell', 78, 10), fix('star', -30, 0, 45)], solve: [put('lever', 34, 10), put('marble', 44, 10), put('domino', 24, 10), row([[-75, -20], [-50, -18], [-30, 0], [-10, 10], [20, 10]])] },
]

const party: Plan[] = [
  { name: 'Fire!', hint: 'Knock the red button and the cannon goes BANG.', size: [150, 60],
    fixed: [fix('pendulum', -62, 0), fix('cannon', -10, 0), fix('bell', 55, 0), fix('star', -36, 0)], solve: [row([[-59, 0], [-10, 0]])] },
  { name: 'Present Maze', hint: 'Weave between the presents.', size: [170, 90],
    fixed: [fix('pendulum', -74, 0), fix('bell', 72, 0), fix('block', -45, 8, 90), fix('block', -12, -8, 90), fix('block', 20, 8, 90), fix('block', 48, -8, 90), fix('star', -12, 11)], solve: [row([[-71, 0], [-60, -4], [-45, -10], [-28, 0], [-12, 11], [4, 0], [20, -10], [34, 0], [48, 11], [60, 3], [72, 0]])] },
  { name: 'Aim the Cannon', hint: 'You place the cannon. Point it at the castle.', size: [160, 90],
    fixed: [fix('pendulum', -68, -22), fix('castle', 50, 10), fix('star', -40, -18, 25)], solve: [put('cannon', 4, 10), row([[-65, -22], [-40, -18], [-20, 6], [4, 10]])] },
  { name: 'Party Relay', hint: 'The ball starts the next row.', size: [190, 80],
    fixed: [fix('car', -84, 0), fix('cannon', -34, 0), fix('bell', 80, 18), fix('star', 52, 10, 30)], solve: [row([[-77, 0], [-34, 0]]), row([[18, 0], [36, 2], [52, 10], [80, 18]])] },
  { name: 'Birthday Swirl', hint: 'Swirl around the cake to the candle in the middle.', size: [150, 120],
    fixed: [fix('pendulum', -62, -44), fix('rocket', 0, 2), fix('star', 46, 0, 90)], solve: [row([[-59, -44], [0, -46], [34, -34], [46, 0], [32, 34], [0, 44], [-32, 34], [-42, 4], [-28, -20], [0, -26], [20, -16], [24, 6], [0, 2]])] },
  { name: 'Double Bang', hint: 'One cannon sets off the other.', size: [200, 100],
    fixed: [fix('pendulum', -88, -20), fix('cannon', -55, -20), fix('cannon', 20, 15, 0), fix('bell', 85, 15), fix('star', -15, -20)], solve: [row([[-85, -20], [-55, -20]]), row([[-19, -20], [-6, -16], [2, 4], [20, 15]])] },
  { name: 'Giant Parade', hint: 'March the giants round the bend to the castle.', size: [170, 120],
    fixed: [fix('car', -72, -36), fix('castle', -45, 36), fix('star', -46, -36)], solve: [row([[-65, -36], [-40, -36]]), row([[-40, -36], [-10, -36]], 'tallDomino'), row([[-10, -36], [25, -34], [48, -16], [48, 14], [25, 34], [-45, 36]], 'giant')] },
  { name: 'Party Finale', hint: 'Bridge, stairs, cannon, castle. Everything at once!', size: [220, 100],
    fixed: [fix('platform', -88, 0), fix('pendulum', -98, 0), fix('platform', -36, 0), fix('shelf', -9, 0), fix('cannon', 50, 0), fix('castle', 98, 0), fix('star', 32, 0)], solve: [put('bridge', -62, 0), put('stairs', 12, 0), row([[-95, 0], [50, 0]])] },
]

const moon: Plan[] = [
  { name: 'Moon Walk', hint: 'Things fall slowly on the moon. Reach the rocket!', size: [150, 70], gravity: MOON,
    fixed: [fix('pendulum', -62, 0), fix('rocket', 60, 0), fix('star', 0, 10)], solve: [row([[-59, 0], [-30, 2], [0, 10], [30, 2], [60, 0]])] },
  { name: 'Crater Hop', hint: 'Bridge the crater.', size: [190, 80], gravity: MOON,
    fixed: [fix('platform', -65, 0), fix('pendulum', -75, 0), fix('platform', -13, 0), fix('shelf', 14, 0), fix('rocket', 82, 10), fix('star', 60, 5, 15)], solve: [put('bridge', -39, 0), put('stairs', 35, 0), row([[-72, 0], [46, 0], [60, 5], [82, 10]])] },
  { name: 'Moon Jump', hint: 'Springs throw things a very long way up here.', size: [210, 80], gravity: MOON,
    fixed: [fix('marbleRamp', -82, 0), fix('block', -35, 0, 90), fix('block', -15, 0, 90), fix('rocket', 78, 0), fix('star', 60, 0)], solve: [put('spring', -57, 0), row([[34, 0], [78, 0]], 'tallDomino')] },
  { name: 'Moon Shot', hint: 'The ball flies further here. Point the cannon at the rocket.', size: [200, 90], gravity: MOON,
    fixed: [fix('pendulum', -88, -20), fix('rocket', 80, 15), fix('star', -60, -17, 20)], solve: [put('cannon', -15, 15), row([[-85, -20], [-60, -17], [-38, 10], [-15, 15]])] },
  { name: 'Star Swirl', hint: 'Curl your row all the way round the moon rock.', size: [150, 120], gravity: MOON,
    fixed: [fix('car', -64, 44), fix('block', 0, 0, 90), fix('rocket', -46, 0), fix('star', 42, 2, -90)], solve: [row([[-57, 44], [0, 44], [34, 32], [42, 2], [32, -30], [0, -42], [-30, -38], [-44, -22], [-46, 0]])] },
  { name: 'Moon Castle', hint: 'Aliens built a castle. Knock it over!', size: [190, 80], gravity: MOON,
    fixed: [fix('pendulum', -82, 0), fix('castle', 72, 0), fix('star', -42, 0)], solve: [row([[-79, 0], [-34, 0]]), row([[-34, 0], [0, 0]], 'tallDomino'), row([[0, 0], [72, 0]], 'giant')] },
  { name: 'Space Relay', hint: 'Two starts, two cannons, one rocket.', size: [210, 110], gravity: MOON,
    fixed: [fix('car', -92, -30), fix('pendulum', -90, 30), fix('cannon', -40, -30), fix('rocket', 84, -30), fix('cannon', -30, 30), fix('star', 86, 30)], solve: [row([[-85, -30], [-40, -30]]), row([[-87, 30], [-30, 30]])] },
  { name: 'Blast Off!', hint: 'The big one. Light the rocket and fly home!', size: [230, 120], gravity: MOON,
    fixed: [fix('platform', -92, -30), fix('pendulum', -102, -30), fix('platform', -40, -30), fix('shelf', -13, -30), fix('cannon', 50, 30, 0), fix('rocket', 104, 30), fix('star', 42, -10, 90)], solve: [put('bridge', -66, -30), put('stairs', 8, -30), row([[-99, -30], [16, -30], [32, -26], [42, -10], [32, 8], [20, 18], [28, 29], [50, 30]])] },
]

export const PLANS: { chapter: ChapterId; plans: Plan[] }[] = [
  { chapter: 'desk', plans: study }, { chapter: 'workshop', plans: workshop }, { chapter: 'playroom', plans: playroom }, { chapter: 'party', plans: party }, { chapter: 'moon', plans: moon },
]
