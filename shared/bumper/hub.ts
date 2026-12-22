import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'bumper',
  name: 'Bumper Car Battle',
  newFrom: '2026-12-22',
  pulseUnit: 'maths sets',
  dailyLimit: 'new battles',
  maths: 'easy',
  quests: [
    { id: 'bumper-daily', name: 'Bumper Day', rule: 'days', amount: 2, goal: 'Win 2 battles (old ones count)', unit: { one: 'battle', many: 'battles' }, spark: '💥' },
    { id: 'bumper-total', name: 'Bumper Week', rule: 'total', amount: 12, goal: 'Win 12 battles (old ones count)', unit: { one: 'battle', many: 'battles' }, spark: '🏁' },
  ],
  news: [
    {
      id: 'bumper-new-game-2026-12-22',
      date: '2026-12-22',
      emoji: '💥',
      title: 'New game: Bumper Car Battle',
      text: 'Bump your rivals into the water! Maths wins you a Super Bumper and new drivers.',
    },
  ],
};

export default hub;
