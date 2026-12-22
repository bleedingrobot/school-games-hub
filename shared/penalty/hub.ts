import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'penalty',
  name: 'Penalty Shootout',
  newFrom: '2026-12-22',
  pulseUnit: 'maths sets',
  dailyLimit: 'new rivals',
  maths: 'easy',
  duo: { emoji: '⚽', blurb: 'Kick, dive and bluff!' },
  quests: [
    { id: 'penalty-daily', name: 'Penalty Day', rule: 'days', amount: 2, goal: 'Finish 2 matches (won or not)', unit: { one: 'match', many: 'matches' }, spark: '⚽' },
    { id: 'penalty-total', name: 'Penalty Week', rule: 'total', amount: 12, goal: 'Finish 12 matches (won or not)', unit: { one: 'match', many: 'matches' }, spark: '🧤' },
  ],
  news: [
    {
      id: 'penalty-new-game-2026-12-22',
      date: '2026-12-22',
      emoji: '⚽',
      title: 'New game: Penalty Shootout',
      text: 'Kick, dive and bluff! Challenge a friend, and win rocket shots with maths.',
    },
  ],
};

export default hub;
