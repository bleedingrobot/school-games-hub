/* =========================================================================
   main.js — screens, settings and the glue around the play field.
   ========================================================================= */

import { AudioEngine } from './audio.js';
import { SONGS, renderSong } from './songs.js';
import { buildChart, DIFFICULTIES } from './chart.js';
import { Game, travelTimeFor, THEMES, SKINS } from './game.js';
import { settings, saveSettings, bestFor, recordResult, progress, loadProgress, saveProgress, songsLeft, countSong } from './storage.js';
import { HUB, ask, ready } from './hub.js';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const canvas = $('#stage');
const audio = new AudioEngine();
const game = new Game(canvas, audio, settings);

let selectedSong = SONGS[0];
let selectedDiff = 'starter';
let lastResult = null;

const renderedCache = new Map();
const chartCache = new Map();

function rendered(song) {
  if (!renderedCache.has(song.id)) renderedCache.set(song.id, renderSong(song));
  return renderedCache.get(song.id);
}

function chartFor(song, diffId) {
  const key = `${song.id}:${diffId}`;
  if (!chartCache.has(key)) chartCache.set(key, buildChart(song, rendered(song), diffId));
  return chartCache.get(key);
}

/* ------------------------------------------------------------------ screens */

const BASE_SCREENS = ['#screen-menu', '#screen-result'];
const MODALS = ['#screen-howto', '#screen-settings', '#screen-calibrate', '#screen-pause', '#screen-gate', '#screen-shop'];

function setBase(id) {
  for (const s of BASE_SCREENS) $(s).hidden = s !== id;
}

function openModal(id) {
  $(id).hidden = false;
}

function closeModal(id) {
  $(id).hidden = true;
}

function anyModalOpen() {
  return MODALS.some((m) => !$(m).hidden);
}

/* ------------------------------------------------------------- song select */

function buildSongList() {
  const list = $('#songlist');
  list.innerHTML = '';
  for (const song of SONGS) {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'song-item';
    btn.style.setProperty('--accent', song.accent);
    btn.setAttribute('aria-selected', String(song.id === selectedSong.id));
    btn.dataset.songId = song.id;
    btn.innerHTML =
      `<span class="song-swatch"></span>` +
      `<span><span class="song-name"></span><span class="song-sub"></span></span>` +
      `<span class="song-bpm">${song.bpm} BPM</span>`;
    btn.querySelector('.song-name').textContent = song.title;
    btn.querySelector('.song-sub').textContent =
      `${formatTime(rendered(song).duration)} long`;
    btn.addEventListener('click', () => selectSong(song));
    li.appendChild(btn);
    list.appendChild(li);
  }
}

function selectSong(song) {
  selectedSong = song;
  for (const btn of $$('.song-item')) {
    btn.setAttribute('aria-selected', String(btn.dataset.songId === song.id));
  }
  renderDetail();
  renderDifficulties();
  renderBest();
}

function renderDetail() {
  const song = selectedSong;
  const el = $('#song-detail');
  el.style.setProperty('--accent', song.accent);
  const chart = chartFor(song, selectedDiff);
  el.innerHTML = '<h3></h3><p class="meta"></p><p class="blurb"></p>';
  el.querySelector('h3').textContent = song.title;
  el.querySelector('.meta').textContent =
    `${formatTime(rendered(song).duration)} long · ${chart.stats.count} notes` +
    (chart.stats.holds ? ` · ${chart.stats.holds} long notes` : '');
  el.querySelector('.blurb').textContent = song.blurb;
  $('.detail-panel').style.setProperty('--accent', song.accent);
}

function renderDifficulties() {
  const wrap = $('#difficulty-picker');
  wrap.innerHTML = '';
  for (const d of DIFFICULTIES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'diff-btn';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(d.id === selectedDiff));
    btn.style.setProperty('--dcolor', d.color);
    btn.innerHTML = `<span class="d-name">${d.name}</span><span class="d-lv"></span>`;
    btn.querySelector('.d-lv').textContent = d.lanes === 2 ? '2 lanes' : `level ${selectedSong.levels[d.id]}`;
    btn.addEventListener('click', () => {
      selectedDiff = d.id;
      progress.diff = d.id;
      saveProgress();
      renderDifficulties();
      renderDetail();
      renderBest();
    });
    wrap.appendChild(btn);
  }
}

