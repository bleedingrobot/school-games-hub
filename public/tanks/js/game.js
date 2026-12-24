'use strict';

/* Battle Tank Arena — a complete PC + phone browser game.
   10 levels × 5 stages = 50 stages, with a boss in every stage. */

const $ = (id) => document.getElementById(id);
const canvas = $('game');
const ctx = canvas.getContext('2d');
const TAU = Math.PI * 2;
const ARENA = { w: 2600, h: 1800 };
const SAVE_KEY = 'tanks.save.v1'; // Games Hub: the hub saves every tanks.* key for the pupil (js/hub.js)

/* Games Hub: the bridge to the hub page (js/hub.js), and the tank paints (the first free, each other one a right
   maths answer; the hub's own copy of the count is shared/tanks/config.ts PAINTS_TO_UNLOCK). */
const HUB = window.tankHub || { inHub:false, send(){}, ask:()=>Promise.resolve(false), on(){} };
const PAINTS = [
  { id:'green', name:'Jungle', hull:'#159947', accent:'#ffd166' },
  { id:'blue', name:'Ocean', hull:'#1f6fd1', accent:'#8be9ff' },
  { id:'red', name:'Fire', hull:'#d62f2f', accent:'#ffd166' },
  { id:'purple', name:'Galaxy', hull:'#7c3aed', accent:'#f0abfc' },
  { id:'orange', name:'Tiger', hull:'#f08a00', accent:'#1f1f1f' },
  { id:'pink', name:'Candy', hull:'#ec4899', accent:'#fff1a8' },
  { id:'gold', name:'Gold', hull:'#d4a017', accent:'#fff6c2' }
];
/* Games Hub: the Power crate shows once a stage after this many seconds of play. */
const CRATE_AFTER = 40;

const WORLDS = [
  { name:'Green Plains', bg:'#173d2a', ground:'#1d4d34', grid:'rgba(190,255,205,.09)', accent:'#8dff57', enemy:'#b65c38', boss:'#7c2d12' },
  { name:'Desert Storm', bg:'#4a3319', ground:'#5d4122', grid:'rgba(255,220,150,.10)', accent:'#ffd166', enemy:'#8a5a2b', boss:'#5f370e' },
  { name:'Frozen Front', bg:'#16324a', ground:'#1d425f', grid:'rgba(190,240,255,.11)', accent:'#8be9ff', enemy:'#4f7fa8', boss:'#173f67' },
  { name:'Volcano Core', bg:'#35151c', ground:'#471c22', grid:'rgba(255,150,90,.10)', accent:'#ff7b39', enemy:'#8f3b2f', boss:'#641b16' },
  { name:'Toxic Swamp', bg:'#20351d', ground:'#2b4725', grid:'rgba(190,255,110,.09)', accent:'#b6ff4d', enemy:'#617d2e', boss:'#365314' },
  { name:'Crystal Caverns', bg:'#241a45', ground:'#30235c', grid:'rgba(205,170,255,.11)', accent:'#c084fc', enemy:'#6d4ca8', boss:'#3b1470' },
  { name:'Neon City', bg:'#101b38', ground:'#16264d', grid:'rgba(80,220,255,.12)', accent:'#00e5ff', enemy:'#315a9e', boss:'#172554' },
  { name:'Sky Fortress', bg:'#27435f', ground:'#335877', grid:'rgba(255,255,255,.11)', accent:'#bae6fd', enemy:'#5b7f9e', boss:'#1e3a5f' },
  { name:'Void Realm', bg:'#160b2e', ground:'#21113f', grid:'rgba(190,120,255,.12)', accent:'#e879f9', enemy:'#5b2a86', boss:'#2e1065' },
  { name:'Cosmic Throne', bg:'#2b102e', ground:'#3b1740', grid:'rgba(255,190,90,.12)', accent:'#fbbf24', enemy:'#7e2a5c', boss:'#4a044e' }
];

const BOSS_KINDS = [
  { name:'Iron Charger', title:'The Charging Boss' },
  { name:'Artillery King', title:'The Long-Range Boss' },
  { name:'Swarm Commander', title:'The Summoner Boss' },
  { name:'Rotating Reaper', title:'The Barrage Boss' },
  { name:'Titan Overlord', title:'The Final Boss of this Level' }
];

const SKILLS = {
  magicFire:{icon:'🔥',name:'Magic Fire',tag:'Magic Skill',max:5,desc:'A burning magic ring damages every enemy tank around you.'},
  magicArrow:{icon:'🏹',name:'Magic Arrow',tag:'Magic Skill',max:5,desc:'Homing magic arrows automatically hunt enemy tanks.'},
  fireball:{icon:'💥',name:'Fireball',tag:'Magic Skill',max:5,desc:'Launch a huge exploding fireball at the nearest enemy.'},
  asteroid:{icon:'🌠',name:'Asteroid Attack',tag:'Magic Skill',max:5,desc:'Call asteroids down on enemy tanks with area damage.'},
  chakra:{icon:'☸️',name:'Chakra Around',tag:'Magic Skill',max:5,desc:'Energy chakras orbit your tank and slice enemies that touch them.'},
  doubleCurrent:{icon:'⚡',name:'Double Current',tag:'Magic Skill',max:5,desc:'Lightning jumps between enemies. Starts by hitting 2 tanks at once.'},
  magnet:{icon:'🧲',name:'Magnet',tag:'Magic Skill',max:5,desc:'Greatly increases pickup range and periodically pulls every drop to you.'},
  annihilation:{icon:'🌟',name:'Clear the Field',tag:'Legendary Skill',max:3,desc:'Every so often knocks out all normal enemy tanks on screen and takes half of the boss HP.'},
  damage:{icon:'🎯',name:'Heavy Cannon',tag:'Tank Upgrade',max:8,desc:'+18% cannon damage.'},
  rapid:{icon:'🔫',name:'Rapid Cannon',tag:'Tank Upgrade',max:8,desc:'+14% firing speed.'},
  multishot:{icon:'✦',name:'Multi-Shot',tag:'Tank Upgrade',max:4,desc:'Fire one extra bullet in a spread.'},
  pierce:{icon:'➹',name:'Piercing Shells',tag:'Tank Upgrade',max:4,desc:'Bullets pass through one extra enemy.'},
  speed:{icon:'🏎️',name:'Turbo Engine',tag:'Tank Upgrade',max:6,desc:'+10% movement speed.'},
  hull:{icon:'🛡️',name:'Reinforced Hull',tag:'Tank Upgrade',max:8,desc:'+25 maximum HP and repair 35 HP now.'},
  armor:{icon:'🧱',name:'Armor Plates',tag:'Tank Upgrade',max:6,desc:'Take 8% less damage from every hit.'},
  regen:{icon:'💚',name:'Auto Repair',tag:'Tank Upgrade',max:6,desc:'Repair HP every second.'},
  crit:{icon:'💢',name:'Critical Shells',tag:'Tank Upgrade',max:6,desc:'+8% chance to deal double damage.'}
};

const GARAGE = {
  hull:{icon:'🛡️',name:'Hull Armor',desc:'+14 starting HP per level.',base:60},
  cannon:{icon:'🎯',name:'Main Cannon',desc:'+7% cannon damage per level.',base:70},
  engine:{icon:'🏎️',name:'Engine',desc:'+3% movement speed per level.',base:55},
  reactor:{icon:'🔫',name:'Fire Reactor',desc:'+4% firing speed per level.',base:65},
  magnet:{icon:'🧲',name:'Gem Magnet',desc:'+16 pickup range per level.',base:50}
};

function defaultSave(){
  return {
    unlocked:0, stars:{}, coins:0, gems:0, totalKills:0, campaignWins:0,
    settings:{autoFire:true,sound:true,vibration:true,controlMode:'auto'},
    garage:{hull:0,cannon:0,engine:0,reactor:0,magnet:0},
    paints:['green'], paint:'green'
  };
}
function loadSave(){
  const base = defaultSave();
  try{
    const raw = localStorage.getItem(SAVE_KEY);
    if(!raw) return base;
    const data = JSON.parse(raw);
    return {
      ...base,...data,
      settings:{...base.settings,...(data.settings||{})},
      garage:{...base.garage,...(data.garage||{})},
      stars:data.stars||{},
      paints:Array.isArray(data.paints)&&data.paints.length?data.paints:['green'],
      paint:typeof data.paint==='string'?data.paint:'green'
    };
  }catch(e){ return base; }
}
let save = loadSave();
if(!['auto','fixed','dynamic','controller','pc'].includes(save.settings.controlMode))save.settings.controlMode='auto';
/* Games Hub (James, 21 Dec 2026): a few new stages a NZ day (the school's server sends the allowance: 4, 8 on a Double Turns Day,
   null on Unlimited today) so the 50 stages last weeks. Replaying a stage already cleared is free. save.day counts today's first clears. */
const todayKey=()=>HUB.inHub&&HUB.today?HUB.today:new Date().toISOString().slice(0,10);
function dayCount(){
  if(!save.day||save.day.date!==todayKey()||!Array.isArray(save.day.won))save.day={date:todayKey(),won:[]};
  return save.day.won.length;
}
const newAllowed=()=>HUB.inHub&&typeof HUB.newStages==='number'?HUB.newStages:null;
const newLeft=()=>newAllowed()===null?Infinity:Math.max(0,newAllowed()-dayCount());
/** Playable now: unlocked, and either cleared before or a new stage is still allowed today. */
const canPlayStage=(index)=>index<=save.unlocked&&(!!save.stars[index]||newLeft()>0);
function persist(){
  try{ localStorage.setItem(SAVE_KEY,JSON.stringify(save)); }catch(e){ /* storage can be blocked in some embeds */ }
}

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const dist2=(a,b)=>{const dx=a.x-b.x,dy=a.y-b.y;return dx*dx+dy*dy;};
const dist=(a,b)=>Math.sqrt(dist2(a,b));
const rand=(a,b)=>a+Math.random()*(b-a);
const randi=(a,b)=>Math.floor(rand(a,b+1));
const choice=(arr)=>arr[Math.floor(Math.random()*arr.length)];
function angleLerp(a,b,t){
  let d=(b-a)%TAU;
  if(d>Math.PI)d-=TAU;
  if(d<-Math.PI)d+=TAU;
  return a+d*t;
}
function fmtTime(sec){
  sec=Math.max(0,Math.floor(sec));
  return String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');
}
function seeded(seed){
  let t=seed>>>0;
  return function(){
    t+=0x6D2B79F5;
    let r=Math.imul(t^t>>>15,1|t);
    r^=r+Math.imul(r^r>>>7,61|r);
    return ((r^r>>>14)>>>0)/4294967296;
  };
}

/* ---------- Sound (synthesized, no audio files needed) ---------- */
let audioCtx=null,lastShotSound=0;
function ensureAudio(){
  if(!save.settings.sound) return null;
  try{
    if(!audioCtx) audioCtx=new (window.AudioContext||window.webkitAudioContext)();
    if(audioCtx.state==='suspended') audioCtx.resume();
    return audioCtx;
  }catch(e){ return null; }
}
function tone(freq,dur,type='sine',vol=.08,slide=0){
  const ac=ensureAudio(); if(!ac)return;
  const o=ac.createOscillator(),g=ac.createGain();
  o.type=type;o.frequency.setValueAtTime(freq,ac.currentTime);
  if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),ac.currentTime+dur);
  g.gain.setValueAtTime(vol,ac.currentTime);
  g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+dur);
  o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+dur);
}
function noise(dur=.18,vol=.12){
  const ac=ensureAudio(); if(!ac)return;
  const buffer=ac.createBuffer(1,ac.sampleRate*dur,ac.sampleRate);
  const data=buffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length);
  const src=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();
  src.buffer=buffer;f.type='lowpass';f.frequency.value=900;g.gain.value=vol;
  src.connect(f).connect(g).connect(ac.destination);src.start();
}
function sfx(name){
  if(!save.settings.sound)return;
  const now=performance.now();
  if(name==='shoot'){ if(now-lastShotSound<90)return; lastShotSound=now; tone(190,.07,'square',.025,-110); }
  else if(name==='enemyShoot') tone(130,.08,'square',.018,-60);
  else if(name==='hit') tone(95,.06,'triangle',.035,-35);
  else if(name==='explosion'){ noise(.28,.14); tone(70,.28,'sine',.12,-35); }
  else if(name==='pickup') tone(880,.09,'sine',.045,420);
  else if(name==='coin') tone(1320,.08,'sine',.035,260);
  else if(name==='level'){ [523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.16,'triangle',.07),i*75)); }
  else if(name==='boss'){ tone(98,.55,'sawtooth',.09,45); setTimeout(()=>tone(147,.5,'sawtooth',.07,-40),180); }
  else if(name==='box'){ [659,880,1175].forEach((f,i)=>setTimeout(()=>tone(f,.13,'triangle',.06),i*65)); }
  else if(name==='hurt') tone(160,.14,'sawtooth',.06,-80);
  else if(name==='lightning'){ noise(.12,.07); tone(1200,.12,'sawtooth',.035,-900); }
}
function vibrate(ms){
  if(save.settings.vibration && navigator.vibrate) navigator.vibrate(ms);
}

/* ---------- Stage configuration: exactly 10 levels × 5 stages ---------- */
function stageConfig(index){
  const world=Math.floor(index/5), stage=index%5;
  const missionKind=index%5;
  const missions=[
    {kind:'kills',target:16+world*3+stage*3,label:(t)=>`Defeat ${t} enemy tanks`},
    {kind:'gems',target:38+index*2,label:(t)=>`Collect ${t} gems`},
    {kind:'survive',target:60+stage*8+world*4,label:(t)=>`Survive for ${t} seconds`},
    {kind:'boxes',target:stage>=3?3:2,label:(t)=>`Open ${t} mystery boxes`},
    {kind:'coins',target:48+index*3,label:(t)=>`Collect ${t} coins`}
  ];
  const mission=missions[missionKind];
  /* Games Hub: the very first stage is gentle, for young children. Enemies are fewer, hit softer, reload slower and aim looser. */
  const first=index===0;
  return {
    index,world,stage,
    worldName:WORLDS[world].name,
    palette:WORLDS[world],
    missionKind:mission.kind,
    missionTarget:mission.target,
    missionLabel:mission.label(mission.target),
    spawnInterval:first?1.8:Math.max(.42,1.22-index*.014),
    maxAlive:first?6:Math.min(34,9+world*2+stage),
    enemyHp:30*(1+index*.13),
    enemyDamage:first?4:7+index*.42,
    enemyReload:first?1.7:1,
    enemyAim:first?.18:.06,
    enemySpeed:72+index*1.15,
    bossHp:680*(1+index*.22),
    bossDamage:first?8:13+index*.55,
    bossKind:BOSS_KINDS[stage],
    bossName:`${WORLDS[world].name} ${BOSS_KINDS[stage].name}`,
    parTime:150+world*18+stage*12+(mission.kind==='survive'?mission.target:0)
  };
}

