// School Games Hub: Hearthlight as a Class Live game (docs/HEARTH-PLAN.md in the hub's repository).
// Every hero is a crew's: the hub's Cloudflare room relays the crew's steering iPad as one phone
// (pad id `crew-<n>`). Crewmates answer maths on their own iPads; the hub's server marks them, and
// a boon they buy comes here from the Class Live page around this frame, to be put on the hero.
// Not part of the original game: a page of Hearthlight's own, on the hub, says `HEARTHLIGHT.hub`.
import { drawText, measure } from '../engine/font.js';
import { audio } from '../engine/audio.js';

const MODE = typeof window !== 'undefined' && window.HEARTHLIGHT ? window.HEARTHLIGHT.hub : false;
/** Class Live (the party on the big screen, crews on iPads). */
export const HUB = MODE === true;
/** The pupils' single-player page: the solo story, with maths at its shop, chests, town projects and mornings. */
export const HUB_SOLO = MODE === 'solo';

/** Games Hub (James, 21 Dec 2026): new game days a pupil may start each NZ day (the school's server sends the allowance via
 *  the page's hash: 6 on a Double Turns Day, none (null) on an Unlimited today day) and today's NZ date. */
export const HUB_NEW_DAYS = HUB_SOLO && window.HEARTHLIGHT && typeof window.HEARTHLIGHT.newDays === 'number' ? window.HEARTHLIGHT.newDays : null;
const HUB_TODAY = (window.HEARTHLIGHT && window.HEARTHLIGHT.today) || new Date().toISOString().slice(0, 10);
/** New days still allowed today (Infinity when there is no limit); the count is kept in the game's own save. */
export function newDaysLeft(s) {
  if (HUB_NEW_DAYS === null) return Infinity;
  const d = s && s.daysToday;
  return Math.max(0, HUB_NEW_DAYS - (d && d.date === HUB_TODAY ? d.n : 0));
}
/** A new game day starts: counts against today's allowance. */
export function countNewDay(s) {
  if (HUB_NEW_DAYS === null) return;
  const d = s.daysToday;
  s.daysToday = { date: HUB_TODAY, n: (d && d.date === HUB_TODAY ? d.n : 0) + 1 };
}

const WORDS = {
  heal: '♥ healed', revive: '♥ back up!', shield: 'shield up!', power: '★ power up', light: '★ lantern blast', dust: '+5 stardust', point: '+1 point',
};

function wrap(text, w) {
  const out = []; let line = '';
  for (const word of text.split(' ')) { const next = line ? line + ' ' + word : word; if (measure(next) > w && line) { out.push(line); line = word; } else line = next; }
  if (line) out.push(line);
  return out;
}

// the lobby's join card: no code to scan, the iPads join in Class Live
export function drawHubCard(ctx, px, py, pw, ph, party) {
  drawText(ctx, 'Join on your iPad!', px + pw / 2, py + 6, { color: '#8a5234', align: 'center' });
  const lines = [
    'Open Class Live on your iPad and join this game.',
    '',
    'Each crew has one hero. One of you steers; the others answer maths to send the hero sparks.',
    '',
    'Steering swaps every 3 minutes.',
  ].flatMap((l) => (l ? wrap(l, pw - 20) : ['']));
  lines.forEach((l, i) => drawText(ctx, l, px + 10, py + 24 + i * 11, { color: '#3b2a2e' }));
  const st = party.net.status;
  if (st !== 'open') drawText(ctx, st === 'down' ? 'Reconnecting…' : 'Opening the room…', px + pw / 2, py + ph - 16, { color: '#a8483a', align: 'center' });
}

// a boon from a crew's maths: on its hero, whatever the party is doing
export function applyBoon(party, crew, kind, by) {
  const p = party.byId.get('crew-' + crew);
  if (!p) return false;
  const C = party.combat, f = p.fighter;
  const story = party.act && party.act.game;
  const at = () => party.world.fx.emit('sparkle', p.pos.x, 1.2, p.pos.z, 18, { color: '#ffd66b' });
  let said = WORDS[kind] || '';
  if (C && f) {
    if (kind === 'heal' || kind === 'revive') {
      if (f.down) { C.revive(p, 0.5, null); said = WORDS.revive; }
      else f.hp = Math.min(f.maxHp, f.hp + Math.round(f.maxHp * 0.4));
    } else if (kind === 'shield') C.shieldUp(p, Math.round(f.maxHp * 0.4), 15);
    else if (kind === 'power') { f.buff = Math.max(f.buff || 0, 0.3); f.buffT = Math.max(f.buffT || 0, 45); f.speedT = Math.max(f.speedT || 0, 8); }
    else if (kind === 'light') { if (f.down) { C.revive(p, 0.5, null); } C.blast(p.pos.x, p.pos.z, 2.6, Math.max(12, Math.round(f.maxHp * 0.25)), 1, { p, color: '#ffd66b', boom: true }); C.ultGain(p, 35); }
    else if (kind === 'dust' && party.progress) party.progress.addDust(p, 5);
  } else if (story && story.running && typeof story.add === 'function') {
    // (a Starfall Festival game: every boon is a point for the crew)
    story.add(p, kind === 'light' ? 2 : 1); said = kind === 'light' ? '+2 points' : WORDS.point;
  } else if (party.progress) { party.progress.addDust(p, kind === 'light' ? 10 : 5); said = kind === 'light' ? '+10 stardust' : WORDS.dust; }
  at();
  audio.sfx('sparkle', { volume: 0.5 });
  if (p.say) p.say(said, 2.5);
  party.toast(`${by ? by + ' → ' : ''}${p.name}: ${said}`, p.color);
  return true;
}

