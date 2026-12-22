import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'dash',
  name: 'Delivery Dash',
  newFrom: '2026-12-22',
  pulseUnit: 'maths sets',
  dailyLimit: 'new rivals',
  maths: 'easy',
  duo: { emoji: '🚕', blurb: 'Race a friend through the city: gates, parcels and giant jumps' },
  quests: [
    { id: 'dash-daily', name: 'Dash Day', rule: 'days', amount: 2, goal: 'Finish 2 matches (won or not)', unit: { one: 'match', many: 'matches' }, spark: '🚕' },
    { id: 'dash-total', name: 'Dash Week', rule: 'total', amount: 12, goal: 'Finish 12 matches (won or not)', unit: { one: 'match', many: 'matches' }, spark: '📦' },
  ],
  news: [
    {
      id: 'dash-new-game-2026-12-22',
      date: '2026-12-22',
      emoji: '🚕',
      title: 'New game: Delivery Dash',
      text: 'Race a friend through a 3D city, live! Maths fills your turbo tank.',
    },
  ],
};

export default hub;