let enemyId=1;
const G={
  mode:'menu',config:stageConfig(0),player:null,enemies:[],bullets:[],enemyBullets:[],
  pickups:[],particles:[],texts:[],meteors:[],shocks:[],beams:[],obstacles:[],
  camera:{x:ARENA.w/2,y:ARENA.h/2,shake:0},time:0,kills:0,gemsRun:0,coinsRun:0,
  boxesOpened:0,missionProgress:0,bossSpawned:false,boss:null,spawnTimer:0,boxTimer:8,
  choiceQueue:0,endTimer:0,endKind:null,toastTimer:0,bannerTimer:0,hudTimer:0,preview:true
};
const input={
  keys:new Set(),mouseX:innerWidth/2,mouseY:innerHeight/2,mouseDown:false,mouseSeen:false,
  moveJoy:{x:0,y:0,active:false,id:null,originX:0,originY:0},
  aimJoy:{x:0,y:0,active:false,id:null,originX:0,originY:0},
  padMove:{x:0,y:0},padAim:{x:0,y:0},padFire:false,padConnected:false,padName:'',
  padButtons:{},lastPadAt:0,settingsReturn:'menu'
};

function makePlayer(config){
  const g=save.garage;
  const maxHp=Math.round(105+config.world*13+config.stage*3+g.hull*14);
  return {
    x:ARENA.w/2,y:ARENA.h/2,vx:0,vy:0,r:24,bodyAngle:-Math.PI/2,turretAngle:-Math.PI/2,
    hp:maxHp,maxHp,
    level:1,xp:0,xpNext:9,
    baseDamage:18*(1+config.world*.18+config.stage*.03)*(1+g.cannon*.07),
    damageMul:1,fireRate:3.15*(1+g.reactor*.04),bulletSpeed:620,multishot:1,pierce:0,
    speed:(218+config.world*3)*(1+g.engine*.03),armor:0,regen:0,crit:.05,
    magnetRadius:96+g.magnet*16,fireCd:0,invuln:0,shield:0,
    buffs:{rapid:0,damage:0,speed:0},skills:{},timers:{},auraTick:0,chakraAngle:0
  };
}

function showPanel(name){
  const panels={menu:'menuPanel',levels:'levelsPanel',garage:'garagePanel',settings:'settingsPanel',how:'howPanel',pause:'pausePanel',choice:'choicePanel',result:'resultPanel',offer:'offerPanel'};
  for(const key of Object.values(panels)) $(key).classList.add('hidden');
  if(name && panels[name]){
    $('screen').classList.remove('hidden');
    $(panels[name]).classList.remove('hidden');
  }else{
    $('screen').classList.add('hidden');
  }
}
function toast(text,seconds=2.4){
  const el=$('toast');el.textContent=text;el.classList.remove('hidden');G.toastTimer=seconds;
}
function banner(text,seconds=1.8){
  const el=$('banner');el.textContent=text;el.classList.remove('hidden');G.bannerTimer=seconds;
}
function statsHtml(items){
  return items.map(([value,label])=>`<div class="stat"><b>${value}</b><span>${label}</span></div>`).join('');
}
function completedCount(){ return Object.keys(save.stars).length; }
function totalStars(){ return Object.values(save.stars).reduce((a,b)=>a+(b||0),0); }
const CONTROL_LABELS={auto:'Auto',fixed:'Fixed Joysticks',dynamic:'Dynamic Joysticks',controller:'Controller',pc:'PC Keyboard + Mouse'};
function effectiveControlMode(){
  const mode=save.settings.controlMode||'auto';
  if(mode!=='auto')return mode;
  if(input.padConnected&&performance.now()-input.lastPadAt<15000)return 'controller';
  return matchMedia('(pointer: coarse)').matches?'dynamic':'pc';
}
function clearJoystick(joy,el){
  joy.x=0;joy.y=0;joy.active=false;joy.id=null;
  if(el){el.classList.remove('dynamic-active');el.style.left='';el.style.top='';}
}
function clearJoysticks(){
  clearJoystick(input.moveJoy,$('joyMove'));
  clearJoystick(input.aimJoy,$('joyAim'));
  updateJoystickKnobs();
}
function applyControlMode(){
  const mode=effectiveControlMode();
  document.body.classList.remove('controls-fixed','controls-dynamic','controls-controller','controls-pc');
  document.body.classList.add('controls-'+mode);
  document.body.classList.toggle('touch',mode==='fixed'||mode==='dynamic');
  if(mode!=='fixed'&&mode!=='dynamic')clearJoysticks();
  const summary=$('controlModeSummary');
  if(summary)summary.textContent=`Controls: ${CONTROL_LABELS[save.settings.controlMode]||'Auto'}${save.settings.controlMode==='auto'?' ('+CONTROL_LABELS[mode]+')':''}`;
  return mode;
}
function renderSettings(){
  document.querySelectorAll('input[name="controlMode"]').forEach(radio=>{radio.checked=radio.value===save.settings.controlMode;});
  $('autoFireToggle').checked=!!save.settings.autoFire;
  $('soundToggle').checked=!!save.settings.sound;
  $('vibrationToggle').checked=!!save.settings.vibration;
  const status=$('controllerStatus');
  if(status)status.textContent=input.padConnected?`Controller connected: ${input.padName||'Gamepad'}`:'Controller: press any controller button to detect it.';
  applyControlMode();
}

function renderMenu(){
  const cfg=stageConfig(Math.min(save.unlocked,49));
  const resting=!canPlayStage(Math.min(save.unlocked,49));
  $('continueBtn').textContent=resting
    ? '🌙 Come back tomorrow for more stages'
    : save.unlocked>=49&&completedCount()>=50
    ? '▶ Play Final Stage Again'
    : `▶ Continue · Level ${cfg.world+1} Stage ${cfg.stage+1}`;
  $('continueBtn').disabled=resting;
  $('menuStats').innerHTML=statsHtml([
    [`${completedCount()}/50`,'Stages clear'],
    [`★ ${totalStars()}/150`,'Stars'],
    [`◆ ${save.gems}`,'Total gems'],
    [`● ${save.coins}`,'Coins']
  ]);
  $('autoFireToggle').checked=!!save.settings.autoFire;
  $('soundToggle').checked=!!save.settings.sound;
  $('vibrationToggle').checked=!!save.settings.vibration;
  $('soundBtn').textContent=save.settings.sound?'♪':'×';
  applyControlMode();
}
function renderLevels(){
  let html=newAllowed()===null?'':`<p class="day-note">${newLeft()===0
    ?`🌙 That's ${newAllowed()} new stages today! Replay any stage you've cleared, or come back tomorrow for more.`
    :`New stages today: ${newLeft()} of ${newAllowed()} left`}</p>`;
  for(let world=0;world<10;world++){
    html+=`<div class="world"><div class="world-head"><h3>Level ${world+1} · ${WORLDS[world].name}</h3><span>5 stages · 5 bosses</span></div><div class="stage-row">`;
    for(let stage=0;stage<5;stage++){
      const index=world*5+stage,cfg=stageConfig(index),stars=save.stars[index]||0,locked=!canPlayStage(index),tomorrow=locked&&index<=save.unlocked;
      html+=`<button class="stage-btn" data-stage="${index}" ${locked?'disabled':''}>
        <b>${tomorrow?'🌙':locked?'🔒':'Stage '+(stage+1)}</b>
        <span class="stage-stars">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</span>
        <small>${tomorrow?'Opens tomorrow':locked?'Locked':cfg.missionLabel}<br>Boss: ${cfg.bossKind.name}</small>
      </button>`;
    }
    html+='</div></div>';
  }
  $('levelsList').innerHTML=html;
  document.querySelectorAll('[data-stage]').forEach(btn=>{
    btn.addEventListener('click',()=>startStage(Number(btn.dataset.stage)));
  });
}
let buying=false;
function renderGarage(){
  $('garageCoins').textContent=`● ${save.coins} coins available · Each upgrade: one maths question`;
  $('garageList').innerHTML=Object.entries(GARAGE).map(([key,item])=>{
    const level=save.garage[key]||0,maxed=level>=10,cost=Math.round(item.base*Math.pow(1.55,level));
    return `<article class="card"><div class="icon">${item.icon}</div><h3>${item.name}</h3>
      <div class="level-line">Level ${level}/10</div><p>${item.desc}</p>
      <button class="btn primary" data-garage="${key}" ${maxed||save.coins<cost?'disabled':''}>${maxed?'MAX LEVEL':'Upgrade · ● '+cost}</button></article>`;
  }).join('');
  document.querySelectorAll('[data-garage]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const key=btn.dataset.garage,level=save.garage[key]||0;
      const cost=Math.round(GARAGE[key].base*Math.pow(1.55,level));
      if(buying||level>=10||save.coins<cost)return;
      // Games Hub: one maths question before an upgrade. Wrong or "Not now" spends nothing.
      buying=true;
      (HUB.inHub?HUB.ask('upgrade'):Promise.resolve(true)).then(right=>{
        buying=false;
        if(!right||(save.garage[key]||0)!==level||save.coins<cost)return;
        save.coins-=cost;save.garage[key]=level+1;persist();renderGarage();renderMenu();sfx('level');
      });
    });
  });
}
function openPanel(name){
  if(name==='settings')input.settingsReturn=G.mode==='paused'?'pause':'menu';
  G.mode=name==='menu'?'menu':G.mode;
  if(name==='menu')renderMenu();
  if(name==='levels')renderLevels();
  if(name==='garage'){renderGarage();renderPaints();}
  if(name==='settings')renderSettings();
  showPanel(name);
}

