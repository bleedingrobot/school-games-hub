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

export const DIFFICULTIES = Object.freeze({
  easy: {
    id: "easy",
    name: "Easy",
    seconds: 120,
    targetScore: 200,
    launchDelay: [900, 1200],
    speed: 0.9,
    bombChance: 0.035,
    maxGroup: 2,
  },
  medium: {
    id: "medium",
    name: "Busy",
    seconds: 300,
    targetScore: 800,
    launchDelay: [650, 900],
    speed: 1.08,
    bombChance: 0.075,
    maxGroup: 3,
  },
  hard: {
    id: "hard",
    name: "Expert",
    seconds: 600,
    targetScore: 2000,
    launchDelay: [440, 700],
    speed: 1.28,
    bombChance: 0.12,
    maxGroup: 4,
  },
});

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
