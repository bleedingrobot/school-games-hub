// Level configuration and level-related logic
export const LEVELS = [
  // Level 1: Intro - two objectives, simple
  {
    moves: 15,
    objectives: [
      { symbol: '🎻', label: 'violin', count: 5 },
      { symbol: '🎹', label: 'piano', count: 5 }
    ],
    timer: 75,
  },

  // Level 2: Three objectives introduced, moderate
  {
    moves: 16,
    objectives: [
      { symbol: '🎺', label: 'trumpet', count: 6 },
      { symbol: '🥁', label: 'drum', count: 4 },
      { symbol: '🎻', label: 'violin', count: 4 }
    ],
    timer: 75,
  },

  // Level 3: Three objectives, higher counts introduced
  {
    moves: 16,
    objectives: [
      { symbol: '🎷', label: 'saxophone', count: 8 },
      { symbol: '🎺', label: 'trumpet', count: 6 },
      { symbol: '🎹', label: 'piano', count: 5 }
    ],
    timer: 75,
  },

  // Level 4: Three objectives, musical note introduced as objective
  {
    moves: 18,
    objectives: [
      { symbol: '🎵', label: 'musicalNote', count: 8 },
      { symbol: '🎷', label: 'saxophone', count: 6 },
      { symbol: '🥁', label: 'drum', count: 6 }
    ],
    timer: 75,
  },

  // Level 5: Three objectives, higher counts, timer tightens slightly
  {
    moves: 20,
    objectives: [
      { symbol: '🎻', label: 'violin', count: 8 },
      { symbol: '🎹', label: 'piano', count: 8 },
      { symbol: '🎺', label: 'trumpet', count: 6 }
    ],
    timer: 70,
  },

  // Level 6: Three objectives, distractor symbols, higher counts
  {
    moves: 20,
    objectives: [
      { symbol: '🎺', label: 'trumpet', count: 10 },
      { symbol: '🥁', label: 'drum', count: 8 },
      { symbol: '🎵', label: 'musicalNote', count: 6 }
    ],
    timer: 70,
  },

  // Level 7: Three objectives, lower moves, timer getting tighter
  {
    moves: 22,
    objectives: [
      { symbol: '🎷', label: 'saxophone', count: 10 },
      { symbol: '🎵', label: 'musicalNote', count: 8 },
      { symbol: '🥁', label: 'drum', count: 6 }
    ],
    timer: 65,
  },

  // Level 8: Timed rush - short timer, more distractors, fast-paced
  {
    moves: 24,
    objectives: [
      { symbol: '🎹', label: 'piano', count: 10 },
      { symbol: '🎻', label: 'violin', count: 10 },
      { symbol: '🎺', label: 'trumpet', count: 8 }
    ],
    timer: 60,
  },

  // Level 9: Four objectives, tight timer
  {
    moves: 26,
    objectives: [
      { symbol: '🎷', label: 'saxophone', count: 12 },
      { symbol: '🥁', label: 'drum', count: 10 },
      { symbol: '🎵', label: 'musicalNote', count: 8 },
      { symbol: '🎺', label: 'trumpet', count: 6 }
    ],
    timer: 55,
    comboChallenge: true,
  },

  // Level 10: Five objectives - end of act one!
  {
    moves: 28,
    objectives: [
      { symbol: '🎻', label: 'violin', count: 12 },
      { symbol: '🎹', label: 'piano', count: 10 },
      { symbol: '🎷', label: 'saxophone', count: 8 },
      { symbol: '🥁', label: 'drum', count: 8 },
      { symbol: '🎵', label: 'musicalNote', count: 6 }
    ],
    timer: 50,
    comboChallenge: true,
  },

  // Level 11: Act two begins - fresh start, two objectives, easier, breathing room before the ramp
  {
    moves: 25,
    objectives: [
      { symbol: '🎺', label: 'trumpet', count: 10 },
      { symbol: '🎵', label: 'musicalNote', count: 8 }
    ],
    timer: 90,
  },

  // Level 12: Three objectives, higher counts
  {
    moves: 26,
    objectives: [
      { symbol: '🎹', label: 'piano', count: 12 },
      { symbol: '🥁', label: 'drum', count: 10 },
      { symbol: '🎺', label: 'trumpet', count: 6 }
    ],
    timer: 85,
  },

  // Level 13: Three objectives, difficulty ramping again
  {
    moves: 28,
    objectives: [
      { symbol: '🎻', label: 'violin', count: 12 },
      { symbol: '🎵', label: 'musicalNote', count: 10 },
      { symbol: '🥁', label: 'drum', count: 8 }
    ],
    timer: 85,
  },

  // Level 14: Four objectives return
  {
    moves: 28,
    objectives: [
      { symbol: '🎹', label: 'piano', count: 12 },
      { symbol: '🎺', label: 'trumpet', count: 10 },
      { symbol: '🎵', label: 'musicalNote', count: 8 },
      { symbol: '🥁', label: 'drum', count: 6 }
    ],
    timer: 80,
  },

  // Level 15: Three objectives, higher counts, high saxophone count challenge
  {
    moves: 30,
    objectives: [
      { symbol: '🎷', label: 'saxophone', count: 14 },
      { symbol: '🎻', label: 'violin', count: 10 },
      { symbol: '🥁', label: 'drum', count: 8 }
    ],
    timer: 80,
  },

  // Level 16: Four objectives, balanced counts
  {
    moves: 30,
    objectives: [
      { symbol: '🎹', label: 'piano', count: 12 },
      { symbol: '🎵', label: 'musicalNote', count: 12 },
      { symbol: '🎻', label: 'violin', count: 10 },
      { symbol: '🥁', label: 'drum', count: 8 }
    ],
    timer: 75,
  },

  // Level 17: Four objectives, tighter, high counts
  {
    moves: 32,
    objectives: [
      { symbol: '🎺', label: 'trumpet', count: 14 },
      { symbol: '🎷', label: 'saxophone', count: 12 },
      { symbol: '🎵', label: 'musicalNote', count: 10 },
      { symbol: '🎹', label: 'piano', count: 8 }
    ],
    timer: 75,
  },

  // Level 18: Five objectives, tight timer
  {
    moves: 32,
    objectives: [
      { symbol: '🎻', label: 'violin', count: 14 },
      { symbol: '🥁', label: 'drum', count: 12 },
      { symbol: '🎺', label: 'trumpet', count: 10 },
      { symbol: '🎵', label: 'musicalNote', count: 8 },
      { symbol: '🎹', label: 'piano', count: 6 }
    ],
    timer: 70,
  },

  // Level 19: Five objectives, very tight timer
  {
    moves: 34,
    objectives: [
      { symbol: '🎷', label: 'saxophone', count: 14 },
      { symbol: '🎹', label: 'piano', count: 14 },
      { symbol: '🥁', label: 'drum', count: 12 },
      { symbol: '🎺', label: 'trumpet', count: 10 },
      { symbol: '🎵', label: 'musicalNote', count: 8 }
    ],
    timer: 65,
    comboChallenge: true,
  },

  // Level 20: the end of act two - all six instruments
  {
    moves: 35,
    objectives: [
      { symbol: '🎻', label: 'violin', count: 14 },
      { symbol: '🎹', label: 'piano', count: 14 },
      { symbol: '🎺', label: 'trumpet', count: 12 },
      { symbol: '🥁', label: 'drum', count: 10 },
      { symbol: '🎷', label: 'saxophone', count: 10 },
      { symbol: '🎵', label: 'musicalNote', count: 8 }
    ],
    timer: 60,
    comboChallenge: true,
  },

  // Level 21: Act three: a gentle start, two instruments
  {
    moves: 22,
    objectives: [
      { symbol: '🥁', label: 'drum', count: 12 },
      { symbol: '🎷', label: 'saxophone', count: 12 }
    ],
    timer: 90,
  },

  // Level 22: Three instruments again
  {
    moves: 23,
    objectives: [
      { symbol: '🎹', label: 'piano', count: 12 },
      { symbol: '🎻', label: 'violin', count: 12 },
      { symbol: '🎵', label: 'musicalNote', count: 10 }
    ],
    timer: 85,
  },

  // Level 23: Two big counts
  {
    moves: 24,
    objectives: [
      { symbol: '🎺', label: 'trumpet', count: 15 },
      { symbol: '🥁', label: 'drum', count: 15 }
    ],
    timer: 85,
  },

  // Level 24: Three instruments, fewer moves
  {
    moves: 24,
    objectives: [
      { symbol: '🎷', label: 'saxophone', count: 15 },
      { symbol: '🎵', label: 'musicalNote', count: 15 },
      { symbol: '🎹', label: 'piano', count: 12 }
    ],
    timer: 85,
  },

  // Level 25: Four instruments
  {
    moves: 26,
    objectives: [
      { symbol: '🎻', label: 'violin', count: 14 },
      { symbol: '🎺', label: 'trumpet', count: 14 },
      { symbol: '🥁', label: 'drum', count: 12 },
      { symbol: '🎹', label: 'piano', count: 10 }
    ],
    timer: 85,
  },

  // Level 26: One favourite to hunt
  {
    moves: 22,
    objectives: [
      { symbol: '🎵', label: 'musicalNote', count: 17 },
      { symbol: '🎷', label: 'saxophone', count: 10 }
    ],
    timer: 80,
  },

  // Level 27: Four instruments, higher counts
  {
    moves: 27,
    objectives: [
      { symbol: '🎹', label: 'piano', count: 16 },
      { symbol: '🥁', label: 'drum', count: 16 },
      { symbol: '🎷', label: 'saxophone', count: 14 },
      { symbol: '🎻', label: 'violin', count: 12 }
    ],
    timer: 85,
  },

  // Level 28: Three big counts
  {
    moves: 28,
    objectives: [
      { symbol: '🎺', label: 'trumpet', count: 19 },
      { symbol: '🎻', label: 'violin', count: 18 },
      { symbol: '🎵', label: 'musicalNote', count: 16 }
    ],
    timer: 85,
  },

  // Level 29: Five instruments
  {
    moves: 29,
    objectives: [
      { symbol: '🎷', label: 'saxophone', count: 16 },
      { symbol: '🎹', label: 'piano', count: 16 },
      { symbol: '🥁', label: 'drum', count: 14 },
      { symbol: '🎺', label: 'trumpet', count: 14 },
      { symbol: '🎵', label: 'musicalNote', count: 12 }
    ],
    timer: 85,
    comboChallenge: true,
  },

  // Level 30: The end of act three: all six
  {
    moves: 30,
    objectives: [
      { symbol: '🎻', label: 'violin', count: 16 },
      { symbol: '🎹', label: 'piano', count: 16 },
      { symbol: '🎺', label: 'trumpet', count: 15 },
      { symbol: '🥁', label: 'drum', count: 15 },
      { symbol: '🎷', label: 'saxophone', count: 13 },
      { symbol: '🎵', label: 'musicalNote', count: 13 }
    ],
    timer: 85,
    comboChallenge: true,
  },

  // Level 31: Act four: a breather
  {
    moves: 23,
    objectives: [
      { symbol: '🎻', label: 'violin', count: 13 },
      { symbol: '🎺', label: 'trumpet', count: 13 }
    ],
    timer: 90,
  },

  // Level 32: Three instruments
  {
    moves: 23,
    objectives: [
      { symbol: '🥁', label: 'drum', count: 15 },
      { symbol: '🎷', label: 'saxophone', count: 14 },
      { symbol: '🎹', label: 'piano', count: 12 }
    ],
    timer: 85,
  },

  // Level 33: Two very big counts
  {
    moves: 24,
    objectives: [
      { symbol: '🎵', label: 'musicalNote', count: 18 },
      { symbol: '🎹', label: 'piano', count: 17 }
    ],
    timer: 85,
  },

  // Level 34: Four instruments, fewer moves
  {
    moves: 25,
    objectives: [
      { symbol: '🎺', label: 'trumpet', count: 15 },
      { symbol: '🎻', label: 'violin', count: 15 },
      { symbol: '🎷', label: 'saxophone', count: 12 },
      { symbol: '🥁', label: 'drum', count: 12 }
    ],
    timer: 85,
  },

  // Level 35: Three big counts
  {
    moves: 26,
    objectives: [
      { symbol: '🎹', label: 'piano', count: 20 },
      { symbol: '🥁', label: 'drum', count: 18 },
      { symbol: '🎻', label: 'violin', count: 17 }
    ],
    timer: 85,
  },

  // Level 36: One favourite to hunt
  {
    moves: 24,
    objectives: [
      { symbol: '🎷', label: 'saxophone', count: 21 },
      { symbol: '🎺', label: 'trumpet', count: 10 }
    ],
    timer: 80,
  },

  // Level 37: Five instruments
  {
    moves: 29,
    objectives: [
      { symbol: '🎵', label: 'musicalNote', count: 18 },
      { symbol: '🎻', label: 'violin', count: 18 },
      { symbol: '🥁', label: 'drum', count: 16 },
      { symbol: '🎹', label: 'piano', count: 14 },
      { symbol: '🎷', label: 'saxophone', count: 12 }
    ],
    timer: 90,
    comboChallenge: true,
  },

  // Level 38: Two huge counts
  {
    moves: 30,
    objectives: [
      { symbol: '🎺', label: 'trumpet', count: 24 },
      { symbol: '🎷', label: 'saxophone', count: 23 }
    ],
    timer: 90,
  },

  // Level 39: Four big counts
  {
    moves: 31,
    objectives: [
      { symbol: '🥁', label: 'drum', count: 22 },
      { symbol: '🎹', label: 'piano', count: 21 },
      { symbol: '🎻', label: 'violin', count: 20 },
      { symbol: '🎵', label: 'musicalNote', count: 19 }
    ],
    timer: 90,
    comboChallenge: true,
  },

  // Level 40: The grand finale: all six, the biggest set
  {
    moves: 32,
    objectives: [
      { symbol: '🎻', label: 'violin', count: 20 },
      { symbol: '🎹', label: 'piano', count: 20 },
      { symbol: '🎺', label: 'trumpet', count: 19 },
      { symbol: '🥁', label: 'drum', count: 19 },
      { symbol: '🎷', label: 'saxophone', count: 17 },
      { symbol: '🎵', label: 'musicalNote', count: 17 }
    ],
    timer: 95,
    comboChallenge: true,
  }
];

export function getLevelConfig(levelNum) {
  return LEVELS[levelNum - 1];
}
