import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'barrelwing',
  name: 'Barrelwing',
  newFrom: '2026-12-22',
  pulseUnit: 'maths sets',
  dailyLimit: 'new stages',
  maths: 'easy',
  quests: [
    { id: 'barrelwing-daily', name: 'Barrelwing Day', rule: 'days', amount: 2, goal: 'Finish 2 runs (won or not)', unit: { one: 'run', many: 'runs' }, spark: '🐿️' },
    { id: 'barrelwing-total', name: 'Barrelwing Week', rule: 'total', amount: 12, goal: 'Finish 12 runs (won or not)', unit: { one: 'run', many: 'runs' }, spark: '🛢️' },
  ],
  news: [
    {
      id: 'barrelwing-new-game-2026-12-22',
      date: '2026-12-22',
      emoji: '🐿️',
      title: 'New game: Barrelwing',
      text: 'Run, flap and smash barrels to catch the Storm Baron! Maths wins you big boosts and new friends.',
    },
  ],
};

export default hub;
