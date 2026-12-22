/**
 * Every screen of the game that isn't the game itself: the map, a stage's card, results, the shop, Barrel Brawl's choices,
 * pause and settings, all plain page elements over the picture (so the words are sharp and big enough on every screen).
 * The scenes call it when something ends; it starts and stops the scenes.
 */
import type Phaser from 'phaser';
import { ARENA_NAMES, type BrawlDifficulty, type BrawlOptions, type BrawlPreset, type BrawlRules, FIGHT_STYLES } from '../data/brawl';
import { CHARACTERS, COURIERS, type CharacterId } from '../data/characters';
import { getLevel, LEVELS, MAIN_LEVELS, nextStage, TRIALS, WORLD_NAMES, type Stage } from '../data/levels';
import type { ThemeId } from '../data/levels/types';
import { STAMP_LABELS, STAMPS, type Stamp } from '../data/mastery';
import type { SprintClass } from '../data/sprint';
import { CALLS, ENDING, OPENING, STORY } from '../data/words';
import { TRAILS, UPGRADES, type TrailId, type UpgradeKind } from '../data/upgrades';
import { AudioManager } from '../systems/AudioManager';
import { SaveManager } from '../systems/SaveManager';
import { bindMenuPad } from './menuPad';
import { askHub, onHub, say, sendHub, type Moment } from './bridge';

type Playable = 'Game' | 'SkySprint' | 'Brawl';
const PLAYABLE: Playable[] = ['Game', 'SkySprint', 'Brawl'];

const FACES = import.meta.glob<string>('../../../paint/faces/*.webp', { eager: true, query: '?url', import: 'default' });
const CAST = import.meta.glob<string>('../../../paint/cast/*.webp', { eager: true, query: '?url', import: 'default' });
const pic = (set: Record<string, string>, name: string) => Object.entries(set).find(([path]) => path.endsWith(`/${name}.webp`))?.[1];
const face = (id: string, cls = 'face') => {
  const url = pic(FACES, id);
  return url ? `<img class="${cls}" src="${url}" alt="">` : `<span class="${cls} face--none" aria-hidden="true">${id[0].toUpperCase()}</span>`;
};
const icon = (name: string, cls = 'px') => `<img class="${cls}" src="./assets/ui/${name}.png" alt="">`;

