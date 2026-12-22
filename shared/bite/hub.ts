import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'bite',
  name: 'Bite',
  newFrom: '2026-12-22',
  pulseUnit: 'maths sets',
  dailyLimit: 'new trays',
  maths: 'easy',
  quests: [
    { id: 'bite-daily', name: 'Bite Day', rule: 'days', amount: 2, goal: 'Finish 2 goes (won or not)', unit: { one: 'go', many: 'goes' }, spark: '🍬' },
    { id: 'bite-total', name: 'Bite Week', rule: 'total', amount: 12, goal: 'Finish 12 goes (won or not)', unit: { one: 'go', many: 'goes' }, spark: '🎂' },
  ],
  news: [
    {
      id: 'bite-new-game-2026-12-22',
      date: '2026-12-22',
      emoji: '🍬',
      title: 'New game: Bite',
      text: 'Munch the sweets and grow! Maths wins you sugar rushes and new looks.',
    },
  ],
};

export default hub;
