// Games Hub additions (not in the original game): the hub's sound switch, the lucky snowflake maths moment, a tappable
// action prompt and touch controls (a stick and buttons) for iPads and phones.
import { G } from './state.js';
import { Audio } from './audio.js';
import { HUB, ask } from '../hub.js';

const $ = (id) => document.getElementById(id);

export function initHub({ interact, prompt }) {
  const cfg = Object.assign({ giftBonus: 25, flakeCoins: 20, flakeEvery: 90 }, HUB.config || {});
  G.hubConfig = cfg;

  // ---- the hub's sound switch: everything goes quiet through the master volume
  const applyMute = () => {
    if (!Audio.master || !Audio.ctx) return;
    Audio.master.gain.setTargetAtTime(HUB.muted ? 0 : 0.9, Audio.ctx.currentTime, 0.05);
  };
  HUB.onMute = applyMute;
  const init = Audio.init.bind(Audio);
  Audio.init = (...a) => { const r = init(...a); applyMute(); return r; };
  if (HUB.on) { const m = $('btn-music'); if (m) m.style.display = 'none'; }

  // ---- the action prompt ("F Cast a line") can be tapped
  prompt.style.pointerEvents = 'auto';
  prompt.style.cursor = 'pointer';
  prompt.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); if (G.mode === 'play') interact(); });

  // ---- the lucky snowflake: every so often, a right answer gives coins
  const flake = $('btn-flake');
  if (HUB.on && flake) {
    let wait = 30, asking = false;
    G.systems.push({ update(dt) {
      if (!G.started || asking) return;
      if (wait > 0) { if (G.mode === 'play') wait -= dt; flake.classList.toggle('hidden', true); return; }
      flake.classList.toggle('hidden', G.mode !== 'play');
    } });
    flake.addEventListener('click', () => {
      if (asking || wait > 0) return;
      asking = true; flake.classList.add('hidden');
      ask('flake').then((ok) => {
        asking = false; wait = cfg.flakeEvery;
        if (ok) { G.addCoins(cfg.flakeCoins); G.toast(`❄️ Lucky snowflake! +${cfg.flakeCoins} coins`, true); G.persist(true); }
      });
    });
  }

  // ---- speech bubbles never sit on top of each other: a bubble that would overlap one lower down moves up above it
  const labels = $('labels');
  G.systems.push({ update() {
    const els = [...labels.querySelectorAll('.bubble')];
    if (els.length < 2) { if (els[0]) els[0].style.marginTop = ''; return; }
    els.forEach((el) => { el.style.marginTop = ''; });
    const boxes = els.map((el) => ({ el, r: el.getBoundingClientRect() })).filter((b) => b.r.width).sort((x, y) => y.r.bottom - x.r.bottom);
    const placed = [];
    for (const b of boxes) {
      let top = b.r.top, bottom = b.r.bottom, moved = true;
      for (let guard = 0; moved && guard < 6; guard++) {
        moved = false;
        for (const o of placed) {
          if (b.r.left < o.right && b.r.right > o.left && top < o.bottom && bottom > o.top) {
            const up = bottom - o.top + 4; top -= up; bottom -= up; moved = true;
          }
        }
      }
      if (top !== b.r.top) b.el.style.marginTop = `${top - b.r.top}px`;
      placed.push({ left: b.r.left, right: b.r.right, top, bottom });
    }
  } });

  // ---- touch controls
  const touchy = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  if (touchy) buildTouch();
  else addEventListener('touchstart', function once() { removeEventListener('touchstart', once); buildTouch(); });
}

function key(code, down) {
  dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: code === 'Space' ? ' ' : code === 'Escape' ? 'Escape' : code, bubbles: true }));
}

function buildTouch() {
  if (G.touch) return;
  G.touch = true;
  document.body.classList.add('touchy');
  const pad = document.createElement('div');
  pad.id = 'touch-pad';
  pad.innerHTML = `
    <div class="tp-stick" id="tp-stick"><div class="tp-knob" id="tp-knob"></div></div>
    <div class="tp-btns">
      <button type="button" class="tp-btn tp-stop hidden" id="tp-stop" aria-label="Stop">✕<small>Stop</small></button>
      <button type="button" class="tp-btn" data-hold="KeyE" aria-label="Roll a snowball">⚪<small>Roll</small></button>
      <button type="button" class="tp-btn" data-hold="ShiftLeft" aria-label="Belly slide">🛷<small>Slide</small></button>
      <button type="button" class="tp-btn tp-big" data-hold="Space" aria-label="Jump, hold to glide">⬆<small>Jump</small></button>
      <button type="button" class="tp-btn tp-act" data-tap="KeyF" aria-label="Action">✋<small>Action</small></button>
    </div>`;
  document.body.appendChild(pad);

  // buttons: press and hold like a key
  pad.querySelectorAll('[data-hold],[data-tap]').forEach((b) => {
    const code = b.dataset.hold || b.dataset.tap;
    const up = () => { if (b.classList.contains('on')) { b.classList.remove('on'); key(code, false); } };
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); Audio.init(); b.setPointerCapture(e.pointerId); b.classList.add('on'); key(code, true); });
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
    b.addEventListener('lostpointercapture', up);
  });
  const stop = $('tp-stop');
  stop.addEventListener('pointerdown', (e) => { e.preventDefault(); key('Escape', true); key('Escape', false); });

  // the stick: drag from its middle; the penguin walks that way, relative to the camera
  const stick = $('tp-stick'), knob = $('tp-knob');
  let id = null, cx = 0, cy = 0;
  const R = 46;
  const move = (e) => {
    let dx = e.clientX - cx, dy = e.clientY - cy;
    const d = Math.hypot(dx, dy);
    if (d > R) { dx = dx / d * R; dy = dy / d * R; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    G.stick = { x: dx / R, z: dy / R };
  };
  const end = () => { id = null; knob.style.transform = ''; G.stick = null; stick.classList.remove('on'); };
  stick.addEventListener('pointerdown', (e) => {
    e.preventDefault(); Audio.init();
    const r = stick.getBoundingClientRect();
    cx = r.left + r.width / 2; cy = r.top + r.height / 2;
    id = e.pointerId; stick.setPointerCapture(id); stick.classList.add('on');
    move(e);
  });
  stick.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e); });
  stick.addEventListener('pointerup', end);
  stick.addEventListener('pointercancel', end);

  // Stop shows while fishing, brewing or in photo mode; the walking buttons hide then
  G.systems.push({ update() {
    const busy = G.mode !== 'play' && G.mode !== 'guide';
    stop.classList.toggle('hidden', !busy);
    pad.classList.toggle('tp-busy', busy);
    pad.classList.toggle('tp-hide', G.mode === 'guide' || !G.started);
  } });
}
