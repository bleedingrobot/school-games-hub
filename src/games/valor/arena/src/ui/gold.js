// The big gold glowing button for everything a maths question wins, with a small way to say no.
import { h } from './dom.js';

export function goldButton(text, onClick, line = '') {
  return h('button', { class: 'gold-btn', onClick }, h('strong', { text }), line ? h('span', { text: line }) : null);
}

export function skipButton(text, onClick) {
  return h('button', { class: 'skip-btn', text, onClick });
}
