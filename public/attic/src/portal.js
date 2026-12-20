// Games Hub adapter (replaces the original portal.js, which wrapped ad-portal SDKs: no SDK, no ads here).
// The game keeps calling the same small API; inside the hub the save goes to the hub (src/hub.js) and the sound follows
// the hub's sound button. Rewards that the original gave for an ad come from a right maths answer instead (main.js `maths`).
import { HUB, load, ready, store } from './hub.js';

const hubStore = {
  getItem: (k) => load(k),
  setItem: (k, v) => store(k, v),
  removeItem: (k) => store(k, ''),
};

let settingsFn = null;

export const portal = {
  name: 'hub',
  hasAds: false,
  adsOk: false,
  get muted() { return HUB.muted; },
  get store() { return hubStore; },
  init: () => new Promise((res) => ready(res)),
  loadingDone() {},
  gameplayStart() {},
  gameplayStop() {},
  happy() {},
  midgame: () => Promise.resolve(),
  rewarded: () => Promise.resolve(false),
  onSettings(fn) {
    settingsFn = fn;
    HUB.onMute = () => { if (settingsFn) settingsFn(); };
  },
};
