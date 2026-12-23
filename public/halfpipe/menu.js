// Games Hub: Skateboard Halfpipe's menu, end card, extra time and touch buttons (not in the original). Rides and parks
// unlock as the best score grows; the first go on a new one, a lucky start, extra time when the clock runs out and the
// session bonus each ask the hub for a maths question (made and marked by the school's server).
(function () {
  'use strict';
  const HP = window.Halfpipe;
  const hooks = window.HalfpipeHooks;
  const $ = (id) => document.getElementById(id);
  const cv = $('halfpipe');

  /** What unlocks when: the best score in any park. The first one of each is free. */
  const PARKS = [
    { id: 'pipe', name: 'Halfpipe', at: 0 },
    { id: 'street', name: 'Street park', at: 1500 },
    { id: 'bmx', name: 'BMX park', at: 8000, ride: 'bmx' },
  ];
  const RIDES = [
    { id: 'skate', name: 'Skateboard', at: 0 },
    { id: 'scooter', name: 'Stunt scooter', at: 3000 },
    { id: 'bmx', name: 'BMX', at: 5000 },
  ];
  const BEST_KEYS = ['halfpipe-best', 'halfpipe-best-street', 'halfpipe-best-bmx'];
  // Games Hub: the session bonus question opens by itself about a second after its card shows, at most once every two minutes.
  const AUTO_OFFER_GAP_MS = 120_000;
  let lastAutoOffer = 0;
  function autoOffer(stillThere, open) {
    setTimeout(() => {
      if (!stillThere() || Date.now() - lastAutoOffer < AUTO_OFFER_GAP_MS) return;
      lastAutoOffer = Date.now();
      open();
    }, 1000);
  }

  const cfg = () => Object.assign({ luckySeconds: 30, bonusPercent: 20, extraSeconds: 20 }, HUB.config || {});

  let park = 'pipe';
  let ride = 'skate';
  let free = false;
  let lucky = false;
  let busy = false;
  let lastOver = null;

  const num = (k) => parseInt(load(k), 10) || 0;
  const top = () => Math.max(0, ...BEST_KEYS.map(num));
  const tried = () => new Set((load('halfpipe-tried') || '').split(',').filter(Boolean));
  const unlocked = (item) => top() >= item.at;
  const isNew = (item, kind) => item.at > 0 && unlocked(item) && !tried().has(`${kind}:${item.id}`);
  // Sessions a day (James, 21 Dec 2026): the school's server says how many a pupil may start today (null = no limit) and
  // today's NZ date; the starts are counted in the game's own save, so the count follows the pupil.
  const allowed = () => (HUB.on && typeof HUB.turns === 'number' ? HUB.turns : null);
  const today = () => (HUB.on && HUB.today ? HUB.today : new Date().toISOString().slice(0, 10));
  const usedToday = () => {
    try {
      const d = JSON.parse(load('halfpipe-day') || 'null');
      return d && d.date === today() && Number.isFinite(d.n) ? d.n : 0;
    } catch (e) {
      return 0;
    }
  };
  const turnsLeft = () => (allowed() === null ? Infinity : Math.max(0, allowed() - usedToday()));
  const fmt = (n) => Number(n).toLocaleString('en-NZ');

  function note(text) {
    const el = $('menuNote');
    el.textContent = text;
    el.hidden = !text;
  }

  function pickButtons(holder, list, kind, current, onPick) {
    holder.textContent = '';
    for (const item of list) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pick';
      const open = unlocked(item);
      b.textContent = open ? item.name : `🔒 ${item.name}`;
      if (!open) b.classList.add('locked');
      if (isNew(item, kind)) b.classList.add('new');
      b.setAttribute('aria-pressed', String(item.id === current));
      b.addEventListener('click', () => {
        window.HalfpipeSound.unlock();
        window.HalfpipeSound.play('click');
        if (!open) return note(`${item.name} opens at a best score of ${fmt(item.at)}.`);
        note('');
        onPick(item.id);
      });
      holder.appendChild(b);
    }
  }

  function draw() {
    const parkItem = PARKS.find((p) => p.id === park);
    if (parkItem.ride) ride = parkItem.ride;
    pickButtons($('parks'), PARKS, 'park', park, (id) => { park = id; HP.setPark(id); remember(); draw(); });
    pickButtons($('rides'), RIDES, 'ride', ride, (id) => {
      if (parkItem.ride && id !== parkItem.ride) return note(`Only the ${RIDES.find((r) => r.id === parkItem.ride).name} rides in the ${parkItem.name}.`);
      ride = id; remember(); draw();
    });
    document.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.mode === 'free') === free)));
    $('best').textContent = `Best here: ${fmt(num(BEST_KEYS[PARKS.findIndex((p) => p.id === park)]))}` +
      (free ? ' (free ride doesn’t count for best)' : '');
    const n = allowed();
    const left = turnsLeft();
    $('turns').hidden = n === null;
    $('turns').textContent = left === 0 ? `🌙 That's ${n} sessions today! Come back tomorrow for more.` : `Sessions today: ${left} of ${n} left`;
    $('play').disabled = left === 0;
    $('lucky').hidden = lucky || free || left === 0;
    $('luckyOn').hidden = !lucky || free;
    const next = [...PARKS.map((p) => ({ ...p, kind: 'park' })), ...RIDES.map((r) => ({ ...r, kind: 'ride' }))]
      .filter((x) => !unlocked(x)).sort((a, b) => a.at - b.at)[0];
    $('unlockNote').textContent = next ? `Next to unlock: ${next.name} at a best score of ${fmt(next.at)}.` : 'Every park and ride is open!';
  }

  function remember() {
    store('halfpipe-choice', JSON.stringify({ park, ride, free }));
  }

  function showMenu(on) {
    hooks.menu = on;
    document.body.classList.toggle('menu', on);
    $('menu').hidden = !on;
    $('end').hidden = on;
    if (on) {
      draw();
      $('play').focus();
    } else cv.focus();
  }

  function markTried(kind, id) {
    const t = tried();
    t.add(`${kind}:${id}`);
    store('halfpipe-tried', [...t].join(','));
  }

  async function play() {
    if (busy) return;
    window.HalfpipeSound.unlock();
    if (turnsLeft() <= 0) return draw(); // today's sessions are used up
    const p = PARKS.find((x) => x.id === park);
    const r = RIDES.find((x) => x.id === ride);
    // A new park or ride: the first go needs a right answer, then it's yours.
    for (const [item, kind] of [[p, 'park'], [r, 'ride']]) {
      if (!isNew(item, kind)) continue;
      busy = true;
      const ok = await ask('wear', { name: item.name });
      busy = false;
      if (!ok) {
        note(`Not this time. Try another question to ride the ${item.name}, or pick another.`);
        return;
      }
      markTried(kind, item.id);
    }
    HP.setPark(park);
    HP.setVehicle(ride);
    HP.setFreeRide(free);
    store('halfpipe-sessions', String(num('halfpipe-sessions') + 1));
    if (allowed() !== null) store('halfpipe-day', JSON.stringify({ date: today(), n: usedToday() + 1 }));
    remember();
    lastOver = null;
    $('result').hidden = true;
    $('newBest').hidden = true;
    $('bonus').hidden = true;
    showMenu(false);
    HP.begin(lucky && !free ? cfg().luckySeconds : 0);
    lucky = false;
  }

  hooks.sfx = (n) => window.HalfpipeSound.play(n);

  hooks.timeUp = () => {
    $('end').hidden = true;
    $('timeUpLine').textContent = `Answer a maths question right for ${cfg().extraSeconds} more seconds.`;
    $('timeUp').hidden = false;
    $('extraYes').focus();
  };

  hooks.over = (o) => {
    lastOver = o;
    const before = new Set([...PARKS, ...RIDES].filter(unlocked).map((x) => x.name));
    $('result').textContent = o.freeRide ? `Free ride: ${fmt(o.score)} points` : `Session over: ${fmt(o.score)} points`;
    $('result').hidden = false;
    $('newBest').textContent = o.newBest ? '⭐ New best score!' : '';
    $('newBest').hidden = !o.newBest;
    $('bonus').hidden = o.freeRide || o.score <= 0;
    $('bonus').innerHTML = `✨ Bonus: +${cfg().bonusPercent}% score!<small>Answer a maths question</small>`;
    showMenu(true);
    unlockLine(before);
    if (!$('bonus').hidden) {
      autoOffer(() => lastOver === o && hooks.menu && !$('bonus').hidden && !busy, () => $('bonus').click());
    }
  };

  function unlockLine(before) {
    const now = [...PARKS, ...RIDES].filter(unlocked).map((x) => x.name).filter((n) => !before.has(n));
    if (now.length) note(`Unlocked: ${now.join(' and ')}!`);
    else note('');
  }

  $('extraYes').addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    const ok = await ask('rescue');
    busy = false;
    $('timeUp').hidden = true;
    if (ok) {
      $('end').hidden = false;
      cv.focus();
      HP.addTime(cfg().extraSeconds);
    } else HP.stop();
  });
  $('extraNo').addEventListener('click', () => {
    $('timeUp').hidden = true;
    HP.stop();
  });

  $('bonus').addEventListener('click', async () => {
    if (busy || !lastOver) return;
    busy = true;
    const before = new Set([...PARKS, ...RIDES].filter(unlocked).map((x) => x.name));
    const ok = await ask('bonus');
    busy = false;
    if (!ok && HUB.closed) return; // "Not now": the gold button stays
    $('bonus').hidden = true;
    if (!ok) return note('No bonus this time.');
    const add = HP.bonus(cfg().bonusPercent);
    lastOver.score += add;
    $('result').textContent = `Session over: ${fmt(lastOver.score)} points (+${fmt(add)} bonus)`;
    if (HP.best === lastOver.score && add > 0) { $('newBest').textContent = '⭐ New best score!'; $('newBest').hidden = false; }
    draw();
    unlockLine(before);
  });

  $('lucky').addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    const ok = await ask('lucky');
    busy = false;
    if (ok) lucky = true;
    else note('Not this time. Try another question, or just drop in.');
    draw();
  });

  document.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => {
    free = b.dataset.mode === 'free';
    remember();
    draw();
  }));
  $('play').addEventListener('click', () => void play());
  $('end').addEventListener('click', () => HP.stop());

  // Touch buttons (and a tap on the game = jump, from the original).
  if (window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches) document.body.classList.add('coarse');
  window.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') document.body.classList.add('coarse'); window.HalfpipeSound.unlock(); }, true);
  document.querySelectorAll('.touch button').forEach((bt) => {
    const k = bt.dataset.k;
    const up = () => { bt.classList.remove('on'); HP.press(k, false); };
    bt.addEventListener('pointerdown', (e) => { e.preventDefault(); bt.setPointerCapture(e.pointerId); bt.classList.add('on'); HP.press(k, true); });
    bt.addEventListener('pointerup', up);
    bt.addEventListener('pointercancel', up);
    bt.addEventListener('contextmenu', (e) => e.preventDefault());
  });

  // The game keeps its 960 x 540 drawing; the canvas is scaled to fit the window.
  function fit() {
    const stage = $('stage');
    const w = stage.clientWidth - 8;
    const h = stage.clientHeight - 8;
    const width = Math.max(160, Math.min(w, h * 16 / 9));
    cv.style.width = `${Math.round(width)}px`;
    cv.style.height = `${Math.round(width * 9 / 16)}px`;
  }
  window.addEventListener('resize', fit);
  new ResizeObserver(fit).observe($('stage'));

  ready(() => {
    try {
      const c = JSON.parse(load('halfpipe-choice') || '{}');
      if (PARKS.some((p) => p.id === c.park && unlocked(p))) park = c.park;
      if (RIDES.some((r) => r.id === c.ride && unlocked(r))) ride = c.ride;
      free = c.free === true;
    } catch (e) {
      // A new player: the halfpipe on a skateboard.
    }
    HUB.onMute = () => {};
    HP.setPark(park);
    HP.reloadBest();
    fit();
    showMenu(true);
  });
})();
