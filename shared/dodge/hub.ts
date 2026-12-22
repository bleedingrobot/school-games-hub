import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'dodge',
  name: 'Dodgeball Duel',
  newFrom: '2026-12-23',
  pulseUnit: 'maths sets',
  dailyLimit: 'new teams',
  maths: 'easy',
  duo: { emoji: '🤾', blurb: 'Throw, dodge and catch with your team' },
  quests: [
    { id: 'dodge-daily', name: 'Dodge Day', rule: 'days', amount: 2, goal: 'Finish 2 matches (won or not)', unit: { one: 'match', many: 'matches' }, spark: '🔴' },
    { id: 'dodge-total', name: 'Dodge Week', rule: 'total', amount: 12, goal: 'Finish 12 matches (won or not)', unit: { one: 'match', many: 'matches' }, spark: '🏐' },
  ],
  news: [
    {
      id: 'dodge-new-game-2026-12-23',
      date: '2026-12-23',
      emoji: '🤾',
      title: 'New game: Dodgeball Duel',
      text: 'Lead a team of animals against a friend’s, live! Maths wins you shields and super throws.',
    },
  ],
};

export default hub;
