// ---------- Games Hub: the maths moments, and what was taken out of the original ----------
// Taken out for school: the anonymous stats pings, the offline worker and install prompt, the daily reminder, racing a
// friend over public Nostr relays, the app's own what's new, sharing, save codes and the secret reset. These stubs keep
// the calls the rest of the game makes to them.
const statsLive=()=>false, statsOn=()=>false;
function stat(){} function noteQuit(){} function noteHint(){} function noteDays(){} function statsBoot(){}
const pad3=n=>String(n).padStart(3,'0');
let updateReady=false;
const calmMoment=()=>$('homeOv').classList.contains('show')&&!generating&&!['winOv','genOv','introOv','resetOv','setOv','finOv','seedOv','garOv','gateOv'].some(isOpen);
function renderRemind(){}
let race=null;
const raceOK=()=>false, raceLive=()=>false;
function raceOpen(){} function raceWin(){} function raceAskLeave(){} function raceBar(){} function raceTick(){} function raceGhostTick(){}
function raceJoin(){} function raceEnd(){} function raceCancel(){} function raceClockTick(){} function raceNext(){}
const NEWS=[]; function renderNews(){}

// The hub's sound switch mutes everything, like the game's own mute button.
HUB.onMute=on=>{ muted=on||store.get('squirm-muted')==='1'; renderMute(); if(state) syncWeather(false); };

// --- Garden gate: the first patch of every chapter after the first opens with a right answer, one new chapter a day ---
const GATES_A_DAY=()=>Math.max(1,+HUB.config.gatesADay||1);
const chapterOf=i=>CHAPTERS.findIndex(c=>i>=c.from&&i<=c.to);
function gateShut(i){ const c=chapterOf(i); if(c<1||CHAPTERS[c].from!==i||isCleared(i)) return false; return !(progress.gates&&progress.gates[c]); }
const gatesToday=()=>Object.values(progress.gates||{}).filter(d=>d===todayKey()).length;
// runs go() straight away, or once the gate to that patch's chapter is open
function gateCheck(i,go){ if(!HUB.on||!gateShut(i)){ go(); return; } openGate(i,go); }
let gateGo=null;
function openGate(i,go){ const c=chapterOf(i), ch=CHAPTERS[c], waits=gatesToday()>=GATES_A_DAY(), daily=!progress.daily.results[todayKey()];
  gateGo={ c, go };
  $('gateTitle').textContent=waits?`${ch.name} opens tomorrow`:`The gate to ${ch.name}`;
  $('gateText').textContent=waits?`${GATES_A_DAY()===1?'One new chapter opens':GATES_A_DAY()+' new chapters open'} each day. Until then, play today's patch, grow a meadow patch, or win 3 stars on a patch you've grown.`
    :'Answer a maths question to open the garden gate. Not right? Just try another one.';
  $('gateOpen').hidden=waits; $('gateDaily').hidden=!waits||!daily; $('gateMeadow').hidden=!waits;
  $('gateMeadow').classList.toggle('primary',waits&&!daily); $('gateNo').textContent=waits?'Back':'Not now';
  sfx(waits?'stuck':'gate'); show('gateOv'); pushLayer('gate'); }
const gateClose=()=>{ hide('gateOv'); popLayer('gate'); };
$('gateNo').onclick=gateClose;
$('gateDaily').onclick=()=>{ gateClose(); $('dailyBtn').onclick(); };
$('gateMeadow').onclick=()=>{ gateClose(); $('meadowBtn').onclick(); };
$('gateOpen').onclick=()=>{ const g=gateGo; if(!g) return; const b=$('gateOpen'); b.disabled=true;
  HUB.ask('gate',{ name:CHAPTERS[g.c].name }).then(ok=>{ b.disabled=false;
    if(!ok){ nope(b,'Not this time. Tap the gate to try another question.',2600); return; }
    (progress.gates||(progress.gates={}))[g.c]=todayKey(); save(); HUB.flush(true); sfx('key'); gateClose(); gateGo=null; g.go(); }); };

// --- Try it on: the first time a pupil wears a hat, extra, colour or pattern they've earned, a right answer makes it theirs ---
const triedOn=k=>k==='h:none'||k==='x:none'||k==='c:0'||k==='p:plain'||!HUB.on||!!(progress.tried&&progress.tried[k]);
function tryOn(k,name,el,wear){ if(triedOn(k)){ wear(); outfitChanged(el); return; }
  HUB.ask('wear',{ name }).then(ok=>{ if(!ok){ nope(el,`Not this time. Tap the ${name.toLowerCase()} to try again.`,2600); return; }
    (progress.tried||(progress.tried={}))[k]=1; wear(); outfitChanged(el); sfx('ready'); renderWardrobe(); }); }

// --- Bonus seeds on the win card: a right answer grows BONUS_SEEDS hint seeds ---
const BONUS_SEEDS=Math.max(1,+HUB.config.bonusSeeds||2);
function bonusGift(){ return HUB.on&&progress.seeds<SEED_MAX?{ ico:art('hintseed',26), t:`Bonus: +${BONUS_SEEDS} hint seeds!`, sub:'Answer a maths question', act:'winBonus' }:null; }
function wireBonus(){ const b=$('winBonus'); if(!b) return;
  b.onclick=()=>{ if(b.disabled) return; b.disabled=true;
    HUB.ask('bonus').then(ok=>{ const got=ok?addSeeds(BONUS_SEEDS):0; if(ok){ save(); HUB.flush(true); sfx('ready'); }
      const row=document.createElement('div'); row.className='gift'+(ok?' hot':'');
      row.innerHTML=`<span class="gi" aria-hidden="true">${art('hintseed',26)}</span><span><b>${ok?`+${got} hint ${got===1?'seed':'seeds'}`:'No bonus this time'}</b><small>${ok?`${progress.seeds} in your pouch`:'There\'s another bonus after your next win'}</small></span>`;
      b.replaceWith(row); $('winOv').querySelector('.dialog').classList.remove('offer-waiting'); }); }; }
