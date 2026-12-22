// Battle screen: wires the loop, the view, effects, hints, the maths moments and pausing to the app.
import { t } from '../../i18n/index.js';
import { CALLS } from '../../lines.js';
import { BOSSES } from '../../data/bosses.js';
import { canCastCombo } from '../../engine/skills.js';
import { isSealed } from '../../engine/statuses.js';
import { createBattle } from '../../engine/state.js';
import { summarize } from '../../engine/result.js';
import { everybodyUp } from '../../engine/moments.js';
import { displayedBossTarget, getFocus } from '../../engine/targeting.js';
import { getAutoCastCommands } from '../../game/assist.js';
import { getCoachPrompt, getCoolingResponseSkills, getResponseSkills } from '../../game/coach.js';
import { battleDefsFor, getFailureAdvice } from '../../game/advice.js';
import { buildBattleConfig, validateParty } from '../../game/party.js';
import { applyBattleResult, formationsUnlocked, gainXp, isBossUnlocked } from '../../game/progression.js';
import { restTeam, rushXp } from '../../game/rush.js';
import { evaluateStars } from '../../game/stars.js';
import { h } from '../dom.js';
import { goldButton, skipButton } from '../gold.js';
import { createBattleView } from '../battle/render.js';
import { valorButtonCommand } from '../battle/valor-hud.js';
import { playEvents } from '../battle/fx.js';
import { maybeShowFormationPrompt } from '../battle/formation-prompt.js';
import { summonCardText, showNoticeCard, showTutorial } from '../battle/tutorial.js';
import {
  COACH_SLOW_FACTOR, COACH_SLOW_MAX_MS, MAX_FRAME_MS, createBattleLoop,
} from '../battle/loop.js';
import { createStage } from '../battle/stage.js';
import { createBattleScene } from '../3d/battle-scene.js';
import { createCueTracker } from '../battle/cues.js';
import { ULTIMATE_INDEX } from '../battle/impact-table.js';
import { prefersReducedMotion, resolveStrongFx } from '../fx-settings.js';
import { assistOptions } from '../view-models.js';
import { battleSetup, isFirstAttempt } from './battle-setup.js';

const BANNER_SECONDS = 2.5;
const RESULT_DELAY_MS = 800;
const INTENSE_HP_RATIO = 0.35;
/** Full power is offered this far into a battle (seconds); after a wrong answer both gold buttons come back this much later. */
const POWER_FROM = 12;
const AGAIN_AFTER = 20;
/** Team heal is offered when the team has this much health left between them, or someone standing is this low. */
const TEAM_LOW = 0.5;
const HERO_LOW = 0.3;
/** Hints show by themselves on the first bosses, and after a loss. */
const HINT_BOSSES = 3;
const SAY_GAP_MS = 9000;
const NEED_CALLS = { mitigate: CALLS.shield, interrupt: CALLS.stop, heal: CALLS.heal, cleanse: CALLS.cure, burst: CALLS.break, aoe: CALLS.minions };
const SMALL_KEYS = ['1', '2', '3', '4', '5'];
const BIG_KEYS = ['q', 'w', 'e', 'r', 't'];

function promptKey(prompt) {
  return prompt.kind === 'focus' ? `focus:${prompt.enemyId}:${prompt.need}` : `${prompt.heroId}:${prompt.skillIndex}:${prompt.need}`;
}

// Slows time while a hint is waiting; the same hint slows only once until its content changes.
function createCoachControl(setSlow) {
  let key = null;
  let consumed = false;
  let elapsed = 0;
  let slowed = false;
  const apply = (on) => {
    if (on === slowed) return;
    slowed = on;
    setSlow(on ? COACH_SLOW_FACTOR : 1);
  };
  return {
    update(prompt, frameMs) {
      const next = prompt ? promptKey(prompt) : null;
      if (next !== key) {
        key = next;
        consumed = false;
        elapsed = 0;
      } else if (key !== null && !consumed) {
        elapsed += frameMs;
        if (elapsed > COACH_SLOW_MAX_MS) consumed = true;
      }
      apply(key !== null && !consumed);
    },
    release() {
      consumed = true;
      apply(false);
    },
  };
}

