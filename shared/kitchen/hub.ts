import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'kitchen',
  name: 'Kitchen Sync',
  newFrom: '2026-12-23',
  pulseUnit: 'maths sets',
  dailyLimit: 'new kitchens',
  maths: 'easy',
  duo: { emoji: '🍳', blurb: 'Two chefs, one kitchen: chop, cook and serve together!' },
  quests: [
    { id: 'kitchen-daily', name: 'Kitchen Day', rule: 'days', amount: 2, goal: 'Finish 2 kitchens or rushes', unit: { one: 'kitchen', many: 'kitchens' }, spark: '🍳' },
    { id: 'kitchen-total', name: 'Kitchen Week', rule: 'total', amount: 10, goal: 'Finish 10 kitchens or rushes', unit: { one: 'kitchen', many: 'kitchens' }, spark: '🍽️' },
  ],
  news: [
    {
      id: 'kitchen-new-game-2026-12-23',
      date: '2026-12-23',
      emoji: '🍳',
      title: 'New game: Kitchen Sync',
      text: 'Two chefs, one busy kitchen! Chop, cook and serve before the orders run out, with a friend or a computer chef.',
    },
  ],
};

export default hub;
