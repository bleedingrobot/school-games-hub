// localStorage can throw (private windows, blocked site data) and can also come
// back empty. Keeping an in-memory copy means a swallowed write never produces a
// read that contradicts what the session just did.
//
// Games Hub: inside the hub the pupil's record lives in the hub's save (HUB.data, kept on the school's server), so a
// shared iPad never shows another pupil's best round. On its own the game keeps it in this browser, as the original did.

import { HUB, changed } from './hub.js';

const KEY = 'pocket-links.v1';
let mem = null;

function fresh() { return { best: null, rounds: 0, balls: ['white'], ball: 'white' }; }

export function loadRecord() {
  if (mem) return mem;
  try {
    const raw = HUB.on ? HUB.data.record : localStorage.getItem(KEY);
    mem = Object.assign(fresh(), raw ? JSON.parse(raw) : {});
  } catch {
    mem = fresh();
  }
  if (!Array.isArray(mem.balls)) mem.balls = ['white'];
  return mem;
}

export function saveRecord(rec, now) {
  mem = rec;
  const text = JSON.stringify(rec);
  if (HUB.on) {
    HUB.data.record = text;
    changed(now);
    return;
  }
  try {
    localStorage.setItem(KEY, text);
  } catch {
    /* in-memory copy above is still authoritative for this session */
  }
}