function finishRush(app, rush, state, won) {
  const n = rush.n + (won ? 1 : 0);
  const xp = won ? rushXp(app.state.save, 1) : 0;
  const record = n > app.state.save.tally.rush;
  app.updateSave((save) => ({
    ...gainXp(save, xp),
    tally: { ...save.tally, rush: Math.max(save.tally.rush, n), beaten: save.tally.beaten + (won ? 1 : 0) },
    lastParty: [...rush.partyIds],
  }));
  app.navigate('rush', { run: { ...rush, n, hp: restTeam(state), over: !won, record: record || rush.record === true } });
}

function finishBattle(ctx, state) {
  const { app, boss, difficulty, rush } = ctx;
  const result = summarize(state);
  const won = result.outcome === 'win';
  app.finish();
  if (rush) {
    finishRush(app, rush, state, won);
    return;
  }
  const stars = evaluateStars(result, boss);
  const before = app.state.save;
  const { save, summary } = applyBattleResult(before, boss, result, stars, app.now(), difficulty);
  app.updateSave(() => save);
  const advice = won ? null : getFailureAdvice(result, boss, battleDefsFor(state, result.partyIds), {
    formationsUnlocked: formationsUnlocked(save), formationId: state.formationId,
  });
  app.navigate('result', {
    bossId: boss.id, difficulty, result, stars, summary, advice, partyIds: ctx.partyIds,
    newBest: before.tally.golem > 0 && save.tally.golem < before.tally.golem,
  });
}

// What the gold buttons over the skills offer right now.
function offersFor(ctx) {
  const { state, ended, asking, moments } = ctx.ui;
  if (ended || asking || state.outcome !== null) return { power: false, heal: false };
  const standing = state.heroes.filter((hero) => hero.alive);
  const share = state.heroes.reduce((sum, hero) => sum + hero.hp / hero.maxHp, 0) / state.heroes.length;
  const low = share < TEAM_LOW || standing.some((hero) => hero.hp / hero.maxHp < HERO_LOW);
  return {
    power: state.time >= moments.power,
    heal: low && state.time >= moments.heal,
  };
}

function viewExtras(ctx) {
  const { ui } = ctx;
  return {
    responseSkills: getResponseSkills(ui.state),
    coolingResponseSkills: getCoolingResponseSkills(ui.state),
    coachPrompt: ui.prompt,
    paused: ctx.holds.has('user'),
    speed: ui.speed,
    banner: ui.banner && ui.state.time < ui.banner.until ? ui.banner : null,
    queued: ui.queued,
    focusId: ui.pendingFocus ?? undefined,
    offers: offersFor(ctx),
    scene3d: ctx.scene3d,
  };
}

function pruneQueues(ui, state) {
  ui.queued = new Set([...ui.queued].filter((key) => {
    const [heroId, index] = key.split(':');
    const hero = state.heroes.find((x) => x.id === heroId);
    return hero.alive && !isSealed(hero) && hero.cooldowns[Number(index)] === 0;
  }));
  const focus = state.enemies.find((e) => e.id === ui.pendingFocus);
  if (!focus?.alive || state.focusId === ui.pendingFocus) ui.pendingFocus = null;
}

