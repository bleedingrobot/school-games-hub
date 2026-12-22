import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'heist',
  name: 'Carrot Heist',
  newFrom: '2026-12-23',
  pulseUnit: 'maths sets',
  dailyLimit: 'new gardens',
  maths: 'easy',
  duo: { emoji: '🥕', blurb: 'Two rabbits, one hamper: grab carrots and dodge possums!' },
  quests: [
    { id: 'heist-daily', name: 'Heist Day', rule: 'days', amount: 2, goal: 'Finish 2 gardens or raids', unit: { one: 'garden', many: 'gardens' }, spark: '🥕' },
    { id: 'heist-total', name: 'Heist Week', rule: 'total', amount: 10, goal: 'Finish 10 gardens or raids', unit: { one: 'garden', many: 'gardens' }, spark: '🐰' },
  ],
  news: [
    {
      id: 'heist-new-game-2026-12-23',
      date: '2026-12-23',
      emoji: '🥕',
      title: 'New game: Carrot Heist',
      text: 'Two rabbits race the clock to bring the carrots home. Play with a friend or a computer rabbit!',
    },
  ],
};

export default hub;
