import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'tornado',
  name: 'Tornado Simulator',
  newFrom: '2026-12-22',
  pulseUnit: 'maths sets',
  dailyLimit: 'new storms',
  maths: 'easy',
  quests: [
    { id: 'tornado-daily', name: 'Twister Day', rule: 'days', amount: 2, goal: 'Finish 2 storms', unit: { one: 'storm', many: 'storms' }, spark: '🌪️' },
    { id: 'tornado-total', name: 'Twister Week', rule: 'total', amount: 12, goal: 'Finish 12 storms', unit: { one: 'storm', many: 'storms' }, spark: '🍃' },
  ],
  news: [
    {
      id: 'tornado-new-game-2026-12-22',
      date: '2026-12-22',
      emoji: '🌪️',
      title: 'New game: Tornado Simulator',
      text: 'You are the twister! Grow from a thin rope to a giant. Maths wins you new twister looks!',
    },
  ],
};

export default hub;
