import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'fold',
  name: 'Fold',
  newFrom: '2026-12-23',
  pulseUnit: 'maths sets',
  dailyLimit: 'new rooms',
  maths: 'easy',
  quests: [
    { id: 'fold-daily', name: 'Paper Pushers', rule: 'days', amount: 2, goal: 'Finish 2 rooms', unit: { one: 'room', many: 'rooms' }, spark: '📄' },
    { id: 'fold-total', name: 'Great Folders', rule: 'total', amount: 14, goal: 'Finish 14 rooms', unit: { one: 'room', many: 'rooms' }, spark: '🦊' },
  ],
  news: [
    {
      id: 'fold-new-game-2026-12-23',
      date: '2026-12-23',
      emoji: '🦊',
      title: 'New game: Fold',
      text: 'Fold the paper so far-away places touch, then hop across! Maths wins you hints and Big Hops.',
    },
  ],
};

export default hub;
