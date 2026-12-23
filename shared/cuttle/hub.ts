import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'cuttle',
  name: 'Cuttle Cove',
  newFrom: '2026-12-23',
  pulseUnit: 'maths sets',
  dailyLimit: 'new rivals',
  maths: 'easy',
  duo: { emoji: '🦑', blurb: 'Score points, sink cards, play sneaky tricks' },
  quests: [
    { id: 'cuttle-daily', name: 'Cove Day', rule: 'days', amount: 2, goal: 'Finish 2 matches (won or not)', unit: { one: 'match', many: 'matches' }, spark: '🦑' },
    { id: 'cuttle-total', name: 'Cove Week', rule: 'total', amount: 12, goal: 'Finish 12 matches (won or not)', unit: { one: 'match', many: 'matches' }, spark: '🐚' },
  ],
  news: [
    {
      id: 'cuttle-new-game-2026-12-23',
      date: '2026-12-23',
      emoji: '🦑',
      title: 'New game: Cuttle Cove',
      text: 'A sneaky card game under the sea! Score points, sink their cards and win pearls with maths.',
    },
  ],
};

export default hub;
