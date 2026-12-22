import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'boundshot',
  name: 'Boundshot',
  newFrom: '2026-12-22',
  pulseUnit: 'maths sets',
  dailyLimit: 'new battles',
  maths: 'easy',
  duo: { emoji: '💥', blurb: 'Lob balls over the hills at a friend' },
  quests: [
    { id: 'boundshot-daily', name: 'Boom Day', rule: 'days', amount: 2, goal: 'Finish 2 battles (won or not)', unit: { one: 'battle', many: 'battles' }, spark: '💥' },
    { id: 'boundshot-total', name: 'Boom Week', rule: 'total', amount: 12, goal: 'Finish 12 battles (won or not)', unit: { one: 'battle', many: 'battles' }, spark: '🏆' },
  ],
  news: [
    {
      id: 'boundshot-new-game-2026-12-22',
      date: '2026-12-22',
      emoji: '💥',
      title: 'New game: Boundshot',
      text: 'Lob balls over the hills at a friend, live! Maths powers up your biggest shots.',
    },
  ],
};

export default hub;
