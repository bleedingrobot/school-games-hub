import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'doodledash',
  name: 'Doodle Dash',
  newFrom: '2026-12-22',
  pulseUnit: 'maths sets',
  dailyLimit: 'new rivals',
  maths: 'easy',
  duo: { emoji: '✏️', blurb: 'Race a friend to draw what Nib can guess' },
  quests: [
    { id: 'doodledash-daily', name: 'Doodle Day', rule: 'days', amount: 2, goal: 'Finish 2 matches (won or not)', unit: { one: 'match', many: 'matches' }, spark: '✏️' },
    { id: 'doodledash-total', name: 'Doodle Week', rule: 'total', amount: 12, goal: 'Finish 12 matches (won or not)', unit: { one: 'match', many: 'matches' }, spark: '🎨' },
  ],
  news: [
    {
      id: 'doodledash-new-game-2026-12-22',
      date: '2026-12-22',
      emoji: '✏️',
      title: 'New game: Doodle Dash',
      text: 'Race a friend to draw it first, live! Nib the robot guesses. Maths fills your ink pots.',
    },
  ],
};

export default hub;
