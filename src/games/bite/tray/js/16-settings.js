// ---------- pause and settings ----------
const pauseEl = $('pause');
function applySet() {
  document.body.classList.toggle('lefty', SET.lefty);
  document.body.style.setProperty('--bs', String(SET.bs));
  for (const b of $('handSeg').children) b.setAttribute('aria-pressed', String((b.dataset.v === '1') === SET.lefty));
  for (const b of $('sizeSeg').children) b.setAttribute('aria-pressed', String(+b.dataset.v === SET.bs));
  for (const b of $('gfxSeg').children) b.setAttribute('aria-pressed', String(b.dataset.v === SET.gfx));
  for (const b of $('musSeg').children) b.setAttribute('aria-pressed', String((b.dataset.v === '1') === SET.music));
  if (SET.gfx === 'low') {
    lod = 2;
    quality = 0.75;
    probe = null;
    resize();
  } else if (SET.gfx === 'high') {
    lod = 0;
    quality = 1;
    probe = null;
    resize();
  } // 'auto' leaves it to adapt()
  save.set('bite.set', SET);
}
function openPause() {
  if (state !== 'play' || !player || !player.alive || paused || hub.paused) return;
  paused = true;
  pauseEl.classList.remove('hidden');
  saveM();
  setTimeout(() => $('resume').focus({ preventScroll: true }), 30);
}
function closePause() {
  pauseEl.classList.add('hidden');
  paused = false;
  hudT = 0;
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
}
$('pauseBtn').addEventListener('click', openPause);
$('resume').addEventListener('click', closePause);
$('pauseX').addEventListener('click', closePause);
$('overX').addEventListener('click', toMenu);
$('pMenu').addEventListener('click', toMenu);
$('toMenu').addEventListener('click', toMenu);
$('handSeg').addEventListener('click', (e) => {
  const t = e.target.closest('button');
  if (!t) return;
  SET.lefty = t.dataset.v === '1';
  applySet();
});
$('sizeSeg').addEventListener('click', (e) => {
  const t = e.target.closest('button');
  if (!t) return;
  SET.bs = +t.dataset.v;
  applySet();
});
$('gfxSeg').addEventListener('click', (e) => {
  const t = e.target.closest('button');
  if (!t) return;
  SET.gfx = t.dataset.v;
  if (SET.gfx === 'auto') {
    lod = 0;
    quality = 1;
    resize();
  }
  applySet();
});
$('musSeg').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  SET.music = b.dataset.v === '1';
  Sfx.init(); // a tap here may be the page's first: the music starts with the sounds
  applySet();
});
$('diffSeg').addEventListener('click', (e) => {
  const t = e.target.closest('button');
  if (!t) return;
  diff = t.dataset.v;
  save.set('bite.diff', diff);
  renderDiff();
});
function renderDiff() {
  for (const b of $('diffSeg').children) b.setAttribute('aria-pressed', String(b.dataset.v === (diffPick || diff)));
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    saveM();
    openPause();
  }
}); // switching apps must not get you eaten
