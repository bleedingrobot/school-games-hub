import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'valor',
  name: 'Valor Party',
  newFrom: '2026-12-23',
  pulseUnit: 'maths sets',
  dailyLimit: 'new bosses',
  maths: 'easy',
  quests: [
    { id: 'valor-daily', name: 'Boss Day', rule: 'days', amount: 2, goal: 'Finish 2 battles (won or not)', unit: { one: 'battle', many: 'battles' }, spark: '🛡️' },
    { id: 'valor-total', name: 'Boss Week', rule: 'total', amount: 12, goal: 'Finish 12 battles (won or not)', spark: '🐉', unit: { one: 'battle', many: 'battles' } },
  ],
  news: [
    {
      id: 'valor-new-game-2026-12-23',
      date: '2026-12-23',
      emoji: '🛡️',
      title: 'New game: Valor Party',
      text: 'Lead five heroes against 21 giant bosses! Maths wins you full power and new heroes.',
    },
  ],
};

export default hub;
