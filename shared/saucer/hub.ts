import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'saucer',
  name: 'Saucer Snatch',
  newFrom: '2026-12-22',
  pulseUnit: 'maths sets',
  dailyLimit: 'new missions',
  maths: 'easy',
  quests: [
    { id: 'saucer-daily', name: 'Saucer Day', rule: 'days', amount: 2, goal: 'Finish 2 flights (won or not)', unit: { one: 'flight', many: 'flights' }, spark: '🛸' },
    { id: 'saucer-total', name: 'Saucer Week', rule: 'total', amount: 12, goal: 'Finish 12 flights (won or not)', unit: { one: 'flight', many: 'flights' }, spark: '🐄' },
  ],
  news: [
    {
      id: 'saucer-new-game-2026-12-22',
      date: '2026-12-22',
      emoji: '🛸',
      title: 'New game: Saucer Snatch',
      text: 'Fly a saucer and beam up the farm! Maths wins you the Mega Beam and new looks.',
    },
  ],
};

export default hub;
