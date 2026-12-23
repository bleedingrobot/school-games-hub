'use strict';
/**
 * Spellbound Orbit: every screen and control (Games Hub's own; the original's keys are kept). The rules never touch the page:
 * they call UI. Anything that needs a maths answer goes through HUB.maths(kind).
 */
const $ = id => document.getElementById(id);
const cover = $('cover'), card = $('card'), shopEl = $('shop');
/** From the hub: the last night finished, and new ones left today (null: no limit). On its own, everything is open. */
const PROG = { level: HUB.alone ? NIGHTS.length : 0, left: null };
let shown = {}, dirty = true, shopKey = '', shopTab = 'wiz', busy = false, hubPause = false, pickNight = 1, pickHard = false, picks = 1;
const setV = (key, v, fn) => { if (shown[key] !== v) { shown[key] = v; fn(v); } };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const starsOf = n => { const v = SAVE.nights[n] | 0; return (v & 1) + ((v >> 1) & 1) + ((v >> 2) & 1); };
const isOpen = n => n <= PROG.level || (n === PROG.level + 1 && PROG.left !== 0);
const starRow = n => [1, 2, 4].map(b => `<i class="${(SAVE.nights[n] | 0) & b ? 'on' : ''}">★</i>`).join('');

/** A wizard's picture: the painting, or the pixel one until it is there. */
const face = (id, big) => `<span class="face${big ? ' face--big' : ''}"><canvas data-hero="${id}"></canvas><img src="art/wizards/${id}.webp" alt="" onerror="this.remove()"></span>`;
function paintIcons(root) {
  root.querySelectorAll('canvas[data-hero]').forEach(c => { const s = HERO_SPR[c.dataset.hero]; c.width = s.w; c.height = s.h; c.getContext('2d').drawImage(s.c, 0, 0); });
}
function show(id) {
  for (const s of ['map', 'hud']) $(s).hidden = s !== id;
  $('loading').hidden = true;
}
function openCard(html, cls) {
  card.className = cls || ''; card.innerHTML = html; cover.hidden = false; paintIcons(card); card.scrollTop = 0;
  const b = card.querySelector('.go'); if (b) b.focus({ preventScroll: true });
}
function closeCard() { cover.hidden = true; card.innerHTML = ''; }
function flashText(el, t, col) { el.textContent = t; el.style.color = col || ''; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); }

