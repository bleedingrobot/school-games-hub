import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'rocketcars',
  name: 'Rocket Cars',
  newFrom: '2026-12-22',
  pulseUnit: 'maths sets',
  dailyLimit: 'new races',
  maths: 'easy',
  quests: [
    { id: 'rocketcars-daily', name: 'Race Day', rule: 'days', amount: 2, goal: 'Finish 2 races (won or not)', unit: { one: 'race', many: 'races' }, spark: '🚀' },
    { id: 'rocketcars-total', name: 'Race Week', rule: 'total', amount: 12, goal: 'Finish 12 races (won or not)', unit: { one: 'race', many: 'races' }, spark: '🏁' },
  ],
  news: [
    {
      id: 'rocketcars-new-game-2026-12-22',
      date: '2026-12-22',
      emoji: '🚀',
      title: 'New game: Rocket Cars',
      text: 'Fly a rocket car through caves and volcanoes! Maths wins you Rocket Boost and new cars.',
    },
  ],
};

export default hub;