/** The "N of M songs left today" line, and PLAY locked once they are used up (no line when unlimited). */
function renderLimit() {
  const el = $('#songs-left');
  const left = songsLeft();
  const limited = left !== Infinity;
  el.hidden = !limited;
  $('#btn-play').disabled = limited && left <= 0;
  if (!limited) return;
  el.textContent = left <= 0
    ? `🌙 That's ${HUB.turns} songs today! Come back tomorrow for more.`
    : `Songs today: ${left} of ${HUB.turns} left`;
}

function renderBest() {
  renderLimit();
  const best = bestFor(selectedSong.id, selectedDiff);
  const el = $('#best-score');
  if (!best) {
    el.textContent = 'No score yet on this song.';
    return;
  }
  const badge = best.allPerfect ? ' · ALL PERFECT' : best.fullCombo ? ' · FULL COMBO' : '';
  el.innerHTML =
    `Best <b>${best.score.toLocaleString('en-US')}</b> · ` +
    `<span class="grade">${best.grade}</span>${badge}`;
}

function formatTime(seconds) {
  const s = Math.round(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/* -------------------------------------------------------------------- play */

async function play() {
  if (songsLeft() <= 0) { for (const mm of MODALS) closeModal(mm); quitToMenu(); return; }
  const ok = await audio.init().catch(() => false);
  if (!ok) { openModal('#screen-gate'); return; }
  applyVolumes();
  for (const m of MODALS) closeModal(m);
  setBase(null);
  game.onEnd = handleEnd;
  game.look = { theme: progress.theme, skin: progress.skin };
  game.onRevive = HUB.on ? askRevive : null;
  game.reviveLife = Math.max(0.2, Math.min(1, +HUB.config.reviveLife || 0.6));
  countSong();
  saveProgress();
  renderLimit();
  game.start(selectedSong, rendered(selectedSong), chartFor(selectedSong, selectedDiff));
}

function quitToMenu() {
  game.stop();
  for (const m of MODALS) closeModal(m);
  setBase('#screen-menu');
  renderBest();
}

function handleEnd(result) {
  lastResult = result;
  const isRecord = recordResult(result);
  result.stars = starsFor(result);
  progress.stars += result.stars;
  progress.played += 1;
  saveProgress(true);
  showResult(result, isRecord);
}

/* ------------------------------------------------- Games Hub: stars and maths */

/** Stars for a finished song: 1 to 5 by grade, +1 for a full combo. None for a song that ran out of life. */
function starsFor(result) {
  if (result.how !== 'finished') return 0;
  const byGrade = { SSS: 5, SS: 5, S: 5, A: 4, B: 3, C: 2, D: 1, F: 1 };
  return (byGrade[result.grade.letter] || 1) + (result.fullCombo ? 1 : 0);
}

/** The life bar ran out: the game is paused; a right answer keeps the song going. */
function askRevive() {
  $('#revive-note').hidden = false;
  return ask('revive', { name: selectedSong.title }).then((ok) => {
    $('#revive-note').hidden = true;
    return ok;
  });
}

function renderStars() {
  for (const el of $$('.star-count')) el.textContent = progress.stars.toLocaleString('en-US');
}

function wireBonus(result) {
  const b = $('#btn-bonus');
  const row = $('#result-stars');
  row.hidden = !(result.stars > 0);
  $('#result-stars-n').textContent = `+${result.stars}`;
  b.hidden = !(HUB.on && result.stars > 0);
  b.disabled = false;
  b.textContent = `✨ Double my stars to +${result.stars * 2} ⭐`;
  // Games Hub: while the double offer waits, the other buttons are small.
  const acts = $('#btn-result-back').parentElement;
  acts.classList.toggle('offer-waiting', !b.hidden);
  b.onclick = () => {
    b.disabled = true;
    ask('bonus', { name: result.songTitle }).then((ok) => {
      if (ok === null) { b.disabled = false; return; } // Not now: the gold button stays
      acts.classList.remove('offer-waiting');
      if (ok) {
        progress.stars += result.stars;
        saveProgress(true);
        $('#result-stars-n').textContent = `+${result.stars * 2}`;
        b.textContent = 'Doubled! ⭐⭐';
        renderStars();
      } else {
        b.textContent = 'No bonus this time';
      }
    });
  };
}

/* ---------------------------------------------------------------- Star Shop */

const PRICES = {
  'theme:sunny': 0, 'skin:bars': 0,
  'skin:dots': 8, 'theme:candy': 12, 'skin:stars': 15, 'theme:ocean': 20, 'skin:hearts': 25,
  'theme:jungle': 30, 'skin:gems': 35, 'theme:sunset': 40, 'theme:space': 50,
};
const owns = (k) => PRICES[k] === 0 || progress.owned.includes(k);

function renderShop() {
  renderStars();
  const wrap = $('#shop-items');
  wrap.innerHTML = '';
  const items = [
    ...Object.entries(THEMES).map(([id, t]) => ({ k: `theme:${id}`, id, kind: 'theme', name: t.name, sky: t.sky })),
    ...Object.entries(SKINS).map(([id, t]) => ({ k: `skin:${id}`, id, kind: 'skin', name: t.name })),
  ].sort((a, b) => PRICES[a.k] - PRICES[b.k]);
  for (const it of items) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'shop-item';
    const worn = it.kind === 'theme' ? progress.theme === it.id : progress.skin === it.id;
    const have = owns(it.k);
    btn.setAttribute('aria-pressed', String(worn));
    btn.innerHTML = `<span class="shop-pic"></span><span class="shop-name"></span><span class="shop-price"></span>`;
    const pic = btn.querySelector('.shop-pic');
    if (it.kind === 'theme') pic.style.background = `linear-gradient(${it.sky[0]}, ${it.sky[1]}, ${it.sky[2]})`;
    else pic.textContent = { bars: '▬', dots: '●', stars: '★', hearts: '♥', gems: '◆' }[it.id];
    btn.querySelector('.shop-name').textContent = it.name;
    btn.querySelector('.shop-price').textContent = worn ? 'On' : have ? 'Use it' : `${PRICES[it.k]} ⭐`;
    btn.addEventListener('click', () => shopTap(it, btn));
    wrap.appendChild(btn);
  }
}

function wear(it) {
  if (it.kind === 'theme') progress.theme = it.id; else progress.skin = it.id;
}

function shopTap(it, btn) {
  if (owns(it.k)) { wear(it); saveProgress(); renderShop(); drawMenuPreview(); return; }
  const price = PRICES[it.k];
  const line = $('#shop-line');
  if (progress.stars < price) {
    line.textContent = `You need ${price - progress.stars} more stars for ${it.name}. Play songs to earn stars!`;
    return;
  }
  btn.disabled = true;
  ask('shop', { name: it.name }).then((ok) => {
    btn.disabled = false;
    if (!ok) { line.textContent = `Not this time. Tap ${it.name} to try another question.`; return; }
    progress.stars -= price;
    progress.owned.push(it.k);
    wear(it);
    saveProgress(true);
    line.textContent = `${it.name} is yours!`;
    renderShop();
    drawMenuPreview();
  });
}

/** The menu's sky follows the theme being worn. */
function drawMenuPreview() {
  const t = THEMES[progress.theme] || THEMES.sunny;
  document.body.style.setProperty('--sky-a', t.sky[0]);
  document.body.style.setProperty('--sky-b', t.sky[1]);
  document.body.style.setProperty('--sky-c', t.sky[2]);
}

function showResult(result, isRecord) {
  const failed = result.how === 'failed';
  $('#result-song').textContent =
    `${result.songTitle} · ${game.diff.name}` + (failed ? ' · out of life' : '');

  const grade = failed ? { letter: '💔', color: '#e11d48' } : result.grade;
  const letter = $('#result-grade-letter');
  letter.textContent = grade.letter;
  letter.style.setProperty('--gcolor', grade.color);

  $('#result-score').textContent = result.score.toLocaleString('en-US');
  $('#result-acc').textContent = `${result.accuracy.toFixed(2)}% accuracy`;

  const badge = $('#result-badge');
  const badgeText = result.allPerfect ? 'ALL PERFECT' : result.fullCombo ? 'FULL COMBO' : '';
  badge.hidden = !badgeText;
  badge.textContent = badgeText;

  $('#r-perfect').textContent = result.counts.PERFECT;
  $('#r-great').textContent = result.counts.GREAT;
  $('#r-good').textContent = result.counts.GOOD;
  $('#r-miss').textContent = result.counts.MISS;
  $('#r-combo').textContent = `${result.maxCombo} / ${result.totalNotes}`;
  $('#r-error').textContent = Math.abs(result.meanError) < 15 ? 'spot on' : result.meanError > 0 ? 'a bit late' : 'a bit early';
  $('#result-record').hidden = !isRecord;
  wireBonus(result);
  renderStars();

  setBase('#screen-result');
  if (!$('#btn-bonus').hidden) autoOffer($('#btn-bonus'));
}

/** After a win the gold reward's question opens by itself, at most once in this long (the first at once). */
const AUTO_OFFER_GAP_MS = 120_000;
let lastAutoOffer = -Infinity;
/** Taps the result's gold button by itself, a second after it shows, if this result is still up and nothing else is. */
let autoTimer = 0;
function autoOffer(button) {
  const result = lastResult;
  clearTimeout(autoTimer);
  autoTimer = setTimeout(() => {
    const up = lastResult === result && !$('#screen-result').hidden && MODALS.every((m) => $(m).hidden);
    if (!up || button.hidden || button.disabled || document.hidden || performance.now() - lastAutoOffer < AUTO_OFFER_GAP_MS) return;
    lastAutoOffer = performance.now();
    button.click();
  }, 1000);
}

/* ---------------------------------------------------------------- settings */

function applyVolumes() {
  audio.setMusicVolume(settings.music / 100);
  audio.setSfxVolume(settings.sfx / 100);
}

function syncSettingsUi() {
  $('#set-speed').value = settings.speed;
  $('#out-speed').textContent = `${settings.speed} · ${travelTimeFor(settings.speed).toFixed(2)}s`;
  $('#set-offset').value = settings.offset;
  $('#out-offset').textContent = `${settings.offset > 0 ? '+' : ''}${settings.offset} ms`;
  $('#set-music').value = settings.music;
  $('#out-music').textContent = `${settings.music}%`;
  $('#set-sfx').value = settings.sfx;
  $('#out-sfx').textContent = `${settings.sfx}%`;
  $('#set-nofail').checked = settings.noFail;
  $('#set-fx').checked = settings.fx;
}

function wireSettings() {
  const bind = (sel, prop, transform = Number) => {
    $(sel).addEventListener('input', (e) => {
      settings[prop] = transform(e.target.value);
      syncSettingsUi();
      applyVolumes();
      saveSettings();
    });
  };
  bind('#set-speed', 'speed');
  bind('#set-offset', 'offset');
  bind('#set-music', 'music');
  bind('#set-sfx', 'sfx');
  for (const [sel, prop] of [['#set-nofail', 'noFail'], ['#set-fx', 'fx']]) {
    $(sel).addEventListener('change', (e) => {
      settings[prop] = e.target.checked;
      saveSettings();
    });
  }
}

/* ------------------------------------------------------------- calibration */

const cal = {
  active: false,
  taps: [],
  interval: 0.5,
  total: 20,
  warmup: 4,
  scheduled: 0,
  start: 0,
  raf: null,
  clockAudio: 0,
  clockPerf: 0,
  lastPulse: -1,
};

async function startCalibration() {
  const ok = await audio.init().catch(() => false);
  if (!ok) { openModal('#screen-gate'); return; }
  applyVolumes();
  if (settings.sfx < 20) audio.setSfxVolume(0.45);

  cal.active = true;
  cal.taps = [];
  cal.scheduled = 0;
  cal.lastPulse = -1;
  cal.start = audio.now + 1.2;
  cal.suggestion = null;
  $('#btn-cal-apply').disabled = true;
  $('#cal-readout').textContent = 'Listen for the count-in…';
  // Calibration is opened from Settings; leaving that panel up stacks two
  // translucent modals on top of each other.
  cal.cameFromSettings = !$('#screen-settings').hidden;
  closeModal('#screen-settings');
  openModal('#screen-calibrate');
  $('#cal-beat').focus();
  calFrame();
}

function calFrame() {
  if (!cal.active) return;
  cal.clockAudio = audio.now;
  cal.clockPerf = performance.now();

  while (cal.scheduled < cal.total && cal.start + cal.scheduled * cal.interval < cal.clockAudio + 0.3) {
    audio.tick(Math.max(cal.start + cal.scheduled * cal.interval, cal.clockAudio + 0.01), cal.scheduled % 4 === 0);
    cal.scheduled++;
  }

  const elapsed = cal.clockAudio - audio.latency - cal.start;
  const idx = Math.round(elapsed / cal.interval);
  const dist = Math.abs(elapsed - idx * cal.interval);
  const pad = $('#cal-beat');
  if (dist < 0.09 && idx >= 0 && idx !== cal.lastPulse) {
    cal.lastPulse = idx;
    pad.classList.add('pulse');
    setTimeout(() => pad.classList.remove('pulse'), 90);
  }

  if (elapsed > (cal.total - 1) * cal.interval + 0.6) {
    finishCalibration();
    return;
  }
  cal.raf = requestAnimationFrame(calFrame);
}

function calTap(ev) {
  if (!cal.active) return;
  const nowPerf = performance.now();
  let perf = ev && typeof ev.timeStamp === 'number' && ev.timeStamp > 0 && ev.timeStamp <= nowPerf + 50
    ? ev.timeStamp : nowPerf;
  const tapAudio = cal.clockAudio + (perf - cal.clockPerf) / 1000;

  const rel = tapAudio - audio.latency - cal.start;
  const idx = Math.round(rel / cal.interval);
  if (idx < 0 || idx >= cal.total) return;
  const error = rel - idx * cal.interval;
  if (Math.abs(error) > cal.interval * 0.5) return;

  if (idx >= cal.warmup) cal.taps.push(error);
  const need = cal.total - cal.warmup;
  $('#cal-readout').textContent = idx < cal.warmup
    ? 'Counting in…'
    : `${cal.taps.length} / ${need} taps`;
}

function finishCalibration() {
  cal.active = false;
  if (cal.raf) cancelAnimationFrame(cal.raf);
  cal.raf = null;
  applyVolumes();

  if (cal.taps.length < 5) {
    $('#cal-readout').textContent = 'Not enough taps — try again.';
    $('#btn-cal-apply').disabled = true;
    return;
  }
  const sorted = [...cal.taps].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  const suggestion = Math.max(-200, Math.min(200, Math.round(-median * 1000)));
  cal.suggestion = suggestion;
  const spread = (sorted[sorted.length - 1] - sorted[0]) * 1000;
  $('#cal-readout').textContent =
    `You hit ${median >= 0 ? 'late' : 'early'} by ${Math.abs(median * 1000).toFixed(0)} ms ` +
    `(spread ${spread.toFixed(0)} ms). Suggested offset ${suggestion > 0 ? '+' : ''}${suggestion} ms.`;
  $('#btn-cal-apply').disabled = false;
}

function stopCalibration() {
  cal.active = false;
  if (cal.raf) cancelAnimationFrame(cal.raf);
  cal.raf = null;
  applyVolumes();
  closeModal('#screen-calibrate');
  if (cal.cameFromSettings) {
    syncSettingsUi();
    openModal('#screen-settings');
  }
}

/* ------------------------------------------------------------------ wiring */

function wire() {
  $('#btn-play').addEventListener('click', play);
  $('#btn-settings').addEventListener('click', () => { syncSettingsUi(); openModal('#screen-settings'); });
  $('#btn-howto').addEventListener('click', () => openModal('#screen-howto'));
  $('#btn-shop').addEventListener('click', () => { $('#shop-line').textContent = 'Tap something to buy it or put it on. Every buy needs a right maths answer.'; renderShop(); openModal('#screen-shop'); });
  $('#btn-result-shop').addEventListener('click', () => { quitToMenu(); $('#btn-shop').click(); });
  for (const btn of $$('.modal-close')) {
    btn.addEventListener('click', (e) => closeModal('#' + e.target.closest('.screen').id));
  }

  $('#btn-calibrate').addEventListener('click', startCalibration);
  $('#btn-cal-cancel').addEventListener('click', stopCalibration);
  $('#btn-cal-apply').addEventListener('click', () => {
    if (cal.suggestion === null || cal.suggestion === undefined) return;
    settings.offset = cal.suggestion;
    saveSettings();
    stopCalibration();
    syncSettingsUi();
  });
  const pad = $('#cal-beat');
  pad.addEventListener('pointerdown', calTap);
  pad.addEventListener('keydown', (e) => {
    const code = keyId(e);
    if (code === 'Space' || code === 'Enter') { e.preventDefault(); calTap(e); }
  });

  $('#btn-resume').addEventListener('click', resumeGame);
  $('#btn-retry').addEventListener('click', () => { closeModal('#screen-pause'); play(); });
  $('#btn-quit').addEventListener('click', quitToMenu);
  $('#btn-result-retry').addEventListener('click', play);
  $('#btn-result-back').addEventListener('click', quitToMenu);
  $('#btn-gate').addEventListener('click', async () => {
    const ok = await audio.init().catch(() => false);
    if (ok) { closeModal('#screen-gate'); applyVolumes(); }
  });

  window.addEventListener('keydown', onGlobalKey);

  // A hidden tab delivers no animation frames while Web Audio keeps playing,
  // so the run would silently desync. Pause from the event itself — the frame
  // loop that would otherwise show the panel has already stopped.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && pauseGame()) openModal('#screen-pause');
  });
  window.addEventListener('blur', () => {
    if (pauseGame()) openModal('#screen-pause');
  });
}

