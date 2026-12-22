import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'mates',
  name: 'Magnet Mates',
  newFrom: '2026-12-22',
  pulseUnit: 'maths sets',
  dailyLimit: 'new levels',
  maths: 'easy',
  duo: { emoji: '🧲', blurb: 'Two robots, one team: help each other!' },
  quests: [
    { id: 'mates-daily', name: 'Mate Day', rule: 'days', amount: 2, goal: 'Finish 2 levels or rushes', unit: { one: 'level', many: 'levels' }, spark: '🧲' },
    { id: 'mates-total', name: 'Mate Week', rule: 'total', amount: 10, goal: 'Finish 10 levels or rushes', unit: { one: 'level', many: 'levels' }, spark: '🔩' },
  ],
  news: [
    {
      id: 'mates-new-game-2026-12-22',
      date: '2026-12-22',
      emoji: '🧲',
      title: 'New game: Magnet Mates',
      text: 'Two robots, one team! Swing, pull and help each other, with a friend or a robot helper.',
    },
  ],
};

export default hub;
