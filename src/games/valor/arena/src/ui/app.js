// The app shell: which screen is up, the pupil's save, sound, and what the hub sends (hub.js).
import { t } from '../i18n/index.js';
import { setToday } from '../game/daily.js';
import { askHub, onHub, sendHub } from '../hub.js';
import { loadSave, storeSave } from '../save/storage.js';
import { clear, h } from './dom.js';
import * as menu from './screens/menu.js';
import * as settings from './screens/settings.js';
import * as map from './screens/map.js';
import * as bossInfo from './screens/boss-info.js';
import * as party from './screens/party.js';
import * as heroes from './screens/heroes.js';
import * as battle from './screens/battle.js';
import * as result from './screens/result.js';
import * as rush from './screens/rush.js';

const TOAST_MS = 3000;

const SCREENS = { menu, map, bossInfo, party, battle, result, heroes, settings, rush };

// These choose their own music; every other screen has the menu's.
const OWN_MUSIC_SCREENS = ['battle', 'result'];
// Screens that change with the day's new-boss allowance.
const DAILY_SCREENS = ['menu', 'map'];

export function createApp(root, { audio, music, now = Date.now }) {
  const host = h('div', { class: 'screen-host' });
  const overlays = h('div', { class: 'overlay-host' });
  root.append(host, overlays);

  const state = { screen: null, params: {}, save: loadSave(now()), soundOn: true, playing: false };
  let view = null;

  function applyVolumes() {
    audio.setVolume(state.soundOn ? state.save.settings.sound : 0);
    music.setLevel(state.soundOn ? state.save.settings.music : 0);
  }

  function setPlaying(on) {
    if (on === state.playing) return;
    state.playing = on;
    sendHub({ type: 'phase', playing: on });
  }

  function navigate(screen, params = {}) {
    view?.dispose?.();
    view = null;
    clear(host);
    state.screen = screen;
    state.params = params;
    if (!OWN_MUSIC_SCREENS.includes(screen)) music.enterMenu();
    setPlaying(screen !== 'menu' && screen !== 'rush'); // (the hub's maths count only has room on these two)
    view = SCREENS[screen].render(app, params);
    host.append(view.el);
  }

  function updateSave(updater) {
    state.save = { ...updater(state.save), updatedAt: now() };
    applyVolumes();
    storeSave(state.save);
  }

  function setSound(on) {
    state.soundOn = on;
    applyVolumes();
    for (const button of document.querySelectorAll('.sound-btn')) button.textContent = t(on ? 'nav.soundOn' : 'nav.soundOff');
  }

  /** The Hub and sound buttons, on every screen. */
  function hubButtons({ goals = false } = {}) {
    return [
      h('button', { class: 'btn', text: t('nav.hub'), onClick: () => sendHub({ type: 'home' }) }),
      h('button', {
        class: 'btn sound-btn', text: t(state.soundOn ? 'nav.soundOn' : 'nav.soundOff'), attrs: { 'aria-label': t('nav.sound') },
        onClick: () => { setSound(!state.soundOn); sendHub({ type: 'sound', on: state.soundOn }); },
      }),
      goals ? h('button', { class: 'btn', text: t('nav.goals'), onClick: () => sendHub({ type: 'goals' }) }) : null,
    ];
  }

  let currentToast = null;
  let toastTimer = null;

  function toast(text) {
    currentToast?.remove();
    clearTimeout(toastTimer);
    const el = h('div', { class: state.screen === 'battle' ? 'toast toast-top toast-battle' : 'toast toast-top', text, attrs: { role: 'status' } });
    currentToast = el;
    overlays.append(el);
    toastTimer = setTimeout(() => el.remove(), TOAST_MS);
  }

  let openDialog = null;

  // One question box at a time. Focus starts on Cancel, so a stray Enter or Space changes nothing.
  function confirm(text, onYes) {
    if (openDialog) return;
    const opener = document.activeElement;
    const close = () => {
      openDialog.remove();
      openDialog = null;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
    const cancel = h('button', { class: 'btn', text: t('app.cancel'), onClick: close });
    openDialog = h('div', { class: 'backdrop' }, h('div', { class: 'dialog', attrs: { role: 'dialog', 'aria-modal': 'true' } },
      h('p', { class: 'dialog-text', text }),
      h('div', { class: 'dialog-actions' },
        cancel,
        h('button', { class: 'btn btn-danger', text: t('app.confirmYes'), onClick: () => { close(); onYes(); } }))));
    overlays.append(openDialog);
    cancel.focus();
  }

  const app = {
    state, now, audio, music, navigate, updateSave, toast, confirm, hubButtons,
    ask: askHub,
    say: (text) => sendHub({ type: 'say', text }),
    finish: () => sendHub({ type: 'finish' }),
  };

  onHub({
    pause: (on) => view?.hold?.(on),
    sound: setSound,
    today: (day, newBosses) => {
      setToday(day, newBosses);
      if (DAILY_SCREENS.includes(state.screen)) navigate(state.screen, state.params);
    },
  });
  applyVolumes();
  sendHub({ type: 'ready' });
  return app;
}