/* ---------- Starting and spawning ---------- */
function makeObstacles(config){
  const rng=seeded(12345+config.index*997);
  const arr=[];
  for(let i=0;i<34;i++){
    const x=140+rng()*(ARENA.w-280),y=140+rng()*(ARENA.h-280);
    if(Math.hypot(x-ARENA.w/2,y-ARENA.h/2)<230)continue;
    arr.push({x,y,r:28+rng()*42,kind:rng()<.72?'rock':'crate',seed:rng()});
  }
  return arr;
}
function resetRun(config){
  G.config=config;G.player=makePlayer(config);
  G.enemies=[];G.bullets=[];G.enemyBullets=[];G.pickups=[];G.particles=[];G.texts=[];
  G.meteors=[];G.shocks=[];G.beams=[];G.obstacles=makeObstacles(config);
  G.camera={x:G.player.x,y:G.player.y,shake:0};G.time=0;G.kills=0;G.gemsRun=0;G.coinsRun=0;
  G.boxesOpened=0;G.missionProgress=0;G.bossSpawned=false;G.boss=null;G.spawnTimer=.4;$('bossHud').classList.add('hidden');
  G.crateUsed=false;G.reviveUsed=false;G.doubleAsked=false;$('crateBtn').classList.add('hidden');
  G.boxTimer=config.missionKind==='boxes'?5:13;G.choiceQueue=0;G.endTimer=0;G.endKind=null;
  input.keys.clear();input.mouseDown=false;
  // Keep the same joystick objects for the whole session. The pointer handlers
  // are bound once at boot, so replacing these objects would disconnect them.
  clearJoysticks();
  input.padMove={x:0,y:0};input.padAim={x:0,y:0};input.padFire=false;
  applyControlMode();
  renderSkillTray();updateHud(true);
}
function startStage(index){
  if(!canPlayStage(clamp(index,0,49))){renderMenu();renderLevels();showPanel('menu');return;}
  ensureAudio();
  const config=stageConfig(clamp(index,0,49));
  resetRun(config);
  G.preview=false;G.mode='playing';
  $('hud').classList.remove('hidden');
  showPanel(null);
  $('stageLabel').textContent=`Level ${config.world+1} · Stage ${config.stage+1} — ${config.worldName}`;
  banner(`LEVEL ${config.world+1} · STAGE ${config.stage+1}`,1.6);
  setTimeout(()=>{ if(G.mode==='playing') toast(`Mission: ${config.missionLabel}. Then defeat the boss!`,3.2); },450);
  sfx('level');
  HUB.send({type:'phase',playing:true});
}
function previewScene(){
  resetRun(stageConfig(Math.min(save.unlocked,49)));
  G.preview=true;G.mode='menu';
  const p=G.player;
  for(let i=0;i<7;i++){
    const a=i/7*TAU;
    const e=createEnemy(p.x+Math.cos(a)*rand(260,520),p.y+Math.sin(a)*rand(180,340),i%3===0?'heavy':'standard');
    e.bodyAngle=a+Math.PI;e.turretAngle=a+Math.PI;G.enemies.push(e);
  }
  for(let i=0;i<18;i++)spawnPickup(p.x+rand(-520,520),p.y+rand(-320,320),choice(['gem','gem','coin','health','box']),1);
  $('hud').classList.add('hidden');
}
function enemyTypeForStage(){
  const i=G.config.index,roll=Math.random();
  if(i>=14&&roll<.10)return 'shield';
  if(i>=10&&roll<.20)return 'sniper';
  if(i>=7&&roll<.32)return 'rusher';
  if(i>=4&&roll<.46)return 'heavy';
  if(roll<.68)return 'scout';
  return 'standard';
}
function createEnemy(x,y,type='standard',boss=false){
  const cfg=G.config;
  const stats={
    scout:{hp:.55,speed:1.45,r:19,damage:.75,score:1},
    standard:{hp:1,speed:1,r:23,damage:1,score:2},
    heavy:{hp:2.7,speed:.62,r:31,damage:1.45,score:5},
    sniper:{hp:.85,speed:.82,r:22,damage:1.25,score:4},
    rusher:{hp:.7,speed:1.72,r:20,damage:1.25,score:3},
    shield:{hp:1.45,speed:.86,r:26,damage:1.1,score:5},
    boss:{hp:1,speed:.58,r:52,damage:1.7,score:50}
  }[boss?'boss':type];
  const hp=boss?cfg.bossHp:cfg.enemyHp*stats.hp*rand(.9,1.12);
  return {
    id:enemyId++,x,y,vx:0,vy:0,r:stats.r,type:boss?'boss':type,boss,
    hp,maxHp:hp,shieldHp:type==='shield'?hp*.65:0,
    speed:(boss?58+cfg.index*.55:cfg.enemySpeed*stats.speed)*rand(.92,1.08),
    damage:(boss?cfg.bossDamage:cfg.enemyDamage)*stats.damage,
    bodyAngle:0,turretAngle:0,shootTimer:rand(.7,1.8),attackCd:0,chakraCd:0,burn:0,
    abilityTimer:rand(2.2,3.4),chargeState:0,chargeTimer:0,chargeAngle:0,flash:0,score:stats.score,
    strafe:Math.random()<.5?-1:1,wobble:rand(0,TAU)
  };
}
function spawnEnemyAroundPlayer(type){
  const p=G.player;
  const viewRadius=Math.max(560,Math.hypot(innerWidth,innerHeight)*.58);
  for(let tries=0;tries<14;tries++){
    const a=Math.random()*TAU,d=viewRadius+rand(30,190);
    const x=clamp(p.x+Math.cos(a)*d,60,ARENA.w-60);
    const y=clamp(p.y+Math.sin(a)*d,60,ARENA.h-60);
    if(Math.hypot(x-p.x,y-p.y)>430){
      const e=createEnemy(x,y,type||enemyTypeForStage());
      G.enemies.push(e);spawnParticles(x,y,10,G.config.palette.accent,120,.45,3);
      return e;
    }
  }
  const a=Math.random()*TAU;
  const e=createEnemy(clamp(p.x+Math.cos(a)*620,60,ARENA.w-60),clamp(p.y+Math.sin(a)*620,60,ARENA.h-60),type||enemyTypeForStage());
  G.enemies.push(e);return e;
}
function spawnBoss(){
  if(G.bossSpawned)return;
  G.bossSpawned=true;
  const p=G.player,a=Math.random()*TAU;
  const x=clamp(p.x+Math.cos(a)*620,100,ARENA.w-100);
  const y=clamp(p.y+Math.sin(a)*620,100,ARENA.h-100);
  const boss=createEnemy(x,y,'boss',true);
  G.boss=boss;G.enemies.push(boss);
  $('bossName').textContent=`☠ ${G.config.bossName} ☠`;
  $('bossHud').classList.remove('hidden');
  banner('⚠ BOSS INCOMING ⚠',2.1);
  toast(`${G.config.bossKind.title}: ${G.config.bossName}`,3);
  G.camera.shake=Math.max(G.camera.shake,12);
  sfx('boss');vibrate(120);
}
function spawnPickup(x,y,kind,value=1){
  const icons={gem:'◆',coin:'●',health:'✚',shield:'🛡️',rapid:'🔫',damage:'🎯',speed:'🏎️',magnet:'🧲',bomb:'💣',box:'🎁'};
  G.pickups.push({
    x:clamp(x,35,ARENA.w-35),y:clamp(y,35,ARENA.h-35),vx:rand(-35,35),vy:rand(-35,35),
    kind,value,r:kind==='box'?24:15,icon:icons[kind]||'◆',age:0,life:kind==='box'?34:26,magnetized:false,bob:rand(0,TAU)
  });
}
function spawnMysteryBox(){
  const p=G.player,a=Math.random()*TAU,d=rand(260,520);
  spawnPickup(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d,'box',1);
  toast('🎁 A mystery box appeared nearby!',2.2);sfx('box');
}
function spawnParticles(x,y,count,color,speed=180,life=.6,size=4){
  for(let i=0;i<count&&G.particles.length<650;i++){
    const a=Math.random()*TAU,s=rand(speed*.2,speed);
    G.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rand(life*.45,life),maxLife:life,color,size:rand(size*.45,size)});
  }
}
function floatingText(x,y,text,color='#fff',size=17){
  G.texts.push({x,y,text,color,size,life:1.05});
  if(G.texts.length>45)G.texts.shift();
}
function shockwave(x,y,radius,color='#ffb347'){
  G.shocks.push({x,y,r:10,maxR:radius,life:.42,maxLife:.42,color});
}

/* ---------- Skill choices ---------- */
function skillLevel(key){ return G.player?.skills[key]||0; }
function chooseSkillOptions(){
  const p=G.player;
  const pool=Object.keys(SKILLS).filter(key=>{
    if(skillLevel(key)>=SKILLS[key].max)return false;
    if(key==='annihilation'&&p.level<4)return false;
    return true;
  });
  const weighted=[];
  for(const key of pool){
    let weight=10;
    if(['magicFire','magicArrow','fireball','asteroid','chakra','doubleCurrent','magnet'].includes(key))weight=15;
    if(key==='annihilation')weight=4;
    if(skillLevel(key)>0)weight+=3;
    for(let i=0;i<weight;i++)weighted.push(key);
  }
  const picks=[];
  while(picks.length<3&&weighted.length){
    const key=choice(weighted);
    if(!picks.includes(key))picks.push(key);
    for(let i=weighted.length-1;i>=0;i--)if(weighted[i]===key)weighted.splice(i,1);
  }
  while(picks.length<3)picks.push(choice(['heal','coins','gems']));
  return picks;
}
function openSkillChoice(reason='level'){
  G.mode='choice';
  $('choiceTitle').textContent=reason==='box'?'Mystery Box: Choose a Free Skill':'Choose a Skill';
  const options=chooseSkillOptions();
  $('choiceList').innerHTML=options.map((key,i)=>{
    if(key==='heal')return `<button class="choice-card" data-choice="heal"><div class="icon">💚</div><span class="tag">Repair · Key ${i+1}</span><h3>Full Repair Kit</h3><p>Restore 60% of your maximum HP.</p></button>`;
    if(key==='coins')return `<button class="choice-card" data-choice="coins"><div class="icon">●</div><span class="tag">Reward · Key ${i+1}</span><h3>Coin Jackpot</h3><p>Gain 90 coins for garage upgrades.</p></button>`;
    if(key==='gems')return `<button class="choice-card" data-choice="gems"><div class="icon">◆</div><span class="tag">Reward · Key ${i+1}</span><h3>Gem Jackpot</h3><p>Gain 35 gems and bonus experience.</p></button>`;
    const s=SKILLS[key],lvl=skillLevel(key);
    return `<button class="choice-card" data-choice="${key}"><div class="icon">${s.icon}</div>
      <span class="tag">${s.tag} · Key ${i+1}</span><h3>${s.name}</h3>
      <p>${s.desc}</p><p><b>${lvl?`Level ${lvl} → ${lvl+1}`:'New skill unlock!'}</b></p></button>`;
  }).join('');
  showPanel('choice');sfx('level');vibrate(45);
  document.querySelectorAll('[data-choice]').forEach(btn=>{
    btn.addEventListener('click',()=>applyChoice(btn.dataset.choice));
  });
}
function applyChoice(key){
  const p=G.player;
  if(key==='heal'){p.hp=Math.min(p.maxHp,p.hp+p.maxHp*.6);toast('💚 Tank repaired!');}
  else if(key==='coins'){save.coins+=90;G.coinsRun+=90;toast('● +90 coins!');}
  else if(key==='gems'){save.gems+=35;G.gemsRun+=35;gainXp(18,true);toast('◆ +35 gems!');}
  else{
    p.skills[key]=(p.skills[key]||0)+1;
    if(!(key in p.timers))p.timers[key]=.25;
    if(key==='damage')p.damageMul*=1.18;
    if(key==='rapid')p.fireRate*=1.14;
    if(key==='multishot')p.multishot+=1;
    if(key==='pierce')p.pierce+=1;
    if(key==='speed')p.speed*=1.10;
    if(key==='hull'){p.maxHp+=25;p.hp=Math.min(p.maxHp,p.hp+35);}
    if(key==='armor')p.armor=Math.min(.55,p.armor+.08);
    if(key==='regen')p.regen+=1.15;
    if(key==='crit')p.crit=Math.min(.65,p.crit+.08);
    if(key==='magnet')p.magnetRadius+=48;
    toast(`${SKILLS[key].icon} ${SKILLS[key].name} Lv.${p.skills[key]}!`);
    spawnParticles(p.x,p.y,34,'#ffd166',240,.8,5);
  }
  persist();renderSkillTray();updateHud(true);
  if(G.choiceQueue>0){
    G.choiceQueue--;
    openSkillChoice('level');
  }else{
    G.mode='playing';showPanel(null);
  }
}
function gainXp(amount,allowChoice=true){
  const p=G.player;p.xp+=amount;
  while(p.xp>=p.xpNext){
    p.xp-=p.xpNext;p.level++;p.xpNext=Math.round(9+p.level*6.5);
    if(allowChoice){
      if(G.mode==='playing')openSkillChoice('level');
      else G.choiceQueue++;
    }
  }
}
function renderSkillTray(){
  if(!G.player){$('skillTray').innerHTML='';return;}
  const entries=Object.entries(G.player.skills).filter(([,lvl])=>lvl>0);
  $('skillTray').innerHTML=entries.slice(0,10).map(([key,lvl])=>
    `<div class="skill-chip" title="${SKILLS[key].name}">${SKILLS[key].icon}<small>Lv.${lvl}</small></div>`).join('');
}

