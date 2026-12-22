// ---------- loop & boot ----------
let last = 0,
  booted = false;
let perfAcc = 0,
  perfN = 0,
  goodWins = 0,
  lod = 0; // lod 0 = full detail, 1 = lighter, 2 = bare
let probe = null,
  lastUpAt = -99,
  upOffUntil = -99,
  workAcc = 0,
  lastResAt = -99;
const stepOff = { res: -99, lod: -99 }; // game time until which a kind of step is not tried again
function adapt(raw) {
  // keep the frame rate: try a smaller picture or less detail, keep whichever step actually helps
  if (SET.gfx !== 'auto' || raw > 0.1 || document.hidden) return;
  perfAcc += raw;
  perfN++;
  if (perfN < 45) return;
  const avg = perfAcc / perfN,
    work = workAcc / perfN;
  perfAcc = 0;
  perfN = 0;
  workAcc = 0; // seconds between frames; ms of our own script per frame
  const tight = work > fp * 620; // our own script fills most of a frame: frames are about to drop even if none has yet
  if (probe) {
    // did the last step buy anything? If not, undo it: the display itself is capped (iPhone low power mode) or the cause is elsewhere
    const pr = probe;
    probe = null;
    if ((pr.byWork ? work : avg) > pr.prev * 0.9) {
      if (pr.kind === 'res') {
        quality = pr.q;
        resize();
      } else lod = pr.l;
      stepOff[pr.kind] = time + 45;
      return;
    }
  }
  if (avg > 0.021 || tight) {
    const byWork = avg <= 0.021,
      prev = byWork ? work : avg; // judge the step by whatever called for it
    goodWins = 0;
    if (time - lastUpAt < 4) upOffUntil = time + 90; // the last step up was too much: stay put for a while
    const canLod = lod < 2 && time > stepOff.lod,
      canRes = quality > 0.5 && time > stepOff.res && (state !== 'play' || time - lastResAt > 12); // a new canvas size is a hitch of its own
    for (const k of byWork ? ['lod'] : work > 9 ? ['lod', 'res'] : ['res', 'lod']) {
      // less detail saves script time, a smaller picture saves drawing time
      if (k === 'lod' && canLod) {
        probe = { kind: 'lod', prev, byWork, l: lod };
        lod++;
        break;
      }
      if (k === 'res' && canRes) {
        probe = { kind: 'res', prev, byWork, q: quality };
        quality = Math.max(0.5, quality * 0.8);
        resize();
        lastResAt = time;
        break;
      }
    }
  } else if (avg < fp * 1.12 && work < Math.min(5, fp * 300)) {
    // every frame on time and most of it idle: there is room for more detail
    if (++goodWins >= 10 && time > upOffUntil) {
      goodWins = 0;
      if (lod > 0) {
        lod--;
        lastUpAt = time;
      } else if (quality < 1 && state !== 'play') {
        quality = Math.min(1, quality * 1.12);
        resize();
        lastUpAt = time;
      } // sharper picture only between rounds
    }
  } else goodWins = 0;
}
const tick = new Float32Array(15).fill(1 / 60),
  tickS = new Float32Array(15);
let tickI = 0,
  fp = 1 / 60,
  liteLod = -1,
  drawnAt = -1e9; // when the canvas was last drawn
