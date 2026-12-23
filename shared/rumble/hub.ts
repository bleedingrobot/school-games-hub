import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'rumble',
  name: 'Rumblewild',
  newFrom: '2026-12-24',
  pulseUnit: 'maths sets',
  dailyLimit: 'new rivals',
  maths: 'easy',
  duo: { emoji: '🃏', blurb: 'Cards that turn into critters on a board' },
  quests: [
    { id: 'rumble-daily', name: 'Rumble Day', rule: 'days', amount: 2, goal: 'Finish 2 battles (won or not)', unit: { one: 'battle', many: 'battles' }, spark: '🃏' },
    { id: 'rumble-total', name: 'Rumble Week', rule: 'total', amount: 10, goal: 'Finish 10 battles (won or not)', unit: { one: 'battle', many: 'battles' }, spark: '🏆' },
  ],
  news: [
    {
      id: 'rumble-new-game-2026-12-24',
      date: '2026-12-24',
      emoji: '🃏',
      title: 'New game: Rumblewild',
      text: 'Play cards that turn into critters, then battle on a board. Maths wins extra sparks.',
    },
  ],
};

export default hub;
