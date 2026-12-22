import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'tied',
  name: 'Tied Together',
  newFrom: '2026-12-22',
  pulseUnit: 'maths sets',
  dailyLimit: 'new levels',
  maths: 'easy',
  duo: { emoji: '🪢', blurb: 'Two friends, one rope: get to the finish!' },
  quests: [
    { id: 'tied-daily', name: 'Rope Day', rule: 'days', amount: 2, goal: 'Finish 2 levels or rushes', unit: { one: 'level', many: 'levels' }, spark: '🪢' },
    { id: 'tied-total', name: 'Rope Week', rule: 'total', amount: 10, goal: 'Finish 10 levels or rushes', unit: { one: 'level', many: 'levels' }, spark: '🎈' },
  ],
  news: [
    {
      id: 'tied-new-game-2026-12-22',
      date: '2026-12-22',
      emoji: '🪢',
      title: 'New game: Tied Together',
      text: 'Two friends, one rope! Climb, swing and pull each other up, with a friend or the computer.',
    },
  ],
};

export default hub;
