// ---------- input ----------
// WASD and the arrows steer like a stick pushed all the way; a mouse move hands control back to the mouse
const kb = { on: false, u: 0, d: 0, l: 0, r: 0 };
const KB_DIR = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' };
function kbClear() {
  kb.u = kb.d = kb.l = kb.r = 0;
}
addEventListener('keyup', (e) => {
  if (KB_DIR[e.code]) kb[KB_DIR[e.code]] = 0;
});
addEventListener('blur', kbClear); // a key let go in another window never sends its keyup here
function stickMove(e) {
  let dx = e.clientX - stick.bx,
    dy = e.clientY - stick.by,
    d = Math.hypot(dx, dy);
  if (d > STICK_R) {
    dx *= STICK_R / d;
    dy *= STICK_R / d;
    d = STICK_R;
    stick.bx = e.clientX - dx;
    stick.by = e.clientY - dy;
  } // the base trails the thumb
  stick.x = e.clientX;
  stick.y = e.clientY;
  const m = d / STICK_R;
  if (m > 0.14) {
    stick.vx = dx / (d || 1);
    stick.vy = dy / (d || 1);
    stick.mag = (m - 0.14) / 0.86;
    stick.moved = true;
  } else if (stick.moved) stick.mag = 0; // thumb back on the centre: stop and hold the heading
}
function stickEnd(e) {
  if (e.pointerId !== stick.id) return;
  stick.id = -1;
  stick.on = false;
  if (!stick.moved) stick.mag = stick.prev; // a plain tap changes nothing
}
cvs.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse') {
    setTouch(false);
    if (kb.on && Math.abs(e.movementX) + Math.abs(e.movementY) < 3) return; // a nudged desk is not a hand on the mouse
    kb.on = false;
    input.sx = e.clientX;
    input.sy = e.clientY;
  } else if (e.pointerId === stick.id) stickMove(e);
});
cvs.addEventListener('pointerup', stickEnd);
cvs.addEventListener('pointercancel', stickEnd);
addEventListener('gesturestart', (e) => e.preventDefault());
cvs.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false }); // no scroll, zoom or callout from the play field
for (const ev of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(ev, () => Sfx.init(), { passive: true, capture: true }); // iOS only unlocks sound on a finished tap
$('board').addEventListener('click', () => {
  // tap the rating to fold it down to the leader and you
  if (!touchMode) return;
  const m = $('board').classList.toggle('min');
  save.set('bite.lbmin', m ? '1' : '0');
  hudT = 0;
});
cvs.addEventListener('pointerdown', (e) => {
  Sfx.init();
  if (e.pointerType !== 'mouse') {
    setTouch(true);
    e.preventDefault();
    if (stick.id === -1 && state === 'play') {
      stick.id = e.pointerId;
      stick.on = true;
      stick.used = true;
      stick.moved = false;
      stick.prev = stick.mag;
      stick.bx = stick.x = e.clientX;
      stick.by = stick.y = e.clientY;
      try {
        cvs.setPointerCapture(e.pointerId);
      } catch (err) {}
    }
    return;
  }
  setTouch(false);
  input.sx = e.clientX;
  input.sy = e.clientY;
  if (e.pointerType === 'mouse' && e.button === 0 && state === 'play') input.dash = true;
  if (e.pointerType === 'mouse' && e.button === 2 && state === 'play') input.dodge = true;
});
cvs.addEventListener('contextmenu', (e) => e.preventDefault());
dashEl.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopPropagation();
  Sfx.init();
  if (e.pointerType !== 'mouse') {
    setTouch(true);
    input.dashHeld = true;
  }
  if (state === 'play') input.dash = true;
});
for (const ev of ['pointerup', 'pointercancel', 'pointerleave'])
  dashEl.addEventListener(ev, () => {
    input.dashHeld = false;
  });
