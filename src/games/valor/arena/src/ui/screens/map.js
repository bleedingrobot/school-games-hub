import { latestUnlockedChapter, playableChapters } from '../../data/chapters.js';
import { FREE_BOSSES, leftToday } from '../../game/daily.js';
import { levelCap, xpToNext } from '../../game/progression.js';
import { rushOpen } from '../../game/rush.js';
import { t } from '../../i18n/index.js';
import { clear, h } from '../dom.js';
import { portrait } from '../portrait.js';
import { mapNodes } from '../view-models.js';
import { createMapShowcase } from '../3d/showcase.js';

const STAR_FULL = '★';
const STAR_EMPTY = '☆';
const PERCENT = 100;

function xpBar(save) {
  const capped = save.teamLevel >= levelCap(save);
  const need = xpToNext(save.teamLevel);
  const percent = capped ? PERCENT : Math.round(Math.min(save.xp / need, 1) * PERCENT);
  const fill = h('div', { class: 'xp-fill' });
  fill.style.setProperty('--fill', `${percent}%`);
  return h('div', { class: 'xp-block' },
    h('div', { class: 'xp-bar', attrs: { role: 'progressbar', 'aria-valuenow': percent, 'aria-valuemin': 0, 'aria-valuemax': PERCENT } }, fill),
    h('span', { class: 'xp-text', text: capped ? t('map.levelMax') : t('map.xp', { xp: save.xp, need }) }));
}

function chip(label, value, modifier = '') {
  return h('div', { class: `stat-chip ${modifier}` }, h('span', { class: 'stat-label', text: label }), h('strong', { text: String(value) }));
}

function topBar(app, save) {
  const waiting = Object.values(save.heroes).some((hero) => hero.offered && !hero.unlocked);
  return h('header', { class: 'map-bar' },
    ...app.hubButtons(),
    chip(t('map.teamLevel'), save.teamLevel),
    xpBar(save),
    h('div', { class: 'bar-actions' },
      rushOpen(save)
        ? h('button', { class: 'btn home-rush-btn', text: t('map.rush'), onClick: () => app.navigate('rush') })
        : h('button', { class: 'btn', text: t('map.rushLocked'), disabled: true }),
      h('button', { class: `btn${waiting || save.skillPoints > 0 ? ' has-news' : ''}`, text: t('nav.heroes'), onClick: () => app.navigate('heroes') }),
      h('button', { class: 'btn', text: t('nav.settings'), attrs: { 'aria-label': t('nav.settingsLabel') }, onClick: () => app.navigate('settings') })));
}

function starRow(flags, className, label) {
  const stars = flags.map((on) => h('span', { class: on ? 'star on' : 'star', text: on ? STAR_FULL : STAR_EMPTY }));
  return h('span', { class: className, attrs: { 'aria-label': label } }, ...stars);
}

function openBoss(app, node) {
  if (node.status === 'tomorrow') app.toast(t('map.tomorrowToast'));
  else if (node.status !== 'locked') app.navigate('bossInfo', { bossId: node.bossId });
}

function nodeCard(app, node) {
  const locked = node.status === 'locked';
  const hard = node.hardUnlocked ? starRow(node.hardStars, 'node-stars node-stars-hard', t('map.hardStarsAria', { n: node.hardStars.filter(Boolean).length })) : null;
  return h('button', { class: `node-card node-${node.status}`, disabled: locked, onClick: () => openBoss(app, node) },
    locked ? h('div', { class: 'portrait portrait-enemy node-lock', text: '🔒' }) : portrait('enemy', node.bossId),
    h('strong', { class: 'node-name', text: node.name }),
    starRow(node.stars, 'node-stars', t('map.starsAria', { n: node.stars.filter(Boolean).length })),
    hard,
    h('span', { class: `node-status status-${node.status}`, text: t(`map.status.${node.status}`) }));
}

// Once a pupil is past the free bosses, the line under the lands says how many new ones are left today.
function todayLine(save) {
  const left = leftToday(save);
  const beaten = Object.values(save.bosses).filter((record) => record.cleared).length;
  if (left === null || beaten < FREE_BOSSES) return null;
  return h('p', { class: 'today-line', text: left > 0 ? t('map.newToday', { n: left }) : t('map.noneToday') });
}

export function render(app, params = {}) {
  const { save } = app.state;
  const allNodes = mapNodes(save);
  const chapters = playableChapters();
  let activeChapter = params.chapter ?? latestUnlockedChapter(allNodes, chapters[0].id);
  let showcase = null;

  const tabsRow = h('div', { class: 'chapter-tabs' });
  const stageBox = h('div', { class: 'map-3d-stage' });
  const nodeRow = h('div', { class: 'node-row' });
  const el = h('section', { class: 'screen map' }, topBar(app, save), tabsRow, stageBox, nodeRow, todayLine(save));

  function chapterTab(chapter) {
    const nodes = allNodes.filter((node) => node.chapter === chapter.id);
    const locked = nodes.every((node) => node.status === 'locked');
    const active = chapter.id === activeChapter;
    return h('button', {
      class: `btn chapter-tab${active ? ' active' : ''}`,
      text: `${locked ? '🔒 ' : ''}${chapter.title}`,
      attrs: { 'aria-pressed': active, 'data-chapter': chapter.id },
      onClick: () => {
        if (activeChapter === chapter.id) return;
        activeChapter = chapter.id;
        drawChapter();
      },
    });
  }

  function drawChapter() {
    showcase?.dispose();
    el.setAttribute('data-chapter', String(activeChapter));
    clear(tabsRow);
    tabsRow.append(...chapters.map(chapterTab));
    tabsRow.querySelector('.active')?.scrollIntoView?.({ block: 'nearest', inline: 'center' });

    const nodes = allNodes.filter((node) => node.chapter === activeChapter);
    clear(stageBox);
    stageBox.style.display = '';
    stageBox.append(h('span', { class: 'showcase-badge', text: t('map.showcaseBadge') }));
    showcase = createMapShowcase({
      container: stageBox,
      nodes,
      chapter: activeChapter,
      onSelect: (bossId) => openBoss(app, nodes.find((node) => node.bossId === bossId)),
    });
    if (!showcase.active) stageBox.style.display = 'none';
    clear(nodeRow);
    nodeRow.append(...nodes.map((node) => nodeCard(app, node)));
  }

  drawChapter();
  return { el, dispose: () => showcase?.dispose() };
}
