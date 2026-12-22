import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'ember',
  name: 'Ember Rescue',
  newFrom: '2026-12-22',
  pulseUnit: 'maths sets',
  dailyLimit: 'new missions',
  maths: 'easy',
  quests: [
    { id: 'ember-daily', name: 'Rescue Crew', rule: 'days', amount: 1, goal: 'Finish 1 mission', unit: { one: 'mission', many: 'missions' }, spark: '🚁' },
    { id: 'ember-total', name: 'Rescue Heroes', rule: 'total', amount: 8, goal: 'Finish 8 missions', unit: { one: 'mission', many: 'missions' }, spark: '🔥' },
  ],
  news: [
    {
      id: 'ember-new-game-2026-12-22',
      date: '2026-12-22',
      emoji: '🚁',
      title: 'New game: Ember Rescue',
      text: 'Fly a rescue helicopter! Save people, splash fires. Maths wins you Hero Time.',
    },
  ],
};

export default hub;
