import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'siege',
  name: 'Snowball Siege',
  newFrom: '2026-12-22',
  pulseUnit: 'maths sets',
  dailyLimit: 'new jobs',
  maths: 'easy',
  quests: [
    { id: 'siege-daily', name: 'Siege Day', rule: 'days', amount: 2, goal: 'Finish 2 goes (won or not)', unit: { one: 'go', many: 'goes' }, spark: '🧱' },
    { id: 'siege-total', name: 'Siege Week', rule: 'total', amount: 12, goal: 'Finish 12 goes (won or not)', unit: { one: 'go', many: 'goes' }, spark: '🏗️' },
  ],
  news: [
    {
      id: 'siege-new-game-2026-12-22',
      date: '2026-12-22',
      emoji: '🏗️',
      title: 'New game: Snowball Siege',
      text: 'Help tiny builders stack, smash and tidy! Maths wins you Super snow and new hats.',
    },
  ],
};

export default hub;