/* ---------- Combat ---------- */
function nearestEnemy(x,y,maxDistance=Infinity,includeBoss=true){
  let best=null,bestD=maxDistance*maxDistance;
  for(const e of G.enemies){
    if(e.dead||(!includeBoss&&e.boss))continue;
    const d=(e.x-x)**2+(e.y-y)**2;
    if(d<bestD){bestD=d;best=e;}
  }
  return best;
}
function explodeAt(x,y,radius,damage,hostile=false){
  shockwave(x,y,radius,hostile?'#ff5252':'#ffb347');
  spawnParticles(x,y,hostile?22:34,hostile?'#ff7043':'#ffb347',330,.65,6);
  G.camera.shake=Math.max(G.camera.shake,hostile?7:5);
  sfx('explosion');
  if(hostile){
    if(Math.hypot(G.player.x-x,G.player.y-y)<radius+G.player.r*.45)damagePlayer(damage);
  }else{
    for(const e of [...G.enemies]){
      const d=Math.hypot(e.x-x,e.y-y);
      if(d<radius+e.r)damageEnemy(e,damage*(1-clamp(d/(radius+e.r),0,.65)));
    }
  }
}
function damageEnemy(e,amount,crit=false){
  if(!e||e.dead)return;
  let remaining=amount;
  if(e.shieldHp>0){
    const absorbed=Math.min(e.shieldHp,remaining);
    e.shieldHp-=absorbed;remaining-=absorbed;
    spawnParticles(e.x,e.y,5,'#8be9ff',150,.35,3);
  }
  e.hp-=remaining;e.flash=.09;
  if(crit||amount>=85)floatingText(e.x,e.y-e.r-8,`${crit?'CRIT ':''}${Math.round(amount)}`,crit?'#ffd166':'#ffffff',crit?20:15);
  if(e.hp<=0)killEnemy(e);
  else if(Math.random()<.35)sfx('hit');
}
function killEnemy(e){
  if(e.dead)return;
  e.dead=true;G.kills++;save.totalKills++;
  spawnParticles(e.x,e.y,e.boss?90:28,e.boss?'#ffd166':'#ff8a3d',e.boss?430:290,e.boss?1.1:.7,e.boss?7:5);
  shockwave(e.x,e.y,e.boss?230:82,e.boss?'#ffd166':'#ff8a3d');
  sfx('explosion');vibrate(e.boss?160:28);
  if(e.boss){
    const bonusCoins=90+G.config.index*9,bonusGems=24+G.config.index*2;
    save.coins+=bonusCoins;save.gems+=bonusGems;G.coinsRun+=bonusCoins;G.gemsRun+=bonusGems;
    floatingText(e.x,e.y-70,`BOSS DEFEATED! +${bonusCoins} coins`, '#ffd166',24);
    G.boss=null;$('bossHud').classList.add('hidden');
    persist();startEnd('win');
    return;
  }
  const gemValue=e.type==='heavy'||e.type==='shield'?randi(3,5):randi(1,3);
  spawnPickup(e.x+rand(-14,14),e.y+rand(-14,14),'gem',gemValue);
  if(Math.random()<.58)spawnPickup(e.x+rand(-24,24),e.y+rand(-24,24),'coin',randi(2,6)+Math.floor(G.config.index/8));
  const dropRoll=Math.random();
  if(dropRoll<.045)spawnPickup(e.x,e.y,'health',1);
  else if(dropRoll<.075)spawnPickup(e.x,e.y,'shield',1);
  else if(dropRoll<.105)spawnPickup(e.x,e.y,choice(['rapid','damage','speed']),1);
  else if(dropRoll<.125)spawnPickup(e.x,e.y,'magnet',1);
  else if(dropRoll<.14)spawnPickup(e.x,e.y,'bomb',1);
  else if(dropRoll<.152)spawnPickup(e.x,e.y,'box',1);
}
function damagePlayer(amount){
  const p=G.player;
  if(G.mode!=='playing'||p.invuln>0)return;
  let remaining=amount*(1-p.armor);
  if(p.shield>0){
    const absorbed=Math.min(p.shield,remaining);
    p.shield-=absorbed;remaining-=absorbed;
    spawnParticles(p.x,p.y,10,'#8be9ff',180,.4,4);
  }
  if(remaining>0){
    p.hp-=remaining;p.invuln=.28;G.camera.shake=Math.max(G.camera.shake,7);
    spawnParticles(p.x,p.y,14,'#ff5252',220,.5,5);sfx('hurt');vibrate(55);
    floatingText(p.x,p.y-42,`-${Math.round(remaining)}`,'#ff8b8b',17);
  }
  if(p.hp<=0){
    p.hp=0;spawnParticles(p.x,p.y,90,'#ffb347',430,1.1,7);sfx('explosion');vibrate(220);
    // Games Hub: once a stage, a right maths answer brings the tank back (Second chance).
    if(HUB.inHub&&!G.reviveUsed){
      G.reviveUsed=true;G.mode='offer';
      offer('Second chance?','Answer one maths question right and your tank comes back with half its HP.','🔧 Answer for a second chance','revive').then(right=>{
        if(right){
          p.hp=Math.round(p.maxHp*.5);p.invuln=2.5;G.enemyBullets=[];
          shockwave(p.x,p.y,260,'#8dff57');spawnParticles(p.x,p.y,40,'#8dff57',260,.8,5);
          for(const e of G.enemies)if(!e.dead&&!e.boss&&dist(e,p)<220){const a=Math.atan2(e.y-p.y,e.x-p.x);e.x+=Math.cos(a)*160;e.y+=Math.sin(a)*160;}
          G.mode='playing';showPanel(null);toast('🔧 Back in action!',2);updateHud(true);
        }else{G.mode='playing';showPanel(null);startEnd('lose');}
      });
      updateHud(true);
      return;
    }
    startEnd('lose');
  }
  updateHud(true);
}
function playerBullet(angle,options={}){
  const p=G.player;
  const crit=Math.random()<p.crit;
  G.bullets.push({
    x:p.x+Math.cos(angle)*(p.r+12),y:p.y+Math.sin(angle)*(p.r+12),
    vx:Math.cos(angle)*(options.speed||p.bulletSpeed),vy:Math.sin(angle)*(options.speed||p.bulletSpeed),
    r:options.r||6,damage:(options.damage||p.baseDamage*p.damageMul*(p.buffs.damage>0?1.55:1))*(crit?2:1),
    crit,pierce:options.pierce??p.pierce,kind:options.kind||'shell',life:options.life||1.35,
    explosive:options.explosive||0,homing:options.homing||null,hitIds:new Set()
  });
}
function firePlayer(){
  const p=G.player;
  const count=p.multishot;
  for(let i=0;i<count;i++){
    const offset=count===1?0:(i-(count-1)/2)*.11;
    playerBullet(p.turretAngle+offset);
  }
  spawnParticles(p.x+Math.cos(p.turretAngle)*42,p.y+Math.sin(p.turretAngle)*42,3,'#ffd166',130,.18,3);
  sfx('shoot');
}
function enemyShoot(e,angle,speed=330,damageMul=1,r=6){
  G.enemyBullets.push({
    x:e.x+Math.cos(angle)*(e.r+10),y:e.y+Math.sin(angle)*(e.r+10),
    vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,r,
    damage:e.damage*damageMul,life:2.4
  });
  sfx('enemyShoot');
}
function chainLightning(level){
  const p=G.player;
  let current=nearestEnemy(p.x,p.y,560);
  if(!current)return;
  const hit=new Set();let from={x:p.x,y:p.y};
  const count=1+level; // Lv.1 = Double Current: 2 enemies
  for(let i=0;i<count&&current;i++){
    G.beams.push({x1:from.x,y1:from.y,x2:current.x,y2:current.y,life:.22});
    spawnParticles(current.x,current.y,12,'#8be9ff',230,.4,4);
    hit.add(current.id);
    damageEnemy(current,(24+level*13)*(1+G.config.world*.12));
    from=current;
    let next=null,best=330*330;
    for(const e of G.enemies){
      if(e.dead||hit.has(e.id))continue;
      const d=dist2(from,e);
      if(d<best){best=d;next=e;}
    }
    current=next;
  }
  sfx('lightning');
}
function triggerAnnihilation(level){
  const p=G.player;
  banner('🌟 CLEAR THE FIELD! 🌟',1.5);
  shockwave(p.x,p.y,820,'#e879f9');
  spawnParticles(p.x,p.y,90,'#e879f9',520,1,6);
  for(const e of [...G.enemies]){
    if(e.dead)continue;
    if(e.boss){
      floatingText(e.x,e.y-e.r-24,'HALF BOSS HP TAKEN!','#e879f9',22);
      damageEnemy(e,e.maxHp*.5,true);
    }else if(Math.hypot(e.x-p.x,e.y-p.y)<900){
      damageEnemy(e,999999,true);
    }
  }
  G.camera.shake=18;sfx('explosion');vibrate(180);
}
function updateSkills(dt){
  const p=G.player;
  for(const key of Object.keys(p.timers))p.timers[key]-=dt;

  const fire=skillLevel('magicFire');
  if(fire){
    p.auraTick-=dt;
    const radius=92+fire*19;
    if(Math.random()<.65){
      const a=Math.random()*TAU;
      spawnParticles(p.x+Math.cos(a)*radius,p.y+Math.sin(a)*radius,2,'#ff7b39',55,.45,5);
    }
    if(p.auraTick<=0){
      p.auraTick=.25;
      for(const e of [...G.enemies])if(!e.dead&&Math.hypot(e.x-p.x,e.y-p.y)<radius+e.r)
        damageEnemy(e,(11+fire*7)*(1+G.config.world*.1)*.25);
    }
  }

  const arrow=skillLevel('magicArrow');
  if(arrow&&p.timers.magicArrow<=0){
    const target=nearestEnemy(p.x,p.y,760);
    if(target){
      p.timers.magicArrow=Math.max(1.05,2.8-arrow*.34);
      for(let i=0;i<arrow;i++){
        const a=Math.atan2(target.y-p.y,target.x-p.x)+(i-(arrow-1)/2)*.22;
        playerBullet(a,{kind:'arrow',speed:520,r:7,damage:(24+arrow*9)*(1+G.config.world*.12),life:2.4,homing:target,pierce:0});
      }
      tone(980,.12,'triangle',.035,260);
    }else p.timers.magicArrow=.25;
  }

  const fireball=skillLevel('fireball');
  if(fireball&&p.timers.fireball<=0){
    const target=nearestEnemy(p.x,p.y,760);
    if(target){
      p.timers.fireball=Math.max(2.1,4.6-fireball*.45);
      const a=Math.atan2(target.y-p.y,target.x-p.x);
      playerBullet(a,{kind:'fireball',speed:470,r:13,damage:(52+fireball*24)*(1+G.config.world*.13),life:1.8,explosive:92+fireball*13,pierce:0});
      tone(220,.25,'sawtooth',.045,180);
    }else p.timers.fireball=.25;
  }

  const asteroid=skillLevel('asteroid');
  if(asteroid&&p.timers.asteroid<=0){
    p.timers.asteroid=Math.max(3.2,7-asteroid*.65);
    const targets=[...G.enemies].filter(e=>!e.dead).sort(()=>Math.random()-.5).slice(0,2+asteroid);
    if(!targets.length)targets.push({x:p.x+rand(-260,260),y:p.y+rand(-260,260)});
    for(const t of targets)G.meteors.push({x:t.x+rand(-35,35),y:t.y+rand(-35,35),timer:rand(.65,.95),radius:82+asteroid*10,damage:(48+asteroid*22)*(1+G.config.world*.13),hostile:false});
    toast('🌠 Asteroid Attack!',1.15);
  }

  const chakra=skillLevel('chakra');
  if(chakra){
    p.chakraAngle+=dt*(2.1+chakra*.18);
    const orbs=2+chakra,radius=76+chakra*7;
    for(let i=0;i<orbs;i++){
      const a=p.chakraAngle+i/orbs*TAU;
      const ox=p.x+Math.cos(a)*radius,oy=p.y+Math.sin(a)*radius;
      for(const e of [...G.enemies]){
        if(!e.dead&&e.chakraCd<=0&&Math.hypot(e.x-ox,e.y-oy)<e.r+24){
          e.chakraCd=.42;damageEnemy(e,(19+chakra*9)*(1+G.config.world*.11));
          spawnParticles(ox,oy,8,'#c084fc',190,.35,4);
        }
      }
    }
  }

  const current=skillLevel('doubleCurrent');
  if(current&&p.timers.doubleCurrent<=0){
    if(nearestEnemy(p.x,p.y,560)){
      p.timers.doubleCurrent=Math.max(1.7,4.2-current*.45);
      chainLightning(current);
    }else p.timers.doubleCurrent=.25;
  }

  const magnet=skillLevel('magnet');
  if(magnet&&p.timers.magnet<=0){
    p.timers.magnet=Math.max(4.5,9-magnet*.8);
    for(const item of G.pickups)item.magnetized=true;
    shockwave(p.x,p.y,260+magnet*35,'#8be9ff');
    toast('🧲 Magnet pulled every drop!',1.2);
  }

  const annihilation=skillLevel('annihilation');
  if(annihilation&&p.timers.annihilation<=0){
    const normalNear=G.enemies.filter(e=>!e.dead&&!e.boss&&Math.hypot(e.x-p.x,e.y-p.y)<900).length;
    const bossReady=G.boss&&!G.boss.dead&&G.boss.age>6&&G.boss.hp>G.boss.maxHp*.32;
    if(normalNear>=10||bossReady){
      p.timers.annihilation=Math.max(34,62-annihilation*9);
      triggerAnnihilation(annihilation);
    }else p.timers.annihilation=.5;
  }
}
function collectPickup(item){
  const p=G.player;
  if(item.kind==='gem'){
    G.gemsRun+=item.value;save.gems+=item.value;gainXp(item.value);sfx('pickup');
    floatingText(p.x,p.y-38,`◆ +${item.value}`,'#8be9ff',15);
  }else if(item.kind==='coin'){
    G.coinsRun+=item.value;save.coins+=item.value;sfx('coin');
    floatingText(p.x,p.y-38,`● +${item.value}`,'#ffd166',15);
  }else if(item.kind==='health'){
    p.hp=Math.min(p.maxHp,p.hp+34);toast('✚ +34 HP repaired');sfx('pickup');
  }else if(item.kind==='shield'){
    p.shield=Math.max(p.shield,55+G.config.index*2);toast('🛡️ Energy shield active!');sfx('pickup');
  }else if(item.kind==='rapid'){
    p.buffs.rapid=10;toast('🔫 Rapid fire for 10 seconds!');sfx('pickup');
  }else if(item.kind==='damage'){
    p.buffs.damage=10;toast('🎯 Damage boost for 10 seconds!');sfx('pickup');
  }else if(item.kind==='speed'){
    p.buffs.speed=9;toast('🏎️ Turbo speed for 9 seconds!');sfx('pickup');
  }else if(item.kind==='magnet'){
    for(const drop of G.pickups)drop.magnetized=true;
    toast('🧲 Magnet! Every drop is coming to you.');sfx('pickup');
  }else if(item.kind==='bomb'){
    banner('💣 MEGA BOMB 💣',1.2);
    for(const e of [...G.enemies]){
      if(e.boss)damageEnemy(e,e.maxHp*.09,true);
      else if(Math.hypot(e.x-p.x,e.y-p.y)<760)damageEnemy(e,999999,true);
    }
    shockwave(p.x,p.y,760,'#ffd166');G.camera.shake=16;sfx('explosion');vibrate(140);
  }else if(item.kind==='box'){
    G.boxesOpened++;mysteryReward();
  }
  persist();updateHud(true);
}
function mysteryReward(){
  const p=G.player,roll=Math.random();
  sfx('box');vibrate(70);
  spawnParticles(p.x,p.y,42,'#ffd166',300,.85,6);
  if(roll<.20){
    const coins=randi(55,120)+G.config.index*4;
    save.coins+=coins;G.coinsRun+=coins;toast(`🎁 Mystery Box: +${coins} coins!`,3);
  }else if(roll<.38){
    const gems=randi(18,34);
    save.gems+=gems;G.gemsRun+=gems;gainXp(gems);toast(`🎁 Mystery Box: +${gems} gems!`,3);
  }else if(roll<.54){
    p.hp=Math.min(p.maxHp,p.hp+p.maxHp*.45);p.shield=Math.max(p.shield,70);
    toast('🎁 Mystery Box: Big repair + shield!',3);
  }else if(roll<.70){
    p.buffs.rapid=14;p.buffs.damage=14;p.buffs.speed=10;
    toast('🎁 Mystery Box: POWER SURGE! Rapid + damage + speed!',3.4);
  }else if(roll<.84){
    toast('🎁 Mystery Box: Free skill choice!',2.6);
    setTimeout(()=>{
      if(G.mode==='playing')openSkillChoice('box');
      else if(G.mode==='choice')G.choiceQueue++;
    },250);
  }else{
    banner('🎁 MYSTERY BOMB 🎁',1.2);
    for(const e of [...G.enemies]){
      if(e.boss)damageEnemy(e,e.maxHp*.07,true);
      else if(Math.hypot(e.x-p.x,e.y-p.y)<680)damageEnemy(e,999999,true);
    }
    shockwave(p.x,p.y,680,'#e879f9');
  }
  persist();
}

