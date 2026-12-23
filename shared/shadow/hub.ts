import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'shadow',
  name: 'Shadow Shift',
  newFrom: '2026-12-23',
  pulseUnit: 'maths sets',
  dailyLimit: 'new rooms',
  maths: 'easy',
  quests: [
    { id: 'shadow-daily', name: 'Lamp Lighters', rule: 'days', amount: 2, goal: 'Finish 2 rooms', unit: { one: 'room', many: 'rooms' }, spark: '💡' },
    { id: 'shadow-total', name: 'Shadow Walkers', rule: 'total', amount: 14, goal: 'Finish 14 rooms', unit: { one: 'room', many: 'rooms' }, spark: '🌙' },
  ],
  news: [
    {
      id: 'shadow-new-game-2026-12-23',
      date: '2026-12-23',
      emoji: '💡',
      title: 'New game: Shadow Shift',
      text: 'Move the lamp and walk on the shadows! Maths wins you hints and Moon Jumps.',
    },
  ],
};

export default hub;