const UI = {
  // ---- what the rules call ----
  banner(t, s, cls) {
    const b = $('banner'); b.className = cls || ''; b.innerHTML = `<b>${esc(t)}</b>${s ? `<span>${esc(s)}</span>` : ''}`; void b.offsetWidth; b.classList.add('show');
    if (cls === 'boss') SND.say('Boss coming!');
  },
  msg(t, col) { flashText($('pickmsg'), t, col); },
  castName(t, col) { flashText($('casttxt'), t + '!', col); },
  hudDirty() { dirty = true; },
  boss(on) { SND.music(on ? 'boss' : 'battle'); },
  wave() { G.offered = false; },
  spellbar() {
    const keys = 'QWERTY';
    $('spellbar').innerHTML = G.heroes.map((h, i) => `<button class="slot" data-i="${i}" style="--c:${HEROES[h.id].col}" aria-label="${HEROES[h.id].spell.name}"><canvas data-hero="${h.id}"></canvas><kbd>${keys[i]}</kbd><i class="cd"></i><b class="cdn"></b></button>`).join('');
    paintIcons($('spellbar')); shown = {}; dirty = true; shopKey = '';
  },
  closeShop() { shopEl.hidden = true; $('b-shop').classList.remove('on'); },
  longWave(w) { if (w > SAVE.long) { SAVE.long = w; } SAVE.most = Math.max(SAVE.most, G.kills); persist(); },

  // ---- the relic pick after a wave ----
  cards(list) {
    G.cardsPending = true; G.list = list; picks = 1; UI.cardsShow();
  },
  cardsShow() {
    const names = ['Common', 'Rare', 'Golden'], offer = !G.used.relic && G.wave >= 2;
    openCard(`<h2>${picks > 1 ? 'Pick two relics!' : 'Pick a relic'}</h2><div class="relicpick">${G.list.map((r, i) => `<button class="relic r${r.r}" data-act="card:${i}"><i>${r.i}</i><b>${r.n}</b><span>${r.t}</span><small>${names[r.r]}${G.relics[r.id] ? ' · you have ' + G.relics[r.id] : ''}</small></button>`).join('')}</div>
      ${offer ? '<button class="golden" data-act="relic">✨ Take TWO relics! <small>Maths</small></button>' : ''}
      <button class="btn small${G.gold >= rerollCost() ? '' : ' dis'}" data-act="reroll">Show 3 others · ${rerollCost()} gold</button>`, 'wide');
  },

  // ---- the planet is worn out ----
  fallen() {
    if (G.used.revive || G.fallen) { if (!G.fallen) die(); return; }
    G.fallen = true; G.paused = true; SND.hush(true); sfx('earthHit');
    openCard(`<h2>Oh no!</h2><p>The ${PLANETS[G.planet].n} is worn out. One right answer wakes it up again.</p>
      <button class="golden go" data-act="revive">🌅 Second Dawn! <small>Maths</small></button><button class="btn small" data-act="fall">No thanks</button>`);
  },
  over(won) {
    G.on = true; G.paused = true; G.counted = true;
    if (G.long) return longOver();
    return won ? nightWon() : nightLost();
  },

  // ---- every frame ----
  hud() {
    const E = G.earth, pct = Math.max(0, E.hp / E.max);
    setV('hp', Math.round(pct * 100), v => { $('hpfill').style.width = v + '%'; $('hpfill').className = v > 55 ? '' : v > 28 ? 'mid' : 'low'; });
    setV('hpt', Math.ceil(E.hp) + ' / ' + E.max, v => { $('hptxt').textContent = v; });
    setV('sh', Math.round(Math.min(1, E.shield / (E.max * 0.6)) * 100), v => { $('shfill').style.width = v + '%'; });
    setV('world', PLANETS[G.planet].n, v => { $('world').textContent = v; });
    setV('w', Math.max(1, G.wave) + (G.long ? '' : ' of ' + G.waves), v => { $('wavetxt').textContent = v; });
    setV('g', Math.floor(G.gold), v => { $('goldtxt').textContent = v; });
    const u = Math.min(100, Math.floor(G.ult));
    setV('u', u, v => { $('ultfill').style.width = v + '%'; $('ultbtn').classList.toggle('full', v >= 100); $('ulttxt').textContent = v >= 100 ? 'BIG BANG!' : 'Big Bang ' + v + '%'; });
    const rest = G.phase === 'inter' && !G.cardsPending && !G.over && !G.won;
    setV('sb', rest + '|' + (G.wave + 1) + '|' + bossNext(), () => { const b = $('startbtn'); b.hidden = !rest; b.textContent = bossNext() ? 'Boss wave!' : 'Start wave ' + (G.wave + 1); b.classList.toggle('red', bossNext()); });
    setV('bb', !!G.boss, v => { $('bossbar').hidden = !v; });
    if (G.boss) { setV('bf', Math.round(Math.max(0, G.boss.hp) / G.boss.mhp * 100), v => { $('bossfill').style.width = v + '%'; }); setV('bn', G.boss.name, v => { $('bossname').textContent = v; }); }
    setV('sp', G.speed, v => { $('b-speed').textContent = v + 'x'; });
    setV('au', G.auto, v => $('b-auto').classList.toggle('on', v));
    const can = rest && (G.heroes.some(h => h.lvl < 12 && G.gold >= upCost(h)) || (allyCandidates().length > 0 && G.gold >= hireCost()));
    setV('can', can, v => $('b-shop').classList.toggle('glow', v));
    setV('mp', G.phase === 'wave' && !G.used.power && !G.over && G.waveT > 5, v => { $('m-power').hidden = !v; });
    setV('mh', G.phase === 'wave' && !G.used.heal && !G.over && pct < 0.45, v => { $('m-heal').hidden = !v; });
    const slots = $('spellbar').children;
    G.heroes.forEach((h, i) => {
      const s = slots[i]; if (!s) return; const cd = Math.max(0, h.scd);
      setV('c' + i, Math.round(Math.min(1, cd / spellCd(h)) * 50), v => { s.children[2].style.height = v * 2 + '%'; });
      setV('n' + i, cd > 0 ? Math.ceil(cd) : '', v => { s.children[3].textContent = v; });
      setV('r' + i, (cd <= 0 && G.phase === 'wave' ? 'rdy ' : '') + (G.aim === i ? 'aim' : ''), v => { s.className = 'slot ' + v; });
    });
    if (dirty) { dirty = false; $('relics').innerHTML = RELICS.filter(r => G.relics[r.id] > 0).map(r => `<span title="${r.n}: ${r.t}">${r.i}${G.relics[r.id] > 1 ? `<sub>${G.relics[r.id]}</sub>` : ''}</span>`).join(''); }
    setV('tip', nextTip(), v => { $('tip').textContent = v; $('tip').hidden = !v; });
    if (!shopEl.hidden) shopFrame();
  }
};