/* ---------- Main update ---------- */
function collideObstacles(entity){
  for(const o of G.obstacles){
    const dx=entity.x-o.x,dy=entity.y-o.y,d=Math.hypot(dx,dy),min=o.r*.82+entity.r;
    if(d>0&&d<min){
      entity.x=o.x+dx/d*min;entity.y=o.y+dy/d*min;
    }
  }
  entity.x=clamp(entity.x,entity.r+18,ARENA.w-entity.r-18);
  entity.y=clamp(entity.y,entity.r+18,ARENA.h-entity.r-18);
}
function bossAbility(e){
  const p=G.player,kind=G.config.stage,phase=e.hp<e.maxHp*.35?1:0;
  const angle=Math.atan2(p.y-e.y,p.x-e.x);
  const radial=(count,speed=265)=>{
    const offset=G.time*1.7;
    for(let i=0;i<count;i++)enemyShoot(e,offset+i/count*TAU,speed,.72,6);
  };
  const spread=(count=5)=>{
    for(let i=0;i<count;i++)enemyShoot(e,angle+(i-(count-1)/2)*.16,360,1,7);
  };
  const summon=(count=4)=>{
    for(let i=0;i<count&&G.enemies.length<42;i++){
      const a=Math.random()*TAU;
      const minion=createEnemy(clamp(e.x+Math.cos(a)*120,60,ARENA.w-60),clamp(e.y+Math.sin(a)*120,60,ARENA.h-60),choice(['scout','standard','rusher']));
      G.enemies.push(minion);spawnParticles(minion.x,minion.y,12,'#e879f9',160,.5,4);
    }
    toast('☠ The boss summoned more tanks!',1.8);
  };
  const meteors=()=>{
    for(let i=0;i<4+phase*2;i++)G.meteors.push({x:p.x+rand(-190,190),y:p.y+rand(-190,190),timer:rand(.75,1.05),radius:92,damage:e.damage*1.25,hostile:true});
    toast('☄️ Boss artillery! Move away from red circles!',1.8);
  };
  const charge=()=>{e.chargeState=1;e.chargeTimer=.55;e.chargeAngle=angle;toast('⚠ Boss is charging!',1.2);};
  if(kind===0){ if(Math.random()<.68)charge();else radial(14+phase*6); }
  else if(kind===1){ meteors();spread(5+phase*2); }
  else if(kind===2){ summon(4+phase*2);spread(3+phase*2); }
  else if(kind===3){ radial(20+phase*8,250+phase*35); }
  else{
    const roll=Math.random();
    if(roll<.25)charge();else if(roll<.5)radial(22+phase*8);else if(roll<.75)summon(5);else meteors();
    spread(5);
  }
  e.abilityTimer=(phase?2.35:3.15)-G.config.world*.06;
}
function padAxisPair(pad,a,b,deadzone){
  let x=pad.axes[a]||0,y=pad.axes[b]||0;
  const len=Math.hypot(x,y);
  if(len<deadzone)return{x:0,y:0};
  const scaled=Math.min(1,(len-deadzone)/(1-deadzone));
  return{x:x/len*scaled,y:y/len*scaled};
}
function pollGamepad(){
  input.padMove={x:0,y:0};input.padAim={x:0,y:0};input.padFire=false;
  let pads=[];
  try{pads=navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean):[];}catch(e){pads=[];}
  const pad=pads.find(p=>p.connected!==false);
  input.padConnected=!!pad;
  if(!pad)return;
  input.padName=pad.id||'Gamepad';
  const pressed=i=>!!(pad.buttons[i]&&(pad.buttons[i].pressed||pad.buttons[i].value>.35));
  const edge=i=>{const now=pressed(i),was=!!input.padButtons[i];input.padButtons[i]=now;return now&&!was;};
  input.padMove=padAxisPair(pad,0,1,.16);
  if(pressed(14))input.padMove.x-=1;
  if(pressed(15))input.padMove.x+=1;
  if(pressed(12))input.padMove.y-=1;
  if(pressed(13))input.padMove.y+=1;
  input.padAim=padAxisPair(pad,2,3,.18);
  input.padFire=pressed(7)||pressed(5);
  const active=Math.hypot(input.padMove.x,input.padMove.y)>.05||Math.hypot(input.padAim.x,input.padAim.y)>.05||pad.buttons.some(b=>b&&(b.pressed||b.value>.35));
  if(active){input.lastPadAt=performance.now();ensureAudio();}
  if(save.settings.controlMode==='auto')applyControlMode();
  const settingsOpen=!$('settingsPanel').classList.contains('hidden');
  if(edge(9)&&!settingsOpen){
    if(G.mode==='playing')pauseGame();
    else if(G.mode==='paused')resumeGame();
  }
  if(G.mode==='choice'){
    const choices=[edge(0),edge(1),edge(2)];
    const index=choices.findIndex(Boolean);
    if(index>=0){
      const btn=document.querySelectorAll('[data-choice]')[index];
      if(btn)btn.click();
    }
  }else{
    edge(0);edge(1);edge(2);
  }
}
function updateEffects(dt){
  for(const p of G.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.pow(.12,dt);p.vy*=Math.pow(.12,dt);p.life-=dt;}
  G.particles=G.particles.filter(p=>p.life>0);
  for(const t of G.texts){t.y-=42*dt;t.life-=dt;}
  G.texts=G.texts.filter(t=>t.life>0);
  for(const s of G.shocks){s.life-=dt;s.r=lerp(s.maxR,10,Math.max(0,s.life/s.maxLife));}
  G.shocks=G.shocks.filter(s=>s.life>0);
  for(const b of G.beams)b.life-=dt;
  G.beams=G.beams.filter(b=>b.life>0);
}
function update(dt){
  if(G.mode==='ending'){
    updateEffects(dt);updateCamera(dt);
    G.endTimer-=dt;
    if(G.endTimer<=0)showResult(G.endKind==='win');
    return;
  }
  if(G.mode!=='playing')return;
  const p=G.player,cfg=G.config;
  G.time+=dt;
  if(HUB.inHub&&!G.crateUsed&&G.time>=CRATE_AFTER&&$('crateBtn').classList.contains('hidden'))$('crateBtn').classList.remove('hidden');

  // Mission progress and boss trigger
  if(cfg.missionKind==='kills')G.missionProgress=G.kills;
  else if(cfg.missionKind==='gems')G.missionProgress=G.gemsRun;
  else if(cfg.missionKind==='survive')G.missionProgress=Math.floor(G.time);
  else if(cfg.missionKind==='boxes')G.missionProgress=G.boxesOpened;
  else if(cfg.missionKind==='coins')G.missionProgress=G.coinsRun;
  if(!G.bossSpawned&&G.missionProgress>=cfg.missionTarget)spawnBoss();

  if(!G.bossSpawned){
    G.spawnTimer-=dt;
    if(G.spawnTimer<=0&&G.enemies.length<cfg.maxAlive){
      spawnEnemyAroundPlayer();
      if(cfg.index>=18&&Math.random()<.35)spawnEnemyAroundPlayer();
      G.spawnTimer=cfg.spawnInterval*rand(.75,1.2);
    }
  }
  G.boxTimer-=dt;
  if(G.boxTimer<=0){
    spawnMysteryBox();
    G.boxTimer=cfg.missionKind==='boxes'?rand(14,19):rand(22,30);
  }

  // Player movement
  const controlMode=effectiveControlMode();
  let mx=0,my=0;
  if(controlMode==='fixed'||controlMode==='dynamic'){mx=input.moveJoy.x;my=input.moveJoy.y;}
  else if(controlMode==='controller'){mx=input.padMove.x;my=input.padMove.y;}
  else{
    if(input.keys.has('a')||input.keys.has('arrowleft'))mx-=1;
    if(input.keys.has('d')||input.keys.has('arrowright'))mx+=1;
    if(input.keys.has('w')||input.keys.has('arrowup'))my-=1;
    if(input.keys.has('s')||input.keys.has('arrowdown'))my+=1;
  }
  const moveLen=Math.hypot(mx,my);
  if(moveLen>1){mx/=moveLen;my/=moveLen;}
  const speed=p.speed*(p.buffs.speed>0?1.38:1);
  p.vx=lerp(p.vx,mx*speed,1-Math.pow(.0001,dt));
  p.vy=lerp(p.vy,my*speed,1-Math.pow(.0001,dt));
  p.x+=p.vx*dt;p.y+=p.vy*dt;collideObstacles(p);
  if(moveLen>.12)p.bodyAngle=angleLerp(p.bodyAngle,Math.atan2(my,mx),1-Math.pow(.00001,dt));

  // Player aim and firing
  const nearest=nearestEnemy(p.x,p.y,900);
  let firing=false;
  if((controlMode==='fixed'||controlMode==='dynamic')&&input.aimJoy.active&&Math.hypot(input.aimJoy.x,input.aimJoy.y)>.22){
    p.turretAngle=Math.atan2(input.aimJoy.y,input.aimJoy.x);firing=true;
  }else if(controlMode==='controller'&&Math.hypot(input.padAim.x,input.padAim.y)>.18){
    p.turretAngle=Math.atan2(input.padAim.y,input.padAim.x);firing=true;
  }else if(controlMode==='controller'&&input.padFire&&nearest){
    p.turretAngle=Math.atan2(nearest.y-p.y,nearest.x-p.x);firing=true;
  }else if(controlMode==='pc'&&input.keys.has(' ')&&nearest){
    p.turretAngle=Math.atan2(nearest.y-p.y,nearest.x-p.x);firing=true;
  }else if(controlMode==='pc'&&input.mouseSeen){
    const worldMouse=screenToWorld(input.mouseX,input.mouseY);
    p.turretAngle=Math.atan2(worldMouse.y-p.y,worldMouse.x-p.x);
    firing=input.mouseDown||(save.settings.autoFire&&nearest&&dist(p,nearest)<690);
  }else if(nearest){
    p.turretAngle=Math.atan2(nearest.y-p.y,nearest.x-p.x);
    firing=save.settings.autoFire&&dist(p,nearest)<690;
  }
  p.fireCd-=dt;
  if(firing&&p.fireCd<=0){
    firePlayer();
    p.fireCd=1/(p.fireRate*(p.buffs.rapid>0?1.75:1));
  }

  p.invuln=Math.max(0,p.invuln-dt);
  for(const key of Object.keys(p.buffs))p.buffs[key]=Math.max(0,p.buffs[key]-dt);
  if(p.regen>0)p.hp=Math.min(p.maxHp,p.hp+p.regen*dt);
  updateSkills(dt);
  if(G.mode!=='playing')return; // a skill may have ended the stage

  // Enemies
  for(const e of [...G.enemies]){
    if(e.dead)continue;
    e.age=(e.age||0)+dt;e.flash=Math.max(0,e.flash-dt);
    e.attackCd=Math.max(0,e.attackCd-dt);e.chakraCd=Math.max(0,e.chakraCd-dt);
    const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1,angle=Math.atan2(dy,dx);
    e.turretAngle=angleLerp(e.turretAngle,angle,1-Math.pow(.001,dt));

    if(e.boss&&e.chargeState>0){
      e.chargeTimer-=dt;
      if(e.chargeState===1){
        e.bodyAngle=e.chargeAngle;
        if(Math.random()<.7)spawnParticles(e.x,e.y,2,'#ffd166',80,.3,5);
        if(e.chargeTimer<=0){e.chargeState=2;e.chargeTimer=.58;sfx('boss');}
      }else{
        e.x+=Math.cos(e.chargeAngle)*540*dt;e.y+=Math.sin(e.chargeAngle)*540*dt;
        spawnParticles(e.x,e.y,3,'#ffb347',120,.35,6);
        if(e.chargeTimer<=0)e.chargeState=0;
      }
    }else{
      let desired=e.boss?(G.config.stage===1?330:175):e.type==='sniper'?350:e.type==='heavy'?205:e.type==='shield'?155:0;
      let move=0;
      if(d>desired+28)move=1;
      else if(desired&&d<desired-55)move=-.72;
      const strafe=(e.type==='sniper'||e.boss)?Math.sin(G.time*1.3+e.wobble)*.42:Math.sin(G.time*2+e.wobble)*.16;
      let vx=(Math.cos(angle)*move+Math.cos(angle+Math.PI/2)*strafe)*e.speed;
      let vy=(Math.sin(angle)*move+Math.sin(angle+Math.PI/2)*strafe)*e.speed;
      // Separation so tanks do not stack into one blob.
      for(const other of G.enemies){
        if(other===e||other.dead)continue;
        const ox=e.x-other.x,oy=e.y-other.y,od=Math.hypot(ox,oy);
        if(od>0&&od<e.r+other.r+8){vx+=ox/od*95;vy+=oy/od*95;}
      }
      e.vx=lerp(e.vx,vx,1-Math.pow(.001,dt));e.vy=lerp(e.vy,vy,1-Math.pow(.001,dt));
      e.x+=e.vx*dt;e.y+=e.vy*dt;
      if(Math.hypot(e.vx,e.vy)>8)e.bodyAngle=angleLerp(e.bodyAngle,Math.atan2(e.vy,e.vx),1-Math.pow(.0001,dt));
    }
    collideObstacles(e);

    if(e.type==='rusher'&&d<62){
      e.dead=true;explodeAt(e.x,e.y,92,e.damage*1.5,true);continue;
    }
    if(d<e.r+p.r+3&&e.attackCd<=0){
      e.attackCd=.85;damagePlayer(e.damage*(e.chargeState===2?1.8:1));
      e.x-=Math.cos(angle)*24;e.y-=Math.sin(angle)*24;
      if(G.mode!=='playing')return;
    }

    e.shootTimer-=dt;
    if(e.boss){
      e.abilityTimer-=dt;
      if(e.abilityTimer<=0&&e.chargeState===0)bossAbility(e);
      if(e.shootTimer<=0&&d<680){
        e.shootTimer=(e.hp<e.maxHp*.35?1.05:1.45)*G.config.enemyReload;
        for(let i=-1;i<=1;i++)enemyShoot(e,angle+i*.13,355,1,7);
      }
    }else if(e.shootTimer<=0){
      if(e.type==='sniper'&&d<740){enemyShoot(e,angle,610,1.35,6);e.shootTimer=rand(2.1,2.8);}
      else if(e.type==='heavy'&&d<560){for(let i=-1;i<=1;i++)enemyShoot(e,angle+i*.17,320,1,7);e.shootTimer=rand(1.8,2.5);}
      else if(e.type==='shield'&&d<520){enemyShoot(e,angle-.09,350,1,6);enemyShoot(e,angle+.09,350,1,6);e.shootTimer=rand(1.7,2.4);}
      else if((e.type==='standard'||e.type==='scout')&&d<500){enemyShoot(e,angle+rand(-G.config.enemyAim,G.config.enemyAim),345,1,6);e.shootTimer=rand(1.5,2.4)*G.config.enemyReload;}
      else e.shootTimer=.35;
    }
  }
  G.enemies=G.enemies.filter(e=>!e.dead);

  // Player bullets
  for(const b of G.bullets){
    b.life-=dt;
    if(b.kind==='arrow'){
      if(!b.homing||b.homing.dead)b.homing=nearestEnemy(b.x,b.y,620);
      if(b.homing){
        const desired=Math.atan2(b.homing.y-b.y,b.homing.x-b.x);
        const current=Math.atan2(b.vy,b.vx),turned=angleLerp(current,desired,1-Math.pow(.000001,dt));
        const speed=Math.hypot(b.vx,b.vy);
        b.vx=Math.cos(turned)*speed;b.vy=Math.sin(turned)*speed;
      }
      spawnParticles(b.x,b.y,1,'#c084fc',25,.3,3);
    }
    if(b.kind==='fireball')spawnParticles(b.x,b.y,2,'#ff7b39',45,.35,6);
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    for(const e of [...G.enemies]){
      if(e.dead||b.hitIds.has(e.id))continue;
      if(Math.hypot(e.x-b.x,e.y-b.y)<e.r+b.r){
        b.hitIds.add(e.id);
        if(b.explosive){explodeAt(b.x,b.y,b.explosive,b.damage,false);b.life=0;}
        else{
          damageEnemy(e,b.damage,b.crit);
          if(b.pierce>0)b.pierce--;else b.life=0;
        }
        break;
      }
    }
    if(b.life<=0&&b.explosive&&b.kind==='fireball'&&!b.exploded){b.exploded=true;explodeAt(b.x,b.y,b.explosive,b.damage,false);}
  }
  G.bullets=G.bullets.filter(b=>b.life>0&&b.x>-80&&b.x<ARENA.w+80&&b.y>-80&&b.y<ARENA.h+80);
  G.enemies=G.enemies.filter(e=>!e.dead);

  // Enemy bullets
  for(const b of G.enemyBullets){
    b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(Math.hypot(p.x-b.x,p.y-b.y)<p.r+b.r){
      b.life=0;damagePlayer(b.damage);
      if(G.mode!=='playing')return;
    }
  }
  G.enemyBullets=G.enemyBullets.filter(b=>b.life>0);

  // Meteors / asteroids / boss artillery
  for(const m of G.meteors){
    m.timer-=dt;
    if(m.timer<=0&&!m.done){m.done=true;explodeAt(m.x,m.y,m.radius,m.damage,m.hostile);}
  }
  G.meteors=G.meteors.filter(m=>!m.done);
  if(G.mode!=='playing')return;

  // Pickups
  for(const item of G.pickups){
    item.age+=dt;
    const d=Math.hypot(p.x-item.x,p.y-item.y);
    if(item.magnetized||d<p.magnetRadius){
      const a=Math.atan2(p.y-item.y,p.x-item.x),pull=item.magnetized?760:520;
      item.vx=lerp(item.vx,Math.cos(a)*pull,1-Math.pow(.000001,dt));
      item.vy=lerp(item.vy,Math.sin(a)*pull,1-Math.pow(.000001,dt));
    }else{
      item.vx*=Math.pow(.02,dt);item.vy*=Math.pow(.02,dt);
    }
    item.x+=item.vx*dt;item.y+=item.vy*dt;
    if(d<p.r+item.r+8){item.collected=true;collectPickup(item);if(G.mode!=='playing')return;}
  }
  G.pickups=G.pickups.filter(item=>!item.collected&&item.age<item.life);

  updateEffects(dt);
  updateCamera(dt);
  G.hudTimer-=dt;
  if(G.hudTimer<=0){G.hudTimer=.1;updateHud();}
}
function updateCamera(dt){
  const p=G.player;if(!p)return;
  G.camera.x=lerp(G.camera.x,p.x,1-Math.pow(.0001,dt));
  G.camera.y=lerp(G.camera.y,p.y,1-Math.pow(.0001,dt));
  G.camera.shake=Math.max(0,G.camera.shake-dt*34);
}
function updateHud(force=false){
  if(!G.player)return;
  const p=G.player,cfg=G.config;
  $('hpFill').style.width=`${clamp(p.hp/p.maxHp*100,0,100)}%`;
  $('hpText').textContent=`${Math.ceil(p.hp)} / ${p.maxHp}${p.shield>0?' · Shield '+Math.ceil(p.shield):''}`;
  $('xpFill').style.width=`${clamp(p.xp/p.xpNext*100,0,100)}%`;
  $('xpText').textContent=`Tank Lv.${p.level} · ${p.xp}/${p.xpNext} XP`;
  $('gemCount').textContent=G.gemsRun;
  $('coinCount').textContent=save.coins;
  $('killCount').textContent=G.kills;
  $('timerLabel').textContent=fmtTime(G.time);
  if(G.bossSpawned&&G.boss){
    $('missionTitle').textContent='Final Mission';
    $('missionText').textContent=`Defeat ${cfg.bossName}`;
    $('missionFill').style.width=`${clamp((1-G.boss.hp/G.boss.maxHp)*100,0,100)}%`;
    $('bossFill').style.width=`${clamp(G.boss.hp/G.boss.maxHp*100,0,100)}%`;
  }else{
    $('missionTitle').textContent='Stage Mission';
    $('missionText').textContent=`${cfg.missionLabel} · ${Math.min(G.missionProgress,cfg.missionTarget)}/${cfg.missionTarget}`;
    $('missionFill').style.width=`${clamp(G.missionProgress/cfg.missionTarget*100,0,100)}%`;
  }
}
function startEnd(kind){
  if(G.mode==='ending'||G.mode==='result')return;
  G.mode='ending';G.endKind=kind;G.endTimer=1.25;
  banner(kind==='win'?'🏆 BOSS DEFEATED!':'💥 TANK KNOCKED OUT',1.2);
}
function showResult(win){
  // Games Hub: after a boss, a right maths answer doubles the coins won in the stage (Double coins).
  if(win&&HUB.inHub&&!G.doubleAsked&&G.coinsRun>0){
    G.doubleAsked=true;G.mode='offer';
    $('hud').classList.add('hidden');
    offer('Double coins!',`You won ● ${G.coinsRun} coins in this stage. Answer one maths question right to double them!`,`● Double to ${G.coinsRun*2} coins`,'double').then(right=>{
      if(right){save.coins+=G.coinsRun;G.coinsRun*=2;persist();toast('● Coins doubled!',2);sfx('level');}
      showResult(win);
    });
    return;
  }
  G.mode='result';
  HUB.send({type:'phase',playing:false});
  const cfg=G.config;
  let stars=0;
  if(win){
    stars=1+(G.player.hp>G.player.maxHp*.45?1:0)+(G.time<=cfg.parTime?1:0);
    const firstClear=!save.stars[cfg.index];
    save.stars[cfg.index]=Math.max(save.stars[cfg.index]||0,stars);
    if(cfg.index===0)save.stage1Best=Math.min(save.stage1Best||G.time,G.time); // leaderboard: fastest Stage 1-1 (seconds)
    if(firstClear&&newAllowed()!==null){dayCount();save.day.won.push(cfg.index);}
    save.unlocked=Math.max(save.unlocked,Math.min(49,cfg.index+1));
    if(cfg.index===49&&firstClear)save.campaignWins++;
    persist();
  }
  $('hud').classList.add('hidden');
  $('resultEyebrow').textContent=win?(cfg.index===49?'CAMPAIGN COMPLETE':'STAGE CLEAR'):'STAGE FAILED';
  $('resultTitle').textContent=win?(cfg.index===49?'👑 Cosmic Champion!':'🏆 Victory!'):'Tank Knocked Out';
  $('resultStars').textContent=win?'★'.repeat(stars)+'☆'.repeat(3-stars):'';
  $('resultText').textContent=win
    ?(cfg.index===49?'You defeated all 50 bosses and completed Battle Tank Arena!':'Boss defeated. The next stage is unlocked.')
    :'Your collected coins and gems are saved. Upgrade in the Garage or choose different skills and try again.';
  $('resultStats').innerHTML=statsHtml([
    [fmtTime(G.time),'Time'],[G.kills,'Tanks beaten'],[`◆ ${G.gemsRun}`,'Gems'],[`● ${G.coinsRun}`,'Coins earned']
  ]);
  const next=$('nextBtn');
  if(win&&cfg.index<49&&!canPlayStage(cfg.index+1)){next.classList.add('hidden');$('resultText').textContent=`Boss defeated. ${newAllowed()===null?'':"That's "+newAllowed()+' new stages today! '}Come back tomorrow for the next stage.`;}
  else if(win&&cfg.index<49){next.classList.remove('hidden');next.textContent=`Next Stage ${cfg.stage===4?'· Level '+(cfg.world+2)+' Stage 1':'Stage '+(cfg.stage+2)} ▶`;}
  else next.classList.add('hidden');
  $('retryBtn').textContent=win?'↻ Replay Stage':'↻ Try Again';
  showPanel('result');
  if(win)sfx('level');
}
function pauseGame(){
  if(G.mode!=='playing')return;
  G.mode='paused';
  $('pauseStats').innerHTML=statsHtml([
    [`${G.config.world+1}-${G.config.stage+1}`,'Stage'],[fmtTime(G.time),'Time'],[G.kills,'Tanks beaten'],[`Lv.${G.player.level}`,'Tank level']
  ]);
  showPanel('pause');
}
function resumeGame(){
  if(G.mode!=='paused')return;
  G.mode='playing';showPanel(null);ensureAudio();
}
function goMenu(){
  previewScene();renderMenu();showPanel('menu');
  HUB.send({type:'phase',playing:false});
}

