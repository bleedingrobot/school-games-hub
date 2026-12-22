import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'toybox',
  name: 'Toybox Crew',
  newFrom: '2026-12-22',
  pulseUnit: 'maths sets',
  dailyLimit: 'new jobs',
  maths: 'easy',
  quests: [
    { id: 'toybox-daily', name: 'Toybox Day', rule: 'days', amount: 2, goal: 'Finish 2 goes (won or not)', unit: { one: 'go', many: 'goes' }, spark: '🧱' },
    { id: 'toybox-total', name: 'Toybox Week', rule: 'total', amount: 12, goal: 'Finish 12 goes (won or not)', unit: { one: 'go', many: 'goes' }, spark: '🏗️' },
  ],
  news: [
    {
      id: 'toybox-new-game-2026-12-22',
      date: '2026-12-22',
      emoji: '🏗️',
      title: 'New game: Toybox Crew',
      text: 'Help tiny builders stack, smash and tidy! Maths wins you Power tea and new hats.',
    },
  ],
};

export default hub;
