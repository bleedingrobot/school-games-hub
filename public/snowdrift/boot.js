// Games Hub: wait for the pupil's save from the hub (hub.js), then start the valley.
import { ready } from './hub.js';

ready(() => { import('./js/main.js'); });
