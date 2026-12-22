// ---------- a go on Sweet Road: the arena set for the tray, its goal and bonus goal, and its end ----------
const road = roadRead(save.json('bite.road'));
const roadSave = () => save.set('bite.road', road);
let trayNo = 0, // the tray being played, or picked on the map
  myTray = null; // the pupil's own tray (Looks) while the road shows its world's one
const onRoad = () => mode === 'road';
const roadToday = () => hub.today || String(todayKey());
const roadStateOf = (i) => roadState(road, i, roadToday(), hub.newTrays);
const goalText = (g) => t('goal.' + g[0], g[1]);
const CAKE_PALS = [makePal('Cake', 22, 62, 58), makePal('Cake', 345, 86, 80), makePal('Cake', 160, 48, 74), makePal('Cake', 46, 92, 70)];

function roadStart() {
  // called by runStart, before the first life: the tray's own rules stand in for a difficulty
  const tray = ROAD[trayNo],
    ease = roadEase(tray, road.misses[trayNo]);
  DIFFS.road = ease;
  diff = 'road';
  day = tray.twist || null;
  timeLeft = ease.time;
  run.road = { i: trayNo, tray, ease, goal: 0, bonus: 0, clear: false, endT: 0, cake: null, cakeAt: 0 };
  if (myTray === null) myTray = chosenTray;
  setTray(worldOf(trayNo), true);
  clearSpecials(true);
  if (trayNo < 5) for (const b of blobs) if (b.kind === 'hedgehog') b.alive = false;
  for (const b of blobs) if (b.ai && !b.kind && b.mass > tray.cap) b.mass = rand(14, tray.cap * 0.6);
  pirAt = cakeAt = time + 1e9; // only the trays whose twist brings them have packs and cakes
  twistStart(day);
}
function roadRestore() {
  // back in the menu, or on to another mode: the pupil's own tray again
  if (myTray !== null) setTray(myTray, true);
  myTray = null;
}
function roadCount(type, n, absolute) {
  // mission() sends every counted action here too
  const r = run.road;
  if (!r) return;
  const add = (have, g) => (g[0] !== type ? have : Math.min(g[1], absolute ? Math.max(have, Math.floor(n)) : have + n));
  r.goal = add(r.goal, r.tray.goal);
  r.bonus = add(r.bonus, r.tray.bonus);
}
function roadCake() {
  // the tray's boss: the same cake as free play's, in the world's colours
  const r = run.road,
    left = r.cake ? Math.max(60, r.cake.b.mass) : r.ease.boss;
  const c = bossSpawn(left, 0, CAKE_PALS[Math.floor(r.i / 5)]);
  c.full = r.ease.boss;
  c.b.boss.turn *= 0.8 + 0.08 * Math.floor(r.i / 5);
  r.cake = c;
}
function roadTick(dt) {
  const r = run.road;
  if (!r || !runActive) return;
  if (r.tray.boss && !r.clear && player && player.alive) {
    if (!r.cake) {
      if (!r.cakeAt) r.cakeAt = time + 3;
      if (time >= r.cakeAt) {
        roadCake();
        announce(t('ann.boss', `<b>${r.tray.name.replace(' Boss', '')}</b>`), t('ann.bossBig'));
      }
    } else if (!r.cake.b.alive) roadCake();
    else bossStep(r.cake, dt, 0, null);
  }
  if (r.tray.bonus[0] === 'safe') r.bonus = run.deaths ? 0 : 1;
  if (!r.clear && r.goal >= r.tray.goal[1]) {
    r.clear = true;
    if (player && player.alive) floatText(player.x, player.y - player.Rs - 70 / cam.z, t('road.clear'), '#ffd23f', 34);
    addFeed(`<b>${t('road.clear')}</b> ${t('road.bonus', goalText(r.tray.bonus))}`, 5200);
    Sfx.ding(6);
    Sfx.power();
    haptic(25);
    hudT = 0;
  }
  const all = r.clear && r.bonus >= r.tray.bonus[1];
  if (r.clear && (all || r.tray.bonus[0] === 'safe')) {
    // nothing left to win here: a moment to enjoy it, then the card
    r.endT += dt;
    if (player) player.safe = true;
    if (r.endT > 1.3) return roadFinish();
  }
  const btn = $('finish'),
    show = r.clear && !r.endT;
  if (btn.classList.contains('hidden') === show) btn.classList.toggle('hidden', !show);
}
function roadFinish() {
  // a cleared tray ends when its bonus is won, the clock runs out or the pupil taps Finish
  if (!runActive || !run.road || !run.road.clear) return;
  annReset();
  if (player && player.alive) {
    tally();
    player.safe = true;
  }
  stick.id = -1;
  stick.on = false;
  input.dashHeld = false;
  killer = null;
  runEnd();
  state = 'won';
  showOver();
}
function roadSettle() {
  // from runEnd, once: stars, misses and today's count, and the arena goes back to normal
  const r = run.road;
  if (!r) return;
  r.had = roadStars(road, r.i).slice();
  r.first = roadEnd(road, r.i, r.clear, r.clear && r.bonus >= r.tray.bonus[1], roadToday());
  roadSave();
  for (const b of blobs) if (b.boss) b.alive = false;
  $('finish').classList.add('hidden');
  cakeAt = time + 35;
  pirAt = time + 40;
}
$('finish').addEventListener('click', roadFinish);
function roadLine() {
  // the HUD pill: how far along the goal is, then the bonus goal once the tray is cleared
  const r = run.road;
  if (!r || !runActive) return ['', -1];
  const g = r.clear ? r.tray.bonus : r.tray.goal,
    have = r.clear ? r.bonus : r.goal;
  if (g[0] === 'safe') return [t('road.clear'), 1];
  if (g[0] === 'boss') {
    const p = r.cake ? clamp(1 - r.cake.b.mass / r.cake.full, 0, 1) : 0;
    return [`${t('pill.boss')} ${Math.round(p * 100)}%`, p];
  }
  return [`${t('pill.' + g[0])} ${Math.floor(have)}/${g[1]}`, clamp(have / g[1], 0, 1)];
}
