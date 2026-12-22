import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'volley',
  name: 'Blobby Beach Volley',
  newFrom: '2026-12-23',
  pulseUnit: 'maths sets',
  dailyLimit: 'new rivals',
  maths: 'easy',
  duo: { emoji: '🏐', blurb: 'Smash a beach ball over the net' },
  quests: [
    { id: 'volley-daily', name: 'Beach Day', rule: 'days', amount: 2, goal: 'Finish 2 matches (won or not)', unit: { one: 'match', many: 'matches' }, spark: '🏐' },
    { id: 'volley-total', name: 'Beach Week', rule: 'total', amount: 12, goal: 'Finish 12 matches (won or not)', unit: { one: 'match', many: 'matches' }, spark: '🏖️' },
  ],
  news: [
    {
      id: 'volley-new-game-2026-12-23',
      date: '2026-12-23',
      emoji: '🏐',
      title: 'New game: Blobby Beach Volley',
      text: 'Play a friend on their own device! Maths wins stars for a Super Smash.',
    },
  ],
};

export default hub;
