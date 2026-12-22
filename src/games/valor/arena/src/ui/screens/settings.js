import { HINT_MODES } from '../../save/schema.js';
import { t } from '../../i18n/index.js';
import { h } from '../dom.js';
import { applyMusicChoice, applySoundChoice, musicOptions, prefersReducedMotion, soundOptions, strongFxOptions } from '../fx-settings.js';

const SPEEDS = [1, 1.5];

export function render(app) {
  const { settings } = app.state.save;
  const set = (patch, after) => {
    app.updateSave((save) => ({ ...save, settings: { ...save.settings, ...patch } }));
    after?.();
    app.navigate('settings');
  };
  const row = (options) => h('div', { class: 'row' }, ...options.map((o) => h('button', {
    class: `btn choice${o.active ? ' active' : ''}`, text: o.label, onClick: o.pick, attrs: { 'aria-pressed': o.active },
  })));
  const panel = (title, desc, options) => h('section', { class: 'panel' }, h('h2', { text: title }), desc ? h('p', { class: 'dim', text: desc }) : null, row(options));
  const onOff = (value, pick) => [true, false].map((on) => ({ label: t(on ? 'toggle.on' : 'toggle.off'), active: value === on, pick: () => pick(on) }));

  const el = h('section', { class: 'screen settings' },
    h('div', { class: 'screen-head' },
      h('button', { class: 'btn', text: t('nav.toMap'), onClick: () => app.navigate('map') }),
      h('h1', { text: t('settings.title') })),
    h('div', { class: 'panel-grid' },
      h('div', { class: 'panel-col' },
        panel(t('settings.hints.title'), t('settings.hints.desc'), HINT_MODES.map((mode) => ({
          label: t(`settings.hints.${mode}`), active: settings.hints === mode, pick: () => set({ hints: mode }),
        }))),
        panel(t('settings.auto.title'), t('settings.auto.desc'), onOff(settings.autoCast, (on) => set({ autoCast: on }))),
        panel(t('settings.speed'), null, SPEEDS.map((speed) => ({ label: t(`settings.speed.${speed}`), active: settings.speed === speed, pick: () => set({ speed }) })))),
      h('div', { class: 'panel-col' },
        panel(t('settings.music'), null, musicOptions(settings.music).map((o) => ({ ...o, pick: () => set({ music: o.value }, () => applyMusicChoice(app.music, app.audio, o.value)) }))),
        panel(t('settings.sound'), null, soundOptions(settings.sound).map((o) => ({ ...o, pick: () => set({ sound: o.value }, () => applySoundChoice(app.audio, o.value)) }))),
        panel(t('settings.strongFx'), null, strongFxOptions(settings.strongFx, prefersReducedMotion()).map((o) => ({ ...o, pick: () => set({ strongFx: o.value }) }))))));
  return { el };
}
