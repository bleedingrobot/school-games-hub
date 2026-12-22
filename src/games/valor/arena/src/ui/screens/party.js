// Choosing the five heroes for a boss, or for Boss Rush (no bossId).
import { BOSSES, BOSS_BY_ID } from '../../data/bosses.js';
import { activeCombosForParty, combosForHero, isComboUnlocked } from '../../data/combos.js';
import { DIFFICULTY_HARD } from '../../data/hard.js';
import { HEROES, HERO_BY_ID } from '../../data/heroes.js';
import { RESPONSE_LABEL, ROLE_LABEL } from '../../data/vocab.js';
import {
  PARTY_SIZE, battleHeroDef, chooseVariant, orderParty, partyCoverage, resolveFormationId, validateParty,
} from '../../game/party.js';
import { battleDifficulty } from '../../game/progression.js';
import { suggestParty } from '../../game/suggest.js';
import { t } from '../../i18n/index.js';
import { clear, h } from '../dom.js';
import { formationPicker } from '../formation-view.js';
import { portrait } from '../portrait.js';
import { variantPicker } from '../variant-picker.js';
import { activeComboModel, rosterComboTagModel } from '../view-models.js';
import { createPartyShowcase } from '../3d/showcase.js';

function rosterCard(hero, selected, save, onToggle) {
  const picked = selected.includes(hero.id);
  const combo = rosterComboTagModel(hero.id, selected, save.unlockedCombos);
  return h('button', {
    class: `roster-card${picked ? ' selected' : ''}`,
    attrs: { 'aria-pressed': picked, 'data-role': hero.role },
    onClick: () => onToggle(hero.id),
  },
  portrait('hero', hero.id),
  h('strong', { text: hero.name }),
  h('span', { class: `role-tag role-${hero.role}`, text: ROLE_LABEL[hero.role] }),
  combo ? h('span', { class: combo.cls, text: combo.text }) : null,
  picked ? h('span', { class: 'pick-mark', text: t('party.picked') }) : null);
}

function slots(selected) {
  const ids = orderParty(selected);
  return h('div', { class: 'party-slots' }, ...Array.from({ length: PARTY_SIZE }, (_, i) => (ids[i]
    ? h('div', { class: 'party-slot filled', attrs: { 'data-role': HERO_BY_ID[ids[i]].role } }, portrait('hero', ids[i]))
    : h('div', { class: 'party-slot empty', text: t('party.empty') }))));
}

function combosBox(selected, save) {
  if (activeCombosForParty(selected).length === 0) return null;
  const model = activeComboModel(selected, save.unlockedCombos);
  return h('div', { class: 'party-combos' },
    h('span', { class: 'party-combos-title', text: model.title }),
    ...model.items.map((item) => h('div', { class: `party-combo-item${item.locked ? ' is-locked' : ''}`, text: item.text })));
}

function heroTip(heroId, save, onVariant) {
  const hero = HERO_BY_ID[heroId];
  if (!hero) return h('p', { class: 'party-role-tip', text: t('party.tip.title') });
  const [small, big] = battleHeroDef(save, hero.id).skills;
  const pairs = combosForHero(hero.id).filter((combo) => isComboUnlocked(combo, save.unlockedCombos));
  return h('div', { class: 'party-role-tip' },
    h('strong', { text: hero.name }),
    h('p', { text: t('party.tip.small', small) }),
    save.features.skillVariants ? variantPicker({ heroId: hero.id, save, onChoose: onVariant }) : null,
    h('p', { text: t('party.tip.ult', big) }),
    ...pairs.map((combo) => h('p', { class: 'tip-combo', text: t('party.tip.combo', {
      name: combo.name, partner: HERO_BY_ID[combo.heroes.find((id) => id !== hero.id)].name,
    }) })));
}

