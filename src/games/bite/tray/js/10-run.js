// ---------- the run lifecycle: a run starts, a shift starts, a life starts or ends, the run ends with its payout (see GLOSSARY.md) ----------
function runRecord(t0, lap) {
  // a run's own record: totals across its lives, its missions, its twist of the day, its win and its payout
  return {
    bites: 0,
    kills: 0,
    max: 0,
    deaths: 0,
    t0,
    sugar: 0,
    mis: [],
    lap: lap || 0,
    contUsed: false,
    day: null,
    rule: null,
    dayPrev: 0,
    dayNote: false,
    stk: null,
    rowDone: null,
    won: null,
    road: null, // the Sweet Road tray's own numbers (20-road-run)
    rushed: false, // this go's sugar rush was tried
    doubled: false, // so was the double at its end
    got: 0,
    froze: false,
    lvl: null,
    recShown: false,
  };
}
function runStart() {
  // a new run from the menu: fresh missions, record and pot, its clock or twist, its stages, the first life
  rollMissions();
  saveM();
  run = runRecord(time);
  for (const m of M.act) m.at = m.got;
  clearWrap();
  contClear();
  sugarReset();
  runActive = true;
  timeLeft = timed() ? 180 : 0;
  day = null;
  if (onRoad()) roadStart();
  else {
    roadRestore();
    if (mode === 'daily') startDaily();
  }
  stageStart();
  runLife(4);
  tutor = newcomer ? { prey: tutorPrey() } : null;
}
function runShift(lap) {
  // the next shift after a win: a run of its own, with its own missions, record, pot and way back
  annReset(); // a fresh shift, a fresh chain
  rollMissions();
  for (const m of M.act) m.at = m.got;
  saveM();
  run = runRecord(time, lap);
  sugarReset();
  contClear();
  runActive = true;
  state = 'play';
}
function runLife(spawnT) {
  // a life starts: a new candy on the field, and nothing of the old streak stays on the page
  const m0 = day === 'tiny' ? 16 : DIFFS[diff].start;
  shownMass = m0;
  const [x, y] = safeSpawn();
  player = new Blob({
    name: t('you'),
    pal: PALS[chosen],
    mass: m0,
    x,
    y,
    isPlayer: true,
    spawnT,
    hat: owns('hat', chosenHat) ? chosenHat : 'none',
    eyes: owns('eyes', chosenEyes) ? chosenEyes : 'none',
    trail: owns('trail', chosenTrail) ? chosenTrail : 'none',
    skin: skinOpen(chosenSkin) ? chosenSkin : 'plain',
  });
  blobs.push(player);
  state = 'play';
  killer = null;
  deadT = 0;
  cam.x = x;
  cam.y = y;
  input.sx = W / 2 + 1;
  input.sy = H / 2;
  stick.id = -1;
  stick.on = false;
  stick.mag = 0;
  input.dashHeld = false;
  streakClear();
}
function runDeath(by) {
  // the player's candy is gone: the way back may wait, a timed run brings it back, else the run ends
  clearWrap();
  annReset();
  tally();
  stick.id = -1;
  stick.on = false;
  input.dashHeld = false;
  state = 'dead';
  deadT = 0;
  killer = by;
  if (contCan()) {
    cont.pend = true; // the payout waits for the pupil's answer (10-continue)
    return;
  }
  if (timed() && runActive && timeLeft > 0) {
    run.deaths++;
    addFeed(t('feed.back'));
    return;
  } // the clock keeps running
  runEnd();
}

function runTimeUp() {
  // a timed run's clock ran out: the life on the field ends with the run
  annReset();
  if (player && player.alive) {
    tally();
    player.alive = false;
    spawnDust(player.x, player.y, player.pal, 0, 0, 12);
  }
  stick.id = -1;
  stick.on = false;
  input.dashHeld = false;
  killer = null;
  state = 'dead';
  deadT = 0;
  runEnd();
}

function runEnd() {
  // the payout and everything that closes a run; a run is active until it is paid, so a second call does nothing
  if (!runActive) return;
  clearWrap(); // a wrapper still running or in its reveal pays nothing
  sugarSettle();
  runActive = false;
  document.body.classList.remove('playing');
  prevBest = best;
  prevBest3 = best3;
  if (mode === 't3') best3 = Math.max(best3, Math.round(run.max));
  else if (mode === 'daily') run.froze = dailySave(run.day, Math.round(run.max));
  else if (mode === 'free') best = Math.max(best, Math.round(run.max));
  roadSettle();
  run.got = ledgerClose();
  run.lvl = lvlGain(runXp(run)); // the level-ups' sugar goes to the bank after the payout, in the same turn
  // a mission that made no headway in this whole run (deaths inside it count once) makes way after MIS_IDLE runs
  for (const m of M.act) if (m.got < m.need) m.idle = m.got > (m.at | 0) ? 0 : (m.idle | 0) + 1;
  M.act = M.act.filter((m) => !(m.idle >= MIS_IDLE));
  save.set('bite.best', String(best));
  save.set('bite.best3', String(best3));
  saveM();
  boardSave();
  hubSend({ type: 'finish' });
  if (tutor) tutor.prey.tame = false;
  tutor = null;
  if (newcomer) {
    newcomer = false; // from now on the menu is the full one
    document.body.classList.remove('first');
  }
}
// the hub's leaderboards read these (public.game_measures): biggest candy, best 3 Minutes, fastest Big Cake, candies swallowed whole
const board = { big: 0, three: 0, cake: 0, whole: 0 };
function boardSave() {
  board.big = Math.round(best);
  board.three = Math.round(best3);
  board.cake = clearRec.best;
  board.whole += run.kills;
  save.set('bite.board', board);
}
function runLeave() {
  // leaving to the menu ends the life still on the field and pays any run not paid yet
  if (cont.pend) contHide(); // leaving the offer pays the run as No thanks does
  if (state === 'play' && player && player.alive) {
    tally();
    player.alive = false;
  }
  runEnd(); // also a timed run waiting to bring the candy back
  if (state === 'won' && player) {
    player.alive = false;
    spawnDust(player.x, player.y, player.pal, 0, 0, 12);
  } // the run was paid out when the cake fell
}
function runTick(dt) {
  // once a frame, at the same point of update: the timed run's clock, the mass journal, and what follows a death
  if (runActive && timed()) {
    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      if (run.road && run.road.clear) roadFinish();
      else runTimeUp();
    }
  }
  if (state === 'play' && mode === 'free' && player && player.alive) contLog(dt);
  if (onRoad()) roadTick(dt);
  if (state === 'dead') {
    deadT += dt;
    if (cont.pend) {
      if (deadT > CONT.delay && !cont.on) contShow();
    } else if (runActive) {
      if (deadT > 1.6) {
        runLife(3);
        hudT = 0;
      }
    } // timed mode: back on the field
    else if (deadT > 1.1 && overEl.classList.contains('hidden')) showOver();
  }
}
