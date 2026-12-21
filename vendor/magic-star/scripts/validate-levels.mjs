// Checks that every gap in every level can be crossed with a normal jump,
// assuming the worst position of any moving platform. Run: npm run validate
import { LEVELS, PHYSICS } from '../src/game/levels.js';

const { gravity: g, jumpVelocity: v, runSpeed: s } = PHYSICS;

// Furthest horizontal distance reachable when landing `rise` units higher (negative = lower).
// Rising uses normal gravity; falling uses gravity * fallGravityScale.
function reach(rise) {
  const apex = (v * v) / (2 * g);
  if (rise > apex) return -Infinity;
  const tUp = v / g;
  const tDown = Math.sqrt((2 * (apex - rise)) / (g * PHYSICS.fallGravityScale));
  return s * (tUp + tDown);
}

let failures = 0;
for (const level of LEVELS) {
  let worst = 0;
  level.platforms.forEach((p, i) => {
    if (i === 0) return;
    const a = level.platforms[i - 1];
    const aRange = a.move?.axis === 'x' ? a.move.range : 0;
    const bRange = p.move?.axis === 'x' ? p.move.range : 0;
    const aLow = a.move?.axis === 'y' ? a.move.range : 0;
    const bHigh = p.move?.axis === 'y' ? p.move.range : 0;
    const gap = p.x - p.w / 2 + bRange - (a.x + a.w / 2 - aRange);
    const rise = p.y + bHigh - (a.y - aLow);
    const margin = reach(rise) - gap;
    worst = Math.max(worst, gap / reach(rise));
    if (margin < 0.6) {
      failures++;
      console.log(`✗ Level ${level.id} (${level.name}) platform ${i}: gap ${gap.toFixed(2)}, rise ${rise.toFixed(2)}, reach ${reach(rise).toFixed(2)}`);
    }
  });
  console.log(
    `Level ${level.id} ${level.name.padEnd(15)} platforms ${String(level.platforms.length).padStart(2)}  stars ${String(level.stars.length).padStart(2)}  coins ${String(level.coins.length).padStart(2)}  gems ${level.gems.length}  blobs ${level.obstacles.length}  power-ups ${level.powerups.length}  checkpoints ${level.checkpoints.length}  hardest jump ${(worst * 100).toFixed(0)}% of max`,
  );
}

if (failures) {
  console.error(`\n${failures} jump(s) are too hard.`);
  process.exit(1);
}
console.log('\nAll jumps are possible with a normal jump.');