// the frame's side: boons in, the heroes' state out (for the Class Live page round the game)
export function hubLink(game) {
  if (!HUB || window.parent === window) return;
  const seen = new Set();
  window.addEventListener('message', (e) => {
    if (e.source !== window.parent || e.origin !== location.origin) return;
    const m = e.data;
    if (!m || m.hl !== 'boon' || typeof m.id !== 'string' || seen.has(m.id)) return;
    const party = game.party;
    if (game.mode !== 'party' || !party) return;
    if (applyBoon(party, Number(m.crew), String(m.kind), typeof m.by === 'string' ? m.by.slice(0, 20) : '')) seen.add(m.id);
  });
  setInterval(() => {
    const party = game.mode === 'party' ? game.party : null;
    const crews = party ? party.players.filter((p) => String(p.id).startsWith('crew-')).map((p) => {
      const f = p.fighter;
      return { crew: Number(String(p.id).slice(5)), name: p.name, cls: p.cls, color: p.color, connected: !!p.connected, hp: f ? Math.round(f.hp) : null, max: f ? Math.round(f.maxHp) : null, down: !!(f && f.down), stars: p.stars || 0 };
    }) : [];
    window.parent.postMessage({ hl: 'state', mode: game.mode, phase: party ? party.phase : null, act: party ? party.actKind || null : null, crews }, location.origin);
  }, 1000);
}

// ---- the single-player page (HUB_SOLO): a maths moment asks the page round the frame, which shows the
// hub's question pop-up and marks it on the school's server. The game waits, paused, for the answer:
// true (right), false (wrong: the page has shown the right answer) or null (no page, or it couldn't ask:
// the game carries on as the original would).
let soloGame = null, askN = 0;
const waiting = new Map();
export function hubAsk(kind) {
  if (!HUB_SOLO || window.parent === window || !soloGame) return Promise.resolve(null);
  const id = 'ask-' + (++askN) + '-' + Date.now();
  const g = soloGame;
  g.paused = true;
  return new Promise((resolve) => {
    waiting.set(id, resolve);
    window.parent.postMessage({ hl: 'ask', id, kind }, location.origin);
  }).then((right) => {
    if (!waiting.size) {
      g.paused = false;
      // (keys and taps held while the pop-up was up are let go)
      const I = g.input;
      if (I) { I.keys.clear(); I.touchHeld.clear(); I.stick = null; I.mouse.down = false; I.mouse.pressed = false; }
      audio.sfx(right ? 'confirm' : 'select', { volume: 0.5 });
    }
    return right;
  });
}
// morning maths: three questions as the day starts, coins for each right one
export async function hubMorning(world) {
  if (!HUB_SOLO) return;
  for (let i = 0; i < 3; i++) {
    const right = await hubAsk('morning');
    if (right === null) return;
    if (right) { world.addCoins(15); world.fx && world.player && world.fx.emit('sparkle', world.player.pos.x, 1.2, world.player.pos.z, 12, { color: '#ffd66b' }); }
  }
}
export function hubSoloLink(game) {
  if (!HUB_SOLO || window.parent === window) return;
  soloGame = game;
  window.addEventListener('message', (e) => {
    if (e.source !== window.parent || e.origin !== location.origin) return;
    const m = e.data;
    if (!m || m.hl !== 'asked' || typeof m.id !== 'string') return;
    const done = waiting.get(m.id);
    if (!done) return;
    waiting.delete(m.id);
    done(m.right === true ? true : m.right === false ? false : null);
  });
  // (the page saves what the game saved: it's told when, so it needn't wait for its clock)
  window.parent.postMessage({ hl: 'ready' }, location.origin);
}
