export const FRUIT_TYPES = Object.freeze([
  { id: "pear", name: "Pear", points: 1, weight: 14 },
  { id: "apple", name: "Apple", points: 2, weight: 14 },
  { id: "peach", name: "Peach", points: 3, weight: 13 },
  { id: "watermelon", name: "Watermelon", points: 5, weight: 12 },
  { id: "pineapple", name: "Pineapple", points: 8, weight: 10 },
  { id: "strawberry", name: "Strawberry", points: 10, weight: 9 },
  { id: "kiwi", name: "Kiwifruit", points: 10, weight: 9 },
  { id: "banana", name: "Banana", points: 20, weight: 6 },
  { id: "dragonfruit", name: "Dragon fruit", points: 50, weight: 1 },
]);

/**
 * Games Hub (James, 21 Dec 2026): ten levels at each speed, each about 3 minutes, starting very gently and ramping
 * slowly (the original's single Expert round was far too hard). A level's target is a share of the points the fruit
 * thrown in 3 minutes are worth, so faster levels ask for more points but about the same share.
 */
export const SPEEDS = Object.freeze([
  { id: "easy", name: "Easy", blurb: "Slow fruit · few bombs",
    speed: [0.78, 0.92], delay: [[1350, 1650], [1000, 1300]], group: [1, 1, 1, 2, 2, 2, 2, 2, 2, 2], bombs: [0.01, 0.04], share: [0.32, 0.45] },
  { id: "medium", name: "Busy", blurb: "Faster · more bombs",
    speed: [0.92, 1.02], delay: [[1100, 1400], [880, 1130]], group: [2, 2, 2, 2, 2, 3, 3, 3, 3, 3], bombs: [0.04, 0.065], share: [0.4, 0.5] },
  { id: "hard", name: "Expert", blurb: "Fastest · most bombs",
    speed: [1.0, 1.1], delay: [[920, 1170], [740, 970]], group: [3, 3, 3, 3, 3, 3, 3, 3, 3, 3], bombs: [0.06, 0.085], share: [0.45, 0.55] },
]);

export const LEVELS_PER_SPEED = 10;
/** Seconds the target is worked out from (about 3 minutes a level), and the clock (a little longer, so it's fair). */
export const LEVEL_PLAY_SECONDS = 180;
export const LEVEL_CLOCK_SECONDS = 210;
/** Winning this level of one speed opens level 1 of the next speed. */
export const OPENS_NEXT_SPEED = 5;

const AVERAGE_FRUIT_POINTS = FRUIT_TYPES.reduce((n, f) => n + f.points * f.weight, 0) / FRUIT_TYPES.reduce((n, f) => n + f.weight, 0);
const lerp = (a, b, t) => a + (b - a) * t;

function makeLevel(speed, number) {
  const t = (number - 1) / (LEVELS_PER_SPEED - 1);
  const launchDelay = [Math.round(lerp(speed.delay[0][0], speed.delay[1][0], t)), Math.round(lerp(speed.delay[0][1], speed.delay[1][1], t))];
  const maxGroup = speed.group[number - 1];
  const bombChance = Number(lerp(speed.bombs[0], speed.bombs[1], t).toFixed(3));
  const waves = LEVEL_PLAY_SECONDS / ((launchDelay[0] + launchDelay[1]) / 2000);
  const worth = waves * ((1 + maxGroup) / 2) * (1 - bombChance) * AVERAGE_FRUIT_POINTS;
  return {
    id: `${speed.id}-${number}`,
    speedId: speed.id,
    number,
    name: `${speed.name} ${number}`,
    seconds: LEVEL_CLOCK_SECONDS,
    targetScore: Math.max(50, Math.round((worth * lerp(speed.share[0], speed.share[1], t)) / 10) * 10),
    launchDelay,
    speed: Number(lerp(speed.speed[0], speed.speed[1], t).toFixed(3)),
    bombChance,
    maxGroup,
  };
}

/** Every level by id ("easy-1" … "hard-10"), in play order. The rest of the game still calls these DIFFICULTIES. */
export const DIFFICULTIES = Object.freeze(Object.fromEntries(
  SPEEDS.flatMap((speed) => Array.from({ length: LEVELS_PER_SPEED }, (_, i) => makeLevel(speed, i + 1))).map((l) => [l.id, l]),
));

/** The level after this one at the same speed, or null after level 10. */
export function nextLevel(levelId) {
  const level = DIFFICULTIES[levelId];
  return level && level.number < LEVELS_PER_SPEED ? `${level.speedId}-${level.number + 1}` : null;
}

/** Can this level be played, given the levels won so far? Easy 1 always; each level after one won; a new speed after
 *  level OPENS_NEXT_SPEED of the speed before it. */
export function levelOpen(levelId, won) {
  const level = DIFFICULTIES[levelId];
  if (!level) return false;
  if (level.number > 1) return won.includes(`${level.speedId}-${level.number - 1}`);
  const at = SPEEDS.findIndex((s) => s.id === level.speedId);
  return at === 0 || won.includes(`${SPEEDS[at - 1].id}-${OPENS_NEXT_SPEED}`);
}

const fruitById = new Map(FRUIT_TYPES.map((fruit) => [fruit.id, fruit]));

export function createRound(difficultyId) {
  const difficulty = DIFFICULTIES[difficultyId];
  if (!difficulty) {
    throw new Error(`Unknown difficulty: ${difficultyId}`);
  }

  return {
    difficultyId,
    score: 0,
    remainingSeconds: difficulty.seconds,
    status: "playing",
    endReason: null,
  };
}

export function sliceTarget(round, target) {
  if (round.status !== "playing") return round;

  if (target.kind === "bomb") {
    return { ...round, keptScore: round.score, score: 0, status: "lost", endReason: "bomb" };
  }

  const fruit = fruitById.get(target.fruitId);
  if (!fruit) return round;

  // Games Hub: a juice boost doubles the points, so the game can say how many this slice is worth.
  const score = round.score + (Number.isFinite(target.points) ? target.points : fruit.points);
  const targetScore = DIFFICULTIES[round.difficultyId].targetScore;
  if (score >= targetScore) {
    return { ...round, score, status: "won", endReason: "target" };
  }

  return { ...round, score };
}

/** Games Hub: a right answer after slicing a bomb (the score is kept) or when time ran out (more seconds). */
export function reviveRound(round, extraSeconds = 0) {
  if (round.status !== "lost" || round.endReason === "target") return round;
  const remainingSeconds = Math.max(round.remainingSeconds, 0) + extraSeconds;
  return { ...round, score: round.endReason === "bomb" ? round.keptScore ?? round.score : round.score, remainingSeconds, status: "playing", endReason: null };
}

export function updateRound(round, elapsedSeconds) {
  if (round.status !== "playing") return round;

  const remainingSeconds = Math.max(0, round.remainingSeconds - elapsedSeconds);
  if (remainingSeconds === 0) {
    return { ...round, remainingSeconds, status: "lost", endReason: "timeout" };
  }

  return { ...round, remainingSeconds };
}

export function pickFruit(random = Math.random) {
  const totalWeight = FRUIT_TYPES.reduce((sum, fruit) => sum + fruit.weight, 0);
  let value = random() * totalWeight;
  for (const fruit of FRUIT_TYPES) {
    value -= fruit.weight;
    if (value < 0) return fruit;
  }
  return FRUIT_TYPES.at(-1);
}
