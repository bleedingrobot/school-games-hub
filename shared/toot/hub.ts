import type { HubGame } from '../hubGame';

const hub: HubGame = {
  id: 'toot',
  name: 'Toot Together',
  newFrom: '2026-12-23',
  pulseUnit: 'maths sets',
  dailyLimit: 'new levels',
  maths: 'easy',
  duo: { emoji: '🦛', blurb: 'Two hippos, one raft: steer it with your toots!' },
  quests: [
    { id: 'toot-daily', name: 'Raft Day', rule: 'days', amount: 2, goal: 'Finish 2 rivers', unit: { one: 'river', many: 'rivers' }, spark: '🦛' },
    { id: 'toot-total', name: 'Raft Week', rule: 'total', amount: 10, goal: 'Finish 10 rivers', unit: { one: 'river', many: 'rivers' }, spark: '🦆' },
  ],
  news: [
    {
      id: 'toot-new-game-2026-12-23',
      date: '2026-12-23',
      emoji: '🦛',
      title: 'New game: Toot Together',
      text: 'Two hippos share one raft, and it only moves when you toot! Steer it down wild rivers with a friend or a computer hippo.',
    },
  ],
};

export default hub;