function makeInputHandlers(ctx, refresh) {
  const { ui, app } = ctx;
  // One maths question; a wrong answer brings the button back a little later.
  async function moment(kind, command, call) {
    if (ui.asking || !offersFor(ctx)[kind]) return;
    ui.asking = true;
    ctx.hold('ask');
    const right = await app.ask(kind);
    if (ctx.disposed) return;
    ui.asking = false;
    ui.moments = { ...ui.moments, [kind]: right ? Infinity : ui.state.time + AGAIN_AFTER };
    if (right) {
      ctx.loop.queue({ type: command });
      app.audio.play('comboReady');
      app.toast(t(kind === 'power' ? 'battle.powerOn' : 'battle.healOn'));
      if (call) app.say(call);
    }
    ctx.release('ask');
  }
  return {
    onCast(heroId, skillIndex) {
      const hero = ui.state.heroes.find((x) => x.id === heroId);
      const key = `${heroId}:${skillIndex}`;
      if (ui.ended || !hero?.alive || isSealed(hero) || hero.cooldowns[skillIndex] > 0 || ui.queued.has(key)) return;
      ui.queued = new Set([...ui.queued, key]);
      ctx.loop.queue({ type: 'cast', heroId, skillIndex });
      ctx.coach.release();
      if (skillIndex === ULTIMATE_INDEX) ctx.stage.announceUltimate(heroId);
      else app.audio.play('uiTap');
      refresh();
    },
    onCombo(comboId) {
      if (ui.ended || !canCastCombo(ui.state, comboId)) return;
      ctx.loop.queue({ type: 'combo', comboId });
      ctx.coach.release();
      refresh();
    },
    onValor() {
      const cmd = ui.ended ? null : valorButtonCommand(ui.state);
      if (!cmd) return;
      ctx.loop.queue(cmd);
      app.audio.play('uiTap');
      refresh();
    },
    onFocus(enemyId) {
      if (ui.ended) return;
      ui.pendingFocus = enemyId;
      ctx.loop.queue({ type: 'focus', enemyId });
      refresh();
    },
    onSpeed(n) {
      ui.speed = n;
      ctx.loop.setSpeed(n);
      app.updateSave((save) => ({ ...save, settings: { ...save.settings, speed: n } }));
      refresh();
    },
    onPower: () => moment('power', 'fullPower', CALLS.power),
    onHeal: () => moment('heal', 'teamHeal', null),
    togglePause() {
      if (ui.ended) return;
      if (ctx.holds.has('user')) ctx.release('user');
      else if (ctx.holds.size === 0) ctx.hold('user');
    },
    onLeave() {
      if (ui.ended) return;
      app.confirm(t('battle.leaveConfirm'), () => app.navigate(ctx.rush ? 'rush' : 'map', { chapter: ctx.boss.chapter }));
    },
    autoPause() {
      if (!ui.ended && ctx.holds.size === 0) ctx.hold('user');
    },
  };
}

// 1 to 5 and Q W E R T press the skills, Space the glowing one, F and G the gold buttons, P the pause.
function attachKeys(ctx, on) {
  const { ui } = ctx;
  const onKey = (event) => {
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key === 'p' || key === 'escape') {
      on.togglePause();
      return;
    }
    if (ctx.holds.size > 0 || ui.ended) return;
    const small = SMALL_KEYS.indexOf(key);
    const big = BIG_KEYS.indexOf(key);
    if (small >= 0) on.onCast(ui.state.heroes[small].id, 0);
    else if (big >= 0) on.onCast(ui.state.heroes[big].id, 1);
    else if (key === 'f') on.onPower();
    else if (key === 'g') on.onHeal();
    else if (key === ' ') {
      event.preventDefault();
      const prompt = getCoachPrompt(ui.state);
      const glowing = getResponseSkills(ui.state)[0];
      if (prompt?.kind === 'focus') on.onFocus(prompt.enemyId);
      else if (prompt) on.onCast(prompt.heroId, prompt.skillIndex);
      else if (glowing) on.onCast(glowing.heroId, glowing.skillIndex);
    }
  };
  // Space also clicks a focused button: keep it for the glowing skill.
  const onKeyUp = (event) => { if (event.key === ' ' && ctx.holds.size === 0) event.preventDefault(); };
  document.addEventListener('keydown', onKey);
  document.addEventListener('keyup', onKeyUp);
  return () => {
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('keyup', onKeyUp);
  };
}

