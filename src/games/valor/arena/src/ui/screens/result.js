// After a battle: stars, rewards, one gold offer at a time, and where to go next.
import { BOSSES } from '../../data/bosses.js';
import { chapterClearMessage } from '../../data/chapters.js';
import { HERO_BY_ID } from '../../data/heroes.js';
import { CALLS } from '../../lines.js';
import { waitsForTomorrow } from '../../game/daily.js';
import { isHard } from '../../game/difficulty.js';
import { gainXp } from '../../game/progression.js';
import { t } from '../../i18n/index.js';
import { clear, h } from '../dom.js';
import { goldButton, skipButton } from '../gold.js';
import { portrait } from '../portrait.js';
import { comboUnlockLines, formationUnlockLines } from '../view-models.js';
import { battleSetup } from './battle-setup.js';
import { askHero } from './heroes.js';

const CHEST_POINTS = 1;
const SECONDS_A_MINUTE = 60;

const line = (text, cls = '') => h('p', { class: `reward-line ${cls}`, text });

const clockText = (seconds) => `${Math.floor(seconds / SECONDS_A_MINUTE)}:${String(Math.floor(seconds % SECONDS_A_MINUTE)).padStart(2, '0')}`;

function starRow(stars, boss) {
  const conditions = [t('result.star1'), t('result.star2'), boss.star3.label];
  return h('div', { class: 'result-stars' }, ...conditions.map((condition, i) => h('div', { class: `result-star${stars[i] ? ' on' : ''}` },
    h('span', { class: 'star-glyph', text: stars[i] ? '★' : '☆' }),
    h('span', { class: 'star-cond', text: condition }))));
}

function rewardLines(summary, save) {
  return [
    line(t('result.xp', { n: summary.xpGained })),
    summary.levelsGained > 0 ? line(t('result.levelUp', { level: save.teamLevel }), 'level-up') : null,
    summary.skillPointsGained > 0 ? line(t('result.skillPoints', { n: summary.skillPointsGained })) : null,
    ...summary.unlockedFeatures.map((id) => line(t(`result.feature.${id}`), 'feature-line')),
    ...formationUnlockLines(summary).map((text) => line(text, 'feature-line')),
    ...comboUnlockLines(summary).map((text) => line(text, 'feature-line')),
  ];
}

// The gold offer: first a new hero, then the golden chest. Each is one maths question.
function offerBox(app, summary) {
  const box = h('div', { class: 'gold-box' });
  const queue = [...summary.unlockedHeroes.map((id) => ({ hero: id })), { chest: true }];
  const next = () => {
    queue.shift();
    draw();
  };
  const askChest = async () => {
    const right = await app.ask('bonus');
    if (right) app.updateSave((save) => gainXp(save, summary.xpGained, CHEST_POINTS));
    app.toast(t(right ? 'result.chestOpen' : 'result.chestShut'));
    if (right) app.audio.play('comboReady');
    next();
  };
  function draw() {
    clear(box);
    const [offer] = queue;
    if (!offer) return;
    if (offer.hero) {
      box.append(
        portrait('hero', offer.hero),
        goldButton(t('result.askHero', { name: HERO_BY_ID[offer.hero].name }), async () => { await askHero(app, offer.hero); next(); }, t('result.askHeroLine')));
    } else box.append(goldButton(t('result.chest'), askChest, t('result.chestLine')));
    box.append(skipButton(t('result.skip'), next));
  }
  draw();
  return box;
}

function winBody(app, params, boss) {
  const { summary, result } = params;
  return [
    h('h1', { class: 'result-title win', text: t('result.victory') }),
    line(t('result.nap', { boss: boss.name })),
    starRow(params.stars, boss),
    h('p', { class: 'result-facts' },
      h('span', { text: t('result.time', { time: clockText(result.duration) }) }),
      params.newBest ? h('span', { class: 'level-up', text: t('result.best') }) : null,
      h('span', { text: t('result.mvp', { name: HERO_BY_ID[result.report.mvpId].name }) })),
    h('div', { class: 'result-rewards' }, ...rewardLines(summary, app.state.save)),
    boss.chapterBoss && summary.firstClear ? h('p', { class: 'chapter-clear', text: chapterClearMessage(boss.chapter) }) : null,
    offerBox(app, summary),
  ];
}

const loseBody = (params) => [
  h('h1', { class: 'result-title', text: t('result.defeat') }),
  line(t('result.defeatLine')),
  line(t('result.xp', { n: params.summary.xpGained })),
  h('p', { class: 'advice', text: params.advice }),
];

function actions(app, params, boss, won) {
  const { save } = app.state;
  const chapter = boss.chapter;
  const again = () => app.navigate('bossInfo', { bossId: boss.id, difficulty: params.difficulty });
  const nextBoss = BOSSES[BOSSES.findIndex((b) => b.id === boss.id) + 1];
  const canGoOn = won && nextBoss && !isHard(params.difficulty) && !waitsForTomorrow(save, nextBoss.id);
  const button = (key, main, onClick) => h('button', { class: `btn${main ? ' btn-primary' : ''}`, text: t(key), onClick });
  return h('div', { class: 'result-actions' },
    button('nav.toMap', false, () => app.navigate('map', { chapter })),
    save.features.skillUpgrade && save.skillPoints > 0 ? button('result.btn.heroes', false, () => app.navigate('heroes')) : null,
    won ? button('result.btn.again', !canGoOn, again) : button('result.btn.retry', true, again),
    canGoOn ? button('result.btn.next', true, () => app.navigate('bossInfo', { bossId: nextBoss.id })) : null);
}

export function render(app, params) {
  const { boss } = battleSetup(app.state.save, params);
  const won = params.result.outcome === 'win';
  app.music.playStinger(params.result.outcome);
  app.say(!won ? CALLS.lose : boss.chapterBoss && params.summary.firstClear ? CALLS.chapter : CALLS.win);
  const el = h('section', { class: 'screen result', attrs: { 'data-chapter': boss.chapter } },
    h('div', { class: 'result-card' },
      ...(won ? winBody(app, params, boss) : loseBody(params)),
      actions(app, params, boss, won)));
  return { el };
}
