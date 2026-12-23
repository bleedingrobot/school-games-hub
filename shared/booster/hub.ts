import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'booster',
  name: 'Booster Draft',
  newFrom: '2026-12-23',
  pulseUnit: 'maths sets',
  dailyLimit: 'new tables',
  maths: 'easy',
  quests: [
    { id: 'booster-daily', name: 'Draft Day', rule: 'days', amount: 1, goal: 'Finish a game (won or not)', unit: { one: 'game', many: 'games' }, spark: '🎁' },
    { id: 'booster-total', name: 'Draft Week', rule: 'total', amount: 6, goal: 'Finish 6 games (won or not)', unit: { one: 'game', many: 'games' }, spark: '🎴' },
  ],
  news: [
    {
      id: 'booster-new-game-2026-12-23',
      date: '2026-12-23',
      emoji: '🎁',
      title: 'New game: Booster Draft',
      text: 'Open a pack, keep one card and pass the rest on. Then your little army battles by itself! Your whole class can play at once.',
    },
  ],
};

export default hub;
