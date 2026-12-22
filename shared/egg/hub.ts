import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'egg',
  name: 'Egg Attack',
  newFrom: '2026-12-23',
  pulseUnit: 'maths sets',
  dailyLimit: 'new nests',
  maths: 'easy',
  duo: { emoji: '🥚', blurb: 'Two T-rexes, one egg: look after it together!' },
  quests: [
    { id: 'egg-daily', name: 'Nest Day', rule: 'days', amount: 2, goal: 'Finish 2 nests or Egg Watches', unit: { one: 'nest', many: 'nests' }, spark: '🥚' },
    { id: 'egg-total', name: 'Nest Week', rule: 'total', amount: 12, goal: 'Finish 12 nests or Egg Watches', unit: { one: 'nest', many: 'nests' }, spark: '🦖' },
  ],
  news: [
    {
      id: 'egg-new-game-2026-12-23',
      date: '2026-12-23',
      emoji: '🥚',
      title: 'New game: Egg Attack',
      text: 'Two T-rexes, one egg! Guard it, feed the baby and beat the bosses, with a friend or on your own.',
    },
  ],
};

export default hub;
