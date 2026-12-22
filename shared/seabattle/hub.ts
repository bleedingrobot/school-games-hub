import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'seabattle',
  name: 'Sea Battle',
  newFrom: '2026-12-23',
  pulseUnit: 'maths sets',
  dailyLimit: 'new captains',
  maths: 'easy',
  duo: { emoji: '⚓', blurb: 'Hide your boats and find theirs' },
  quests: [
    { id: 'seabattle-daily', name: 'Sea Day', rule: 'days', amount: 2, goal: 'Finish 2 battles (won or not)', unit: { one: 'battle', many: 'battles' }, spark: '⚓' },
    { id: 'seabattle-total', name: 'Sea Week', rule: 'total', amount: 12, goal: 'Finish 12 battles (won or not)', unit: { one: 'battle', many: 'battles' }, spark: '🚢' },
  ],
  news: [
    {
      id: 'seabattle-new-game-2026-12-23',
      date: '2026-12-23',
      emoji: '⚓',
      title: 'New game: Sea Battle',
      text: 'Hide your boats, then find your friend’s, live! Maths wins pearls for dolphins and big splashes.',
    },
  ],
};

export default hub;
