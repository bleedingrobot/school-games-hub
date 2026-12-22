import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'ember',
  name: 'Ember Rescue',
  newFrom: '2026-12-22',
  pulseUnit: 'maths sets',
  dailyLimit: 'new nights',
  maths: 'easy',
  quests: [
    { id: 'ember-daily', name: 'Night Watch', rule: 'days', amount: 1, goal: 'Win 1 night', unit: { one: 'night', many: 'nights' }, spark: '🌙' },
    { id: 'ember-total', name: 'Sky Guardians', rule: 'total', amount: 8, goal: 'Win 8 nights', unit: { one: 'night', many: 'nights' }, spark: '🌟' },
  ],
  news: [
    {
      id: 'ember-new-game-2026-12-22',
      date: '2026-12-22',
      emoji: '🧙',
      title: 'New game: Ember Rescue',
      text: 'Wizards on guard! Keep the planets safe. Maths wins you Starlight and new wizards.',
    },
  ],
};

export default hub;