/** One line that says what to do next, on the first nights; later only what is special about tonight. */
function nextTip() {
  if (G.over || G.won || G.cardsPending) return '';
  if (G.aim != null) return 'Now tap the sky where the foes are.';
  const learning = PROG.level < 4 || (G.long && SAVE.long < 3), touch = !G.mouseIn;
  if (G.phase === 'inter') {
    if (!learning) return G.wave === 0 ? (G.twist ? TWISTS[G.twist] : G.gold > 200 ? 'Spend your gold on your team first, then start.' : '') : '';
    if (allyCandidates().length && G.gold >= hireCost()) return 'Tap Team. You have enough gold for another wizard.';
    if (G.heroes.some(h => h.lvl < 12 && G.gold >= upCost(h))) return 'Tap Team to spend your gold and make a wizard stronger.';
    return G.wave === 0 ? 'Tap Start wave. Your wizard fires all by itself.' : 'Ready? Tap Start wave.';
  }
  if (!learning) return '';
  if (G.ult >= 100) return 'The Big Bang is full. Set it off!';
  if (G.pickups.some(k => k.star)) return touch ? 'Quick, tap the falling star!' : 'Quick, catch the falling star!';
  if (G.pickups.length) return touch ? 'Tap the glowing rune.' : 'Touch the glowing rune with your mouse.';
  const ready = G.heroes.find(h => h.scd <= 0);
  if (ready && G.waveT > 3) return HEROES[ready.id].spell.aim ? 'Tap the glowing wizard button, then tap the foes.' : 'Tap the glowing wizard button to cast a spell.';
  return '';
}

// ---------- the team panel ----------
function shopFrame() {
  const key = shopTab + '|' + G.heroes.map(h => h.id + h.lvl + '.' + h.sum.lvl + h.sum.n + h.sum.skill).join() + '|' + G.wave + '|' + (G.earth.hp >= G.earth.max);
  if (key !== shopKey) { shopKey = key; renderShop(); }
  shopEl.querySelectorAll('[data-cost]').forEach(b => { const dis = G.gold < +b.dataset.cost; if (b._d !== dis) { b._d = dis; b.classList.toggle('dis', dis); } });
  setV('sg', Math.floor(G.gold), v => { const e = $('shopgold'); if (e) e.textContent = v + ' gold'; });
}
const buy = (act, cost, words) => `<button class="btn buy" data-act="${act}" data-cost="${cost}">${words}<b>${cost}</b></button>`;
function renderShop() {
  const cand = allyCandidates();
  let h = `<header><b id="shopgold">${Math.floor(G.gold)} gold</b><button class="btn" data-act="spend">Spend it for me</button><button class="btn" data-act="shop" aria-label="Close">✕</button></header>
    <p>Upgrades between waves: one maths question a visit</p>
    <nav>${[['wiz', 'Wizards'], ['fam', 'Helpers'], ['sup', 'Fix up']].map(([k, n]) => `<button class="btn${shopTab === k ? ' on' : ''}" data-act="tab:${k}">${n}</button>`).join('')}</nav><div class="list">`;
  if (shopTab === 'wiz') {
    if (cand.length) h += `<h3>New wizard</h3>` + cand.map(id => `<div class="row">${face(id)}<div><b style="color:${HEROES[id].col}">${HEROES[id].name}</b><small>${HEROES[id].desc}</small></div>${buy('hire:' + id, hireCost(), 'Join')}</div>`).join('');
    h += `<h3>Your team</h3>` + G.heroes.map((x, i) => { const d = HEROES[x.id], st = hstat(x); return `<div class="row">${face(x.id)}<div><b style="color:${d.col}">${d.name}</b><small>Level ${x.lvl} · hits for ${Math.round(st.dmg)}</small></div>${x.lvl >= 12 ? '<em>Top!</em>' : buy('up:' + i, upCost(x), 'Level up')}</div>`; }).join('');
    h += '<p>Levels 5 and 10 each add an extra shot. At level 10 spells are ready sooner.</p>';
  } else if (shopTab === 'fam') {
    h += G.heroes.map((x, i) => {
      const S = SUMMONS[x.id], m = x.sum, b = (w, l) => { const c = sumCost(x, w); return c ? buy('sum:' + i + '-' + w, c, l) : `<em>${l} top!</em>`; };
      return `<div class="row row--sub"><div><b style="color:${S.col}">${S.name}</b> <small>level ${m.lvl} · ${m.n} of them · ${m.skill < 3 ? 'next skill: ' + S.sk[m.skill] : 'every skill'}</small></div><div class="three">${b('pwr', 'Level')}${b('num', 'One more')}${b('skill', 'Skill')}</div></div>`;
    }).join('') + '<p>Catch the runes that foes drop to make helpers better for free.</p>';
  } else {
    h += `<div class="row"><span class="face">💚</span><div><b>Mend the planet</b><small>30 health back</small></div>${G.earth.hp >= G.earth.max ? '<em>Full!</em>' : buy('repair', repairCost(), 'Mend')}</div>
      <div class="row"><span class="face">⛲</span><div><b>Magic spring</b><small>Every spell ready now</small></div>${buy('well', wellCost(), 'Use')}</div>`;
  }
  const top = shopEl.querySelector('.list'), at = top ? top.scrollTop : 0;
  shopEl.innerHTML = h + '</div>'; paintIcons(shopEl); shopEl.querySelector('.list').scrollTop = at; delete shown.sg;
}

