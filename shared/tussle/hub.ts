import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'tussle',
  name: 'Tower Tussle',
  newFrom: '2026-12-23',
  pulseUnit: 'maths sets',
  dailyLimit: 'new rivals',
  maths: 'easy',
  duo: { emoji: '🏰', blurb: 'Play cards: build your tower, bump theirs' },
  quests: [
    { id: 'tussle-daily', name: 'Tower Day', rule: 'days', amount: 2, goal: 'Finish 2 matches (won or not)', unit: { one: 'match', many: 'matches' }, spark: '🏰' },
    { id: 'tussle-total', name: 'Tower Week', rule: 'total', amount: 12, goal: 'Finish 12 matches (won or not)', unit: { one: 'match', many: 'matches' }, spark: '🧱' },
  ],
  news: [
    {
      id: 'tussle-new-game-2026-12-23',
      date: '2026-12-23',
      emoji: '🏰',
      title: 'New game: Tower Tussle',
      text: 'A quick card duel! Build your tower to the clouds or bump theirs down, live with a friend.',
    },
  ],
};

export default hub;
