import { HEROES, HERO_BY_ID } from '../../data/heroes.js';
import { ROLE_DESC, ROLE_LABEL } from '../../data/vocab.js';
import { heroStatsAtLevel } from '../../game/party.js';
import { joinTeam, upgradeSkill } from '../../game/progression.js';
import { t } from '../../i18n/index.js';
import { h } from '../dom.js';
import { goldButton } from '../gold.js';
import { portrait } from '../portrait.js';
import { bossNameUnlocking, skillRows } from '../view-models.js';
import { createTurntableShowcase } from '../3d/showcase.js';

/** One maths question: right, and the hero joins the team. Resolves true if they did. */
export async function askHero(app, heroId) {
  const { name } = HERO_BY_ID[heroId];
  const right = await app.ask('hero');
  if (right) app.updateSave((save) => joinTeam(save, heroId));
  app.toast(t(right ? 'heroes.joined' : 'heroes.askAgain', { name }));
  return right;
}

function rosterButton(hero, record, active, onPick) {
  const waiting = record.offered && !record.unlocked;
  return h('button', {
    class: `hero-tab${active ? ' active' : ''}${record.unlocked || waiting ? '' : ' locked'}${waiting ? ' has-rec' : ''}`,
    attrs: { 'aria-pressed': active, 'data-role': hero.role },
    onClick: () => onPick(hero.id),
  },
  h('span', { class: `role-dot role-${hero.role}` }),
  h('span', { class: 'hero-tab-name', text: `${record.unlocked ? '' : waiting ? '🤝 ' : '🔒 '}${hero.name}` }));
}

function skillCard(row, onUpgrade) {
  return h('article', { class: 'skill-card' },
    h('div', { class: 'skill-head' },
      h('strong', { text: row.name }),
      h('span', { class: 'skill-level', text: '★'.repeat(row.level) })),
    h('p', { text: row.desc }),
    h('p', { class: 'dim', text: t('heroes.cooldown', { n: row.cooldown }) }),
    row.nextText ? h('p', { class: 'skill-next', text: t('heroes.next', { text: row.nextText }) }) : null,
    row.canUpgrade
      ? h('button', { class: 'btn btn-primary', text: t('heroes.upgradeCost', { cost: row.cost }), onClick: onUpgrade })
      : h('p', { class: 'skill-note dim', text: row.blockedText }));
}

function detail(app, hero, visual, goHero) {
  const { save } = app.state;
  const record = save.heroes[hero.id];
  const stats = heroStatsAtLevel(hero, save.teamLevel);
  // Each upgrade is one maths question: wrong or closed spends nothing, and the button can be tapped again.
  const upgrade = (row) => async () => {
    if (app.state.asking) return;
    app.state.asking = true;
    const right = await app.ask('upgrade');
    app.state.asking = false;
    const bought = right ? upgradeSkill(app.state.save, hero.id, row.skillIndex) : null;
    if (!bought?.ok) return;
    app.updateSave(() => bought.save);
    app.audio.play('comboReady');
    if (app.state.screen === 'heroes') goHero(hero.id);
  };
  const ask = async () => {
    if (await askHero(app, hero.id)) goHero(hero.id);
  };
  let join = null;
  if (!record.unlocked) {
    join = record.offered
      ? goldButton(t('heroes.ask', { name: hero.name }), ask)
      : h('p', { class: 'warn', text: `🔒 ${t('hero.lockedUntil', { boss: bossNameUnlocking('unlockHero', hero.id) })}` });
  }
  return h('div', { class: 'hero-detail', attrs: { 'data-role': hero.role } },
    h('div', { class: 'hero-head' }, visual,
      h('div', { class: 'hero-meta' },
        h('h2', { text: hero.name }),
        h('div', { class: 'hero-role-line' }, h('span', { class: `role-tag role-${hero.role}`, text: ROLE_LABEL[hero.role] })),
        h('p', { class: 'role-desc', text: ROLE_DESC[hero.role] }),
        h('p', { class: 'hero-stats', text: t('heroes.stats', { hp: stats.maxHp, atk: stats.atk }) }),
        h('p', { text: t('heroes.passive', hero.passive) }))),
    join,
    save.features.skillUpgrade && record.unlocked ? h('p', { class: 'dim', text: t('heroes.upgradeMaths') }) : null,
    h('div', { class: 'skill-grid' }, ...skillRows(save, hero).map((row) => skillCard(row, upgrade(row)))));
}

// Picking a hero draws the whole screen again: keep the list where it was, with the picked hero in sight.
function restoreListScroll(list, previousTop) {
  list.scrollTop = previousTop ?? 0;
  const box = list.getBoundingClientRect();
  const item = list.querySelector('.hero-tab.active').getBoundingClientRect();
  if (item.top < box.top) list.scrollTop -= box.top - item.top;
  else if (item.bottom > box.bottom) list.scrollTop += item.bottom - box.bottom;
}

export function render(app, params) {
  const { save } = app.state;
  const waiting = HEROES.find((x) => save.heroes[x.id].offered && !save.heroes[x.id].unlocked);
  const hero = HERO_BY_ID[params.heroId] ?? waiting ?? HEROES[0];
  const stageBox = h('div', { class: 'turntable-3d-box' });
  const showcase = createTurntableShowcase({ container: stageBox, kind: 'hero', id: hero.id });
  const list = h('div', { class: 'hero-list' });
  const goHero = (heroId) => app.navigate('heroes', { heroId, listScroll: list.isConnected ? list.scrollTop : params.listScroll });
  list.append(...HEROES.map((x) => rosterButton(x, save.heroes[x.id], x.id === hero.id, goHero)));
  const el = h('section', { class: 'screen heroes' },
    h('div', { class: 'screen-head' },
      h('button', { class: 'btn', text: t('nav.toMap'), onClick: () => app.navigate('map') }),
      h('h1', { text: t('heroes.title') }),
      h('div', { class: 'stat-chip stat-skill' }, h('span', { class: 'stat-label', text: `★ ${t('ui.skillPoints')}` }), h('strong', { text: String(save.skillPoints) }))),
    h('div', { class: 'heroes-grid' }, list, detail(app, hero, showcase.active ? stageBox : portrait('hero', hero.id), goHero)));
  const frame = requestAnimationFrame(() => restoreListScroll(list, params.listScroll));
  return { el, dispose: () => { cancelAnimationFrame(frame); showcase.dispose(); } };
}