dodgeEl.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopPropagation();
  Sfx.init();
  if (e.pointerType !== 'mouse') setTouch(true);
  if (state === 'play') input.dodge = true;
});
dodgeEl.addEventListener('click', (e) => {
  if (e.detail === 0 && state === 'play') input.dodge = true;
});
dashEl.addEventListener('click', (e) => {
  if (e.detail === 0 && state === 'play') input.dash = true;
}); // keyboard activation
addEventListener('keydown', (e) => {
  Sfx.init();
  if (hub.paused) return; // a question or a card of the hub is up
  if (e.key === 'Escape' && closePanels()) return;
  if (panelOpen()) return;
  if (cont.on) {
    if (e.key === 'Escape') contNo();
    if (e.key === 'Escape' || e.code === 'Space') return;
  }
  if (e.key === 'Escape' || e.code === 'KeyP') {
    if (!pauseEl.classList.contains('hidden')) closePause();
    else openPause();
    return;
  }
  if (!pauseEl.classList.contains('hidden')) return;
  if (KB_DIR[e.code] && state === 'play') {
    e.preventDefault(); // the arrows would scroll a page that can
    kb[KB_DIR[e.code]] = 1;
    kb.on = true;
    setTouch(false);
    return;
  }
  if (e.code === 'Space') {
    if (state === 'play') {
      e.preventDefault();
      input.dash = true;
    }
  } else if (e.code === 'KeyQ' && state === 'play') rushAsk();
  else if ((e.code === 'KeyE' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') && state === 'play')
    input.dodge = true; // E as well: five quick Shifts open Sticky Keys on Windows
  else if (e.code === 'KeyM') toggleMute();
});
function soundSet(on) {
  Sfx.on = on;
  muteEl.classList.toggle('muted', !on);
  muteEl.setAttribute('aria-label', t(on ? 'a.mute' : 'a.unmute'));
}
function toggleMute() {
  soundSet(!Sfx.on);
  hubSend({ type: 'sound', on: Sfx.on }); // the hub's switch is the same one
}
muteEl.addEventListener('click', () => {
  Sfx.init();
  toggleMute();
});
$('again').addEventListener('click', startGame);
function renderHats() {
  renderPick('hat');
  renderPick('eyes');
  renderPick('trail');
  renderPick('tray');
}
const skinsEl = $('skins'),
  bankEl = $('bank');
let ask = null, // the first of the two taps of a purchase: { slot, id }
  bankT = 0;
function renderBank(msg) {
  // the sugar balance; a message replaces it for a few seconds
  clearTimeout(bankT);
  bankEl.textContent = msg || t('bank', sugar);
  bankEl.classList.toggle('say', !!msg);
  if (msg) bankT = setTimeout(() => renderBank(), 4500);
}
const boxOf = (slot) => $(slot === 'hat' ? 'hats' : slot === 'skin' ? 'skins' : slot);
const chosenOf = (slot) =>
  slot === 'hat'
    ? chosenHat
    : slot === 'skin'
      ? chosenSkin
      : slot === 'eyes'
        ? chosenEyes
        : slot === 'trail'
          ? chosenTrail
          : slot === 'tray'
            ? chosenTray
            : null;
function lookSave() {
  save.set('bite.color', String(chosen));
  save.set('bite.hat', chosenHat);
  save.set('bite.eyes', chosenEyes);
  save.set('bite.trail', chosenTrail);
  save.set('bite.skin', chosenSkin);
}
function choose(slot, id) {
  if (slot === 'hat') chosenHat = id;
  else if (slot === 'skin') chosenSkin = id;
  else if (slot === 'eyes') chosenEyes = id;
  else if (slot === 'trail') chosenTrail = id;
  else if (slot === 'tray') setTray(id);
}
// the price tag of a closed item: its price, then a question after the first tap
function priceTag(slot, id) {
  const price = priceOf(slot, id);
  return ask && ask.slot === slot && ask.id === id
    ? `<small class="pz ask">${t('shop.buy')}</small>`
    : `<small class="pz${sugar >= price ? ' can' : ''}">${price}</small>`;
}
// one row of chips for hats (and later eyes, trail, tray): every item of the wardrobe slot, closed ones with a price
function renderPick(slot) {
  const box = boxOf(slot);
  if (!box) return;
  if (!owns(slot, chosenOf(slot))) choose(slot, WARDROBE[slot][0][0]);
  box.innerHTML = WARDROBE[slot]
    .map(([id]) => {
      const lock = !owns(slot, id),
        name = itemName(slot, id),
        why = lock ? t('shop.why', priceOf(slot, id)) : '';
      return `<button type="button" role="radio" aria-checked="${id === chosenOf(slot)}" aria-label="${name}${why}" data-slot="${slot}" data-id="${id}"${lock ? ' class="lock"' : ''}>${name}${lock ? priceTag(slot, id) : ''}</button>`;
    })
    .join('');
}
const renderRow = (slot) => (slot === 'skin' ? renderSkins() : renderPick(slot));
// a pending first tap does not outlive the menu: after a run or a round trip one tap must never buy
function clearAsk() {
  const was = ask;
  ask = null;
  if (was) renderRow(was.slot);
}
// the one tap logic of the shop: an owned item is chosen, a closed one is bought with two taps so a stray tap never spends sugar
function pickClick(slot, id) {
  const was = ask,
    name = itemName(slot, id);
  let redo = false;
  if (!owns(slot, id)) {
    const price = priceOf(slot, id);
    if (sugar < price) {
      ask = null;
      renderBank(t('shop.short', name, price, sugar));
    } else if (!ask || ask.slot !== slot || ask.id !== id) {
      ask = { slot, id };
      renderBank(t('shop.ask', name, price));
    } else {
      // a new look costs its sugar and a right answer; a wrong one costs nothing
      ask = null;
      if (asking) return;
      asking = true;
      hubAsk('look').then((right) => {
        asking = false;
        if (!right || !buyItem(slot, id)) return renderBank(t('shop.no', name));
        choose(slot, id);
        lookSave();
        Sfx.init();
        Sfx.power();
        haptic(20);
        renderRow(slot);
        renderBank(t('shop.got', name));
        const el = boxOf(slot).querySelector(`[data-id="${id}"]`);
        if (el && !calm) el.classList.add('bought'); // the new thing pops out of its row with a ring of sprinkles
        if (el) el.focus();
      });
    }
    redo = true;
  } else {
    ask = null;
    choose(slot, id);
    lookSave();
    redo = !!was;
  }
  if (redo) {
    renderRow(slot);
    if (was && was.slot !== slot) renderRow(was.slot);
  } else {
    for (const b of boxOf(slot).children) b.setAttribute('aria-checked', String(b.dataset.id === chosenOf(slot)));
  }
  const el = boxOf(slot).querySelector(`[data-id="${id}"]`);
  if (el) el.focus();
}
for (const slot of ['hat', 'skin', 'eyes', 'trail', 'tray'])
  if (boxOf(slot))
    boxOf(slot).addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (btn && btn.dataset.id) pickClick(slot, btn.dataset.id);
    });
