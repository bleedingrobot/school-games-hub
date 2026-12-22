import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'domino',
  name: 'Domino Topple',
  newFrom: '2026-12-22',
  pulseUnit: 'maths sets',
  dailyLimit: 'new levels',
  maths: 'easy',
  quests: [
    { id: 'domino-daily', name: 'Topple Day', rule: 'days', amount: 2, goal: 'Finish 2 goes (won or not)', unit: { one: 'go', many: 'goes' }, spark: '🚩' },
    { id: 'domino-total', name: 'Topple Week', rule: 'total', amount: 12, goal: 'Finish 12 goes (won or not)', unit: { one: 'go', many: 'goes' }, spark: '🎉' },
  ],
  news: [
    {
      id: 'domino-new-game-2026-12-22',
      date: '2026-12-22',
      emoji: '🎉',
      title: 'New game: Domino Topple',
      text: 'Lay a long row, press GO and watch it all fall! Maths wins you new domino sets.',
    },
  ],
};

export default hub;