function frame(now) {
  const raw = (now - last) / 1000;
  last = now;
  const still = paused || hub.paused;
  if (!still) adapt(raw); // a pause says nothing about the cost of a frame of play
  if (lod !== liteLod) {
    // less detail also stops the HUD's endless animations: while the canvas draws every frame the page restyles each running one
    liteLod = lod;
    document.body.classList.toggle('lite', lod > 0);
  }
  // a steady clock. The display ticks at a fixed rate while timers jitter around it (Safari rounds to whole milliseconds), so each frame
  // is snapped to a whole number of display ticks: bodies and camera then move by even steps instead of shivering
  let dt = raw > 0 ? raw : fp;
  if (raw > 0.002 && raw < 0.1) {
    tick[tickI] = raw;
    tickI = (tickI + 1) % 15;
    tickS.set(tick);
    tickS.sort();
    fp = tickS[4];
  } // the usual short frame is one display tick
  const n = Math.round(dt / fp);
  if (n >= 1 && n <= 3 && Math.abs(dt - n * fp) < fp * 0.3) dt = n * fp;
  if (dt > 0.05) dt = 0.05;
  const w0 = performance.now();
  contFrame(dt); // the way back's timer, in real time
  annFrame(dt, still); // the big word lives in real time: the swallow's slow-down does not drag it
  if (!still) {
    let sc = 1;
    if (slowT > 0) {
      slowT -= dt;
      sc *= 1 - slowDip * Math.sin((Math.PI * Math.max(0, slowT)) / slowLen);
    }
    update(dt * sc);
  } // swallowing someone whole: time dips and flows back, never stops
  // in a pause the world stands still: 15 redraws a second keep a resize right, the other ticks draw nothing 
  if (still && now - drawnAt < 1000 / 15 - 4) return requestAnimationFrame(frame);
  drawnAt = now;
  render();
  const wk = performance.now() - w0;
  workAcc += wk;
  requestAnimationFrame(frame);
}
function start() {
  if (booted) return;
  booted = true;
  const col = save.int('bite.color', -1);
  if (col >= 0 && col < PALS.length) chosen = col;
  best = Math.max(0, save.int('bite.best'));
  chosenHat = save.str('bite.hat') || 'none';
  chosenEyes = save.str('bite.eyes') || 'none';
  chosenTrail = save.str('bite.trail') || 'none';
  chosenTray = save.str('bite.tray') || 'choco';
  chosenSkin = save.str('bite.skin') || 'plain';
  if (save.str('bite.lbmin') === '1') $('board').classList.add('min');
  best3 = save.int('bite.best3');
  const st = save.json('bite.set', {});
  if (typeof st.lefty === 'boolean') SET.lefty = st.lefty;
  if (st.gfx === 'low' || st.gfx === 'high') SET.gfx = st.gfx;
  SET.music = st.music !== false; // on unless turned off
  if ([0.85, 1, 1.18].includes(st.bs)) SET.bs = st.bs;
  const dv = save.str('bite.diff');
  if (DIFFS[dv]) diff = dv;
  const sn = save.json('bite.seen');
  if (sn && typeof sn === 'object') seen = sn;
  const m = save.json('bite.m');
  if (m && Array.isArray(m.act) && Array.isArray(m.open)) {
    M.seq = m.seq | 0;
    M.act = m.act.filter((x) => x && typeof x.type === 'string' && x.need > 0);
    M.open = m.open.filter((x) => typeof x === 'string');
    M.owed = Math.max(0, m.owed | 0);
  }
  loadOwn();
  const bd = save.json('bite.board', {});
  if (bd.whole > 0) board.whole = Math.floor(bd.whole);
  trayNo = Math.max(0, roadNext(road));
  ledgerLoad(); // missions finished in a run the app never got to end (closed, or killed in the background): their sugar is still yours
  rollMissions();
  newcomer = best <= 0 && best3 <= 0; // the end of every run writes bite.best, so its absence means no run was ever finished
  if (save.has('bite.best')) newcomer = false;
  if (newcomer) document.body.classList.add('first');
  renderSwatches();
  renderSkins();
  renderHats();
  renderMenu();
  applySet();
  for (let i = 0; i < FOOD_TARGET; i++) addSprinkle();
  for (let i = 0; i < BOT_TARGET; i++) spawnBot(randomBotMass(true)).spawnT = 0;
  for (let i = 0; i < 50; i++) update(1 / 20); // 2.5 s of the arena before the first frame, in the largest step frame() allows
  menuTarget = pickMenuTarget();
  menuSwitchT = 14;
  if (menuTarget) {
    cam.x = menuTarget.x;
    cam.y = menuTarget.y;
  }
  last = performance.now();
  requestAnimationFrame(frame);
  hubSend({ type: 'ready' });
}
// for scripts/bite-play.mjs and looking into a problem: only with ?debug in the address
if (DEBUG)
  window.__bite = {
    ROAD,
    road,
    hub,
    M,
    input,
    save,
    run: () => run,
    player: () => player,
    blobs: () => blobs,
    state: () => state,
    timeLeft: () => timeLeft,
    sugar: () => sugar,
    time: () => time,
    album,
    albumCount,
    cont,
    clearRec: () => clearRec,
    newAI,
    update,
    render,
    startGame,
    toMenu,
    contAsk,
    contNo,
    showOver,
    openPanel,
    closePanels,
    ledgerAdd,
    renderMenu,
    setTouch,
    pickups: () => pickups,
    lick: () => fireTongue(player),
    rush: () => {
      run.rushed = true;
      rushOn();
    }, // what a right answer gives, without the question
    rushReady: () => runActive && !run.rushed && !rushEl.classList.contains('hidden'),
    halt: (on) => (paused = on), // the page's own clock waits while a script steps update()
    play(m, tray, d) {
      mode = m;
      if (tray !== undefined) trayNo = tray;
      if (d) diff = d;
      startGame();
    },
    twist: (id) => (dayForce = id),
    setTime: (v) => (timeLeft = v),
  };
if (window.matchMedia && matchMedia('(pointer: coarse)').matches && !matchMedia('(hover: hover)').matches) setTouch(true);
addEventListener('orientationchange', () => setTimeout(resize, 250));
start();