function pauseGame() {
  if (cal.active) return false;
  return game.pause();
}

function resumeGame() {
  closeModal('#screen-pause');
  game.resume();
}

/** KeyboardEvent.code, with a `key` fallback for sources that omit it. */
function keyId(e) {
  if (e.code) return e.code;
  const k = (e.key || '').toLowerCase();
  return { escape: 'Escape', r: 'KeyR', enter: 'Enter', ' ': 'Space', spacebar: 'Space' }[k] || '';
}

function onGlobalKey(e) {
  const code = keyId(e);
  if (code === 'Space' && cal.active) { e.preventDefault(); calTap(e); return; }

  if (code === 'Escape') {
    e.preventDefault();
    if (cal.active) { stopCalibration(); return; }
    if (!$('#screen-pause').hidden) { resumeGame(); return; }
    for (const m of MODALS) if (!$(m).hidden) { closeModal(m); return; }
    if (pauseGame()) openModal('#screen-pause');
    return;
  }

  if (code === 'KeyR' && !anyModalOpen() && game.state !== 'idle') {
    e.preventDefault();
    play();
    return;
  }

  if ((code === 'Enter' || code === 'Space') && !anyModalOpen()) {
    if (!$('#screen-menu').hidden) { e.preventDefault(); play(); }
    else if (!$('#screen-result').hidden) { e.preventDefault(); quitToMenu(); }
  }
}

/* -------------------------------------------------------------------- boot */

// Games Hub: the game starts once the hub has sent the pupil's save.
ready(() => {
  loadProgress();
  if (progress.diff && DIFFICULTIES.some((d) => d.id === progress.diff)) selectedDiff = progress.diff;
  HUB.onMute = (on) => audio.setMasterMute?.(on);
  if (HUB.muted) audio.setMasterMute?.(true);
  buildSongList();
  selectSong(SONGS[0]);
  syncSettingsUi();
  wireSettings();
  wire();
  drawMenuPreview();
  renderStars();
  setBase('#screen-menu');
  // Expose a little state for automated smoke tests.
  window.PULSEGRID = { game, audio, settings, progress, SONGS, chartFor, rendered, play, quitToMenu };
});