// The first helpers on a boss never tried before: stop once and explain tapping one.
function maybeShowSummonCard(ctx, events) {
  const { ui } = ctx;
  if (ui.summonCardShown || !ctx.firstAttempt || !events.some((e) => e.type === 'summon')) return;
  ui.summonCardShown = true;
  ctx.hold('card');
  showNoticeCard(ctx.screenEl, summonCardText(), () => ctx.release('card'));
}

function presentStage(ctx, state, events) {
  const { cast } = state.boss;
  // Always read: the tracker must remember cast targets even on a frame we do not play.
  const all = ctx.tracker.read(events, state);
  // The transform banner and the scene change show right away, even while the team-plan card has the loop paused.
  const cues = all.filter((c) => c.kind !== 'phase');
  const phaseCues = all.filter((c) => c.kind === 'phase');
  if (phaseCues.length > 0) ctx.stage.present(phaseCues, state);
  // Paused (a card just opened): keep the cues and play them on the next frame that runs.
  if (ctx.loop.isPaused()) {
    ctx.pendingCues = [...ctx.pendingCues, ...cues];
    return;
  }
  const due = [...ctx.pendingCues, ...cues];
  ctx.pendingCues = [];
  ctx.stage.present(due, state);
  ctx.stage.setThreat(cast ? 1 - cast.remaining / cast.total : null);
}

// Battle music stops with the battle, and gets tense when the boss is tired, about to do something, or in its second wind.
function syncBattleMusic(music, { paused, ended, state }) {
  music.setPaused(paused || ended);
  const bossUnit = state.enemies[0];
  music.setIntense((state.boss.phase ?? 1) >= 2 || bossUnit.hp / bossUnit.maxHp < INTENSE_HP_RATIO || Boolean(state.boss.cast));
}

function playSounds(audio, events) {
  for (const event of events) {
    if (event.type === 'heal' && event.amount > 0) audio.play('heal', { jitter: 0.06 });
    else if (event.type === 'shield') audio.play('shield', { jitter: 0.05 });
    else if (event.type === 'bossShieldBroken') audio.play('shatter');
  }
}

// Bella calls what to press, now and then, only while hints are on.
function callOut(ctx) {
  const { ui } = ctx;
  const call = ui.prompt ? NEED_CALLS[ui.prompt.need] : null;
  const now = globalThis.performance.now();
  if (!call || now - ui.lastSaid < SAY_GAP_MS) return;
  ui.lastSaid = now;
  ctx.app.say(call);
}

// The team is resting but the boss is still up: one question gets everyone back on their feet, once a battle (once a rush).
function offerRevive(ctx, on, state) {
  const { app, ui } = ctx;
  ui.revived = true;
  if (ctx.rush) ctx.rush = { ...ctx.rush, revived: true };
  const stop = () => {
    layer.remove();
    ctx.endTimer = setTimeout(() => finishBattle(ctx, state), 0);
  };
  const revive = async () => {
    layer.style.visibility = 'hidden';
    const right = await app.ask('revive');
    if (ctx.disposed) return;
    if (!right) {
      stop();
      return;
    }
    layer.remove();
    ui.ended = false;
    ui.lastTick = null;
    ui.state = everybodyUp(state);
    app.toast(t('battle.reviveOn'));
    app.say(CALLS.revive);
    app.audio.play('heal');
    ctx.loop.restart(ui.state);
    on.refresh();
  };
  const layer = h('div', { class: 'tutorial-layer' }, h('div', { class: 'tutorial-card' },
    h('strong', { class: 'pause-title', text: t('battle.reviveTitle') }),
    h('p', { class: 'tutorial-text', text: t('battle.reviveText') }),
    goldButton(t('battle.revive'), revive),
    skipButton(t('battle.reviveSkip'), stop)));
  ctx.screenEl.append(layer);
}

