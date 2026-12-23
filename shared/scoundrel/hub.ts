import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'scoundrel',
  name: 'Dungeon Scoundrel',
  newFrom: '2026-12-24',
  pulseUnit: 'maths sets',
  dailyLimit: 'new floors',
  maths: 'easy',
  quests: [
    { id: 'scoundrel-daily', name: 'Sneak Squad', rule: 'days', amount: 1, goal: 'Finish 1 dungeon trip', unit: { one: 'trip', many: 'trips' }, spark: '🦊' },
    { id: 'scoundrel-total', name: 'Pinch It Back', rule: 'total', amount: 10, goal: 'Finish 10 dungeon trips', unit: { one: 'trip', many: 'trips' }, spark: '💰' },
  ],
  news: [
    {
      id: 'scoundrel-new-game-2026-12-24',
      date: '2026-12-24',
      emoji: '🦊',
      title: 'New game: Dungeon Scoundrel',
      text: 'A dragon pinched the treasure. Pinch it back! Bop monsters, pick locks and meet 6 sneaky heroes.',
    },
  ],
};

export default hub;