function renderSkins() {
  if (!SKINS.some((k) => k[0] === chosenSkin)) chosenSkin = 'plain';
  if (!skinOpen(chosenSkin)) chosenSkin = 'plain';
  skinsEl.innerHTML = SKINS.map(([id, name]) => {
    const lock = !skinOpen(id),
      why = lock ? t('shop.why', priceOf('skin', id)) : '';
    return `<button type="button" role="radio" aria-checked="${id === chosenSkin}" aria-label="${name}${why}" title="${name}${why}" data-s="${id}" data-slot="skin" data-id="${id}"${lock ? ' class="lock"' : ''}><canvas width="92" height="92"></canvas>${lock ? priceTag('skin', id) : ''}</button>`;
  }).join('');
  skinsPainted = false;
  if (panelOpen() === 'looks') paintSkins();
}
// The previews are painted when their section is open: painting every pattern's tile (the whole-body ones at 512 with
// soft shadows) took about 0.7 s of a slow phone's start for a section that opens folded
let skinsPainted = false;
function paintSkins() {
  if (skinsPainted) return;
  skinsPainted = true;
  const pal = PALS[chosen];
  for (const btn of skinsEl.children) {
    // a little candy in the chosen flavour wearing each pattern
    const g = btn.firstChild.getContext('2d'),
      art = skinTile(btn.dataset.s),
      R = 42,
      t = (art.span * R * 256) / 256;
    g.save();
    g.beginPath();
    g.arc(46, 46, R, 0, TAU);
    g.clip();
    const gr = g.createRadialGradient(31, 28, 3, 46, 46, 48);
    gr.addColorStop(0, pal.light);
    gr.addColorStop(0.55, pal.base);
    gr.addColorStop(1, pal.dark);
    g.fillStyle = gr;
    g.fillRect(0, 0, 92, 92);
    for (let i = -3; i <= 3; i++)
      for (let j = -3; j <= 3; j++) {
        const x = 46 - t / 2 + i * t,
          y = 46 - t / 2 + j * t;
        if (x > 92 || y > 92 || x + t < 0 || y + t < 0) continue;
        g.drawImage(art.c, x, y, t, t);
        if (art.fx && art.fx.c) g.drawImage(art.fx.c, x, y, t, t); // the living layer, standing still
      }
    g.restore();
    g.lineWidth = 4;
    g.strokeStyle = pal.rim;
    g.beginPath();
    g.arc(46, 46, R, 0, TAU);
    g.stroke();
    if (btn.classList.contains('lock')) {
      // padlock over a faded preview
      g.fillStyle = 'rgba(255,241,220,0.6)';
      g.beginPath();
      g.arc(46, 46, R + 2, 0, TAU);
      g.fill();
      g.fillStyle = '#3a2118';
      g.strokeStyle = '#3a2118';
      g.lineWidth = 5;
      g.fillRect(32, 44, 28, 22);
      g.beginPath();
      g.arc(46, 44, 9, Math.PI, 0);
      g.stroke();
    }
  }
}
function renderSwatches() {
  swEl.innerHTML = PALS.map(
    (p, i) =>
      `<button type="button" role="radio" aria-checked="${i === chosen}" aria-label="${p.name}" title="${p.name}" data-i="${i}" style="background:${p.base}"></button>`,
  ).join('');
}
swEl.addEventListener('click', (e) => {
  const t = e.target.closest('button');
  if (!t) return;
  chosen = +t.dataset.i;
  lookSave();
  renderSwatches();
  renderSkins();
  const el = swEl.querySelector(`[data-i="${chosen}"]`);
  if (el) el.focus();
});