function makeHandlers(ctx) {
  const { app, ui } = ctx;
  const refresh = () => {
    const extras = viewExtras(ctx);
    ctx.view.update(ui.state, extras);
    syncBattleMusic(app.music, { paused: ctx.loop.isPaused(), ended: ui.ended, state: ui.state });
    if (ctx.scene3d.active) {
      ctx.scene3d.setPaused(ctx.loop.isPaused());
      ctx.scene3d.syncState(ui.state, {
        focusId: extras.focusId ?? getFocus(ui.state).id,
        bossTargetId: displayedBossTarget(ui.state)?.id ?? null,
      });
    }
  };
  const frameElapsed = () => {
    const now = globalThis.performance.now();
    const ms = ui.lastTick === null ? 0 : Math.min(now - ui.lastTick, MAX_FRAME_MS);
    ui.lastTick = now;
    return ms;
  };
  const on = {
    refresh,
    onUpdate(state, events) {
      const frameMs = frameElapsed();
      ui.state = state;
      const used = events.filter((e) => e.type === 'abilityUsed').pop();
      if (used) ui.banner = { abilityId: used.abilityId, until: state.time + BANNER_SECONDS };
      maybeShowSummonCard(ctx, events);
      maybeShowFormationPrompt(ctx, events);
      ui.prompt = ctx.coachOn ? getCoachPrompt(state) : null;
      ctx.coach.update(ui.prompt, frameMs);
      callOut(ctx);
      pruneQueues(ui, state);
      refresh();
      playEvents(ctx.view.el, events);
      if (ctx.scene3d.active) ctx.scene3d.handleEvents(events);
      playSounds(app.audio, events);
      presentStage(ctx, state, events);
    },
    onEnd(state) {
      ui.ended = true;
      refresh();
      const canRevive = state.outcome === 'lose' && !ui.revived;
      ctx.endTimer = setTimeout(() => (canRevive ? offerRevive(ctx, on, state) : finishBattle(ctx, state)), RESULT_DELAY_MS);
    },
    ...makeInputHandlers(ctx, refresh),
  };
  return on;
}

// Hints: always, never, or on the first bosses and after a loss.
function hintsOn(save, boss, assist) {
  const { hints } = save.settings;
  if (hints !== 'auto') return hints === 'on';
  return assist.offered || (BOSSES.findIndex((b) => b.id === boss.id) < HINT_BOSSES && !save.bosses[boss.id].cleared);
}

function createState(save, boss, difficulty, params, assist) {
  const { rush } = params;
  const initial = createBattle(buildBattleConfig({
    save, boss, difficulty, partyIds: params.partyIds, inspireStacks: assist.inspireStacks, seed: Math.floor(Date.now()), formationId: params.formationId,
  }));
  if (!rush) return initial;
  return { ...initial, heroes: initial.heroes.map((hero) => ({ ...hero, hp: Math.round(hero.maxHp * (rush.hp[hero.id] ?? 1)) })) };
}

function createContext(app, boss, difficulty, params) {
  const { save } = app.state;
  const rush = params.rush ?? null;
  const assist = rush ? { offered: false, inspireStacks: 0 } : assistOptions(save, boss.id, difficulty);
  const ctx = {
    app, boss, save, difficulty, rush, partyIds: params.partyIds, endTimer: null, view: null, loop: null, screenEl: null, stage: null, disposed: false,
    strong: resolveStrongFx(save.settings.strongFx, prefersReducedMotion()),
    tracker: createCueTracker(),
    pendingCues: [],
    firstAttempt: !rush && isFirstAttempt(save, boss.id, difficulty),
    coachOn: hintsOn(save, boss, assist),
    holds: new Set(),
    ui: {
      state: createState(save, boss, difficulty, params, assist), banner: null, prompt: null, queued: new Set(), pendingFocus: null,
      speed: save.settings.speed, ended: false, asking: false, revived: rush?.revived === true, lastTick: null, lastSaid: 0,
      moments: { power: POWER_FROM, heal: 0 }, summonCardShown: false, formationPromptShown: false,
    },
  };
  ctx.coach = createCoachControl((factor) => ctx.loop.setSlowFactor(factor));
  return ctx;
}

