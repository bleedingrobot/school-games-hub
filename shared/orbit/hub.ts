import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'orbit',
  name: 'Spellbound Orbit',
  newFrom: '2026-12-22',
  pulseUnit: 'maths sets',
  dailyLimit: 'new nights',
  maths: 'easy',
  quests: [
    { id: 'orbit-daily', name: 'Night Watch', rule: 'days', amount: 1, goal: 'Win 1 night', unit: { one: 'night', many: 'nights' }, spark: '🌙' },
    { id: 'orbit-total', name: 'Sky Guardians', rule: 'total', amount: 8, goal: 'Win 8 nights', unit: { one: 'night', many: 'nights' }, spark: '🌟' },
  ],
  news: [
    {
      id: 'orbit-new-game-2026-12-22',
      date: '2026-12-22',
      emoji: '🧙',
      title: 'New game: Spellbound Orbit',
      text: 'Wizards on guard! Keep the planets safe. Maths wins you Starlight and new wizards.',
    },
  ],
};

export default hub;
