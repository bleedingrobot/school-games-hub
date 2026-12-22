import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'kuma',
  name: 'Kuma & Tora',
  newFrom: '2026-12-23',
  pulseUnit: 'maths sets',
  dailyLimit: 'new levels',
  maths: 'easy',
  duo: { emoji: '🐻', blurb: 'A big bear and a small tiger: help each other home!' },
  quests: [
    { id: 'kuma-daily', name: 'Paw Day', rule: 'days', amount: 2, goal: 'Finish 2 levels or treks', unit: { one: 'level', many: 'levels' }, spark: '🐾' },
    { id: 'kuma-total', name: 'Paw Week', rule: 'total', amount: 10, goal: 'Finish 10 levels or treks', unit: { one: 'level', many: 'levels' }, spark: '🏮' },
  ],
  news: [
    {
      id: 'kuma-new-game-2026-12-23',
      date: '2026-12-23',
      emoji: '🐻',
      title: 'New game: Kuma & Tora',
      text: 'A big bear and a small tiger are walking home. Help each other, with a friend or with the computer!',
    },
  ],
};

export default hub;
