// School Games Hub: Hearthlight as a Class Live game (docs/HEARTH-PLAN.md in the hub's repository).
// Every hero is a crew's: the hub's Cloudflare room relays the crew's steering iPad as one phone
// (pad id `crew-<n>`). Crewmates answer maths on their own iPads; the hub's server marks them, and
// a boon they buy comes here from the Class Live page around this frame, to be put on the hero.
// Not part of the original game: a page of Hearthlight's own, on the hub, says `HEARTHLIGHT.hub`.
import { drawText, measure } from '../engine/font.js';
import { audio } from '../engine/audio.js';

export const HUB = !!(typeof window !== 'undefined' && window.HEARTHLIGHT && window.HEARTHLIGHT.hub);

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