/* ---------- Games Hub: maths moments ---------- */
/** A big gold offer with a small No thanks. Resolves true only after a right maths answer. */
function offer(title,text,yes,kind){
  $('offerTitle').textContent=title;$('offerText').textContent=text;$('offerYes').textContent=yes;
  showPanel('offer');
  return new Promise(resolve=>{
    const yesBtn=$('offerYes'),noBtn=$('offerNo');
    const done=(v)=>{yesBtn.onclick=null;noBtn.onclick=null;resolve(v);};
    yesBtn.onclick=()=>{yesBtn.onclick=null;noBtn.onclick=null;HUB.ask(kind).then(done);};
    noBtn.onclick=()=>done(false);
  });
}
function openCrate(){
  if(G.mode!=='playing'||G.crateUsed)return;
  G.crateUsed=true;$('crateBtn').classList.add('hidden');
  G.mode='asking';
  HUB.ask('crate').then(right=>{
    if(G.mode!=='asking')return;
    G.mode='playing';
    if(right){toast('🎁 Power crate: choose a free skill!',2.2);openSkillChoice('box');}
    else toast('Keep going, commander!',1.6);
  });
}
function paintOf(){ return PAINTS.find(c=>c.id===save.paint&&save.paints.includes(c.id))||PAINTS[0]; }
function renderPaints(){
  const el=$('paintList');if(!el)return;
  el.innerHTML=PAINTS.map(c=>{
    const owned=save.paints.includes(c.id),on=paintOf().id===c.id;
    return `<button class="paint-btn${on?' on':''}${owned?'':' locked'}" data-paint="${c.id}" style="background:linear-gradient(135deg,${c.hull} 60%,${c.accent} 61%)" aria-label="${c.name}${owned?'':' (locked)'}">${owned?(on?'✓':''):'🔒'}<small>${c.name}</small></button>`;
  }).join('');
  el.querySelectorAll('[data-paint]').forEach(btn=>btn.addEventListener('click',()=>{
    const id=btn.dataset.paint;
    if(save.paints.includes(id)){save.paint=id;persist();renderPaints();return;}
    if(!HUB.inHub){toast('Paints unlock with maths in the Games Hub.',2);return;}
    HUB.ask('paint').then(right=>{
      if(right){if(!save.paints.includes(id))save.paints.push(id);save.paint=id;persist();toast('🎨 New paint unlocked!',2);sfx('level');}
      renderPaints();
    });
  }));
}

