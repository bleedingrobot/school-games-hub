// ---------- the menu over the living arena, its panels and the Sweet Road map ----------
const PANELS = ['road', 'looks', 'album', 'jobs', 'opts'];
const panelOpen = () => PANELS.find((id) => !$(id).classList.contains('hidden')) || '';
function openPanel(id) {
  if (state !== 'menu') return;
  closePanels();
  if (id === 'road') renderRoad();
  else if (id === 'looks') renderBank();
  else if (id === 'jobs') renderMissions();
  else if (id === 'album') fillAlbumPanel();
  else if (id === 'opts') renderDiff();
  $(id).classList.remove('hidden');
  if (id === 'looks') paintSkins();
  const x = $(id).querySelector('.x');
  if (x) setTimeout(() => x.focus({ preventScroll: true }), 30);
}
function closePanels() {
  // true when one was open
  const id = panelOpen();
  if (!id) return false;
  $(id).classList.add('hidden');
  clearAsk();
  if (state === 'menu') renderMenu();
  return true;
}
menuEl.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.p) openPanel(b.dataset.p);
  else if (b.dataset.m) playMode(b.dataset.m);
  else if (b.dataset.h) hubSend({ type: b.dataset.h });
});
for (const id of PANELS) {
  $(id).querySelector('.x').addEventListener('click', closePanels);
  $(id).addEventListener('click', (e) => {
    if (e.target === $(id)) closePanels();
  });
}
function playMode(m, i) {
  if (state !== 'menu') return;
  mode = m;
  if (i !== undefined) trayNo = i;
  startGame();
}
function renderMenu() {
  // what each button leads to: the next tray, the bests, today's candy, the album and the sugar
  const n = roadNext(road),
    st = n < 0 ? '' : roadStateOf(n),
    today = dailyOf(todayKey()),
    db = dailyBest(today.key);
  $('roadSub').textContent = n < 0 ? t('road.done') : st === 'open' ? t('road.next', n + 1, ROAD[n].name) : t('road.tomorrow');
  $('roadN').textContent = `★ ${roadTotal(road)}`;
  $('freeSub').textContent = best ? t('menu.best', best) : t('menu.free');
  $('t3Sub').textContent = best3 ? t('menu.best', best3) : t('menu.t3');
  $('daySub').textContent = today.name + (db ? ` · ${t('menu.best', db)}` : '');
  $('albumSub2').textContent = `${albumCount()} / ${STICKERS.length}`;
  $('sugarN').textContent = sugar;
  lvlChip();
  if (n >= 0 && state === 'menu') trayNo = n;
}
// ---- the map: four worlds of five trays; a tap picks a tray, Play starts it ----
function renderRoad() {
  const next = roadNext(road);
  $('roadStars').textContent = t('road.stars', roadTotal(road));
  $('roadMap').innerHTML = WORLDS.map(
    (w, k) =>
      `<section class="wd w-${w}"><h3>${t('tray.' + w)}</h3><div class="wt">${[0, 1, 2, 3, 4]
        .map((j) => {
          const i = k * 5 + j,
            st = roadStateOf(i),
            s = roadStars(road, i),
            name = t('road.next', i + 1, ROAD[i].name),
            why = st === 'locked' ? t('road.locked') : st === 'tomorrow' ? t('road.tomorrow') : s.filter(Boolean).length + ' stars';
          return `<button type="button" data-i="${i}" class="tr ${st}${ROAD[i].boss ? ' boss' : ''}${i === next && st === 'open' ? ' next' : ''}" aria-pressed="${i === trayNo}" aria-label="${esc(name)}, ${esc(why)}"><b>${st === 'open' ? i + 1 : st === 'tomorrow' ? '🌙' : '🔒'}</b><i>${st === 'open' ? s.map((x, q) => `<u class="${x ? 'on' : ''}${q === 2 ? ' gd' : ''}">★</u>`).join('') : ''}</i></button>`;
        })
        .join('')}</div></section>`,
  ).join('');
  renderPickTray();
}
function renderPickTray() {
  const tray = ROAD[trayNo],
    st = roadStateOf(trayNo),
    s = roadStars(road, trayNo);
  $('pickT').textContent = t('road.next', trayNo + 1, tray.name);
  $('pickG').innerHTML =
    st === 'open'
      ? `<span class="${s[0] ? 'on' : ''}">★ ${esc(goalText(tray.goal))}</span><span class="${s[1] ? 'on' : ''}">★ ${esc(goalText(tray.bonus))}</span><span class="gd${s[2] ? ' on' : ''}">★ ${t('road.s3')}</span>`
      : `<span>${t(st === 'locked' ? 'road.locked' : 'road.tomorrow')}</span>`;
  $('pickGo').disabled = st !== 'open';
  for (const b of $('roadMap').querySelectorAll('.tr')) b.setAttribute('aria-pressed', String(+b.dataset.i === trayNo));
}
$('roadMap').addEventListener('click', (e) => {
  const b = e.target.closest('.tr');
  if (!b) return;
  trayNo = +b.dataset.i;
  renderPickTray();
});
$('pickGo').addEventListener('click', () => {
  if (roadStateOf(trayNo) === 'open') playMode('road', trayNo);
});
// the hub's pause: a question or one of its cards is over the game
function hubPause(on) {
  hub.paused = on;
  if (on) {
    kbClear();
    stick.id = -1;
    stick.on = false;
    stick.mag = 0;
    input.dashHeld = false;
  } else hudT = 0;
}
