import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'weather',
  name: 'Tiny Weather',
  newFrom: '2026-12-23',
  pulseUnit: 'maths sets',
  dailyLimit: 'new forecasts',
  maths: 'easy',
  quests: [
    { id: 'weather-daily', name: 'Weather Watchers', rule: 'days', amount: 2, goal: 'Finish 2 forecasts', unit: { one: 'forecast', many: 'forecasts' }, spark: '🌦️' },
    { id: 'weather-total', name: 'Happy Villages', rule: 'total', amount: 14, goal: 'Finish 14 forecasts', unit: { one: 'forecast', many: 'forecasts' }, spark: '🌈' },
  ],
  news: [
    {
      id: 'weather-new-game-2026-12-23',
      date: '2026-12-23',
      emoji: '☁️',
      title: 'New game: Tiny Weather',
      text: 'You are a small cloud looking after a village! Maths wins you big drinks and rainbows.',
    },
  ],
};

export default hub;