// ---------- the map ----------
function openMap() {
  G.on = false; G.paused = false; G.aim = null; G.parts.length = 0; UI.closeShop(); closeCard(); show('map'); SND.hush(hubPause); SND.music('calm');
  const next = Math.min(NIGHTS.length, PROG.level + 1); G.planet = planetOf(next); setSky(G.planet, VW, VH);
  $('purse').innerHTML = `💎 ${SAVE.crystals}`;
  $('planets').innerHTML = PLANET_ORDER.map((p, i) => {
    const here = i * 4 + 1, shut = PROG.level + 1 < here;
    return `<div class="planet${shut ? ' shut' : ''}${planetOf(next) === p ? ' here' : ''}" style="--c:${PLANETS[p].col}"><h2><canvas data-planet="${p}"></canvas>${PLANETS[p].n}</h2><div class="nights">${[0, 1, 2, 3].map(k => {
      const n = here + k, open = isOpen(n), boss = !!NIGHTS[n - 1].boss;
      return `<button data-act="night:${n}" class="night${open ? '' : ' locked'}${n === PROG.level + 1 && open ? ' next' : ''}${boss ? ' boss' : ''}" aria-label="Night ${n}, ${esc(NIGHTS[n - 1].name)}${open ? '' : ', not open yet'}"><b>${n}</b><span>${starRow(n)}</span>${SAVE.moons[n] ? '<em>☾</em>' : ''}</button>`;
    }).join('')}</div></div>`;
  }).join('');
  $('planets').querySelectorAll('canvas').forEach(c => { const f = planetFrames(c.dataset.planet)[3]; c.width = f.width; c.height = f.height; c.getContext('2d').drawImage(f, 0, 0); });
  const here = $('planets').querySelector('.here'); if (here && here.scrollIntoView) here.scrollIntoView({ block: 'nearest', inline: 'center' });
  $('today').textContent = PROG.level >= NIGHTS.length ? 'Every planet is safe! Try for all the stars, the Hard moons and a longer Long Night.'
    : PROG.left === 0 ? 'That’s the new nights for today. A new one opens tomorrow. Win more stars, or try the Long Night!'
      : `Next: night ${next}, ${NIGHTS[next - 1].name}`;
  const asks = HERO_ORDER.filter(id => HEROES[id].after && HEROES[id].after <= PROG.level && !SAVE.heroes.includes(id)).length;
  const poor = PERKS.some(p => perk(p.id) < p.max && SAVE.crystals >= p.cost(perk(p.id)));
  const lng = PROG.level >= LONG_AFTER;
  $('doors').innerHTML = `<button class="door door--long${lng ? '' : ' locked'}" data-act="long"><b>🌌 Long Night</b><small>${!lng ? 'opens after night ' + LONG_AFTER : SAVE.run ? 'carry on from wave ' + SAVE.run.w : SAVE.long ? 'best: wave ' + SAVE.long : 'how long can you last?'}</small></button>
    <button class="door${asks ? ' glow' : ''}" data-act="wizards"><b>🧙 Wizards</b><small>${asks ? 'a new wizard is waiting!' : SAVE.heroes.length + ' of ' + HERO_ORDER.length}</small></button>
    <button class="door${poor ? ' glow' : ''}" data-act="book"><b>📖 Spellbook</b><small>${poor ? 'you can buy something' : 'power that stays'}</small></button>`;
}
function openNight(n) {
  if (!isOpen(n)) {
    sfx('deny');
    $('today').textContent = n === PROG.level + 1 ? 'That night opens tomorrow.' : `Finish night ${n - 1} first.`;
    return;
  }
  pickNight = n; if (!canHard(n)) pickHard = false;
  nightCard();
}
const canHard = n => starsOf(n) === 3;
const pickRow = () => `<div class="wizpick" role="group" aria-label="Your first wizard">${SAVE.heroes.map(id => `<button data-act="first:${id}" class="${id === SAVE.last ? 'on' : ''}" style="--c:${HEROES[id].col}" aria-pressed="${id === SAVE.last}">${face(id)}<b>${HEROES[id].name}</b></button>`).join('')}</div>
  <p class="about"><b style="color:${HEROES[SAVE.last].col}">${HEROES[SAVE.last].name}:</b> ${HEROES[SAVE.last].desc} Spell: ${HEROES[SAVE.last].spell.name}.</p>`;
