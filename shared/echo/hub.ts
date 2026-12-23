import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'echo',
  name: 'Echo Cave',
  newFrom: '2026-12-23',
  pulseUnit: 'maths sets',
  dailyLimit: 'new caves',
  maths: 'easy',
  quests: [
    { id: 'echo-daily', name: 'Cave Scouts', rule: 'days', amount: 2, goal: 'Finish 2 caves', unit: { one: 'cave', many: 'caves' }, spark: '🦇' },
    { id: 'echo-total', name: 'Deep Explorers', rule: 'total', amount: 14, goal: 'Finish 14 caves', unit: { one: 'cave', many: 'caves' }, spark: '🌙' },
  ],
  news: [
    {
      id: 'echo-new-game-2026-12-23',
      date: '2026-12-23',
      emoji: '🦇',
      title: 'New game: Echo Cave',
      text: 'Squeak to see in the dark, but don’t wake the Grumps! Maths wins you firefly trails and Glow Berries.',
    },
  ],
};

export default hub;