// Everything that stops the battle holds it by name; it runs again when nobody holds it.
function addHolds(ctx, on) {
  ctx.hold = (who) => {
    ctx.holds.add(who);
    ctx.loop.pause();
    ctx.stage.halt();
    on.refresh();
  };
  ctx.release = (who) => {
    if (!ctx.holds.delete(who)) return;
    if (ctx.holds.size === 0) {
      ctx.ui.lastTick = null;
      ctx.loop.resume();
    }
    on.refresh();
  };
}

function mountStage(app, ctx, boss, on) {
  const el = h('section', { class: 'screen battle-screen', attrs: { 'data-chapter': boss.chapter } }, ctx.view.el);
  ctx.screenEl = el;
  ctx.scene3d = createBattleScene({ container: el, bossId: boss.id, onFocus: on.onFocus, strong: ctx.strong });
  if (ctx.scene3d.active) ctx.view.el.classList.add('is-3d');
  ctx.stage = createStage({ viewEl: ctx.view.el, audio: app.audio, loop: ctx.loop, strong: ctx.strong, scene3d: ctx.scene3d });
  ctx.loop.setSpeed(ctx.ui.speed);
  return el;
}

function bounceToMap(app) {
  const timer = setTimeout(() => {
    app.toast(t('battle.bounce'));
    app.navigate('map');
  }, 0);
  return { el: h('section', { class: 'screen battle-screen' }), dispose: () => clearTimeout(timer) };
}

export function render(app, params) {
  const { save } = app.state;
  const { boss, difficulty } = battleSetup(save, params);
  if (!validateParty(save, params.partyIds).ok || !isBossUnlocked(save, boss.id)) return bounceToMap(app);
  const ctx = createContext(app, boss, difficulty, params);
  const on = makeHandlers(ctx);
  ctx.view = createBattleView({
    onCast: on.onCast, onCombo: on.onCombo, onValor: on.onValor, onFocus: on.onFocus, onPause: on.togglePause, onSpeed: on.onSpeed, onLeave: on.onLeave,
    onPower: on.onPower, onHeal: on.onHeal,
  }, ctx.rush ? t('battle.rushTag', { n: ctx.rush.n + 1 }) : '');
  ctx.loop = createBattleLoop({
    initialState: ctx.ui.state,
    getCommands: (state) => (save.settings.autoCast ? getAutoCastCommands(state) : []),
    onUpdate: on.onUpdate,
    onEnd: on.onEnd,
  });
  const el = mountStage(app, ctx, boss, on);
  addHolds(ctx, on);
  const detachKeys = attachKeys(ctx, on);
  const onVisibility = () => { if (document.hidden) on.autoPause(); };
  document.addEventListener('visibilitychange', onVisibility);
  on.refresh();
  ctx.loop.start();
  app.music.enterBattle(boss.chapter);
  if (ctx.firstAttempt && boss.id === BOSSES[0].id) {
    ctx.hold('card');
    showTutorial(el, () => ctx.release('card'));
  } else app.say(CALLS.boss);
  return {
    el,
    // The hub's own pause: a question or a card is over the game.
    hold: (held) => (held ? ctx.hold('hub') : ctx.release('hub')),
    dispose() {
      ctx.disposed = true;
      clearTimeout(ctx.endTimer);
      ctx.loop.dispose();
      detachKeys();
      document.removeEventListener('visibilitychange', onVisibility);
      ctx.stage.dispose();
      ctx.scene3d.dispose();
      ctx.view.dispose();
    },
  };
}
