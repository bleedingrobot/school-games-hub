// Before a battle: the boss, what to watch out for, and the team that is ready to go.
import { BOSS_BY_ID } from '../../data/bosses.js';
import { DIFFICULTY_HARD } from '../../data/hard.js';
import { RESPONSE_LABEL } from '../../data/vocab.js';
import { resolveBossDef } from '../../game/difficulty.js';
import { battleDifficulty, isHardUnlocked } from '../../game/progression.js';
import { readyParty } from '../../game/suggest.js';
import { t } from '../../i18n/index.js';
import { difficultyToggle } from '../difficulty-toggle.js';
import { h } from '../dom.js';
import { portrait } from '../portrait.js';
import { createTurntableShowcase } from '../3d/showcase.js';

const section = (title, ...children) => h('section', { class: 'info-block' }, h('h2', { text: title }), ...children);

const responsePill = (id) => h('span', { class: `cast-act-pill skb-${id}`, text: RESPONSE_LABEL[id] });

const moveLine = (ability) => h('li', { class: 'move-line' }, h('span', { text: ability.name }), ...ability.responds.map(responsePill));

export function render(app, params) {
  const { save } = app.state;
  const base = BOSS_BY_ID[params.bossId];
  const difficulty = battleDifficulty(save, base.id, params.difficulty);
  const hard = difficulty === DIFFICULTY_HARD;
  const boss = resolveBossDef(base, { difficulty, teamLevel: save.teamLevel });
  const partyIds = params.partyIds ?? readyParty(save, boss);
  const fight = () => app.navigate('battle', { bossId: base.id, difficulty, partyIds, formationId: save.lastFormation });

  const stageBox = h('div', { class: 'turntable-3d-box turntable-boss' }, h('span', { class: 'showcase-badge', text: t('boss.dragBadge') }));
  const showcase = createTurntableShowcase({ container: stageBox, kind: 'boss', id: boss.id });
  const el = h('section', { class: 'screen boss-info', attrs: { 'data-chapter': boss.chapter, ...(hard ? { 'data-difficulty': DIFFICULTY_HARD } : {}) } },
    h('div', { class: 'screen-head' },
      h('button', { class: 'btn', text: t('nav.toMap'), onClick: () => app.navigate('map', { chapter: boss.chapter }) }),
      h('h1', { text: boss.name }),
      isHardUnlocked(save, boss.id)
        ? difficultyToggle({ value: difficulty, onChange: (next) => app.navigate('bossInfo', { bossId: boss.id, difficulty: next }) })
        : null),
    h('div', { class: 'info-grid' },
      h('div', { class: 'info-side' }, showcase.active ? stageBox : portrait('enemy', boss.id)),
      h('div', { class: 'info-main' },
        h('p', { class: 'boss-line', text: boss.info.traits[0] }),
        section(t('boss.watch'), h('ul', { class: 'move-list' }, ...boss.abilities.filter((a) => a.responds.length > 0).map(moveLine))),
        section(t('boss.tips'), h('p', { text: boss.info.tips[0] })),
        section(t('boss.team'),
          h('div', { class: 'team-row' },
            ...partyIds.map((id) => portrait('hero', id)),
            h('button', { class: 'btn', text: t('boss.changeTeam'), onClick: () => app.navigate('party', { bossId: boss.id, difficulty, partyIds }) }))),
        h('button', { class: 'btn btn-primary start-btn', text: t('boss.fight'), onClick: fight }))));
  return { el, dispose: () => showcase.dispose() };
}
