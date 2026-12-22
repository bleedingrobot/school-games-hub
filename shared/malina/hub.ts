import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'malina',
  name: 'Malina',
  newFrom: '2026-12-23',
  pulseUnit: 'maths sets',
  dailyLimit: 'new battles',
  maths: 'easy',
  duo: { emoji: '🍓', blurb: 'Guard the raspberry bush together!' },
  quests: [
    { id: 'malina-daily', name: 'Berry Day', rule: 'days', amount: 2, goal: 'Finish 2 battles or nights', unit: { one: 'battle', many: 'battles' }, spark: '🍓' },
    { id: 'malina-total', name: 'Berry Week', rule: 'total', amount: 10, goal: 'Finish 10 battles or nights', unit: { one: 'battle', many: 'battles' }, spark: '🌿' },
  ],
  news: [
    {
      id: 'malina-new-game-2026-12-23',
      date: '2026-12-23',
      emoji: '🍓',
      title: 'New game: Malina',
      text: 'Guard the raspberry bush! Build towers and swat the nibblers with a friend, or with Brock the badger.',
    },
  ],
};

export default hub;