export function render(app, params) {
  const rush = params.rush === true;
  // Boss Rush asks for a bit of everything: the suggested team is the one for the hardest boss beaten so far.
  const lastBeaten = [...BOSSES].reverse().find((boss) => app.state.save.bosses[boss.id].cleared);
  const boss = rush ? lastBeaten : BOSS_BY_ID[params.bossId];
  const difficulty = rush ? undefined : battleDifficulty(app.state.save, boss.id, params.difficulty);
  let selected = [...(params.partyIds ?? suggestParty(app.state.save, boss))];
  let formationId = resolveFormationId(app.state.save, app.state.save.lastFormation);
  let tipId = null;
  let hint = '';

  const body = h('div', { class: 'party-body' });
  const stageBox = h('div', { class: 'party-3d-stage' }, h('span', { class: 'showcase-badge', text: t('party.badge') }));
  const showcase = createPartyShowcase({ container: stageBox, bossId: boss.id });
  if (!showcase.active) stageBox.style.display = 'none';

  function toggle(id) {
    const has = selected.includes(id);
    tipId = id;
    hint = !has && selected.length >= PARTY_SIZE ? t('party.fullHint') : '';
    if (has) selected = selected.filter((x) => x !== id);
    else if (!hint) selected = [...selected, id];
    draw();
  }

  function onVariant(useVariant) {
    app.updateSave((save) => chooseVariant(save, tipId, useVariant).save ?? save);
    draw();
  }

  function start() {
    app.updateSave((save) => ({ ...save, lastFormation: formationId }));
    if (rush) app.navigate('rush', { partyIds: selected, start: true });
    else app.navigate('battle', { bossId: boss.id, difficulty, partyIds: selected, formationId });
  }

  function draw() {
    const { save } = app.state;
    const missing = rush ? [] : partyCoverage(selected, boss, save).missingRequired;
    clear(body);
    body.append(
      h('div', { class: 'roster-grid' }, ...HEROES.filter((hero) => save.heroes[hero.id].unlocked).map((hero) => rosterCard(hero, selected, save, toggle))),
      h('div', { class: 'party-side' },
        slots(selected),
        h('button', { class: 'btn pick-for-me', text: t('party.pickForMe'), onClick: () => { selected = suggestParty(app.state.save, boss); hint = ''; draw(); } }),
        rush ? null : h('p', { class: 'dim', text: t('party.needs', { list: boss.info.required.map((r) => RESPONSE_LABEL[r]).join(t('list.sep')) }) }),
        missing.length > 0 ? h('p', { class: 'warn', text: t('party.missing', { list: missing.map((r) => RESPONSE_LABEL[r]).join(t('list.sep')) }) }) : null,
        hint ? h('p', { class: 'warn', text: hint }) : null,
        combosBox(selected, save),
        formationPicker({ save, selectedId: formationId, onSelect: (id) => { formationId = id; draw(); } }),
        heroTip(tipId, save, onVariant)),
      h('button', {
        class: 'btn btn-primary start-btn',
        text: selected.length < PARTY_SIZE ? t('vm.startBlocked', { n: PARTY_SIZE - selected.length }) : t('party.go'),
        disabled: !validateParty(save, selected).ok,
        onClick: start,
      }));
    showcase.setParty(selected);
  }

  draw();
  const back = () => (rush ? app.navigate('rush') : app.navigate('bossInfo', { bossId: boss.id, difficulty, partyIds: params.partyIds }));
  const el = h('section', { class: 'screen party', attrs: { 'data-chapter': boss.chapter, ...(difficulty === DIFFICULTY_HARD ? { 'data-difficulty': DIFFICULTY_HARD } : {}) } },
    h('div', { class: 'screen-head' },
      h('button', { class: 'btn', text: t('party.back'), onClick: back }),
      h('h1', { text: rush ? t('party.headingRush') : t('party.heading', { name: boss.name }) })),
    stageBox,
    body);
  return { el, dispose: () => showcase.dispose() };
}
