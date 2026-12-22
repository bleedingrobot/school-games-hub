import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'mazeduel',
  name: 'Maze Duel',
  newFrom: '2026-12-23',
  pulseUnit: 'maths sets',
  dailyLimit: 'new rivals',
  maths: 'easy',
  duo: { emoji: '🗝️', blurb: 'Race for the keys and the gate' },
  quests: [
    { id: 'mazeduel-daily', name: 'Maze Day', rule: 'days', amount: 2, goal: 'Finish 2 matches (won or not)', unit: { one: 'match', many: 'matches' }, spark: '🗝️' },
    { id: 'mazeduel-total', name: 'Maze Week', rule: 'total', amount: 12, goal: 'Finish 12 matches (won or not)', unit: { one: 'match', many: 'matches' }, spark: '🚪' },
  ],
  news: [
    {
      id: 'mazeduel-new-game-2026-12-23',
      date: '2026-12-23',
      emoji: '🗝️',
      title: 'New game: Maze Duel',
      text: 'Race a friend for the keys and the gate! Right answers fill your bag.',
    },
  ],
};

export default hub;
