import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'tandem',
  name: 'Tandem Drift',
  newFrom: '2026-12-22',
  pulseUnit: 'maths sets',
  dailyLimit: 'new tracks',
  maths: 'easy',
  duo: { emoji: '🚗', blurb: 'One car, two drivers: you steer, they do the pedals!' },
  quests: [
    { id: 'tandem-daily', name: 'Drive Day', rule: 'days', amount: 2, goal: 'Finish 2 drives', unit: { one: 'drive', many: 'drives' }, spark: '🚗' },
    { id: 'tandem-total', name: 'Drive Week', rule: 'total', amount: 10, goal: 'Finish 10 drives', unit: { one: 'drive', many: 'drives' }, spark: '🏁' },
  ],
  news: [
    {
      id: 'tandem-new-game-2026-12-22',
      date: '2026-12-22',
      emoji: '🚗',
      title: 'New game: Tandem Drift',
      text: 'One car, two drivers! One steers and one does the pedals, with a friend or with Dot the penguin.',
    },
  ],
};

export default hub;
