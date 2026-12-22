// Save as shared/<id>/hub.ts and fill in (docs/game-guide/3-files-and-clashes.md "The hub file"). Live example: shared/bite/hub.ts.
import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: '<id>',
  name: '<Game name>',
  newFrom: '<YYYY-MM-DD it goes live, NZ>',
  pulseUnit: 'maths sets', // what one scored_games row is
  dailyLimit: 'new levels', // what Unlimited today lifts; delete this line if nothing is limited to so many a day
  maths: 'easy', // the same as the game's group: 'easy' or 'complex'
  quests: [
    { id: '<id>-daily', name: '<Name> Day', rule: 'days', amount: 2, goal: 'Finish 2 goes (won or not)', unit: { one: 'go', many: 'goes' }, spark: '⭐' },
    { id: '<id>-total', name: '<Name> Week', rule: 'total', amount: 12, goal: 'Finish 12 goes (won or not)', unit: { one: 'go', many: 'goes' }, spark: '🏆' },
  ],
  news: [
    {
      id: '<id>-new-game-<YYYY-MM-DD>',
      date: '<YYYY-MM-DD>',
      emoji: '⭐',
      title: 'New game: <Game name>',
      text: '<What you do, and what maths wins you. Under about 90 letters.>',
    },
  ],
};

export default hub;