/* ---------- Drawing ---------- */
let viewW=innerWidth,viewH=innerHeight,dpr=1;
function resize(){
  viewW=innerWidth;viewH=innerHeight;
  dpr=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.round(viewW*dpr);canvas.height=Math.round(viewH*dpr);
  canvas.style.width=viewW+'px';canvas.style.height=viewH+'px';
}
function effectiveCamera(){
  return {
    x:viewW>=ARENA.w?ARENA.w/2:clamp(G.camera.x,viewW/2,ARENA.w-viewW/2),
    y:viewH>=ARENA.h?ARENA.h/2:clamp(G.camera.y,viewH/2,ARENA.h-viewH/2)
  };
}
function screenToWorld(x,y){
  const cam=effectiveCamera();
  return {x:cam.x+x-viewW/2,y:cam.y+y-viewH/2};
}
function rr(x,y,w,h,r){
  r=Math.min(r,w/2,h/2);
  ctx.beginPath();
  ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
}
function hash2(x,y){
  let n=Math.sin(x*127.1+y*311.7)*43758.5453;
  return n-Math.floor(n);
}
function drawTank(entity,isPlayer=false){
  const cfg=G.config;
  let hull=isPlayer?paintOf().hull:cfg.palette.enemy;
  let accent=isPlayer?paintOf().accent:cfg.palette.accent;
  if(!isPlayer){
    if(entity.type==='scout')hull='#d97706';
    if(entity.type==='heavy')hull='#7f1d1d';
    if(entity.type==='sniper')hull='#6d28d9';
    if(entity.type==='rusher')hull='#dc2626';
    if(entity.type==='shield')hull='#2563eb';
    if(entity.boss)hull=cfg.palette.boss;
  }
  ctx.save();ctx.translate(entity.x,entity.y);
  if(isPlayer&&entity.invuln>0&&Math.floor(performance.now()/70)%2===0)ctx.globalAlpha=.55;
  // shadow
  ctx.fillStyle='rgba(0,0,0,.28)';
  ctx.beginPath();ctx.ellipse(4,entity.r*.72,entity.r*1.08,entity.r*.42,0,0,TAU);ctx.fill();
  // body / tracks
  ctx.save();ctx.rotate(entity.bodyAngle);
  const r=entity.r;
  ctx.fillStyle='#17202b';
  rr(-r*1.05,-r*.92,r*2.1,r*.48,r*.2);ctx.fill();
  rr(-r*1.05,r*.44,r*2.1,r*.48,r*.2);ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.22)';
  for(let i=-2;i<=2;i++){
    ctx.beginPath();ctx.arc(i*r*.38,-r*.68,r*.13,0,TAU);ctx.fill();
    ctx.beginPath();ctx.arc(i*r*.38,r*.68,r*.13,0,TAU);ctx.fill();
  }
  const grad=ctx.createLinearGradient(-r,-r,r,r);
  grad.addColorStop(0,'#ffffff55');grad.addColorStop(.25,hull);grad.addColorStop(1,'#00000066');
  ctx.fillStyle=grad;rr(-r*.92,-r*.68,r*1.84,r*1.36,r*.28);ctx.fill();
  ctx.strokeStyle='rgba(0,0,0,.45)';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle=accent;rr(r*.48,-r*.52,r*.28,r*1.04,r*.12);ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.18)';rr(-r*.72,-r*.48,r*.55,r*.22,r*.1);ctx.fill();
  if(entity.boss){
    ctx.fillStyle='#ffd166';
    for(let i=-2;i<=2;i++){
      ctx.beginPath();ctx.moveTo(-r*.95,i*r*.34-r*.13);ctx.lineTo(-r*1.32,i*r*.34);ctx.lineTo(-r*.95,i*r*.34+r*.13);ctx.closePath();ctx.fill();
    }
  }
  ctx.restore();
  // turret / barrel
  ctx.save();ctx.rotate(entity.turretAngle);
  ctx.fillStyle='#111827';rr(r*.25,-r*.13,r*1.25,r*.26,r*.1);ctx.fill();
  ctx.fillStyle=accent;rr(r*1.32,-r*.18,r*.24,r*.36,r*.08);ctx.fill();
  const tgrad=ctx.createRadialGradient(-r*.15,-r*.2,r*.1,0,0,r*.72);
  tgrad.addColorStop(0,'#ffffff66');tgrad.addColorStop(.35,hull);tgrad.addColorStop(1,'#00000055');
  ctx.fillStyle=tgrad;ctx.beginPath();ctx.arc(0,0,r*.58,0,TAU);ctx.fill();
  ctx.strokeStyle='rgba(0,0,0,.45)';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.arc(-r*.12,0,r*.27,0,TAU);ctx.fill();
  ctx.fillStyle=accent;ctx.beginPath();ctx.arc(-r*.12,0,r*.12,0,TAU);ctx.fill();
  ctx.restore();

  if(entity.flash>0){
    ctx.globalAlpha=Math.min(.75,entity.flash*7);ctx.fillStyle='#fff';
    ctx.beginPath();ctx.arc(0,0,r*1.05,0,TAU);ctx.fill();ctx.globalAlpha=1;
  }
  const shield=isPlayer?entity.shield:entity.shieldHp;
  if(shield>0){
    ctx.strokeStyle='rgba(139,233,255,.85)';ctx.lineWidth=3;
    ctx.setLineDash([9,7]);ctx.lineDashOffset=-performance.now()/35;
    ctx.beginPath();ctx.arc(0,0,r+11,0,TAU);ctx.stroke();ctx.setLineDash([]);
  }
  ctx.restore();

  if(!isPlayer&&(entity.hp<entity.maxHp||entity.boss)){
    const w=entity.boss?118:54,x=entity.x-w/2,y=entity.y-entity.r-24;
    ctx.fillStyle='rgba(0,0,0,.58)';rr(x,y,w,8,4);ctx.fill();
    ctx.fillStyle=entity.boss?'#ff1744':'#ff7043';
    rr(x+1,y+1,(w-2)*clamp(entity.hp/entity.maxHp,0,1),6,3);ctx.fill();
    if(entity.shieldHp>0){
      ctx.fillStyle='#8be9ff';rr(x+1,y-7,(w-2)*clamp(entity.shieldHp/(entity.maxHp*.65),0,1),4,2);ctx.fill();
    }
  }
  if(entity.boss){
    ctx.font='900 13px system-ui';ctx.textAlign='center';
    ctx.fillStyle='rgba(0,0,0,.55)';const label='☠ '+G.config.bossKind.name;
    const w=ctx.measureText(label).width+18;rr(entity.x-w/2,entity.y-entity.r-52,w,22,11);ctx.fill();
    ctx.fillStyle='#ffd166';ctx.fillText(label,entity.x,entity.y-entity.r-37);
  }
}
function drawPickup(item){
  const bobY=Math.sin(performance.now()/280+item.bob)*4;
  ctx.save();ctx.translate(item.x,item.y+bobY);
  const pulse=1+Math.sin(performance.now()/180+item.bob)*.08;
  ctx.scale(pulse,pulse);
  ctx.shadowBlur=18;
  if(item.kind==='gem'){
    ctx.shadowColor='#00c2ff';ctx.fillStyle='#22d3ee';ctx.strokeStyle='#cffafe';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(12,0);ctx.lineTo(0,17);ctx.lineTo(-12,0);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(6,0);ctx.lineTo(0,5);ctx.lineTo(-6,0);ctx.closePath();ctx.fill();
  }else if(item.kind==='coin'){
    ctx.shadowColor='#ffd166';ctx.fillStyle='#fbbf24';ctx.strokeStyle='#fff7cc';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(0,0,12,0,TAU);ctx.fill();ctx.stroke();
    ctx.fillStyle='#92400e';ctx.font='900 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('●',0,1);
  }else if(item.kind==='box'){
    ctx.shadowColor='#ffd166';ctx.fillStyle='#7c2d12';rr(-23,-20,46,42,7);ctx.fill();
    ctx.strokeStyle='#ffd166';ctx.lineWidth=3;ctx.stroke();
    ctx.fillStyle='#ffb347';ctx.fillRect(-23,-5,46,9);ctx.fillRect(-5,-20,10,42);
    ctx.font='22px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('?',0,1);
    ctx.shadowBlur=0;ctx.fillStyle='#fff';ctx.font='900 10px system-ui';ctx.fillText('MYSTERY',0,34);
  }else{
    const colors={health:'#16c784',shield:'#0ea5e9',rapid:'#f97316',damage:'#ef4444',speed:'#eab308',magnet:'#06b6d4',bomb:'#a855f7'};
    ctx.shadowColor=colors[item.kind]||'#fff';ctx.fillStyle='rgba(5,13,24,.88)';
    ctx.beginPath();ctx.arc(0,0,19,0,TAU);ctx.fill();
    ctx.strokeStyle=colors[item.kind]||'#fff';ctx.lineWidth=3;ctx.stroke();
    ctx.shadowBlur=0;ctx.font='19px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(item.icon,0,1);
  }
  ctx.restore();
}
function draw(){
  if(!G.player)return;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const cfg=G.config,pal=cfg.palette,cam=effectiveCamera();
  const shake=G.camera.shake;
  const sx=shake?rand(-shake,shake):0,sy=shake?rand(-shake,shake):0;
  ctx.fillStyle=pal.bg;ctx.fillRect(0,0,viewW,viewH);
  ctx.save();
  ctx.translate(viewW/2-cam.x+sx,viewH/2-cam.y+sy);
  const left=cam.x-viewW/2-80,right=cam.x+viewW/2+80,top=cam.y-viewH/2-80,bottom=cam.y+viewH/2+80;

  ctx.fillStyle=pal.ground;ctx.fillRect(0,0,ARENA.w,ARENA.h);
  // terrain patches + speckles
  const cell=170;
  for(let gx=Math.floor(left/cell);gx<=Math.floor(right/cell);gx++){
    for(let gy=Math.floor(top/cell);gy<=Math.floor(bottom/cell);gy++){
      const h=hash2(gx,gy);
      if(h>.38){
        ctx.fillStyle=h>.78?'rgba(255,255,255,.055)':'rgba(0,0,0,.075)';
        ctx.beginPath();ctx.ellipse(gx*cell+h*90,gy*cell+hash2(gy,gx)*90,45+h*70,24+h*38,h*3,0,TAU);ctx.fill();
      }
      ctx.fillStyle='rgba(255,255,255,.16)';
      for(let i=0;i<3;i++){
        const px=gx*cell+hash2(gx*3+i,gy)*cell,py=gy*cell+hash2(gx,gy*5+i)*cell;
        ctx.fillRect(px,py,2.4,2.4);
      }
    }
  }
  ctx.strokeStyle=pal.grid;ctx.lineWidth=1;
  ctx.beginPath();
  for(let x=Math.max(0,Math.floor(left/100)*100);x<=Math.min(ARENA.w,right);x+=100){ctx.moveTo(x,0);ctx.lineTo(x,ARENA.h);}
  for(let y=Math.max(0,Math.floor(top/100)*100);y<=Math.min(ARENA.h,bottom);y+=100){ctx.moveTo(0,y);ctx.lineTo(ARENA.w,y);}
  ctx.stroke();
  // arena border
  ctx.strokeStyle=pal.accent;ctx.lineWidth=7;ctx.shadowColor=pal.accent;ctx.shadowBlur=18;
  ctx.strokeRect(8,8,ARENA.w-16,ARENA.h-16);ctx.shadowBlur=0;
  ctx.fillStyle='rgba(0,0,0,.28)';
  for(let x=0;x<ARENA.w;x+=90){ctx.fillRect(x,0,44,14);ctx.fillRect(x,ARENA.h-14,44,14);}
  for(let y=0;y<ARENA.h;y+=90){ctx.fillRect(0,y,14,44);ctx.fillRect(ARENA.w-14,y,14,44);}

  // obstacles
  for(const o of G.obstacles){
    if(o.x<left-o.r||o.x>right+o.r||o.y<top-o.r||o.y>bottom+o.r)continue;
    ctx.save();ctx.translate(o.x,o.y);
    ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(5,o.r*.55,o.r,o.r*.38,0,0,TAU);ctx.fill();
    if(o.kind==='crate'){
      ctx.rotate(o.seed*.7-.35);ctx.fillStyle='#8a5a2b';rr(-o.r*.72,-o.r*.72,o.r*1.44,o.r*1.44,7);ctx.fill();
      ctx.strokeStyle='#5f370e';ctx.lineWidth=5;ctx.stroke();
      ctx.beginPath();ctx.moveTo(-o.r*.72,-o.r*.72);ctx.lineTo(o.r*.72,o.r*.72);ctx.moveTo(o.r*.72,-o.r*.72);ctx.lineTo(-o.r*.72,o.r*.72);ctx.stroke();
    }else{
      ctx.fillStyle='rgba(20,28,38,.88)';ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=2;
      ctx.beginPath();
      for(let i=0;i<8;i++){
        const a=i/8*TAU,rad=o.r*(.78+hash2(o.seed*99,i)*.32);
        const x=Math.cos(a)*rad,y=Math.sin(a)*rad*.82;
        i?ctx.lineTo(x,y):ctx.moveTo(x,y);
      }
      ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle='rgba(255,255,255,.13)';ctx.beginPath();ctx.ellipse(-o.r*.25,-o.r*.3,o.r*.34,o.r*.18,-.5,0,TAU);ctx.fill();
    }
    ctx.restore();
  }

  for(const item of G.pickups)if(item.x>left&&item.x<right&&item.y>top&&item.y<bottom)drawPickup(item);

  // meteor targets
  for(const m of G.meteors){
    ctx.save();ctx.translate(m.x,m.y);
    ctx.strokeStyle=m.hostile?'rgba(255,60,60,.95)':'rgba(255,190,70,.95)';ctx.lineWidth=3;
    ctx.fillStyle=m.hostile?'rgba(255,0,0,.14)':'rgba(255,160,0,.14)';
    ctx.beginPath();ctx.arc(0,0,m.radius,0,TAU);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(-m.radius,0);ctx.lineTo(m.radius,0);ctx.moveTo(0,-m.radius);ctx.lineTo(0,m.radius);ctx.stroke();
    const fall=clamp(1-m.timer/.9,0,1);
    ctx.fillStyle=m.hostile?'#7f1d1d':'#92400e';ctx.shadowColor='#ff7b39';ctx.shadowBlur=24;
    ctx.beginPath();ctx.arc(lerp(-150,0,fall),lerp(-190,0,fall),13+fall*10,0,TAU);ctx.fill();
    ctx.restore();
  }

  // magic aura + magnet ring under player
  const p=G.player;
  if(skillLevel('magicFire')){
    const radius=92+skillLevel('magicFire')*19;
    const grad=ctx.createRadialGradient(p.x,p.y,20,p.x,p.y,radius);
    grad.addColorStop(0,'rgba(255,120,0,.03)');grad.addColorStop(.78,'rgba(255,80,0,.13)');grad.addColorStop(1,'rgba(255,190,0,.34)');
    ctx.fillStyle=grad;ctx.beginPath();ctx.arc(p.x,p.y,radius,0,TAU);ctx.fill();
    ctx.strokeStyle='rgba(255,145,0,.75)';ctx.lineWidth=3;ctx.setLineDash([14,9]);ctx.lineDashOffset=-performance.now()/24;
    ctx.beginPath();ctx.arc(p.x,p.y,radius,0,TAU);ctx.stroke();ctx.setLineDash([]);
  }
  if(skillLevel('magnet')){
    ctx.strokeStyle='rgba(139,233,255,.18)';ctx.lineWidth=2;ctx.setLineDash([5,12]);
    ctx.beginPath();ctx.arc(p.x,p.y,p.magnetRadius,0,TAU);ctx.stroke();ctx.setLineDash([]);
  }

  for(const e of G.enemies)if(!e.dead)drawTank(e,false);
  if(G.mode!=='ending'||G.endKind!=='lose')drawTank(p,true);

  // chakra orbs
  const chakra=skillLevel('chakra');
  if(chakra&&G.mode!=='ending'){
    const orbs=2+chakra,radius=76+chakra*7;
    for(let i=0;i<orbs;i++){
      const a=p.chakraAngle+i/orbs*TAU,x=p.x+Math.cos(a)*radius,y=p.y+Math.sin(a)*radius;
      ctx.save();ctx.translate(x,y);ctx.rotate(performance.now()/90+i);
      ctx.shadowColor='#c084fc';ctx.shadowBlur=18;ctx.fillStyle='#e9d5ff';ctx.strokeStyle='#a855f7';ctx.lineWidth=3;
      ctx.beginPath();
      for(let j=0;j<6;j++){
        const aa=j/6*TAU,rad=j%2?8:20;
        const px=Math.cos(aa)*rad,py=Math.sin(aa)*rad;
        j?ctx.lineTo(px,py):ctx.moveTo(px,py);
      }
      ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
    }
  }

  // bullets
  for(const b of G.bullets){
    ctx.save();ctx.translate(b.x,b.y);ctx.rotate(Math.atan2(b.vy,b.vx));
    ctx.shadowBlur=14;
    if(b.kind==='arrow'){
      ctx.shadowColor='#c084fc';ctx.fillStyle='#e9d5ff';
      ctx.beginPath();ctx.moveTo(15,0);ctx.lineTo(-8,-6);ctx.lineTo(-3,0);ctx.lineTo(-8,6);ctx.closePath();ctx.fill();
    }else if(b.kind==='fireball'){
      ctx.shadowColor='#ff7b39';const g=ctx.createRadialGradient(0,0,2,0,0,17);
      g.addColorStop(0,'#fff7cc');g.addColorStop(.45,'#ffb347');g.addColorStop(1,'rgba(255,60,0,.15)');
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,17,0,TAU);ctx.fill();
    }else{
      ctx.shadowColor='#ffd166';ctx.fillStyle='#fff3b0';rr(-10,-3.5,20,7,3.5);ctx.fill();
      ctx.fillStyle='#ff8a00';rr(5,-3,8,6,3);ctx.fill();
    }
    ctx.restore();
  }
  for(const b of G.enemyBullets){
    ctx.save();ctx.translate(b.x,b.y);ctx.rotate(Math.atan2(b.vy,b.vx));
    ctx.shadowColor='#ff1744';ctx.shadowBlur=13;ctx.fillStyle='#ff8a80';rr(-9,-3.5,18,7,3.5);ctx.fill();ctx.restore();
  }
  // lightning beams
  for(const beam of G.beams){
    ctx.save();ctx.globalAlpha=clamp(beam.life/.22,0,1);
    ctx.strokeStyle='#b3e5fc';ctx.lineWidth=4;ctx.shadowColor='#00c2ff';ctx.shadowBlur=16;
    ctx.beginPath();ctx.moveTo(beam.x1,beam.y1);
    const segments=7;
    for(let i=1;i<segments;i++){
      const t=i/segments;
      ctx.lineTo(lerp(beam.x1,beam.x2,t)+rand(-13,13),lerp(beam.y1,beam.y2,t)+rand(-13,13));
    }
    ctx.lineTo(beam.x2,beam.y2);ctx.stroke();ctx.restore();
  }
  for(const s of G.shocks){
    ctx.save();ctx.globalAlpha=clamp(s.life/s.maxLife,0,1)*.85;
    ctx.strokeStyle=s.color;ctx.lineWidth=5;ctx.shadowColor=s.color;ctx.shadowBlur=18;
    ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,TAU);ctx.stroke();ctx.restore();
  }
  for(const particle of G.particles){
    ctx.save();ctx.globalAlpha=clamp(particle.life/particle.maxLife,0,1);
    ctx.fillStyle=particle.color;ctx.shadowColor=particle.color;ctx.shadowBlur=8;
    ctx.beginPath();ctx.arc(particle.x,particle.y,particle.size,0,TAU);ctx.fill();ctx.restore();
  }
  ctx.textAlign='center';ctx.textBaseline='middle';
  for(const t of G.texts){
    ctx.save();ctx.globalAlpha=clamp(t.life,0,1);ctx.font=`900 ${t.size}px system-ui`;
    ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.65)';ctx.strokeText(t.text,t.x,t.y);
    ctx.fillStyle=t.color;ctx.fillText(t.text,t.x,t.y);ctx.restore();
  }
  ctx.restore();

  // minimap
  if(G.mode==='playing'||G.mode==='choice'||G.mode==='paused'){
    const mw=viewW<620?104:142,mh=mw*ARENA.h/ARENA.w;
    const mx=viewW-mw-12,my=64;
    ctx.save();ctx.globalAlpha=.88;
    ctx.fillStyle='rgba(5,13,24,.72)';rr(mx,my,mw,mh,12);ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.25)';ctx.stroke();
    const dot=(x,y,color,size)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(mx+x/ARENA.w*mw,my+y/ARENA.h*mh,size,0,TAU);ctx.fill();};
    for(const item of G.pickups)if(item.kind==='box')dot(item.x,item.y,'#ffd166',3.5);
    for(const e of G.enemies)if(!e.dead)dot(e.x,e.y,e.boss?'#ff1744':'#ff8a3d',e.boss?5:2.4);
    dot(p.x,p.y,'#8dff57',4.5);
    ctx.restore();
  }
  if((G.mode==='playing')&&p.hp<p.maxHp*.28){
    const pulse=.12+Math.sin(performance.now()/180)*.05;
    const grad=ctx.createRadialGradient(viewW/2,viewH/2,Math.min(viewW,viewH)*.32,viewW/2,viewH/2,Math.max(viewW,viewH)*.72);
    grad.addColorStop(0,'rgba(255,0,0,0)');grad.addColorStop(1,`rgba(255,0,0,${pulse})`);
    ctx.fillStyle=grad;ctx.fillRect(0,0,viewW,viewH);
  }
}

