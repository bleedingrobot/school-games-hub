import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'siege',
  name: 'Snowball Siege',
  newFrom: '2026-12-23',
  pulseUnit: 'maths sets',
  dailyLimit: 'new battles',
  maths: 'easy',
  quests: [
    { id: 'siege-daily', name: 'Snowball Day', rule: 'days', amount: 2, goal: 'Finish 2 goes (won or not)', unit: { one: 'go', many: 'goes' }, spark: '❄️' },
    { id: 'siege-total', name: 'Snowball Week', rule: 'total', amount: 12, goal: 'Finish 12 goes (won or not)', unit: { one: 'go', many: 'goes' }, spark: '🏰' },
  ],
  news: [
    {
      id: 'siege-new-game-2026-12-23',
      date: '2026-12-23',
      emoji: '⛄',
      title: 'New game: Snowball Siege',
      text: 'Lob snowballs from your fort and splat silly bosses! Maths wins you Super snow.',
    },
  ],
};

export default hub;