const clock = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
const num = (n: number) => Math.round(n).toLocaleString('en-NZ');
const stars = (n: number, seal = false) => `<span class="stars" role="img" aria-label="${n} of 3 stars${seal ? ' and a gold seal' : ''}">${[0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}">★</i>`).join('')}${seal ? '<b class="seal">✦</b>' : ''}</span>`;
const gemRow = (gems: readonly boolean[]) => `<span class="gems" role="img" aria-label="${gems.filter(Boolean).length} of 3 sky gems">${gems.map(g => `<img src="./assets/ui/gem.png" alt="" class="px${g ? '' : ' off'}">`).join('')}</span>`;
const plural = (n: number, one: string, many = `${one}s`) => `${num(n)} ${n === 1 ? one : many}`;

export interface StageResult {
  levelId: number; score: number; timeMs: number; gems: [boolean, boolean, boolean]; rating: 1 | 2 | 3;
  newStamps: Stamp[]; newBest: boolean; shards: number; character: CharacterId;
}

export class Shell {
  private static game: Phaser.Game;
  private static root: HTMLElement;
  private static power: HTMLButtonElement;
  private static actions = new Map<string, () => void>();
  private static back: (() => void) | null = null;
  /** A question or one of the hub's cards is up. */
  private static held = false;
  private static asking = false;
  private static powerAction: (() => void) | null = null;

  static install(game: Phaser.Game): void {
    this.game = game;
    this.root = document.getElementById('shell')!;
    this.power = document.getElementById('power') as HTMLButtonElement;
    this.root.addEventListener('click', e => {
      const id = (e.target as HTMLElement).closest<HTMLElement>('[data-do]')?.dataset.do;
      if (id && !this.held) { AudioManager.sfx('ui_confirm', { volume: 0.5 }); this.actions.get(id)?.(); }
    });
    this.power.addEventListener('click', () => this.usePower());
    window.addEventListener('keydown', e => this.key(e));
    bindMenuPad({ active: () => this.up && !this.held, move: d => this.focusBy(d), confirm: () => (document.activeElement as HTMLElement | null)?.click(), back: () => this.back?.() });
    onHub({
      pause: on => this.hold(on),
      sound: on => { SaveManager.get().settings.muted = !on; AudioManager.refreshVolumes(); this.refreshSound(); },
      today: (date, n) => { SaveManager.setToday(date, n); if (this.root.dataset.screen === 'home') this.home(); },
    });
  }

  static get up(): boolean { return !this.root.hidden; }
  static get waiting(): boolean { return this.held || this.asking; }

  /** The hub's question pop-up or a card is up: everything stands still. */
  private static hold(on: boolean): void {
    if (on === this.held) return;
    this.held = on;
    document.body.classList.toggle('held', on);
    if (on) this.game.pause(); else this.game.resume();
  }

  private static key(e: KeyboardEvent): void {
    if (this.held) return;
    if (!this.up) {
      if (e.code === 'KeyE' && !e.repeat) this.usePower();
      return;
    }
    if (e.key === 'Escape') { e.preventDefault(); if (!e.repeat) this.back?.(); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); this.focusBy(1); }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); this.focusBy(-1); }
  }

  private static focusBy(d: number): void {
    const all = [...this.root.querySelectorAll<HTMLElement>('button:not([disabled])')].filter(b => b.offsetParent);
    if (!all.length) return;
    const at = all.indexOf(document.activeElement as HTMLElement);
    all[at < 0 ? 0 : (at + d + all.length) % all.length].focus();
    AudioManager.sfx('ui_move', { volume: 0.3 });
  }

  /** Puts up a screen. `see` screens are see-through (the picture shows behind the card). */
  private static show(screen: string, html: string, actions: Record<string, () => void>, back?: () => void): void {
    this.actions = new Map(Object.entries(actions));
    this.back = back ?? null;
    this.root.dataset.screen = screen;
    this.root.innerHTML = html;
    this.root.hidden = false;
    this.root.scrollTop = 0;
    document.body.dataset.up = screen;
    this.offerPower(null);
    this.root.querySelector<HTMLElement>('[data-first]')?.focus({ preventScroll: true });
    sendHub({ type: 'phase', playing: false });
  }

  private static clear(): void {
    this.root.hidden = true;
    this.root.innerHTML = '';
    this.actions.clear();
    this.back = null;
    delete document.body.dataset.up;
    sendHub({ type: 'phase', playing: true });
    window.focus();
  }

  private static async ask(kind: Moment): Promise<boolean> {
    if (this.asking) return false;
    this.asking = true;
    try { return await askHub(kind); } finally { this.asking = false; }
  }

  /** Scenes start and stop between frames: straight away would pull a scene from under its own step. */
  private static queue(op: 'start' | 'stop', key: string, data?: object): void {
    (this.game.scene as unknown as { queueOp(op: string, key: string, data?: object): void }).queueOp(op, key, data);
  }
  private static stopPlaying(): void {
    for (const key of PLAYABLE) if (this.game.scene.isActive(key) || this.game.scene.isPaused(key)) this.queue('stop', key);
  }
  private static play(key: Playable, data: object): void {
    this.stopPlaying();
    this.queue('stop', 'Title');
    this.clear();
    this.queue('start', key, data);
  }
  private static backdrop(): void {
    this.stopPlaying();
    if (!this.game.scene.isActive('Title')) this.queue('start', 'Title');
    AudioManager.playMusic('title', { fade: 400 });
  }

  // ---------------------------------------------------------------- the gold button in a run

  /** Shows (or takes away) the gold maths button while playing. */
  static offerPower(label: string | null, action?: () => void): void {
    this.powerAction = label && action ? action : null;
    this.power.hidden = !this.powerAction;
    if (label) this.power.querySelector('b')!.textContent = label;
  }
  private static usePower(): void {
    const action = this.powerAction;
    if (!action || this.asking || this.held || this.up) return;
    const key = PLAYABLE.find(k => this.game.scene.isActive(k));
    if (!key) return;
    this.offerPower(null);
    // Time stops while the question is up, whatever the hub does.
    this.game.scene.pause(key);
    void this.ask('power').then(right => {
      this.game.scene.resume(key);
      window.focus();
      if (right) { say(CALLS.power); action(); }
      this.offerPower(null);
    });
  }

  // ---------------------------------------------------------------- the map

  static start(): void {
    if (!SaveManager.saw('opening') && !SaveManager.cleared) this.tale(OPENING, () => this.startStage(LEVELS[0].id), 'baron');
    else this.home();
  }

  static home(): void {
    this.backdrop();
    const d = SaveManager.get();
    const next = LEVELS.find(l => !d.levels[l.id].completed);
    const lock = next && SaveManager.lockOf(next.id);
    const node = (l: Stage, i: number) => {
      const r = d.levels[l.id], state = SaveManager.lockOf(l.id);
      return `<button type="button" class="node node--${l.theme}${state !== 'open' ? ' node--shut' : ''}${l === next && state === 'open' ? ' node--next' : ''}" data-do="stage${l.id}"
        aria-label="${l.kind === 'trial' ? 'Sky Trial' : 'Stage'} ${i + 1}, ${l.name}${r.completed ? `, ${r.rating} stars` : state === 'locked' ? ', locked' : state === 'tomorrow' ? ', opens tomorrow' : ''}">
        <b>${state === 'locked' ? '🔒' : state === 'tomorrow' ? '🌙' : l.hasBoss ? '👑' : i + 1}</b>${r.completed ? stars(r.rating, r.seal) : ''}</button>`;
    };
    const row = (title: string, stages: Stage[]) => `<section class="world"><h2>${title}</h2><div class="nodes">${stages.map(l => node(l, l.order - 1)).join('')}</div></section>`;
    const actions: Record<string, () => void> = {
      hub: () => sendHub({ type: 'home' }), goals: () => sendHub({ type: 'goals' }),
      sound: () => { const on = d.settings.muted; d.settings.muted = !on; AudioManager.refreshVolumes(); sendHub({ type: 'sound', on }); this.refreshSound(); },
      settings: () => this.settings(() => this.home()),
      shop: () => this.shop(), sprint: () => this.sprint(), brawl: () => this.brawl(),
      go: () => { if (d.run) this.startStage(d.run.levelId, true); else if (next && lock === 'open') this.stage(next.id); else this.stage(LEVELS[0].id); },
    };
    for (const l of LEVELS) actions[`stage${l.id}`] = () => this.stage(l.id);
    const run = d.run && getLevel(d.run.levelId);
    const go = run ? `Carry on: ${run.name}` : next && lock === 'open' ? `Play: ${next.name}` : '';
    const note = !next ? 'You have delivered every parcel! Go for three stars, or fly a Sky Sprint.'
      : lock === 'tomorrow' ? `${next.name} opens tomorrow. Today you can play any stage again, fly a Sky Sprint, or have a Barrel Brawl.` : '';
    this.show('home', `
      <header class="top">
        <button type="button" class="btn btn--quiet" data-do="hub"><span aria-hidden="true">⌂</span> Hub</button>
        <span class="top__gap"></span>
        <span class="shards" aria-label="${plural(SaveManager.shards, 'sky shard')}">${icon('gem')}${num(SaveManager.shards)}</span>
        <button type="button" class="btn btn--quiet" data-do="goals"><span aria-hidden="true">🏆</span> Goals</button>
        <button type="button" class="btn btn--quiet btn--icon" data-do="sound" id="sound"></button>
        <button type="button" class="btn btn--quiet btn--icon" data-do="settings" aria-label="Settings">⚙️</button>
      </header>
      <h1 class="logo">Barrelwing</h1>
      <div class="map">
        ${[1, 2, 3].map(w => row(WORLD_NAMES[w], MAIN_LEVELS.filter(l => l.world === w))).join('')}
        ${SaveManager.completedGame ? row('Sky Trials', TRIALS) : ''}
      </div>
      ${note ? `<p class="note">${note}</p>` : ''}
      <div class="big">
        ${go ? `<button type="button" class="btn btn--go" data-do="go" data-first>${go}</button>` : ''}
        <button type="button" class="btn btn--sky" data-do="sprint"${SaveManager.sprintOpen ? '' : ' disabled'}>Sky Sprint${SaveManager.sprintOpen ? '' : '<small>after stage 2</small>'}</button>
        <button type="button" class="btn btn--red" data-do="brawl"${SaveManager.brawlOpen ? '' : ' disabled'}>Barrel Brawl${SaveManager.brawlOpen ? '' : '<small>after stage 1</small>'}</button>
        <button type="button" class="btn btn--wood" data-do="shop">Friends and upgrades</button>
      </div>`, actions);
    this.refreshSound();
  }

  private static refreshSound(): void {
    const b = document.getElementById('sound');
    if (!b) return;
    const on = !SaveManager.get().settings.muted;
    b.textContent = on ? '🔊' : '🔇';
    b.setAttribute('aria-label', on ? 'Sound is on' : 'Sound is off');
  }

  /** A stage's card: its story, what has been won on it, and Play. */
  static stage(id: number): void {
    const l = getLevel(id)!, d = SaveManager.get(), r = d.levels[id], lock = SaveManager.lockOf(id);
    const story = STORY[id], run = d.run?.levelId === id;
    if (lock === 'open') say(story);
    const why = lock === 'locked' ? 'Finish the stage before this one first.' : lock === 'tomorrow' ? 'This one opens tomorrow. A new stage opens each day.' : '';
    this.show('card', `<div class="card" role="dialog" aria-labelledby="t">
        <p class="kicker">${l.kind === 'trial' ? `Sky Trial ${l.order}` : `${WORLD_NAMES[l.world]}, stage ${l.order}`}</p>
        <h2 id="t">${l.name}</h2>
        <p class="story">${why || story}</p>
        ${r.completed ? `<div class="won">${stars(r.rating, r.seal)}${gemRow(r.gems)}</div>
        <ul class="ticks">${STAMPS.map(s => `<li class="${r.mastery[s] ? 'on' : ''}">${STAMP_LABELS[s]}${s === 'express' ? ` (${clock(l.parTime * 1000)})` : ''}</li>`).join('')}</ul>
        <p class="bests">Best score ${num(r.bestScore)}${r.bestTimeMs ? `, best time ${clock(r.bestTimeMs)}` : ''}</p>` : ''}
        <div class="row">
          <button type="button" class="btn btn--quiet" data-do="back"${lock === 'open' ? '' : ' data-first'}>Back</button>
          ${run ? '<button type="button" class="btn btn--wood" data-do="fresh">Start again</button><button type="button" class="btn btn--go" data-do="carry" data-first>Carry on</button>'
            : lock === 'open' ? '<button type="button" class="btn btn--go" data-do="fresh" data-first>Play</button>' : ''}
        </div></div>`,
      { back: () => this.home(), fresh: () => this.startStage(id), carry: () => this.startStage(id, true) }, () => this.home());
  }

  static startStage(levelId: number, resume = false): void {
    AudioManager.stopMusic(250);
    this.play('Game', { levelId, resume });
  }

  static startBrawl(options: BrawlOptions): void { this.play('Brawl', options); }
  static startSprint(sprintClass: SprintClass): void { this.play('SkySprint', { sprintClass }); }

  // ---------------------------------------------------------------- after a run

  /** The big gold offer after a run: a right answer doubles (or wins) sky shards. */
  private static offerDouble(title: string, extra: string, won: number, bonus: number, then: (got: number) => void): void {
    this.backdrop();
    const done = (got: number) => { if (got) SaveManager.addShards(got); then(got); };
    this.show('card', `<div class="card card--gold" role="dialog" aria-labelledby="t">
        <h2 id="t">${title}</h2>${extra}
        <button type="button" class="double" data-do="yes" data-first>
          <span class="double__rays" aria-hidden="true"></span>
          <b>${won ? 'Double it!' : 'Bonus shards!'}</b>
          <span class="double__sum">${won ? `${icon('gem')} ${won} <em>→</em> ${icon('gem')} ${won + bonus}` : `${icon('gem')} +${bonus}`}</span>
          <small>Answer one question</small>
        </button>
        <button type="button" class="skip" data-do="no">No thanks</button></div>`,
      { yes: () => void this.ask('star').then(right => { if (right) AudioManager.sfx('life', { volume: 0.6 }); done(right ? bonus : 0); }), no: () => done(0) });
  }

  static results(res: StageResult): void {
    sendHub({ type: 'finish' });
    const l = getLevel(res.levelId)!;
    say(res.rating === 3 ? CALLS.gold : CALLS.clear);
    const head = `<div class="won won--big">${stars(res.rating)}${gemRow(res.gems)}</div>`;
    this.offerDouble('Delivered!', head, res.shards, Math.max(1, res.shards), got => {
      if (got) SaveManager.seal(res.levelId);
      if (l.finale && !SaveManager.saw('ending')) this.tale(ENDING, () => { AudioManager.playMusic('title', { fade: 600 }); this.stageDone(res, got); }, 'baron');
      else this.stageDone(res, got);
    });
  }

  private static stageDone(res: StageResult, got: number): void {
    this.backdrop();
    const l = getLevel(res.levelId)!, r = SaveManager.get().levels[l.id], next = nextStage(l);
    const lock = next && SaveManager.lockOf(next.id);
    this.show('card', `<div class="card" role="dialog" aria-labelledby="t">
        <p class="kicker">${l.name}</p>
        <h2 id="t">${res.newBest ? 'New best score!' : 'Delivered!'}</h2>
        <div class="won won--big">${stars(res.rating, got > 0)}${gemRow(res.gems)}</div>
        <ul class="ticks">${STAMPS.map(s => `<li class="${r.mastery[s] ? 'on' : ''}">${STAMP_LABELS[s]}${s === 'express' ? ` (${clock(l.parTime * 1000)})` : ''}${res.newStamps.includes(s) ? ' <em>new!</em>' : ''}</li>`).join('')}</ul>
        <p class="bests">Score ${num(res.score)}, time ${clock(res.timeMs)}</p>
        ${res.shards + got ? `<p class="earned">${icon('gem')} +${plural(res.shards + got, 'sky shard')}</p>` : ''}
        ${lock === 'tomorrow' ? `<p class="note">${next!.name} opens tomorrow.</p>` : ''}
        <div class="row">
          <button type="button" class="btn btn--quiet" data-do="map">Map</button>
          <button type="button" class="btn btn--wood" data-do="again">Play again</button>
          ${lock === 'open' ? '<button type="button" class="btn btn--go" data-do="next" data-first>Next stage</button>' : ''}
        </div></div>`,
      { map: () => this.home(), again: () => this.startStage(l.id), next: () => this.stage(next!.id) }, () => this.home());
  }

  /** Out of lives. The gold offer (once a go) keeps everything; carrying on from the flag is always free, and so is stopping. */
  static outOfLives(o: { levelId: number; offer: boolean; rescued: () => void; carryOn: () => void }): void {
    sendHub({ type: 'finish' });
    say(CALLS.over);
    const resume = (f: () => void) => { f(); this.clear(); this.game.scene.resume('Game'); };
    this.show('card', `<div class="card card--gold" role="dialog" aria-labelledby="t">
        <h2 id="t">Out of lives</h2>
        <p class="story">You can carry on from the last flag as many times as you like.</p>
        ${o.offer ? `<button type="button" class="double" data-do="yes" data-first><span class="double__rays" aria-hidden="true"></span><b>Second wind!</b>
          <span class="double__sum">Keep your score, with full lives and a shield</span><small>Answer one question</small></button>` : ''}
        <div class="row">
          <button type="button" class="btn btn--quiet" data-do="map">Map</button>
          <button type="button" class="${o.offer ? 'skip' : 'btn btn--go'}" data-do="on"${o.offer ? '' : ' data-first'}>Carry on from the flag</button>
        </div></div>`,
      {
        yes: () => void this.ask('rescue').then(right => { if (right) { say(CALLS.rescue); resume(o.rescued); } else this.outOfLives({ ...o, offer: false }); }),
        on: () => resume(o.carryOn), map: () => this.home(),
      });
  }

  // ---------------------------------------------------------------- Sky Sprint

  static sprint(sprintClass: SprintClass = 'classic'): void {
    this.backdrop();
    const s = SaveManager.get().sprint;
    this.show('card', `<div class="card" role="dialog" aria-labelledby="t">
        <h2 id="t">Sky Sprint</h2>
        <p class="story">Flap through the gaps and see how far you can fly. Mind the red spikes on the ground.</p>
        <div class="pick" role="group" aria-label="Which sprint">
          <button type="button" class="chip${sprintClass === 'classic' ? ' chip--on' : ''}" data-do="classic">Sky Sprint<small>3 hearts. Best ${num(s.score)}</small></button>
          <button type="button" class="chip${sprintClass === 'gale' ? ' chip--on' : ''}" data-do="gale">Gale Sprint<small>1 heart, very fast. Best ${num(s.gale)}</small></button>
        </div>
        <p class="bests">Furthest flight: ${num(s.far)} metres</p>
        <div class="row"><button type="button" class="btn btn--quiet" data-do="back">Back</button><button type="button" class="btn btn--go" data-do="go" data-first>Fly</button></div></div>`,
      { back: () => this.home(), classic: () => this.sprint('classic'), gale: () => this.sprint('gale'), go: () => this.play('SkySprint', { sprintClass }) }, () => this.home());
  }

  static sprintRescue(yes: () => void, no: () => void): void {
    const back = (f: () => void) => { this.clear(); this.game.scene.resume('SkySprint'); f(); };
    this.show('card', `<div class="card card--gold" role="dialog" aria-labelledby="t"><h2 id="t">Out of hearts</h2>
        <button type="button" class="double" data-do="yes" data-first><span class="double__rays" aria-hidden="true"></span><b>Second wind!</b><span class="double__sum">Fly on with 2 more hearts</span><small>Answer one question</small></button>
        <button type="button" class="skip" data-do="no">Land here</button></div>`,
      { yes: () => void this.ask('rescue').then(right => { if (right) say(CALLS.rescue); back(right ? yes : no); }), no: () => back(no) });
  }

  static sprintDone(sprintClass: SprintClass, score: number, metres: number): void {
    sendHub({ type: 'finish' });
    const best = SaveManager.recordSprint(sprintClass, score, metres);
    if (best) say(CALLS.best);
    const bonus = Math.min(4, 1 + Math.floor(metres / 500));
    this.offerDouble(best ? 'New best flight!' : 'What a flight!', `<p class="score">${num(score)}<small>${num(metres)} metres</small></p>`, 0, bonus, got => {
      const s = SaveManager.get().sprint;
      this.show('card', `<div class="card" role="dialog" aria-labelledby="t"><h2 id="t">${num(score)} points</h2>
          <p class="bests">${num(metres)} metres. Your best is ${num(sprintClass === 'gale' ? s.gale : s.score)} points.</p>
          ${got ? `<p class="earned">${icon('gem')} +${plural(got, 'sky shard')}</p>` : ''}
          <div class="row"><button type="button" class="btn btn--quiet" data-do="map">Map</button><button type="button" class="btn btn--go" data-do="again" data-first>Fly again</button></div></div>`,
        { map: () => this.home(), again: () => this.startSprint(sprintClass) }, () => this.home());
    });
  }

  // ---------------------------------------------------------------- Barrel Brawl

  static brawl(): void {
    this.backdrop();
    const d = SaveManager.get();
    const p: BrawlPreset = { arena: 'forest', difficulty: 'easy', cpu: 'fenn', rules: 'stock', ...d.brawlPreset, player: d.selectedCharacter };
    const set = (patch: Partial<BrawlPreset>) => () => { SaveManager.setBrawlPreset({ ...p, ...patch }); this.brawl(); };
    const actions: Record<string, () => void> = { back: () => this.home(), go: () => { SaveManager.setBrawlPreset(p); this.play('Brawl', p); } };
    const chips = <K extends keyof BrawlPreset>(key: K, options: [BrawlPreset[K], string][], label: string) => `<div class="pick" role="group" aria-label="${label}">${options.map(([v, text]) => {
      actions[`${key}-${v}`] = set({ [key]: v } as Partial<BrawlPreset>);
      return `<button type="button" class="chip${p[key] === v ? ' chip--on' : ''}" data-do="${key}-${v}" aria-pressed="${p[key] === v}">${text}</button>`;
    }).join('')}</div>`;
    this.show('card', `<div class="card" role="dialog" aria-labelledby="t">
        <h2 id="t">Barrel Brawl</h2>
        <p class="story">Bop the other courier off the platforms before they bop you! The higher the number, the further they fly.</p>
        <div class="versus">${face(p.player, 'face face--big')}<b>vs</b>${face(p.cpu, 'face face--big')}</div>
        ${chips('cpu', COURIERS.map(id => [id, CHARACTERS[id].name]), 'Who to play')}
        ${chips('difficulty', [['easy', 'Easy'], ['normal', 'Medium'], ['hard', 'Hard']] as [BrawlDifficulty, string][], 'How hard')}
        ${chips('arena', Object.entries(ARENA_NAMES) as [ThemeId, string][], 'Where')}
        ${chips('rules', [['stock', '3 lives each'], ['timed', '90 seconds']] as [BrawlRules, string][], 'Rules')}
        <p class="bests">${plural(d.brawl.wins, 'win')}, best streak ${d.brawl.bestStreak}. Your move: ${FIGHT_STYLES[p.player].move.toLowerCase()}.</p>
        <div class="row"><button type="button" class="btn btn--quiet" data-do="back">Back</button><button type="button" class="btn btn--go" data-do="go" data-first>Brawl!</button></div></div>`,
      actions, () => this.home());
  }

  static brawlDone(won: boolean, options: BrawlOptions, us: number, them: number): void {
    sendHub({ type: 'finish' });
    SaveManager.recordBrawl(won, us);
    say(won ? CALLS.brawlWin : CALLS.brawlLose);
    const bonus = won ? { easy: 1, normal: 2, hard: 3 }[options.difficulty] : 1;
    const sum = `<p class="score">${us} <em>to</em> ${them}</p>`;
    this.offerDouble(won ? 'You win!' : 'Good try!', sum, 0, bonus, got => {
      const b = SaveManager.get().brawl;
      this.show('card', `<div class="card" role="dialog" aria-labelledby="t"><h2 id="t">${won ? 'You win!' : `${CHARACTERS[options.cpu].name} wins`}</h2>${sum}
          <p class="bests">${plural(b.wins, 'win')} so far${b.streak > 1 ? `, ${b.streak} in a row` : ''}</p>
          ${got ? `<p class="earned">${icon('gem')} +${plural(got, 'sky shard')}</p>` : ''}
          <div class="row"><button type="button" class="btn btn--quiet" data-do="map">Map</button><button type="button" class="btn btn--wood" data-do="pick">Change</button><button type="button" class="btn btn--go" data-do="again" data-first>Rematch</button></div></div>`,
        { map: () => this.home(), pick: () => this.brawl(), again: () => this.startBrawl(options) }, () => this.home());
    });
  }

  // ---------------------------------------------------------------- friends and upgrades

  /** The first pick of anything there are enough shards for asks one question; a right answer wins it. */
  static shop(tab: 'friends' | 'upgrades' | 'trails' = 'friends', message = ''): void {
    if (this.root.dataset.screen !== 'shop') this.backdrop();
    const d = SaveManager.get(), have = SaveManager.shards;
    const actions: Record<string, () => void> = { back: () => this.home(), friends: () => this.shop('friends'), upgrades: () => this.shop('upgrades'), trails: () => this.shop('trails') };
    const win = (cost: number, name: string, take: () => boolean) => () => {
      if (have < cost) { this.shop(tab, `You need ${plural(cost - have, 'more sky shard', 'more sky shards')} for that. Stars, gems and quick deliveries all earn them.`); return; }
      void this.ask('unlock').then(right => {
        if (right && take()) { AudioManager.sfx('life', { volume: 0.6 }); this.shop(tab, `${name} is yours!`); }
        else this.shop(tab, 'Not this time. Your shards are safe, so have another go.');
      });
    };
    const price = (cost: number) => `<span class="price${have >= cost ? ' price--ok' : ''}">${icon('gem')}${cost}</span>`;
    let list = '';
    if (tab === 'friends') list = COURIERS.map(id => {
      const c = CHARACTERS[id], own = d.couriers.includes(id), on = d.selectedCharacter === id;
      actions[id] = own ? () => { SaveManager.selectCharacter(id); this.shop(tab); } : win(c.cost, c.name, () => SaveManager.winCourier(id));
      return `<button type="button" class="ware${on ? ' ware--on' : ''}${own ? '' : ' ware--shut'}" data-do="${id}">${face(id)}<span><b>${c.name} the ${c.species}</b><small>${c.trait}</small></span>${own ? `<span class="tag">${on ? 'Playing' : 'Pick'}</span>` : price(c.cost)}</button>`;
    }).join('');
    else if (tab === 'upgrades') list = (Object.keys(UPGRADES) as UpgradeKind[]).map(kind => {
      const u = UPGRADES[kind], cost = SaveManager.upgradeCost(kind), level = d.upgrades[kind];
      if (cost !== undefined) actions[kind] = win(cost, u.label, () => SaveManager.buyUpgrade(kind));
      return `<button type="button" class="ware" data-do="${kind}"${cost === undefined ? ' disabled' : ''}>${icon(u.tex, 'px face')}<span><b>${u.label}</b><small>${u.description}</small><i class="pips" aria-label="Level ${level} of 3">${[0, 1, 2].map(i => `<i class="${i < level ? 'on' : ''}"></i>`).join('')}</i></span>${cost === undefined ? '<span class="tag">Full</span>' : price(cost)}</button>`;
    }).join('');
    else list = (Object.keys(TRAILS) as TrailId[]).map(id => {
      const t = TRAILS[id], own = d.trails.includes(id), on = d.trail === id;
      actions[id] = own ? () => { SaveManager.selectTrail(id); this.shop(tab); } : win(t.cost, `The ${t.label.toLowerCase()} trail`, () => SaveManager.winTrail(id));
      const colours = t.tints.map(c => `#${c.toString(16).padStart(6, '0')}`).join(',');
      return `<button type="button" class="ware${on ? ' ware--on' : ''}" data-do="${id}"><span class="swatch" style="background:linear-gradient(90deg,${colours})"></span><span><b>${t.label}</b><small>The colour of your flaps and dashes</small></span>${own ? `<span class="tag">${on ? 'On' : 'Pick'}</span>` : price(t.cost)}</button>`;
    }).join('');
    const at = this.root.querySelector('.wares')?.scrollTop ?? 0;
    this.show('shop', `<div class="card card--wide" role="dialog" aria-label="Friends and upgrades">
        <div class="shop__top"><div class="pick">${([['friends', 'Friends'], ['upgrades', 'Upgrades'], ['trails', 'Trails']] as const).map(([id, label]) => `<button type="button" class="chip${tab === id ? ' chip--on' : ''}" data-do="${id}" aria-pressed="${tab === id}">${label}</button>`).join('')}</div>
        <span class="shards" aria-label="${plural(have, 'sky shard')}">${icon('gem')}${num(have)}</span></div>
        <p class="story" role="status">${message || 'Spend sky shards on new things. Each new one needs a right answer.'}</p>
        <div class="wares">${list}</div>
        <div class="row"><button type="button" class="btn btn--go" data-do="back" data-first>Back to the map</button></div></div>`, actions, () => this.home());
    this.root.querySelector('.wares')!.scrollTop = at;
  }

  // ---------------------------------------------------------------- pause and settings

  static pause(key: Playable, o: { restart: () => void; flag?: () => void }): void {
    if (this.up) return;
    const resume = () => { this.clear(); this.game.scene.resume(key); };
    this.show('card', `<div class="card" role="dialog" aria-labelledby="t"><h2 id="t">Paused</h2>
        <div class="stack">
          <button type="button" class="btn btn--go" data-do="on" data-first>Keep playing</button>
          ${o.flag ? '<button type="button" class="btn btn--wood" data-do="flag">Back to the last flag (1 life)</button>' : ''}
          <button type="button" class="btn btn--wood" data-do="again">Start again</button>
          <button type="button" class="btn btn--wood" data-do="settings">Settings</button>
          <button type="button" class="btn btn--quiet" data-do="map">Leave to the map</button>
        </div></div>`,
      {
        on: resume, flag: () => { resume(); o.flag?.(); }, again: () => o.restart(),
        settings: () => this.settings(() => { this.root.hidden = true; this.pause(key, o); }), map: () => this.home(),
      }, resume);
  }

  static settings(done: () => void): void {
    const s = SaveManager.get().settings;
    const rows: [string, string, boolean, () => void][] = [
      ['music', 'Music', s.music > 0, () => SaveManager.patchSettings({ music: s.music > 0 ? 0 : 0.45 })],
      ['shake', 'Screen shake', s.shake > 0, () => SaveManager.patchSettings({ shake: s.shake > 0 ? 0 : 1 })],
      ['calm', 'Calm pictures (less moving about)', s.reducedMotion, () => SaveManager.patchSettings({ reducedMotion: !s.reducedMotion })],
      ['large', 'Bigger touch buttons', s.touchScale > 1, () => SaveManager.patchSettings({ touchScale: s.touchScale > 1 ? 1 : 1.3 })],
      ['left', 'Swap the touch buttons over', s.leftHanded, () => SaveManager.patchSettings({ leftHanded: !s.leftHanded })],
    ];
    const actions: Record<string, () => void> = { back: done };
    for (const [id, , , flip] of rows) actions[id] = () => { flip(); AudioManager.refreshVolumes(); this.settings(done); this.root.querySelector<HTMLElement>(`[data-do="${id}"]`)?.focus(); };
    this.show('card', `<div class="card" role="dialog" aria-labelledby="t"><h2 id="t">Settings</h2>
        <div class="stack">${rows.map(([id, label, on]) => `<button type="button" class="switch" role="switch" aria-checked="${on}" data-do="${id}"><span>${label}</span><i></i></button>`).join('')}</div>
        <p class="bests">Keys: arrows to run and climb, Space to jump and flap, J or Shift to dash, K to hit in a brawl, E for the gold button.</p>
        <div class="row"><button type="button" class="btn btn--go" data-do="back" data-first>Done</button></div></div>`, actions, done);
  }

  /** The story, a card at a time. */
  private static tale(lines: readonly string[], done: () => void, who: string, at = 0): void {
    if (at === 0) { this.backdrop(); if (lines === ENDING) AudioManager.playMusic('ending', { fade: 600 }); }
    say(lines[at]);
    const next = () => (at + 1 < lines.length ? this.tale(lines, done, who, at + 1) : done());
    const url = at === 1 ? pic(CAST, who) : pic(FACES, 'pip');
    this.show('card', `<div class="card card--tale" role="dialog" aria-label="The story">${url ? `<img class="tale" src="${url}" alt="">` : ''}
        <p class="story story--big">${lines[at]}</p>
        <div class="row"><button type="button" class="btn btn--quiet" data-do="skip">Skip</button><button type="button" class="btn btn--go" data-do="next" data-first>${at + 1 < lines.length ? 'Next' : 'Go!'}</button></div></div>`,
      { next, skip: done }, done);
  }
}