/* ---------- Input and UI events ---------- */
function updateJoystickKnobs(){
  for(const [id,joy] of [['joyMove',input.moveJoy],['joyAim',input.aimJoy]]){
    const knob=$(id).querySelector('.joy-knob');
    knob.style.transform=`translate(calc(-50% + ${joy.x*36}px), calc(-50% + ${joy.y*36}px))`;
  }
}
function setupJoystick(id,key){
  const el=$(id);
  const joy=()=>input[key];
  const setFromEvent=(event)=>{
    const rect=el.getBoundingClientRect();
    let x=(event.clientX-(rect.left+rect.width/2))/(rect.width/2);
    let y=(event.clientY-(rect.top+rect.height/2))/(rect.height/2);
    const len=Math.hypot(x,y);
    if(len>1){x/=len;y/=len;}
    if(Math.hypot(x,y)<.08){x=0;y=0;}
    joy().x=x;joy().y=y;updateJoystickKnobs();
  };
  el.addEventListener('pointerdown',event=>{
    if(effectiveControlMode()!=='fixed')return;
    if(joy().active&&joy().id!==event.pointerId)return;
    event.preventDefault();ensureAudio();
    joy().active=true;joy().id=event.pointerId;
    try{el.setPointerCapture(event.pointerId);}catch(e){/* window listeners below still track the drag */}
    setFromEvent(event);
  });
  const move=event=>{
    if(effectiveControlMode()==='fixed'&&joy().active&&event.pointerId===joy().id){event.preventDefault();setFromEvent(event);}
  };
  el.addEventListener('pointermove',move);
  addEventListener('pointermove',move,{passive:false});
  const end=event=>{
    if(effectiveControlMode()!=='fixed'||event.pointerId!==joy().id)return;
    joy().active=false;joy().id=null;joy().x=0;joy().y=0;updateJoystickKnobs();
    try{if(el.hasPointerCapture(event.pointerId))el.releasePointerCapture(event.pointerId);}catch(e){}
  };
  el.addEventListener('pointerup',end);
  el.addEventListener('pointercancel',end);
  el.addEventListener('lostpointercapture',end);
  addEventListener('pointerup',end);
  addEventListener('pointercancel',end);
  el.addEventListener('contextmenu',event=>event.preventDefault());
}
function setupDynamicJoysticks(){
  const sides=[
    {key:'moveJoy',el:$('joyMove'),left:true},
    {key:'aimJoy',el:$('joyAim'),left:false}
  ];
  const setVector=(side,event)=>{
    const joy=input[side.key];
    let x=(event.clientX-joy.originX)/56;
    let y=(event.clientY-joy.originY)/56;
    const len=Math.hypot(x,y);
    if(len>1){x/=len;y/=len;}
    if(Math.hypot(x,y)<.08){x=0;y=0;}
    joy.x=x;joy.y=y;updateJoystickKnobs();
  };
  addEventListener('pointerdown',event=>{
    if(G.mode!=='playing'||effectiveControlMode()!=='dynamic')return;
    if(event.pointerType==='mouse'&&event.button!==0)return;
    if(event.target&&event.target.closest&&event.target.closest('button,input,label,.panel'))return;
    const side=sides[event.clientX<innerWidth/2?0:1];
    const joy=input[side.key];
    if(joy.active)return;
    event.preventDefault();ensureAudio();
    joy.active=true;joy.id=event.pointerId;
    joy.originX=clamp(event.clientX,68,innerWidth-68);
    joy.originY=clamp(event.clientY,92,innerHeight-68);
    side.el.style.left=joy.originX+'px';
    side.el.style.top=joy.originY+'px';
    side.el.classList.add('dynamic-active');
    setVector(side,event);
  },{passive:false});
  addEventListener('pointermove',event=>{
    if(effectiveControlMode()!=='dynamic')return;
    for(const side of sides){
      const joy=input[side.key];
      if(joy.active&&joy.id===event.pointerId){event.preventDefault();setVector(side,event);}
    }
  },{passive:false});
  const end=event=>{
    for(const side of sides){
      const joy=input[side.key];
      if(joy.active&&joy.id===event.pointerId)clearJoystick(joy,side.el);
    }
    updateJoystickKnobs();
  };
  addEventListener('pointerup',end);
  addEventListener('pointercancel',end);
}
function toggleSound(){
  save.settings.sound=!save.settings.sound;persist();renderMenu();
  HUB.send({type:'sound',on:save.settings.sound});
  toast(save.settings.sound?'♪ Sound ON':'× Sound OFF',1.4);
  if(save.settings.sound)sfx('pickup');
}
function toggleFullscreen(){
  try{
    if(document.fullscreenElement)document.exitFullscreen();
    else document.documentElement.requestFullscreen();
  }catch(e){/* fullscreen may be blocked in an embed */}
}
function bindUi(){
  document.querySelectorAll('[data-open]').forEach(btn=>btn.addEventListener('click',()=>openPanel(btn.dataset.open)));
  $('continueBtn').addEventListener('click',()=>startStage(Math.min(save.unlocked,49)));
  $('pauseBtn').addEventListener('click',pauseGame);
  $('resumeBtn').addEventListener('click',resumeGame);
  $('restartBtn').addEventListener('click',()=>startStage(G.config.index));
  $('pauseMenuBtn').addEventListener('click',goMenu);
  $('nextBtn').addEventListener('click',()=>startStage(Math.min(49,G.config.index+1)));
  $('retryBtn').addEventListener('click',()=>startStage(G.config.index));
  $('resultLevelsBtn').addEventListener('click',()=>{previewScene();openPanel('levels');});
  $('resultMenuBtn').addEventListener('click',goMenu);
  $('soundBtn').addEventListener('click',toggleSound);
  $('settingsBackBtn').addEventListener('click',()=>{
    if(input.settingsReturn==='pause')showPanel('pause');
    else openPanel('menu');
  });
  document.querySelectorAll('input[name="controlMode"]').forEach(radio=>{
    radio.addEventListener('change',()=>{
      if(!radio.checked)return;
      save.settings.controlMode=radio.value;
      clearJoysticks();persist();renderSettings();renderMenu();
      toast(`Controls: ${CONTROL_LABELS[radio.value]}`,1.6);
    });
  });
  $('autoFireToggle').addEventListener('change',e=>{save.settings.autoFire=e.target.checked;persist();});
  $('soundToggle').addEventListener('change',e=>{save.settings.sound=e.target.checked;persist();renderMenu();HUB.send({type:'sound',on:save.settings.sound});});
  $('vibrationToggle').addEventListener('change',e=>{save.settings.vibration=e.target.checked;persist();});
  $('hubBtn').addEventListener('click',()=>HUB.send({type:'home'}));
  $('goalsBtn').addEventListener('click',()=>HUB.send({type:'goals'}));
  $('crateBtn').addEventListener('click',openCrate);
  if(!HUB.inHub){$('hubBtn').parentElement.classList.add('hidden');}
  setupJoystick('joyMove','moveJoy');
  setupJoystick('joyAim','aimJoy');
  setupDynamicJoysticks();
}
addEventListener('resize',resize);
addEventListener('keydown',event=>{
  const key=event.key.toLowerCase();
  if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(key))event.preventDefault();
  ensureAudio();
  if(G.mode==='asking'||G.mode==='offer')return;
  if(G.mode==='choice'&&['1','2','3'].includes(key)){
    const btn=document.querySelectorAll('[data-choice]')[Number(key)-1];
    if(btn)btn.click();
    return;
  }
  if(key==='escape'||key==='p'){
    if(G.mode==='playing')pauseGame();
    else if(G.mode==='paused')resumeGame();
    return;
  }
  if(key==='m'){toggleSound();return;}
  input.keys.add(key);
});
addEventListener('keyup',event=>input.keys.delete(event.key.toLowerCase()));
canvas.addEventListener('pointermove',event=>{
  if(event.pointerType==='mouse'){input.mouseX=event.clientX;input.mouseY=event.clientY;input.mouseSeen=true;}
});
canvas.addEventListener('pointerdown',event=>{
  ensureAudio();
  if(event.pointerType==='mouse'&&event.button===0&&effectiveControlMode()==='pc'){
    input.mouseX=event.clientX;input.mouseY=event.clientY;input.mouseSeen=true;input.mouseDown=true;
  }
});
addEventListener('pointerup',event=>{if(event.pointerType==='mouse')input.mouseDown=false;});
canvas.addEventListener('contextmenu',event=>event.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.mode==='playing')pauseGame();});
addEventListener('gamepadconnected',event=>{
  input.padConnected=true;input.padName=event.gamepad.id||'Gamepad';input.lastPadAt=performance.now();
  applyControlMode();renderSettings();toast('🎮 Controller connected',2);
});
addEventListener('gamepaddisconnected',()=>{
  input.padConnected=false;input.padName='';applyControlMode();renderSettings();toast('Controller disconnected',2);
});

/* ---------- Boot ---------- */
resize();
bindUi();
applyControlMode();
previewScene();
renderSettings();
renderMenu();
showPanel('menu');
let lastFrame=performance.now();
function loop(now){
  const dt=Math.min(.033,(now-lastFrame)/1000||.016);
  lastFrame=now;
  if(G.toastTimer>0){G.toastTimer-=dt;if(G.toastTimer<=0)$('toast').classList.add('hidden');}
  if(G.bannerTimer>0){G.bannerTimer-=dt;if(G.bannerTimer<=0)$('banner').classList.add('hidden');}
  if(G.mode==='menu'){updateEffects(dt);G.camera.x=G.player.x+Math.sin(now/4500)*90;G.camera.y=G.player.y+Math.cos(now/5200)*55;}
  pollGamepad();
  update(dt);
  draw();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Games Hub: a card over the game pauses it; the hub's sound switch is the game's too.
HUB.on({
  init(){ renderMenu(); renderLevels(); },
  pause(on){ if(on&&G.mode==='playing')pauseGame(); },
  sound(on){ if(save.settings.sound!==on){save.settings.sound=on;persist();renderMenu();} }
});
HUB.send({type:'ready'});

// Small public API for automated smoke tests and future ports.
window.BattleTankArena={startStage,stageConfig,state:G,input,getSave:()=>save,skills:SKILLS,effectiveControlMode,applyControlMode,renderSettings};
