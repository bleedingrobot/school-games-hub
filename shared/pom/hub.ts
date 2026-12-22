import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'pom',
  name: 'Pom Patrol',
  newFrom: '2026-12-22',
  pulseUnit: 'maths sets',
  dailyLimit: 'new patrols',
  maths: 'easy',
  quests: [
    { id: 'pom-daily', name: 'Den Watch', rule: 'days', amount: 2, goal: 'Finish 2 patrols (won or not)', unit: { one: 'patrol', many: 'patrols' }, spark: '🐾' },
    { id: 'pom-total', name: 'Guard the Biscuits', rule: 'total', amount: 12, goal: 'Finish 12 patrols (won or not)', unit: { one: 'patrol', many: 'patrols' }, spark: '🦴' },
  ],
  news: [
    {
      id: 'pom-new-game-2026-12-22',
      date: '2026-12-22',
      emoji: '🐕',
      title: 'New game: Pom Patrol',
      text: 'Fluffy dogs guard the den from cheeky cats! Maths wins you the Big Howl and new outfits.',
    },
  ],
};

export default hub;