function nightCard() {
  const n = pickNight, N = NIGHTS[n - 1], v = SAVE.nights[n] | 0, gifts = giftsFor(N);
  const line = (b, t) => `<li class="${v & b ? 'on' : ''}">★ ${t}</li>`;
  openCard(`<h2>Night ${n}: ${esc(N.name)}</h2><p>${PLANETS[N.planet].n} · ${N.waves} waves${N.boss ? ' · boss: ' + N.boss.map(b => BOSSES[b].name.toLowerCase().replace(/\b\w/g, c => c.toUpperCase())).join(' and ') : ''}${gifts ? ` · ${gifts} relic${gifts > 1 ? 's' : ''} to start with` : ''}</p>
    ${N.twist ? `<p class="twist">${TWISTS[N.twist]}</p>` : ''}
    <ul class="stars">${line(1, 'Keep the planet safe')}${line(2, 'Finish with it over half full')}${line(4, GOALS[N.goal[0]](N.goal[1]))}</ul>
    <h3>Who goes first?</h3>${pickRow()}
    <div class="acts"><button class="btn" data-act="map">Back</button>${canHard(n) ? `<button class="btn${pickHard ? ' on' : ''}" data-act="hard" aria-pressed="${pickHard}">☾ Hard ${pickHard ? 'on' : 'off'}</button>` : ''}<button class="go" data-act="play">Play</button></div>`, 'wide');
}
function longCard() {
  if (PROG.level < LONG_AFTER) { sfx('deny'); $('today').textContent = `The Long Night opens after night ${LONG_AFTER}.`; return; }
  if (SAVE.run) return openCard(`<h2>The Long Night</h2><p>You got to wave ${SAVE.run.w}. Your team is waiting for you.</p><div class="acts"><button class="btn" data-act="map">Back</button><button class="btn" data-act="longnew">Start again</button><button class="go" data-act="longgo">Carry on</button></div>`);
  openCard(`<h2>The Long Night</h2><p>Waves and waves, with a boss every fifth one, and a new planet every six. The Void Emperor waits at wave 30. How long can you last? You can stop between waves and carry on another day.${SAVE.long ? ` Your best is wave ${SAVE.long}.` : ''}</p>
    <h3>Who goes first?</h3>${pickRow()}<div class="acts"><button class="btn" data-act="map">Back</button><button class="go" data-act="longplay">Play</button></div>`, 'wide');
}
function wizardCard() {
  openCard(`<h2>Wizards</h2><div class="album">${HERO_ORDER.map(id => {
    const d = HEROES[id], own = SAVE.heroes.includes(id), can = !own && PROG.level >= d.after;
    return `<div class="wiz${own ? '' : ' shut'}${can ? ' can' : ''}" style="--c:${d.col}">${face(id, true)}<b>${d.name}</b><span>${d.desc}</span><small>${d.spell.name}: ${d.spell.desc}</small>${own ? '' : can ? `<button class="golden" data-act="invite:${id}">Invite! <small>Maths</small></button>` : `<em>Finish night ${d.after}</em>`}</div>`;
  }).join('')}</div><div class="acts"><button class="go" data-act="map">Done</button></div>`, 'wide');
}
function bookCard() {
  openCard(`<h2>Spellbook</h2><p>💎 ${SAVE.crystals} crystals. What you buy here helps every night, for good. Each upgrade: one maths question.</p><div class="book">${PERKS.map(p => {
    const l = perk(p.id), c = p.cost(l);
    return `<div class="row"><span class="face">${p.i}</span><div><b>${p.n}</b><small>${p.t}</small><span class="pips">${Array.from({ length: p.max }, (_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</span></div>${l >= p.max ? '<em>Top!</em>' : `<button class="btn buy${SAVE.crystals >= c ? '' : ' dis'}" data-act="perk:${p.id}">Learn<b>💎 ${c}</b></button>`}</div>`;
  }).join('')}</div><div class="acts"><button class="go" data-act="map">Done</button></div>`, 'wide');
}

// ---------- starting and finishing ----------
function begin(o) {
  SND.init(); closeCard(); UI.closeShop(); newRun(o, SAVE.last); G.fallen = false; setSky(G.planet, VW, VH); shown = {}; dirty = true; shopKey = ''; shopTab = 'wiz'; show('hud'); SND.hush(false); SND.music('battle'); sfx('card');
  UI.banner(o.long ? (G.wave ? 'WAVE ' + (G.wave + 1) + ' NEXT' : 'THE LONG NIGHT') : 'NIGHT ' + G.night, o.long ? 'How long can you last?' : G.N.name, 'spell');
}
async function nightWon() {
  const n = G.night, first = PROG.level < n;
  const got = 1 | (G.earth.hp > G.earth.max / 2 ? 2 : 0) | (goalNow().done ? 4 : 0), had = SAVE.nights[n] | 0, fresh = [1, 2, 4].filter(b => got & b && !(had & b)).length;
  const pay = crystalsFor(n, G.hard) + fresh * STAR_CRYSTALS, r = await HUB.finish(n);
  if (r) { PROG.level = r.level; PROG.left = r.leftToday; }
  if (HUB.alone) PROG.level = Math.max(PROG.level, n);
  if (first && PROG.level < n) {
    return openCard(`<h2>Night won!</h2><p>It couldn’t be saved, though. ${r && r.why === 'today' ? 'That’s all the new nights for today.' : 'Check the internet and play it once more.'}</p><div class="acts"><button class="go" data-act="map">Map</button></div>`);
  }
  SAVE.nights[n] = had | got; if (G.hard) SAVE.moons[n] = 1; SAVE.losses[n] = 0;
  const ms = Math.round(G.fight * 1000); if (!SAVE.times[n] || ms < SAVE.times[n]) SAVE.times[n] = ms;
  SAVE.stars = NIGHTS.reduce((a, _, i) => a + starsOf(i + 1), 0);
  tally(pay); SND.say(n === NIGHTS.length && first ? 'Every planet is safe!' : 'Night won!');
  const stars = [[1, 'Planet safe'], [2, 'Over half full'], [4, goalNow().text]].map(([b, t]) => `<li class="${got & b ? 'on' : ''}"><i>★</i>${t}</li>`).join('');
  endCard(`<h2>${n === NIGHTS.length && first ? 'You saved every planet!' : 'Night won!'}</h2><ul class="bigstars">${stars}</ul><p>${G.kills} foes popped · best ${clock(SAVE.times[n])}${G.hard ? ' · ☾ Hard done!' : ''}</p>`, pay);
}
const clock = ms => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
function tally(pay) { SAVE.crystals += pay; SAVE.popped += G.kills; SAVE.most = Math.max(SAVE.most, G.kills); persist(); }
function nightLost() {
  const n = G.night, pay = Math.max(1, G.wave * 2); if (!G.hard) SAVE.losses[n] = Math.min(9, (SAVE.losses[n] | 0) + 1);
  tally(pay); SND.say('Good try!');
  const hint = G.heroes.length < Math.min(TEAM_MAX, SAVE.heroes.length) ? 'Tip: more wizards helps more than one strong one.' : G.spellCasts < G.wave * 3 ? 'Tip: cast every spell as soon as its button glows.' : G.bangs === 0 ? 'Tip: set off the Big Bang when it is full.' : 'Tip: save a spell for when lots of foes are close together.';
  openCard(`<h2>The ${PLANETS[G.planet].n} needs a rest</h2><p>You got to wave ${G.wave} of ${G.waves} and popped ${G.kills} foes. +${pay} 💎</p><p class="twist">${hint}</p>${G.hard ? '' : '<p>The foes will be a little gentler next time.</p>'}
    <div class="acts"><button class="btn" data-act="map">Map</button><button class="btn" data-act="book">Spellbook</button><button class="go" data-act="again">Try again</button></div>`);
}
function longOver() {
  const pay = G.wave * 2 + G.bossesKilled * 6; SAVE.run = null; SAVE.most = Math.max(SAVE.most, G.kills); tally(pay); SND.say('Good try!');
  endCard(`<h2>What a night!</h2><p class="huge">Wave ${G.wave}</p><p>${G.kills} foes popped · ${G.bossesKilled} bosses beaten · your best is wave ${SAVE.long}</p>`, pay);
}
/** The end card: first the big golden offer to double the crystals, then what to do next. */
function endCard(html, pay) {
  G.pay = pay; G.endHtml = html;
  openCard(`${html}<p class="pay">+${pay} 💎</p><button class="golden go" data-act="bonus">💎 Double your crystals! <small>Maths</small></button><button class="btn small" data-act="nobonus">No thanks</button>`);
}
function afterEnd(doubled) {
  const n = G.night, nx = n && n < NIGHTS.length && isOpen(n + 1);
  openCard(`${G.endHtml}<p class="pay">+${G.pay * (doubled ? 2 : 1)} 💎${doubled ? ' Doubled!' : ''}</p>${n && n < NIGHTS.length && !nx && n === PROG.level ? '<p>The next night opens tomorrow.</p>' : ''}
    <div class="acts"><button class="btn" data-act="map">Map</button><button class="${nx ? 'btn' : 'go'}" data-act="again">Again</button>${nx ? '<button class="go" data-act="nextnight">Next night</button>' : ''}</div>`);
}
/** Gold upgrades: the first buy of a visit to the team screen, between waves, is one maths question. A wave in progress
 * is never stopped. Wrong or closed spends nothing, and the button can be tapped again. */
async function teamBuy(can, go) {
  if (G.phase === 'wave' || G.paidVisit) return void go();
  if (!can) return void sfx('deny');
  if (await maths('upgrade')) { G.paidVisit = true; go(); } // go() checks the gold again
}
function canSpend() {
  return (allyCandidates().length > 0 && G.gold >= hireCost()) || G.heroes.some(h => (h.lvl < 12 && G.gold >= upCost(h)) || ['pwr', 'num', 'skill'].some(w => { const c = sumCost(h, w); return c > 0 && G.gold >= c; }));
}
/** One maths moment: the hub asks, and the go waits. */
async function maths(kind) {
  if (busy) return null; busy = true; G.aim = null; SND.hush(true);
  const right = await HUB.maths(kind);
  busy = false; SND.hush(hubPause); return right === true;
}
function pauseCard() {
  openCard(`<h2>Paused</h2>${G.N ? `<ul class="stars"><li>★ Keep the planet safe</li><li>★ Finish with it over half full</li><li class="${goalNow().done ? 'on' : ''}">★ ${goalNow().text} (${goalNow().have} of ${goalNow().need})</li></ul>` : '<p>If you stop now you carry on from the start of this wave.</p>'}
    <div class="acts"><button class="btn" data-act="sound">${SND.on ? '🔊 Sound on' : '🔇 Sound off'}</button><button class="btn" data-act="quit">${G.long ? 'Stop for now' : 'Give up'}</button><button class="go" data-act="resume">Carry on</button></div>`);
}
function togglePause(on) {
  if (!G.on || G.over || G.won || G.cardsPending || busy || G.fallen && !cover.hidden) return;
  G.paused = on === undefined ? !G.paused : on; SND.hush(G.paused || hubPause);
  if (G.paused) pauseCard(); else closeCard();
}
function soundLabel() { $('snd').textContent = SND.on ? '🔊' : '🔇'; }

// ---------- every button ----------
async function act(a) {
  SND.init();
  const [k, v] = a.split(':');
  switch (k) {
    case 'home': HUB.send({ type: 'home' }); break;
    case 'goals': HUB.send({ type: 'goals' }); break;
    case 'sound': SND.setOn(!SND.on); soundLabel(); HUB.send({ type: 'sound', on: SND.on }); if (G.on && G.paused) pauseCard(); break;
    case 'map': sfx('click'); openMap(); break;
    case 'night': sfx('click'); openNight(+v); break;
    case 'hard': pickHard = !pickHard; sfx('click'); nightCard(); break;
    case 'first': SAVE.last = v; persist(); sfx('click'); if (card.querySelector('[data-act="longplay"]')) longCard(); else nightCard(); break;
    case 'play': begin({ night: pickNight, hard: pickHard }); break;
    case 'again': if (G.long) { longCard(); break; } pickNight = G.night; pickHard = G.hard; G.on = false; nightCard(); break;
    case 'nextnight': G.on = false; pickNight = G.night + 1; pickHard = false; nightCard(); break;
    case 'long': sfx('click'); longCard(); break;
    case 'longnew': SAVE.run = null; persist(); longCard(); break;
    case 'longgo': begin({ long: true, kept: SAVE.run }); break;
    case 'longplay': begin({ long: true }); break;
    case 'wizards': sfx('click'); wizardCard(); break;
    case 'invite': {
      if (await maths('hero')) { SAVE.heroes = HERO_ORDER.filter(id => SAVE.heroes.includes(id) || id === v); SAVE.last = v; persist(); sfx('win'); SND.say('A new wizard joins you!'); }
      wizardCard(); break;
    }
    case 'book': sfx('click'); G.on = false; bookCard(); break;
    case 'perk': {
      const p = PERKS.find(x => x.id === v), can = () => perk(v) < p.max && SAVE.crystals >= p.cost(perk(v));
      if (!can()) { sfx('deny'); break; }
      if (await maths('upgrade') && can()) { SAVE.crystals -= p.cost(perk(v)); SAVE.perks[v]++; persist(); sfx('buy'); bookCard(); }
      break;
    }
    // in a go
    case 'start': startWave(); break;
    case 'ult': if (!castUlt()) sfx('deny'); else SND.say('Big Bang!'); break;
    case 'auto': G.auto = !G.auto; SAVE.auto = G.auto; persist(); sfx('click'); UI.msg(G.auto ? 'Spells cast themselves (a bit slower than you)' : 'You cast the spells', '#9ae0ff'); break;
    case 'speed': G.speed = G.speed >= 3 ? 1 : G.speed + 1; sfx('click'); break;
    case 'shop': if (shopEl.hidden) { G.paidVisit = false; shopEl.hidden = false; shopKey = ''; $('b-shop').classList.add('on'); } else UI.closeShop(); sfx('click'); break;
    case 'tab': shopTab = v; shopKey = ''; sfx('click'); break;
    case 'spend': await teamBuy(canSpend(), spendForMe); break;
    case 'up': { const h = G.heroes[+v]; await teamBuy(!!h && h.lvl < 12 && G.gold >= upCost(h), () => upgradeHero(+v)); break; }
    case 'hire': await teamBuy(G.heroes.length < TEAM_MAX && G.gold >= hireCost(), () => hireHero(v)); break;
    case 'sum': { const [i, w] = v.split('-'), h = G.heroes[+i], c = h ? sumCost(h, w) : 0; await teamBuy(c > 0 && G.gold >= c, () => buySum(+i, w)); break; }
    case 'repair': repair(); shopKey = ''; break;
    case 'well': well(); break;
    case 'pause': togglePause(); break;
    case 'resume': togglePause(false); break;
    case 'quit': G.paused = false; openMap(); break;
    case 'card': {
      const r = G.list[+v]; if (!r) break; sfx('buy'); takeRelic(r); UI.msg(r.n + ': ' + r.t, '#9ae0ff');
      if (--picks > 0) { G.list.splice(+v, 1); picks = 1; G.used.relic = 1; UI.cardsShow(); break; }
      G.cardsPending = false; closeCard();
      if (G.long) { SAVE.run = packRun(); persist(); }
      break;
    }
    case 'reroll': { const c = rerollCost(); if (G.gold >= c) { G.gold -= c; G.rerolls++; G.list = rollCards(3); sfx('card'); UI.cardsShow(); } else sfx('deny'); break; }
    case 'relic': { G.used.relic = 1; if (await maths('relic')) { picks = 2; sfx('card'); } UI.cardsShow(); break; }
    case 'power': if (G.used.power || G.paused) break; G.used.power = 1; G.paused = true; if (await maths('power')) { starlightOn(); UI.banner('STARLIGHT!', 'Twice as strong', 'gold'); SND.say('Starlight!'); } G.paused = false; break;
    case 'heal': if (G.used.heal || G.paused) break; G.used.heal = 1; G.paused = true; if (await maths('heal')) mend(); G.paused = false; break;
    case 'revive': { const right = await maths('revive'); G.used.revive = 1; closeCard(); G.fallen = false; G.paused = false; SND.hush(hubPause); if (right) { dawn(); UI.banner('SECOND DAWN!', '', 'gold'); SND.say('Second Dawn!'); } else die(); break; }
    case 'fall': closeCard(); G.used.revive = 1; G.fallen = false; G.paused = false; SND.hush(hubPause); die(); break;
    case 'bonus': { const right = await maths('bonus'); if (right) { SAVE.crystals += G.pay; persist(); sfx('win'); } afterEnd(right); break; }
    case 'nobonus': afterEnd(false); break;
  }
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]'); if (!t) return;
  if (t.classList.contains('dis')) { sfx('deny'); return; }
  if (t.blur && e.detail) t.blur();
  void act(t.dataset.act);
});

// ---------- the sky: aiming, catching ----------
function toGame(ev) { const r = cv.getBoundingClientRect(); G.mx = (ev.clientX - r.left) / r.width * VW - OX; G.my = (ev.clientY - r.top) / r.height * VH - OY; }
cv.addEventListener('pointermove', ev => { toGame(ev); G.mouseIn = ev.pointerType === 'mouse'; });
cv.addEventListener('pointerleave', () => { G.mouseIn = false; });
cv.addEventListener('pointerdown', ev => {
  SND.init(); toGame(ev);
  if (ev.button === 2) { G.aim = null; return; }
  if (!G.on || G.paused) return;
  if (G.aim != null) { castSpell(G.aim, G.mx, G.my); return; }
  collectAt(G.mx, G.my, ev.pointerType === 'mouse' ? 16 : 24);
});
// A spell button: tap it then the sky, or drag from the button straight onto the foes.
let drag = null;
$('spellbar').addEventListener('pointerdown', ev => {
  const s = ev.target.closest('.slot'); if (!s) return; ev.preventDefault(); SND.init();
  const i = +s.dataset.i, was = G.aim; trySpell(i, false);
  drag = G.aim === i && was !== i ? { id: ev.pointerId, x: ev.clientX, y: ev.clientY, far: false } : null;
});
document.addEventListener('pointermove', ev => { if (!drag || ev.pointerId !== drag.id) return; if (Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) > 40) drag.far = true; if (drag.far) toGame(ev); });
document.addEventListener('pointerup', ev => { if (!drag || ev.pointerId !== drag.id) return; const d = drag; drag = null; if (d.far && G.aim != null && G.on && !G.paused) { toGame(ev); castSpell(G.aim, G.mx, G.my); } });
document.addEventListener('contextmenu', e => e.preventDefault());
const SPELL_KEYS = { q: 0, w: 1, e: 2, r: 3, t: 4, y: 5, 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5 };
document.addEventListener('keydown', ev => {
  if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || hubPause || busy) return;
  const k = ev.key.toLowerCase();
  if (k === 'escape' && G.on && G.aim != null) { G.aim = null; return; }
  if (k === 'p' || k === 'escape') { togglePause(); return; }
  if (!G.on || G.paused || G.over || !cover.hidden) return;
  if (k === ' ') { if (ev.target.closest && ev.target.closest('button')) ev.target.blur(); ev.preventDefault(); startWave(); }
  else if (k in SPELL_KEYS) { SND.init(); trySpell(SPELL_KEYS[k], true); }
  else if (k === 'f') void act('ult');
  else if (k === 'b') void act('shop');
  else if (k === 'a') void act('auto');
  else if (k === 'g') void act('speed');
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { togglePause(true); SND.hush(true); } else SND.hush(G.paused || hubPause); });

// ---------- the hub ----------
HUB.on.pause = m => { hubPause = m.on === true; SND.hush(hubPause || (G.on && G.paused && !busy)); };
HUB.on.sound = m => { SND.setOn(m.on !== false); soundLabel(); };
HUB.on.progress = m => { PROG.level = m.level | 0; PROG.left = m.leftToday; if (!$('map').hidden || !$('loading').hidden) { const open = !cover.hidden; if (!open) openMap(); } };
HUB.on.maths = m => { $('goals').textContent = m.done ? `Goals ${m.done}/${m.of}` : 'Goals'; };
