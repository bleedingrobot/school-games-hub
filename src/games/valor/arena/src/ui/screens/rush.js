// Boss Rush: the way in, the stop between two bosses, and the end of a run.
import { BOSS_BY_ID } from '../../data/bosses.js';
import { CALLS } from '../../lines.js';
import { nextRushBoss, startRush } from '../../game/rush.js';
import { readyParty } from '../../game/suggest.js';
import { t } from '../../i18n/index.js';
import { h } from '../dom.js';
import { portrait } from '../portrait.js';

const PERCENT = 100;

function fight(app, run) {
  app.navigate('battle', { rush: run, partyIds: run.partyIds, formationId: run.formationId });
}

function begin(app, partyIds) {
  fight(app, startRush(app.state.save, partyIds, app.state.save.lastFormation));
}

const teamRow = (partyIds, hp = null) => h('div', { class: 'team-row' }, ...partyIds.map((id) => {
  const fill = h('div', { class: 'xp-fill' });
  fill.style.setProperty('--fill', `${Math.round((hp?.[id] ?? 1) * PERCENT)}%`);
  return h('div', { class: 'team-member' }, portrait('hero', id), hp ? h('div', { class: 'xp-bar' }, fill) : null);
}));

function intro(app) {
  const { save } = app.state;
  const hardest = Object.keys(BOSS_BY_ID).filter((id) => save.bosses[id].cleared).pop();
  const partyIds = readyParty(save, BOSS_BY_ID[hardest]);
  return [
    h('h1', { class: 'result-title', text: t('rush.title') }),
    h('p', { class: 'reward-line', text: t('rush.intro') }),
    save.tally.rush > 0 ? h('p', { class: 'rush-best', text: t('rush.best', { n: save.tally.rush }) }) : null,
    teamRow(partyIds),
    h('button', { class: 'btn btn-primary home-play-btn', text: t('rush.go'), onClick: () => { app.say(CALLS.rush); begin(app, partyIds); } }),
    h('div', { class: 'result-actions' },
      h('button', { class: 'btn', text: t('nav.toMap'), onClick: () => app.navigate('map') }),
      h('button', { class: 'btn', text: t('boss.changeTeam'), onClick: () => app.navigate('party', { rush: true, partyIds }) })),
  ];
}

function between(app, run) {
  const next = { ...run, ...nextRushBoss(app.state.save, run) };
  return [
    h('h1', { class: 'result-title win', text: t('rush.win', { n: run.n }) }),
    teamRow(run.partyIds, run.hp),
    h('p', { class: 'reward-line', text: t('rush.rested') }),
    h('div', { class: 'rush-next' }, portrait('enemy', next.bossId), h('strong', { text: t('rush.next', { boss: BOSS_BY_ID[next.bossId].name }) })),
    h('button', { class: 'btn btn-primary home-play-btn', text: t('rush.nextBtn'), onClick: () => fight(app, next) }),
  ];
}

function over(app, run) {
  return [
    h('h1', { class: 'result-title win', text: t('rush.over') }),
    h('p', { class: 'rush-count', text: t('rush.count', { n: run.n }) }),
    h('p', { class: 'rush-best', text: run.record ? t('rush.record') : t('rush.best', { n: app.state.save.tally.rush }) }),
    h('button', { class: 'btn btn-primary home-play-btn', text: t('rush.again'), onClick: () => begin(app, run.partyIds) }),
    h('div', { class: 'result-actions' },
      h('button', { class: 'btn', text: t('nav.toMap'), onClick: () => app.navigate('map') }),
      h('button', { class: 'btn', text: t('boss.changeTeam'), onClick: () => app.navigate('party', { rush: true, partyIds: run.partyIds }) })),
  ];
}

export function render(app, { run, partyIds, start }) {
  const timer = start ? setTimeout(() => begin(app, partyIds), 0) : null;
  const body = !run ? intro(app) : run.over ? over(app, run) : between(app, run);
  const el = h('section', { class: 'screen rush' },
    h('div', { class: 'rush-art', attrs: { 'aria-hidden': 'true' } }),
    h('div', { class: 'home-corner' }, ...app.hubButtons()),
    h('div', { class: 'result-card' }, ...body));
  return { el, dispose: () => clearTimeout(timer) };
}
