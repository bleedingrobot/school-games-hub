import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'lands',
  name: 'Five Lands',
  newFrom: '2026-12-24',
  pulseUnit: 'maths sets',
  dailyLimit: 'new wizards',
  maths: 'easy',
  duo: { emoji: '🧙', blurb: 'Grow your magic and win the card duel' },
  quests: [
    { id: 'lands-daily', name: 'Wizard Day', rule: 'days', amount: 2, goal: 'Finish 2 duels (won or not)', unit: { one: 'duel', many: 'duels' }, spark: '✨' },
    { id: 'lands-total', name: 'Wizard Week', rule: 'total', amount: 12, goal: 'Finish 12 duels (won or not)', unit: { one: 'duel', many: 'duels' }, spark: '🧙' },
  ],
  news: [
    {
      id: 'lands-new-game-2026-12-24',
      date: '2026-12-24',
      emoji: '🧙',
      title: 'New game: Five Lands',
      text: 'A card duel! Grow your magic and call up creatures. Maths wins sparks to pay for cards.',
    },
  ],
};

export default hub;
