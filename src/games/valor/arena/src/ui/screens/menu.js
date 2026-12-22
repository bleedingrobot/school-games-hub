import { BOSSES } from '../../data/bosses.js';
import { rushOpen } from '../../game/rush.js';
import { t } from '../../i18n/index.js';
import { boardOf } from '../../save/storage.js';
import { h } from '../dom.js';

export function render(app) {
  const { save } = app.state;
  const cleared = Object.values(save.bosses).filter((record) => record.cleared).length;
  const el = h('section', { class: 'screen menu home-screen' },
    h('div', { class: 'home-art-bg', attrs: { 'aria-hidden': 'true' } }),
    h('div', { class: 'home-content' },
      h('div', { class: 'home-corner' }, ...app.hubButtons({ goals: true })),
      h('div', { class: 'home-layout' },
        h('div', { class: 'home-top-banner' },
          h('h1', { class: 'game-title home-title' }, t('menu.title'), h('span', { class: 'home-badge', text: t('menu.subtitle') }))),
        h('div', { class: 'home-bottom-dock' },
          h('div', { class: 'home-actions' },
            h('button', { class: 'btn btn-primary home-play-btn', text: t(cleared > 0 ? 'menu.play' : 'menu.start'), onClick: () => app.navigate('map') }),
            rushOpen(save) ? h('button', { class: 'btn home-rush-btn', text: t('menu.rush'), onClick: () => app.navigate('rush') }) : null),
          h('p', { class: 'home-save-hint', text: cleared > 0
            ? t('menu.summary', { level: save.teamLevel, cleared, total: BOSSES.length, stars: boardOf(save).stars })
            : t('menu.badge') })))));
  return { el };
}
