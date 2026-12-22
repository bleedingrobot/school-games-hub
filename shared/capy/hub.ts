import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'capy',
  name: 'Capy Duel',
  newFrom: '2026-12-22',
  pulseUnit: 'maths sets',
  dailyLimit: 'new rivals',
  maths: 'easy',
  duo: { emoji: '🍊', blurb: 'Bonk a friend with a pillow or a pool noodle' },
  quests: [
    { id: 'capy-daily', name: 'Capy Day', rule: 'days', amount: 2, goal: 'Finish 2 matches (won or not)', unit: { one: 'match', many: 'matches' }, spark: '🍊' },
    { id: 'capy-total', name: 'Capy Week', rule: 'total', amount: 12, goal: 'Finish 12 matches (won or not)', unit: { one: 'match', many: 'matches' }, spark: '💦' },
  ],
  news: [
    {
      id: 'capy-new-game-2026-12-22',
      date: '2026-12-22',
      emoji: '🍊',
      title: 'New game: Capy Duel',
      text: 'Challenge a friend to a pillow fight, live! Maths puts oranges on your head.',
    },
  ],
};

export default hub;
