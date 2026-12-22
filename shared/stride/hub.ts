import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'stride',
  name: 'Iron Stride',
  newFrom: '2026-12-22',
  pulseUnit: 'maths sets',
  dailyLimit: 'new missions',
  maths: 'easy',
  quests: [
    { id: 'stride-daily', name: 'Stride Day', rule: 'days', amount: 2, goal: 'Finish 2 missions (won or not)', unit: { one: 'mission', many: 'missions' }, spark: '🦿' },
    { id: 'stride-total', name: 'Stride Week', rule: 'total', amount: 12, goal: 'Finish 12 missions (won or not)', unit: { one: 'mission', many: 'missions' }, spark: '🤖' },
  ],
  news: [
    {
      id: 'stride-new-game-2026-12-22',
      date: '2026-12-22',
      emoji: '🤖',
      title: 'New game: Iron Stride',
      text: 'Climb into a giant mech and stop the robots! Maths wins you Overdrive and new looks.',
    },
  ],
};

export default hub;
