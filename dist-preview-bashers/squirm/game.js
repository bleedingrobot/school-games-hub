/* Squirm, Copyright (c) 2026 Farzin Mirzaie, MIT License (see LICENSE.txt). Changed for School Games Hub. */
(function(){
// ---------- Games Hub bridge (not in the original Squirm) ----------
// When Squirm runs inside the hub's page (an iframe), the pupil's save comes from the hub (it keeps it on the school's
// server, so a shared iPad never mixes two pupils' gardens), every change goes back to it, and the maths moments ask the
// hub for a question (the hub's server makes and marks it). Messages go to and come from the same origin only. Opened
// on its own, the game plays as the original did, on this browser's storage.
const HUB=(()=>{
  const H={ on: window.parent!==window, data:null, asks:new Map(), n:0, saveT:0, muted:false, start:null, onMute:null, config:{} };
  // device-only keys stay in this browser (the original's SAVE_SKIP, plus sound and theme); the rest is the pupil's save
  const LOCAL=['squirm-quality','squirm-gfx','squirm-offline-told','squirm-daily-patch','squirm-remind','squirm-boot','squirm-stats','squirm-stats-v',
    'squirm-calm','squirm-bigtext','squirm-marks','squirm-haptics','squirm-install-hide','squirm-theme','squirm-music','squirm-music-vol','squirm-muted'];
  H.local=k=>LOCAL.includes(k);
  H.send=(type,d)=>{ if(!H.on) return; try{ window.parent.postMessage(Object.assign({ sq:type },d||{}),location.origin); }catch(e){} };
  // a maths moment: resolves true after a right answer, false after a wrong one or "Not now". Played on its own: always true.
  H.ask=(what,extra)=>new Promise(res=>{ if(!H.on){ res(true); return; } const id=++H.n; H.asks.set(id,res); H.send('ask',Object.assign({ id, what },extra||{})); });
  // the save goes to the hub a moment after it changes (the hub decides how often to send it to the server); now=true for a win
  H.flush=now=>{ clearTimeout(H.saveT); H.saveT=0; if(H.data) H.send('save',{ data:Object.assign({},H.data), now:!!now }); };
  H.changed=()=>{ if(!H.on) return; clearTimeout(H.saveT); H.saveT=setTimeout(()=>H.flush(false),1000); };
  // the game starts once the hub has sent the save
  H.ready=f=>{ if(!H.on){ f(); return; } H.start=f; H.send('hello'); };
  window.addEventListener('message',e=>{
    if(e.origin!==location.origin||e.source!==window.parent||!e.data||typeof e.data.sq!=='string') return;
    const d=e.data;
    if(d.sq==='init'&&H.start){ H.data=d.data&&typeof d.data==='object'?Object.assign({},d.data):{}; H.muted=!!d.mute; H.config=d.config&&typeof d.config==='object'?d.config:{}; const f=H.start; H.start=null; f(); }
    else if(d.sq==='answer'){ const r=H.asks.get(d.id); H.asks.delete(d.id); if(r) r(d.ok===true); }
    else if(d.sq==='mute'){ H.muted=!!d.on; if(H.onMute) H.onMute(H.muted); }
  });
  window.addEventListener('pagehide',()=>{ if(H.saveT) H.flush(true); });
  return H;
})();

HUB.ready(function(){
// ===== Core game logic (pure, no rendering) =====
const DIRS = { N:[0,-1], S:[0,1], W:[-1,0], E:[1,0] };

function parseLevel(L){
  const h = L.map.length, w = Math.max(...L.map.map(r=>r.length));
  const grid = [], snails=[], beetles=[]; const SD={'>':[1,0],'<':[-1,0],'^':[0,-1],'v':[0,1]};
  for(let y=0;y<h;y++){ const row=[]; for(let x=0;x<w;x++){ let c=L.map[y][x]||' ';
    if(SD[c]){ snails.push({x,y,dx:SD[c][0],dy:SD[c][1]}); c='.'; }
    if(c==='O'){ beetles.push({x,y}); c='.'; }
    row.push(c); } grid.push(row); }
  return { w, h, grid, snails, beetles };
}
function initState(L){
  const {w,h,grid,snails,beetles} = parseLevel(L);
  return { w, h, grid, snails, beetles, segs: L.worm.map(p=>[p[0],p[1]]), keys:0, pollen:'', status:'play', moves:0, exitLen:L.exitLen, raining:!!L.rain,
    moles: grid.some(r=>r.some(c=>MOLE[c])) };
}
function tileAt(s,x,y){ if(x<0||y<0||x>=s.w||y>=s.h) return ' '; return s.grid[y][x]; }
function partner(s,x,y){
  const c = s.grid[y][x];
  for(let yy=0;yy<s.h;yy++) for(let xx=0;xx<s.w;xx++) if(s.grid[yy][xx]===c && (xx!==x||yy!==y)) return [xx,yy];
  return null;
}
function cloneState(s){ return { ...s, grid: s.grid.map(r=>r.slice()), segs: s.segs.map(p=>p.slice()), snails:(s.snails||[]).map(n=>({...n})), beetles:(s.beetles||[]).map(b=>({...b})) }; }
function snailAt(s,x,y){ return (s.snails||[]).some(n=>n.x===x&&n.y===y); }
function beetleAt(s,x,y){ return (s.beetles||[]).findIndex(b=>b.x===x&&b.y===y); }
// beetles can be pushed onto grass, flower buttons, dry patches and wet leaves (where they slide)
const BEETLE_OK = { '.':1, 'B':1, 'x':1, 'i':1 };
// pollen: a flower (P pink, Y yellow, U blue) dusts the worm in its colour; a petal gate (p, y, u)
// lets the head through only while the worm wears that colour. Gates stay; colours change at the next flower.
const POLLEN = { P:1, Y:1, U:1 }, PETALS = { p:1, y:1, u:1 };
// soft soil (#): the worm burrows through it, so the head may cross its own body there (one pass over
// another, never more), but never fold back onto its neck
const SOFT = '#';
// dirt mounds (D): the head digs into one, turning it to grass, and the worm comes out one segment shorter.
// It needs three segments or more, so it never ends up shorter than two.
const DIG = 'D', DIG_MIN = 3;
// molehills: a mole pops up every other move, and the head can't enter its hill while it's up. M moles are up after an
// even number of moves (so at the start), N moles after an odd number. Only the move count's parity matters, and only
// on boards with moles (state.moles), so it joins the solver key there alone.
const MOLE = { M:1, N:1 };
function moleUp(t, moves){ return t==='M' ? moves%2===0 : t==='N' ? moves%2===1 : false; }
function countChar(s,c){ let n=0; for(const r of s.grid) for(const t of r) if(t===c) n++; return n; }

// flower buttons: every hedge is open while any part of the worm, or a beetle, rests on a flower
function onFlower(s,segs){ return segs.some(p=>tileAt(s,p[0],p[1])==='B'); }
function beetleOnFlower(s,beetles){ return (beetles||[]).some(b=>tileAt(s,b.x,b.y)==='B'); }
function hedgesOpen(s){ return onFlower(s,s.segs)||beetleOnFlower(s,s.beetles); }

// everything that tells two states apart, as one string, for the solvers' visited sets. Hedges follow
// from the worm and beetles, so they add nothing; beetles are sorted so identical ones don't double up.
function stateKey(s){
  return s.segs.map(p=>p[0]+','+p[1]).join(';')+'|'+s.grid.map(r=>r.join('')).join('')+'|'+s.keys+(s.raining?'r':'')+'|'+
    (s.snails||[]).map(n=>n.x+','+n.y+','+n.dx+','+n.dy).join(';')+'|'+(s.beetles||[]).map(b=>b.x+','+b.y).sort().join(';')+'|'+(s.pollen||'')+
    (s.moles?'|'+(s.moves&1):'');
}

// One crawl of the head by one tile, with everything it touches. No snails, no win check:
// step() runs this once, or several times while the worm slides over wet leaves.
function advance(s, dirKey){
  const d = DIRS[dirKey];
  const head = s.segs[0];
  const nx = head[0]+d[0], ny = head[1]+d[1];
  const t = tileAt(s,nx,ny);
  if(t===' ') return { blocked:'edge' };
  if(t==='~') return { blocked:'water' };
  const horiz = d[1]===0; const hc=tileAt(s,head[0],head[1]);
  if((t==='=' && !horiz) || (t==='|' && horiz)) return { blocked:'bridge' };
  if((hc==='=' && !horiz) || (hc==='|' && horiz)) return { blocked:'bridge' };
  if(t==='G' && s.keys===0) return { blocked:'locked' };
  if(t==='w' && s.raining) return { blocked:'flooded' };
  if(t==='s' && !s.raining) return { blocked:'sprout' };
  if(PETALS[t] && s.pollen!==t.toUpperCase()) return { blocked:'petals' };
  if(MOLE[t] && moleUp(t,s.moves)) return { blocked:'mole' };
  if(t===DIG && s.segs.length<DIG_MIN) return { blocked:'dig' };
  const ev = { type:'move', from: head, via:null, portal:false };
  let dest = [nx,ny];
  if(t>='1' && t<='9'){ const p = partner(s,nx,ny); if(p){ dest=p; ev.portal=true; ev.via=[nx,ny]; } }
  if(snailAt(s,dest[0],dest[1])) return { blocked:'snail' };
  const len = s.segs.length;
  let newLen = len;
  if(t==='+') newLen = len+1;
  if(t==='-') newLen = Math.max(1,len-1);
  if(t===DIG) newLen = len-1;
  const newSegs = [dest, ...s.segs].slice(0,newLen);
  const hits=[]; for(let i=1;i<newSegs.length;i++) if(newSegs[i][0]===dest[0]&&newSegs[i][1]===dest[1]) hits.push(i);
  // on soft soil the head may burrow past one stretch of its own body (index 2 is the neck: no folding back)
  if(hits.length && !(tileAt(s,dest[0],dest[1])===SOFT && hits.length===1 && hits[0]>=4)) return { blocked:'body' };
  if(hits.length) ev.cross = [dest[0],dest[1]];
  // a beetle in the way gets pushed one tile on (sliding further over wet leaves), if there's room for it
  let beetles = s.beetles||[];
  const bi = beetleAt(s,dest[0],dest[1]);
  if(bi>=0){
    const free = (x,y) => BEETLE_OK[tileAt(s,x,y)] && !newSegs.some(q=>q[0]===x&&q[1]===y) && !snailAt(s,x,y) && beetleAt(s,x,y)<0;
    let bx = dest[0]+d[0], by = dest[1]+d[1];
    if(!free(bx,by)) return { blocked:'beetle' };
    const path = [[bx,by]];
    while(tileAt(s,bx,by)==='i' && free(bx+d[0],by+d[1])){ bx+=d[0]; by+=d[1]; path.push([bx,by]); }
    beetles = beetles.map((b,i)=>i===bi?{x:bx,y:by}:{...b});
    ev.pushed = { i:bi, from:[dest[0],dest[1]], path };
  }
  // a hedge lets the head in only if the worm (or a beetle) is still holding a flower after this move
  if(t==='H' && !onFlower(s,newSegs) && !beetleOnFlower(s,beetles)) return { blocked:'hedge' };
  const ns = cloneState(s);
  ns.beetles = beetles.map(b=>({...b}));
  ns.segs = newSegs; ns.moves++;
  ev.eaten = null;
  if(t==='K'){ ns.keys++; ns.grid[ny][nx]='.'; ev.eaten='K'; }
  if(t==='G'){ ns.keys--; ns.grid[ny][nx]='.'; ev.eaten='G'; }
  if(t==='+'||t==='-'){ ns.grid[ny][nx]='.'; ev.eaten=t; }
  if(t===DIG){ ns.grid[ny][nx]='.'; ev.dug=[nx,ny]; }
  // a turnaround mushroom (T) is eaten and the worm turns around: its tail becomes the head
  if(t==='T'){ ns.grid[ny][nx]='.'; ns.segs=newSegs.slice().reverse(); ev.eaten='T'; ev.turn=true; }
  if(t==='C'){ ns.grid[ny][nx]='c'; ev.eaten='C'; }
  if(t==='R'){ ns.raining=!s.raining; ev.rain=ns.raining; }
  if(POLLEN[t] && s.pollen!==t){ ns.pollen=t; ev.pollen=t; }
  if(t==='L'){ ev.swung=[]; for(let yy=0;yy<ns.h;yy++) for(let xx=0;xx<ns.w;xx++){ const c=ns.grid[yy][xx]; if(c!=='='&&c!=='|') continue;
      if(newSegs.some(q=>q[0]===xx&&q[1]===yy)) continue; ns.grid[yy][xx]= c==='='?'|':'='; ev.swung.push([xx,yy]); } }
  // crumbling tiles fall once nothing stands on them
  ev.crumbled = [];
  for(const p of s.segs){
    if(tileAt(ns,p[0],p[1])!=='x') continue;
    if(!newSegs.some(q=>q[0]===p[0]&&q[1]===p[1])){ ns.grid[p[1]][p[0]]=' '; ev.crumbled.push([p[0],p[1]]); }
  }
  return { state:ns, ev };
}

// returns {state, ev} or {blocked: reason}. One swipe is one move, even when it slides.
function step(s, dirKey){
  if(s.status!=='play') return { blocked:'over' };
  let r = advance(s,dirKey);
  if(r.blocked) return r;
  // wet leaves: keep sliding the same way until the head is off the leaves or something is in the way
  const slide = [];
  for(let n=0; n<s.w*s.h; n++){
    const h = r.state.segs[0];
    // a turnaround ends the move: the new head doesn't carry on sliding
    if(r.ev.turn||tileAt(r.state,h[0],h[1])!=='i') break;
    r.state.moves = s.moves; const nx = advance(r.state,dirKey);
    if(nx.blocked) break;
    slide.push(r); r = nx;
  }
  for(const x of slide) x.state.moves = s.moves+1;
  const ns = r.state, ev = r.ev;
  ns.moves = s.moves+1;
  if(slide.length) ev.slide = slide;
  const newSegs = ns.segs, dest = newSegs[0];
  // snails slide one tile after every move, turning around when something is in the way
  if(ns.snails.length){ ev.snails=[];
    for(const n of ns.snails){ const tx=n.x+n.dx, ty=n.y+n.dy; const from=[n.x,n.y];
      const free = tileAt(ns,tx,ty)==='.' && !newSegs.some(q=>q[0]===tx&&q[1]===ty) && !ns.snails.some(o=>o!==n&&o.x===tx&&o.y===ty) && beetleAt(ns,tx,ty)<0;
      if(free){ n.x=tx; n.y=ty; ev.snails.push({from,to:[tx,ty],turned:false}); } else { n.dx=-n.dx; n.dy=-n.dy; ev.snails.push({from,to:from,turned:true}); } } }
  if(tileAt(ns,dest[0],dest[1])==='E'){
    const left = countChar(ns,'C');
    if(left===0 && newSegs.length===ns.exitLen){ ns.status='won'; ev.won=true; }
    else ev.exitNote = left>0 ? 'flags' : 'length';
  }
  return { state:ns, ev };
}
const LEVELS = [
 { name:"First wiggle", hint:"Swipe along the grid to crawl. Reach the burrow.", par:6,
   exitLen:3, worm:[[2,0],[1,0],[0,0]],
   map:[
    "...   ",
    "  .   ",
    "  ....",
    "     E" ]},
 { name:"Clover Corner", hint:"", par:8,
   exitLen:3, worm:[[4,6],[4,5],[4,4]],
   map:[
    "  E. ",
    "   . ",
    "  ...",
    " ....",
    "  ...",
    "   ..",
    "   .." ]},
 { name:"Mint Hedge", hint:"", par:7,
   exitLen:3, worm:[[1,5],[2,5],[3,5]],
   map:[
    "   E  ",
    ".. .. ",
    " .... ",
    " .... ",
    " ..   ",
    " ...  " ]},
 { name:"Bluebell Path", hint:"", par:5,
   exitLen:3, worm:[[3,1],[3,2],[3,3]],
   map:[
    " .   ",
    " ... ",
    " ... ",
    "E....",
    "  .  ",
    "   ..",
    "   .." ]},
 { name:"Poppy Ridge", hint:"", par:12,
   exitLen:3, worm:[[4,0],[3,0],[2,0]],
   map:[
    "  ... ",
    "    ..",
    ".. . .",
    ".... .",
    "E. ...",
    "     .",
    "     ." ]},
 { name:"Sprout Steps", hint:"", par:8,
   exitLen:3, worm:[[3,2],[3,3],[3,4]],
   map:[
    "      ",
    " C..  ",
    " .... ",
    " ...  ",
    "  ....",
    "  E..." ]},
 { name:"Flag stops", hint:"Touch every flag before the burrow opens.", par:24,
   exitLen:3, worm:[[3,2],[3,3],[3,4]],
   map:[
    "C..  ..C",
    "...  ...",
    " ...... ",
    "   ..   ",
    "   ..E  " ]},
 { name:"Rhubarb Meadow", hint:"", par:11,
   exitLen:3, worm:[[4,3],[3,3],[2,3]],
   map:[
    "     ",
    "  .C ",
    "  ...",
    "  ...",
    "   ..",
    ".E..." ]},
 { name:"Sunny Maze", hint:"", par:15,
   exitLen:3, worm:[[2,4],[2,5],[2,6]],
   map:[
    "    .. ",
    "    E  ",
    "   ... ",
    "  .....",
    "  .....",
    ".C.....",
    ".... . ",
    ".C.    " ]},
 { name:"Pebble Loop", hint:"", par:16,
   exitLen:3, worm:[[2,5],[3,5],[4,5]],
   map:[
    ".E.. .",
    "   ...",
    "   C..",
    "   ...",
    "  ....",
    "......",
    "    C.",
    "      " ]},
 { name:"Garden path", hint:"", par:10,
   exitLen:4, worm:[[0,4],[0,3],[0,2]],
   map:[
    "  ..  ",
    "   E. ",
    "..C . ",
    "...+..",
    "..    ",
    "..    " ]},
 { name:"Buttercup Bend", hint:"", par:7,
   exitLen:4, worm:[[2,0],[3,0],[4,0]],
   map:[
    " .....",
    " ..C  ",
    " ...  ",
    "E+.   ",
    " .    " ]},
 { name:"Misty Spiral", hint:"", par:10,
   exitLen:2, worm:[[5,3],[4,3],[3,3]],
   map:[
    "  .   ",
    " ...  ",
    "E. C. ",
    "   ...",
    "  .-..",
    " ...  " ]},
 { name:"Bumble Glade", hint:"", par:11,
   exitLen:2, worm:[[4,3],[3,3],[2,3]],
   map:[
    " .E  ",
    " .   ",
    "-..C ",
    "  ...",
    "   .." ]},
 { name:"Turnip Lane", hint:"", par:14,
   exitLen:2, worm:[[4,2],[3,2],[2,2]],
   map:[
    ".-  . ",
    "..... ",
    "......",
    ". .C  ",
    "E     ",
    "      " ]},
 { name:"Bramble Trail", hint:"", par:15,
   exitLen:2, worm:[[3,2],[3,3],[3,4]],
   map:[
    " C...",
    "  .  ",
    "  .. ",
    " ....",
    "E.-..",
    "    .",
    "     " ]},
 { name:"Honey Row", hint:"", par:19,
   exitLen:4, worm:[[2,2],[3,2],[4,2]],
   map:[
    "      ",
    "   ...",
    "  ...C",
    "....  ",
    ". .+..",
    ".     ",
    ".E..  " ]},
 { name:"Tight turn", hint:"Mushrooms shrink you. Peaches grow you. The burrow needs exactly the length shown.", par:21,
   exitLen:4, worm:[[6,5],[6,6],[6,7],[6,8]],
   map:[
    " .C     ",
    " ..     ",
    " .      ",
    " ...+..E",
    " .    . ",
    " ..-... ",
    "      . ",
    "      . ",
    "      . " ]},
 { name:"Peach orchard", hint:"Peaches make you longer. Sometimes longer is just right.", par:20,
   exitLen:3, worm:[[1,2],[2,2],[3,2]],
   map:[
    "... .E",
    "....+.",
    "....C-",
    "  ... ",
    "  ..  ",
    "  C   " ]},
 { name:"Sage Nook", hint:"", par:28,
   exitLen:3, worm:[[3,4],[2,4],[1,4]],
   map:[
    "  .. E",
    "  C .-",
    ". ... ",
    "....  ",
    "....  ",
    "....  ",
    "C+.   ",
    " .    " ]},
 { name:"Snail Burrow", hint:"", par:12,
   exitLen:4, worm:[[3,0],[2,0],[1,0]],
   map:[
    "......",
    " +.x..",
    " C....",
    "  C...",
    "     .",
    "    E.",
    "      " ]},
 { name:"Dandelion Knoll", hint:"", par:13,
   exitLen:2, worm:[[4,5],[5,5],[6,5]],
   map:[
    "  .C   ",
    " ..xC  ",
    "E.-... ",
    " ... . ",
    "   .. x",
    "   ...." ]},
 { name:"Parsley Hollow", hint:"", par:14,
   exitLen:2, worm:[[5,3],[5,2],[5,1]],
   map:[
    "E.    ",
    " .  ..",
    "....C.",
    " C..x.",
    "-.   x",
    ".     " ]},
 { name:"Daisy Plot", hint:"", par:20,
   exitLen:4, worm:[[0,0],[1,0],[2,0]],
   map:[
    "...C   ",
    ".  .   ",
    ".  x   ",
    "C..+x  ",
    ".x...  ",
    "x. . . ",
    "x. .E. " ]},
 { name:"Thistle Dell", hint:"", par:11,
   exitLen:4, worm:[[3,1],[2,1],[1,1]],
   map:[
    "  ...+",
    " ....C",
    "  x.C ",
    "E..xx ",
    " . .  ",
    " .    " ]},
 { name:"Lilac Corner", hint:"", par:14,
   exitLen:2, worm:[[4,3],[4,4],[4,5]],
   map:[
    ".E... ",
    "  C.. ",
    " .-.. ",
    "   ...",
    "  Cx..",
    "   .. ",
    "  ..x ",
    "   .. " ]},
 { name:"Beetle Hedge", hint:"", par:13,
   exitLen:2, worm:[[2,6],[3,6],[4,6]],
   map:[
    "       ",
    "   xE. ",
    "     C ",
    "  .-.x.",
    " ......",
    " ....C.",
    "...... " ]},
 { name:"Juniper Path", hint:"", par:14,
   exitLen:4, worm:[[3,2],[3,1],[3,0]],
   map:[
    ".. ..E",
    ".. .. ",
    "   .  ",
    "  .x+.",
    "  C.C.",
    "    .." ]},
 { name:"Brittle bend", hint:"", par:16,
   exitLen:3, worm:[[1,6],[2,6],[3,6]],
   map:[
    "x     ",
    "E     ",
    "x..x. ",
    "  .xx ",
    "   ...",
    " ..xCx",
    " ....C" ]},
 { name:"Crumble", hint:"Dry patches sink into the soil once you've crawled off them.", par:20,
   exitLen:3, worm:[[1,1],[0,1],[0,0]],
   map:[
    ". Cxx.C  ",
    "..xxxxx  ",
    "  xx xx  ",
    "  Cxxxx..",
    "        E" ]},
 { name:"Lock and key", hint:"Each key opens one gate.", par:14,
   exitLen:3, worm:[[0,2],[0,1],[0,0]],
   map:[
    " ...  .C.",
    ".K.G...K.",
    "...  G...",
    "     E   " ]},
 { name:"Mossy Ridge", hint:"", par:15,
   exitLen:2, worm:[[3,3],[2,3],[1,3]],
   map:[
    ".     ",
    "-     ",
    "GCx.x ",
    " .... ",
    " Kx.. ",
    "E..C. " ]},
 { name:"Fern Steps", hint:"", par:19,
   exitLen:4, worm:[[5,1],[5,2],[5,3]],
   map:[
    " ..x  ",
    "  ....",
    "   .C.",
    "  ....",
    "  +.. ",
    " G..  ",
    " . .. ",
    " CEK  " ]},
 { name:"Acorn Meadow", hint:"", par:17,
   exitLen:4, worm:[[3,5],[4,5],[5,5]],
   map:[
    " C.  E",
    " C.x G",
    " x.+x.",
    "  ...K",
    "   xxx",
    "   ...",
    "     ." ]},
 { name:"Rosy Maze", hint:"", par:17,
   exitLen:3, worm:[[0,1],[0,2],[0,3]],
   map:[
    "xx  ..",
    ".x  .E",
    ".- +x.",
    ".... G",
    "   K.C",
    "   C. ",
    "      " ]},
 { name:"Twig Loop", hint:"", par:24,
   exitLen:4, worm:[[3,4],[3,5],[3,6]],
   map:[
    "     E",
    "    ..",
    "    C.",
    "     G",
    "xK ...",
    ".x .C.",
    ".+... ",
    "..x.. " ]},
 { name:"Pumpkin Bend", hint:"", par:14,
   exitLen:4, worm:[[0,2],[1,2],[2,2]],
   map:[
    " x.x   ",
    ".xKx   ",
    "....   ",
    "xx.. . ",
    "CC GE. ",
    "+.. .  ",
    " ..    " ]},
 { name:"Dewy Spiral", hint:"", par:21,
   exitLen:2, worm:[[4,5],[3,5],[2,5]],
   map:[
    "      ",
    "     E",
    "  ....",
    "  .x  ",
    " x ...",
    "......",
    "C. G x",
    ".. -CK" ]},
 { name:"Dry spell", hint:"Dry patches and a locked gate. Plan before you crawl.", par:15,
   exitLen:3, worm:[[4,3],[4,2],[4,1]],
   map:[
    "    .",
    "  GC.",
    "E .x.",
    ".xK..",
    " .. x",
    " .xC." ]},
 { name:"Willow Glade", hint:"", par:17,
   exitLen:4, worm:[[4,3],[4,4],[4,5]],
   map:[
    "  .KC. ",
    "  .+.. ",
    " x...  ",
    "   ..  ",
    "E. x.  ",
    "..Gx.  ",
    ".x C.  " ]},
 { name:"Wormholes", hint:"Matching portals connect. Crawl in one, pop out the other.", par:16,
   exitLen:3, worm:[[0,3],[1,3],[2,3]],
   map:[
    "EG..  ..2",
    " ...  .C.",
    ".1..  1..",
    "...3     ",
    "      2..",
    "      .K.",
    "      ..3" ]},
 { name:"Primrose Lane", hint:"", par:12,
   exitLen:2, worm:[[1,3],[1,4],[1,5]],
   map:[
    "E  1  ",
    ".. C  ",
    "G.-K  ",
    " ..xx ",
    " .xxx ",
    " .1C  " ]},
 { name:"Cosy Trail", hint:"", par:9,
   exitLen:4, worm:[[5,3],[5,2],[5,1]],
   map:[
    "   .  ",
    "   ...",
    " K.1..",
    " ..C..",
    "+1CG  ",
    "E .   " ]},
 { name:"Cricket Row", hint:"", par:13,
   exitLen:3, worm:[[6,6],[6,5],[6,4]],
   map:[
    "       ",
    ".      ",
    "G      ",
    "Ex-.C.1",
    ".1C.x..",
    "..+  x.",
    ".x.K .." ]},
 { name:"Radish Nook", hint:"", par:14,
   exitLen:4, worm:[[3,5],[4,5],[5,5]],
   map:[
    "   C1K",
    "  x. E",
    "   ...",
    " C..1.",
    "Gx...+",
    "x.x...",
    "      ",
    "      " ]},
 { name:"Tulip Burrow", hint:"", par:9,
   exitLen:3, worm:[[5,5],[4,5],[3,5]],
   map:[
    "    + ",
    "   1.G",
    "   E x",
    "  xxC.",
    "  C ..",
    " 1....",
    " -..K." ]},
 { name:"Rabbit holes", hint:"", par:18,
   exitLen:3, worm:[[5,6],[4,6],[3,6]],
   map:[
    "    xE",
    "C.  . ",
    "C.x.. ",
    " x..  ",
    " .... ",
    "   ..1",
    "  1...",
    "    .." ]},
 { name:"The long way", hint:"Think about the order. Sunken patches don't come back.", par:13,
   exitLen:3, worm:[[0,4],[0,5],[0,6],[1,6]],
   map:[
    "  .C      ",
    "  .1   E  ",
    "  x    G  ",
    "  x    .  ",
    ".-...+... ",
    ".     1K. ",
    "...       " ]},
 { name:"Burrow run", hint:"", par:18,
   exitLen:4, worm:[[6,6],[6,5],[6,4],[6,3]],
   map:[
    " E.C   ",
    "Gx.1   ",
    "x..x 1x",
    "   .. .",
    "  . x .",
    " C.Kx..",
    " ....x." ]},
 { name:"Orchard tunnels", hint:"Portals, a gate and three bites of fruit. Mind your length.", par:30,
   exitLen:3, worm:[[5,4],[5,3],[5,2],[5,1]],
   map:[
    "    KC",
    "   .+.",
    " .1...",
    "  ....",
    "    ..",
    " .....",
    "-.1-..",
    " .E CG" ]},
 { name:"April showers", hint:"Step on a cloud stone to start or stop the rain. Rain grows leaf bridges and floods puddles.", par:15,
   exitLen:3, worm:[[0,2],[0,3],[0,4]],
   map:[
    "..R       ",
    ". .       ",
    "...sss.w.E",
    ".     .R. ",
    ".         " ]},
 { name:"Petal Knoll", hint:"", par:13,
   exitLen:3, worm:[[1,4],[1,3],[1,2]],
   map:[
    "   CE.",
    "   K  ",
    " .C.xG",
    "s. ..R",
    "..R.w ",
    "sx-+  ",
    "      " ]},
 { name:"Hazel Hollow", hint:"", par:13,
   exitLen:3, worm:[[5,7],[4,7],[3,7]],
   map:[
    "  s.wE",
    "  RwxC",
    "  K.-G",
    "  ..C ",
    "  +.R ",
    "   .x.",
    "    ..",
    "   ..." ]},
 { name:"Ladybug Plot", hint:"", par:11,
   exitLen:4, worm:[[5,2],[5,3],[5,4]],
   map:[
    "   GR  ",
    "  ..C  ",
    "  R ..s",
    "  .+x.K",
    "  ExC.w",
    "  .ws x" ]},
 { name:"Cloudy key", hint:"", par:18,
   exitLen:3, worm:[[2,4],[3,4],[4,4]],
   map:[
    "EsC   ",
    "R .G  ",
    ".  .  ",
    ".  .C ",
    "s ....",
    ".R. . ",
    "K.w   " ]},
 { name:"Marigold Dell", hint:"", par:18,
   exitLen:4, worm:[[3,6],[4,6],[5,6]],
   map:[
    "GERsxRw",
    "w .   .",
    "    K..",
    "   +. .",
    "   .Cxs",
    "   x.C ",
    "   ...x" ]},
 { name:"Clover Hollow", hint:"", par:15,
   exitLen:3, worm:[[2,5],[2,6],[2,7]],
   map:[
    "E.    ",
    " s.C  ",
    "  .KRR",
    "   w.-",
    "..xxw+",
    "Gx.s  ",
    " C.   ",
    "  .x  " ]},
 { name:"Muddy boots", hint:"", par:18,
   exitLen:3, worm:[[6,6],[5,6],[4,6]],
   map:[
    "    E  ",
    "   C.  ",
    "   s   ",
    "   xx .",
    "s..x...",
    ".R.. wx",
    "C..R..." ]},
 { name:"Drizzle", hint:"Two cloud stones, two flags, and fruit to balance your length.", par:29,
   exitLen:3, worm:[[0,5],[1,5],[2,5]],
   map:[
    ". E   ",
    "s R.  ",
    "....  ",
    ".wC..C",
    "R+... ",
    "....  ",
    "s-.   " ]},
 { name:"Puddle jumping", hint:"Leaves need rain, puddles need sun. Two flags to visit.", par:34,
   exitLen:3, worm:[[1,3],[2,3],[3,3]],
   map:[
    " .  .. ",
    "...R.E.",
    "s.x  ..",
    "C... w.",
    " Cw x..",
    " ss Rw.",
    "     .." ]},
 { name:"River crossing", hint:"Bridges only go one way. Step on a crank to swing every free bridge a quarter turn.", par:18,
   exitLen:3, worm:[[1,4],[0,4],[0,3]],
   map:[
    "...~...~.E",
    ".L.|.L.~..",
    "...=...|..",
    "...~...~..",
    "...~..C~.." ]},
 { name:"Mint Plot", hint:"", par:9,
   exitLen:4, worm:[[3,3],[3,4],[3,5]],
   map:[
    "   . x ",
    "~~~~~=~",
    "... C+ ",
    ".x.... ",
    "   .L. ",
    "   .CxE" ]},
 { name:"Bluebell Dell", hint:"", par:22,
   exitLen:3, worm:[[6,3],[5,3],[4,3],[3,3]],
   map:[
    " .LE L ",
    " +x  .-",
    " ..  -x",
    "  C....",
    "~~~~~==",
    "    xCx",
    "       " ]},
 { name:"Swing bridges", hint:"A bridge you're standing on won't turn. Use that.", par:28,
   exitLen:3, worm:[[1,2],[2,2],[3,2]],
   map:[
    ".. .|.. ",
    ".. L~...",
    "....~.C.",
    "....~ ..",
    "||~~~~~~",
    "....~. L",
    "C..E~..." ]},
 { name:"Poppy Corner", hint:"", par:17,
   exitLen:3, worm:[[0,2],[0,1],[0,0]],
   map:[
    "..C~   ",
    ".-+|.  ",
    "...~.  ",
    ".C ~E  ",
    " .L~   ",
    "  .~x  " ]},
 { name:"Mill stream", hint:"", par:15,
   exitLen:3, worm:[[0,3],[0,2],[0,1]],
   map:[
    "C. ~  ",
    "...~  ",
    ".. ~  ",
    "...~  ",
    ". L~E.",
    "  .|C." ]},
 { name:"Sprout Hedge", hint:"", par:17,
   exitLen:5, worm:[[1,1],[2,1],[3,1],[4,1]],
   map:[
    "   C-  ",
    " ..... ",
    "x..L x ",
    "....+. ",
    "x  Lx. ",
    "~~~~=~~",
    "    C  ",
    "  . x. ",
    "  .E+  " ]},
 { name:"Rhubarb Path", hint:"", par:27,
   exitLen:5, worm:[[3,0],[2,0],[1,0],[0,0]],
   map:[
    "....=Cx",
    ".x .~..",
    "CL +~+E",
    "-  x~  ",
    "   .~  ",
    "    ~  ",
    "    ~  " ]},
 { name:"Reed maze", hint:"One bridge, two cranks, and dry ground on both banks.", par:28,
   exitLen:3, worm:[[6,3],[6,4],[6,5]],
   map:[
    "..x  ~  ",
    "E . x~  ",
    ".L.xx~  ",
    "xL x.=. ",
    "   ..~. ",
    "   .C~..",
    "   ..~.x",
    "    .~C.",
    "     ~  " ]},
 { name:"Long bridge", hint:"", par:39,
   exitLen:4, worm:[[2,1],[2,2],[2,3]],
   map:[
    "  .+   ",
    ".L..  C",
    "  ... E",
    "  .....",
    "  -....",
    "   ...+",
    "  CL   ",
    "~~~|~~~",
    "  ..   " ]},
 { name:"Sunny Ridge", hint:"", par:23,
   exitLen:3, worm:[[4,2],[4,3],[4,4]],
   map:[
    "   ..  ",
    "  ..1  ",
    "..-..  ",
    "CG ..+ ",
    ".  x.x ",
    " .K..x ",
    "..  1  ",
    "E.     ",
    ".C     " ]},
 { name:"Pebble Steps", hint:"", par:13,
   exitLen:3, worm:[[4,2],[3,2],[2,2]],
   map:[
    " 1.x1   ",
    " . xx.  ",
    " .....  ",
    "    ... ",
    " GC...  ",
    " x.x C  ",
    "   + .. ",
    "  -.EK  " ]},
 { name:"Buttercup Meadow", hint:"", par:34,
   exitLen:2, worm:[[3,5],[3,4],[3,3]],
   map:[
    "     ..",
    "      -",
    "1..G K.",
    "..C....",
    "  x.  -",
    "C+1.  E",
    "       " ]},
 { name:"Misty Maze", hint:"", par:10,
   exitLen:5, worm:[[3,2],[4,2],[5,2],[6,2]],
   map:[
    " .+C.+1E",
    "  Gx.C-.",
    "   .... ",
    "    xxx.",
    "    1...",
    "     K  ",
    "    ..  " ]},
 { name:"Bumble Loop", hint:"", par:12,
   exitLen:2, worm:[[4,1],[4,2],[4,3]],
   map:[
    " -x .  ",
    " Gxx.  ",
    "   C.  ",
    " .-K..x",
    "  .C x ",
    "  x  xE",
    " 1+  1 " ]},
 { name:"Turnip Bend", hint:"", par:24,
   exitLen:3, worm:[[0,1],[1,1],[2,1],[3,1]],
   map:[
    "       ",
    ".... . ",
    ".1..C.x",
    "C  - G-",
    "  ..1 K",
    "   x   ",
    "  E+x  " ]},
 { name:"Bramble Spiral", hint:"", par:13,
   exitLen:5, worm:[[2,6],[3,6],[4,6],[5,6]],
   map:[
    "   .1  ",
    "  EK.  ",
    "  .x.  ",
    " Cx1   ",
    " +x.   ",
    "   x.  ",
    "  .... ",
    ".-..C. ",
    ".x+.G  " ]},
 { name:"Patchwork", hint:"Every dry patch gets one visit. Plan the whole route first.", par:18,
   exitLen:4, worm:[[1,2],[0,2],[0,3],[0,4]],
   map:[
    "  Cxxxx  ",
    "  xxxxx  ",
    "..xx xx  ",
    ". xxxxC  ",
    ". Cxxxx..",
    "        E" ]},
 { name:"Gatekeeper", hint:"One key, two flags, and the path keeps sinking behind you.", par:20,
   exitLen:3, worm:[[6,3],[5,3],[4,3]],
   map:[
    "xxC EC.",
    "K.x1. .",
    " Gxx .x",
    "  1x...",
    "     .." ]},
 { name:"Double back", hint:"Two tight rooms. Be short enough to turn in each, and long enough at the end.", par:42,
   exitLen:5, worm:[[8,4],[8,5],[8,6],[8,7],[8,8]],
   map:[
    ".C    C.  ",
    "..    ..  ",
    " .    .   ",
    " ..+..-...",
    " .      ..",
    " ..-.+...E",
    "        . ",
    "        . ",
    "        . " ]},
 { name:"Honey Glade", hint:"", par:35,
   exitLen:4, worm:[[7,4],[6,4],[5,4],[4,4]],
   map:[
    "     L",
    "  .E.R.",
    "  s....K.",
    "~~~=~~~|~~",
    "   .....",
    "  .....",
    "  .C w-.s",
    "  wx G.R.+",
    "      ..LC" ]},
 { name:"Sage Lane", hint:"", par:21,
   exitLen:5, worm:[[1,6],[1,7],[1,8],[1,9]],
   map:[
    "   ~",
    "   ~",
    "   ~",
    "   ~ E.xw",
    "   ~  .. .",
    " x ~G.xL.+",
    "s..~+.C.s",
    "L..~. K.",
    "..R|.C.R",
    ".. ~  ..-",
    " ..~  ." ]},
 { name:"Snail Trail", hint:"", par:28,
   exitLen:3, worm:[[3,2],[3,3],[3,4]],
   map:[
    "    w",
    "    .",
    "G....",
    "s x..",
    "..C..",
    ".+-RK",
    "   ..",
    "   s.C ..",
    "~~~~|~~=~",
    "    R..LE" ]},
 { name:"Dandelion Row", hint:"", par:42,
   exitLen:3, worm:[[9,3],[8,3],[7,3],[6,3]],
   map:[
    " ~E..",
    " ~  .s....",
    " ~    ....",
    " ~   G....",
    " ~   s x",
    ".|.R.L-.",
    " ~+R.C K",
    " ~.-.w",
    " ~..C",
    " ~  ." ]},
 { name:"Parsley Nook", hint:"", par:21,
   exitLen:3, worm:[[1,6],[2,6],[3,6]],
   map:[
    "   .EG",
    "~~~~~=~~",
    "CLw. ..",
    ".K s  +L",
    "..Cw..x.",
    ". -..",
    ".....",
    ".RR" ]},
 { name:"Monsoon", hint:"The sky changes twice before you're home.", par:20,
   exitLen:3, worm:[[1,3],[2,3],[3,3]],
   map:[
    "     w.",
    "     .R",
    " xxC .w",
    " ...  .",
    "  sR..x",
    " ..... ",
    "ExsswC " ]},
 { name:"Daisy Burrow", hint:"", par:30,
   exitLen:4, worm:[[6,9],[5,9],[4,9],[3,9]],
   map:[
    "      .E.",
    "      .C.",
    "~~~~~~=~~",
    "      R",
    "    ...",
    "   ...R.",
    "   L+w..",
    "    s.C.",
    " .Ls  .",
    "-......",
    "   KG ." ]},
 { name:"Thistle Knoll", hint:"", par:36,
   exitLen:4, worm:[[5,4],[5,5],[5,6]],
   map:[
    "    .",
    "    K C..",
    "    +.L",
    "    R.+.",
    "    ..",
    "G..w..s",
    "-.....w",
    "~~=~~~~~~",
    "..xR",
    ".CE" ]},
 { name:"Clockwork", hint:"Everything at once. Good luck.", par:27,
   exitLen:3, worm:[[6,2],[5,2],[4,2],[3,2]],
   map:[
    "Ex-.C  ",
    ".-xK.  ",
    "x  ....",
    "  Cx1G.",
    "     +.",
    "     1." ]},
 { name:"Thunderhead", hint:"Rain, a river and ground that won't hold you twice.", par:27,
   exitLen:4, worm:[[2,5],[3,5],[4,5],[5,5]],
   map:[
    "      ~ ",
    "     .~ ",
    "    x.~ ",
    "    .L~E",
    " R. wL~x",
    "wx....|.",
    "sC s R~x",
    " Cx. x~ " ]},
 { name:"Lilac Hollow", hint:"", par:16,
   exitLen:4, worm:[[8,5],[8,4],[8,3],[8,2]],
   map:[
    "        sE",
    ".       .L",
    "+      1.",
    "...    ..",
    "C....  C..",
    ".w  ..  ..",
    "1. -KG  .R",
    "~~~|~~~~~~",
    "  R." ]},
 { name:"Beetle Plot", hint:"", par:33,
   exitLen:3, worm:[[3,8],[2,8],[1,8]],
   map:[
    "     ...R",
    "     .1...",
    "       -.K",
    "     .  .",
    "     .E.",
    "  ..GL.+",
    "~~~=~~~~~~",
    " C..C..",
    " .....1..",
    "     .RwL",
    "      .s" ]},
 { name:"Juniper Dell", hint:"", par:22,
   exitLen:4, worm:[[6,5],[5,5],[4,5]],
   map:[
    "1 .~",
    "K.E~   .1",
    ".. ~   ...",
    " C ~. R.L",
    " ..|. .L.+",
    "  .~... RC",
    "  G|w+  -s",
    "   ~..  .",
    "  .~.",
    "   ~",
    "   ~" ]},
 { name:"Mossy Corner", hint:"", par:25,
   exitLen:3, worm:[[2,6],[2,7],[2,8]],
   map:[
    " ...",
    " .CE",
    "   w.",
    "   .1",
    "~~~~|~~~~",
    "  .w...",
    " R...G",
    "s...",
    "LL.. -",
    "+R .KC",
    "..1." ]},
 { name:"Fern Hedge", hint:"", par:31,
   exitLen:3, worm:[[0,6],[0,7],[0,8]],
   map:[
    "    ~",
    "    ~ E",
    "    ~ G",
    "    ~..",
    "    ~.",
    "  -.|.",
    "..1L=ws",
    "... ~ C",
    ".K.R~ ...",
    ".C  ~ .1.",
    ".   ~.+R." ]},
 { name:"Tempest", hint:"", par:26,
   exitLen:4, worm:[[5,2],[5,3],[5,4],[5,5]],
   map:[
    "    ~   ",
    "    ~.  ",
    "    ~.L ",
    "   R~.ws",
    " Kx.|.xC",
    "L.R.~.CG",
    "xE .|s  " ]},
 { name:"Acorn Path", hint:"", par:39,
   exitLen:3, worm:[[4,8],[5,8],[6,8],[7,8]],
   map:[
    "  ~",
    "  ~",
    "  ~",
    "  ~ .C",
    "  ~KC  L1.",
    "--|.+. .RE",
    ". ~ sR .",
    "..~  . .",
    "s.|.....",
    "  ~.....",
    "  ~Gw. 1" ]},
 { name:"Rosy Ridge", hint:"", par:29,
   exitLen:3, worm:[[7,2],[6,2],[5,2],[4,2]],
   map:[
    "      RCsR",
    "~~~~~~~=~~",
    "    .....",
    "    -1..K",
    "   1....w.",
    "..L.-.G",
    " .E...",
    " C+." ]},
 { name:"Cloudburst", hint:"", par:31,
   exitLen:3, worm:[[4,5],[3,5],[2,5]],
   map:[
    "      R.",
    "      xE",
    "  +.. ..",
    " .x..wCR",
    ".-x.x  s",
    "  ...  .",
    "  w    C" ]},
 { name:"Twig Steps", hint:"", par:27,
   exitLen:5, worm:[[4,5],[4,4],[4,3],[4,2]],
   map:[
    "    .=..Es",
    "    G~ L -",
    "    .~",
    "1   .~",
    "+   .~",
    ".C.R.~",
    "R.+..~K1",
    ".w...=...",
    "     ~..C",
    "     ~ ." ]},
 { name:"Slowpoke Lane", hint:"", par:9,
   exitLen:3, worm:[[1,4],[2,4],[3,4]],
   map:[
    "      ",
    "      ",
    "  C.E ",
    ".....<",
    "......",
    "..C. ." ]},
 { name:"Shell Corner", hint:"", par:18,
   exitLen:3, worm:[[5,4],[5,5],[5,6]],
   map:[
    "      ",
    "      ",
    ".Cv   ",
    "E.. . ",
    "......",
    " .....",
    " .. ..",
    " .C .." ]},
 { name:"Slime Trail", hint:"", par:11,
   exitLen:3, worm:[[3,0],[3,1],[3,2]],
   map:[
    "   ...",
    "   ...",
    "  C.^.",
    "  ....",
    "    E " ]},
 { name:"Garden Patrol", hint:"", par:22,
   exitLen:3, worm:[[3,2],[3,3],[3,4]],
   map:[
    "   ....",
    "  ...C ",
    "  .....",
    "  ...  ",
    " ...   ",
    "....   ",
    "C^...E ",
    "  ..   " ]},
 { name:"Snail Mail", hint:"", par:16,
   exitLen:3, worm:[[4,4],[3,4],[2,4]],
   map:[
    " .    ",
    ".E.   ",
    "  .   ",
    ". .C  ",
    "......",
    "C>...." ]},
 { name:"Spiral Shells", hint:"", par:14,
   exitLen:4, worm:[[4,1],[4,2],[4,3],[4,4]],
   map:[
    " .x.   ",
    "G+Cx.  ",
    ".C  .  ",
    "x..x.  ",
    " ..-.  ",
    " ^^xKx ",
    " E x   ",
    "   x   " ]},
 { name:"Dewdrop Dash", hint:"", par:13,
   exitLen:4, worm:[[3,3],[3,4],[3,5],[3,6]],
   map:[
    ".vKE    ",
    "C. +x.. ",
    "..  xx..",
    "C.x.x xG",
    "   ...  ",
    "  ...   ",
    "  ..^   ",
    "  x-    ",
    "  ..    " ]},
 { name:"Mossy Crossing", hint:"", par:24,
   exitLen:4, worm:[[2,6],[2,5],[2,4],[2,3]],
   map:[
    "        ",
    "        ",
    "E v.    ",
    "x .x.   ",
    ">.. .K. ",
    "C+. x.C.",
    "G...xx-." ]},
 { name:"Rush Hour", hint:"", par:17,
   exitLen:5, worm:[[2,6],[3,6],[4,6],[5,6]],
   map:[
    "   xx  ",
    "  EK.  ",
    "  ..x  ",
    " C.x   ",
    " +x.   ",
    "   x.  ",
    "  .... ",
    ".-..C. ",
    ".x+^G  " ]},
 { name:"Shellshock", hint:"", par:26,
   exitLen:3, worm:[[3,4],[3,3],[3,2]],
   map:[
    "  ..  ",
    "   C  ",
    "   .+.",
    "   ..<",
    "  .. .",
    " .-   ",
    "C.xK..",
    "Gxx.E." ]},
 { name:"First Bloom", hint:"Rest on the flower to open the hedge.", par:6,
   exitLen:3, worm:[[2,1],[1,1],[0,1]],
   map:[
    "   ..    ",
    "...B.H..E",
    "   ..    " ]},
 { name:"Petal Press", hint:"", par:13,
   exitLen:3, worm:[[0,3],[0,2],[0,1]],
   map:[
    "..C",
    "...",
    "...",
    "....B",
    "    .",
    "   EH" ]},
 { name:"Primrose Gate", hint:"", par:23,
   exitLen:4, worm:[[1,5],[2,5],[3,5],[4,5]],
   map:[
    "     .",
    "   .E.",
    " B....",
    "C.....",
    "H.   .",
    " .....",
    " .+ -.",
    " HKCG" ]},
 { name:"Foxglove Fence", hint:"", par:13,
   exitLen:3, worm:[[4,2],[3,2],[2,2]],
   map:[
    "  . ...",
    "  ...C.",
    ".C.....",
    " ..B...",
    "   .",
    "   HE.." ]},
 { name:"Bramble Door", hint:"", par:11,
   exitLen:3, worm:[[1,4],[2,4],[3,4]],
   map:[
    "  E.",
    " ..",
    "  ..",
    "..B.H",
    " ...C" ]},
 { name:"Peony Porch", hint:"", par:28,
   exitLen:4, worm:[[3,4],[2,4],[1,4]],
   map:[
    "  +..E",
    " .....",
    "C. .",
    ".  .",
    "B...",
    ". H",
    "C.." ]},
 { name:"Holly Arch", hint:"", par:19,
   exitLen:4, worm:[[5,4],[4,4],[3,4]],
   map:[
    "E.G",
    " +.",
    "  -",
    "  H",
    "  .....",
    ". B+...",
    "C....H",
    ".CK",
    " ...." ]},
 { name:"Larkspur Lock", hint:"", par:9,
   exitLen:4, worm:[[3,5],[4,5],[5,5]],
   map:[
    "CE..",
    "H..",
    " ....",
    " BC+H",
    " G..  -.",
    "   ...+",
    "    K..." ]},
 { name:"Hawthorn Hush", hint:"", par:33,
   exitLen:3, worm:[[4,3],[4,2],[4,1],[4,0]],
   map:[
    "   ..+",
    " .....",
    "......",
    " C....",
    "  -.",
    " B..",
    " C ..-",
    " . . E",
    " HH..." ]},
 { name:"Rosehip Row", hint:"", par:23,
   exitLen:4, worm:[[6,0],[6,1],[6,2],[6,3]],
   map:[
    "    ....",
    "      .K",
    " EH.C .G",
    ".B  .C.",
    "H.....-.",
    "  ......",
    "    +" ]},
 { name:"Morning Dew", hint:"Wet leaves are slippery. Swipe onto them and slide.", par:9,
   exitLen:3, worm:[[1,0],[0,0],[0,1]],
   map:[
    "..iiii.",
    ".     .",
    "E.....C" ]},
 { name:"Slick Lily", hint:"", par:10,
   exitLen:3, worm:[[5,2],[4,2],[3,2]],
   map:[
    "  .iii",
    "    ..",
    "   ...",
    "   ...",
    "   ..C",
    "     .",
    ".E  ..",
    "Cii..." ]},
 { name:"Puddle Skate", hint:"", par:8,
   exitLen:3, worm:[[2,3],[3,3],[4,3]],
   map:[
    " .",
    " .",
    " ...C.",
    "  ....",
    "..iiii",
    ".....",
    ".  CE." ]},
 { name:"Glide Path", hint:"", par:13,
   exitLen:3, worm:[[5,4],[4,4],[3,4]],
   map:[
    "    .i",
    "    .i",
    "     i",
    "E  . i",
    "......",
    " .C.." ]},
 { name:"Drizzle Drift", hint:"", par:16,
   exitLen:4, worm:[[0,3],[1,3],[2,3],[3,3]],
   map:[
    "...C.",
    " C..",
    ".iiiBH",
    ".... .",
    " .iii.",
    "    .E",
    "    H." ]},
 { name:"Lily Slide", hint:"", par:10,
   exitLen:3, worm:[[3,1],[3,2],[3,3]],
   map:[
    " .xx",
    "..x..",
    "Cxx.ii",
    "x.x....",
    "EiiiC.x" ]},
 { name:"Mossy Glide", hint:"", par:20,
   exitLen:4, worm:[[4,4],[4,3],[4,2],[4,1]],
   map:[
    " E.iii",
    "..+...",
    "   H.",
    "    .",
    "   ...",
    "   ..",
    ".-iii",
    "C  B",
    "CH..." ]},
 { name:"Dewdrop Run", hint:"", par:14,
   exitLen:3, worm:[[4,6],[3,6],[2,6]],
   map:[
    "   .x",
    "E. i",
    ".  i",
    ".C..",
    ". .x",
    "x x.x",
    "  ...",
    ".Cx..",
    "xiiii" ]},
 { name:"Swoosh Garden", hint:"", par:15,
   exitLen:5, worm:[[3,6],[4,6],[5,6],[6,6]],
   map:[
    " -",
    " E",
    "C. Hi",
    ".  Bi.",
    "ii.C+.",
    "... +.H",
    " ......" ]},
 { name:"Splashdown", hint:"", par:25,
   exitLen:5, worm:[[2,4],[3,4],[4,4],[5,4]],
   map:[
    "   CH",
    " .-E.",
    " .  ..",
    " ..C...",
    "  ....+",
    ".i. Bi+",
    ".i   i",
    ".   .H" ]},
 { name:"Picnic Patch", hint:"", par:15,
   exitLen:4, worm:[[0,0],[0,1],[0,2],[0,3]],
   map:[
    ".xxx.+  ",
    "..<<.C  ",
    "..-xxE  ",
    ".C.iii  ",
    "  .i.   ",
    "   i    ",
    "        " ]},
 { name:"Bunting Lane", hint:"", par:10,
   exitLen:4, worm:[[4,5],[4,4],[4,3],[4,2]],
   map:[
    "..ii    ",
    "E.iiH   ",
    "    .BC.",
    "    ...G",
    "   H.K. ",
    "   ...C ",
    "    .-+ " ]},
 { name:"Teacup Corner", hint:"", par:18,
   exitLen:4, worm:[[3,0],[3,1],[3,2]],
   map:[
    ".x..  ",
    " C .  ",
    " ...  ",
    " +.G  ",
    "CBK   ",
    ">..HE " ]},
 { name:"Lemonade Bend", hint:"", par:25,
   exitLen:3, worm:[[3,2],[2,2],[1,2],[0,2]],
   map:[
    "v i    ",
    ".-ix   ",
    "....   ",
    " ...+-i",
    "  ^x  i",
    "     EC",
    "    ..C" ]},
 { name:"Pinwheel Plot", hint:"", par:15,
   exitLen:4, worm:[[2,6],[3,6],[4,6]],
   map:[
    "   .+ii",
    "..ii..K",
    ".   . E",
    "    H  ",
    "  .BC  ",
    " ...C  ",
    " ..... ",
    " . ..G " ]},
 { name:"Lantern Row", hint:"", par:17,
   exitLen:3, worm:[[3,5],[3,4],[3,3],[3,2]],
   map:[
    "       ",
    "       ",
    "  H..H ",
    " ->..C.",
    "Gx ..<K",
    "E. ..BC",
    " . .   ",
    " +-..  " ]},
 { name:"Ribbon Path", hint:"", par:13,
   exitLen:2, worm:[[3,5],[2,5],[1,5]],
   map:[
    "     E.",
    "    .xC",
    "   -ii ",
    "   ..<C",
    "i ..xx ",
    "i..... " ]},
 { name:"Maypole Ring", hint:"", par:15,
   exitLen:4, worm:[[3,6],[4,6],[5,6],[6,6]],
   map:[
    " ..x.  ",
    " iiii. ",
    " x.    ",
    "       ",
    "   Cv x",
    "   .. +",
    ".xi....",
    " -i..  ",
    " EC.   " ]},
 { name:"Confetti Lawn", hint:"", par:23,
   exitLen:4, worm:[[2,4],[2,3],[2,2],[2,1]],
   map:[
    "  v    ",
    " B.C   ",
    "HK..<H ",
    ". .x . ",
    "Gx...C ",
    " .  .- ",
    ".+     ",
    "E..    " ]},
 { name:"Party Crasher", hint:"", par:19,
   exitLen:5, worm:[[3,6],[4,6],[5,6],[6,6]],
   map:[
    "       K",
    "      .E",
    "       +",
    "    + ..",
    "    ..x ",
    "Hx-. Cv.",
    "C.x....<",
    "HxB.G .x" ]},
 { name:"Starling Field", hint:"", par:14,
   exitLen:3, worm:[[5,2],[5,3],[5,4]],
   map:[
    "     . ",
    "   Ri.s",
    " . wi.1",
    " Eii-.+",
    "    ..<",
    "    1wR",
    "     CC" ]},
 { name:"Willow Weave", hint:"", par:12,
   exitLen:4, worm:[[4,3],[3,3],[2,3],[1,3]],
   map:[
    "L  + .~ ",
    "H  -HG~ ",
    "KB    ~.",
    ".....i~ ",
    "   Lii~ ",
    "    iC~.",
    "     .|C",
    "     .=E" ]},
 { name:"Orchard Gate", hint:"", par:20,
   exitLen:5, worm:[[4,1],[4,2],[4,3],[4,4]],
   map:[
    "  +x   ",
    "  C..  ",
    "  .x.+ ",
    " .1..< ",
    "EB ..H ",
    "C- 1   ",
    ".H     " ]},
 { name:"Poppy Cascade", hint:"", par:17,
   exitLen:3, worm:[[5,2],[5,3],[5,4],[5,5]],
   map:[
    "        ",
    "     R E",
    " GK+x. -",
    " C.-x.xR",
    "  Hi..B.",
    "   iw.ii",
    "      CH" ]},
 { name:"Moonflower Moat", hint:"", par:10,
   exitLen:4, worm:[[1,2],[1,3],[1,4],[1,5]],
   map:[
    "-       ",
    "G       ",
    "i..+    ",
    "i.iiH   ",
    "L.LC.   ",
    "..B.KC. ",
    "|~~~~|~~",
    "H.   E  " ]},
 { name:"Meadow Maze", hint:"", par:13,
   exitLen:3, worm:[[5,3],[4,3],[3,3]],
   map:[
    "     w ",
    "   CRws",
    " i .1.i",
    "si ...i",
    "-.1^C.i",
    "E.  + R",
    " ^     ",
    "       " ]},
 { name:"Hollyhock Hill", hint:"", par:18,
   exitLen:3, worm:[[4,3],[4,4],[4,5],[4,6]],
   map:[
    "1+ x.xH.",
    "x B.    ",
    ".xx     ",
    "H.  .x  ",
    "    .-. ",
    "  1>..<.",
    "  x ..  ",
    ".CC .   ",
    ".E  -   " ]},
 { name:"Thunder Bloom", hint:"", par:23,
   exitLen:3, worm:[[4,3],[3,3],[2,3]],
   map:[
    "       ",
    "   C CH",
    "  sii+.",
    "-....RB",
    "iiw...G",
    "KE.wR  ",
    "       " ]},
 { name:"Sunflower Summit", hint:"", par:33,
   exitLen:3, worm:[[2,3],[2,2],[2,1]],
   map:[
    "   C~E+",
    "  .i=i.",
    "  .i~i-",
    " ..L|iG",
    " H..~  ",
    "   K~  ",
    "  BC~  ",
    "   .~  " ]},
 { name:"Grand Bloom", hint:"", par:23,
   exitLen:5, worm:[[6,3],[6,4],[6,5],[6,6]],
   map:[
    "       1",
    "       x",
    "      .x",
    "Hv  1x. ",
    "Ev+B.x.H",
    " .x. +.x",
    " .C- C. " ]},
 { name:"Beetle Hello", hint:"", par:7,
   exitLen:3, worm:[[1,5],[1,4],[1,3]],
   map:[
    ".E   ",
    "...  ",
    "..O  ",
    " .C  ",
    "...  ",
    "...  ",
    ".    " ]},
 { name:"Nudge Nook", hint:"", par:7,
   exitLen:3, worm:[[1,4],[1,3],[1,2]],
   map:[
    " ...E",
    " .O. ",
    " ... ",
    "..C  ",
    " ..  ",
    "     " ]},
 { name:"Shuffle Path", hint:"", par:12,
   exitLen:3, worm:[[6,0],[6,1],[6,2]],
   map:[
    "    ...",
    "    OC.",
    "..  ...",
    ". ..O  ",
    "E....  ",
    "  .C.  " ]},
 { name:"Slippery Shove", hint:"", par:14,
   exitLen:3, worm:[[1,4],[2,4],[3,4]],
   map:[
    "       ",
    "       ",
    "     .E",
    "   x.. ",
    "x...x..",
    "x. O.Cx",
    ". .iiC.",
    "O. ii.x",
    ".      " ]},
 { name:"Petal Pin", hint:"", par:18,
   exitLen:4, worm:[[2,1],[2,2],[2,3]],
   map:[
    "....   ",
    "C...   ",
    ".....  ",
    "  ..  E",
    " ...C..",
    " ..O...",
    "   B H+",
    "       " ]},
 { name:"Peach Push", hint:"", par:17,
   exitLen:5, worm:[[4,7],[4,6],[4,5],[4,4]],
   map:[
    "       ",
    "    .. ",
    ". .....",
    "...+ O ",
    ".- ..CC",
    " E ..+O",
    "   ....",
    "   ..  ",
    "   .   " ]},
 { name:"Glide Bug", hint:"", par:12,
   exitLen:3, worm:[[4,3],[4,4],[4,5]],
   map:[
    " ..C.  ",
    "  .x   ",
    "  ii   ",
    ".iO..  ",
    ".i ... ",
    "xi ... ",
    "EiC. . ",
    ".O.    " ]},
 { name:"Blossom Brace", hint:"", par:14,
   exitLen:3, worm:[[1,2],[1,3],[1,4]],
   map:[
    " ...+  ",
    " .-. HC",
    "...C...",
    "...BO. ",
    " ... E ",
    " ...   ",
    " ..    ",
    "       " ]},
 { name:"Hedge Helper", hint:"", par:15,
   exitLen:3, worm:[[2,5],[3,5],[4,5]],
   map:[
    "      ",
    "   C  ",
    ".  H  ",
    "BO..+E",
    ".-...C",
    "..... " ]},
 { name:"Beetle Bowling", hint:"", par:18,
   exitLen:3, worm:[[3,0],[2,0],[1,0]],
   map:[
    "......x ",
    "O  iii. ",
    "xO..iii ",
    ".C. .x  ",
    "    x.x ",
    "     x.C",
    "       .",
    "     xx.",
    "      .E" ]},
 { name:"Crossing Guard", hint:"", par:13,
   exitLen:2, worm:[[6,4],[6,3],[6,2]],
   map:[
    ".Ei.   ",
    " 1iC   ",
    "   .  .",
    "   K+-.",
    "   C1 .",
    "  G.iO.",
    "  xOix ",
    "   . -." ]},
 { name:"Snail Shuffle", hint:"", par:13,
   exitLen:2, worm:[[7,3],[7,2],[7,1]],
   map:[
    "       +",
    "       .",
    "  BC.  .",
    "  .iOC..",
    " H.iiiii",
    " E H>O.-",
    ".-.     " ]},
 { name:"Tumble Lane", hint:"", par:10,
   exitLen:4, worm:[[3,1],[3,2],[3,3]],
   map:[
    " G-x1 ",
    "+ii.i.",
    "E  .iO",
    " .K.iC",
    "  .C1.",
    "     +" ]},
 { name:"Slowpoke Path", hint:"", par:19,
   exitLen:5, worm:[[1,4],[2,4],[3,4],[4,4]],
   map:[
    "+O. .E",
    ".-iiC ",
    "O.i   ",
    "H.i.  ",
    " .... ",
    " .B^. ",
    " +C   ",
    " ..   ",
    " H.   " ]},
 { name:"Crumble Cove", hint:"", par:13,
   exitLen:3, worm:[[3,0],[4,0],[5,0]],
   map:[
    "   ... ",
    "   .-  ",
    "   1.. ",
    "    xi ",
    "  Kxxi ",
    "   C   ",
    "  1. Gx",
    " Cxx EO",
    ".+iiiO." ]},
 { name:"Shell Game", hint:"", par:15,
   exitLen:3, worm:[[3,0],[3,1],[3,2],[3,3]],
   map:[
    "Hi..   ",
    ".iB.iiH",
    "  -.+CE",
    "  ..< .",
    "   -O. ",
    "    C  " ]},
 { name:"Buggy Bend", hint:"", par:15,
   exitLen:3, worm:[[1,7],[2,7],[3,7],[4,7]],
   map:[
    "     E-",
    "     G ",
    "   .i. ",
    ".. Ci  ",
    "KO C   ",
    "xx 1.  ",
    ".ii-+. ",
    "1....  " ]},
 { name:"Busy Corner", hint:"", par:14,
   exitLen:3, worm:[[1,2],[2,2],[3,2],[4,2]],
   map:[
    "   -H ",
    " .OBO ",
    ".....H",
    " ..<+-",
    "  ^C.E",
    "  iii ",
    " ii.C " ]},
 { name:"Critter Muddle", hint:"", par:20,
   exitLen:3, worm:[[6,5],[6,4],[6,3]],
   map:[
    "   x1   ",
    "E  xx   ",
    "x.G.    ",
    "x- i1 . ",
    " +.i.O. ",
    " xx C .i",
    " C. x xi",
    ".OKx.  ." ]},
 { name:"Traffic Jam", hint:"", par:27,
   exitLen:4, worm:[[6,1],[5,1],[4,1],[3,1]],
   map:[
    "     C.",
    "CBv....",
    "H-OOi .",
    " +.iiH ",
    "   i .E",
    "   i   " ]},
 { name:"Moonrise", hint:"", par:17,
   exitLen:4, worm:[[3,3],[3,4],[3,5],[3,6]],
   map:[
    "  .O1. ",
    "   ....",
    "    K.1",
    "  ..   ",
    "  ..G  ",
    "EBO..C ",
    "HC...H " ]},
 { name:"Lantern Lane", hint:"", par:22,
   exitLen:4, worm:[[3,7],[3,6],[3,5]],
   map:[
    " ~     ",
    " ~     ",
    "+~     ",
    " ~     ",
    "w|+O.sE",
    "-=R.L s",
    " ~O.wCL",
    " ~..R.C" ]},
 { name:"Hay Bale", hint:"", par:12,
   exitLen:4, worm:[[1,4],[1,3],[1,2]],
   map:[
    "    +  ",
    "    CRs",
    "B..KxRC",
    "-.L. wL",
    "...s E+",
    "=~|~~~~",
    "HHG    " ]},
 { name:"Cider Press", hint:"", par:23,
   exitLen:3, worm:[[4,1],[4,2],[4,3]],
   map:[
    ".K.O1.  ",
    "  ....  ",
    " C. .1. ",
    " .B..O.H",
    " G.C.H E" ]},
 { name:"Apple Bob", hint:"", par:20,
   exitLen:5, worm:[[4,3],[4,4],[4,5],[4,6]],
   map:[
    "wC=-  ",
    "E.~+  ",
    " s|+..",
    "  ~R.R",
    "  ~.. ",
    "  ~ .w",
    "  ~C.L",
    "  ~.O." ]},
 { name:"Scarecrow", hint:"", par:18,
   exitLen:4, worm:[[3,5],[3,6],[3,7]],
   map:[
    " ~      ",
    " ~      ",
    " ~  C   ",
    " ~ sxBwK",
    "E~s.-xLx",
    "C~..R+ H",
    "+|w.R LG",
    " ~x.H   " ]},
 { name:"Corn Maze", hint:"", par:26,
   exitLen:4, worm:[[0,5],[1,5],[2,5],[3,5]],
   map:[
    "     E. ",
    "    >O..",
    "   .Cx^.",
    "   .xiO.",
    "  xC i x",
    "....    ",
    "x.ii    " ]},
 { name:"Pumpkin Patch", hint:"", par:28,
   exitLen:3, worm:[[1,1],[2,1],[3,1]],
   map:[
    " .C... ",
    " ...O  ",
    "  OB.  ",
    ".HKC. 1",
    "    .GH",
    "   E1  ",
    "   .   " ]},
 { name:"Midnight Harvest", hint:"", par:38,
   exitLen:3, worm:[[3,3],[4,3],[5,3],[6,3]],
   map:[
    "   sR w",
    "   CCs.",
    "      R",
    "   ....",
    "   .L-.",
    "   .wO.",
    "~~~~~=~",
    "  .+O. ",
    "  E.L- " ]},
 { name:"Full Moon", hint:"", par:34,
   exitLen:4, worm:[[3,2],[3,3],[3,4],[3,5]],
   map:[
    "      .",
    "  . CiC",
    "  ..xi.",
    " i..O<<",
    " i..x  ",
    ".EO.   " ]},
 { name:"Buttercup Path", hint:"Fetch the buttercup's pollen, then the yellow petals will open.", par:11,
   exitLen:3, worm:[[0,2],[0,1],[0,0]],
   map:[
    "..Y",
    ". .",
    "...",
    " y ",
    " E " ]},
 { name:"Bluebell Gate", hint:"", par:6,
   exitLen:3, worm:[[2,4],[3,4],[4,4]],
   map:[
    "  E  ",
    "  u  ",
    "  .C ",
    "  .U.",
    " ....",
    ".....",
    "    ." ]},
 { name:"Pollen Swap", hint:"", par:15,
   exitLen:3, worm:[[3,2],[2,2],[1,2]],
   map:[
    "u...   ",
    "y ...C ",
    ".....U ",
    "   ... ",
    "   .Y. ",
    "   ...u",
    "  .C. E",
    "  .y   " ]},
 { name:"Poppy Field", hint:"", par:16,
   exitLen:3, worm:[[3,2],[2,2],[1,2]],
   map:[
    ".     ",
    "EP..  ",
    ".....C",
    ".   p.",
    "     ." ]},
 { name:"Sneezy Meadow", hint:"", par:12,
   exitLen:3, worm:[[3,4],[3,3],[3,2]],
   map:[
    " Hpv  ",
    ".E O  ",
    " p .. ",
    " B..C.",
    " O..ii",
    " .i...",
    " HiC.P",
    "   yY^" ]},
 { name:"Petal Locks", hint:"", par:17,
   exitLen:4, worm:[[5,0],[5,1],[5,2],[5,3]],
   map:[
    ".Cx1..",
    " p.KP.",
    "  C.x.",
    "1py ..",
    "    .G",
    "  .-+ ",
    " xEY  " ]},
 { name:"Bumble Bend", hint:"", par:13,
   exitLen:4, worm:[[4,0],[4,1],[4,2],[4,3]],
   map:[
    "  1..x ",
    "U+x..PC",
    "Eu x.Kp",
    "G  C.- ",
    ".  1   ",
    "   .   " ]},
 { name:"Nectar Nook", hint:"", par:21,
   exitLen:3, worm:[[1,1],[1,2],[1,3]],
   map:[
    " ..y  ",
    " ..CO.",
    "y.iiY ",
    "B. iiu",
    "O.U< E",
    ".CH   " ]},
 { name:"Three Colours", hint:"", par:23,
   exitLen:3, worm:[[4,3],[3,3],[2,3]],
   map:[
    "  .    ",
    " p1u   ",
    " .YC   ",
    "1.....C",
    "E-P+.U ",
    "   K   ",
    "   yG. " ]},
 { name:"Bloom Maze", hint:"", par:21,
   exitLen:3, worm:[[0,2],[0,1],[0,0]],
   map:[
    ".p     ",
    "...p   ",
    ".. -+  ",
    ". y.YP ",
    "1Cxx C ",
    "  ....G",
    " y.   1",
    "EK    ." ]},
 { name:"Soft Landing", hint:"Soft soil lets you burrow under your own body. Loop round and cross yourself!", par:11,
   exitLen:5, worm:[[3,4],[2,4],[2,3],[1,3],[0,3]],
   map:[
    "   .E ",
    "   ...",
    "  C...",
    "...##C",
    "..... " ]},
 { name:"Loose Earth", hint:"", par:12,
   exitLen:5, worm:[[2,3],[3,3],[4,3],[4,4],[5,4]],
   map:[
    "   E  ",
    "   .. ",
    "   .. ",
    "  ... ",
    ".#....",
    "C. .. " ]},
 { name:"Dewy Furrows", hint:"", par:15,
   exitLen:5, worm:[[3,0],[3,1],[4,1],[4,2],[4,3]],
   map:[
    " H#..",
    " .B..",
    "    .",
    "  i .",
    "E#i .",
    "CCiii" ]},
 { name:"Burrow Loop", hint:"", par:15,
   exitLen:6, worm:[[2,2],[2,3],[3,3],[3,4],[2,4],[1,4]],
   map:[
    "...     ",
    "..#     ",
    "  ..    ",
    "  ..C  -",
    "....#  E",
    ".G .#..C",
    "     .K+" ]},
 { name:"Beetle Burrow", hint:"", par:15,
   exitLen:5, worm:[[3,4],[3,3],[3,2],[2,2],[1,2]],
   map:[
    "E.#.C  ",
    " >.#O. ",
    " ....O ",
    "   ..C.",
    "   .. .",
    "   .   " ]},
 { name:"Tilled Rows", hint:"", par:14,
   exitLen:6, worm:[[1,1],[2,1],[2,0],[1,0],[0,0],[0,1]],
   map:[
    "...   ",
    "...   ",
    "  .CiH",
    ".BiiiE",
    "  x#i.",
    " .#C  " ]},
 { name:"Snail Tunnel", hint:"", par:12,
   exitLen:6, worm:[[2,3],[1,3],[1,4],[0,4],[0,3],[0,2]],
   map:[
    " CC  . ",
    ">.#O.#E",
    ". ..#O<",
    ".... ..",
    "..     " ]},
 { name:"Crumbly Knot", hint:"", par:15,
   exitLen:5, worm:[[2,0],[3,0],[4,0],[4,1],[4,2]],
   map:[
    "  ... ",
    ".xx . ",
    " #ii. ",
    " CxB. ",
    "  ....",
    " C# E ",
    " iiH.." ]},
 { name:"Molehill Maze", hint:"", par:18,
   exitLen:5, worm:[[3,2],[3,3],[2,3],[2,4],[2,5]],
   map:[
    "   ..#.",
    "   .O.#",
    "   . ..",
    "E ..  ^",
    "CC.    ",
    ">..    ",
    ".O.    " ]},
 { name:"Deep Dig", hint:"", par:22,
   exitLen:5, worm:[[0,1],[0,2],[1,2],[1,3],[0,3]],
   map:[
    "....   ",
    ".. CK  ",
    "..#+.E ",
    "...    ",
    "  #.   ",
    "  C.  .",
    "     ..",
    "   ..-G" ]},
 { name:"Rainy Roots", hint:"", par:18,
   exitLen:6, worm:[[3,3],[4,3],[4,2],[5,2],[5,1],[4,1]],
   map:[
    "..pP...",
    "..  .. ",
    "E   .. ",
    ".  ..  ",
    "   .C  ",
    "  R#wR ",
    "B.C#H  ",
    "..s    " ]},
 { name:"Pollen Knot", hint:"", par:19,
   exitLen:5, worm:[[3,2],[2,2],[2,1],[1,1],[1,0]],
   map:[
    "... p.Y",
    " ..#.#.",
    "  ... P",
    "  ..   ",
    "  y .  ",
    "  . .  ",
    "  ..CCE" ]},
 { name:"Slippery Roots", hint:"", par:15,
   exitLen:5, worm:[[4,5],[4,6],[5,6],[6,6],[6,5]],
   map:[
    "    i   ",
    "    iC  ",
    " Y  ..  ",
    "yCx..i  ",
    "1#U1#i  ",
    " u .... ",
    " E  ...." ]},
 { name:"Bluebell Burrow", hint:"", par:25,
   exitLen:5, worm:[[1,3],[2,3],[2,4],[3,4],[3,5]],
   map:[
    "    pC ",
    "    U.E",
    " .Cv##u",
    " ...   ",
    "P#...  ",
    "OO^.   ",
    ".      " ]},
 { name:"Rainbow Dust", hint:"", par:18,
   exitLen:6, worm:[[3,4],[2,4],[2,3],[2,2],[3,2],[3,3]],
   map:[
    "      P1",
    "      uU",
    "  ..   E",
    "y1..ixiC",
    "Cx..i#i ",
    "px  #Yix",
    "    #p .",
    "    .   " ]},
 { name:"Root Cellar", hint:"", par:17,
   exitLen:6, worm:[[1,4],[1,5],[1,6],[2,6],[2,5],[2,4]],
   map:[
    "Cp    ",
    "Cx.   ",
    "i1  PE",
    "ix 1#x",
    "...ii ",
    " ..#p ",
    " ..x  " ]},
 { name:"Petal Tangle", hint:"", par:25,
   exitLen:7, worm:[[0,1],[0,0],[1,0],[2,0],[2,1],[1,1]],
   map:[
    "...    ",
    "...Pp  ",
    "   .-  ",
    "  y#+K+",
    "G#CC...",
    ".Y   ..",
    "     yE" ]},
 { name:"Dusty Tunnels", hint:"", par:20,
   exitLen:6, worm:[[3,2],[4,2],[4,1],[4,0],[5,0],[6,0]],
   map:[
    "    ...",
    "   .. i",
    "1Y#.. i",
    "x#x   y",
    "#C.   .",
    "xiiP  .",
    "pC y1.E" ]},
 { name:"Garden Knot", hint:"", par:26,
   exitLen:5, worm:[[1,4],[1,3],[2,3],[2,4],[3,4],[3,3]],
   map:[
    "  Y.y ",
    "  U#. ",
    ".  K  ",
    "-...  ",
    " ...  ",
    "G..   ",
    "C.+y E",
    " u##C-" ]},
 { name:"Tangled Roots", hint:"", par:35,
   exitLen:6, worm:[[2,4],[1,4],[1,3],[1,2],[2,2],[3,2]],
   map:[
    " EU   ",
    "pOPYC ",
    "v...<y",
    "#.. OC",
    "u...#p" ]},
 { name:"Open Field", hint:"", par:13,
   exitLen:4, worm:[[8,5],[8,4],[8,3],[8,2]],
   map:[
    "   x.    ",
    "   xO    ",
    "  ..OC ..",
    "  .C.x...",
    " x..  x..",
    " E.. ....",
    ".. x x   " ]},
 { name:"Far Orchard", hint:"", par:17,
   exitLen:4, worm:[[3,5],[3,6],[3,7]],
   map:[
    "     .E..",
    "    .. ..",
    "   C.   .",
    "  1.    .",
    "  +.  C..",
    " ........",
    "-...1+ ..",
    " . ...   ",
    "   ..    " ]},
 { name:"Wide Acre", hint:"", par:20,
   exitLen:4, worm:[[6,7],[6,6],[6,5],[6,4]],
   map:[
    "   Gx.  ",
    "   . .Ex",
    "   .x   ",
    "  ....  ",
    "  .x.C.x",
    "  .K C..",
    ".    ...",
    "..    ..",
    "..      " ]},
 { name:"Big Dig", hint:"", par:29,
   exitLen:6, worm:[[0,2],[1,2],[1,3],[1,4],[2,4],[2,3]],
   map:[
    "  .#.    ",
    ".+#..    ",
    "..       ",
    " ....    ",
    " .. .    ",
    "    ..   ",
    "   ...   ",
    "  C.# E..",
    "  .-...C " ]},
 { name:"Rolling Hills", hint:"", par:23,
   exitLen:4, worm:[[5,3],[5,2],[5,1],[5,0]],
   map:[
    "     .K. ",
    "    ..1. ",
    "   ....C ",
    "    .... ",
    "   C. ii ",
    "..Gi. 1..",
    " E i   ..",
    "   .   . " ]},
 { name:"Snail Parade", hint:"", par:24,
   exitLen:4, worm:[[9,7],[9,6],[9,5],[9,4]],
   map:[
    "     ..C  ",
    "      CO. ",
    "     .. ..",
    "     .. ..",
    "     ...O.",
    " E ...  ..",
    "v...   ...",
    "..<.    ..",
    "....      " ]},
 { name:"Old Fence Line", hint:"", par:19,
   exitLen:3, worm:[[1,6],[1,5],[1,4]],
   map:[
    "       x.",
    " ...   Ex",
    "K. G.  x.",
    "C.C ...xx",
    " .. .....",
    "..x      ",
    "...      ",
    " .x      ",
    "  .      " ]},
 { name:"Rain Meadow", hint:"", par:21,
   exitLen:4, worm:[[6,3],[6,4],[6,5],[6,6]],
   map:[
    "   ~    ",
    "   ~    ",
    "   ~.   ",
    ".. ~....",
    "E.C~C..w",
    "...~ ...",
    "sL.~LR. ",
    " ..~.   ",
    " Rw|.   " ]},
 { name:"Long Furrow", hint:"", par:36,
   exitLen:7, worm:[[1,1],[0,1],[0,2],[1,2],[1,3],[2,3]],
   map:[
    " .  .  ",
    "......+",
    "... .. ",
    "...  C ",
    "+ .... ",
    "...#   ",
    "....   ",
    "  .#   ",
    "  ..#. ",
    " E.-.C " ]},
 { name:"Far Fields", hint:"", par:53,
   exitLen:4, worm:[[3,8],[3,9],[3,10]],
   map:[
    "1...   .",
    "   . ...",
    "   ....+",
    "     .- ",
    "        ",
    "...+    ",
    "E..C.   ",
    ".....1  ",
    "......C ",
    " . ..   ",
    ".....   " ]},
 { name:"Moonbeam Rise", hint:"", par:35,
   exitLen:4, worm:[[7,3],[7,2],[7,1],[7,0]],
   map:[
       "    .  . ",
       "    ....O",
       "   ..  .C",
       "  .G   ..",
       "   E  .. ",
       "  . .. . ",
       "..C.. 1..",
       ". O.... 1",
       "  .  K.. ",
       "     .   " ]},
 { name:"Owl Hollow", hint:"", par:30,
   exitLen:4, worm:[[3,2],[4,2],[5,2],[6,2]],
   map:[
       "   .v..   ",
       "    . .   ",
       "   ....   ",
       "...ii.    ",
       " H.. EH   ",
       "    ...   ",
       "   ..^.C  ",
       "  .   ... ",
       "..Bi  . C ",
       "   i ....." ]},
 { name:"Silver Grass", hint:"", par:38,
   exitLen:3, worm:[[1,7],[2,7],[3,7]],
   map:[
       "  .        ",
       ". ... .    ",
       ". . iiii.  ",
       ">.. ... .. ",
       ".  Hv .    ",
       ".. i. ..B..",
       ". .i.  .C  ",
       "...... H.  ",
       "CE         " ]},
 { name:"Firefly Lane", hint:"", par:44,
   exitLen:3, worm:[[9,8],[9,7],[9,6]],
   map:[
       "   C..     ",
       " Hi.. .    ",
       "  i .ii... ",
       "  . ..  .v.",
       " . ..  ..v ",
       " B .    C. ",
       "....     . ",
       " H      ...",
       "       E.. " ]},
 { name:"Starlit Dew", hint:"", par:49,
   exitLen:5, worm:[[5,6],[6,6],[6,7],[5,7],[4,7]],
   map:[
       ".           ",
       "y.. .  .    ",
       "E. K. ..    ",
       "U... .. ..  ",
       "   .. . G...",
       " .uY. .#.  .",
       " .  .... .C.",
       "    ....  ..",
       "       ..u#C" ]},
 { name:"Nightjar Nook", hint:"", par:29,
   exitLen:6, worm:[[7,8],[7,9],[8,9],[9,9],[9,8],[9,7]],
   map:[
       " PE      . ",
       "..       ..",
       " ..y    ...",
       "  #.     .p",
       "   ..  ....",
       "   KY.   ..",
       "    .  . . ",
       " GC..  .#. ",
       "  ...... . ",
       " ..  . ....",
       "        .C " ]},
 { name:"Glowworm Glen", hint:"", par:26,
   exitLen:6, worm:[[5,1],[4,1],[4,2],[4,3],[5,3],[6,3]],
   map:[
       "..   . ...  ",
       ".-. ..  ..  ",
       ". . ..   .. ",
       ".  ....  C..",
       "..   #..... ",
       "E . ...  ...",
       "i#.. iC    .",
       "i....i      ",
       "  +..       ",
       "  ..        " ]},
 { name:"Hushed Hedges", hint:"", par:38,
   exitLen:3, worm:[[3,7],[2,7],[1,7]],
   map:[
       "v.     ....",
       ".     ii .C",
       ".      . . ",
       ".C . ....  ",
       "...H.E. .  ",
       " .B  ...   ",
       "..  i      ",
       " ...i..    ",
       " . ...     ",
       "   H       ",
       "  <        " ]},
 { name:"Midnight Pond", hint:"", par:20,
   exitLen:5, worm:[[1,8],[1,7],[1,6],[1,5]],
   map:[
       "     .+    ",
       "     .     ",
       "    1x   x ",
       "     x  xx ",
       "        .x ",
       " .       x ",
       " .  xx  x  ",
       "...x.Cx1xx ",
       " .x+x..  ..",
       " x x - .x.C",
       "     Exx . ",
       "       ... " ]},
 { name:"Moonlit Meadow", hint:"", par:43,
   exitLen:5, worm:[[9,1],[9,2],[9,3],[10,3],[10,4]],
   map:[
       "        .# ",
       "      u. ..",
       ".      . ..",
       ".p    .....",
       "..    C  y.",
       " .P  uY.. E",
       "U##GC..    ",
       ". p  .     ",
       "  ....     ",
       " ...K      ",
       "... .      ",
       "..         " ]},
 { name:"Homeward Bound", hint:"", par:32,
   exitLen:4, worm:[[4,2],[3,2],[2,2],[2,1],[2,0]],
   map:[
       "  .       ",
       " #.       ",
       "#......   ",
       " C-  i    ",
       "  -..i    ",
       "  .  i    ",
       "  . ..    ",
       "  .. iC   ",
       "   . i... ",
       "+.    .#..",
       " ..E...   ",
       "   .      " ]},
 { name:"Winding Way", hint:"", par:46,
   exitLen:4, worm:[[8,9],[8,8],[8,7],[8,6]],
   map:[
       "Ev.        ",
       "...        ",
       "...        ",
       ".....    i ",
       " ..      i ",
       " .. . ..   ",
       "ii .C.. .  ",
       "H. . .^..  ",
       ".. B .  .  ",
       " H..C . .. ",
       "   .. .....",
       "        .. " ]},
 { name:"Old Stone Wall", hint:"", par:51,
   exitLen:6, worm:[[10,7],[9,7],[8,7],[8,8],[8,9],[8,10]],
   map:[
       " pE.C...    ",
       " .  p.      ",
       " .   Y      ",
       ".#.G y      ",
       ". .  ..     ",
       "  K.  ...   ",
       " ..... . . .",
       "  . ...#....",
       "      .P. . ",
       "        .U. ",
       "      .u.C  " ]},
 { name:"Sleepy Orchard", hint:"", par:31,
   exitLen:5, worm:[[7,6],[6,6],[6,5],[5,5],[5,4],[6,4]],
   map:[
       "      .   ",
       "     ..   ",
       "   -.+.   ",
       "..i.. ... ",
       " .i C..   ",
       "-.i  .... ",
       " ...  ..E.",
       "  iii    .",
       " .##C     ",
       "   #....  " ]},
 { name:"Hilltop Path", hint:"", par:26,
   exitLen:3, worm:[[0,5],[0,6],[0,7]],
   map:[
       "     .    ",
       "  xx..x.  ",
       "    Cxx   ",
       "     ..   ",
       " x x+. x. ",
       "..1xx.Cxx ",
       ".x  xx. -.",
       "..x ..    ",
       " 1   .x.. ",
       "     .E.  " ]},
 { name:"Crooked Stile", hint:"", par:31,
   exitLen:4, worm:[[9,5],[8,5],[7,5],[6,5]],
   map:[
       " C.         ",
       "...         ",
       " x..  .     ",
       ".x 1  ..  x ",
       "      +.   x",
       " .xx.x.....x",
       "xx C.x. 1x x",
       "xx  .  .x.. ",
       " .  -    E  " ]},
 { name:"Bramble Bend", hint:"", par:55,
   exitLen:6, worm:[[3,5],[2,5],[2,4],[2,3],[2,2],[1,2]],
   map:[
       ".        K. ",
       ".        #  ",
       "#..      P. ",
       "C#. . .. ...",
       "u . .  .U.  ",
       " ....... ...",
       " .. . .u .p ",
       " .     GE.C.",
       "        ..y ",
       "       .yY  " ]},
 { name:"Night Lantern", hint:"", par:34,
   exitLen:3, worm:[[8,2],[8,1],[8,0]],
   map:[
       "        .  ",
       "    xx  .xx",
       "     .K....",
       "     G   O.",
       "     ..  .x",
       "    ..  .. ",
       "   ..x ...C",
       "  .  x   x.",
       ".OC  x.   .",
       " x.xxx     ",
       "x E  xx    " ]},
 { name:"Garden Gate Home", hint:"", par:53,
   exitLen:5, worm:[[2,1],[2,0],[3,0],[3,1],[3,2],[2,2]],
   map:[
       "E ..     ",
       ". ....   ",
       "#......+ ",
       "...# # . ",
       " iii ....",
       " ... -. .",
       "  C  C. .",
       "..-   .  ",
       "  ii     ",
       "   ..    ",
       "   ..    " ]},
 { name:"Long Way Home", hint:"", par:47,
   exitLen:4, worm:[[1,7],[1,6],[1,5],[1,4]],
   map:[
       "     . xx. ",
       "    xx.-.  ",
       " xC  C+ .  ",
       "..xx .x    ",
       " .. x..    ",
       " .1  . .   ",
       "..xx.. .   ",
       "E. ....x   ",
       ".   x .    ",
       ".    .x 1x.",
       "     x.x xx",
       "       xxx " ]},
 { name:"First Twirl", hint:"Nibble the twirl-cap to turn around. The burrow is behind you!", par:3,
   exitLen:3, worm:[[2,1],[1,1],[0,1]],
   map:[
       "E    ",
       "...T." ]},
 { name:"Swirly Start", hint:"", par:8,
   exitLen:3, worm:[[0,1],[1,1],[2,1]],
   map:[
       " CT",
       "...",
       "...",
       ".. ",
       ".E " ]},
 { name:"Back and Forth", hint:"", par:8,
   exitLen:4, worm:[[2,1],[2,2],[2,3]],
   map:[
       "  .  ",
       "  ..+",
       " ...T",
       ".....",
       "EC   " ]},
 { name:"Tail First", hint:"", par:8,
   exitLen:3, worm:[[1,2],[1,1],[1,0]],
   map:[
       "...E",
       "... ",
       "... ",
       "... ",
       " C  ",
       " T  " ]},
 { name:"Spin Around", hint:"", par:15,
   exitLen:3, worm:[[1,3],[2,3],[3,3]],
   map:[
       "     E",
       ".K....",
       ".... .",
       "......",
       "     G",
       "    TC" ]},
 { name:"Tumble Turn", hint:"", par:9,
   exitLen:3, worm:[[2,2],[2,3],[2,4]],
   map:[
       ".....",
       " ...T",
       "  .  ",
       "  .  ",
       " ..  ",
       "  .C ",
       "   E." ]},
 { name:"Dizzy Dell", hint:"", par:9,
   exitLen:3, worm:[[1,3],[1,4],[1,5]],
   map:[
       ".T    ",
       ".C    ",
       " .    ",
       "..... ",
       "x.x.. ",
       " .  E." ]},
 { name:"About Face", hint:"", par:10,
   exitLen:4, worm:[[2,0],[3,0],[4,0]],
   map:[
       " ....",
       "...+.",
       " C.T.",
       "  .  ",
       " E.. " ]},
 { name:"Upside Down", hint:"", par:9,
   exitLen:3, worm:[[4,2],[3,2],[2,2]],
   map:[
       " .. T",
       "..C .",
       ". ...",
       "E    " ]},
 { name:"Twirl-cap Grove", hint:"", par:12,
   exitLen:3, worm:[[4,2],[3,2],[2,2]],
   map:[
       " ..   ",
       " C. x ",
       " .....",
       "....x.",
       "E x.x ",
       "CT.   " ]},
 { name:"Leafy Loop", hint:"", par:24,
   exitLen:4, worm:[[3,5],[2,5],[1,5],[0,5]],
   map:[
       "   H.  ",
       "    TCT",
       ". .Bi .",
       "iC .i. ",
       "i. EH  ",
       "....   ",
       ". .    " ]},
 { name:"Snail Spin", hint:"", par:26,
   exitLen:4, worm:[[5,2],[4,2],[3,2],[2,2]],
   map:[
       "   Cv..",
       "   T.  ",
       " ......",
       "   .C .",
       "   .  T",
       "      E",
       "^      " ]},
 { name:"Petal Pirouette", hint:"", par:35,
   exitLen:3, worm:[[2,2],[2,3],[2,4]],
   map:[
       "     .y ",
       " T. .C. ",
       "  .  T.K",
       " U..u.  ",
       "YE.  .G ",
       "CPp     ",
       "up      " ]},
 { name:"Bridge Back", hint:"", par:25,
   exitLen:3, worm:[[3,3],[2,3],[1,3]],
   map:[
       ".       ",
       "E.    . ",
       "~|~~~~=~",
       ".....LG.",
       "    .C  ",
       "KCL.T   ",
       "T   .   " ]},
 { name:"Slippery Spin", hint:"", par:20,
   exitLen:4, worm:[[6,3],[6,2],[6,1],[6,0]],
   map:[
       " E  . .",
       "H.  . .",
       "ii. BT.",
       ". C....",
       "T   ii ",
       "     .H",
       "  .  . ",
       "  .....",
       "   . C." ]},
 { name:"Crumbly Corner", hint:"", par:18,
   exitLen:4, worm:[[3,2],[4,2],[5,2],[6,2]],
   map:[
       "    .TT",
       "    COO",
       ". x....",
       "xxxxx .",
       "E  x   ",
       ".x     ",
       "Cxx.   " ]},
 { name:"Rainy Roundabout", hint:"", par:24,
   exitLen:4, worm:[[0,6],[0,5],[0,4],[0,3]],
   map:[
       "w      ",
       "Tx     ",
       ".w   ..",
       ".x    .",
       ".x. CR.",
       ".Rx.xs.",
       ". C   .",
       ". x  x.",
       "T.s. E." ]},
 { name:"Beetle Twirl", hint:"", par:23,
   exitLen:4, worm:[[3,2],[3,3],[3,4],[3,5]],
   map:[
       "Ex.x  ",
       ". x.. ",
       ". x.  ",
       "xxT.  ",
       "OOx. x",
       "xxx.T ",
       "C. xC." ]},
 { name:"Tunnel Tumble", hint:"", par:39,
   exitLen:3, worm:[[5,4],[5,3],[5,2],[5,1]],
   map:[
       "     -T ",
       ".   E...",
       "C    .  ",
       ".  . .  ",
       ".-T...C ",
       " +.1..  ",
       ".1....  " ]},
 { name:"Topsy-turvy", hint:"", par:39,
   exitLen:4, worm:[[2,6],[2,5],[2,4],[2,3]],
   map:[
       "   ExTw",
       " .  xRR",
       " x  .x ",
       " x.x.T ",
       " ..x C.",
       " w. s. ",
       "xx..C  " ]},
 { name:"First Raindrops", hint:"Rain is back! Step on the cloud stone to grow the seedling, then cross the river on the bridge.", par:6,
   exitLen:3, worm:[[1,3],[0,3],[0,2]],
   map:[
       "...~E",
       ".R.=s",
       "...~ ",
       "...~ " ]},
 { name:"Creaky Crank", hint:"Bridges only go one way. Step on the crank to swing them a quarter turn.", par:9,
   exitLen:3, worm:[[0,3],[0,2],[0,1]],
   map:[
       ".L.~.",
       "...|.",
       "...~E",
       "..R~w",
       "  .s." ]},
 { name:"Silver Brook", hint:"", par:12,
   exitLen:3, worm:[[3,3],[3,2],[3,1]],
   map:[
       " ~   ",
       " ~w.L",
       " ~R.w",
       "s|R. ",
       "E~s. ",
       " ~   " ]},
 { name:"Splashy Steps", hint:"", par:14,
   exitLen:3, worm:[[1,1],[1,2],[1,3]],
   map:[
       "  ~sw ",
       "R.~R+E",
       "L.~wC ",
       " .=C- ",
       "  ~.  " ]},
 { name:"Pitter Patter", hint:"", par:12,
   exitLen:3, worm:[[2,1],[3,1],[4,1]],
   map:[
       " RLs  ",
       " .... ",
       "~~||~~",
       "  swE " ]},
 { name:"Brookside Sprouts", hint:"", par:13,
   exitLen:3, worm:[[2,4],[2,3],[2,2]],
   map:[
       "   E",
       "~~~=",
       " s.w",
       " w.L",
       "  .R",
       "   ." ]},
 { name:"Umbrella Corner", hint:"", par:6,
   exitLen:3, worm:[[2,3],[2,2],[2,1]],
   map:[
       "   +~ ",
       "EC. ~ ",
       " w.C~ ",
       " R.L~ ",
       "  sw~ ",
       "   -|R" ]},
 { name:"Puddle Hop", hint:"", par:14,
   exitLen:3, worm:[[1,3],[1,2],[1,1]],
   map:[
       "    E",
       " .. s",
       "C. sC",
       "R.R.w" ]},
 { name:"Rainbow Ford", hint:"", par:14,
   exitLen:3, worm:[[4,2],[4,3],[4,4]],
   map:[
       " -~  ",
       " .~..",
       "  ~L.",
       "  ~+.",
       "E.=.." ]},
 { name:"Cloudburst Creek", hint:"", par:29,
   exitLen:3, worm:[[2,1],[1,1],[0,1]],
   map:[
       "-+.R  ",
       "...L  ",
       "  sR  ",
       "~~~|~~",
       "  ECC " ]},
 { name:"Gnarled Gate", hint:"", par:18,
   exitLen:3, worm:[[3,6],[3,5],[3,4]],
   map:[
       "   x. x .E",
       " xx.. x x ",
       "    x xxx.",
       ". x.xx G  ",
       ".x .xx xxx",
       " K.. x.xx ",
       " x.. x  xx",
       "x..xx x .." ]},
 { name:"Apple Ladder", hint:"", par:20,
   exitLen:3, worm:[[3,4],[4,4],[5,4]],
   map:[
       "x .x     ",
       "x  x    x",
       "x.C.K. xx",
       " 1 . xx  ",
       "x x...1x.",
       "..x Cx .x",
       ".x .xxx G",
       " x . x xE" ]},
 { name:"Bramble Key", hint:"", par:20,
   exitLen:3, worm:[[4,5],[4,6],[4,7]],
   map:[
       "  x.Cx   ",
       "xGx.x x  ",
       ". xxxxxx ",
       "E Kx1x  x",
       " x xxxCxx",
       "xxx..xx x",
       "xx  .1   ",
       "x x .    ",
       "x xxx.   " ]},
 { name:"Pear Tree Tunnel", hint:"", par:25,
   exitLen:3, worm:[[5,0],[6,0],[7,0]],
   map:[
       "xE xx...x",
       ".    .x  ",
       ".   1.   ",
       ".x.      ",
       "x. x. .  ",
       "xxxx xx  ",
       "xx 1..   ",
       "x .Cxxx  ",
       ".   .xC  " ]},
 { name:"Windfall Lane", hint:"", par:27,
   exitLen:3, worm:[[6,4],[6,5],[6,6]],
   map:[
       "     Exxx",
       "    x . x",
       " .xxK. xG",
       "    x.xx ",
       " xxx x.x ",
       "xxxxxx.xx",
       "xx  Cx. .",
       "x x.x Cx.",
       " .x.xx . ",
       "   xx xxx" ]},
 { name:"Pippin Path", hint:"", par:27,
   exitLen:4, worm:[[8,4],[8,5],[8,6],[8,7]],
   map:[
       " xxx   x ",
       "x  1 xxxx",
       "xxx x  xx",
       "xxxxx1xxx",
       ".x xxKxx.",
       "x .CG x .",
       " xx xx E.",
       "xxCx x x." ]},
 { name:"Crab Apple Maze", hint:"", par:30,
   exitLen:3, worm:[[1,6],[1,5],[1,4]],
   map:[
       "x.   x x",
       "x .xxxxC",
       "xx Gxx.x",
       "x ... xC",
       "x.Kxx  x",
       " . x ..x",
       "x... x.x",
       " x xE .x",
       "..x x xx" ]},
 { name:"Mossy Bough", hint:"", par:31,
   exitLen:3, worm:[[3,5],[3,6],[3,7]],
   map:[
       "  .. xxx ",
       " x.  x xx",
       "xxxx E  G",
       "..x  x xx",
       "xxxx  x x",
       "x  .x x x",
       " .... xxx",
       "xx...xx.x",
       " x   xx x",
       "xxx.x  xx",
       "xxx.xxKxx" ]},
 { name:"Quince Hollow", hint:"", par:34,
   exitLen:3, worm:[[1,6],[1,7],[1,8]],
   map:[
       "x    . x x ",
       "xxx. xxxxxx",
       "xxxxx x x  ",
       " xx xxx x. ",
       "x  x x ..xx",
       ".x xxx1xxC ",
       " .x    x   ",
       "x.xxx.x    ",
       " .1 xxxxxE ",
       "xxxxx x    ",
       "Cxx.x ..   " ]},
 { name:"Old Rootstock", hint:"", par:47,
   exitLen:3, worm:[[7,7],[7,6],[7,5]],
   map:[
       " xxx x     ",
       "xx xxx.    ",
       "x   .xx x..",
       "xCxxxxxxx .",
       "x x xxxxx  ",
       " x.xxx .xx ",
       "x Cx   .. x",
       " x xx x.  x",
       " x xx  ..EK",
       "  xx xxx Gx" ]},
 { name:"First Dig", hint:"Crawl into the dirt mound to dig right through it. Digging costs one segment, and the burrow wants a worm of three.", par:3,
   exitLen:3, worm:[[3,1],[2,1],[1,1],[0,1]],
   map:[
       "  ..   ",
       "....D.E",
       "  ..   " ]},
 { name:"Trowel Turn", hint:"", par:7,
   exitLen:2, worm:[[0,5],[1,5],[2,5],[3,5]],
   map:[
       "   .",
       " .CE",
       "D-..",
       "....",
       ".D..",
       "...." ]},
 { name:"Loam Lane", hint:"", par:8,
   exitLen:2, worm:[[3,4],[3,3],[3,2],[3,1]],
   map:[
       "  .  ",
       " DE..",
       "D...-",
       ".. ..",
       "C...." ]},
 { name:"Crumbly Clod", hint:"", par:7,
   exitLen:3, worm:[[2,4],[2,3],[2,2],[2,1]],
   map:[
       " E.  ",
       " C...",
       " ....",
       "....D",
       "...D " ]},
 { name:"Shovel Nook", hint:"", par:7,
   exitLen:3, worm:[[0,1],[1,1],[2,1],[3,1]],
   map:[
       "..CD ",
       "....D",
       "....E" ]},
 { name:"Peach Pit Dig", hint:"", par:9,
   exitLen:4, worm:[[0,0],[1,0],[2,0],[3,0]],
   map:[
       ".....",
       ".....",
       " D..D",
       "   ..",
       "  +C.",
       "  E  " ]},
 { name:"Spud Cellar", hint:"", par:9,
   exitLen:3, worm:[[0,0],[1,0],[2,0],[3,0]],
   map:[
       ".....",
       ".D..E",
       ".....",
       "..CD " ]},
 { name:"Potting Bench", hint:"", par:8,
   exitLen:4, worm:[[4,3],[3,3],[2,3],[1,3]],
   map:[
       ".E.  ",
       "...  ",
       " D...",
       " ....",
       "  C+D" ]},
 { name:"Spade and Fork", hint:"", par:10,
   exitLen:3, worm:[[3,2],[2,2],[1,2],[0,2]],
   map:[
       "DE   ",
       "..   ",
       ".... ",
       "D... ",
       "C...." ]},
 { name:"Deep Furrow", hint:"", par:14,
   exitLen:3, worm:[[0,0],[0,1],[0,2],[0,3]],
   map:[
       ".DE.. ",
       ".  .  ",
       ". ...D",
       "..C .." ]},
 { name:"Peekaboo Mole", hint:"The mole pops up every other move, and you can't crawl in while it's up. A wet leaf slide changes your beat.", par:5,
   exitLen:3, worm:[[2,1],[1,1],[0,1]],
   map:[
       " ....  ",
       "....N.E",
       "  .i.  " ]},
 { name:"Whiskers Up", hint:"", par:10,
   exitLen:3, worm:[[3,2],[3,1],[3,0]],
   map:[
       "  C.. ",
       "  C.ii",
       "  ... ",
       ".iM.  ",
       "Ei .  ",
       " i..  " ]},
 { name:"Mole Tunnel Hop", hint:"", par:10,
   exitLen:3, worm:[[4,2],[4,3],[4,4]],
   map:[
       "  .   ",
       "CE.1..",
       "M1....",
       "  .C..",
       "   ..." ]},
 { name:"Velvet Coat", hint:"", par:8,
   exitLen:4, worm:[[2,2],[3,2],[4,2]],
   map:[
       " .   ",
       "EN.  ",
       " ....",
       " .i..",
       " .i+ " ]},
 { name:"Pop-up Patch", hint:"", par:9,
   exitLen:3, worm:[[3,3],[4,3],[5,3]],
   map:[
       ".C    ",
       "EM   .",
       "..i. .",
       "..i...",
       "... .." ]},
 { name:"Hide and Peek", hint:"", par:12,
   exitLen:3, worm:[[3,5],[2,5],[1,5]],
   map:[
       " .   ",
       "1..  ",
       "E ..N",
       "  .NC",
       "  1..",
       " ...." ]},
 { name:"Mole's Rhythm", hint:"", par:10,
   exitLen:3, worm:[[2,4],[2,3],[2,2]],
   map:[
       "  .C.",
       "E.M..",
       " ..i.",
       "  .i ",
       ".... " ]},
 { name:"Bobbing Hills", hint:"", par:8,
   exitLen:3, worm:[[1,2],[2,2],[3,2]],
   map:[
       "   .E",
       "..C1N",
       " ...N",
       " .. 1",
       "..   ",
       ".    " ]},
 { name:"Twin Molehills", hint:"", par:16,
   exitLen:3, worm:[[3,3],[2,3],[1,3]],
   map:[
       "     .",
       "     E",
       " iii..",
       "C...  ",
       ".NN.  " ]},
 { name:"Little Diggers", hint:"", par:24,
   exitLen:3, worm:[[0,1],[0,2],[0,3]],
   map:[
       " .. . ",
       ".iiiM ",
       ".  .iC",
       ".. MiE",
       ".C .i ",
       "..    " ]},
 { name:"Grassroots", hint:"", par:13,
   exitLen:3, worm:[[2,5],[2,4],[2,3],[2,2]],
   map:[
       " .EC",
       "DN..",
       "C...",
       ".1..",
       ".N.D",
       "1.. " ]},
 { name:"Down Under", hint:"", par:11,
   exitLen:2, worm:[[0,0],[0,1],[0,2],[0,3]],
   map:[
       ".D   ",
       "..C  ",
       ".... ",
       ".1D..",
       "D M-C",
       "..EM1" ]},
 { name:"Shed Key Burrow", hint:"", par:11,
   exitLen:3, worm:[[4,0],[4,1],[4,2],[4,3]],
   map:[
       "   1..",
       "   K..",
       "......",
       "GM.1..",
       "DE .D.",
       "   .D." ]},
 { name:"Underground Door", hint:"", par:11,
   exitLen:3, worm:[[2,1],[2,2],[2,3],[2,4]],
   map:[
       "C1..  ",
       "D..D  ",
       " C....",
       " ..1ME",
       " D...." ]},
 { name:"Hidden Hollow", hint:"", par:16,
   exitLen:2, worm:[[0,0],[0,1],[0,2],[0,3]],
   map:[
       ".D   ",
       "..C  ",
       ".MN. ",
       ".1D..",
       "D .-C",
       "..E.1" ]},
 { name:"Burrow Bend", hint:"", par:16,
   exitLen:3, worm:[[3,4],[3,3],[3,2],[3,1]],
   map:[
       "E.D.1C",
       "....D ",
       ".NC.  ",
       "1.N.  ",
       "....  ",
       "..D   " ]},
 { name:"Keyhole Dig", hint:"", par:12,
   exitLen:3, worm:[[2,0],[2,1],[2,2],[2,3]],
   map:[
       "...D  ",
       "....  ",
       " D.1 E",
       "  ..MG",
       " K1.. ",
       " D....",
       "  D.. " ]},
 { name:"Rusty Latch", hint:"", par:16,
   exitLen:3, worm:[[0,3],[1,3],[2,3],[3,3]],
   map:[
       "   DGC",
       "D....E",
       "..1.MC",
       "....1.",
       "D..NK " ]},
 { name:"Lawn Labyrinth", hint:"", par:14,
   exitLen:3, worm:[[4,2],[3,2],[2,2],[1,2]],
   map:[
       "  ...  ",
       " ..1.D ",
       " ..... ",
       " .1... ",
       "..D. . ",
       "..     ",
       ".ND    ",
       "DKM..GE" ]},
 { name:"Beneath the Lawn", hint:"", par:22,
   exitLen:3, worm:[[3,4],[3,3],[3,2],[3,1]],
   map:[
       "   1.N",
       "   .DE",
       "   . .",
       "  D. .",
       "  ....",
       " 1.. .",
       "M..C .",
       "CD.. ." ]},
 { name:"Squelchy Steps", hint:"", par:12,
   exitLen:3, worm:[[3,1],[3,2],[3,3],[3,4]],
   map:[
       ".... ",
       "sDD. ",
       "....D",
       ".RC.C",
       "E.w.R" ]},
 { name:"Wading Wellies", hint:"", par:14,
   exitLen:3, worm:[[3,4],[2,4],[1,4],[0,4]],
   map:[
       " E.   ",
       "~~=~~~",
       "  C.D ",
       "..D.C.",
       "..... ",
       ".L.D  " ]},
 { name:"Cracked Clay", hint:"", par:10,
   exitLen:3, worm:[[5,0],[5,1],[5,2],[5,3]],
   map:[
       "..C...D",
       ".xxD...",
       "D.xx ..",
       "..C. . ",
       " E.D   " ]},
 { name:"Mud Pie Patch", hint:"", par:18,
   exitLen:3, worm:[[2,3],[3,3],[4,3],[5,3]],
   map:[
       "DC.Rw   ",
       "..DsD  .",
       ".......E",
       " D......",
       "  .R  . ",
       " .C.    " ]},
 { name:"Beetle Bootprints", hint:"", par:16,
   exitLen:3, worm:[[0,4],[1,4],[2,4],[3,4]],
   map:[
       "     . ",
       "  . DE ",
       " COD...",
       ".......",
       "....D  ",
       "...C   " ]},
 { name:"Dusty Trowel", hint:"", par:13,
   exitLen:2, worm:[[4,3],[4,2],[4,1],[4,0]],
   map:[
       "Exx....",
       "D.C ..C",
       "   .. D",
       "   ....",
       "     Dx",
       "    D..",
       "    ..." ]},
 { name:"Brook Bank Dig", hint:"", par:15,
   exitLen:3, worm:[[4,0],[4,1],[4,2],[4,3]],
   map:[
       "...L.~..",
       " D.C.~..",
       "  D..~. ",
       "   D.~D ",
       "    L|. ",
       "     ~C ",
       "     ~.E" ]},
 { name:"Bumbling Beetle", hint:"", par:14,
   exitLen:3, worm:[[1,4],[2,4],[3,4],[4,4]],
   map:[
       "     EC",
       "    D.O",
       ".D.....",
       "CD...O ",
       "...... ",
       " ..    " ]},
 { name:"Muddy Ford", hint:"", par:22,
   exitLen:3, worm:[[3,4],[4,4],[5,4],[6,4]],
   map:[
       "     ..",
       "  . . .",
       " .D ..C",
       ".D.. ..",
       " C.....",
       "~~~~~|~",
       "L......",
       "ED .D. " ]},
 { name:"Puddle Boots", hint:"", par:25,
   exitLen:3, worm:[[2,0],[2,1],[2,2],[2,3]],
   map:[
       "  .R . ",
       "....w. ",
       "  . R. ",
       "  . .D ",
       " D. CE ",
       "Ds.  D ",
       "C.w.s.." ]},
 { name:"Snail Sentry", hint:"", par:27,
   exitLen:4, worm:[[5,3],[4,3],[3,3],[2,3]],
   map:[
       " .CNi  ",
       ".. Ci  ",
       ". iiM..",
       "...... ",
       "^.     ",
       "E^     " ]},
 { name:"Pollen Patrol", hint:"", par:27,
   exitLen:3, worm:[[2,1],[2,2],[2,3]],
   map:[
       " Y.    ",
       " ...p  ",
       "ii. MC.",
       " ..yMi ",
       "    CiP",
       "    NiE" ]},
 { name:"Hedgerow Watch", hint:"", par:19,
   exitLen:3, worm:[[2,0],[1,0],[0,0]],
   map:[
       "...   ",
       "ii.C. ",
       "CN.M  ",
       " .B.  ",
       "   H..",
       "    ..",
       "  .ii ",
       "  E.. " ]},
 { name:"Dusty Lookout", hint:"", par:41,
   exitLen:4, worm:[[4,2],[4,3],[4,4],[4,5]],
   map:[
       "y..   .",
       "C.NC .Y",
       " . ...p",
       " . 1.  ",
       "  pP...",
       "..EM.  ",
       " . 1   " ]},
 { name:"Bluebell Beat", hint:"", par:24,
   exitLen:4, worm:[[3,6],[2,6],[1,6],[0,6]],
   map:[
       "  .    ",
       "  ..  .",
       "ii.  ..",
       " CPNN.Y",
       "Ciiii.N",
       "p  .  y",
       ".... E." ]},
 { name:"Poppy Picket", hint:"", par:45,
   exitLen:3, worm:[[5,5],[5,4],[5,3]],
   map:[
       "..NP.. ",
       " iiE   ",
       " .     ",
       ".. . ..",
       " .....y",
       "    C.C",
       " ..   .",
       "  Y..ii",
       "  . p.y" ]},
 { name:"Button Burrows", hint:"", par:35,
   exitLen:4, worm:[[7,0],[7,1],[7,2],[7,3]],
   map:[
       "      i.",
       "    ..i.",
       "     B .",
       "   i.N .",
       " ..i HCE",
       "..C   .H",
       "..   ..." ]},
 { name:"Hedge Hopping", hint:"", par:36,
   exitLen:4, worm:[[2,3],[2,4],[2,5],[2,6]],
   map:[
       ".  C..E.",
       ".  i   .",
       ". .i..HC",
       "ii.iMM .",
       "H..i.B. ",
       "  .. . .",
       "... ...." ]},
 { name:"Slowpoke Sentries", hint:"", par:31,
   exitLen:3, worm:[[5,2],[5,1],[5,0]],
   map:[
       ".   v. ",
       ".. i...",
       " . i.. ",
       "...ii  ",
       " . N   ",
       "N>.N . ",
       "E.CC.. " ]},
 { name:"Night Watch Moles", hint:"", par:56,
   exitLen:3, worm:[[3,3],[3,4],[3,5]],
   map:[
       " iii...",
       "..N  ii",
       " .. E. ",
       "  ..  .",
       "   .C..",
       "   .M  ",
       "  .^C  ",
       "   ^.. " ]},
 { name:"Rootling Rows", hint:"", par:28,
   exitLen:3, worm:[[6,1],[5,1],[4,1],[3,1]],
   map:[
       "...iiCD",
       "E .....",
       "   .i. ",
       "   +i. ",
       "    D  ",
       " D-.N..",
       " C.....",
       " ..-...",
       " D. ...",
       "   ... " ]},
 { name:"Deep Delving", hint:"", par:31,
   exitLen:3, worm:[[6,7],[5,7],[4,7],[3,7]],
   map:[
       ".D. ...    ",
       "KCM. .     ",
       ".......    ",
       " . iiiii   ",
       ". ..N.D.  .",
       ".E .  .....",
       ". . DG.D . ",
       "..C......  " ]},
 { name:"Old Mole Manor", hint:"", par:32,
   exitLen:3, worm:[[0,5],[0,4],[0,3],[0,2]],
   map:[
       "G          ",
       ".     .   .",
       ".K1   ..  .",
       ". .. .. .C.",
       ". .   .1.D ",
       "...M. . M E",
       "D.M  ..D. .",
       ". .... .C .",
       "  D . . ...",
       "   ....   ." ]},
 { name:"Undercurrent", hint:"", par:38,
   exitLen:3, worm:[[5,7],[5,6],[5,5],[5,4]],
   map:[
       "  ~.C.   ",
       " .~..D   ",
       " .~ ..   ",
       "1.~DDN   ",
       "L ~C.....",
       "..|1 .   ",
       " .~ ..   ",
       " E~ D..  ",
       "  ~      " ]},
 { name:"Taproot Trail", hint:"", par:34,
   exitLen:3, worm:[[2,3],[2,4],[2,5],[2,6]],
   map:[
       "   . .ii",
       "   . . .",
       "  ..  K.",
       " ..D....",
       " C.  . M",
       " ...  ..",
       "  ..iiii",
       "  .D... ",
       ".DG  CD.",
       "  .   . ",
       "E....   " ]},
 { name:"Bedrock Bend", hint:"", par:39,
   exitLen:3, worm:[[8,4],[7,4],[6,4],[5,4]],
   map:[
       "..       ",
       "D.D      ",
       "G..   .  ",
       ".C   DE  ",
       ". . 1....",
       "D..  .  1",
       "  K....M.",
       "  .  .N. ",
       " .. ..C  ",
       "  .  .   " ]},
 { name:"Wormery Walk", hint:"", par:38,
   exitLen:3, worm:[[8,3],[7,3],[6,3],[5,3]],
   map:[
       "    .E. ...",
       ".... . .. .",
       " .  .. D.. ",
       " .C  .... .",
       "....  N....",
       "C.D .KiiiG ",
       " .  D  .D..",
       "..Mi.. .. .",
       " . i .  . ." ]},
 { name:"Ancient Oak Roots", hint:"", par:58,
   exitLen:4, worm:[[5,6],[5,5],[5,4],[5,3]],
   map:[
       ".      C ",
       "E.    .. ",
       ".    N.  ",
       "..i ..   ",
       ". i  ..  ",
       "+ ..+.i.C",
       "M    .i- ",
       "...DD.D  ",
       " .D . .. " ]},
 { name:"Heartwood Hollow", hint:"", par:58,
   exitLen:3, worm:[[3,5],[4,5],[5,5],[6,5]],
   map:[
       ".M.K   . ",
       "E. iD ..C",
       ".  i. GD.",
       "  .DM ...",
       " .  .ii  ",
       "C........",
       ".D. .   .",
       ". .      ",
       "..       ",
       "..       ",
       " ...     " ]},
 { name:"Deepest Roots", hint:"", par:65,
   exitLen:3, worm:[[3,0],[2,0],[1,0],[0,0]],
   map:[
       "....   C.E ",
       " . ...D  ..",
       "    - -... ",
       "    ..  i. ",
       "   DM.  i. ",
       "   C+.i i. ",
       "    D.i.i. ",
       "      .D.  ",
       "    ... .. ",
       "  ...      ",
       "  . .      " ]},
 { name:"Picnic Blanket", hint:"Cloud stone for rain, a peach to grow, then twirl back home!", par:7,
   exitLen:3, worm:[[3,1],[2,1]],
   map:[
       " ..    ",
       "Es..R+T" ]},
 { name:"Drizzle Basket", hint:"", par:13,
   exitLen:4, worm:[[1,0],[2,0],[3,0]],
   map:[
       " ...",
       " .wR",
       " wTC",
       "s.. ",
       "+.E " ]},
 { name:"Umbrella Snail", hint:"", par:11,
   exitLen:4, worm:[[3,2],[3,1],[3,0]],
   map:[
       "   .  ",
       ".E .ws",
       ".C....",
       " >..R ",
       "  s+  " ]},
 { name:"Soggy Sandwich", hint:"", par:17,
   exitLen:4, worm:[[1,2],[2,2],[3,2]],
   map:[
       "E...w",
       "  s w",
       "....R",
       "s..<C",
       " +.. ",
       "   . " ]},
 { name:"Lemonade Puddle", hint:"", par:11,
   exitLen:4, worm:[[1,2],[1,3],[1,4]],
   map:[
       "+TwE",
       "CRw.",
       " . .",
       " .  ",
       " .  " ]},
 { name:"Shower Shelter", hint:"", par:22,
   exitLen:4, worm:[[1,1],[2,1],[3,1]],
   map:[
       " sC ",
       "s...",
       "R.w+",
       "w.  ",
       "E^. " ]},
 { name:"Damp Napkins", hint:"", par:15,
   exitLen:4, worm:[[4,3],[3,3],[2,3]],
   map:[
       "  sC ",
       "ER.w.",
       ".T+..",
       "  ..." ]},
 { name:"Jam Jar Drizzle", hint:"", par:18,
   exitLen:3, worm:[[0,2],[0,1],[0,0]],
   map:[
       ".s CE ",
       "...+- ",
       ".Rw.. ",
       "...<RC",
       ".s .  " ]},
 { name:"Pitter Patter Picnic", hint:"", par:23,
   exitLen:3, worm:[[4,4],[4,3],[4,2]],
   map:[
       " E    ",
       ".C..+R",
       " .w .-",
       "C.>...",
       " s.R..",
       "     w" ]},
 { name:"Rainbow Crumbs", hint:"", par:23,
   exitLen:3, worm:[[3,1],[2,1],[1,1]],
   map:[
       "  ss ",
       ".....",
       " +.. ",
       " ... ",
       " .wR-",
       "  T.C",
       "RCE  " ]},
 { name:"Bumble Border", hint:"A beetle on a flower holds every hedge open.", par:15,
   exitLen:4, worm:[[5,1],[5,2],[5,3],[5,4]],
   map:[
       "  . Y.p",
       "EHPU...",
       "  ..B..",
       "  u.O.O",
       "    y.H" ]},
 { name:"Honey Hum", hint:"", par:16,
   exitLen:3, worm:[[6,2],[5,2],[4,2]],
   map:[
       "   . P ",
       ".Hy....",
       "E  B...",
       "Hp...O.",
       "  .....",
       "  y.O.Y" ]},
 { name:"Nectar Nudge", hint:"", par:16,
   exitLen:3, worm:[[3,1],[2,1],[1,1]],
   map:[
       "  P.  ",
       " ....C",
       " H ...",
       "pCYO. ",
       "E OB. ",
       "yp.   " ]},
 { name:"Buzzing Buttons", hint:"", par:16,
   exitLen:3, worm:[[4,1],[4,2],[4,3]],
   map:[
       "  P..",
       " ....",
       "  .O.",
       "H.C..",
       "CEB.p" ]},
 { name:"Waggle Dance", hint:"", par:25,
   exitLen:3, worm:[[1,1],[2,1],[3,1]],
   map:[
       "   Cu ",
       " ...Cu",
       " ..P..",
       "B...OO",
       "..U  .",
       " p    ",
       " H.E  " ]},
 { name:"Hive Hedge", hint:"", par:29,
   exitLen:3, worm:[[4,3],[3,3],[2,3]],
   map:[
       "..    E",
       "uC    H",
       " ..B...",
       ".......",
       "  .O C.",
       "  UO.u " ]},
 { name:"Clover Bumbler", hint:"", par:24,
   exitLen:4, worm:[[0,5],[1,5],[2,5],[3,5]],
   map:[
       "..O. ",
       "..E  ",
       "y    ",
       "HH . ",
       " ...p",
       "....Y",
       ".O.B.",
       " CC P" ]},
 { name:"Honeycomb Row", hint:"", par:19,
   exitLen:4, worm:[[0,0],[1,0],[2,0],[3,0]],
   map:[
       "....u  ",
       ".B..PHp",
       ".OOp  .",
       "..   U.",
       "    .EH" ]},
 { name:"Queen Bee's Bower", hint:"", par:28,
   exitLen:3, worm:[[5,2],[4,2],[3,2]],
   map:[
       "   .Y.",
       "    O.",
       "   ...",
       "  p.. ",
       " y.CBP",
       "EH  .C" ]},
 { name:"Swarm of Petals", hint:"", par:30,
   exitLen:4, worm:[[2,5],[2,4],[2,3],[2,2]],
   map:[
       "...   ",
       "E  Pp ",
       "HH.O..",
       "  .Y.O",
       "  .B.y",
       " ...  ",
       "   .  " ]},
 { name:"Secret Hatch", hint:"Tunnels change the moles' beat.", par:17,
   exitLen:3, worm:[[3,2],[3,3],[3,4],[3,5]],
   map:[
       "...  .",
       "  K..C",
       ".D..1D",
       ".. .NG",
       " 1 .MC",
       ".E...D" ]},
 { name:"Whisper Tunnel", hint:"", par:15,
   exitLen:3, worm:[[3,1],[3,2],[3,3],[3,4]],
   map:[
       "  .   ",
       "1N... ",
       " D1. E",
       ".  .DG",
       "..M.  ",
       " D.K. " ]},
 { name:"Trapdoor Lane", hint:"", par:22,
   exitLen:3, worm:[[2,4],[3,4],[4,4],[5,4]],
   map:[
       ".    1",
       "EG . .",
       " .1K .",
       "..M  .",
       " .....",
       "  MDDD" ]},
 { name:"Candlelit Burrow", hint:"", par:19,
   exitLen:3, worm:[[5,3],[5,2],[5,1],[5,0]],
   map:[
       "G1M D.",
       "...D..",
       "D 1CK.",
       ". N ..",
       "M    .",
       "C..DE ",
       "  ... " ]},
 { name:"Behind the Shed", hint:"", par:20,
   exitLen:3, worm:[[1,3],[2,3],[3,3],[4,3]],
   map:[
       "   .  ",
       "  .C  ",
       "1N.M.D",
       "D.....",
       "   1KD",
       " DM.E.",
       " CG . " ]},
 { name:"Mole Post Office", hint:"", par:23,
   exitLen:3, worm:[[4,0],[4,1],[4,2],[4,3]],
   map:[
       " .. ...",
       "DCD .M ",
       "1N.D.1K",
       "EM C.  ",
       " ..GD  " ]},
 { name:"Rusty Keyring", hint:"", par:26,
   exitLen:3, worm:[[1,5],[2,5],[3,5],[4,5]],
   map:[
       "  .D...",
       "   .  1",
       "   .NC ",
       ". . DG.",
       "DEC 1. ",
       "...... ",
       "D.N .K ",
       ". M.   " ]},
 { name:"Under the Floorboards", hint:"", par:29,
   exitLen:3, worm:[[4,2],[3,2],[2,2],[1,2]],
   map:[
       " ..KD 1",
       "   .. C",
       "......N",
       ".DM. 1.",
       "..D. .M",
       "D.E  GC" ]},
 { name:"Smugglers' Burrow", hint:"", par:35,
   exitLen:3, worm:[[5,3],[5,2],[5,1],[5,0]],
   map:[
       "     . ",
       "EGN. ..",
       " .D...K",
       "  ..M. ",
       ".  D 1.",
       ".1  D.D",
       "C..NC  " ]},
 { name:"Hidden Map", hint:"", par:37,
   exitLen:3, worm:[[5,3],[5,2],[5,1],[5,0]],
   map:[
       ".D  ..DD",
       ".. .M.1.",
       " ...N.. ",
       "E. D1.  ",
       "CN.  .. ",
       "K.   CG " ]},
 { name:"Slippy Slope", hint:"Leaves slide, dry ground sinks and soft soil lets you cross yourself.", par:22,
   exitLen:5, worm:[[5,1],[5,2],[5,3],[5,4],[4,4]],
   map:[
       "x  x  ix",
       "x##i.. i",
       " Cxxx.Ox",
       "Ex  O.#C",
       "x ix.. x",
       "   x xx " ]},
 { name:"Wobbly Steps", hint:"", par:22,
   exitLen:5, worm:[[3,3],[3,2],[4,2],[4,1],[4,0]],
   map:[
       " x.x.xE",
       ".  x.i ",
       "xx ..xC",
       " .#..O.",
       "x  xix ",
       ".   .  ",
       ".x .iix",
       ".....#C" ]},
 { name:"Skidding Shells", hint:"", par:23,
   exitLen:5, worm:[[3,4],[3,5],[4,5],[4,6],[3,6]],
   map:[
       "  ixiixE",
       "  xO#x.x",
       ". iO. ix",
       "xx #xx  ",
       "xx .  x#",
       "xxC..C x",
       "  x..xxx" ]},
 { name:"Leaf Pile Leap", hint:"", par:23,
   exitLen:6, worm:[[6,2],[5,2],[4,2],[4,3],[5,3],[6,3]],
   map:[
       " xxx  x",
       "xxx# ix",
       "Ex x...",
       "iO i...",
       "xxxx Cx",
       "x#O  x ",
       " C.   i" ]},
 { name:"Crackle Crust", hint:"", par:26,
   exitLen:6, worm:[[5,3],[5,4],[5,5],[5,6],[6,6],[6,7]],
   map:[
       "  x #x ",
       "  ExO#x",
       ".iiCO. ",
       ". xx ..",
       ".Cii . ",
       " xx x.x",
       "xxx#...",
       "x x. .." ]},
 { name:"Toboggan Run", hint:"", par:28,
   exitLen:6, worm:[[4,0],[3,0],[2,0],[2,1],[1,1],[1,0]],
   map:[
       " ....#i",
       "x..i iE",
       " #OOx #",
       "xCxxCi " ]},
 { name:"Mossy Skid", hint:"", par:30,
   exitLen:5, worm:[[4,3],[5,3],[5,4],[6,4],[6,3]],
   map:[
       "xx ix E",
       " .ix xx",
       "xxiO xx",
       "xOi#...",
       "  Cx ..",
       "   xx# ",
       "   xCix" ]},
 { name:"Butterfingers Bank", hint:"", par:30,
   exitLen:5, worm:[[1,4],[0,4],[0,5],[1,5],[2,5]],
   map:[
       "  xx   ",
       " i iC  ",
       "Cxx#.xx",
       "OixO  x",
       "..x. x#",
       "...ixEx" ]},
 { name:"Sinking Stones", hint:"", par:32,
   exitLen:5, worm:[[6,4],[5,4],[4,4],[4,3],[3,3]],
   map:[
       ".ii x xx",
       " #OCx Ox",
       "iCx. x#x",
       "xxx.. . ",
       ".x x...x",
       ".x    x.",
       "i xxx x ",
       "ixx#E xi",
       "xi.x   ." ]},
 { name:"Head over Tail", hint:"", par:42,
   exitLen:5, worm:[[1,5],[2,5],[3,5],[3,4],[3,3]],
   map:[
       "  xxxx",
       " .#.xx",
       "iE O i",
       " ii.xC",
       " xx.O ",
       " ...Cx" ]},
 { name:"Bee Balm Border", hint:"", par:24,
   exitLen:4, worm:[[5,0],[5,1],[5,2],[5,3]],
   map:[
       "    i.xx",
       "   1i. x",
       "    i.x ",
       "   x .  ",
       " x Cxxx.",
       "   O xxx",
       "xxxx1  E",
       " O xxxxx",
       " ix xCxx" ]},
 { name:"Rose Arbour", hint:"", par:40,
   exitLen:4, worm:[[5,1],[5,2],[5,3],[5,4]],
   map:[
       "   H.   ",
       "HBsU... ",
       "RYu  .R.",
       ">w  C. .",
       "...O..  ",
       "..Oyy   ",
       "E ^C    ",
       "  u.w   " ]},
 { name:"Lupin Lanes", hint:"", par:35,
   exitLen:3, worm:[[5,4],[5,5],[5,6],[5,7]],
   map:[
       "GD+..D  ",
       "C . ..  ",
       "..M  .i ",
       "   .KD  ",
       "  NDC.i.",
       "  i. ..i",
       "  -E.. .",
       "     .N " ]},
 { name:"Snapdragon Steps", hint:"", par:36,
   exitLen:6, worm:[[0,4],[1,4],[2,4],[2,5],[2,6],[2,7]],
   map:[
       "xxx     ",
       "x xx    ",
       "G T     ",
       "Kx  x x ",
       "... x1xC",
       " .. x.1x",
       " x..xT  ",
       "  . xx.E",
       "  Cxxxxx" ]},
 { name:"Larkspur Labyrinth", hint:"", par:46,
   exitLen:3, worm:[[6,3],[7,3],[8,3],[9,3]],
   map:[
       "..      ..",
       "D.  ....D.",
       ".i...   NC",
       " GM . ....",
       " CD .....D",
       "       Mii",
       "       K.i",
       "         E" ]},
 { name:"Sweet Pea Tangle", hint:"", par:48,
   exitLen:6, worm:[[5,2],[5,1],[6,1],[6,2],[6,3],[5,3]],
   map:[
       ".Ex xx x",
       "xTx. ..x",
       "  x1 .. ",
       "xx.1x..x",
       "  . C.xx",
       " CT G xx",
       " x..Kx x",
       "    xx  " ]},
 { name:"Wisteria Walk", hint:"", par:55,
   exitLen:3, worm:[[4,1],[5,1],[6,1],[7,1]],
   map:[
       "   ii. .i",
       "   D....i",
       "   .M  M.",
       "    .   C",
       "+-D..D.  ",
       ".  iN .  ",
       "...DC..  ",
       " .E      " ]},
 { name:"Thunder and Blossom", hint:"", par:63,
   exitLen:4, rain:true, worm:[[4,5],[3,5],[2,5],[1,5]],
   map:[
       "   .R.E.",
       "  uR  ..",
       "H..Bp.s ",
       ".>.v. C ",
       ".O.U .P ",
       " .....OH",
       "  s  w.C" ]},
 { name:"Full Bloom", hint:"", par:67,
   exitLen:3, worm:[[3,1],[2,1],[1,1],[0,1]],
   map:[
       ".iiDi+N ",
       "....DM.K",
       "    .CD.",
       "    MD. ",
       "   .-i. ",
       " G..    ",
       " . ..   ",
       " E  C   " ]},
 { name:"Heart of the Garden", hint:"", par:70,
   exitLen:4, worm:[[7,4],[6,4],[5,4],[4,4]],
   map:[
       " .DDD   ",
       " -...   ",
       " .  .   ",
       "i+  N   ",
       ".ii ....",
       "..  CiD.",
       "     . +",
       "    .M..",
       "   CE  M" ]}
];
const CHAPTER_NAMES = ["First sprouts","Snack time","Cracked earth","Garden gates","Tunnels","Rainy days","Riverside","Overgrown","Tough patches","Storm season","Snail trail","Hedge garden","Dewy morning","Garden party","Grand bloom","Beetle bumps","Critter crossing","Harvest moon","Pollen paths","Soft soil","Tangled roots","Far fields","Moonlit meadow","Long way home","Twirl-caps","Topsy-turvy","Spring showers","Old orchard","Digging in","Molehill lane","Under the lawn","Muddy boots","Mole patrol","Deep roots","Picnic in the rain","Busy bees","Secret passages","Slip and tumble","Everything blooms"];
// Squirm's game code: rendering, input, UI, audio, the endless generator and the hint solver. The files in
// src/game/ are joined in tools/game-files.js order inside one function wrapper, after logic.js and levels.js,
// so they share one scope. Folders:
//   core/     store, DOM helpers, three setup, state, tweens, the frame loop, boot
//   audio/    sound effects and the generated music
//   models/   3D objects: garden scenery, critters, tiles and items, snails, beetles, pollen and soft soil,
//             dirt mounds and moles, weather, the worm (head, skin, body), hats and extras
//   rewards/  the wardrobe lists (hats, extras, colour options, worm colours, patterns) and badges
//   play/     the worm's idle life, moves, photo mode, hints, resume, HUD, mechanic intros, levels, camera, input
//   ui/       press feedback, stickers (ART), dialogs, the back-button layers, what's new, finale, settings
//   home/     the home tabs, the wardrobe tab, the home worm
//   endless/  the generator (also run in Node by tools/load-generator.js, so it must not touch the page
//             beyond $()) and the daily patch
//   platform/ anonymous stats, offline and install, the daily reminder, the race's Nostr meeting point
//   (play/race.js, racing a friend, comes after platform/: it needs GAME_URL, NEWS and the dialogs)
// Inside the wrapper `history` is the undo stack; the browser's is always window.history.

// ---------- saved data ----------
// every key starts with squirm- and must never be renamed; storage can be missing or full, so none of these ever throw
// In Games Hub the pupil's keys live in HUB.data (sent by the hub, kept on the school's server); device-only keys stay here.
const hubKey=k=>!!HUB.data&&!HUB.local(k);
const store={
  get:k=>{ if(hubKey(k)) return Object.prototype.hasOwnProperty.call(HUB.data,k)?HUB.data[k]:null; try{ return localStorage.getItem(k); }catch(e){ return null; } },
  set:(k,v)=>{ if(hubKey(k)){ v=String(v); if(HUB.data[k]!==v){ HUB.data[k]=v; HUB.changed(); } return; } try{ localStorage.setItem(k,v); }catch(e){} },
  del:k=>{ if(hubKey(k)){ if(k in HUB.data){ delete HUB.data[k]; HUB.changed(); } return; } try{ localStorage.removeItem(k); }catch(e){} },
  json:k=>{ try{ return JSON.parse(store.get(k)||'null'); }catch(e){ return null; } },
  keys:()=>{ let ks=[]; try{ ks=Object.keys(localStorage).filter(k=>k.startsWith('squirm-')&&!hubKey(k)); }catch(e){} return HUB.data?[...ks,...Object.keys(HUB.data)]:ks; }
};
// ---------- comfort ----------
// Settings > Comfort, all device-specific (SAVE_SKIP). Calm motion (squirm-calm) works like the system's reduce-motion
// setting: reduceMotion gates scripted motion, and body.calm gets a copy of the CSS reduced-motion block (made at boot by
// calmCSS). Bigger text (squirm-bigtext): body.big-text. Colour helpers (squirm-marks): a shape for each pollen colour on
// flowers and petal gates (syncMarks) and a pollen chip in the HUD.
let calmMotion=store.get('squirm-calm')==='1', bigText=store.get('squirm-bigtext')==='1', colourMarks=store.get('squirm-marks')==='1';
const motionQuery = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
let reduceMotion = calmMotion || !!(motionQuery && motionQuery.matches);
if(motionQuery && motionQuery.addEventListener) motionQuery.addEventListener('change',e=>{ reduceMotion=calmMotion||e.matches; });
function applyComfort(){ reduceMotion=calmMotion||!!(motionQuery&&motionQuery.matches);
  document.body.classList.toggle('calm',calmMotion); document.body.classList.toggle('big-text',bigText); }
const C = {
  turf1:0xB9E49E, turf2:0xAADB8E, dry:0xEBD59C, soil:0x9A6A4C, soilDark:0x7E543B, wood:0xD29A62, lawn:0x8CC673,
  head:0xFFB3C8, riverWater:0x8CCFEA, plank:0xD9A56E, plankDark:0xB98352, leafBig:0x7CC95F, water:0x9ED6EF, mud:0x8A5E43, cloud:0xFFFFFF, rainCloud:0xAEBBD2, eye:0xFFFFFF, pupil:0x3B2A22, cheek:0xFF6F96,
  peach:0xFFA27C, leaf:0x6CC97A, cap:0xB79CF2, stem:0xFFF1DE, turnCap:0x6FCFC0, turnSwirl:0xFFF6DE, key:0xF7C64F, gateWood:0xC88A55,
  peachBlush:0xFF7C6E, stalk:0x8A5A3C, leafRib:0x4E9A3E, gills:0xF1DDF6, turnGills:0xD3F1EA, keyGem:0xFF8FB1, burrowWall:0x5E4234, tunnelSoil:0xA9744F, tunnelClod:0x96633F, stone:0xC9C0B4, stoneDark:0xAFA597, leafBigRib:0x5FAE48,
  flag:0xF27DA2, flagDone:0x79C95F, pole:0xB98A62,
  mushRed:0xF07A6A, topHat:0x4E3F5C, rainHat:0xFFD04A, brolly:0x9FD2F2, bowDark:0xE36A8C, bowKnot:0xC24E72,
  straw:0xF3D18A, strawDark:0xD9B166, acornCap:0x8A5A36, acornNut:0xC98E52, partyA:0x9FD2F2, partyB:0xFFF1A8, crown:0xF5C14E, beret:0xB79CF2, beanie:0x8FD0B0, beanieRib:0x6FB894, beetle:0x7C8CF0, beetleDark:0x5566C8, beetleHead:0x3E3F84, beetleSpot:0xB5C0FA, beetleLeg:0x3A2F5E, sunPetal:0xFFD34D, sunCore:0x7A4E2E, shellHat:0xC9A0E6, shellSpiral:0xA67CCB, pumpkin:0xF7A05A, pumpkinRib:0xE0843F,
  acornScale:0xA87447,
  pollenP:0xFF7A6B, pollenPLight:0xFFC6BC, pollenPDark:0xC94A43, pollenY:0xFFC63A, pollenYLight:0xFFE9A6, pollenYDark:0xD08A1C, pollenU:0x63A9F2, pollenULight:0xC4E2FF, pollenUDark:0x3E73C2,
  bandana:0xE4574C, bandanaDot:0xFFF1DE, teacup:0x9FD2F2, teacupDot:0xFFFBF2, tea:0xB8794A, twig:0x9A6B45, egg:0xBFE6F7, eggDot:0x7FA8C2,
  patch:0x3B2A22, sweat:0xFFFBF2, sweatStripe:0xF27DA2, ladybug:0xE4574C, daisy:0xFFFBF2,
  explorer:0xDCC28C, explorerBand:0x8A5A36,
  teaLight:0xDDA77A,
  owl:0xC99A6A, owlDark:0x9E7450, owlBelly:0xF6E3C3, beak:0xF5B83E, nightcap:0x8FA6E8, idea:0xFFE27A, ideaOff:0xE4DFCF, ideaBase:0xC3CCD8, nightStripe:0xFFF6DE, firefly:0x6B5646, fireGlow:0xFFE36B,
  miner:0xF5A33A, minerDark:0xD9822A, lamp:0xFFF6C8, gnome:0xE4574C, goggle:0xA9703F, lensBlue:0xBFE6F7,
  softSoil:0xB07850, softRidge:0xCB9468, softClod:0x8A5A3A,
  dirt:0xD29C68, dirtDark:0xA06A44, dirtCrumb:0xEABF8C, root:0xF0D9B5, trowel:0xC7D3E0, trowelHandle:0xF07A6A,
  moleHill:0xA8714C, mole:0x7A6E8E, moleBelly:0x9D92AE, moleSnout:0xF7C6D0, moleNose:0xFF8BAA, molePaw:0xFFB8C8, moleClaw:0xFFF1E6,
  snail:0xF6E2B0, snailFoot:0xE6C88E, snailShell:0xC9A0E6, snailShellLight:0xDCC0F2, snailSpiral:0x9A6FC2, softCrumb:0x9C6842, polRib:0xA6E3AC,
  wetLeaf:0x8EE0B4, leafVein:0x5DBA8A, dew:0xEAF8FF, hedge:0x5FA64F, hedgeDark:0x4E8F40, petalB:0xF7A8C4,
  gdLeaf1:0x6FB45A, gdLeaf2:0x7CC062, gdLeaf3:0x86C96B, gdLeaf4:0x5FA64F, gdTrunk:0x9B6B47, gdBloom1:0xF9B9CC, gdBloom2:0xFCCFDB, gdPine1:0x64AB70, gdPine2:0x78BC80, gdPoplar:0x67AD58, gdFern:0x79C46A, gdTuft1:0x78B85F, gdTuft2:0x96CF78, gdRock1:0xC2BAB2, gdRock2:0xD2CAC0, gdMoss:0x8DC46D, gdPebble:0xD8CFC4, gdBerry:0xF0707A, gdLavender:0xB79CF0, gdHydra1:0xA8C8F5, gdHydra2:0xF5B3D0, gdHydra3:0xCDB6F5, gdWhite:0xFFFBF2, gdSun:0xFFC93C, gdCream:0xFFF0A8, gdBird:0x7DB4E8, gdBirdWing:0x6399D4, gdBirdBelly:0xFFE9C9, gdBirdBeak:0xFFB24A, gdBug:0xE8544E,
  burrow:0x3A2A22, mound:0xB07B57, ready:0x8EDB72, line:0x5B4436,
  wormIris:0x7A5442, wormMouth:0x9C4459, wormTongue:0xFF7A98,
  chef:0xFFFBF2, wizard:0x8E7BE0, cowboy:0xC98E52, cowboyBand:0x8A5A36, phones:0xF7A8C4, phonesBand:0x6E5F86,
  frame:0x4A3C52, lensDark:0x3E3548, heartFrame:0xF27DA2, starFrame:0xF5C14E, monocle:0xE0B04A, tash:0x6B4A35, tashLight:0xB08560,
  racer:0xF26B5E, racerRim:0xFFF6DE, ribbon:0x7FBFEA, ribbonStripe:0xFFFBF2,
  flowerpot:0xE08A5E, flowerpotRim:0xC96F45, hatMole:0x857079, hatMoleSnout:0xF7A0B8, hatDirt:0xB07B57, hatDirtDark:0x93603F,
  propA:0xF26B5E, propB:0xFFD04A, propBlade:0x7FBFEA, pearl:0xFBF3EA, gum:0xF7A0C4, earStar:0xF5C14E, plaster:0xF2C9A0, plasterPad:0xFFF1DE,
  boat:0xFFFBF2, boatIn:0xE3DCCF, boatInk:0xB8AE9E, apple:0xF0685A, appleStreak:0xD54B47, appleFlesh:0xFFF1DE, cord:0xD99A5C,
  frog:0x8DD16E, frogLight:0xD3F0A8, frogSpot:0x6DB352, pirate:0x463D5C, coinLight:0xFFE08A, canTin:0xB5CBE0, canDark:0x8FAAC6, bucket:0xBFD9A6, bucketBand:0x6FAE6A,
  bee:0xFFD04A, snorkel:0xF5865E, blowA:0xF7A0C4, blowB:0xFFE08A, blowMouth:0x9FD2F2,
  glass:0xDDF2FF, glint:0xFFFFFF, brass:0xE8B85A, wingDeep:0xE57A9C, freckle:0xB27654, stitch:0x9C8676, seed:0xD9952E,
  portal:{ '1':0x7FCFEA, '2':0xC69CF7, '3':0xFFB877, '4':0x9BE39B }
};
// ---------- DOM helpers ----------
// the game's home, and whether this copy is the one embedded on itch.io (an iframe on itch's own domain): there shared
// links still point home, plays count as launch/itch, and there's no offline worker (each upload lives at a new path)
const SITE_URL='';
const ON_ITCH=false;
const $=id=>document.getElementById(id);
const qa=(root,sel)=>[...root.querySelectorAll(sel)];
// a milestone test that also reports [have, need], so badges and wardrobe items can show a progress bar
const counted=f=>Object.assign(()=>{ const [a,b]=f(); return a>=b; },{prog:f});
// once earned, kept: an unlocked hat, extra or pattern is noted in progress.kept (key 'h:'/'e:'/'p:' + id), so a test that
// can turn false again (new patches make "finish every garden patch" untrue) never takes it back. kept(key,f) wraps a test
// and keeps its .prog / .chapter; the note is saved with the next save (keepSweep at boot saves at once).
const kept=(key,f)=>Object.assign(()=>{ const k=progress.kept||(progress.kept={}); if(k[key]) return true; if(!f()) return false;
  k[key]=Date.now(); return true; },f);
// an extra or pattern earned by finishing chapter k (a hat names its chapter in HATS instead): marked with .chapter, so
// chapterReward finds it for the garden map, and with the chapter's patches as its progress
const byChapter=k=>Object.assign(()=>chapterCleared(k),{chapter:k,prog:()=>chapterProg(k)});
// ---------- three setup ----------
const canvas=document.getElementById('c'), stage=document.getElementById('stage');
let renderer;
try{ renderer=new THREE.WebGLRenderer({canvas,antialias:true}); }catch(e){ document.getElementById('noGL').classList.add('show'); return; }
// quality 2 = full, 1 = lighter shadows, 0 = also lower resolution; drops automatically on slow devices
let quality=2; { const q=parseInt(store.get('squirm-quality'),10); if(q>=0&&q<=2) quality=q; }
// Settings > Graphics: 'auto' lets watchSpeed adapt, 'saver' pins the lowest quality, 'best' the highest
let gfx=store.get('squirm-gfx')||'auto'; if(gfx==='saver') quality=0; else if(gfx==='best') quality=2;
const pixelRatio=()=>Math.min(window.devicePixelRatio||1,quality===2?2.5:quality===1?1.75:1.25);
renderer.setPixelRatio(pixelRatio());
renderer.setClearColor(C.lawn);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(34,1,0.1,300);
scene.add(new THREE.HemisphereLight(0xfffaf0,0xb7d79a,0.38));
scene.add(new THREE.AmbientLight(0xfff4e2,0.2));
const sun=new THREE.DirectionalLight(0xfff1dc,0.55);
sun.position.set(-4,10,5); sun.castShadow=true; sun.shadow.mapSize.setScalar(quality===2?2048:1024);
sun.shadow.radius=4; sun.shadow.bias=-0.0012; scene.add(sun); scene.add(sun.target);
const garden=new THREE.Group(), board=new THREE.Group(), wormG=new THREE.Group(), fx=new THREE.Group(), flyers=new THREE.Group();
scene.add(garden,board,wormG,fx,flyers);

// soft cartoon shading: a smooth ramp instead of hard bands
const gradTex=(()=>{ const d=new Uint8Array([175,175,180,255, 205,205,208,255, 232,232,232,255, 255,255,255,255]);
  const t=new THREE.DataTexture(d,4,1,THREE.RGBAFormat); t.minFilter=t.magFilter=THREE.LinearFilter; t.generateMipmaps=false; t.needsUpdate=true; return t;
    })();
const toon=(color,o={})=>new THREE.MeshToonMaterial(Object.assign({color,gradientMap:gradTex},o));
const MC={}; const m=k=>MC[k]||(MC[k]=toon(C[k]));
const lineMat=new THREE.MeshBasicMaterial({color:C.line,side:THREE.BackSide});
// flat shapes (a flag's cloth) have no inside for an inverted hull, so their outline is a slightly larger copy pushed back in depth
const flatLineMat=new THREE.MeshBasicMaterial({color:C.line,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:2});
function outline(mesh,t=.028,r){ if(!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
  const rad=r||mesh.geometry.boundingSphere.radius; const o=new THREE.Mesh(mesh.geometry,lineMat); o.scale.setScalar(1+t/rad); mesh.add(o); return o; }
function outlineBox(mesh,t,w,h,d){ const o=new THREE.Mesh(mesh.geometry,lineMat); o.scale.set(1+2*t/w,1+2*t/h,1+2*t/d); mesh.add(o); return o; }
// sphere geometries are cached by size; radii are rounded so random scenery sizes don't grow the cache forever
const GC={}; const sph=(r,ws=28,hs=20)=>{ r=Math.round(r*100)/100; const k=r+'_'+ws+'_'+hs; return GC[k]||(GC[k]=new THREE.SphereGeometry(r,ws,hs)); };

// ---------- audio ----------
const AC=window.AudioContext||window.webkitAudioContext; let ac=null, master=null, muted=store.get('squirm-muted')==='1'||HUB.muted;
function ensureAudio(){ if(!AC) return; if(!ac){ ac=new AC(); master=ac.createGain(); master.gain.value=.55;
    const comp=ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination); musicSetup(); }
  if(ac.state==='suspended') ac.resume(); }
function tone(freq,dur,o={}){ if(!ac||muted) return; const t=ac.currentTime+(o.delay||0);
  const osc=ac.createOscillator(), g=ac.createGain(); osc.type=o.type||'sine'; osc.frequency.setValueAtTime(freq,t);
  if(o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30,freq*o.slide),t+dur);
  const v=o.vol==null?.2:o.vol; g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(v,t+(o.attack||.008));
    g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  osc.connect(g); g.connect(master); osc.start(t); osc.stop(t+dur+.05); }
let noiseBuf=null;
function noise(dur,o={}){ if(!ac||muted) return; const t=ac.currentTime+(o.delay||0);
  if(!noiseBuf){ noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate); const d=noiseBuf.getChannelData(0);
    for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; }
  const s=ac.createBufferSource(); s.buffer=noiseBuf; const f=ac.createBiquadFilter(); f.type=o.ftype||'bandpass'; f.Q.value=o.q||1;
  f.frequency.setValueAtTime(o.freq||800,t); if(o.slide) f.frequency.exponentialRampToValueAtTime(Math.max(40,(o.freq||800)*o.slide),t+dur);
  const g=ac.createGain(); const v=o.vol||.2; g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(v,t+.01);
    g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t+dur+.05); }
const SFX={
  move:(n)=>{ const b=n%2?300:340; tone(b,.11,{type:'triangle',vol:.15,slide:1.5}); noise(.06,{freq:1800,vol:.025,q:2}); },
  grow:()=>{ tone(440,.16,{type:'triangle',vol:.18,slide:1.8}); tone(660,.18,{vol:.12,slide:1.5,delay:.08}); },
  shrink:()=>{ tone(700,.2,{type:'triangle',vol:.16,slide:.45}); tone(520,.16,{vol:.08,slide:.5,delay:.07}); },
  key:()=>{ [1046,1318,1568,2093].forEach((f,i)=>tone(f,.18,{vol:.1,delay:i*.055})); },
  gate:()=>{ noise(.25,{freq:500,vol:.16,q:1.5,slide:.6}); tone(220,.25,{type:'triangle',vol:.1,slide:.8}); tone(784,.25,{vol:.07,delay:.15}); },
  flag:()=>{ tone(1046,.35,{vol:.13}); tone(1568,.4,{vol:.09,delay:.07}); },
  portal:()=>{ tone(260,.38,{vol:.13,slide:4}); noise(.38,{freq:300,slide:8,vol:.1,q:3}); },
  crumble:()=>{ noise(.4,{freq:240,ftype:'lowpass',vol:.28,slide:.5}); tone(110,.25,{type:'triangle',vol:.08,slide:.6}); },
  creak:()=>{ noise(.5,{freq:300,q:6,vol:.12,slide:1.6}); tone(140,.4,{type:'sawtooth',vol:.03,slide:1.3}); tone(523,.2,{vol:.06,delay:.42}); },
  rainOn:()=>{ [784,659,523].forEach((f,i)=>tone(f,.3,{vol:.08,delay:i*.09})); noise(.8,{freq:1500,ftype:'lowpass',vol:.06}); },
  rainOff:()=>{ [523,659,784,1046].forEach((f,i)=>tone(f,.25,{vol:.08,delay:i*.07})); },
  bump:()=>{ tone(180,.09,{type:'triangle',vol:.12,slide:.8}); },
  stuck:()=>{ tone(392,.18,{type:'triangle',vol:.1}); tone(330,.3,{type:'triangle',vol:.1,delay:.16}); },
  badge:()=>{ [659,784,988,1318].forEach((f,i)=>tone(f,.22,{type:'triangle',vol:.09,delay:i*.08})); tone(1568,.5,{vol:.06,delay:.34}); },
  undo:()=>{ tone(520,.09,{type:'triangle',vol:.1,slide:.7}); },
  shutter:()=>{ noise(.05,{freq:3200,vol:.14,q:.7}); tone(1900,.035,{type:'square',vol:.025,delay:.01}); noise(.07,{freq:1300,vol:.11,q:1,delay:.08}); },
  tap:()=>{ tone(880,.05,{type:'triangle',vol:.07,slide:1.2}); },
  // toggles: a little rise for on, a little fall for off
  on:()=>{ tone(700,.06,{type:'triangle',vol:.07,slide:1.3}); tone(1050,.09,{vol:.05,delay:.05}); },
  off:()=>{ tone(760,.06,{type:'triangle',vol:.06,slide:.75}); tone(520,.09,{vol:.04,delay:.05}); },
  win:()=>{ [523,659,784,1046].forEach((f,i)=>tone(f,.28,{type:'triangle',vol:.14,delay:i*.11})); tone(1318,.6,{vol:.1,delay:.46});
    tone(1568,.7,{vol:.08,delay:.5}); },
  turn:()=>{ tone(520,.12,{type:'triangle',vol:.1,slide:1.6}); tone(830,.16,{type:'triangle',vol:.08,slide:.6,delay:.12}); noise(.18,{freq:2400,vol:.03,q:1.5,slide:.5,delay:.04}); },
  ready:()=>{ tone(880,.15,{vol:.08}); tone(1320,.25,{vol:.07,delay:.08}); },
  slide:()=>{ noise(.16,{freq:2600,slide:.5,vol:.05,q:1.5}); tone(620,.14,{type:'sine',vol:.05,slide:1.4}); },
  hedgeOpen:()=>{ noise(.3,{freq:900,vol:.09,q:1.2,slide:.5}); tone(392,.2,{type:'triangle',vol:.06,slide:.8}); },
  hedgeClose:()=>{ noise(.26,{freq:500,vol:.08,q:1.2,slide:1.6}); tone(294,.18,{type:'triangle',vol:.05,slide:1.2}); },
  yawn:()=>{ tone(330,.7,{type:'sine',vol:.05,slide:.6,attack:.25}); noise(.6,{freq:500,ftype:'lowpass',vol:.03,slide:.7}); },
  push:()=>{ noise(.22,{freq:420,ftype:'lowpass',vol:.12,slide:.6}); tone(196,.16,{type:'triangle',vol:.09,slide:.8});
    tone(392,.12,{type:'sine',vol:.05,slide:1.3,delay:.1}); },
  // pollen: a soft puff with a shimmer; petal gates bloom open with a rising pluck and fold shut with a falling one
  pollen:()=>{ noise(.22,{freq:2400,vol:.05,q:.8,slide:.6}); [1175,1480,1760].forEach((f,i)=>tone(f,.16,{vol:.05,delay:.04+i*.05})); },
  bloom:()=>{ tone(523,.14,{type:'triangle',vol:.08,slide:1.5}); tone(784,.22,{vol:.07,delay:.07}); noise(.2,{freq:1600,vol:.04,q:1.5,slide:.6}); },
  bud:()=>{ tone(659,.14,{type:'triangle',vol:.06,slide:.6}); noise(.16,{freq:900,vol:.04,q:1.5,slide:1.4}); },
  // soft soil: an earthy shuffle as the worm burrows under itself
  dig:()=>{ noise(.32,{freq:300,ftype:'lowpass',vol:.2,slide:.6}); tone(150,.2,{type:'triangle',vol:.07,slide:.7}); tone(440,.12,{vol:.04,delay:.18,slide:1.3});
    },
  // dirt mounds: three quick scoops of crumbly earth and a little sigh down as the worm comes out shorter
  scrunch:()=>{ [0,.07,.14].forEach((d,i)=>noise(.11,{freq:700-i*120,ftype:'bandpass',q:.9,vol:.16,slide:.5,delay:d}));
    noise(.3,{freq:260,ftype:'lowpass',vol:.12,slide:.6,delay:.05}); tone(520,.2,{type:'triangle',vol:.07,slide:.55,delay:.16}); },
  // moles: a soft pop out of the hole, and a raspberry when the worm bumps into one
  molePop:()=>{ tone(380,.09,{type:'sine',vol:.09,slide:2.2}); noise(.07,{freq:900,vol:.04,q:1.5,slide:.6}); },
  raspberry:()=>{ tone(92,.32,{type:'sawtooth',vol:.035,slide:1.15,attack:.02}); tone(96,.3,{type:'square',vol:.018,slide:1.1,attack:.02});
    noise(.3,{freq:420,q:3,vol:.05,slide:1.3}); },
  snail:()=>{ tone(330,.14,{type:'sine',vol:.05,slide:.75}); tone(250,.12,{type:'sine',vol:.035,slide:.8,delay:.08}); },
};
// ---------- music: little garden songs, composed as you play ----------
// Every patch has its own song (seeded by the patch, so a replay brings its tune back); the home screen plays the
// Squirm theme. A song is 16 bars, A A B A', over cozy seventh-chord progressions, with a melody built from a motif
// that repeats and varies. Layers join as the patch goes on (musicWants): pad and melody, then bass and a soft
// arpeggio, then drums, and a sparkle once the burrow is ready; a dozing worm thins it to a lullaby. The time of
// day picks tempo and instruments (MOODS) and rain slows and darkens it. Every sound is synthesized here.
// music starts off for first-time visitors; players from before that change keep it on unless they turned it off
let musicOn=false, musicVol=.7; { const m=store.get('squirm-music'), v=parseFloat(store.get('squirm-music-vol'));
  musicOn=m===null?store.get('squirm-progress')!==null:m==='1'; if(v>=0&&v<=1) musicVol=v; }
let mBus=null, mGlue=null, mLp=null, mLayer=null, mNoise=null, mNext=0, mPos=0, mBar=0, song=null, songNext=null;
// tests and the offline renderer can pin the mood, rain, layers and song: {mood, rain, wants, key}
let mForce=null;
// the mix: how loud each layer sits, the melody on top, the drums soft underneath
const MIX={pad:4.1,lead:2.2,bass:1.2,arp:2,drums:.9,spark:2.9};
const midiHz=n=>440*Math.pow(2,(n-69)/12);
// chords as semitones above the key's root, all with sevenths (iv is the wistful borrowed minor four)
const CH={I:[0,4,7,11],ii:[2,5,9,12],iii:[4,7,11,14],IV:[5,9,12,16],V:[7,11,14,17],Vs:[7,12,14,17],vi:[9,12,16,19],iv:[5,8,12,15]};
const PROGS=[['I','vi','IV','V'],['IV','iii','ii','I'],['I','IV','vi','Vs'],['vi','IV','I','V'],['ii','V','I','vi'],['I','iii','IV','iv'],['IV','I','ii','Vs']];
// melody rhythms: which eighth notes of a bar start a note
const RHY=[[1,0,1,0,1,1,0,0],[1,0,0,1,0,0,1,0],[1,1,0,1,0,0,1,0],[1,0,1,1,0,1,0,0],[0,0,1,0,1,0,1,1],[1,0,0,0,1,0,1,0],[1,0,1,0,0,1,1,0]];
const MAJOR=[0,2,4,5,7,9,11];
// the Squirm theme for the home screen: one row per bar, a semitone above the root per eighth note, null holds
const THEME={prog:['I','vi','IV','V','I','vi','IV','V'],bars:[[4,null,7,null,9,7,4,null],[2,null,4,null,0,null,null,null],[0,null,4,null,5,4,0,null],
  [2,null,null,null,-1,null,2,null],[4,null,7,null,12,null,11,null],[9,null,7,null,4,null,null,null],[5,null,4,null,2,null,0,null],[2,null,null,null,0,null,null,null]]};
const MOODS={morning:{root:62,bpm:84,lead:'kalimba',drums:'shaker',bright:3400},day:{root:60,bpm:88,lead:'ep',drums:'kit',bright:3800},
  evening:{root:57,bpm:74,lead:'ep',drums:'brush',bright:2600},night:{root:55,bpm:64,lead:'box',drums:null,bright:2000}};
const hashStr=s=>{ let h=2166136261; for(let i=0;i<s.length;i++) h=Math.imul(h^s.charCodeAt(i),16777619); return h>>>0; };
const mRand=s=>()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
function makeSong(key){ if(key==='home') return {key,theme:true,shift:0};
  const r=mRand(hashStr(key)), pick=a=>a[Math.floor(r()*a.length)], a=pick(PROGS), motif=()=>({rhy:pick(RHY),steps:[0,1,2,3,4,5,6,7].map(()=>pick([-2,-1,-1,1,1,2,0,3]))});
  return {key,a,b:pick(PROGS.filter(p=>p!==a)),ma:motif(),mb:motif(),shift:pick([0,2,-3,5,-2])}; }
// which song should play now: the theme at home, else one for the patch
function songKey(){ if(mForce&&mForce.key) return mForce.key; if(!state||!L||document.body.classList.contains('at-home')) return 'home';
  return mode==='garden'?'g:'+LEVELS[li].name:'e:'+(L.daily||L.seed||L.name||''); }
// how loud each layer should be: grows with the patch, thins when the worm dozes
function musicWants(){ if(mForce&&mForce.wants) return mForce.wants;
  if(songKey()==='home') return {pad:1,lead:1,bass:.8,arp:.5,drums:0,spark:0};
  if(state.status!=='play') return {pad:1,lead:.6,bass:.6,arp:.6,drums:0,spark:1};
  if(typeof lookPhase!=='undefined'&&lookPhase==='sleep') return {pad:1,lead:.55,bass:0,arp:0,drums:0,spark:0};
  const p=Math.min(1,state.moves/Math.max(1,curPar()));
  return {pad:1,lead:1,bass:p>.12?1:0,arp:p>.3?1:0,drums:p>.45?1:0,spark:wasReady?1:0}; }
// a small generated room: decaying, softened noise
function makeIR(sec){ const n=Math.floor(ac.sampleRate*sec), b=ac.createBuffer(2,n,ac.sampleRate);
  for(let c=0;c<2;c++){ const d=b.getChannelData(c); let lp=0; for(let i=0;i<n;i++){ lp+=(Math.random()*2-1-lp)*.3; d[i]=lp*Math.pow(1-i/n,3); } }
  return b; }
function musicSetup(){ if(!ac||mBus) return; mBus=ac.createGain(); mBus.gain.value=0; mLp=ac.createBiquadFilter(); mLp.type='lowpass'; mLp.frequency.value=3000;
  // a gentle glue compressor of its own rounds off plucks and kicks, so the master compressor doesn't pump on them
  const glue=mGlue=ac.createDynamicsCompressor(); glue.threshold.value=-34; glue.knee.value=12; glue.ratio.value=3.5; glue.attack.value=.008; glue.release.value=.25;
  // its automatic make-up gain is trimmed back so the music sits where it always has under the sound effects
  const trim=ac.createGain(); trim.gain.value=.42; mBus.connect(mLp); mLp.connect(glue); glue.connect(trim); trim.connect(master);
  const rev=ac.createConvolver(), send=ac.createGain(); rev.buffer=makeIR(2.6); send.gain.value=.42; mLp.connect(send); send.connect(rev); rev.connect(glue);
  mNoise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate); { const d=mNoise.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; }
  mLayer={}; const pan=(node,p)=>{ if(!ac.createStereoPanner) return node; const s=ac.createStereoPanner(); s.pan.value=p; node.connect(s); return s; };
  for(const [k,p] of [['pad',0],['lead',.12],['bass',0],['arp',-.3],['drums',.05],['spark',.35]]){ const g=ac.createGain(); g.gain.value=0; pan(g,p).connect(mBus); mLayer[k]=g; }
  // the pad breathes through its own slowly swaying filter
  const pf=ac.createBiquadFilter(); pf.type='lowpass'; pf.frequency.value=900; pf.Q.value=.6; pf.connect(mLayer.pad); mLayer.padIn=pf;
  const lfo=ac.createOscillator(), lg=ac.createGain(); lfo.frequency.value=.07; lg.gain.value=380; lfo.connect(lg); lg.connect(pf.frequency); lfo.start(); }
// ---------- instruments ----------
function mOsc(type,hz,t,end,dest,detune=0){ const o=ac.createOscillator(); o.type=type; o.frequency.value=hz; o.detune.value=detune; o.connect(dest); o.start(t); o.stop(end); return o; }
function mEnv(t,a,peak,dest){ const g=ac.createGain(); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(peak,t+a); g.connect(dest); return g; }
// kalimba: a round tine with a short bright overtone
function kalimba(hz,t,vol,dest){ const g=mEnv(t,.004,vol,dest); g.gain.setTargetAtTime(0,t+.004,.42); mOsc('sine',hz,t,t+2,g);
  const g2=mEnv(t,.002,vol*.32,dest); g2.gain.setTargetAtTime(0,t+.002,.03); mOsc('sine',hz*5.95,t,t+.2,g2); }
// music box: a glassy bell with an octave and a high partial
function musicBox(hz,t,vol,dest){ const g=mEnv(t,.003,vol,dest); g.gain.setTargetAtTime(0,t+.003,.6); mOsc('sine',hz,t,t+2.6,g);
  const g2=mEnv(t,.003,vol*.3,dest); g2.gain.setTargetAtTime(0,t+.003,.35); mOsc('sine',hz*2,t,t+1.6,g2);
  const g3=mEnv(t,.002,vol*.12,dest); g3.gain.setTargetAtTime(0,t+.002,.08); mOsc('sine',hz*4.2,t,t+.4,g3); }
// electric piano: two-operator FM whose brightness fades as the note rings
function ePiano(hz,t,dur,vol,dest){ const g=mEnv(t,.006,vol,dest); g.gain.setTargetAtTime(vol*.4,t+.006,.35); g.gain.setTargetAtTime(0,t+dur,.28);
  const end=t+dur+1.4, c=mOsc('sine',hz,t,end,g), mg=ac.createGain(); mg.gain.setValueAtTime(hz*1.9,t); mg.gain.setTargetAtTime(hz*.22,t,.3);
  mOsc('sine',hz,t,end,mg); mg.connect(c.frequency); }
function lead(kind,hz,t,dur,vol,dest){ if(kind==='kalimba') kalimba(hz,t,vol*1.1,dest); else if(kind==='box') musicBox(hz*2,t,vol*.8,dest); else ePiano(hz,t,dur,vol,dest); }
// pad: two detuned saws per chord note, swelling in over the bar and lingering into the next
function pad(hz,t,dur,vol){ const g=mEnv(t,1.1,vol,mLayer.padIn); g.gain.setValueAtTime(vol,t+dur); g.gain.setTargetAtTime(0,t+dur,.6);
  mOsc('sawtooth',hz,t,t+dur+3,g,-7); mOsc('sawtooth',hz,t,t+dur+3,g,7); }
// plucked bass: a sine body with a little triangle edge
function bass(hz,t,dur,vol){ const g=mEnv(t,.01,vol,mLayer.bass); g.gain.setTargetAtTime(vol*.5,t+.01,.25); g.gain.setTargetAtTime(0,t+dur,.12);
  mOsc('sine',hz,t,t+dur+.8,g); const g2=mEnv(t,.005,vol*.25,mLayer.bass); g2.gain.setTargetAtTime(0,t+.005,.08); mOsc('triangle',hz*2,t,t+.4,g2); }
function mHit(t,vol,type,freq,q,decay,attack=.002){ const s=ac.createBufferSource(); s.buffer=mNoise; const f=ac.createBiquadFilter(); f.type=type; f.frequency.value=freq; f.Q.value=q;
  const g=mEnv(t,attack,vol,mLayer.drums); g.gain.setTargetAtTime(0,t+attack,decay); s.connect(f); f.connect(g); s.start(t,Math.random()*.5); s.stop(t+decay*8+attack); }
function kick(t,vol){ const g=mEnv(t,.003,vol,mLayer.drums); g.gain.setTargetAtTime(0,t+.003,.09); const o=mOsc('sine',130,t,t+.6,g); o.frequency.setTargetAtTime(46,t,.04); }
function drums(kind,pos,t,vol,rain){ if(!kind) return; if(rain) kind='brush';
  if(kind==='kit'){ if(pos===0||pos===5) kick(t,vol*.4); if(pos===2||pos===6){ mHit(t,vol*.22,'bandpass',1900,2.5,.035); const g=mEnv(t,.001,vol*.08,mLayer.drums);
      g.gain.setTargetAtTime(0,t,.02); mOsc('triangle',820,t,t+.15,g); } mHit(t,vol*(pos%2?.05:.08),'highpass',7500,.7,.012); }
  else if(kind==='shaker'){ if(pos===0) kick(t,vol*.4); mHit(t,vol*(pos%2?.1:.05),'bandpass',6200,.8,.03,.015); }
  else { if(pos===0) kick(t,vol*.3); if(pos===2||pos===6) mHit(t,vol*.13,'bandpass',3200,.6,.09,.05); else if(pos%2) mHit(t,vol*.035,'highpass',6000,.7,.02,.01); } }
// ---------- the song ----------
// the melody note (semitones above the root) for each eighth of bar b, or null for a rest or hold
function melodyBar(s,b,chord){ if(s.theme){ const row=THEME.bars[b%8]; return row.map(v=>v==null?null:v); }
  const sec=Math.floor(b/4)%4, inB=sec===2, m=inB?s.mb:s.ma, cad=b%8===7, out=Array(8).fill(null);
  // start each bar on the chord's third, a step higher in the last A
  let deg=MAJOR.indexOf(chord[1]%12); if(deg<0) deg=2; deg+=7+(sec===3?1:0);
  if(cad){ out[0]=chord[0]+12; if(b%16!==15) out[6]=chord[2]+(chord[2]<12?12:0); return out; }
  m.rhy.forEach((on,i)=>{ if(!on) return; deg=Math.max(5,Math.min(15,deg+m.steps[i])); let st=MAJOR[deg%7]+12*Math.floor(deg/7);
    // strong beats land on a chord tone
    if(i===0||i===4){ let best=st, bd=99; for(const c of chord) for(const o of [0,12,24]){ const d=Math.abs(c+o-st); if(d<bd){ bd=d; best=c+o; } } st=best; }
    out[i]=st; });
  return out; }
function musicSchedule(until){ const md=MOODS[(mForce&&mForce.mood)||todName]||MOODS.day, rain=mForce?!!mForce.rain:!!(state&&state.raining);
  const spb=60/(md.bpm*(rain?.88:1)), e8=spb/2, want=musicWants();
  for(const k in want) mLayer[k].gain.setTargetAtTime(want[k]*MIX[k]*(k==='drums'&&rain?.7:1),ac.currentTime,1.2);
  mLp.frequency.setTargetAtTime(rain?md.bright*.55:md.bright,ac.currentTime,1);
  const key=songKey(); if(!song||(song.key!==key&&(!songNext||songNext.key!==key))) songNext=makeSong(key);
  // a new song starts at the next bar line, so a patch change never cuts a note in half
  if(!song){ song=songNext; songNext=null; mBar=0; mPos=0; }
  while(mNext<until){ if(mPos===0&&songNext){ song=songNext; songNext=null; mBar=0; }
    const s=song, root=md.root+s.shift, prog=s.theme?THEME.prog:(Math.floor(mBar/4)%4===2?s.b:s.a), chord=CH[prog[mBar%(s.theme?8:4)]];
    const swing=mPos%2?e8*.12:0, t=mNext+swing;
    if(mPos===0){ const bar=spb*4; chord.forEach((st,i)=>pad(midiHz(root-12+st),mNext,bar,i?.011:.014));
      const mel=melodyBar(s,mBar,chord); s.cur=mel; }
    // bass: the root on one, then the fifth, and a step towards the next chord at the end of the bar
    if(mPos===0) bass(midiHz(root-24+chord[0]),t,spb*1.6,.2); else if(mPos===4) bass(midiHz(root-24+chord[2]-(chord[2]>=12?12:0)),t,spb*1.2,.15);
      else if(mPos===7&&mBar%2) bass(midiHz(root-24+chord[0]+2),t,e8*.8,.1);
    // a soft arpeggio over the chord, up and down
    { const idx=[0,1,2,3,2,1,2,1][mPos]; kalimba(midiHz(root+chord[idx]),t,rain?.03:.045,mLayer.arp); }
    const n=s.cur[mPos]; if(n!=null&&!(rain&&!s.theme&&Math.random()<.25)){ let len=1; while(mPos+len<8&&s.cur[mPos+len]==null&&len<4) len++;
      lead(md.lead,midiHz(root+n),t,e8*len*.9,.11,mLayer.lead); }
    drums(md.drums,mPos,t,1,rain);
    // the sparkle: high chord tones scattered over the beat once the burrow is ready
    if(mPos%2===0&&Math.random()<.5) musicBox(midiHz(root+24+chord[Math.floor(Math.random()*4)]),t+e8*(Math.random()<.5?0:.5),.035,mLayer.spark);
    mNext+=e8; mPos=(mPos+1)%8; if(mPos===0) mBar=(mBar+1)%16; } }
function musicTick(){ if(!ac||!mBus) return; const want=musicOn&&!muted&&!document.hidden&&ac.state==='running';
  mBus.gain.setTargetAtTime(want?.75*musicVol:0,ac.currentTime,.3); if(!want){ mNext=0; return; }
  if(mNext<ac.currentTime){ mNext=ac.currentTime+.15; mPos=0; }
  musicSchedule(ac.currentTime+.7); }
setInterval(musicTick,200);
// ---------- haptics ----------
// Vibration speaks a small rhythm language, one pattern per effect (ms on, off, on, ...): light ticks for crawling,
// rising pulses for growing and falling ones for shrinking, a sparkle for keys and pollen, a thunk for gates and
// pushes, a speeding swirl for a turnaround, a fanfare for a win. Ambient sounds (a yawn, a snail) stay quiet.
// 'squirm-haptics': '0' off, 'gentle' (shorter, softer pulses), anything else full.
let hapticLvl=(v=>v==='0'?0:v==='gentle'?1:2)(store.get('squirm-haptics'));
const HAPTIC={move:6,slide:[4,22,4],push:[18,26,8],grow:[8,26,12,26,18],shrink:[18,26,12,26,8],key:[6,18,6,18,6,18,14],
  gate:[26,40,10],flag:[10,50,22],portal:[6,16,10,16,14,16,22],crumble:[8,12,8,12,8,12,20],bump:[14,40,10],stuck:[40,80,40],
  undo:5,tap:5,on:[6,30,10],off:[10,30,6],badge:[12,40,12,40,40],win:[20,50,20,50,20,90,60],ready:[8,60,16],
  turn:[6,24,8,20,10,16,14,12,22],hedgeOpen:[10,30,16],hedgeClose:[16,30,10],rainOn:[4,40,4,40,4,40,4],rainOff:[4,60,4],
  creak:[20,40,20,40,20],pollen:[4,16,4,16,4,16,8],bloom:[8,30,16],bud:12,dig:[18,20,10,20,6],scrunch:[10,14,10,14,10,40,18],shutter:[10,30,6]};
const iosHaptic=(()=>{ try{ const l=document.createElement('label'); l.setAttribute('aria-hidden','true'); l.style.cssText='position:fixed;left:-200px;top:0;width:1px;height:1px;opacity:0;pointer-events:none';
  const i=document.createElement('input'); i.type='checkbox'; i.setAttribute('switch',''); i.tabIndex=-1; l.appendChild(i); document.body.appendChild(l);
    return l; }catch(e){ return null; } })();
// what the current press has already done (see the press handler under input), so it never doubles up
const fbNow={s:false,b:false};
function buzz(p){ if(p!=null) fbNow.b=true; if(!hapticLvl||p==null) return;
  const pat=(Array.isArray(p)?p:[p]).map((v,i)=>i%2||hapticLvl>1?v:Math.max(3,Math.round(v*.55)));
  try{ if(navigator.vibrate){ navigator.vibrate(pat); return; }
    // iOS has no vibrate, only a fixed tick from a switch: one tick at the start of each pulse, on the pattern's own timing
    if(iosHaptic){ let t=0; pat.forEach((v,i)=>{ if(!(i%2)&&(hapticLvl>1||v>=6||i===0)) setTimeout(()=>iosHaptic.click(),t); t+=v; }); } }catch(e){} }
function setHaptics(lvl){ hapticLvl=lvl; store.set('squirm-haptics',['0','gentle','1'][lvl]); }
// ---------- birdsong ----------
let birdT=8;
let birdSong=0;
function ambient(dt){ birdT-=dt/1000; if(birdT>0) return; birdT=7+Math.random()*9; birdSong=.9; if(!ac||muted||!state||state.raining||document.hidden) return;
  const base=2200+Math.random()*900, n=2+Math.floor(Math.random()*3);
  for(let i=0;i<n;i++){ tone(base*(1+(i%2)*.12),.09,{vol:.025,slide:1.25,delay:i*.12}); }
  if(Math.random()<.4) for(let i=0;i<2;i++) tone(base*.8,.12,{vol:.02,slide:.85,delay:.6+i*.15}); }
const sfx=(k,...a)=>{ fbNow.s=true; try{ SFX[k](...a); }catch(e){} buzz(HAPTIC[k]); };

// ---------- state ----------
let mode='garden', endlessDiff='medium', li=0, L=null, state=null, history=[], cells=[], segMeshes=[];
let animating=0, queue=[], headDir=[1,0], idleT=0, lastMoveT=0, wasReady=false;
let progress={v:2,best:{},stars:{}};
// freshGarden: nothing saved yet on this device (a new player; stats sends start/new once)
const freshGarden=!store.get('squirm-progress');
{ const p=store.json('squirm-progress'); if(p&&p.best) progress=Object.assign(progress,p); }
// hint seeds in the pouch (play/hints.js): new players start with 3, players from before seeds existed with 5
if(progress.seeds==null) progress.seeds=Object.keys(progress.best).length?5:3;
const isCleared=i=>progress.best[LEVELS[i].name]!=null;
const isUnlocked=i=>i===0||isCleared(i)||isCleared(i-1);
function currentGardenIndex(){ const n=store.get('squirm-current-name'), i=LEVELS.findIndex(l=>l.name===n); return i>=0&&isUnlocked(i)?i:0; }
progress.endless=progress.endless||{};
  ['easy','medium','hard'].forEach(d=>{ progress.endless[d]=Object.assign({cleared:0,streak:0,best:0,stars:0},progress.endless[d]||{}); });
let endlessOpts={flags:true,fruit:true,keys:true,portals:false,dry:true,rain:false,rivers:false};
{ const o=store.json('squirm-endless-opts'); if(o){ Object.assign(endlessOpts,o.opts||{}); if(o.diff) endlessDiff=o.diff; } }
const curPar=()=> L.par;
function askPersist(){ try{ const st=navigator.storage; if(st&&st.persist) st.persisted().then(p=>p||st.persist()).catch(()=>{}); }catch(e){} }
const save=()=>{ store.set('squirm-progress',JSON.stringify(progress)); };
function wp(x,y,yy=0){ return new THREE.Vector3(x-(state.w-1)/2, yy, y-(state.h-1)/2); }

// ---------- geometry helpers ----------
// a texture drawn once on a fresh canvas; rep>0 makes it tile (rep times across a face)
function canvasTex(w,h,draw,rep){ const cv=document.createElement('canvas'); cv.width=w; cv.height=h; draw(cv.getContext('2d'));
  const t=new THREE.CanvasTexture(cv); if(rep){ t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rep,rep); } return t; }
function rrShape(w,d,r){ const s=new THREE.Shape(), x=-w/2, y=-d/2;
  s.moveTo(x+r,y); s.lineTo(x+w-r,y); s.quadraticCurveTo(x+w,y,x+w,y+r); s.lineTo(x+w,y+d-r); s.quadraticCurveTo(x+w,y+d,x+w-r,y+d);
  s.lineTo(x+r,y+d); s.quadraticCurveTo(x,y+d,x,y+d-r); s.lineTo(x,y+r); s.quadraticCurveTo(x,y,x+r,y); return s; }
function slab(w,d,r,h,b){ const g=new THREE.ExtrudeGeometry(rrShape(w-2*b,d-2*b,r),{depth:Math.max(.01,h-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:5,curveSegments:8});
  g.rotateX(-Math.PI/2); g.center(); g.computeVertexNormals(); return g; }
const TURF=slab(.94,.94,.16,.3,.08), HEDGE=slab(.8,.8,.12,.5,.06);
const turfTex=canvasTex(256,256,g=>{ g.fillStyle='#fff'; g.fillRect(0,0,256,256);
  for(let i=0;i<1040;i++){ const x=Math.random()*256,y=Math.random()*256; g.fillStyle=Math.random()<.5?'rgba(80,140,60,.16)':'rgba(255,255,255,.5)';
    g.beginPath(); g.ellipse(x,y,1.2+Math.random()*1.6,3+Math.random()*3,Math.random()*3,0,Math.PI*2); g.fill(); } },1.6);
MC.turf1=toon(C.turf1,{map:turfTex}); MC.turf2=toon(C.turf2,{map:turfTex});
const crackTex=canvasTex(128,128,g=>{
  g.strokeStyle='rgba(150,110,70,.85)'; g.lineWidth=5; g.lineCap='round'; g.lineJoin='round';
  g.beginPath(); g.moveTo(18,36); g.lineTo(50,56); g.lineTo(62,90); g.lineTo(98,108); g.moveTo(50,56); g.lineTo(90,42); g.lineTo(110,22); g.moveTo(62,90);
    g.lineTo(30,106); g.stroke(); });
const swirlTex=canvasTex(128,128,g=>{
  g.translate(64,64); g.strokeStyle='rgba(255,255,255,.95)'; g.lineWidth=7; g.lineCap='round';
  for(let a=0;a<3;a++){ g.beginPath(); for(let t=0;t<1;t+=.02){ const r=6+t*52, an=a*2.094+t*4.2; const px=Math.cos(an)*r, py=Math.sin(an)*r;
    t?g.lineTo(px,py):g.moveTo(px,py);} g.stroke(); } });
const lawnTex=canvasTex(64,8,g=>{
  g.fillStyle='#8CC673'; g.fillRect(0,0,64,8); g.fillStyle='#84BF6B'; g.fillRect(32,0,32,8); },60);

// ---------- garden scenery ----------
const lawnMat=toon(0xffffff,{map:lawnTex});
// the camera looks at the ground at a slant, where plain mipmapping smears textures; anisotropic filtering keeps them crisp
{ const an=Math.min(8,renderer.capabilities.getMaxAnisotropy()); for(const t of [turfTex,crackTex,lawnTex]) t.anisotropy=an; }
const PETAL=[0xF57FA4,0xFFB05E,0xB89CF5,0xFFD95A,0xFF8C8C];
// Scenery is merged into a few big meshes (batchScenery), so every triangle counts: plants use low-poly spheres
// (toon shading and outlines hide the facets), and shared shapes are cached in GC so freeing a patch keeps them.
const gGeo=(k,make)=>GC[k]||(GC[k]=make());
const stemGeo=()=>gGeo('gdStem',()=>new THREE.CylinderGeometry(.018,.022,1,6,1,true).translate(0,.5,0));
const bladeGeo=()=>gGeo('gdBlade',()=>new THREE.ConeGeometry(.032,1,3,1,true).translate(0,.5,0));
const pick=(r,a)=>a[Math.floor(r()*a.length)];
function tulip(r,col){ const g=new THREE.Group(); const h=.22+r()*.12;
  const st=new THREE.Mesh(stemGeo(),m('leaf')); st.scale.y=h+.04; g.add(st);
  const lf=new THREE.Mesh(sph(.07,8,6),m('leaf')); lf.scale.set(.5,1.4,.25); lf.position.set(.05,.08,0); lf.rotation.z=-.5; g.add(lf);
  // the bloom: three petals leaning out a little, so the top of the cup is notched like a tulip's
  const pm=toon(col); for(let i=0;i<3;i++){ const pv=new THREE.Group(); pv.rotation.y=-i/3*Math.PI*2; g.add(pv);
    const p=new THREE.Mesh(sph(.06,9,7),pm); p.scale.set(.62,1.5,.9); p.position.set(.03,h+.06,0); p.rotation.z=-.22; outline(p,.012); p.castShadow=true;
      pv.add(p); }
  return g; }
function daisy(r,col){ const g=new THREE.Group(); const h=.16+r()*.1;
  const st=new THREE.Mesh(stemGeo(),m('leaf')); st.scale.set(.85,h,.85); g.add(st);
  const head=new THREE.Group(); head.position.y=h; head.rotation.x=-.5; g.add(head);
  const pm=toon(col||0xFFFFFF); for(let i=0;i<7;i++){ const p=new THREE.Mesh(sph(.045,7,5),pm); const a=i/7*Math.PI*2;
    p.position.set(Math.cos(a)*.065,0,Math.sin(a)*.065); p.scale.set(1,.35,.6); p.rotation.y=-a; head.add(p); }
  const c=new THREE.Mesh(sph(.04,9,7),m('gdSun')); c.scale.y=.6; c.position.y=.01; head.add(c); return g; }
// a clump of lavender: a few spikes of little lilac buds leaning out from the middle
function lavender(r){ const g=new THREE.Group(), n=3+Math.floor(r()*2);
  for(let i=0;i<n;i++){ const pv=new THREE.Group(), a=i/n*Math.PI*2+r()*.8, lean=.15+r()*.2, h=.24+r()*.1; pv.rotation.set(Math.sin(a)*lean,0,-Math.cos(a)*lean); g.add(pv);
    const st=new THREE.Mesh(stemGeo(),m('leaf')); st.scale.set(.7,h,.7); pv.add(st);
    for(let k=0;k<5;k++){ const b=new THREE.Mesh(sph(.022,6,5),m('gdLavender')); b.scale.set(1,1.5,1); b.position.y=h-.01-k*.042; b.position.x=(k%2-.5)*.014; pv.add(b); } }
  g.add(tuft(r,3,.7)); return g; }
// a tuft of grass: a few thin blades fanning out
function tuft(r,n,s=1){ const g=new THREE.Group(), mt=m(r()<.5?'gdTuft1':'gdTuft2'); n=n||5+Math.floor(r()*3);
  for(let i=0;i<n;i++){ const b=new THREE.Mesh(bladeGeo(),mt), a=i/n*Math.PI*2+r()*.7, lean=.25+r()*.3;
    b.scale.set(s*.8,(.11+r()*.08)*s,s*.8); b.position.set(Math.cos(a)*.025*s,-.01,Math.sin(a)*.025*s); b.rotation.set(Math.sin(a)*lean,0,-Math.cos(a)*lean); g.add(b); }
  return g; }
// little dots (blossoms, berries) sitting on the upper surface of round blobs
// (a spot that falls inside a neighbouring blob is tried again, so none are lost inside the foliage)
function dotsOn(r,g,blobs,n,mt,rad,lift=0){ const p=new THREE.Vector3(), rOf=b=>b.geometry.parameters.radius*b.scale.x;
  for(let i=0,t=0;i<n&&t<n*6;t++){ const b=pick(r,blobs), R=rOf(b), a=r()*Math.PI*2, el=.2+r()*1.1;
    p.set(b.position.x+Math.cos(el)*Math.cos(a)*R,b.position.y+Math.sin(el)*R*b.scale.y/b.scale.x,b.position.z+Math.cos(el)*Math.sin(a)*R);
    if(blobs.some(o=>o!==b&&o.scale.y===o.scale.x&&p.distanceTo(o.position)<rOf(o)*.97)) continue;
    const d=new THREE.Mesh(sph(rad,lift?9:7,lift?7:5),mt); d.position.copy(p); if(lift) outline(d,.012); g.add(d); i++; } }
function tree(r,s=1){ const g=new THREE.Group(), kind=r();
  if(kind<.2){ // a soft little fir: three stacked cones on a short trunk
    const t=new THREE.Mesh(stemGeo(),m('gdTrunk')); t.scale.set(5,.4,5); g.add(t);
    const w=.75+r()*.15, h=1.5+r()*.5;
    for(let i=0;i<3;i++){ const k=i/3, c=new THREE.Mesh(gGeo('gdCone',()=>new THREE.ConeGeometry(1,1,11,1)),m(i%2?'gdPine2':'gdPine1'));
      const cr=w*(1-k*.32), ch=h*.48*(1-k*.18); c.scale.set(cr,ch,cr); c.position.y=.3+h*k*.52+ch/2; c.castShadow=true; outline(c,.03); g.add(c); }
    g.scale.setScalar(s); return g; }
  const h=1+r()*.5, poplar=kind>.82, blossom=kind>.6&&!poplar;
  const trunk=new THREE.Mesh(gGeo('gdTrunkG',()=>new THREE.CylinderGeometry(.09,.15,1,9,1,true).translate(0,.5,0)),m('gdTrunk'));
    trunk.scale.y=h+.1; trunk.castShadow=true; outline(trunk,.02,.15); g.add(trunk);
  // roots spreading into the lawn
  for(let i=0;i<3;i++){ const a=i/3*Math.PI*2+r(), rt=new THREE.Mesh(sph(.08,8,6),m('gdTrunk')); rt.scale.set(1.6,.5,.75); rt.rotation.y=-a;
    rt.position.set(Math.cos(a)*.13,.02,Math.sin(a)*.13); g.add(rt); }
  // a short branch poking out with a puff of leaves
  const greens=blossom?['gdBloom1','gdBloom2']:poplar?['gdPoplar','gdLeaf4']:r()<.5?['gdLeaf1','gdLeaf3']:['gdLeaf2','gdLeaf4'];
  if(!poplar&&r()<.6){ const a=r()*Math.PI*2, br=new THREE.Group(); br.position.y=h*.55; br.rotation.y=-a; g.add(br);
    const b=new THREE.Mesh(stemGeo(),m('gdTrunk')); b.scale.set(2.2,.42,2.2); b.rotation.z=-1; br.add(b);
    const pf=new THREE.Mesh(sph(.17,10,7),m(greens[1])); pf.position.set(.36,.26,0); pf.castShadow=true; outline(pf,.02); br.add(pf); }
  const blobs=[];
  if(poplar){ for(let i=0;i<3;i++){ const c=new THREE.Mesh(sph(i?.3:.42,11,9),m(greens[i?1:0])); const a=i*2.3+r();
      c.scale.set(1,1.8,1); c.position.set(i?Math.cos(a)*.24:0,h+.55+(i?-.1+r()*.2:.15),i?Math.sin(a)*.24:0); c.castShadow=true; outline(c,.026); g.add(c); blobs.push(c); } }
  else { const n=4+Math.floor(r()*3);
    for(let i=0;i<n;i++){ const rad=i?.36+r()*.16:.52+r()*.1, c=new THREE.Mesh(sph(rad,11,8),m(greens[i%2]));
      const a=i/(n-1)*Math.PI*2+r()*.6, d=i?.3+r()*.18:0;
      c.position.set(Math.cos(a)*d,h+.2+(i?r()*.25:.35),Math.sin(a)*d); c.castShadow=true; outline(c,.026); g.add(c); blobs.push(c); } }
  if(blossom) dotsOn(r,g,blobs,12,m('gdWhite'),.06);
  else if(!poplar&&r()<.45) dotsOn(r,g,blobs,7,m(r()<.5?'gdBerry':'gdCream'),.06);
  g.scale.setScalar(s); return g; }
const trees=new THREE.Group(); scene.add(trees);
function placeTrees(){ disposeTree(trees); trees.clear(); treeObstacles=[]; swayers=swayers.filter(w=>w.o.parent); if(!state) return;
  const scen=new THREE.Group(); const r=rng((mode==='garden'?li*31+7:(L.seed|0))+99);
  const yaw=camYaw*Math.PI/180, fx=Math.sin(yaw), fz=Math.cos(yaw), sx=Math.cos(yaw), sz=-Math.sin(yaw);
  const hw=(camYaw%180===0?state.w:state.h)/2+1.4, hd=(camYaw%180===0?state.h:state.w)/2+1.4;
  for(let t=0,k=0;t<(quality===0?9:16)&&k<60;k++){ let side,along;
    if(r()<.55){ side=(r()-.5)*2*(hw+4); along=-(hd+1.3+r()*4); } else { side=(r()<.5?-1:1)*(hw+1.3+r()*3); along=-hd-3+r()*(hd*1.4+3); }
    const x=sx*side+fx*along, z=sz*side+fz*along, big=r()<.55, sc=big?.8+r()*.5:1.2+r()*.9, rad=(big?.95:.5)*sc;
    // keep trees from growing into each other
    if(treeObstacles.some(o=>Math.hypot(x-o.x,z-o.z)<(o.r+rad)*.75)) continue;
    // and a trunk never comes up through a stone or a shrub on the lawn
    if(big&&lawnObstacles.some(o=>Math.hypot(x-o.x,z-o.z)<o.r*.8+.3*sc)) continue;
    const o= big? tree(r,sc) : bush(r,sc); o.position.set(x,-.34,z); treeObstacles.push({x,z,r:rad});
      o.rotation.y=r()*6; scen.add(o); swayers.push({o,ph:r()*6,amp:big?.12:.025}); t++;
    if(big) for(let i=0;i<2;i++){ const a=r()*6, d=.45*sc+r()*.3, tf=tuft(r,0,1.6); tf.position.set(x+Math.cos(a)*d,-.34,z+Math.sin(a)*d); scen.add(tf); swayers.push({o:tf,ph:r()*6}); } }
  batchScenery(scen,trees,-.34);
}
// a shrub: a mound of leafy puffs, sometimes with blossoms or berries; or a hydrangea with big flower heads; or a hosta
function bush(r,s=1,plain){ const g=new THREE.Group(), kind=plain?r()*.8:r();
  if(kind>=.82){ const n=6+Math.floor(r()*2); // a hosta: broad round leaves arching out of the middle
    for(let i=0;i<n;i++){ const pv=new THREE.Group(); pv.rotation.y=i/n*Math.PI*2+r()*.4; g.add(pv); const tl=new THREE.Group(); tl.rotation.x=-(.3+r()*.35); pv.add(tl);
      const L=.15+r()*.04, f=new THREE.Mesh(sph(.08,9,6),m(i%2?'gdFern':'gdLeaf2')); f.scale.set(1.45,.24,L/.08); f.position.set(0,.02,L*.85); f.castShadow=true; outline(f,.012);
        tl.add(f); }
    g.scale.setScalar(s); return g; }
  const base=pick(r,[['gdLeaf1','gdLeaf3'],['gdLeaf2','gdLeaf3'],['gdLeaf4','gdLeaf1']]), n=3+Math.floor(r()*2), blobs=[];
  for(let i=0;i<n;i++){ const a=i/n*Math.PI*2+r()*.5, d=i?.16+r()*.08:0, rad=i?.18+r()*.08:.27+r()*.05;
    const b=new THREE.Mesh(sph(rad,9,7),m(base[i?(i%2):1])); b.position.set(Math.cos(a)*d,rad*.62+(i?0:.06),Math.sin(a)*d);
    b.castShadow=true; outline(b,.022); g.add(b); blobs.push(b); }
  if(kind>=.62) dotsOn(r,g,blobs,5+Math.floor(r()*2),m(pick(r,['gdHydra1','gdHydra2','gdHydra3'])),.095,1);
  else if(kind>=.3) dotsOn(r,g,blobs,5+Math.floor(r()*3),kind>=.48?m('gdBerry'):toon(pick(r,PETAL)),.04);
  g.scale.setScalar(s); return g; }
function pebbles(r){ const g=new THREE.Group(); const pm=m('gdPebble');
  for(let i=0;i<2+Math.floor(r()*2);i++){ const p=new THREE.Mesh(sph(.06+r()*.04,8,6),pm); p.scale.y=.55; p.position.set((r()-.5)*.4,.02,(r()-.5)*.4);
  outline(p,.015); g.add(p); } return g; }
// a mossy stone settled into the lawn, with a pebble or two beside it
function rock(r){ const g=new THREE.Group();
  const st=new THREE.Mesh(gGeo('gdRock',()=>new THREE.IcosahedronGeometry(.24,1)),m(r()<.5?'gdRock1':'gdRock2')); st.scale.set(1.2+r()*.2,.62,1);
    st.rotation.y=r()*6; st.position.y=.07; st.castShadow=true; outline(st,.02); g.add(st);
  if(r()<.85){ const ms=new THREE.Mesh(sph(.17,10,7),m('gdMoss')); ms.scale.set(1.1,.36,.92); ms.position.set(.03,.205,-.02); outline(ms,.012); g.add(ms); }
  for(let i=0;i<1+Math.floor(r()*2);i++){ const a=r()*6, p=new THREE.Mesh(sph(.055,8,6),m('gdPebble')); p.scale.y=.55; p.position.set(Math.cos(a)*.38,.01,Math.sin(a)*.32);
    outline(p,.012); g.add(p); }
  return g; }
function sprout(r){ const g=new THREE.Group(); for(const s of [-1,1]){ const l=new THREE.Mesh(sph(.06,14,10),m('leaf')); l.scale.set(1.3,.3,.7);
  l.position.set(s*.06,.1,0); l.rotation.z=s*.5; g.add(l); }
  const st=new THREE.Mesh(new THREE.CylinderGeometry(.012,.015,.1,6),m('leaf')); st.position.y=.05; g.add(st); return g; }
function bloom(s=1){ const r=Math.random; const f=r()<.5?daisy(r,0xFFFFFF):tulip(r,PETAL[Math.floor(r()*PETAL.length)]); f.scale.setScalar(s);
  f.position.set(-.18,0,.16); shade(f); return f; }
function shade(o){ o.traverse(c=>{ if(c.isMesh && c.material!==lineMat) c.castShadow=true; }); return o; }
let swayers=[];
// ---------- scenery batching ----------
// The plants around the bed are hundreds of small meshes. They're merged into one mesh (plus one for
// their outlines) with per-vertex colours, and their swaying moves into the vertex shader, so the
// lawn costs a few draw calls instead of hundreds. Batches are cut into chunks of lawn so the ones
// off screen are still skipped. With `ground` set, parts close to that height are shaded a little
// darker, so plants look rooted in the lawn instead of pasted on it.
const windU={value:0}, gustU={value:1};
function windify(mt){ mt.onBeforeCompile=sh=>{ sh.uniforms.uWind=windU; sh.uniforms.uGust=gustU;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 sway;\nuniform float uWind, uGust;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\n{ float h=max(0.,position.y-sway.z), a=sway.y*.07*uGust; transformed.x-=h*sin(uWind*1.6+sway.x)*a; transformed.z+=h*cos(uWind*1.3+sway.x)*a*.5; }');
        };
  mt.customProgramCacheKey=()=>'wind'; return mt; }
const batchMat=windify(toon(0xffffff,{vertexColors:true})), batchLine=windify(new THREE.MeshBasicMaterial({color:C.line,side:THREE.BackSide}));
function batchScenery(src,dst,ground){ src.updateMatrixWorld(true);
  const swayOf=new Map(swayers.map(w=>[w.o,w])), parts={}, wp0=new THREE.Vector3();
  src.traverse(o=>{ if(!o.isMesh) return; const mt=o.material, line=mt===lineMat;
    if(!line&&!(mt.isMeshToonMaterial&&!mt.map&&!mt.transparent&&mt.side===THREE.FrontSide)) return;
    let a=o, w=null; while(a&&a!==src&&!w){ w=swayOf.get(a)||null; if(!w) a=a.parent; }
    let sw=[0,0,1e4]; if(w){ a.getWorldPosition(wp0); sw=[w.ph,w.amp||1,wp0.y]; } else o.getWorldPosition(wp0);
    const key=(line?'l':'b')+Math.floor(wp0.x/6)+','+Math.floor(wp0.z/6); (parts[key]=parts[key]||[]).push({o,col:line?null:mt.color,sw}); });
  Object.entries(parts).forEach(([key,list])=>{ const mat=key[0]==='l'?batchLine:batchMat;
    let nv=0, ni=0; for(const {o} of list){ const g=o.geometry; nv+=g.attributes.position.count; ni+=g.index?g.index.count:g.attributes.position.count; }
    const P=new Float32Array(nv*3), N=new Float32Array(nv*3), Cc=mat===batchMat?new Float32Array(nv*3):null, S=new Float32Array(nv*3), I=nv>65535?new Uint32Array(ni):new Uint16Array(ni);
    const v=new THREE.Vector3(), nm=new THREE.Matrix3(); let vo=0, io=0;
    for(const {o,col,sw} of list){ const g=o.geometry, pa=g.attributes.position, na=g.attributes.normal, n=pa.count; nm.getNormalMatrix(o.matrixWorld);
      for(let k=0;k<n;k++){ v.fromBufferAttribute(pa,k).applyMatrix4(o.matrixWorld); P.set([v.x,v.y,v.z],(vo+k)*3);
        let f=1; if(Cc&&ground!==undefined){ const t=Math.min(1,Math.max(0,(v.y-ground)/.42)); f=.8+.2*t*t*(3-2*t); }
        if(na){ v.fromBufferAttribute(na,k).applyMatrix3(nm).normalize(); N.set([v.x,v.y,v.z],(vo+k)*3); }
        if(Cc) Cc.set([col.r*f,col.g*f,col.b*f],(vo+k)*3); S.set(sw,(vo+k)*3); }
      if(g.index){ const ix=g.index.array; for(let k=0;k<ix.length;k++) I[io++]=ix[k]+vo; } else for(let k=0;k<n;k++) I[io++]=vo+k;
      vo+=n; }
    const bg=new THREE.BufferGeometry(); bg.setAttribute('position',new THREE.BufferAttribute(P,3)); bg.setAttribute('normal',new THREE.BufferAttribute(N,3));
    if(Cc) bg.setAttribute('color',new THREE.BufferAttribute(Cc,3)); bg.setAttribute('sway',new THREE.BufferAttribute(S,3));
      bg.setIndex(new THREE.BufferAttribute(I,1));
    bg.computeBoundingSphere(); const mesh=new THREE.Mesh(bg,mat); mesh.castShadow=mat===batchMat&&quality>0; dst.add(mesh); });
  disposeTree(src); swayers=swayers.filter(w=>!swayOf.has(w.o)||!isUnder(w.o,src)); }
const isUnder=(o,root)=>{ for(let a=o;a;a=a.parent) if(a===root) return true; return false; };
const blobTex=canvasTex(64,64,c=>{ const gr=c.createRadialGradient(32,32,2,32,32,30);
  gr.addColorStop(0,'rgba(40,30,25,.32)'); gr.addColorStop(1,'rgba(40,30,25,0)'); c.fillStyle=gr; c.fillRect(0,0,64,64); });
let flyShadows=[], bedBox={cx:0,cz:0,hw:1,hd:1};
// things standing on the lawn, so the bird hops around them instead of through them
let lawnObstacles=[], treeObstacles=[];
function buildGarden(){ swayers=[]; lawnObstacles=[];
  disposeTree(garden); garden.clear(); const r=rng(L.home?L.seed:mode==='garden'?li*97+13:(L.seed|0));
  const lawn=new THREE.Mesh(new THREE.PlaneGeometry(240,240),lawnMat); lawn.rotation.x=-Math.PI/2; lawn.rotation.z=.12; lawn.position.y=-.34;
    lawn.receiveShadow=true; garden.add(lawn);
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  for(let y=0;y<state.h;y++) for(let x=0;x<state.w;x++) if(state.grid[y][x]!==' '){ x0=Math.min(x0,x); x1=Math.max(x1,x); y0=Math.min(y0,y); y1=Math.max(y1,y);
    }
  const c0=wp(x0,y0), c1=wp(x1,y1); const cx=(c0.x+c1.x)/2, cz=(c0.z+c1.z)/2, bw=c1.x-c0.x+1+.9, bd=c1.z-c0.z+1+.9;
  // the home backdrop (L.home) is a clearing on the lawn: no bed, no border, the same garden round it
  if(!L.home){ const soil=new THREE.Mesh(slab(bw,bd,.45,.14,.05),m('soil')); soil.position.set(cx,-.29,cz); soil.receiveShadow=true; garden.add(soil);
  // wooden border around the bed
  const outer=rrShape(bw+.42,bd+.42,.6); outer.holes.push(rrShape(bw-.02,bd-.02,.45));
  const fg=new THREE.ExtrudeGeometry(outer,{depth:.18,bevelEnabled:true,bevelThickness:.05,bevelSize:.04,bevelSegments:4,curveSegments:10});
    fg.rotateX(-Math.PI/2);
  const frame=new THREE.Mesh(fg,m('wood')); frame.position.set(cx,-.3,cz); frame.castShadow=true; frame.receiveShadow=true; garden.add(frame);
  const fo=new THREE.Mesh(fg,lineMat); fo.scale.set(1.006,1.15,1.006); fo.position.y=-.01; frame.add(fo); }
  const scen=new THREE.Group();
  // plants in the soil wherever the worm cannot go
  for(let y=Math.floor(y0-.0);y<=y1;y++) for(let x=x0;x<=x1;x++){ if(state.grid[y][x]!==' ') continue; const roll=r(); if(roll<.22) continue;
    const p=roll<.5?tulip(r,PETAL[Math.floor(r()*PETAL.length)]):roll<.7?daisy(r):roll<.85?sprout(r):pebbles(r);
    const pos=wp(x,y,-.22); p.position.set(pos.x+(r()-.5)*.22,-.22,pos.z+(r()-.5)*.22); p.rotation.y=r()*6; p.scale.setScalar(1.5); shade(p);
      if(roll<.85) swayers.push({o:p,ph:r()*6}); scen.add(p);
    if(roll>=.22 && roll<.5 && r()>.4){ const q=tulip(r,PETAL[Math.floor(r()*PETAL.length)]); q.position.set(pos.x+(r()-.5)*.3,-.22,pos.z+(r()-.5)*.3);
      q.scale.setScalar(1.3); shade(q); swayers.push({o:q,ph:r()*6}); scen.add(q); }
    // a few crumbs of darker earth, so wide stretches of soil don't look flat
    for(let k=r()<.6?1+Math.floor(r()*2):0;k>0;k--){ const cl=new THREE.Mesh(sph(.05,6,4),m('soilDark')); const a=r()*6, d=.2+r()*.22;
      cl.scale.set(1+r()*.6,.4,1); cl.rotation.y=r()*6; cl.position.set(pos.x+Math.cos(a)*d,-.222,pos.z+Math.sin(a)*d); scen.add(cl); } }
  // everything on the lawn keeps a little room around it (spots), so nothing grows through anything else
  const lite=quality===0, spots=[], outerX=bw/2+.25, outerZ=bd/2+.25;
  const room=(x,z,rad,k=1)=>!(Math.abs(x-cx)<outerX+rad*.8&&Math.abs(z-cz)<outerZ+rad*.8)&&!spots.some(o=>Math.hypot(x-o.x,z-o.z)<(o.r+rad)*k);
  const put=(o,x,z,rad,amp)=>{ o.position.set(x,-.34,z); o.rotation.y=r()*6; shade(o); scen.add(o); spots.push({x,z,r:rad}); if(amp) swayers.push({o,ph:r()*6,amp}); };
  // a loose hedge of shrubs hugging the bed's wooden border, never pushing into it
  for(let i=0,k=0;i<(lite?8:14)&&k<80;k++){ const t=r(), side=Math.floor(r()*4), s=.8+r()*.5, ext=.5*s, off=ext+.02+r()*.12; let x,z;
    if(side<2){ x=cx+(t-.5)*(bw+.4); z=cz+(side?1:-1)*(outerZ+off); } else { z=cz+(t-.5)*(bd+.4); x=cx+(side===2?1:-1)*(outerX+off); }
    if(!room(x,z,ext,.75)) continue; put(bush(r,s,true),x,z,ext,.02); lawnObstacles.push({x,z,r:ext}); i++; }
  // grass tufts along the outside of the border
  for(let i=0;i<(lite?6:16);i++){ const t=r(), side=Math.floor(r()*4); let x,z;
    if(side<2){ x=cx+(t-.5)*bw; z=cz+(side?1:-1)*(outerZ+.08); } else { z=cz+(t-.5)*bd; x=cx+(side===2?1:-1)*(outerX+.08); }
    if(!spots.some(o=>Math.hypot(x-o.x,z-o.z)<o.r)) { const tf=tuft(r,0,1.3+r()*.4); tf.position.set(x,-.34,z); scen.add(tf); swayers.push({o:tf,ph:r()*6,amp:1.2}); } }
  // lawn scenery around the bed: shrubs with grass at their feet, drifts of one kind of flower, mossy stones, pebbles, tufts
  const R=Math.max(bw,bd)/2, ex=bw/Math.max(bw,bd)+.2, ez=bd/Math.max(bw,bd)+.2;
  // more of it close to the bed, where the camera sees it, and a little more round a big bed
  const spot=()=>{ const a=r()*Math.PI*2, d=R+1+Math.pow(r(),1.4)*6; return [cx+Math.cos(a)*d*ex, cz+Math.sin(a)*d*ez]; };
  const dens=Math.min(1.5,Math.max(1,R/3.5)), N={};
  Object.entries(lite?{bush:9,drift:6,rock:2,peb:3,tuft:14}:{bush:18,drift:14,rock:5,peb:6,tuft:40}).forEach(([k,v])=>N[k]=Math.round(v*dens));
  for(let i=0,k=0;i<N.bush&&k<N.bush*5;k++){ const [x,z]=spot(), s=1+r()*.8, ext=.5*s; if(!room(x,z,ext)) continue;
    put(bush(r,s),x,z,ext,.025); lawnObstacles.push({x,z,r:ext}); i++;
    for(let j=0;j<1+Math.floor(r()*2);j++){ const a=r()*6, tf=tuft(r,0,1.5+r()*.4); tf.position.set(x+Math.cos(a)*ext*1.05,-.34,z+Math.sin(a)*ext*1.05); scen.add(tf);
      swayers.push({o:tf,ph:r()*6,amp:1.2}); } }
  for(let i=0,k=0;i<N.rock&&k<N.rock*6;k++){ const [x,z]=spot(), s=1+r()*.6, ext=.34*s; if(!room(x,z,ext)) continue;
    const o=rock(r); o.scale.setScalar(s); put(o,x,z,ext); lawnObstacles.push({x,z,r:ext}); i++;
    const tf=tuft(r,0,1.6); tf.position.set(x+ext*.9,-.34,z+ext*.4); scen.add(tf); swayers.push({o:tf,ph:r()*6,amp:1.2}); }
  for(let i=0,k=0;i<N.drift&&k<N.drift*5;k++){ const [x,z]=spot(); if(!room(x,z,.5)) continue; i++;
    const kind=r(), col=pick(r,PETAL), dcol=r()>.6?0xFFE27A:0xFFFFFF, n=kind<.3?2+Math.floor(r()*2):3+Math.floor(r()*4), here=[];
    for(let j=0,t=0;j<n&&t<n*4;t++){ const a=r()*6, d=j?.12+r()*.38:0, fx=x+Math.cos(a)*d, fz=z+Math.sin(a)*d;
      if(here.some(p=>Math.hypot(fx-p[0],fz-p[1])<.17)||!room(fx,fz,.12)) continue; here.push([fx,fz]); j++;
      const o=kind<.3?lavender(r):kind<.65?tulip(r,col):daisy(r,dcol); o.scale.setScalar(kind<.3?1.7:1.9+r()*.3);
      put(o,fx,fz,.12,1); lawnObstacles.push({x:fx,z:fz,r:.16}); } }
  for(let i=0,k=0;i<N.peb&&k<N.peb*5;k++){ const [x,z]=spot(); if(!room(x,z,.3)) continue; const o=pebbles(r); o.scale.setScalar(1.6); put(o,x,z,.3);
    lawnObstacles.push({x,z,r:.24}); i++; }
  for(let i=0,k=0;i<N.tuft&&k<N.tuft*3;k++){ const [x,z]=spot(); if(!room(x,z,.1,.8)) continue; put(tuft(r,0,1.5+r()*.5),x,z,.1,1.2); i++; }
  batchScenery(scen,garden,-.34);
  const s=Math.max(bw,bd)*.75+2;
  Object.assign(sun.shadow.camera,{left:-s,right:s,top:s,bottom:-s,near:.5,far:40}); sun.shadow.camera.updateProjectionMatrix();
  sun.target.position.set(cx,0,cz); sun.position.set(cx-4,10,cz+5);
  // butterflies
  disposeTree(flyers); flyers.clear(); flyShadows.forEach(o=>{ disposeTree(o); removeObj(o); }); flyShadows=[]; bedBox={cx,cz,hw:bw/2,hd:bd/2};
    for(let i=0;i<2;i++){ const b=new THREE.Group(); const col=[0xFFB3C9,0xFFE07A][i];
    const body=new THREE.Mesh(sph(.025,10,8),m('pupil')); body.scale.set(1,1,3); b.add(body);
    // each wing is a big forewing and a smaller hindwing, outlined like everything else
    const wm=toon(col,{side:THREE.DoubleSide}), fore=new THREE.CircleGeometry(.085,16), hind=new THREE.CircleGeometry(.06,14);
    for(const sd of [-1,1]){ const piv=new THREE.Group(); b.add(piv); b.userData['w'+sd]=piv;
      for(const [geo,x,y,z,sx,sz] of [[fore,.08,0,.03,1,1.15],[hind,.06,-.004,-.05,1,1]]){ const w=new THREE.Mesh(geo,wm); w.position.set(sd*x,y,z);
        w.scale.set(sx,sz,1); w.rotation.x=-Math.PI/2; piv.add(w);
        const o=new THREE.Mesh(geo,flatLineMat); o.scale.setScalar(1.2); w.add(o); } }
    // each flies its own loop (speed, shape, direction, height), so the two never share a path
    Object.assign(b.userData,{ph:i*Math.PI+r()*2,c:[cx,cz],R:(R*.8+.5)*(i?.72:1),sp:i?-.27:.35,fz:i?.8:1.3,y0:i?1.55:1.25}); flyers.add(b);
    const sh=new THREE.Mesh(new THREE.PlaneGeometry(.32,.32),new THREE.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false}));
      sh.rotation.x=-Math.PI/2; scene.add(sh); flyShadows.push(sh); b.userData.shadow=sh; }
  buildCritters(r,cx,cz,bw,bd);
}
// ---------- little garden visitors: a ladybug on the wooden border, a bird hopping on the lawn ----------
let critters=[];
function ladybug(){ const g=new THREE.Group(), red=m('gdBug'), dark=m('pupil');
  const shell=new THREE.Mesh(sph(.075,16,12),red); shell.scale.set(1,.55,1.2); shell.position.y=.03; outline(shell,.012); g.add(shell);
  const head=new THREE.Mesh(sph(.04,12,10),dark); head.position.set(0,.025,.085); g.add(head);
  for(const [x,z] of [[.035,.02],[-.035,.02],[.03,-.045],[-.03,-.045],[0,-.01]]){ const d=new THREE.Mesh(sph(.017,8,6),dark); d.scale.y=.4;
    d.position.set(x,.068,z); g.add(d); }
  // the seam between the wing cases follows the curve of the shell
  const line=new THREE.Mesh(new THREE.TorusGeometry(.09,.006,4,24,Math.PI),dark); line.scale.y=.46; line.rotation.y=Math.PI/2; line.position.y=.03; g.add(line);
  return merged(g,1.5); }
// a critter's parts are merged into one mesh (plus outline), like the scenery
function merged(src,scale){ const g=new THREE.Group(); batchScenery(src,g); g.scale.setScalar(scale); return g; }
// a round little bluebird: tucked wings, a fanned tail, a blush on its cheeks like the worm's
function birdie(){ const g=new THREE.Group(), body=m('gdBird'), wing=m('gdBirdWing'), belly=m('gdBirdBelly'), beak=m('gdBirdBeak'), dark=m('pupil');
  const b=new THREE.Mesh(sph(.14,18,14),body); b.scale.set(1,.9,1.15); b.position.y=.17; outline(b,.016); g.add(b);
  const bl=new THREE.Mesh(sph(.1,14,10),belly); bl.position.set(0,.14,.07); bl.scale.set(1,.9,.8); g.add(bl);
  for(const sd of [-1,1]){ const w=new THREE.Mesh(sph(.09,12,9),wing); w.scale.set(.38,.72,1.3); w.position.set(sd*.118,.19,-.03); w.rotation.set(-.25,sd*.12,sd*.1);
    outline(w,.012); g.add(w); }
  const tail=new THREE.Mesh(sph(.07,12,8),wing); tail.scale.set(.95,.28,1.35); tail.rotation.x=-.6; tail.position.set(0,.235,-.18); outline(tail,.012); g.add(tail);
  const head=new THREE.Group();
  const hd=new THREE.Mesh(sph(.095,16,12),body); outline(hd,.014); head.add(hd);
  const bk=new THREE.Mesh(new THREE.ConeGeometry(.03,.08,8),beak); bk.rotation.x=Math.PI/2; bk.position.set(0,-.01,.1); head.add(bk);
  for(const sd of [-1,1]){ const e=new THREE.Mesh(sph(.017,8,6),dark); e.position.set(sd*.055,.02,.07); head.add(e);
    const ck=new THREE.Mesh(sph(.022,8,6),m('cheek')); ck.scale.set(1,.6,.5); ck.position.set(sd*.066,-.02,.064); ck.rotation.y=sd*.75; head.add(ck); }
  for(const sd of [-1,1]){ const leg=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.06,5),beak); leg.position.set(sd*.04,.03,0); g.add(leg);
    const foot=new THREE.Mesh(sph(.016,8,5),beak); foot.scale.set(1,.35,1.8); foot.position.set(sd*.04,.004,.015); g.add(foot); }
  const bird=merged(g,1.7), hg=merged(head,1); hg.position.set(0,.3,.08); bird.add(hg); bird.userData.head=hg; return bird; }
function buildCritters(r,cx,cz,bw,bd){ critters=[];
  // the ladybug walks the top of the wooden border, now and then stopping for a rest
  if(!L.home){ const bug=ladybug(); garden.add(bug); critters.push({kind:'bug',o:bug,s:r()*4,rest:0,dir:r()<.5?1:-1,hw:bw/2+.12,hd:bd/2+.12,cx,cz}); }
  if(quality===0) return;
  // a bird visits the lawn in front of the bed and hops about
  const bird=birdie(); garden.add(bird); const c={kind:'bird',o:bird,cx,cz,hw:bw/2,hd:bd/2,mode:'eat',t:0,wait:0,to:null,peck:0,look:0,lookTo:0};
  critters.push(c); bird.visible=false; }
const BIRD_R=.28, BUG_Y=-.052; // the wooden border's top is at y -.07; the bug's shell reaches .011 below its origin (x1.5)
// clear of the lawn pieces, the trees and the bed itself with its wooden border (so a hop never crosses the board)
const clearAt=(x,z)=>!(bedBox&&Math.abs(x-bedBox.cx)<bedBox.hw+.25+BIRD_R&&Math.abs(z-bedBox.cz)<bedBox.hd+.25+BIRD_R)
  &&![...lawnObstacles,...treeObstacles].some(o=>Math.hypot(x-o.x,z-o.z)<o.r+BIRD_R);
function clearPath(a,b){ const n=Math.ceil(a.distanceTo(b)/.12); for(let i=1;i<=n;i++){ const t=i/n; if(!clearAt(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t)) return false;
  } return true; }
// a free spot on the lawn between the bed and the camera that the bird can reach without going through anything
function birdSpot(c,from){ const fx=camera.position.x-c.cx, fz=camera.position.z-c.cz, l=Math.hypot(fx,fz)||1, ux=fx/l, uz=fz/l;
  const ext=Math.abs(ux)*c.hw+Math.abs(uz)*c.hd, span=Math.abs(uz)*c.hw+Math.abs(ux)*c.hd, box=viewBox();
  for(let k=0;k<120;k++){ const wide=1+Math.floor(k%80/20)*.5; // look a little further out if the near lawn is crowded
    let side=(Math.random()-.5)*2*span*wide, d=ext+.7+Math.random()*.8*wide;
    // when the lawn in front is hidden (under the buttons on a phone), try the lawn beside the bed
    if(k>=80){ side=(Math.random()<.5?-1:1)*(span+.8+Math.random()*.9); d=(Math.random()-.3)*ext*1.4; }
    const p=new THREE.Vector3(c.cx+ux*d-uz*side,-.34,c.cz+uz*d+ux*side);
    if(!clearAt(p.x,p.z)||!inView(p,box)) continue; if(from&&(from.distanceTo(p)<.9||!clearPath(from,p))) continue; return p; }
  return null; }
// the open part of the screen between the HUD and the buttons, measured once per search
function viewBox(){ const W=window.innerWidth, H=window.innerHeight, hd=document.querySelector('header'), nv=document.querySelector('nav'), hr=hd&&hd.getBoundingClientRect(), nr=nv&&nv.getBoundingClientRect();
  return {W,H,t:hr&&hr.height?hr.bottom:0,b:nr&&nr.height?nr.top:H}; }
function inView(p,box){ const v=p.clone(); v.y+=.25; v.project(camera); if(v.z>1) return false; const px=(v.x+1)/2*box.W, py=(1-v.y)/2*box.H;
  return px>24 && px<box.W-24 && py>box.t+10 && py<box.b-14; }
function perimeter(c,s){ // a point on the border's centre line, s in 0..4 going round the bed
  const k=((s%4)+4)%4, f=k%1; const P=[[-1,-1],[1,-1],[1,1],[-1,1]][Math.floor(k)], Q=[[1,-1],[1,1],[-1,1],[-1,-1]][Math.floor(k)];
  return [c.cx+(P[0]+(Q[0]-P[0])*f)*c.hw, c.cz+(P[1]+(Q[1]-P[1])*f)*c.hd]; }
function updateCritters(dt){ const sec=dt/1000;
  for(const c of critters){ const o=c.o;
    if(c.kind==='bug'){ if(reduceMotion){ const [x,z]=perimeter(c,c.s); o.position.set(x,BUG_Y,z); continue; }
      if(c.rest>0){ c.rest-=sec; continue; }
      const sp=.035/Math.max(c.hw,c.hd); c.s+=c.dir*sp*sec*4; if(Math.random()<sec*.12){ c.rest=1.5+Math.random()*3; if(Math.random()<.3) c.dir*=-1; }
      const [x,z]=perimeter(c,c.s), [nx,nz]=perimeter(c,c.s+c.dir*.01); o.position.set(x,BUG_Y+Math.abs(Math.sin(idleT*30))*.004,z);
        o.rotation.y=Math.atan2(nx-x,nz-z); continue; }
    // bird: settles on a spot and eats there for a while (pecks, looks around), then hops a few times to another spot
    if(!o.visible){ if((c.retry=(c.retry||0)-sec)>0) continue; const p=birdSpot(c); if(!p){ c.retry=1; continue; } o.position.copy(p);
      o.rotation.y=Math.random()*6; o.visible=true; c.mode='eat'; c.t=3+Math.random()*4; } // placed once the camera has settled
    const head=o.userData.head; head.rotation.z=birdSong>0?Math.sin(birdSong*30)*.2:0;
    if(reduceMotion){ head.rotation.x=0; continue; }
    if(c.mode==='eat'){ c.t-=sec;
      if(c.peck>0){ c.peck-=sec; head.rotation.x=Math.sin((1-c.peck/.45)*Math.PI)*.95; }
      else { head.rotation.x*=.85; if(Math.random()<sec*1.1) c.peck=.45; }
      if(c.look>0){ c.look-=sec; head.rotation.y+=(c.lookTo-head.rotation.y)*Math.min(1,sec*8); } else { head.rotation.y*=.9;
        if(Math.random()<sec*.25){ c.look=.9; c.lookTo=(Math.random()-.5)*1.4; } }
      if(c.t<=0){ const p=birdSpot(c,o.position); if(p){ c.mode='go'; c.to=p; c.wait=0; } else c.t=2; }
      continue; }
    // travelling: short hops with small pauses, facing where it's going
    head.rotation.x*=.8; head.rotation.y*=.8;
    if(c.hop){ c.hop.t+=sec/c.hop.dur; const k=Math.min(1,c.hop.t); o.position.lerpVectors(c.hop.a,c.hop.b,k); o.position.y=-.34+Math.sin(k*Math.PI)*c.hop.h;
      if(k>=1){ c.hop=null; c.wait=.18+Math.random()*.25; } continue; }
    c.wait-=sec; if(c.wait>0) continue;
    const a=o.position.clone(); a.y=-.34; const dir=c.to.clone().sub(a); dir.y=0;
    if(dir.length()<.05){ c.mode='eat'; c.t=5+Math.random()*6; continue; }
    if(dir.length()>.32) dir.setLength(.26+Math.random()*.06);
    o.rotation.y=Math.atan2(dir.x,dir.z); c.hop={a,b:a.clone().add(dir),t:0,dur:.24,h:.1}; }
  birdSong=Math.max(0,birdSong-sec); }

// ---------- tiles and items ----------
const flowTex=canvasTex(64,64,g=>{ g.fillStyle='#fff'; g.fillRect(0,0,64,64);
  g.strokeStyle='rgba(255,255,255,1)'; g.fillStyle='rgba(120,190,220,.18)'; for(let i=0;i<3;i++){ g.fillRect(0,i*21+8,64,2); }
  g.strokeStyle='rgba(255,255,255,.95)'; g.lineWidth=2.5; g.lineCap='round'; for(let i=0;i<5;i++){ const y=Math.random()*64,x=Math.random()*64; g.beginPath();
    g.moveTo(x,y); g.quadraticCurveTo(x+6,y-3,x+12,y); g.stroke(); } },1);
flowTex.anisotropy=turfTex.anisotropy; const flowH=flowTex, flowV=flowTex.clone(); flowV.needsUpdate=true; flowV.center.set(.5,.5); flowV.rotation=Math.PI/2;
const waterMatH=toon(C.riverWater,{map:flowH}), waterMatV=toon(C.riverWater,{map:flowV});
const WATER=new THREE.BoxGeometry(1,.1,1);
// the burrow's tile: a grass slab with a round hole through it, and the shaft below
const BURROW_R=.25, TURF_HOLE=(()=>{ const b=.08, sh=rrShape(.94-2*b,.94-2*b,.16), hp=new THREE.Path(); hp.absarc(0,0,BURROW_R+b,0,Math.PI*2,true);
  sh.holes.push(hp); const g=new THREE.ExtrudeGeometry(sh,{depth:.3-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:5,curveSegments:24});
  g.rotateX(-Math.PI/2); g.center(); g.computeVertexNormals(); return g; })();
const WELL=new THREE.CylinderGeometry(BURROW_R+.004,BURROW_R-.03,.26,28,4,true), WELL_FLOOR=new THREE.CircleGeometry(BURROW_R,28);
// the shaft fades from earth at the lip to black at the bottom, so it reads as deep from any angle
{ const pa=WELL.attributes.position, top=new THREE.Color(C.burrowWall), bot=new THREE.Color(C.burrow), c=new THREE.Color(), col=[];
  for(let i=0;i<pa.count;i++){ const k=Math.pow((pa.getY(i)+.13)/.26,1.6); c.copy(bot).lerp(top,k); col.push(c.r,c.g,c.b); }
  WELL.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); }
// a dry patch's cracks: a network of dark splits between plates, each plate lit along its upper edge
const dryTex=canvasTex(256,256,g=>{ const L=[[[28,80],[92,116],[120,184],[200,220]],[[92,116],[168,80],[224,40]],[[120,184],[52,220]],[[168,80],[192,144],[240,164]],
    [[192,144],[120,184]],[[92,116],[72,40]],[[52,220],[30,170],[28,80]]];
  const path=o=>{ g.beginPath(); for(const l of L){ g.moveTo(l[0][0]+o,l[0][1]+o); for(const p of l.slice(1)) g.lineTo(p[0]+o,p[1]+o); } };
  g.lineCap='round'; g.lineJoin='round';
  path(-3); g.strokeStyle='rgba(255,247,222,.75)'; g.lineWidth=5; g.stroke();
  path(0); g.strokeStyle='rgba(150,104,62,.95)'; g.lineWidth=10; g.stroke();
  path(1); g.strokeStyle='rgba(98,64,40,.95)'; g.lineWidth=4; g.stroke(); });
const DRY_DEC=new THREE.PlaneGeometry(.8,.8); dryTex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
// a big leaf lying flat (wet leaves, grown seedlings): rounded at the stalk end (-x), pointed at the tip, its rim curling up a little
function leafPadGeo(){ if(GC.leafPad) return GC.leafPad; const g=new THREE.SphereGeometry(.45,40,14), pa=g.attributes.position;
  for(let i=0;i<pa.count;i++){ const x=pa.getX(i), t=x/.45, z=pa.getZ(i)*(1-.5*Math.pow(Math.max(0,t),1.3))*.94, e=z/.42;
    pa.setXYZ(i,x+.02,pa.getY(i)*.075+.05*e*e+.03*Math.max(0,t)*Math.max(0,t),z); }
  g.computeVertexNormals(); return GC.leafPad=g; }
// a midrib from the stalk to the tip and side veins sweeping forward, laid on that leaf
function leafVeins(leaf,mt,y){ const rib=new THREE.Mesh(VEIN,mt); rib.scale.set(.74,1,1.3); rib.position.set(.02,y,0); leaf.add(rib);
  for(const sd of [-1,1]) for(const [t,l] of [[-.2,.26],[0,.24],[.18,.17]]){ const v=new THREE.Mesh(VEIN,mt); v.scale.set(l,1,.85);
    v.position.set(t+l*.4,y+.004,sd*l*.32); v.rotation.y=-sd*.62; leaf.add(v); }
  const st=new THREE.Mesh(new THREE.CylinderGeometry(.018,.026,.1,8),mt); st.rotation.z=Math.PI/2; st.position.set(-.39,y-.008,0); leaf.add(st); }
const VEIN=new THREE.BoxGeometry(1,.012,.024);
function riverAt(x,y){ const c=tileAt(state,x,y); return c==='~'||c==='='||c==='|'; }
const glintMat=new THREE.MeshBasicMaterial({color:0xFFFFFF,transparent:true,opacity:.9}), glintGeo=new THREE.CircleGeometry(.05,12), rippleGeo=new THREE.RingGeometry(.1,.13,28);
let flowTiles=[];
function waterTile(g,x,y){ const horiz=riverAt(x-1,y)||riverAt(x+1,y); const vert=riverAt(x,y-1)||riverAt(x,y+1);
  const w=new THREE.Mesh(WATER, (vert&&!horiz)?waterMatV:waterMatH); w.position.y=-.19; w.receiveShadow=true; g.add(w);
  // little things on the current: a leaf drifting downstream on some tiles, glints twinkling on all of them
  const along=vert&&!horiz?'z':'x', f={w,along,ph:(x*1.7+y*2.9)%6.28,glints:[],leaf:null};
  if((x*7+y*13)%3===0){ const leaf=new THREE.Group(); leaf.position.y=-.125; g.add(leaf); f.leaf=leaf;
    const pad=new THREE.Mesh(sph(.1,14,8),m('leaf')); pad.scale.set(1.3,.2,.75); pad.castShadow=true; outline(pad,.012); leaf.add(pad);
    const vein=new THREE.Mesh(new THREE.BoxGeometry(.2,.01,.012),m('leafRib')); vein.position.y=.022; leaf.add(vein); }
  f.rippleMat=new THREE.MeshBasicMaterial({color:0xFFFFFF,transparent:true,opacity:0,depthWrite:false});
  f.ripple=new THREE.Mesh(rippleGeo,f.rippleMat); f.ripple.rotation.x=-Math.PI/2; f.ripple.position.y=-.13; g.add(f.ripple);
  for(let i=0;i<2;i++){ const gl=new THREE.Mesh(glintGeo,glintMat); gl.rotation.x=-Math.PI/2; gl.position.set((i-.5)*.36,-.132,((x+y+i)%3-1)*.22);
    gl.scale.set(1,.45,1); gl.userData.ph=f.ph+i*2.1; g.add(gl); f.glints.push(gl); }
  flowTiles.push(f);
  for(let i=0;i<2;i++){ const st=new THREE.Mesh(sph(.05+Math.random()*.03,12,8),m('stone')); st.scale.y=.5;
    const sx=(Math.random()<.5?-1:1)*.42, sz=(Math.random()-.5)*.8; st.position.set(vert&&!horiz?sx:sz,-.14,vert&&!horiz?sz:sx); g.add(st); } }
function makeBridge(ch){ const br=new THREE.Group(); const wm=m('plank'), dm=m('plankDark');
  for(let i=0;i<5;i++){ const p=new THREE.Mesh(new THREE.BoxGeometry(.17,.07,.8),i%2?wm:dm); p.position.set(-.4+i*.2,-.03,0); p.castShadow=true;
    p.receiveShadow=true; outlineBox(p,.012,.17,.07,.8); br.add(p); }
  for(const z of [-.3,.3]){ const s=new THREE.Mesh(new THREE.BoxGeometry(1.06,.06,.08),dm); s.position.set(0,-.09,z); br.add(s); }
  for(const z of [-.42,.42]){ for(const x of [-.46,.46]){ mk(new THREE.CylinderGeometry(.035,.04,.34,10),dm,br,[x,.1,z],.012); }
    mk(new THREE.BoxGeometry(.96,.05,.06),wm,br,[0,.24,z],.012); }
  br.rotation.y = ch==='|'?Math.PI/2:0; return br; }
function makeTile(x,y,ch){
  const g=new THREE.Group(); const dry=ch==='x';
  if(ch===SOFT){ makeSoftTile(g,x,y); g.position.copy(wp(x,y)); board.add(g); return g; }
  if(ch===DIG){ makeDirtTile(g,x,y); g.position.copy(wp(x,y)); board.add(g); return g; }
  if(ch==='~'||ch==='='||ch==='|'){ waterTile(g,x,y); if(ch!=='~'){ const br=makeBridge(ch); g.add(br); g.userData.bridge=br; } g.userData.river=true;
    g.position.copy(wp(x,y)); board.add(g); return g; }
  if(ch==='i'){ // a big wet leaf lying on the grass: slippery
    const top=new THREE.Mesh(TURF,m('turf2')); top.position.y=-.15; top.receiveShadow=true; outlineBox(top,.02,.94,.3,.94); g.add(top);
    const leaf=new THREE.Group(); leaf.position.y=.01; leaf.rotation.y=(x*5+y*3)%4*.35; g.add(leaf);
    const pad=new THREE.Mesh(leafPadGeo(),m('wetLeaf')); pad.receiveShadow=true; pad.castShadow=true; outline(pad,.018); leaf.add(pad);
    leafVeins(leaf,m('leafVein'),.034);
    const shine=new THREE.Mesh(new THREE.CircleGeometry(.2,20),MC.leafShine||(MC.leafShine=new THREE.MeshBasicMaterial({color:C.glint,transparent:true,opacity:.35,depthWrite:false})));
      shine.rotation.x=-Math.PI/2; shine.scale.set(1.3,.35,1); shine.position.set(-.08,.04,-.13); leaf.add(shine);
    for(let i=0;i<3;i++){ const dw=new THREE.Mesh(sph(.035,10,8),m('dew')); dw.scale.y=.6; dw.position.set(Math.cos(i*2.3+x)*.22,.045,Math.sin(i*2.3+y)*.2);
      leaf.add(dw); }
    g.userData.wetLeaf=leaf; g.position.copy(wp(x,y)); board.add(g); return g; }
  if(ch==='s'){ // a seedling in the soil; rain grows it into a big leaf you can crawl on
    // a little heap of fresh earth with a seedling in it: two round seed leaves and a curled bud, kept low enough to hide under the grown leaf
    const sp=new THREE.Group(); sp.position.y=-.22; sp.rotation.y=(x*3+y*7)%5*.6; g.add(sp); g.userData.sprout=sp;
    const heap=mk(sph(.17,18,10),m('soilDark'),sp,[0,0,0],.014); heap.scale.set(1,.3,.9); heap.receiveShadow=true;
    mk(new THREE.CylinderGeometry(.016,.024,.13,8),m('leaf'),sp,[0,.065,0],.01);
    for(const sd of [-1,1]){ const lg=new THREE.Group(); lg.position.y=.125; lg.rotation.set(0,sd>0?0:Math.PI,.2); sp.add(lg);
      mk(leafletGeo(),m('leafBig'),lg,[.1,0,0],.012).scale.setScalar(1.2); }
    const bud=mk(sph(.035,12,8),m('leaf'),sp,[0,.15,0],.01); bud.scale.set(.8,1.2,.8);
    const leaf=new THREE.Group(); const lm=m('leafBig');
    const pad=new THREE.Mesh(leafPadGeo(),lm); pad.scale.set(1.04,1.6,1.04); pad.castShadow=true; pad.receiveShadow=true; outline(pad,.02); leaf.add(pad);
    leafVeins(leaf,m('leafBigRib'),.052);
    leaf.position.y=-.03; leaf.rotation.y=(x*7+y*3)%4*.4; leaf.scale.setScalar(.01); leaf.visible=false; g.add(leaf); g.userData.leaf=leaf;
    g.position.copy(wp(x,y)); board.add(g); return g; }
  const holed=ch==='E'||(ch>='1'&&ch<='9')||MOLE[ch];
  const top=new THREE.Mesh(holed?TURF_HOLE:TURF, dry?m('dry'):((x+y)%2?m('turf1'):m('turf2')));
  top.position.y=-.15; top.receiveShadow=true; top.castShadow=true; outlineBox(top,.02,.94,.3,.94); g.add(top);
  if(holed){ // the burrow and tunnels go down into the dark: an earthy shaft with a black floor, so the worm really crawls in
    const wall=new THREE.Mesh(WELL,MC.burrowWall||(MC.burrowWall=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide}))); wall.position.y=-.13; wall.receiveShadow=true;
      g.add(wall);
    const floor=new THREE.Mesh(WELL_FLOOR,MC.burrowFloor||(MC.burrowFloor=new THREE.MeshBasicMaterial({color:C.burrow}))); floor.rotation.x=-Math.PI/2;
      floor.position.y=-.255; g.add(floor); }
  if(dry){ // baked earth split into plates, a few flakes curling up at the cracks
    const dec=new THREE.Mesh(DRY_DEC,MC.dryDecal||(MC.dryDecal=new THREE.MeshBasicMaterial({map:dryTex,transparent:true,depthWrite:false})));
    dec.rotation.x=-Math.PI/2; dec.rotation.z=(x*3+y*5)%4*Math.PI/2; dec.position.y=.004; g.add(dec);
    for(let i=0;i<3;i++){ const a=i*2.2+x*1.3+y*.7, r=.18+(i%2)*.14, fl=new THREE.Mesh(sph(.06,12,8),m('dry')); fl.scale.set(1,.16,.7);
      fl.position.set(Math.cos(a)*r,.012,Math.sin(a)*r); fl.rotation.set(.35,a,.25); fl.castShadow=true; outline(fl,.01); g.add(fl); } }
  if(ch==='w'){ // a dip that fills with water when it rains
    const mud=new THREE.Mesh(new THREE.CircleGeometry(.37,32),m('mud')); mud.rotation.x=-Math.PI/2; mud.position.y=.004; mud.receiveShadow=true; g.add(mud);
    // a ring of pebbles round the dip, so it reads as a hollow even while it's dry
    for(let i=0;i<7;i++){ const a=i/7*Math.PI*2+(x+y)*.5, p=new THREE.Mesh(sph(i%3?.045:.06,12,8),i%2?m('stone'):m('stoneDark'));
      p.position.set(Math.cos(a)*.38,.012,Math.sin(a)*.38); p.scale.set(1,.5,.8); p.rotation.y=a; p.castShadow=true; outline(p,.01); g.add(p); }
    const water=new THREE.Group(); water.position.y=.012; g.add(water);
    const wm=new THREE.Mesh(new THREE.CircleGeometry(.4,32),new THREE.MeshBasicMaterial({color:C.water,transparent:true,opacity:.92}));
      wm.rotation.x=-Math.PI/2; water.add(wm);
    const shine=new THREE.Mesh(new THREE.RingGeometry(.2,.25,24,1,0.4,1.2),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7}));
      shine.rotation.x=-Math.PI/2; shine.position.y=.003; water.add(shine);
    water.scale.setScalar(.01); water.visible=false; g.userData.water=water; }
  g.position.copy(wp(x,y)); board.add(g); return g;
}
function numberTex(n){ return canvasTex(128,128,g=>{
  g.fillStyle='#FFF8EA'; g.beginPath(); g.arc(64,64,52,0,Math.PI*2); g.fill(); g.lineWidth=7; g.strokeStyle='#5B4436'; g.stroke();
  g.fillStyle='#5B4436'; g.font='800 70px "Baloo 2", sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(String(n),64,70);
  }); }
function faceCamera(o){ const yaw=(typeof camYaw==='number'?camYaw:0)*Math.PI/180;
  if(o.userData.faceCam){ o.rotation.y=yaw; if(o.userData.lean){ o.rotation.order='YXZ'; o.rotation.x=o.userData.lean; } }
  if(o.userData.signs) o.userData.signs.forEach(s=>{ s.rotation.y=yaw-o.rotation.y; s.position.set(-Math.sin(yaw)*.36+Math.cos(yaw)*.26,0,-Math.cos(yaw)*.36-Math.sin(yaw)*.26); });
    }
// the soil heaped around a tunnel: a low torus whose thickness wobbles, so it reads as dug-up earth
function lumpyTorus(R,r,seed,amp=1){ const g=new THREE.TorusGeometry(R,r,10,44), pa=g.attributes.position, v=new THREE.Vector3();
  for(let i=0;i<pa.count;i++){ v.fromBufferAttribute(pa,i); const u=Math.atan2(v.y,v.x), cx=Math.cos(u)*R, cy=Math.sin(u)*R;
    const f=1+amp*(.1*Math.sin(5*u+seed)+.05*Math.sin(11*u+seed*1.7)); pa.setXYZ(i,cx+(v.x-cx)*f,cy+(v.y-cy)*f,v.z*f*.8); }
  g.computeVertexNormals(); return g; }
function moundGeo(seed){ const g=lumpyTorus(.32,.095,seed); g.rotateX(-Math.PI/2); g.computeVertexNormals(); return g; }
// a mushroom cap as one closed shape (dome, rolled rim, shallow underside), so its outline hugs it and it casts a solid shadow
// (an open half sphere let the light through its open side and drew a thin crescent of shadow on the grass)
function capGeo(R,H){ const k='cap_'+R+'_'+H; if(GC[k]) return GC[k]; const p=[[0,.04],[R*.5,.034],[R*.82,.016],[R*.95,.008],[R*1.01,.022]];
  for(let i=0;i<=14;i++){ const a=i/14*Math.PI/2; p.push([Math.max(.0001,R*1.03*Math.cos(a)),.045+(H-.045)*Math.sin(a)]); }
  return GC[k]=new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(q[0],q[1])),36); }
// a point on that cap's dome, el from the top (0) to the rim (pi/2), lifted off the surface by `up`
const capPt=(R,H,az,el,up=0)=>new THREE.Vector3(Math.cos(az)*Math.sin(el)*(R*1.03+up),.045+(H-.045+up)*Math.cos(el),Math.sin(az)*Math.sin(el)*(R*1.03+up));
// a peach: a round fruit with a dimple where the stalk sits and a soft crease down its front
function peachGeo(){ if(GC.peach) return GC.peach; const g=new THREE.SphereGeometry(.2,40,28), pa=g.attributes.position, v=new THREE.Vector3();
  for(let i=0;i<pa.count;i++){ v.fromBufferAttribute(pa,i); const r=v.length(), w=Math.min(1,Math.max(0,(v.z+.1)/.14));
    const crease=.026*Math.exp(-(v.x*v.x)/(.032*.032))*w*(.35+.65*(v.y+.2)/.4); v.multiplyScalar((r-crease)/r);
    if(v.y>0) v.y-=.05*Math.exp(-(v.x*v.x+v.z*v.z)/(.075*.075)); v.y*=.94; pa.setXYZ(i,v.x,v.y,v.z); }
  g.computeVertexNormals(); return GC.peach=g; }
// a leaf blade: rounded at the stalk, pointed at the tip (+x), with its edges curling up a little
function leafletGeo(){ if(GC.leaflet) return GC.leaflet; const g=new THREE.SphereGeometry(.1,20,10), pa=g.attributes.position;
  for(let i=0;i<pa.count;i++){ const x=pa.getX(i), t=x/.1, z=pa.getZ(i);
    const zz=z*(1-.45*Math.max(0,t))*.6; pa.setXYZ(i,x*1.15,pa.getY(i)*.22+zz*zz*2.2+.012*t*t,zz); }
  g.computeVertexNormals(); return GC.leaflet=g; }
function mk(geo,mt,parent,pos,ol=.022){ const o=new THREE.Mesh(geo,mt); if(pos) o.position.set(...pos); o.castShadow=true; if(ol) outline(o,ol); parent.add(o);
  return o; }
function makeItem(x,y,ch){
  const g=new THREE.Group(); g.position.copy(wp(x,y)); g.userData.kind=ch;
  if(ch==='+'){ const b=new THREE.Group(); g.add(b); g.userData.bob=b;
    const f=mk(peachGeo(),m('peach'),b,[0,.3,0],.022); f.rotation.y=.5;
    // a curved woody stalk out of the dimple, and a pointed leaf with a darker rib
    const st=new THREE.Mesh(new THREE.CylinderGeometry(.016,.022,.1,8),m('stalk')); st.position.set(0,.49,0); st.rotation.z=-.25; b.add(st);
      st.castShadow=true; outline(st,.01);
    const lf=new THREE.Group(); lf.position.set(.03,.52,0); lf.rotation.set(.3,-.6,.35); b.add(lf);
    const bl=mk(leafletGeo(),m('leaf'),lf,[.1,0,0],.014); bl.scale.setScalar(1.05);
    const rib=new THREE.Mesh(new THREE.BoxGeometry(.17,.008,.012),m('leafRib')); rib.position.set(.1,.024,0); lf.add(rib);
    const lf2=new THREE.Group(); lf2.position.set(-.02,.5,.01); lf2.rotation.set(-.2,2.5,.45); b.add(lf2);
    const bl2=mk(leafletGeo(),m('leaf'),lf2,[.08,0,0],.012); bl2.scale.setScalar(.7);
    // a rosy blush on the cheek beside the crease (it sits on the skin: radius .2, squashed to .94 in y)
    const blush=new THREE.Mesh(sph(.09,14,10),MC.peachBlushFx||(MC.peachBlushFx=new THREE.MeshBasicMaterial({color:C.peachBlush,transparent:true,opacity:.4,depthWrite:false})));
      const bn=new THREE.Vector3(.55,.15,.82).normalize(); blush.position.copy(bn).multiplyScalar(.192); blush.position.y*=.94;
      blush.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),bn); blush.scale.set(1,1.15,.25); f.add(blush); }
  else if(ch==='-'){ const b=new THREE.Group(); g.add(b); g.userData.bob=b; const R=.22, H=.2;
    mk(new THREE.CylinderGeometry(.075,.1,.24,18),m('stem'),b,[0,.12,0],.018);
    const cap=mk(capGeo(R,H),m('cap'),b,[0,.215,0],.02);
    const gills=new THREE.Mesh(new THREE.CircleGeometry(R*.88,28),m('gills')); gills.rotation.x=Math.PI/2; gills.position.y=.215+.012; b.add(gills);
    // white spots pressed into the dome
    const dm=m('stem'); [[0,0],[1.2,.75],[2.4,.7],[3.6,.8],[4.8,.72],[.6,1.12],[3,1.15],[5.4,1.2],[1.9,1.25]].forEach(([az,el],i)=>{
      const p=capPt(R,H,az,el,-.012), n=capPt(R,H,az,el,.1).sub(p).normalize(); const d=new THREE.Mesh(sph(i?.042:.05,12,8),dm);
      d.position.copy(p).y+=.215; d.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),n); d.scale.set(1,1,.42); b.add(d); }); }
  else if(ch==='T'){ const b=new THREE.Group(); g.add(b); g.userData.bob=b; const R=.23, H=.22; // a turnaround mushroom: a mint twirl-cap with a cream spiral
    mk(new THREE.CylinderGeometry(.072,.1,.24,18),m('stem'),b,[0,.12,0],.018);
    const cap=mk(capGeo(R,H),m('turnCap'),b,[0,.215,0],.02);
    const gills=new THREE.Mesh(new THREE.CircleGeometry(R*.88,28),m('turnGills')); gills.rotation.x=Math.PI/2; gills.position.y=.215+.012; b.add(gills);
    // the swirl: a cream ribbon winding from the top of the cap down to its rim, two and a half turns, half sunk into the dome
    const pts=[]; for(let i=0;i<=72;i++){ const t=i/72; const q=capPt(R,H,t*Math.PI*5,.14+t*1.36,.002); q.y+=.215; pts.push(q); }
    const sw=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),110,.026,7,false),m('turnSwirl')); b.add(sw);
    const tip=mk(sph(.05,14,10),m('turnSwirl'),b,[0,.215+H+.004,0],.014); tip.scale.y=.75; }
  else if(ch==='K'){ const b=new THREE.Group(); g.add(b); g.userData.bob=b; g.userData.noSpin=true; g.userData.faceCam=true; const km=m('key');
    const k=new THREE.Group(); k.position.y=.36; k.rotation.x=-.75; b.add(k); g.userData.keyBody=k;
    mk(new THREE.TorusGeometry(.12,.05,14,30),km,k,[0,.16,0],.016);
    mk(new THREE.CylinderGeometry(.035,.035,.3,12),km,k,[0,-.05,0],.016).rotation.z=0;
    mk(new THREE.BoxGeometry(.11,.05,.05),km,k,[.07,-.17,0],.014); mk(new THREE.BoxGeometry(.08,.05,.05),km,k,[.06,-.09,0],.014);
    const gem=new THREE.Mesh(sph(.04,12,10),m('keyGem')); gem.position.set(0,.16,0); gem.scale.z=.6; k.add(gem); }
  else if(ch==='G'){ const gm=m('gateWood'); // little wooden garden gate
    for(const sx of [-.38,.38]){ mk(new THREE.CylinderGeometry(.06,.065,.72,14),gm,g,[sx,.36,0]); mk(sph(.075,16,12),gm,g,[sx,.74,0]); }
    const door=new THREE.Group(); door.position.x=-.32; g.add(door); g.userData.door=door;
    for(const sx of [.1,.25,.4,.55]){ mk(new THREE.BoxGeometry(.1,.5,.05),gm,door,[sx,.31,0],.016);
      mk(new THREE.ConeGeometry(.07,.1,4),gm,door,[sx,.6,0],0).rotation.y=Math.PI/4; }
    mk(new THREE.BoxGeometry(.6,.07,.06),gm,door,[.32,.22,.03],.014); mk(new THREE.BoxGeometry(.6,.07,.06),gm,door,[.32,.44,.03],.014);
    mk(new THREE.BoxGeometry(.13,.13,.08),m('key'),door,[.32,.33,.07],.016);
    const arch=new THREE.Mesh(new THREE.TorusGeometry(.38,.045,10,28,Math.PI),gm); arch.position.y=.74; arch.castShadow=true; outline(arch,.014); g.add(arch);
    for(let i=0;i<4;i++){ const lf=new THREE.Mesh(sph(.06,10,8),m('leaf')); const a=.5+i*.7; lf.position.set(Math.cos(a)*.38,.74+Math.sin(a)*.38,.03);
      lf.scale.set(1,.6,.5); g.add(lf); }
    g.userData.faceCam=true; g.userData.lean=-.28; }
  else if(ch==='C'||ch==='c'){ const done=ch==='c';
    mk(new THREE.CylinderGeometry(.028,.028,.74,10),m('pole'),g,[0,.37,0],.014);
    mk(sph(.05,14,10),m('key'),g,[0,.76,0],.014);
    const fg=new THREE.PlaneGeometry(.42,.26,14,1); fg.translate(.21,0,0); g.userData.faceCam=true;
    if(done) g.add(bloom(.9));
    const fl=new THREE.Mesh(fg,toon(done?C.flagDone:C.flag,{side:THREE.DoubleSide})); fl.position.set(.02,.6,0); fl.castShadow=true; g.add(fl);
    // its outline is its own slightly larger cloth that waves exactly like the flag (same bend at the same x)
    const fog=new THREE.PlaneGeometry(.45,.3,15,1); fog.translate(.21,0,0); const fo=new THREE.Mesh(fog,flatLineMat); fl.add(fo);
    g.userData.flagLine=fo; g.userData.flagLineBase=Float32Array.from(fog.attributes.position.array);
    g.userData.flag=fl; g.userData.flagBase=Float32Array.from(fg.attributes.position.array);
    mk(new THREE.CylinderGeometry(.11,.14,.05,18),m('pole'),g,[0,.025,0],.014); }
  else if(ch>='1'&&ch<='9'){ const col=C.portal[ch]||0x9fd8e8; // a tunnel dug into the soil, marked with flowers of its pair colour
    // the hole itself is cut through the tile (see makeTile); here the dug-up earth round it and the pair's flowers
    const dm=m('tunnelSoil'), dm2=m('tunnelClod');
    const ring=new THREE.Mesh(moundGeo(x*3+y*5),dm); ring.position.y=-.03; ring.castShadow=true; ring.receiveShadow=true; outline(ring,.014,.4); g.add(ring);
    for(let i=0;i<4;i++){ const a=i*1.9+x+y*2, c=new THREE.Mesh(sph(.045,10,8),dm2); c.position.set(Math.cos(a)*.33,.065,Math.sin(a)*.33); c.scale.set(1,.6,.8);
      c.rotation.y=a; g.add(c); }
    const fm=toon(col); for(let i=0;i<3;i++){ const a=i/3*Math.PI*2+.6; const f=new THREE.Group(); f.position.set(Math.cos(a)*.36,.075,Math.sin(a)*.36);
      for(let k=0;k<5;k++){ const pt=new THREE.Mesh(sph(.044,12,8),fm); const b=k/5*Math.PI*2+a; pt.position.set(Math.cos(b)*.052,.035,Math.sin(b)*.052);
        pt.scale.set(1,.42,.75); pt.rotation.y=-b; pt.castShadow=true; f.add(pt); }
      const c=new THREE.Mesh(sph(.03,12,8),m('key')); c.position.y=.05; c.scale.y=.7; f.add(c); g.add(f); } }
  else if(ch==='B'){ // a big flower lying flat: a button that holds the hedges open while the worm rests on it
    const fl=new THREE.Group(); fl.position.y=.02; g.add(fl); g.userData.flower=fl;
    const base=mk(new THREE.CylinderGeometry(.36,.38,.04,24),m('leaf'),fl,[0,.0,0],.014); base.receiveShadow=true;
    for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; const pt=new THREE.Mesh(sph(.13,16,10),m('petalB')); pt.scale.set(1.2,.28,.62);
      pt.position.set(Math.cos(a)*.21,.05,Math.sin(a)*.21); pt.rotation.y=-a; pt.castShadow=true; outline(pt,.012); fl.add(pt); }
    const c=mk(sph(.12,18,12),m('key'),fl,[0,.07,0],.014); c.scale.y=.5; }
  else if(ch==='H'){ // a little hedge that sinks into the ground while a flower is held
    const hg=new THREE.Group(); g.add(hg); g.userData.hedge=hg;
    const box=new THREE.Mesh(HEDGE,m('hedge')); box.position.y=.25; box.castShadow=true; box.receiveShadow=true; outlineBox(box,.02,.8,.5,.8); hg.add(box);
    for(let i=0;i<9;i++){ const b=new THREE.Mesh(sph(.17,14,10),i%2?m('hedge'):m('hedgeDark'));
      b.position.set(((i%3)-1)*.27,.5+((i*7)%3)*.02,(Math.floor(i/3)-1)*.27); b.castShadow=true; outline(b,.012); hg.add(b); }
    for(let i=0;i<4;i++){ const fl=new THREE.Mesh(sph(.04,10,8),m('petalB')); fl.position.set(Math.cos(i*1.7)*.3,.62,Math.sin(i*1.7)*.3); hg.add(fl); } }
  else if(ch==='L'){ mk(new THREE.CylinderGeometry(.14,.17,.1,18),m('stone'),g,[0,.05,0],.014);
    mk(new THREE.BoxGeometry(.09,.5,.09),m('plankDark'),g,[0,.3,0],.014);
    const wheel=new THREE.Group(); wheel.position.set(0,.5,.07); wheel.rotation.x=-.6; g.add(wheel); g.userData.wheel=wheel; g.userData.faceCam=true;
    mk(new THREE.TorusGeometry(.17,.03,10,28),m('plank'),wheel,null,.012);
    for(let i=0;i<3;i++){ const sp=new THREE.Mesh(new THREE.BoxGeometry(.34,.035,.035),m('plankDark')); sp.rotation.z=i*Math.PI/3; wheel.add(sp); }
    mk(sph(.045,12,10),m('key'),wheel,[0,0,.02],.012); mk(new THREE.CylinderGeometry(.02,.02,.12,8),m('key'),wheel,[.17,0,.06],.01).rotation.x=Math.PI/2; }
  else if(ch==='R'){ const st=mk(sph(.22,20,14),m('stone'),g,[0,.04,0],.016); st.scale.set(1,.45,.9);
    const moss=new THREE.Mesh(sph(.16,16,10),m('leaf')); moss.scale.set(1,.3,.8); moss.position.set(-.04,.11,0); g.add(moss);
    const cl=new THREE.Group(); cl.position.y=.76; cl.scale.setScalar(1.6); cl.rotation.x=-.6; g.add(cl); g.userData.bob=cl; g.userData.bobBase=.76;
      g.userData.at=[x,y]; g.userData.noSpin=true; g.userData.cloud=cl; g.userData.faceCam=true; const cm=toon(C.cloud);
    const face=new THREE.Group(); face.position.set(0,.02,.158); cl.add(face); const fm=m('pupil');
    for(const s of [-1,1]){ const e=new THREE.Mesh(new THREE.TorusGeometry(.026,.009,6,12,Math.PI),fm); e.position.set(s*.055,.01,0); e.rotation.z=Math.PI;
      face.add(e);
      const ck=new THREE.Mesh(sph(.02,8,6),new THREE.MeshBasicMaterial({color:C.cheek,transparent:true,opacity:.6})); ck.position.set(s*.085,-.025,-.005);
        ck.scale.set(1,.6,.4); face.add(ck); }
    const mo=new THREE.Mesh(new THREE.TorusGeometry(.016,.006,6,12,Math.PI),fm); mo.position.set(0,-.03,0); mo.rotation.z=Math.PI; face.add(mo);
      g.userData.cloudMouth=mo;
    [[0,0,0,.15],[-.15,-.03,0,.11],[.15,-.03,0,.11],[.07,.08,0,.11],[-.07,.07,0,.1]].forEach(p=>{ const s=new THREE.Mesh(sph(p[3],20,14),cm); s.position.set(p[0],p[1],p[2]); s.castShadow=true; outline(s,.016); cl.add(s); });
    g.userData.cloudMat=cm;
    const drops=new THREE.Group(); drops.visible=false; cl.add(drops); g.userData.drops=drops;
    for(let i=0;i<3;i++){ const d=new THREE.Mesh(sph(.025,10,8),toon(C.water)); d.scale.y=1.6; d.position.set((i-1)*.1,-.15,0); d.userData.ph=i*.33;
      drops.add(d); } }
  else if(ch==='E'){ // the burrow: a real hole in the tile (see makeTile) ringed by a heap of dug-up earth
    const rim=mk(lumpyTorus(.335,.09,x*2+y*3,.7),toon(C.mound),g,[0,.05,0],.018); rim.rotation.x=-Math.PI/2; rim.scale.z=.8; rim.receiveShadow=true;
    // earth under the heap: a flat ring over the turf round the hole and a short collar down to the shaft, so no grass
    // shows between the heap and the hole
    const em=MC.burrowEarth||(MC.burrowEarth=new THREE.MeshToonMaterial({color:C.mound,gradientMap:gradTex,side:THREE.DoubleSide}));
    const ring=new THREE.Mesh(GC.burrowRing||(GC.burrowRing=new THREE.RingGeometry(BURROW_R-.004,.38,32)),em); ring.rotation.x=-Math.PI/2; ring.position.y=.006;
    const collar=new THREE.Mesh(GC.burrowCollar||(GC.burrowCollar=new THREE.CylinderGeometry(BURROW_R-.002,BURROW_R-.002,.13,28,1,true)),em);
    collar.position.y=-.06; ring.receiveShadow=collar.receiveShadow=true; g.add(ring,collar);
    for(let i=0;i<4;i++){ const a=i*1.55+x+y*2.3, c=new THREE.Mesh(sph(.04,10,8),m('tunnelClod')); c.position.set(Math.cos(a)*.44,.025,Math.sin(a)*.44);
      c.scale.set(1,.6,.8); c.rotation.y=a; c.castShadow=true; g.add(c); }
    const sign=new THREE.Group(); sign.position.set(.3,0,-.34); sign.scale.setScalar(1.55); g.add(sign); sign.userData.faceCam=true;
    mk(new THREE.CylinderGeometry(.03,.035,.5,10),m('pole'),sign,[0,.25,0],.014);
    const face=new THREE.Group(); face.position.y=.55; face.rotation.x=-.35; sign.add(face);
    g.userData.signBoard=mk(slab(.38,.07,.06,.32,.025),m('plank'),face,[0,0,0],.016);
    const label=new THREE.Mesh(new THREE.PlaneGeometry(.28,.28),new THREE.MeshBasicMaterial({map:numberTex(state.exitLen),transparent:true}));
      label.position.set(0,0,.04); face.add(label);
    for(let i=0;i<3;i++){ const t=new THREE.Mesh(new THREE.ConeGeometry(.03,.12,6),m('leaf')); const a=i*2.1+.4;
      t.position.set(Math.cos(a)*.36,.05,Math.sin(a)*.3); t.rotation.z=(i-1)*.3; t.castShadow=true; g.add(t); }
    g.userData.rim=rim; g.userData.sprite=sign; g.userData.signs=[sign]; }
  else if(POLLEN[ch]) makePollenFlower(g,ch,x,y);
  else if(MOLE[ch]) makeMoleHill(g,x,y);
  else if(PETALS[ch]) makePetalGate(g,ch,x,y);
  else return null;
  faceCamera(g); board.add(g); return g;
}
// Each patch builds its own meshes; free their GPU memory when the next patch replaces them.
// Cached and module-level geometries, materials and textures are shared, so they are kept.
function disposeTree(root){
  const keepG=new Set([...Object.values(GC),TURF,HEDGE,WATER,TURF_HOLE,WELL,WELL_FLOOR,DRY_DEC,VEIN,spriteGeo,ringGeo,glintGeo,rippleGeo]);
  const keepM=new Set([...Object.values(MC),lineMat,flatLineMat,batchMat,batchLine,tubeMat,capMat,waterMatH,waterMatV,lawnMat,sparkMat,glintMat]);
  const keepT=new Set([gradTex,glowTex,sparkTex,turfTex,crackTex,dryTex,swirlTex,lawnTex,flowH,flowV,blobTex,zTex,slimeTex]);
  root.traverse(o=>{ if(o.geometry&&!keepG.has(o.geometry)) o.geometry.dispose();
    for(const mt of o.material?[].concat(o.material):[]){ if(keepM.has(mt)) continue; if(mt.map&&!keepT.has(mt.map)) mt.map.dispose(); mt.dispose(); } }); }
function buildBoard(){
  disposeTree(board); disposeTree(fx); board.clear(); fx.clear(); cells=[]; flowTiles=[]; polItems=[]; moleItems=[]; snapPollen();
  for(let y=0;y<state.h;y++){ const row=[]; for(let x=0;x<state.w;x++){
    const ch=state.grid[y][x]; row.push({ch, tile: ch===' '?null:makeTile(x,y,ch), item: makeItem(x,y,ch)}); } cells.push(row); }
  buildGarden(); buildRain(); syncWeather(false); buildSnails(); buildBeetles(); syncHedges(false);
}
// hedges stand while no flower is held and sink while one is (or while the worm is inside them)
function syncHedges(animate){ if(!state) return; const open=hedgesOpen(state); let changed=false;
  for(let y=0;y<state.h;y++) for(let x=0;x<state.w;x++){ const it=cells[y]&&cells[y][x]&&cells[y][x].item; if(!it) continue; const u=it.userData;
    if(u.flower){ const want=occupied(x,y)||beetleAt(state,x,y)>=0?.35:1; if(u.pressed!==want){ u.pressed=want; const f=u.flower, s0=f.scale.y;
      if(animate) tween(180,e=>{ f.scale.y=s0+(want-s0)*e; }); else f.scale.y=want; } }
    // an open hedge sinks to a low cushion and pulls in from the tile edges, so grass shows round it even from above
    if(u.hedge){ const want=occupied(x,y)?.06:open?.22:1, wide=want<1?.66:1; if(u.hedgeH!==want){ if(u.hedgeH!==undefined) changed=true; u.hedgeH=want;
      const h=u.hedge, s0=h.scale.y, w0=h.scale.x;
        if(animate) tween(300,e=>{ h.scale.y=Math.max(.06,s0+(want-s0)*e); const w=w0+(wide-w0)*e; h.scale.x=h.scale.z=w; h.position.y=-(1-h.scale.y)*.06; });
          else { h.scale.set(wide,want,wide); h.position.y=-(1-want)*.06; } } } }
  if(changed&&animate){ sfx(open?'hedgeOpen':'hedgeClose'); if(open) bumpStat('hedges'); }
  syncPetals(animate); syncSoil(animate); syncMoles(animate); }
function removeObj(o){ if(o&&o.parent) o.parent.remove(o); }
// ---------- snails ----------
// A soft cream foot with a paler skirt, a round lilac shell with a spiral groove on each side, eyes on stalks.
// inner is scaled by 1.4 on the board; userData.eyes are the stalk pivots loop.js leans toward the worm.
let snailMeshes=[];
const SNAIL_SHELL=new THREE.Vector3(0,.27,-.05), SNAIL_SR=.19, SNAIL_SX=.84;
// the groove: a spiral winding in from the shell's rim, laid on the shell's flattened side and half sunk into it (cached per side)
function snailSpiralGeo(s){ const k='snailSpiral'+s; if(GC[k]) return GC[k]; const pts=[];
  for(let i=0;i<=44;i++){ const a=i/44*Math.PI*3.4, r=.158*Math.exp(-a*.17), ph=a+2.2;
    const x=s*(SNAIL_SX*Math.sqrt(Math.max(0,SNAIL_SR*SNAIL_SR-r*r))-.002);
    pts.push(new THREE.Vector3(x,r*Math.sin(ph),r*Math.cos(ph))); }
  return GC[k]=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),64,.017,6,false); }
function makeSnail(){ const g=new THREE.Group(); const inner=new THREE.Group(); g.add(inner); g.userData.inner=inner;
  const bodyM=m('snail'), footM=m('snailFoot');
  // the solid body (foot, head, shell and its spirals) is one merged mesh plus its outline
  const bd=new THREE.Group();
  // the foot: a low body that lifts into the neck, a paler skirt round its edge and a tapering tail
  const body=new THREE.Mesh(sph(.16,24,16),bodyM); body.scale.set(.82,.52,1.7); body.position.set(0,.085,.03); outline(body,.02); bd.add(body);
  const skirt=new THREE.Mesh(sph(.16,24,12),footM); skirt.scale.set(.94,.15,1.84); skirt.position.set(0,.026,.01); outline(skirt,.012); bd.add(skirt);
  const tail=new THREE.Mesh(sph(.09,16,10),bodyM); tail.scale.set(.85,.42,1.5); tail.position.set(0,.04,-.25); outline(tail,.014); bd.add(tail);
  const neck=new THREE.Mesh(sph(.1,18,12),bodyM); neck.scale.set(.95,1.05,1.1); neck.position.set(0,.12,.2); bd.add(neck);
  const head=new THREE.Mesh(sph(.105,22,16),bodyM); head.position.set(0,.175,.27); outline(head,.018); bd.add(head);
  // the shell, its spiral groove on both sides and a glossy highlight
  const shell=new THREE.Mesh(sph(SNAIL_SR,28,20),m('snailShell')); shell.position.copy(SNAIL_SHELL); shell.scale.set(SNAIL_SX,1,1); outline(shell,.022);
    bd.add(shell);
  for(const s of [-1,1]){ const sp=new THREE.Mesh(snailSpiralGeo(s),m('snailSpiral')); sp.position.copy(SNAIL_SHELL); bd.add(sp);
    const dot=new THREE.Mesh(sph(.03,10,8),m('snailSpiral')); dot.scale.x=.35; dot.position.set(SNAIL_SHELL.x+s*SNAIL_SX*SNAIL_SR*.985,SNAIL_SHELL.y,SNAIL_SHELL.z); bd.add(dot); }
  // the lip where the shell opens over the body
  const lip=new THREE.Mesh(sph(.1,16,10),m('snailShellLight')); lip.scale.set(1.25,.42,1); lip.position.set(0,.14,.04); outline(lip,.01); bd.add(lip);
  const gloss=new THREE.Mesh(sph(.06,12,8),MC.beetleGloss||(MC.beetleGloss=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55,depthWrite:false})));
  gloss.scale.set(.5,.35,1.2); gloss.position.set(-.06,.44,-.03); gloss.rotation.x=-.2; inner.add(gloss);
  // eyes on stalks (pivots at the top of the head), short feelers below, a smile and rosy cheeks
  const eyes=[]; for(const s of [-1,1]){ const st=new THREE.Group(); st.position.set(s*.045,.25,.29); st.rotation.z=-s*.25; st.rotation.x=-.3; inner.add(st);
    const stalk=new THREE.Mesh(new THREE.CylinderGeometry(.014,.019,.15,8),bodyM); stalk.position.y=.07; st.add(stalk);
    const e=new THREE.Mesh(sph(.042,14,10),m('eye')); e.position.y=.155; outline(e,.012); st.add(e);
    const pu=new THREE.Mesh(sph(.023,10,8),m('pupil')); pu.position.set(0,.002,.026); e.add(pu);
    const hl=new THREE.Mesh(sph(.008,6,4),m('eye')); hl.position.set(.008,.009,.019); pu.add(hl); eyes.push(st);
    const fe=new THREE.Mesh(new THREE.CylinderGeometry(.011,.014,.06,6),bodyM); fe.position.set(s*.05,.13,.36); fe.rotation.set(1.15,0,-s*.5); bd.add(fe);
    const ft=new THREE.Mesh(sph(.016,8,6),bodyM); ft.position.set(s*.065,.115,.385); bd.add(ft);
    const ck=new THREE.Mesh(sph(.026,8,6),MC.critterCheek||(MC.critterCheek=new THREE.MeshBasicMaterial({color:C.cheek,transparent:true,opacity:.55})));
      ck.position.set(s*.072,.16,.355); ck.scale.set(1,.6,.4); ck.rotation.y=s*.5; inner.add(ck); }
  g.userData.eyes=eyes;
  const smile=new THREE.Mesh(new THREE.TorusGeometry(.024,.007,6,12,Math.PI),m('pupil')); smile.position.set(0,.16,.377); smile.rotation.set(-.35,0,Math.PI);
    bd.add(smile); inner.add(merged(bd,1));
  g.traverse(o=>{ if(o.isMesh&&o.material!==lineMat&&o.material!==batchLine&&!o.material.transparent) o.castShadow=true; });
  board.add(g); return g; }
const snailYaw=n=>Math.atan2(n.dx,n.dy);
// ---------- beetles: round, sturdy, a little grumpy about being pushed ----------
let beetleMeshes=[];
function makeBeetle(){ const g=new THREE.Group(), size=new THREE.Group(), inner=new THREE.Group(); size.scale.setScalar(1.15); g.add(size); size.add(inner);
  g.userData.inner=inner;
  // the solid body (shell, seam, spots, neck plate, head, horn) is one merged mesh plus its outline
  const body=new THREE.Group();
  const shell=new THREE.Mesh(sph(.28,28,20),m('beetle')); shell.scale.set(1,.76,1); shell.position.set(0,.19,-.05); outline(shell,.02); body.add(shell);
  // a darker rim where the shell meets the body, and the seam between the two wing covers
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.272,.026,8,32),m('beetleDark')); rim.rotation.x=Math.PI/2; rim.position.set(0,.12,-.05); body.add(rim);
  const seam=new THREE.Mesh(new THREE.TorusGeometry(.283,.012,6,28,Math.PI),m('beetleDark')); seam.rotation.y=Math.PI/2; seam.scale.set(1,.76,1);
    seam.position.set(0,.19,-.05); body.add(seam);
  // pale spots sitting on the shell surface
  const C0=new THREE.Vector3(0,.19,-.05);
  for(const sd of [-1,1]) for(const [a,e,r] of [[.55,.95,.055],[.95,.5,.045],[.3,.45,.04]]){ const dir=new THREE.Vector3(sd*Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e)*.2-.25).normalize();
    const pos=new THREE.Vector3(dir.x*.28,dir.y*.28*.76,dir.z*.28).add(C0); const sp=new THREE.Mesh(sph(r,12,8),m('beetleSpot')); sp.scale.set(1,.3,1);
      sp.position.copy(pos);
    sp.lookAt(pos.clone().add(new THREE.Vector3(dir.x,dir.y/.76,dir.z))); sp.rotateX(Math.PI/2); body.add(sp); }
  const neck=new THREE.Mesh(sph(.17,20,14),m('beetleDark')); neck.scale.set(1.15,.72,.78); neck.position.set(0,.17,.22); outline(neck,.016); body.add(neck);
  const head=new THREE.Mesh(sph(.16,22,16),m('beetleHead')); head.position.set(0,.17,.37); outline(head,.016); body.add(head);
  // a little rhino horn: rises from the top of the head and curls forward, thinning to a rounded tip
  const hornPts=[]; for(let k=0;k<=8;k++){ const t=k/8, a=t*1.35; hornPts.push(new THREE.Vector3(0,.29+Math.sin(a)*.13,.33+(1-Math.cos(a))*.13)); }
  const hornPath=new THREE.CatmullRomCurve3(hornPts), hornG=new THREE.TubeGeometry(hornPath,12,.04,10,false), hp=hornG.attributes.position;
  // taper the tube toward the tip
  for(let k=0;k<hp.count;k++){ const ring=Math.floor(k/11), t=ring/12, c=hornPath.getPointAt(Math.min(1,t)); const f=1-t*.6;
    hp.setXYZ(k,c.x+(hp.getX(k)-c.x)*f,c.y+(hp.getY(k)-c.y)*f,c.z+(hp.getZ(k)-c.z)*f); }
  hornG.computeVertexNormals(); hornG.computeBoundingSphere(); const hc=hornG.boundingSphere.center.clone(); hornG.translate(-hc.x,-hc.y,-hc.z);
    // centred, so its outline scales in place
  const horn=new THREE.Mesh(hornG,m('beetleDark')); horn.position.copy(hc); outline(horn,.008); body.add(horn);
  const hb=new THREE.Mesh(sph(.045,12,8),m('beetleDark')); hb.position.copy(hornPts[0]); body.add(hb);
  const tip=new THREE.Mesh(sph(.018,8,6),m('beetleSpot')); tip.position.copy(hornPts[8]); body.add(tip);
  inner.add(merged(body,1));
  // a soft gloss on the shell
  const gloss=new THREE.Mesh(sph(.07,12,8),MC.beetleGloss||(MC.beetleGloss=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55,depthWrite:false})));
  gloss.scale.set(1.3,.35,.8); gloss.position.set(-.1,.385,0); gloss.rotation.z=.35; inner.add(gloss);
  // the face, on the front of the head: big eyes that follow the worm, closed arcs for blinks and bumps
  const face=new THREE.Group(); face.position.set(0,.19,.49); inner.add(face); const F={eyes:[],pupils:[],arcs:[]}; g.userData.face=F;
  for(const sd of [-1,1]){ const e=new THREE.Mesh(sph(.058,14,10),m('eye')); e.position.set(sd*.062,.03,0); outline(e,.012); face.add(e);
    const pu=new THREE.Mesh(sph(.03,10,8),m('pupil')); pu.position.set(0,0,.042); e.add(pu); const hl=new THREE.Mesh(sph(.011,6,4),m('eye'));
      hl.position.set(.012,.012,.026); pu.add(hl);
    const arc=new THREE.Mesh(new THREE.TorusGeometry(.036,.009,6,12,Math.PI),m('pupil')); arc.position.set(sd*.062,.03,.04); arc.visible=false; face.add(arc);
    const ck=new THREE.Mesh(sph(.028,8,6),MC.critterCheek||(MC.critterCheek=new THREE.MeshBasicMaterial({color:C.cheek,transparent:true,opacity:.55}))); ck.position.set(sd*.1,-.04,.0);
      ck.scale.set(1,.55,.4); face.add(ck);
    F.eyes.push(e); F.pupils.push(pu); F.arcs.push(arc); }
  const smile=new THREE.Mesh(new THREE.TorusGeometry(.022,.007,6,12,Math.PI),m('pupil')); smile.position.set(0,-.045,.05); smile.rotation.z=Math.PI;
    face.add(smile); F.smile=smile;
  const oo=new THREE.Mesh(new THREE.TorusGeometry(.016,.007,6,12),m('pupil')); oo.position.set(0,-.05,.05); oo.visible=false; face.add(oo); F.oo=oo;
  // antennae with clubbed tips, and six bent legs (thigh out to a knee, shin down to a round foot), each on a pivot so they can wiggle
  const ants=[]; for(const sd of [-1,1]){ const a=new THREE.Group(); a.position.set(sd*.09,.27,.38); a.rotation.set(-.2,0,-sd*.75); inner.add(a);
    const st=new THREE.Mesh(new THREE.CylinderGeometry(.011,.014,.11,6),m('beetleLeg')); st.position.y=.055; outline(st,.006); a.add(st);
    const bl=new THREE.Mesh(sph(.026,10,8),m('beetleSpot')); bl.position.y=.115; bl.scale.set(1,1.25,1); outline(bl,.008); a.add(bl); ants.push(a); }
  g.userData.ants=ants;
  const legs=[]; for(const sd of [-1,1]) for(const z of [.15,-.02,-.19]){ const lg=new THREE.Group(); lg.position.set(sd*.2,.1,z); lg.rotation.z=sd*1.15;
    lg.rotation.y=sd*z*1.2; inner.add(lg);
    const parts=new THREE.Group();
    const th=new THREE.Mesh(new THREE.CylinderGeometry(.03,.025,.075,8),m('beetleLeg')); th.position.y=-.035; outline(th,.009); parts.add(th);
    const kn=new THREE.Mesh(sph(.029,10,8),m('beetleLeg')); kn.position.y=-.075; parts.add(kn);
    const sh=new THREE.Group(); sh.position.y=-.075; sh.rotation.z=-sd*1.4; parts.add(sh);
    const sn=new THREE.Mesh(new THREE.CylinderGeometry(.024,.02,.06,8),m('beetleLeg')); sn.position.y=-.03; outline(sn,.009); sh.add(sn);
    const ft=new THREE.Mesh(sph(.032,10,8),m('beetleDark')); ft.position.y=-.064; ft.scale.set(1,.6,1.35); outline(ft,.009); sh.add(ft);
    lg.add(merged(parts,1)); lg.userData.sd=sd; legs.push(lg); }
  g.userData.legs=legs; g.userData.blink=2+Math.random()*3; g.userData.ph=Math.random()*6;
  g.traverse(o=>{ if(o.isMesh&&o.material!==lineMat&&o.material!==batchLine&&!o.material.transparent) o.castShadow=true; });
  board.add(g); return g; }
function beetleFace(b,mode){ const F=b.userData.face; if(!F) return; b.userData.mood=mode;
  const shut=mode==='oof'||mode==='happy'; F.eyes.forEach(e=>e.visible=!shut); F.arcs.forEach(a=>{ a.visible=shut; a.rotation.z=mode==='happy'?0:Math.PI; });
  F.smile.visible=mode!=='oof'&&mode!=='wow'; F.oo.visible=mode==='oof'||mode==='wow'; }
// face the camera by default; once pushed, face back toward the worm that pushed it
function buildBeetles(){ beetleMeshes.forEach(g=>{ disposeTree(g); removeObj(g); });
  beetleMeshes=(state.beetles||[]).map(b=>{ const g=makeBeetle(); g.position.copy(wp(b.x,b.y,0)); g.rotation.y=camYaw*Math.PI/180; beetleFace(g,'idle'); return g; });
  }
// undo, restart and resume: put the beetles back where the state says, without rebuilding them
function snapBeetles(){ const bs=state.beetles||[]; if(beetleMeshes.length!==bs.length) return buildBeetles();
  bs.forEach((b,i)=>{ const g=beetleMeshes[i]; g.userData.moving=false; g.userData.scrabble=0; g.userData.inner.scale.set(1,1,1); g.position.copy(wp(b.x,b.y,0)); beetleFace(g,'idle'); });
    }
// shoved along its path: it turns to face the worm, scrabbles backwards with its eyes squeezed shut, then looks up
function pushBeetle(p,dur){ const g=beetleMeshes[p.i]; if(!g) return; const pts=[p.from,...p.path].map(q=>wp(q[0],q[1],0));
  const dx=pts[1].x-pts[0].x, dz=pts[1].z-pts[0].z, face=Math.atan2(-dx,-dz); sfx('push'); dustPuff(pts[0]);
  if(reduceMotion){ g.position.copy(pts[pts.length-1]); g.rotation.y=face; return; }
  const n=pts.length-1, total=dur*(n>1?.6+n*.55:1), r0=g.rotation.y; let dr=face-r0; dr=((dr+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;
  g.userData.moving=true; beetleFace(g,'oof'); const inner=g.userData.inner;
  tween(total,(e,k)=>{ const f=Math.min(n-1e-6,k*n), j=Math.floor(f), t=f-j, a=pts[j], b=pts[j+1];
    g.position.lerpVectors(a,b,n>1?t:e); g.rotation.y=r0+dr*Math.min(1,k*3);
    const hop=n>1?Math.sin(k*Math.PI)*.05:Math.sin(t*Math.PI)*.07; g.position.y=hop;
    const sq=Math.sin(k*Math.PI); inner.scale.set(1+sq*.08,1-sq*.12,1+sq*.06); g.userData.scrabble=1; },
    ()=>{ g.position.copy(pts[n]); g.position.y=0; g.rotation.y=face; inner.scale.set(1,1,1); g.userData.moving=false; g.userData.scrabble=0;
      beetleFace(g,n>1?'wow':'idle'); g.userData.moodT=n>1?1.2:0; if(n>1) burst(pts[n],C.beetleSpot); dustPuff(pts[n]); }); }
// tried to push it into something: a little head shake
function beetleNope(i){ const g=beetleMeshes[i]; if(!g||reduceMotion) return; const r0=g.rotation.y; beetleFace(g,'oof'); g.userData.moodT=.6;
  tween(360,(e,k)=>{ g.rotation.y=r0+Math.sin(k*Math.PI*4)*.18*(1-k); },()=>{ g.rotation.y=r0; }); }
function updateBeetles(dt){ const sec=dt/1000, hp=segMeshes[0]&&segMeshes[0].position;
  beetleMeshes.forEach((g,i)=>{ const u=g.userData, F=u.face, t=idleT+u.ph;
    if(u.moodT>0){ u.moodT-=sec; if(u.moodT<=0) beetleFace(g,'idle'); }
    // sitting on a flower makes a beetle very content
    const b=state.beetles&&state.beetles[i]; if(b&&!u.moving&&u.mood==='idle'&&tileAt(state,b.x,b.y)==='B') beetleFace(g,'happy');
    if(b&&!u.moving&&u.mood==='happy'&&tileAt(state,b.x,b.y)!=='B') beetleFace(g,'idle');
    if(reduceMotion) return;
    u.inner.position.y=u.moving?0:Math.sin(t*2.1)*.008;
    u.ants.forEach((a,j)=>{ a.rotation.x=-.35+Math.sin(t*3+j)*.12; });
    u.legs.forEach((l,j)=>{ l.rotation.x=u.scrabble?Math.sin(idleT*40+j*2.1)*.6:Math.sin(t*1.3+j)*.05; });
    // eyes follow the worm's head, and blink now and then
    if(hp&&F){ const lp=g.worldToLocal(hp.clone()); const ax=Math.max(-.012,Math.min(.012,lp.x*.02)), ay=Math.max(-.01,Math.min(.01,(lp.y-.2)*.02));
      F.pupils.forEach(p=>{ p.position.x=ax; p.position.y=ay; }); }
    u.blink-=sec; let bl=1; if(u.blink<0){ bl=Math.max(.1,Math.abs(u.blink+.07)/.07); if(u.blink<-.14) u.blink=2+Math.random()*3.5; }
    if(F) F.eyes.forEach(e=>e.scale.set(1,bl,1)); }); }
function buildSnails(){ snailMeshes.forEach(removeObj);
  snailMeshes=(state.snails||[]).map(n=>{ const s=makeSnail(); s.userData.inner.scale.setScalar(1); s.children[0].scale.setScalar(1.4); s.position.copy(wp(n.x,n.y,0)); s.rotation.y=snailYaw(n); return s; });
  }
function syncSnails(animate,ev){ const ss=state.snails||[]; if(snailMeshes.length!==ss.length) return buildSnails();
  ss.forEach((n,i)=>{ const s=snailMeshes[i], to=wp(n.x,n.y,0), yaw=snailYaw(n);
    if(!animate||reduceMotion){ s.position.copy(to); s.rotation.y=yaw; return; }
    const from=s.position.clone(), r0=s.rotation.y; const turned=ev&&ev.snails&&ev.snails[i]&&ev.snails[i].turned;
    if(!turned){ trail(from,to);
      tween(260,(e,k)=>{ s.position.lerpVectors(from,to,e); s.userData.inner.scale.set(1.4,1.4*(1-Math.sin(k*Math.PI)*.08),1.4*(1+Math.sin(k*Math.PI)*.12)); },()=>s.userData.inner.scale.setScalar(1.4));
      }
    else { sfx('snail'); let d=yaw-r0; d=((d+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI; if(Math.abs(d)<.01) d=Math.PI;
      tween(380,(e,k)=>{ s.rotation.y=r0+d*e; s.userData.inner.position.y=Math.sin(k*Math.PI)*.05; },()=>{ s.rotation.y=yaw; s.userData.inner.position.y=0; });
        } }); }
const slimeTex=canvasTex(128,32,c=>{
  const g=c.createLinearGradient(0,0,0,32); g.addColorStop(0,'rgba(255,255,255,0)'); g.addColorStop(.3,'rgba(235,248,255,.75)');
    g.addColorStop(.5,'rgba(255,255,255,1)'); g.addColorStop(.7,'rgba(235,248,255,.75)'); g.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=g; c.beginPath(); c.roundRect?c.roundRect(2,0,124,32,16):c.rect(2,0,124,32); c.fill(); });
// where the strip crosses the gap between two tiles it thins to a strand and sags a little, instead of a flat bar floating over it
const slimeGap=s=>{ const d=Math.abs(s-.56)/.12; return d>=1?0:(1+Math.cos(d*Math.PI))/2; };
function trail(from,to){ if(reduceMotion) return; const dx=to.x-from.x, dz=to.z-from.z, len=Math.hypot(dx,dz)+.12;
  const mt=new THREE.MeshBasicMaterial({map:slimeTex,color:0xF2FAFF,transparent:true,opacity:.7,depthWrite:false});
  const t=new THREE.Group(); t.position.set(from.x-dx/Math.hypot(dx,dz)*.06,.012,from.z-dz/Math.hypot(dx,dz)*.06); t.rotation.y=Math.atan2(-dz,dx);
  const geo=new THREE.PlaneGeometry(1,.2,18,1).translate(.5,0,0), pa=geo.attributes.position;
  const strip=new THREE.Mesh(geo,mt); strip.rotation.x=-Math.PI/2; strip.scale.x=.01; t.add(strip); board.add(t);
  const done=kill(t);
  tween(260,e=>{ const L=Math.max(.01,e*len); strip.scale.x=L; for(let v=0;v<pa.count;v++){ const b=slimeGap(pa.getX(v)*L); pa.setY(v,(v<pa.count/2?.1:-.1)*(1-.65*b)); pa.setZ(v,-.02*b); } pa.needsUpdate=true; },
    ()=>tween(2600,(e,k)=>{ mt.opacity=.7*(1-k); },()=>{ mt.dispose(); geo.dispose(); done(); })); }
function dent(x,y){ const d=new THREE.Mesh(new THREE.CircleGeometry(.36,24),new THREE.MeshBasicMaterial({color:C.soilDark})); d.rotation.x=-Math.PI/2;
  d.position.copy(wp(x,y,-.215));
  // a few crumbs of the dry patch lie in the hollow it left
  for(let i=0;i<4;i++){ const a=i*1.7+x*.9+y*1.3, r=.07+(i%2)*.15, c=new THREE.Mesh(sph(.04+.012*(i%3),10,8),m('dry')); c.scale.z=.5;
    c.position.set(Math.cos(a)*r,Math.sin(a)*r,.012); d.add(c); }
  board.add(d); return d; }
function syncBoard(animate){
  for(let y=0;y<state.h;y++) for(let x=0;x<state.w;x++){
    const cell=cells[y][x], ch=state.grid[y][x]; if(cell.ch===ch) continue;
    const old=cell.ch; cell.ch=ch;
    if(animate && '=|'.includes(old) && '=|'.includes(ch) && cell.tile && cell.tile.userData.bridge){ const br=cell.tile.userData.bridge, r0=br.rotation.y;
      tween(520,(e)=>{ br.rotation.y=r0+e*Math.PI/2; br.position.y=Math.sin(e*Math.PI)*.12; },()=>{ br.position.y=0; }); continue; }
    if(animate && old==='x' && ch===' '){ const t=cell.tile; cell.tile=dent(x,y); sfx('crumble'); dustPuff(wp(x,y,.05));
      tween(500,(e)=>{ t.position.y=-e*.32; t.scale.set(1-e*.25,1,1-e*.25); },kill(t)); continue; }
    if(animate && old===DIG && ch==='.'){ digOut(cell,x,y); continue; }
    if(animate && old==='C' && ch==='c'){ react('grin',800); { const bl=bloom(.01); cell.item.add(bl);
      tween(500,(e,k)=>{ const t=Math.min(1,k*1.2); bl.scale.setScalar(Math.max(.01,.9*(1+Math.sin(t*Math.PI)*.3)*t)); });
      } cell.item.userData.flag.material=toon(C.flagDone,{side:THREE.DoubleSide}); sfx('flag');
      const it=cell.item; tween(380,(e,k)=>{ it.scale.setScalar(1+Math.sin(k*Math.PI)*.35); }); burst(wp(x,y,.6),C.flagDone); continue; }
    if(animate && cell.item && ch==='.'){ const it=cell.item; cell.item=null;
      if(old==='G'){ sfx('gate'); const door=it.userData.door; burst(it.position.clone().setY(.45),C.key);
        // the door flies open while the whole gate shrinks away: the worm crawls right through where it stood
        tween(400,(e,k)=>{ const sw=Math.min(1,k*2.4), sh=Math.min(1,Math.max(0,(k-.04)/.7)); door.rotation.y=-(1-(1-sw)*(1-sw))*1.9; it.scale.setScalar(Math.max(.01,1-sh*sh*(3-2*sh))); },kill(it));
          }
      else { sfx(old==='+'?'grow':old==='-'?'shrink':'key'); react(old==='+'?'joy':old==='-'?'wow':'grin');
        burst(it.position.clone().setY(.4), old==='+'?C.peach:old==='-'?C.cap:C.key);
        tween(240,(e)=>{ it.scale.setScalar(Math.max(.01,1+e*.5-e*1.4)); it.position.y=e*.35; },kill(it)); }
      continue; }
    removeObj(cell.tile); removeObj(cell.item);
    cell.tile = ch===' '?null:makeTile(x,y,ch); cell.item=makeItem(x,y,ch);
    const pops=[cell.tile,cell.item].filter(Boolean); pops.forEach(p=>p.scale.setScalar(.7));
    tween(220,(e)=>pops.forEach(p=>p.scale.setScalar(.7+.3*e)));
  }
}
// every sprite shares three's one quad; keep it when a patch's meshes are freed
const spriteGeo=new THREE.Sprite().geometry;
// a key's twinkles: a four-pointed star with a warm rim, so it reads against the gold key and the grass
const sparkTex=canvasTex(64,64,c=>{ c.translate(32,32);
  const star=(R,r)=>{ c.beginPath(); for(let i=0;i<8;i++){ const a=i*Math.PI/4-Math.PI/2, d=i%2?r:R; c.lineTo(Math.cos(a)*d,Math.sin(a)*d); } c.closePath(); };
  star(29,7); c.fillStyle='#F2A93B'; c.fill(); star(22,4.5); c.fillStyle='#FFFDF2'; c.fill(); });
let fxTimer=0; const sparkMat=new THREE.SpriteMaterial({map:sparkTex,transparent:true,depthWrite:false});
function sparkle(p){ const s=new THREE.Sprite(sparkMat); s.position.set(p.x+(Math.random()-.5)*.45,.3+Math.random()*.45,p.z+(Math.random()-.5)*.45);
  s.scale.setScalar(.01); fx.add(s);
  const sz=.13+Math.random()*.07; tween(600,(e,k)=>{ s.scale.setScalar(Math.max(.01,sz*Math.sin(k*Math.PI))); },kill(s)); }
const ringGeo=new THREE.RingGeometry(.03,.05,20);
function splash(){ const spots=[]; for(let y=0;y<state.h;y++) for(let x=0;x<state.w;x++){ const ch=state.grid[y][x]; if(ch!==' ') spots.push([x,y,ch]); }
  if(!spots.length) return; const s=spots[Math.floor(Math.random()*spots.length)]; const wet=s[2]==='~'||s[2]==='='||s[2]==='|'||s[2]==='w';
  const p=wp(s[0]+(Math.random()-.5)*.8,s[1]+(Math.random()-.5)*.8, s[2]==='~'?-.085:s[2]==='s'?-.2:.012);
  const mt=new THREE.MeshBasicMaterial({color:0xEAF6FF,transparent:true,opacity:.8,depthWrite:false}); const r=new THREE.Mesh(ringGeo,mt);
    r.rotation.x=-Math.PI/2; r.position.copy(p); fx.add(r);
  tween(450,(e,k)=>{ r.scale.setScalar(1+k*(wet?4:2.5)); mt.opacity=.8*(1-k); },kill(r)); }
function burst(pos,color){
  if(reduceMotion) return; const geo=sph(.05,10,8), mt=MC['burst'+color]||(MC['burst'+color]=toon(color)); // one cached material per colour
  for(let i=0;i<10;i++){ const p=new THREE.Mesh(geo,mt); p.position.copy(pos); fx.add(p);
    const a=i/10*Math.PI*2, v=new THREE.Vector3(Math.cos(a)*.035,.05+Math.random()*.03,Math.sin(a)*.035);
    tween(520,(e,k)=>{ p.position.add(v); v.y-=.006; p.scale.setScalar(Math.max(.01,1-k)); },kill(p)); }
}
function dustPuff(pos,col=0xE6D2A8){ if(reduceMotion) return; const mt=toon(col,{transparent:true,opacity:.9,depthWrite:false});
  for(let i=0;i<8;i++){ const p=new THREE.Mesh(sph(.09,12,8),mt), a=i/8*Math.PI*2+Math.random()*.5, s0=.75+Math.random()*.5; p.position.copy(pos); fx.add(p);
    const done=kill(p);
    tween(650,(e,k)=>{ const r=.16+e*.34; p.position.set(pos.x+Math.cos(a)*r,pos.y+Math.sin(Math.min(1,k*1.5)*Math.PI/2)*.2,pos.z+Math.sin(a)*r); p.scale.setScalar(s0*(.55+e*.85)); mt.opacity=.85*Math.min(1,(1-k)*2); },
      ()=>{ done(); if(i===7) mt.dispose(); }); } }

// ---------- pollen and soft soil ----------
// Pollen flowers (P poppy, Y buttercup, U bluebell) are low cupped blooms with a fuzzy centre and motes above.
// Petal gates (p, y, u) are tall closed buds that fold down flat while the worm wears their colour or lies in them.
// The worm's body and head blend toward its pollen colour, with a few motes drifting round it.
const POLL={P:{n:'poppy',col:C.pollenP,light:C.pollenPLight,dark:C.pollenPDark},Y:{n:'buttercup',col:C.pollenY,light:C.pollenYLight,dark:C.pollenYDark},U:{n:'bluebell',col:C.pollenU,light:C.pollenULight,dark:C.pollenUDark}};
const polMat=(ch,k='col')=>MC['pol'+ch+k]||(MC['pol'+ch+k]=toon(POLL[ch][k]));
let polItems=[];
// colour helpers (Settings > Comfort): a shape for each pollen colour, floating over its flowers and gates and in the HUD
// chip: a circle for poppy, a triangle for buttercup, a square for bluebell. markPath draws one on a canvas
function markPath(c,k,cx,cy,r){ c.beginPath(); if(k==='P') c.arc(cx,cy,r,0,7);
  else if(k==='Y'){ c.moveTo(cx,cy-r*1.15); c.lineTo(cx+r*1.1,cy+r*.8); c.lineTo(cx-r*1.1,cy+r*.8); c.closePath(); } else c.rect(cx-r*.85,cy-r*.85,r*1.7,r*1.7); }
const markMat=k=>MC['mark'+k]||(MC['mark'+k]=new THREE.SpriteMaterial({map:canvasTex(96,96,c=>{ c.lineJoin='round';
  c.beginPath(); c.arc(48,48,42,0,7); c.fillStyle='#FFF8EA'; c.fill(); c.lineWidth=6; c.strokeStyle='#5B4436'; c.stroke();
  markPath(c,k,48,50,23); c.fillStyle='#'+new THREE.Color(POLL[k].col).getHexString(); c.fill(); c.lineWidth=6; c.stroke(); })}));
function addMark(g,k,y){ const s=new THREE.Sprite(markMat(k)); s.scale.setScalar(.4); s.position.y=y; s.userData.mark=true; s.visible=colourMarks; g.add(s); }
function syncMarks(){ board.traverse(o=>{ if(o.userData.mark) o.visible=colourMarks; }); }
// each colour has its own bloom, so they tell apart by shape too: poppy four wide petals round a dark seed head,
// buttercup five round glossy cups, bluebell six slim pointed petals in a star; gates bud and open the same way
const BLOOM={P:{n:4,w:1.35,l:1.2,cup:.36,gw:1.7,gh:2.15},Y:{n:5,w:1.12,l:1.12,cup:.55,gw:1.38,gh:2.2},U:{n:6,w:.64,l:1.42,cup:.45,gw:1.02,gh:2.45}};
// an inverted hull that is t thick on every axis of a squashed mesh (outline() scales it evenly, which is thin on a flat side)
function hullFit(mesh,t,r0){ if(!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere(); const r=r0||mesh.geometry.boundingSphere.radius, s=mesh.scale;
  const o=mesh.userData.hull||(mesh.userData.hull=new THREE.Mesh(mesh.geometry,lineMat)); o.scale.set(1+t/(r*s.x),1+t/(r*s.y),1+t/(r*s.z)); if(!o.parent) mesh.add(o); return o; }
const polGloss=()=>MC.polGloss||(MC.polGloss=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6,depthWrite:false}));
function makePollenFlower(g,ch,x,y){ const fl=new THREE.Group(); fl.position.y=.02; fl.rotation.y=(x*3+y*5)%6*.5; g.add(fl); g.userData.pollenFlower=fl; addMark(g,ch,.6);
  g.userData.pcol=ch; const B=BLOOM[ch], st=new THREE.Group();
  // three leaves with a paler midrib
  for(let i=0;i<3;i++){ const a=i/3*Math.PI*2+.5, lf=new THREE.Mesh(sph(.12,14,8),m('leaf')); lf.scale.set(1.7,.16,.62);
    lf.position.set(Math.cos(a)*.31,0,Math.sin(a)*.31); lf.rotation.y=-a; hullFit(lf,.011); st.add(lf);
    const rib=new THREE.Mesh(sph(.12,10,6),m('polRib')); rib.scale.set(1.25,.17,.08); rib.position.set(Math.cos(a)*.33,.006,Math.sin(a)*.33); rib.rotation.y=-a; st.add(rib); }
  // cupped petals, tips turned up, each with a paler heart
  for(let i=0;i<B.n;i++){ const pv=new THREE.Group(); pv.rotation.y=-i/B.n*Math.PI*2; st.add(pv);
    const pt=new THREE.Mesh(sph(.13,18,12),polMat(ch)); pt.scale.set(B.l,.3,B.w); pt.position.set(.075+.13*B.l*.85,.08,0); pt.rotation.z=B.cup; hullFit(pt,.012); pv.add(pt);
    const ht=new THREE.Mesh(sph(.13,12,8),polMat(ch,'light')); ht.scale.set(.5,.6,.55); ht.position.set(-.45*.13,.6*.13,0); pt.add(ht);
    const x0=.075+.13*B.l*.85, ex=x0+.13*B.l*Math.cos(B.cup)*.92, ey=.08+.13*B.l*Math.sin(B.cup)*.92;
    if(ch==='U'){ const tip=new THREE.Mesh(sph(.03,8,6),polMat(ch)); tip.scale.set(1.4,.6,.7); tip.position.set(ex-.01,ey,0); tip.rotation.z=B.cup+.25; pv.add(tip); }
    // buttercups shine: a gloss on each cup (kept out of the merge, it is see-through)
    if(ch==='Y'){ const gp=new THREE.Group(); gp.rotation.y=pv.rotation.y; fl.add(gp); const pp=new THREE.Group(); pp.position.copy(pt.position); pp.rotation.z=B.cup;
      pp.scale.copy(pt.scale); gp.add(pp); const gl=new THREE.Mesh(sph(.04,8,6),polGloss()); gl.position.set(.01,.131,0); gl.scale.set(.9,.5,.5); pp.add(gl); } }
  if(ch==='P'){ // a dark seed head with a ring of pale stamens and a starred cap
    const c=new THREE.Mesh(sph(.09,18,12),polMat(ch,'dark')); c.scale.set(1,.85,1); c.position.y=.13; outline(c,.012); st.add(c);
    const cap=new THREE.Mesh(sph(.06,14,8),polMat(ch,'light')); cap.scale.set(1,.3,1); cap.position.y=.2; st.add(cap);
    for(let i=0;i<12;i++){ const a=i/12*Math.PI*2, d=new THREE.Mesh(sph(.022,8,6),polMat(ch,'light')); d.position.set(Math.cos(a)*.115,.12,Math.sin(a)*.115); st.add(d); } }
  else { const r0=ch==='Y'?.12:.1, c=new THREE.Mesh(sph(r0,20,14),polMat(ch,'light')); c.scale.set(1,.62,1); c.position.y=.11; outline(c,.012); st.add(c);
    for(let i=0;i<11;i++){ const a=i*2.4, r=i?r0*(.27+(i%3)*.2):0, d=new THREE.Mesh(sph(.02,8,6),polMat(ch,'dark'));
      d.position.set(Math.cos(a)*r,.11+r0*.62*Math.sqrt(Math.max(0,1-(r/r0)**2)),Math.sin(a)*r); st.add(d); } }
  fl.add(merged(st,1));
  const motes=[]; for(let i=0;i<4;i++){ const mo=new THREE.Mesh(sph(.026,8,6),polMat(ch,'light')); mo.userData.ph=i*1.6+x+y*.7; fl.add(mo); motes.push(mo); }
  polItems.push({motes,fl}); }
function makePetalGate(g,ch,x,y){ const P=ch.toUpperCase(), B=BLOOM[P], gt=new THREE.Group(); gt.rotation.y=(x+y)%2*.5; g.add(gt); g.userData.petalGate=gt; addMark(g,P,.95);
  g.userData.pcol=P;
  // a ring of the colour on the grass, so even a folded gate says whose it is, a leafy cushion and sepals (merged: they never move)
  const st=new THREE.Group();
  const ring=new THREE.Mesh(new THREE.RingGeometry(.3,.43,36),polMat(P,'light')); ring.rotation.x=-Math.PI/2; ring.position.y=.006; st.add(ring);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(.2,.24,.07,20),m('leaf')); base.position.y=.035; outline(base,.012); st.add(base);
  const top=new THREE.Mesh(sph(.2,20,8),m('polRib')); top.scale.set(1,.2,1); top.position.y=.07; st.add(top);
  for(let i=0;i<6;i++){ const a=(i+.5)/6*Math.PI*2, se=new THREE.Mesh(sph(.08,10,8),m('leaf')); se.scale.set(1.5,.3,.7);
    se.position.set(Math.cos(a)*.26,.03,Math.sin(a)*.26); se.rotation.y=-a; hullFit(se,.009); st.add(se); }
  gt.add(merged(st,1));
  const petals=[]; for(let i=0;i<B.n;i++){ const h=new THREE.Group(); h.rotation.y=-i/B.n*Math.PI*2; gt.add(h);
    const pv=new THREE.Group(); pv.position.set(.15,.06,0); pv.userData.h=B.gh; h.add(pv);
    const pt=new THREE.Mesh(sph(.18,22,20),polMat(P)); pt.scale.set(.32,B.gh,B.gw); pt.castShadow=true; pv.add(pt);
    // its inner face carries a pale oval, a thin lens laid on the surface (seen when it opens)
    const vein=new THREE.Mesh(sph(.18,22,20),polMat(P,'light')); vein.scale.set(.12,.72,.62); vein.position.x=-.172; pt.add(vein); pt.userData.vein=vein; petals.push(pv); }
  g.userData.petals=petals; setPetals(g.userData,0); }
// o: 0 is a closed bud (tips leaning in to meet), 1 is folded flat round the edge of the tile
function setPetals(u,o){ for(const pv of u.petals){ const H=pv.userData.h||2.3; pv.rotation.z=.27+(-1.45-.27)*o; const pt=pv.children[0], sy=H-(H-.85)*o; pt.scale.y=sy;
  pt.position.y=.18*sy; hullFit(pt,.012); pt.userData.vein.visible=o>.3; } u.open=o; }
function syncPetals(animate){ if(!state) return; let opened=false, closed=false;
  for(let y=0;y<state.h;y++) for(let x=0;x<state.w;x++){ const it=cells[y]&&cells[y][x]&&cells[y][x].item; if(!it||!it.userData.petalGate) continue;
    const u=it.userData;
    const want=state.pollen===u.pcol||occupied(x,y)?1:0; if(u.want===want) continue; const first=u.want===undefined; u.want=want;
    if(animate&&!first){ const o0=u.open; if(want){ opened=true; burst(wp(x,y,.5),POLL[u.pcol].light); } else closed=true;
      // opening overshoots a little, like a bloom springing open
      tween(want?460:300,(e,k)=>setPetals(u,o0+(want-o0)*(want?Math.min(1.08,e*1.08)-Math.max(0,e-.92):e))); }
    else setPetals(u,want); }
  if(opened) sfx('bloom'); else if(closed) sfx('bud'); }
function petalsNope(x,y){ const it=cells[y]&&cells[y][x]&&cells[y][x].item; if(!it||!it.userData.petalGate||reduceMotion) return;
  const gt=it.userData.petalGate, r0=gt.rotation.y;
  tween(320,(e,k)=>{ gt.rotation.y=r0+Math.sin(k*Math.PI*4)*.12*(1-k); },()=>{ gt.rotation.y=r0; }); }
// soft soil: a tilled bed (raised like grass, so it reads as somewhere to go) with a heap that rises while the worm is under it
// the heap's outline wobbles gently all round (a lumpy molehill, not a cog), and its top leans a little to one side
const softWob=a=>1+.06*Math.sin(4*a+.4)+.035*Math.sin(7*a+1.3);
function softDome(){ const g=new THREE.SphereGeometry(.4,32,12,0,Math.PI*2,0,Math.PI/2), pa=g.attributes.position, v=new THREE.Vector3();
  for(let i=0;i<pa.count;i++){ v.fromBufferAttribute(pa,i); const a=Math.atan2(v.z,v.x), f=softWob(a), up=v.y/.4;
    pa.setXYZ(i,v.x*f,v.y*(1+.09*Math.sin(3*a+.8)*Math.sin(up*Math.PI)),v.z*f); }
  g.computeVertexNormals(); return g; }
function makeSoftTile(g,x,y){ const top=new THREE.Mesh(TURF,(x+y)%2?m('turf1'):m('turf2')); top.position.y=-.15; top.receiveShadow=true; top.castShadow=true;
  outlineBox(top,.02,.94,.3,.94); g.add(top);
  // a low molehill of loose earth on the grass; it swells up while the worm burrows under it
  const md=new THREE.Group(); md.rotation.y=(x*7+y*3)%6; g.add(md); g.userData.mound=md;
  const dome=new THREE.Mesh(GC.softDome||(GC.softDome=softDome()),m('softSoil')); dome.castShadow=true; dome.receiveShadow=true; md.add(dome); md.userData.dome=dome;
  // clods riding on the heap (they keep their shape as it swells), in three earth tones
  const clods=[]; for(let i=0;i<12;i++){ const a=i*2.4+.3, r=i<4?.05+i*.05:.2+(i%3)*.05, big=i%4===1;
    const c=new THREE.Mesh(sph(big?.055:i%2?.045:.036,10,8),i%3===0?m('softRidge'):i%3===1?m('softClod'):m('softCrumb'));
    c.userData.r=r; c.userData.a=a; c.scale.set(1,.62,.85); c.rotation.y=-a; if(big) outline(c,.01); md.add(c); clods.push(c); }
  md.userData.clods=clods;
  // loose crumbs spilled on the grass round its foot (they never move, so they are one merged mesh)
  const sp=new THREE.Group(); for(let i=0;i<9;i++){ const a=i/9*Math.PI*2+(i%2)*.3, r=.37+(i%3)*.03;
    const c=new THREE.Mesh(sph(i%3?.032:.042,8,6),i%2?m('softCrumb'):m('softSoil')); c.position.set(Math.cos(a)*r*softWob(a),.004,Math.sin(a)*r*softWob(a));
    c.scale.set(1,.5,.8); c.rotation.y=-a; outline(c,.008); sp.add(c); }
  md.add(merged(sp,1));
  g.userData.moundH=-1; setMound(g.userData,0); }
// v: 0 a flat molehill, 1 a heap with the worm under it (a little more for two passes), .45 a collar round the head
function setMound(u,v){ const md=u.mound, h=.25+.27*Math.min(1.25,v), w=.84+.16*Math.min(1,v), dome=md.userData.dome; dome.scale.set(w,h,w);
  hullFit(dome,.012,.4);
  for(const c of md.userData.clods){ const a=c.userData.a, r=c.userData.r*w, R=.4*w*softWob(a), k=Math.max(0,1-(r/R)**2), up=Math.sqrt(k);
    c.position.set(Math.cos(a)*r,.4*h*up*(1+.09*Math.sin(3*a+.8)*Math.sin(up*Math.PI))-.008,Math.sin(a)*r); } u.moundV=v; }
// how deep an anchor at world position v sits under soft soil: 1 in the middle of a soft tile, easing to 0 at its edge
function soilDepth(v){ const gx=v.x+(state.w-1)/2, gy=v.z+(state.h-1)/2, x=Math.round(gx), y=Math.round(gy);
  if(tileAt(state,x,y)!==SOFT) return 0; const d=Math.max(Math.abs(gx-x),Math.abs(gy-y)); return 1-Math.min(1,Math.max(0,(d-.12)/.42)); }
function syncSoil(animate){ if(!state) return;
  for(let y=0;y<state.h;y++) for(let x=0;x<state.w;x++){ const t=cells[y]&&cells[y][x]&&cells[y][x].tile; if(!t||!t.userData.mound) continue;
    const u=t.userData;
    let n=0, head=false; state.segs.forEach((p,i)=>{ if(p[0]===x&&p[1]===y){ if(i) n++; else head=true; } });
    const want=n?(n>1?1.25:1):head?.45:0; if(u.moundH===want) continue; u.moundH=want; const v0=u.moundV;
    if(animate) tween(260,e=>setMound(u,v0+(want-v0)*e)); else setMound(u,want); } }
// the worm's pollen: its colour eases in, and a few motes drift round the body while it carries some
const DUST_K=.78, dustCol=new THREE.Color(), dustTarget=new THREE.Color(); let dustAmt=0, dustG=null;
MC.gameHead=toon(C.head);
const dusty=c=>dustAmt>.002?c.lerp(dustCol,DUST_K*dustAmt):c;
function snapPollen(){ const p=state&&POLL[state.pollen]; dustAmt=p?1:0; if(p) dustCol.setHex(p.col); }
function pollenPuff(pos,ch){ if(reduceMotion) return; const mt=polMat(ch,'light');
  for(let i=0;i<14;i++){ const p=new THREE.Mesh(sph(.03,8,6),mt), a=Math.random()*Math.PI*2, r=.25+Math.random()*.35, up=.25+Math.random()*.35;
    p.position.copy(pos); fx.add(p);
    tween(700+i*15,(e,k)=>{ p.position.set(pos.x+Math.cos(a)*r*e,pos.y+Math.sin(k*Math.PI)*up,pos.z+Math.sin(a)*r*e); p.scale.setScalar(Math.max(.01,1.4*(1-k*k))); },kill(p));
      } }
function updatePollen(dt){ if(!state) return; const sec=dt/1000, k=1-Math.exp(-sec*5), p=POLL[state.pollen];
  if(p){ dustTarget.setHex(p.col); if(dustAmt<.02) dustCol.copy(dustTarget); else dustCol.lerp(dustTarget,k); }
  dustAmt+=((p?1:0)-dustAmt)*k; MC.gameHead.color.copy(m('head').color).lerp(dustCol,DUST_K*dustAmt);
  if(!dustG){ dustG=new THREE.Group(); wormG.add(dustG); const mt=MC.dustMote=new THREE.MeshBasicMaterial({color:0xffffff});
    for(let i=0;i<7;i++){ const mo=new THREE.Mesh(sph(.028,8,6),mt); mo.userData.ph=i*.9; dustG.add(mo); } }
  dustG.visible=dustAmt>.03&&!reduceMotion; if(dustG.visible){ MC.dustMote.color.copy(dustCol).lerp(WHITE,.4); const n=segMeshes.length;
    dustG.children.forEach((mo,i)=>{ const s=segMeshes[Math.min(n-1,Math.floor(i*n/7))]; if(!s){ mo.visible=false; return; } const ph=mo.userData.ph+idleT*1.3;
      mo.visible=soilDepth(s.position)<.3;
        mo.position.set(s.position.x+Math.cos(ph*1.7)*.24,s.position.y+.18+Math.sin(ph*2.3)*.1,s.position.z+Math.sin(ph*1.7)*.24);
        mo.scale.setScalar(dustAmt*(.7+.3*Math.sin(ph*3))); }); }
  for(const it of polItems) it.motes.forEach((mo,i)=>{ const ph=mo.userData.ph+idleT*.9; mo.position.set(Math.cos(ph)*.13,.3+.08*Math.sin(ph*1.7+i)+i*.03,Math.sin(ph)*.13); });
    }

// ---------- dirt mounds and moles ----------
// A dirt mound (D) is a heap of loose earth rising out of the bed's soil, with crumbs, pebbles, a root and a little
// trowel stuck in its top; the head digs into it, it crumbles away and a grass tile pops up in its place (digOut).
// A molehill (M, N) is a grass tile with a hole ringed by a heap of earth; its mole pops up every other move and ducks
// while it's down or while the worm lies on the hill (syncMoles, eased by updateMoles). Blocked: moleNope, digNope.
let moleItems=[];
// the mound: a lumpy dome whose foot sits just under the soil, crumbly all over
const DIRT_R=.44, DIRT_H=.42, DIRT_Y=-.24;
const dirtWob=a=>1+.07*Math.sin(5*a+.7)+.04*Math.sin(9*a+2.1);
function dirtDome(){ if(GC.dirtDome) return GC.dirtDome; const g=new THREE.SphereGeometry(DIRT_R,40,14,0,Math.PI*2,0,Math.PI/2), pa=g.attributes.position, v=new THREE.Vector3();
  for(let i=0;i<pa.count;i++){ v.fromBufferAttribute(pa,i); const a=Math.atan2(v.z,v.x), up=v.y/DIRT_R, s=Math.sin(up*Math.PI);
    const f=dirtWob(a)*(1+.035*Math.sin(13*a+7*up)*s);
    pa.setXYZ(i,v.x*f,v.y*(DIRT_H/DIRT_R)*(1+.12*Math.sin(3*a+.4)*s),v.z*f); }
  g.computeVertexNormals(); return GC.dirtDome=g; }
// the height of the dome's surface at angle a and a fraction q of the way out from its middle
const dirtAt=(a,q)=>DIRT_Y+DIRT_H*Math.sqrt(Math.max(0,1-q*q))*(1+.12*Math.sin(3*a+.4)*Math.sin(Math.sqrt(Math.max(0,1-q*q))*Math.PI));
function makeDirtTile(g,x,y){ const md=new THREE.Group(); md.rotation.y=(x*5+y*3)%6*.9; g.add(md); g.userData.dirt=md;
  const st=new THREE.Group();
  const dome=new THREE.Mesh(dirtDome(),m('dirt')); dome.position.y=DIRT_Y; hullFit(dome,.016,DIRT_R); st.add(dome);
  // crumbs and clods all over it in three earth tones, a few bigger ones outlined
  for(let i=0;i<16;i++){ const a=i*2.4+.5, q=i<3?.12+i*.12:.3+((i*7)%5)*.13, big=i%5===2, r=big?.065:i%2?.05:.04;
    const c=new THREE.Mesh(sph(r,10,8),i%3===0?m('dirtDark'):i%3===1?m('dirtCrumb'):m('dirt'));
    c.position.set(Math.cos(a)*q*DIRT_R*dirtWob(a),dirtAt(a,q)-.006,Math.sin(a)*q*DIRT_R*dirtWob(a)); c.scale.set(1,.6,.85); c.rotation.y=-a;
    if(big) hullFit(c,.01); st.add(c); }
  // crumbs spilled at its foot, on the soil
  for(let i=0;i<7;i++){ const a=i/7*Math.PI*2+.3, r=DIRT_R*dirtWob(a)+.03;
    const c=new THREE.Mesh(sph(i%2?.035:.045,8,6),i%2?m('dirtCrumb'):m('dirtDark')); c.position.set(Math.cos(a)*r,-.215,Math.sin(a)*r);
    c.scale.set(1,.5,.8); hullFit(c,.008); st.add(c); }
  // two pebbles on the slope
  for(const [a,q,r] of [[2.2,.72,.06],[4.4,.62,.05]]){ const p=new THREE.Mesh(sph(r,12,8),m('stone')); p.position.set(Math.cos(a)*q*DIRT_R,dirtAt(a,q)+.005,Math.sin(a)*q*DIRT_R);
    p.scale.set(1.2,.6,.9); p.rotation.y=a; hullFit(p,.01); st.add(p); }
  // a pale root curling out of the side
  { const a=.9, pts=[]; for(let i=0;i<=8;i++){ const t=i/8, q=.55+t*.42; pts.push(new THREE.Vector3(Math.cos(a+t*.5)*q*DIRT_R,dirtAt(a+t*.5,q)+.02*Math.sin(t*Math.PI)-.01,Math.sin(a+t*.5)*q*DIRT_R)); }
    const geo=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),12,.018,6,false), rt=new THREE.Mesh(geo,m('root')); st.add(rt);
    st.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),12,.03,6,false),lineMat)); }
  // the trowel: its blade dug into the top, a red handle leaning out
  const tr=new THREE.Group(); tr.position.set(-.04,DIRT_Y+DIRT_H-.08,.02); tr.rotation.set(-.15,.6,.45); tr.scale.setScalar(1.35); st.add(tr);
  const blade=new THREE.Mesh(GC.trowelBlade||(GC.trowelBlade=trowelBladeGeo()),m('trowel')); hullFit(blade,.012); tr.add(blade);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,.08,8),m('trowel')); neck.position.y=.16; tr.add(neck);
  const hd=new THREE.Mesh(new THREE.CylinderGeometry(.034,.03,.17,12),m('trowelHandle')); hd.position.y=.27; hullFit(hd,.012); tr.add(hd);
  const knob=new THREE.Mesh(sph(.038,12,8),m('trowelHandle')); knob.position.y=.36; knob.scale.y=.7; hullFit(knob,.012); tr.add(knob);
  md.add(merged(st,1)); }
// a garden trowel's blade: a pointed scoop, flat and a little cupped, pointing down (-y)
function trowelBladeGeo(){ const g=new THREE.SphereGeometry(.07,18,14), pa=g.attributes.position;
  for(let i=0;i<pa.count;i++){ const x=pa.getX(i), y=pa.getY(i), z=pa.getZ(i), t=y/.07; // t: -1 the tip, 1 the shoulder
    const w=1-.55*Math.max(0,-t)*Math.max(0,-t)+.1*Math.max(0,t); pa.setXYZ(i,x*1.15*w,y*1.6+.07,z*.28+.02*(x/.07)*(x/.07)); }
  g.computeVertexNormals(); return g; }
// dug out: the mound crumbles into the soil with a puff of dust and a grass tile springs up in its place
function digOut(cell,x,y){ const t=cell.tile; cell.tile=makeTile(x,y,'.'); const nt=cell.tile; sfx('scrunch'); react('wow',700);
  dustPuff(wp(x,y,.05),C.dirtCrumb); burst(wp(x,y,.2),C.dirtDark);
  if(t) tween(300,(e)=>{ t.scale.set(1+e*.25,Math.max(.02,1-e),1+e*.25); t.position.y=-e*.12; },kill(t));
  nt.position.y=-.34; nt.scale.setScalar(.75);
  tween(180,(e,k)=>{ const b=1+2.2*Math.pow(k-1,3)+1.2*Math.pow(k-1,2); nt.position.y=-.34*(1-b); nt.scale.setScalar(.75+.25*Math.min(1.06,b)); },
    ()=>{ nt.position.y=0; nt.scale.setScalar(1); }); }
// too short to dig: the mound gives a little shrug
function digNope(x,y){ const c=cells[y]&&cells[y][x], t=c&&c.tile; if(!t||!t.userData.dirt||reduceMotion) return; const d=t.userData.dirt;
  tween(320,(e,k)=>{ const s=Math.sin(k*Math.PI*3)*.06*(1-k); d.scale.set(1+s,1-s,1+s); },()=>d.scale.set(1,1,1)); }

// ---------- the molehill and its mole ----------
function makeMoleHill(g,x,y){ g.userData.mole=true;
  // the heap round the hole: taller and rounder than the burrow's, with clods tumbling down it
  const st=new THREE.Group();
  const rim=new THREE.Mesh(lumpyTorus(.335,.115,x*3+y*7,1.2),m('moleHill')); rim.rotation.x=-Math.PI/2; rim.scale.z=1.15; rim.position.y=.04;
    outline(rim,.016,.45); st.add(rim);
  for(let i=0;i<7;i++){ const a=i/7*Math.PI*2+x+y*1.7, r=.36+(i%2)*.1, c=new THREE.Mesh(sph(i%3?.045:.06,10,8),i%2?m('dirtDark'):m('dirtCrumb'));
    c.position.set(Math.cos(a)*r,i%2?.03:.12,Math.sin(a)*r); c.scale.set(1,.6,.8); c.rotation.y=-a; hullFit(c,.009); st.add(c); }
  g.add(merged(st,1));
  // earth over the turf between the heap and the hole, and a collar down into the shaft (shared with the burrow)
  const em=MC.burrowEarth||(MC.burrowEarth=new THREE.MeshToonMaterial({color:C.mound,gradientMap:gradTex,side:THREE.DoubleSide}));
  const ring=new THREE.Mesh(GC.burrowRing||(GC.burrowRing=new THREE.RingGeometry(BURROW_R-.004,.38,32)),em); ring.rotation.x=-Math.PI/2; ring.position.y=.006;
  const collar=new THREE.Mesh(GC.burrowCollar||(GC.burrowCollar=new THREE.CylinderGeometry(BURROW_R-.002,BURROW_R-.002,.13,28,1,true)),em); collar.position.y=-.06;
  g.add(ring,collar);
  const mo=makeMole(); g.add(mo); g.userData.moleG=mo; const u=mo.userData; u.v=0; u.vel=0; u.want=0; u.at=[x,y];
  setMole(u,0); moleItems.push(mo); }
function makeMole(){ const mo=new THREE.Group(), inner=new THREE.Group(); mo.add(inner); mo.scale.setScalar(1.1); const u=mo.userData; u.inner=inner;
  const body=new THREE.Group();
  // a velvety pear of a body with a paler tummy, and a tuft on top
  const b=new THREE.Mesh(sph(.2,28,20),m('mole')); b.scale.set(1,1.3,.95); outline(b,.02); body.add(b);
  const belly=new THREE.Mesh(sph(.16,20,14),m('moleBelly')); belly.scale.set(.85,1.15,.55); belly.position.set(0,-.07,.11); body.add(belly);
  for(const [sx,r] of [[-.025,.035],[.025,.03],[0,.04]]){ const t=new THREE.Mesh(sph(r,10,8),m('mole')); t.position.set(sx,.255,-.01); t.scale.set(.8,1.2,.8); body.add(t); }
  // the long pink snout and its nose
  const sn=new THREE.Mesh(sph(.07,18,12),m('moleSnout')); sn.scale.set(1,.78,1.35); sn.position.set(0,.06,.18); outline(sn,.014); body.add(sn);
  inner.add(merged(body,1));
  const nose=new THREE.Mesh(sph(.042,14,10),m('moleNose')); nose.scale.set(1.25,.95,.9); nose.position.set(0,.075,.27); outline(nose,.012); inner.add(nose); u.nose=nose;
  // tiny bead eyes with a glint, closed arcs for the raspberry, rosy cheeks
  const F={eyes:[],arcs:[]}; u.face=F;
  for(const sd of [-1,1]){ const e=new THREE.Mesh(sph(.026,10,8),m('pupil')); e.position.set(sd*.075,.135,.155); inner.add(e);
    const hl=new THREE.Mesh(sph(.009,6,4),m('eye')); hl.position.set(.008,.01,.02); e.add(hl);
    const arc=new THREE.Mesh(new THREE.TorusGeometry(.024,.008,6,12,Math.PI),m('pupil')); arc.position.set(sd*.075,.13,.165); arc.rotation.y=sd*.35; arc.visible=false; inner.add(arc);
    const ck=new THREE.Mesh(sph(.032,8,6),MC.critterCheek||(MC.critterCheek=new THREE.MeshBasicMaterial({color:C.cheek,transparent:true,opacity:.55})));
      ck.position.set(sd*.12,.06,.135); ck.scale.set(1,.6,.4); ck.rotation.y=sd*.6; inner.add(ck);
    F.eyes.push(e); F.arcs.push(arc); }
  const tongue=new THREE.Mesh(sph(.035,12,8),m('cheek')); tongue.scale.set(.9,.35,1.2); tongue.position.set(0,.0,.25); tongue.visible=false; inner.add(tongue); u.tongue=tongue;
  // big pink digging paws with pale claws, resting on the rim of the hill
  u.paws=[]; for(const sd of [-1,1]){ const pw=new THREE.Group(); pw.position.set(sd*.16,-.06,.21); pw.rotation.set(.45,sd*.45,-sd*.25); inner.add(pw);
    const pp=new THREE.Group(); const p=new THREE.Mesh(sph(.07,14,10),m('molePaw')); p.scale.set(1.15,.45,1); outline(p,.012); pp.add(p);
    for(let i=0;i<3;i++){ const c=new THREE.Mesh(sph(.022,8,6),m('moleClaw')); c.position.set((i-1)*.04,0,.065); c.scale.set(.8,.6,1.2); pp.add(c); }
    pw.add(merged(pp,1)); u.paws.push(pw); }
  u.blink=1+Math.random()*3; u.ph=Math.random()*6; u.nope=0;
  mo.traverse(o=>{ if(o.isMesh&&o.material!==lineMat&&o.material!==batchLine&&!o.material.transparent) o.castShadow=true; });
  return mo; }
// v: 1 up out of the hole, 0 tucked down inside it, below 0 deeper still (the worm is lying on the hill)
function setMole(u,v){ const inner=u.inner; inner.position.y=-.4+.62*v; inner.visible=v>.02;
  const s=Math.max(0,Math.min(1,v)); u.paws.forEach(p=>{ p.position.y=-.06+.04*(1-s); }); }
function moleWant(x,y){ return occupied(x,y)?-.3:moleUp(tileAt(state,x,y),state.moves)?1:0; }
// after every move, undo, restart and load: each mole heads up or down to match the state
function syncMoles(animate){ if(!state) return; let popped=null;
  for(const mo of moleItems){ const u=mo.userData, [x,y]=u.at, want=moleWant(x,y); if(u.want===want) continue; const was=u.want; u.want=want;
    if(!animate||reduceMotion){ u.v=want; u.vel=0; setMole(u,want); continue; }
    if(want===1&&was<1){ popped=popped||[x,y]; u.vel=Math.max(u.vel,3.2); dustPuff(wp(x,y,.12),C.dirtCrumb); } }
  if(popped) sfx('molePop'); }
// blocked by an up mole: it shakes its head, squeezes its eyes shut and blows a raspberry
function moleNope(x,y){ const it=cells[y]&&cells[y][x]&&cells[y][x].item, mo=it&&it.userData.moleG; if(!mo) return; mo.userData.nope=.75;
  setTimeout(()=>sfx('raspberry'),90); }
function updateMoles(dt){ if(!moleItems.length) return; const sec=Math.min(.05,dt/1000), yaw=(typeof camYaw==='number'?camYaw:0)*Math.PI/180, hp=segMeshes[0]&&segMeshes[0].position;
  for(const mo of moleItems){ const u=mo.userData, F=u.face;
    if(!reduceMotion&&Math.abs(u.want-u.v)+Math.abs(u.vel)>.002){ // a springy pop up, a quicker duck down
      const k=u.want>u.v?150:220, d=u.want>u.v?11:24; u.vel+=((u.want-u.v)*k-u.vel*d)*sec; u.v+=u.vel*sec;
      if(Math.abs(u.want-u.v)<.002&&Math.abs(u.vel)<.01){ u.v=u.want; u.vel=0; } setMole(u,u.v);
      u.inner.scale.set(1-Math.min(.12,Math.abs(u.vel)*.02),1+Math.min(.18,Math.abs(u.vel)*.03),1-Math.min(.12,Math.abs(u.vel)*.02)); }
    else u.inner.scale.set(1,1,1);
    // face the camera, turned a little toward the worm's head
    let look=0; if(hp){ const p=new THREE.Vector3(); mo.getWorldPosition(p); const a=Math.atan2(hp.x-p.x,hp.z-p.z); let dd=a-yaw; dd=Math.atan2(Math.sin(dd),Math.cos(dd)); look=Math.max(-.4,Math.min(.4,dd*.4)); }
    mo.rotation.y=yaw+(reduceMotion?0:look);
    if(u.nope>0){ u.nope-=sec; const k=Math.max(0,u.nope)/.75; u.inner.rotation.z=reduceMotion?0:Math.sin(k*Math.PI*6)*.22*k; u.tongue.visible=u.nope>.1;
      u.tongue.scale.set(.9,.35,1.2+(reduceMotion?0:Math.sin(idleT*40)*.15)); F.eyes.forEach(e=>e.visible=false); F.arcs.forEach(a=>a.visible=true);
      if(u.nope<=0){ u.inner.rotation.z=0; u.tongue.visible=false; F.eyes.forEach(e=>e.visible=true); F.arcs.forEach(a=>a.visible=false); } continue; }
    if(reduceMotion) continue;
    // a sniffing nose, a gentle sway while it's up, and a blink now and then
    const t=idleT+u.ph; u.nose.scale.set(1.25+Math.sin(t*9)*.08*(Math.sin(t*1.3)>.2?1:0),.95,.9);
    u.inner.rotation.z=u.v>.5?Math.sin(t*1.7)*.05:0;
    u.blink-=sec; let bl=1; if(u.blink<0){ bl=Math.max(.1,Math.abs(u.blink+.07)/.07); if(u.blink<-.14) u.blink=2+Math.random()*3.5; }
    F.eyes.forEach(e=>e.scale.set(1,bl,1)); } }
// ---------- weather ----------
let wet=0, rainLines=null, rainGain=null, riverGain=null;
const hemi=scene.children.find(o=>o.isHemisphereLight), amb=scene.children.find(o=>o.isAmbientLight);
const lawnDry=new THREE.Color(C.lawn), lawnWet=new THREE.Color(0x6E9E63); const cloudDry=new THREE.Color(C.cloud), cloudWet=new THREE.Color(C.rainCloud);
// raindrops ringing out on the lawn round the bed: one instanced mesh, made once and kept, each ring
// growing and fading into the lawn's colour before it starts again somewhere else
let ripples=null; const RIPN=18, ripT=[], ripM=new THREE.Matrix4(), ripC=new THREE.Color(), ripW=new THREE.Color(0xEAF6FF),
  ripQ=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-Math.PI/2), ripP=new THREE.Vector3(), ripS=new THREE.Vector3();
function rippleSpot(i){ const b=bedBox; let x=0, z=0;
  for(let k=0;k<20;k++){ x=b.cx+(Math.random()-.5)*2*(b.hw+3); z=b.cz+(Math.random()-.5)*2*(b.hd+3); if(Math.abs(x-b.cx)>b.hw+.4||Math.abs(z-b.cz)>b.hd+.4) break; }
  ripT[i]={x,z,t:-Math.random()*.8}; }
function updateRipples(d,lc){ const on=!!rainLines&&wet>.25&&!reduceMotion; ripples.visible=on; if(!on) return;
  for(let i=0;i<RIPN;i++){ const r=ripT[i]; r.t+=d/.85; if(r.t>=1) rippleSpot(i); const k=Math.max(0,r.t), s=r.t<0?.001:.7+k*2.2;
    ripP.set(r.x,-.336,r.z); ripS.set(s,s,1); ripM.compose(ripP,ripQ,ripS); ripples.setMatrixAt(i,ripM);
    ripC.copy(ripW).lerp(lc,Math.min(1,k*1.15)); ripples.setColorAt(i,ripC); }
  ripples.instanceMatrix.needsUpdate=true; ripples.instanceColor.needsUpdate=true; }
function buildRain(){
  if(rainLines){ removeObj(rainLines); rainLines.geometry.dispose(); rainLines.material.dispose(); rainLines=null; }
  if(!L.map.join('').includes('R')) return;
  if(!ripples){ ripples=new THREE.InstancedMesh(rippleGeo,new THREE.MeshBasicMaterial({color:0xFFFFFF,transparent:true,opacity:.65,depthWrite:false}),RIPN);
    ripples.frustumCulled=false; ripples.visible=false; for(let i=0;i<RIPN;i++){ ripples.setColorAt(i,ripW); } scene.add(ripples); }
  for(let i=0;i<RIPN;i++) rippleSpot(i);
  const N=420, pos=new Float32Array(N*6), sp=new Float32Array(N); const W=state.w+4, D=state.h+4;
  for(let i=0;i<N;i++){ const x=(Math.random()-.5)*W, z=(Math.random()-.5)*D, y=Math.random()*5; pos.set([x,y,z,x+.03,y+.28,z+.03],i*6);
    sp[i]=5+Math.random()*3; }
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(pos,3)); geo.userData.sp=sp;
  rainLines=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color:0xEAF6FF,transparent:true,opacity:0})); rainLines.frustumCulled=false;
    scene.add(rainLines);
}
function occupied(x,y){ return state.segs.some(p=>p[0]===x&&p[1]===y); }
function syncWeather(animate){
  for(let y=0;y<state.h;y++) for(let x=0;x<state.w;x++){ const c=cells[y][x]; if(!c.tile) continue; const u=c.tile.userData;
    if(u.leaf){ const want=state.raining||occupied(x,y); if(u.leafOn!==want){ u.leafOn=want; const leaf=u.leaf, s0=leaf.scale.x, s1=want?1:.01;
      leaf.visible=true;
        if(animate){ tween(want?420:300,(e)=>{ leaf.scale.setScalar(s0+(s1-s0)*e); },()=>{ if(!want) leaf.visible=false; }); } else { leaf.scale.setScalar(s1);
          leaf.visible=want; } u.sprout.visible=true; } }
    if(u.water){ const want=state.raining&&!occupied(x,y); if(u.waterOn!==want){ u.waterOn=want; const w=u.water, s0=w.scale.x, s1=want?1:.01; w.visible=true;
        if(animate){ tween(500,(e)=>{ w.scale.setScalar(s0+(s1-s0)*e); },()=>{ if(!want) w.visible=false; }); } else { w.scale.setScalar(s1); w.visible=want;
          } } }
  }
  for(const row of cells) for(const c of row){ const u=c.item&&c.item.userData; if(u&&u.cloudMat){ u.cloudMat.color.set(state.raining?C.rainCloud:C.cloud);
    u.drops.visible=state.raining; if(u.cloudMouth) u.cloudMouth.rotation.z=state.raining?0:Math.PI; } }
  if(ac){ if(!rainGain){ const s=ac.createBufferSource(); if(!noiseBuf){ noise(.01,{vol:.0001}); } s.buffer=noiseBuf; s.loop=true;
    const f=ac.createBiquadFilter(); f.type='lowpass'; f.frequency.value=1400; rainGain=ac.createGain(); rainGain.gain.value=0; s.connect(f);
    f.connect(rainGain); rainGain.connect(master); s.start(); }
    rainGain.gain.setTargetAtTime(state.raining&&!muted?.07:0,ac.currentTime,.4);
    // a soft babble on patches with a river: band-passed noise whose level drifts slowly
    if(!riverGain){ const s2=ac.createBufferSource(); s2.buffer=noiseBuf; s2.loop=true; const f=ac.createBiquadFilter(); f.type='bandpass';
      f.frequency.value=650; f.Q.value=.8;
      const lfo=ac.createOscillator(), depth=ac.createGain(); lfo.frequency.value=.23; depth.gain.value=180; lfo.connect(depth); depth.connect(f.frequency);
        lfo.start();
      riverGain=ac.createGain(); riverGain.gain.value=0; s2.connect(f); f.connect(riverGain); riverGain.connect(master); s2.start(); }
    riverGain.gain.setTargetAtTime(flowTiles.length&&!muted?.035:0,ac.currentTime,.6); }
}
const themeMeta=document.querySelector('meta[name="theme-color"]'); let themeHex='';
function syncThemeColor(c){ const h='#'+c.getHexString(); if(h!==themeHex&&themeMeta){ themeHex=h; themeMeta.setAttribute('content',h); } }
// the garden is always lit like a bright day; the time of day sets the music's mood and
// brings out fireflies in the evening and at night
const tod={si:.55,hemi:.38,amb:[1,.96,.89],lawn:[1,1,1]};
let todName='day', fireflies=null;
// the time of day at a Date: morning, day (the afternoon), evening or night
function todOf(d){ const h=d.getHours(); return h>=6&&h<10?'morning' : h>=10&&h<17?'day' : h>=17&&h<20?'evening' : 'night'; }
function pickTod(){ if(typeof renderHome==='function'&&$('homeOv').classList.contains('show')) renderHome();
  const was=todName; todName=todOf(new Date()); if(was!==todName||!fireflies) buildFireflies(); }
// a soft round glow with a bright core, shared by every firefly
const glowTex=canvasTex(64,64,c=>{ const gr=c.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(.18,'rgba(255,250,200,.95)'); gr.addColorStop(.45,'rgba(255,230,120,.35)');
    gr.addColorStop(1,'rgba(255,220,100,0)'); c.fillStyle=gr; c.fillRect(0,0,64,64); });
function buildFireflies(){ if(fireflies){ disposeTree(fireflies); removeObj(fireflies); fireflies=null; } if(todName!=='night'&&todName!=='evening') return;
  fireflies=new THREE.Group(); const n=todName==='night'?18:8;
  // most drift over the lawn and the shrubs round the bed (where the bed's edge is, `k` 1), a few wander over the patch
  for(let i=0;i<n;i++){ const f=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xFFF4B0,transparent:true,opacity:.9,depthWrite:false}));
    f.scale.setScalar(.26); f.userData={ph:Math.random()*10,k:i%4?.95+Math.random()*.6:.3+Math.random()*.5,a:Math.random()*Math.PI*2,s:.12+Math.random()*.2,y:.25+Math.random()*1.1,
      blink:2+Math.random()*2.5}; fireflies.add(f);
    } scene.add(fireflies); }
function updateFireflies(){ const b=bedBox;
  fireflies.children.forEach(f=>{ const u=f.userData, t=(reduceMotion?0:idleT)*u.s+u.ph, a=u.a+Math.sin(t)*.9, k=u.k+Math.sin(t*1.7)*.12;
    // an ellipse a little larger than the bed, so they hover over the hedge and the lawn beside it
    f.position.set(b.cx+Math.cos(a)*(b.hw+.6)*k,u.y+Math.sin(t*2.3)*.22,b.cz+Math.sin(a)*(b.hd+.6)*k);
    // a slow glow with a brighter flash now and then
    const g=Math.max(0,Math.sin(idleT*u.blink*.8+u.ph*3)); f.material.opacity=reduceMotion?.8:.3+.7*g*g; f.scale.setScalar(.26+.14*g); }); }
function updateRain(dt){
  if(fireflies) updateFireflies();
  wet+=((state&&state.raining?1:0)-wet)*(1-Math.exp(-dt/1000*2.5));
  lawnMat.color.setRGB(tod.lawn[0]*(1-.2*wet),tod.lawn[1]*(1-.12*wet),tod.lawn[2]*(1-.05*wet)); sun.intensity=tod.si-.22*wet; hemi.intensity=tod.hemi-.06*wet;
    amb.color.setRGB(tod.amb[0]*(1-.12*wet),tod.amb[1]*(1-.06*wet),tod.amb[2]);
  const lc=lawnDry.clone().lerp(lawnWet,wet).multiply(new THREE.Color(tod.lawn[0],tod.lawn[1],tod.lawn[2])); renderer.setClearColor(lc); syncThemeColor(lc);
  if(ripples) updateRipples(dt/1000,lc);
  if(rainLines){ rainLines.material.opacity=.75*wet; rainLines.visible=wet>.02;
    if(rainLines.visible){ const a=rainLines.geometry.attributes.position, sp=rainLines.geometry.userData.sp, d=dt/1000;
      for(let i=0;i<sp.length;i++){ let y=a.array[i*6+1]-sp[i]*d; if(y<-.25) y+=5; a.array[i*6+1]=y; a.array[i*6+4]=y+.28; } a.needsUpdate=true; } }
  document.documentElement.style.setProperty('--wet',wet.toFixed(3));
}

// ---------- the worm's head: face, expressions, segments ----------
const HEAD_R=.34;
function segR(i,n){ if(i===0) return .22; const t=(i-1)/Math.max(1,n-2); return .27-.1*t; }
function segY(i,n){ return i===0?HEAD_R:segR(i,n); }
// the face's shared pieces: geometries in GC and materials in MC, so a new head (each patch, each turnaround)
// reuses them and disposeTree never frees them
const eyeShine=MC.eyeShine=new THREE.MeshBasicMaterial({color:C.eye});
const faceGeo=(k,make)=>GC['face_'+k]||(GC['face_'+k]=make());
// small face spheres at their exact size (sph rounds radii to .01, which would swallow a .014 cap)
const fsph=(r,ws,hs)=>faceGeo('s'+r+'_'+ws+'_'+hs,()=>new THREE.SphereGeometry(r,ws,hs));
// a group on the head's skin in the direction (x,y,z), facing outwards, for face parts that lie on the surface
function onHead(face,x,y,z,gap){ const p=new THREE.Group(), n=new THREE.Vector3(x,y,z).normalize();
  p.position.copy(n).multiplyScalar(HEAD_R+gap); p.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),n); face.add(p); return p; }
// round ends for a half torus of radius R (or a bar of half length R along its axis) with tube radius t
function capEnds(mesh,R,t){ for(const k of [-1,1]){ const c=new THREE.Mesh(fsph(t,10,8),mesh.material);
  if(mesh.geometry.type==='CylinderGeometry') c.position.y=k*R; else c.position.x=k*R; mesh.add(c); } }
function makeSeg(i,parent){
  const g=new THREE.Group();
  if(i===0){
    // the worm in a patch has its own head material, so pollen can tint it without touching the home worm
    const head=new THREE.Mesh(sph(HEAD_R,36,28),parent?m('head'):MC.gameHead); head.castShadow=true; outline(head,.03); g.add(head); g.userData.body=head;
    const face=new THREE.Group(); head.add(face);
    const F={eyes:[],arcs:[],squints:[],pupils:[],mouths:{}}; g.userData.face=F;
    const dark=m('pupil');
    for(const s of [-1,1]){
      const e=new THREE.Mesh(sph(.11,24,18),m('eye')); e.position.set(s*.13,.14,.24); outline(e,.018); face.add(e); F.eyes.push(e);
      // the pupil is a lens lying on the eye (a warm iris round a dark centre, two glints), so it doesn't poke out
      // of the eye's outline when seen from the side
      const pu=new THREE.Mesh(sph(.062,20,14),m('wormIris')); pu.position.set(0,0,.086); pu.scale.z=.42; e.add(pu); F.pupils.push(pu);
      const pc=new THREE.Mesh(fsph(.042,16,12),dark); pc.position.z=.03; pu.add(pc);
      const hl=new THREE.Mesh(fsph(.024,10,8),eyeShine); hl.position.set(.022,.026,.075); pu.add(hl);
      const hl2=new THREE.Mesh(fsph(.012,8,6),eyeShine); hl2.position.set(-.024,-.026,.07); pu.add(hl2);
      // closed eyes lie on the skin where the eye was, so their ends don't stick out past the head's side
      const lid=onHead(face,s*.13,.14,.24,.002);
      const arc=new THREE.Mesh(faceGeo('arc',()=>new THREE.TorusGeometry(.06,.016,8,18,Math.PI)),dark); arc.visible=false; lid.add(arc);
        capEnds(arc,.06,.016); F.arcs.push(arc);
      // squeezed shut, > <, for a bump
      const sq=new THREE.Group(); sq.visible=false; lid.add(sq); F.squints.push(sq);
      for(const sy of [-1,1]){ const dx=s*.07, dy=sy*.035;
        const bar=new THREE.Mesh(faceGeo('sqBar',()=>new THREE.CylinderGeometry(.016,.016,Math.hypot(dx,dy),8,1,true)),dark);
        bar.position.set(0,dy/2,0); bar.rotation.z=Math.atan2(-dx,dy); sq.add(bar);
        // round joints: the point of the > and both open ends
        if(sy<0){ const c=new THREE.Mesh(fsph(.016,10,8),dark); c.position.x=-dx/2; sq.add(c); }
        const c=new THREE.Mesh(fsph(.016,10,8),dark); c.position.set(dx/2,dy,0); sq.add(c); }
      // the blush lies on the cheek's curve instead of facing straight ahead
      const ck=new THREE.Mesh(sph(.055,16,10),cheekMat); ck.position.set(s*.21,-.04,.25);
        ck.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),ck.position.clone().normalize()); ck.scale.set(1,.55,.4); face.add(ck);
    }
    const smile=new THREE.Mesh(faceGeo('smile',()=>new THREE.TorusGeometry(.055,.014,8,18,Math.PI)),dark); smile.position.set(0,-.06,.325); smile.rotation.z=Math.PI;
      capEnds(smile,.055,.014); face.add(smile); F.mouths.smile=smile;
    // the open grin: a rosy mouth with a dark rim and a tongue
    const grin=new THREE.Group(); grin.position.set(0,-.05,.31); face.add(grin); F.mouths.grin=grin;
    const gm=new THREE.Mesh(faceGeo('grin',()=>new THREE.SphereGeometry(.075,20,12,0,Math.PI*2,Math.PI/2,Math.PI/2)),m('wormMouth')); gm.scale.set(1,.85,.5);
      grin.add(gm);
    const lip=new THREE.Mesh(faceGeo('lip',()=>new THREE.TorusGeometry(.075,.012,6,24,Math.PI)),dark); lip.rotation.z=Math.PI; lip.scale.set(1,.85,1);
      grin.add(lip);
    const lipTop=new THREE.Mesh(faceGeo('lipTop',()=>new THREE.CylinderGeometry(.012,.012,.15,8,1,true)),dark); lipTop.rotation.z=Math.PI/2; lipTop.position.z=.012;
      capEnds(lipTop,.075,.012); grin.add(lipTop);
    const tg=new THREE.Mesh(sph(.04,14,10),m('wormTongue')); tg.position.set(0,-.045,.015); tg.scale.set(1,.55,.6); grin.add(tg);
    const o=new THREE.Mesh(faceGeo('o',()=>new THREE.TorusGeometry(.03,.014,8,18)),dark); o.position.set(0,-.07,.33); face.add(o); F.mouths.o=o;
    const oIn=new THREE.Mesh(fsph(.024,12,8),m('wormMouth')); oIn.scale.z=.3; o.add(oIn);
    const flat=new THREE.Mesh(faceGeo('flat',()=>new THREE.CylinderGeometry(.013,.013,.075,8,1,true)),dark); flat.rotation.z=Math.PI/2; flat.position.set(0,-.06,.33);
      for(const k of [-1,1]){ const c=new THREE.Mesh(fsph(.013,8,6),dark); c.position.y=k*.0375; flat.add(c); } face.add(flat); F.mouths.flat=flat;
    const hat=new THREE.Group(); hat.position.set(0,.27,-.02); hat.rotation.x=-.18; head.add(hat); g.userData.hatSlot=hat; dressHat(g);
    const acc=new THREE.Group(); head.add(acc); g.userData.accSlot=acc; dressExtra(g);
    g.userData.expr='smile'; applyExpr(g,'smile');
  }
  (parent||wormG).add(g); return g;
}
const EXPRS=['grin','joy','wink','wow','sleepy'];
let reactT=0, zT=0;
const zTex=canvasTex(64,64,c=>{ c.font='800 48px "Baloo 2", sans-serif'; c.textAlign='center'; c.textBaseline='middle';
  c.lineWidth=8; c.strokeStyle='#FFF8EA'; c.strokeText('z',32,34); c.fillStyle='#5B4436'; c.fillText('z',32,34); });
function snore(h){ const s=new THREE.Sprite(new THREE.SpriteMaterial({map:zTex,transparent:true,depthWrite:false}));
  s.position.copy(h.position).add(new THREE.Vector3(.15,.45,0)); s.scale.setScalar(.01); fx.add(s);
  const x0=s.position.x;
    tween(1800,(e,k)=>{ s.position.y+=.004; s.position.x=x0+Math.sin(k*5)*.08; s.scale.setScalar(.12+k*.18); s.material.opacity=1-k; },kill(s)); }
function react(name,ms=900){ const h=segMeshes[0]; if(!h||!h.userData.face) return; applyExpr(h,name); reactT=ms/1000; }
function applyExpr(g,name){ const F=g.userData.face; if(!F) return; g.userData.expr=name;
  const open=[true,true], eyeY=[1,1]; let mouth='smile', pupilY=0;
  if(name==='grin') mouth='grin';
  if(name==='joy'){ open[0]=open[1]=false; mouth='grin'; }
  if(name==='wink'){ open[0]=false; }
  if(name==='wow'){ mouth='o'; }
  if(name==='sleepy'){ open[0]=open[1]=false; mouth='flat'; }
  if(name==='oops'){ open[0]=open[1]=false; mouth='o'; }
  if(name==='yawn'){ open[0]=open[1]=false; mouth='o'; }
  F.mouths.o.scale.set(1,1,1);
  F.eyes.forEach((e,i)=>{ e.visible=open[i]; e.userData.baseY=eyeY[i]; e.userData.baseS=name==='wow'?1.15:1; });
  // closed eyes: happy arcs, relaxed upside-down arcs when sleepy, or squeezed > < for a bump
  const squeeze=name==='oops', relaxed=name==='sleepy';
  F.arcs.forEach((a,i)=>{ a.visible=!open[i]&&!squeeze; a.rotation.z=relaxed?Math.PI:0; a.position.y=relaxed?.03:-.01; });
  if(F.squints) F.squints.forEach(q=>q.visible=squeeze);
  F.pupils.forEach(p=>p.position.y=pupilY);
  for(const k in F.mouths) F.mouths[k].visible=(k===mouth);
}
// frees an old worm segment: the head's face parts are its own, but its hat and extra share geometry with
// their cached protos, so they come off first
function dropSeg(sg){ const u=sg.userData; if(u.hatSlot) u.hatSlot.clear(); if(u.accSlot) u.accSlot.clear(); removeObj(sg); disposeTree(sg); }
function snapWorm(){
  act=null; segMeshes.forEach(dropSeg); segMeshes=[]; tailExtras=[];
  const n=state.segs.length;
  state.segs.forEach((p,i)=>{ const s=makeSeg(i); s.position.copy(wp(p[0],p[1],segY(i,n))); segMeshes.push(s); });
  if(n>1){ const a=state.segs[0], b=state.segs[1]; const dx=a[0]-b[0], dy=a[1]-b[1]; if(Math.abs(dx)+Math.abs(dy)===1) headDir=[dx,dy]; }
  segMeshes[0].rotation.y=Math.atan2(headDir[0],headDir[1]); wormG.visible=true; lookPhase='off';
}
let tailExtras=[];
// ---------- the worm's skin: the body tube's material, pattern shader and blush ----------
const tubeMat=new THREE.MeshToonMaterial({color:0xffffff,vertexColors:true,gradientMap:gradTex});
// patterns with edges are drawn per pixel from 'pg' (place along the worm, then the ring direction scaled by the
// radius), so they stay crisp and keep their size on the stage and in a patch, at any length: the soft groove
// between body rings with a faint sheen on top of each ring and a paler belly (every pattern), Stripes, Bands, Spots (round pale spots on the back, alternating left and
// right of the spine, two to a segment), Glitter (specks a fixed size in the world, a whole number of them
// around the body so there's no seam) and Candy stripe (two spirals, a wide white one and a thin rose one, winding
// down the body; its edges are smoothed with the angle's own derivative, so atan's seam never shows). Four move with
// uT (seconds, held still under reduced motion): Shimmer (a gloss that sweeps from head to tail), Glow worm (warm
// lights on the back twinkling down the body in turn), Prism (soft rainbow hues flowing along the body) and Starry
// (little five-pointed stars scattered over the back, each twinkling in its own time). fwidth(g) is about one pixel on the body, for edges that don't shimmer
const patU={value:0}, patT={value:0}, PAT_ID={stripes:1,spots:2,bands:3,glitter:4,shimmer:5,glow:6,prism:7,candy:8,starry:9};
tubeMat.extensions={derivatives:true};
tubeMat.onBeforeCompile=sh=>{ sh.uniforms.uPat=patU; sh.uniforms.uT=patT;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 pg; varying vec3 vPg;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPg=pg;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uPat; uniform float uT; varying vec3 vPg;').replace('#include <color_fragment>',`#include <color_fragment>
    float g=vPg.x, r=max(length(vPg.yz),.001), an=atan(vPg.z,vPg.y), px=max(fwidth(g),.0005), q=abs(fract(g*2.+.5)-.5)*.5, m=abs(.25-q);
    float up=vPg.z/r;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),.16*(1.-smoothstep(-.75,-.2,up)));
    if(g>.4) diffuseColor.rgb*=(1.-.07*(1.-smoothstep(0.,.05+px,q)))*(1.+.05*smoothstep(.1,.25,q)*max(up,0.));
    if(g>.55 && uPat>.5 && uPat<1.5) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),.5*(1.-smoothstep(.085-.012-px,.085+.012+px,m)));
    if(g>.55 && uPat>2.5 && uPat<3.5) diffuseColor.rgb*=1.-.18*(1.-smoothstep(.026-px,.026+px,m));
    if(uPat>1.5 && uPat<2.5){ float k=floor(g*2.+.5); if(k>1.5){ float a=an-1.5708-(mod(k,2.)>.5?.7:-.7); a=abs(mod(a+3.14159,6.28318)-3.14159);
      float d=length(vec2(g-k*.5,a*r)), R=.36*r; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),.6*(1.-smoothstep(R-px,R+px,d))); } }
    if(uPat>4.5 && uPat<5.5){ float s=fract(g*.24-uT*.45), b=exp(-pow((s-.5)*8.,2.));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),.68*b*smoothstep(.3,.9,g)*(.55+.45*max(up,0.))); }
    if(uPat>5.5 && uPat<6.5 && g>.6){ float lit=0.;
      for(int j=0;j<3;j++){ float off=j==0?0.:.5, ang=j==0?0.:(j==1?1.45:-1.45), kk=floor(g-off+.5)+off;
        float a=abs(mod(an-1.5708-ang+3.14159,6.28318)-3.14159), d=length(vec2(g-kk,a*r)), R=.34*r;
        float p=pow(.5+.5*sin(uT*2.4-kk*1.1+float(j)*.9),4.);
        lit=max(lit,(1.-smoothstep(R-px,R+px,d))*(.3+.7*p)+.45*(1.-smoothstep(R,R*2.6,d))*p); }
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.94,.58),.92*min(lit,1.)); }
    if(uPat>6.5 && uPat<7.5){ vec3 hu=clamp(abs(mod(fract(g*.11-uT*.07)*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);
      float lum=max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b);
      diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(1.),hu,.42)*lum,.75*smoothstep(.4,1.4,g)); }
    if(uPat>7.5 && uPat<8.5){ float y=vPg.y, z=vPg.z, da=(abs(y*dFdx(z)-z*dFdx(y))+abs(y*dFdy(z)-z*dFdy(y)))/(r*r);
      float s=g*1.25+an*.31831, sw=px*1.25+da*.31831+.002, q=fract(s), bd=smoothstep(-sw,sw,q)-smoothstep(.42-sw,.42+sw,q)+smoothstep(1.-sw,1.+sw,q);
      float th=smoothstep(.6-sw,.6+sw,q)-smoothstep(.76-sw,.76+sw,q), k=smoothstep(.45,.8,g);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),.62*bd*k); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.96,.4,.55),.38*th*k); }
    if(uPat>8.5 && g>.6){ float lit=0., glo=0.;
      for(int j=0;j<2;j++){ float off=j==0?0.:.31, kk=floor((g-off)*1.6)+.5, h=fract(sin(kk*12.9898+float(j)*78.233)*43758.5453), h2=fract(h*7.13);
        float gc=kk/1.6+off+(h2-.5)*.18, a=an-1.5708-(h-.5)*2.6; a=mod(a+3.14159,6.28318)-3.14159;
        vec2 p=vec2(g-gc,a*r); float d=length(p), tw=.5+.5*sin(uT*1.9+h*40.), R=(.3+.12*h2)*r*(.82+.28*tw);
        float th=atan(p.y,p.x)+h*6.28, rr=R*(.42+.58*pow(abs(cos(2.5*th)),3.));
        lit=max(lit,(1.-smoothstep(rr-px,rr+px,d))*(.6+.4*tw)); glo=max(glo,(1.-smoothstep(R*.6,R*2.,d))*tw*.3); }
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.98,.86),min(1.,glo)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.95,.62),.95*lit); }
    if(uPat>3.5 && uPat<4.5){ vec2 c=vec2(g*8.,an*1.909859), id=floor(c), fr=fract(c)-.5; float h=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5453);
      if(id.x>3.5 && h>.55){ vec2 o=vec2(fract(h*7.31),fract(h*13.7))-.5, cs=vec2(.125,r*.5236);
        float R=min(.016+.008*fract(h*3.7),.3*cs.y), d=length((fr-o*.4)*cs);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),.9*(1.-smoothstep(R-px,R+px,d))); } }`); };
const capMat=new THREE.MeshToonMaterial({color:0xffffff,gradientMap:gradTex});
const COL_A=new THREE.Color(0xFFB3C8), tmpC=new THREE.Color();
// the worm's blush, one per colour (WORM_COLS); kept in MC so disposeTree never frees it
const cheekMat=MC.wormCheek=new THREE.MeshBasicMaterial({color:C.cheek,transparent:true,opacity:.7});
// ---------- the wardrobe: hats, extras and their colour options ----------
// hats, earned by finishing chapters: [id, name, chapter index that unlocks it]. Each is built once and cloned.
const HATS=[['none','No hat',-1],['crown','Flower crown',0],['mush','Mushroom cap',1],['straw','Straw hat',2],['tophat','Top hat',3],['leaf','Leaf cap',4],['rainhat','Rain hat',5],
  ['acorn','Acorn cap',6],['bee','Bee antennae',7],['party','Party hat',8],['brolly','Tiny umbrella',9],['beret','Dewdrop beret',10],['bow','Ribbon bow',11],['gold','Garden crown',12],['beanie','Pompom beanie',13],['sunflower','Sunflower',14],['horn','Beetle horn',15],['shell','Snail shell',16],['pumpkin','Pumpkin hat',17],['bonnet','Petal bonnet',18],['miner','Miner\'s helmet',19],['gnome','Gnome hat',20],['explorer','Explorer\'s hat',21],['owl','Owl friend',22],['nightcap','Sleepy nightcap',23],['twirl','Twirl-cap',24],['vane','Weathervane',25],['boat','Paper boat',26],['apple','Apple cap',27],['flowerpot','Flowerpot',28],['mole','Mole friend',29],['propeller','Propeller cap',33],['frog','Frog hood',34],['pirate','Pirate hat',36],['can','Watering can',38],
  ['sprout','Little sprout',-2,'Let the worm doze off 10 times',counted(()=>[(progress.stats.naps||0),10])],
  ['teacup','Teacup',-2,'Finish a patch at tea time, 3 to 5 pm',counted(()=>[(progress.stats.teatime||0),1])],
  ['nest','Bird\'s nest',-2,'Visit the garden on 7 different days',counted(()=>[(progress.stats.days||0),7])],
  ['cloud','Little cloud',-2,'Start the rain 30 times',counted(()=>[(progress.stats.rains||0),30])],
  ['chef','Chef hat',-2,'Eat 100 snacks',counted(()=>[(progress.stats.fruit||0),100])],
  ['wizard','Wizard hat',-2,'30 patches, no hints',counted(()=>[Object.keys(progress.clean).length,30])],
  ['cowboy','Cowboy hat',-2,'Clear 15 meadow patches',counted(()=>[['easy','medium','hard'].reduce((a,d)=>a+progress.endless[d].cleared,0),15])],
  ['phones','Headphones',-2,'Finish 10 daily patches',counted(()=>[(progress.stats.dailies||0),10])],
  ['idea','Bright idea',-2,'Grow 30 hint seeds',counted(()=>[(progress.stats.seedsGot||0),30])],
  ['racer','Racing helmet',-2,'Win 3 races against a friend',counted(()=>[(progress.stats.raceWins||0),3])],
  // tods: a bit for each time of day a patch was won in (1 morning, 2 afternoon, 4 evening, 8 night)
  ['bucket','Bucket hat',-2,'Finish a patch in the morning, the afternoon, the evening and at night',counted(()=>[[1,2,4,8].filter(b=>(progress.stats.tods||0)&b).length,4])]];
const hatArt=(id,size=36)=>tintArt(id,art('hat-'+id,size));
// extras: things for the face, earned with milestones: [id, name, how to earn, test]. Built once and cloned, like hats.
const EXTRAS=[['none','Nothing','',()=>true],
  ['glasses','Round glasses','Earn 10 badges',counted(()=>[Object.keys(progress.badges).length,10])],
  ['tash','Fancy mustache','Say hi 50 times',counted(()=>[(progress.stats.taps||0),50])],
  ['walrus','Bushy mustache','Crawl 5,000 moves',counted(()=>[(progress.stats.moves||0),5000])],
  ['freckles','Freckles','Eat 50 snacks',counted(()=>[(progress.stats.fruit||0),50])],
  ['nose','Button nose','Snap 3 photos',counted(()=>[(progress.stats.photos||0),3])],
  ['flower','Flower clip','Finish 5 chapters',counted(()=>[CHAPTERS.filter((ch,k)=>chapterCleared(k)).length,5])],
  ['bowtie','Bow tie','3 stars on 20 patches',counted(()=>[LEVELS.filter(l=>progress.stars[l.name]===3).length,20])],
  ['scarf','Cozy scarf','Finish 20 daily patches',counted(()=>[(progress.stats.dailies||0),20])],
  ['shades','Sunglasses','Clear 10 meadow patches',counted(()=>[['easy','medium','hard'].reduce((a,d)=>a+progress.endless[d].cleared,0),10])],
  ['hearts','Heart glasses','Collect 200 stars',counted(()=>[starTotal(),200])],
  ['monocle','Monocle','50 patches, no hints',counted(()=>[Object.keys(progress.clean).length,50])],
  ['stars','Star shades','3 stars on 60 patches',counted(()=>[LEVELS.filter(l=>progress.stars[l.name]===3).length,60])],
  ['butterfly','Butterfly friend','Finish every garden patch',()=>allCleared()],
  ['goggles','Digging goggles','Burrow under yourself 30 times',counted(()=>[(progress.stats.burrows||0),30])],
  ['bandana','Explorer\'s bandana','Finish 200 patches',counted(()=>[LEVELS.filter((l,i)=>isCleared(i)).length,200])],
  ['eyepatch','Pirate patch','Start a patch over 15 times',counted(()=>[(progress.stats.restarts||0),15])],
  ['ladybug','Ladybug friend','Change your outfit 40 times',counted(()=>[(progress.stats.outfits||0),40])],
  ['sweatband','Sweatband','Crawl 20,000 moves',counted(()=>[(progress.stats.moves||0),20000])],
  ['daisies','Daisy chain','Wear all three pollens in one patch',counted(()=>[(progress.stats.allPollen||0),1])],
  ['firefly','Firefly friend','Finish 5 patches in the evening, 7 to 10 pm',counted(()=>[(progress.stats.evenings||0),5])],
  ['pinwheel','Pinwheel friend','Turn around 25 times',counted(()=>[(progress.stats.turns||0),25])],
  ['medal','Finisher\'s medal','Race a friend 10 times',counted(()=>[(progress.stats.races||0),10])],
  ['key','Key necklace','Open 50 gates',counted(()=>[(progress.stats.gates||0),50])],
  ['pearls','Pearl necklace','Finish Under the lawn',byChapter(30)],
  ['bubble','Bubble gum','Finish Muddy boots',byChapter(31)],
  ['earrings','Star earrings','Finish Mole patrol',byChapter(32)],
  ['plaster','Sticking plaster','Get bonked by a mole 30 times',counted(()=>[(progress.stats.moleBonks||0),30])],
  ['beebuddy','Bee buddy','Finish Busy bees',byChapter(35)],
  ['snorkel','Snorkel','Finish 10 patches while it\'s raining',counted(()=>[(progress.stats.rainyWins||0),10])],
  ['blower','Party blower','Get 3 stars on 3 patches in a row',counted(()=>[(progress.stats.starRun||0),3])]];
let extraId=store.get('squirm-extra')||'none';
const extraOn=()=>{ const e=EXTRAS.find(x=>x[0]===extraId); return e&&e[3]()?extraId:'none'; };
const extraArt=(id,size=36)=>tintArt(id,art(id==='none'?'hat-none':'extra-'+id,size));
// colour options for some hats and extras: each option swaps the item's own materials (keys, by index) and recolours
// its sticker (art: the sticker's hexes for those keys). Option 0 is the item's own look. Items without an entry
// (sunglasses, the monocle, ...) have no colour picker. Chosen options live in squirm-tints, by item id.
const TINT_SET={red:[['Poppy',0xE4574C],['Bluebell',0x5B8FD9],['Fern',0x5FAE6A],['Plum',0x9A72D6],['Marigold',0xF2B83A]],
  pastel:[['Sky',0x9FD2F2],['Blossom',0xF7A8C4],['Butter',0xFFE08A],['Mint',0x9FE0BE],['Lilac',0xCDB8F5]]};
const TINTS={
  bow:{keys:['bowDark','bowKnot'],art:['#E36A8C','#C24E72'],opts:[['Berry',0xE36A8C,0xC24E72],['Sky',0x7FBFEA,0x4F95C8],['Mint',0x7FD3A8,0x4FAE80],['Butter',0xF5C84E,0xD9A22A],['Lilac',0xB79CF2,0x8E72D6]]},
  beanie:{keys:['beanie','beanieRib'],art:['#8FD0B0','#6FB894'],opts:[['Mint',0x8FD0B0,0x6FB894],['Berry',0xF2A0B8,0xE07A98],['Sky',0x9FCBF0,0x7AAEDC],['Butter',0xF7D57A,0xE8BC4E],['Lilac',0xC7B2F2,0xA890E0]]},
  party:{keys:['partyA'],art:['#9FD2F2'],opts:TINT_SET.pastel.map(([n,c])=>[n,c])},
  brolly:{keys:['brolly'],art:['#9FD2F2'],opts:TINT_SET.pastel.map(([n,c])=>[n,c])},
  beret:{keys:['beret'],art:['#B79CF2'],opts:[['Lilac',0xB79CF2],['Berry',0xE36A8C],['Navy',0x5B6FB8],['Mint',0x7FD3A8],['Coral',0xF07A6A]]},
  rainhat:{keys:['rainHat'],art:['#FFD04A'],opts:[['Sunny',0xFFD04A],['Coral',0xF07A6A],['Sky',0x7FBFEA],['Mint',0x7FD3A8],['Lilac',0xB79CF2]]},
  mush:{keys:['mushRed'],art:['#F07A6A'],opts:[['Toadstool',0xF07A6A],['Lilac',0xB79CF2],['Butter',0xF5C84E],['Sky',0x7FBFEA],['Mint',0x7FD3A8]]},
  gnome:{keys:['gnome'],art:['#E4574C'],opts:TINT_SET.red},
  twirl:{keys:['turnCap'],art:['#6FCFC0'],opts:[['Mint',0x6FCFC0],['Berry',0xE36A8C],['Sky',0x7FBFEA],['Butter',0xF5C84E],['Lilac',0xB79CF2]]},
  nightcap:{keys:['nightcap'],art:['#8FA6E8'],opts:[['Periwinkle',0x8FA6E8],['Berry',0xE36A8C],['Mint',0x7FD3A8],['Butter',0xF5C84E],['Lilac',0xB79CF2]]},
  teacup:{keys:['teacup','teacupDot'],art:['#9FD2F2','#FFFBF2'],opts:[['Sky',0x9FD2F2,0xFFFBF2],['Rose',0xF7A8C4,0xFFFBF2],['Butter',0xFFE08A,0xF27DA2],['Mint',0x9FE0BE,0xFFFBF2],['Lilac',0xCDB8F5,0xFFE08A]]},
  scarf:{keys:['mushRed','partyB'],art:['#F07A6A','#FFF1A8'],opts:[['Coral',0xF07A6A,0xFFF1A8],['Sky',0x7FBFEA,0xFFFBF2],['Mint',0x7FD3A8,0xFFF1A8],['Berry',0xE36A8C,0xFFE3EC],['Lilac',0xB79CF2,0xFFF1A8]]},
  bowtie:{keys:['bowDark','heartFrame'],art:['#E36A8C','#F27DA2'],opts:[['Berry',0xE36A8C,0xF27DA2],['Navy',0x4E5E9E,0x6F80C2],['Fern',0x4FAE80,0x7FD3A8],['Marigold',0xD9A22A,0xF5C84E],['Plum',0x8E72D6,0xB79CF2]]},
  bandana:{keys:['bandana'],art:['#E4574C'],opts:TINT_SET.red},
  flower:{keys:['chef'],art:['#FFFBF2'],opts:[['Daisy',0xFFFBF2],['Blossom',0xF7A8C4],['Butter',0xFFE08A],['Lilac',0xCDB8F5],['Sky',0x9FD2F2]]},
  racer:{keys:['racer'],art:['#F26B5E'],opts:[['Cherry',0xF26B5E],['Sky',0x7FBFEA],['Mint',0x7FD3A8],['Butter',0xF5C84E],['Lilac',0xB79CF2]]},
  medal:{keys:['ribbon','ribbonStripe'],art:['#7FBFEA','#FFFBF2'],opts:[['Sky',0x7FBFEA,0xFFFBF2],['Berry',0xE36A8C,0xFFE3EC],['Mint',0x7FD3A8,0xFFF1A8],['Lilac',0xB79CF2,0xFFFBF2],['Coral',0xF07A6A,0xFFF1A8]]},
  boat:{keys:['boat','boatIn'],art:['#FFFBF2','#E3DCCF'],opts:[['Paper',0xFFFBF2,0xE3DCCF],['Sky',0x9FD2F2,0x7FB8E0],['Blossom',0xF7A8C4,0xE38AAA],['Butter',0xFFE08A,0xF2C85E],['Mint',0x9FE0BE,0x7FC9A2]]},
  apple:{keys:['apple','appleStreak'],art:['#F0685A','#D54B47'],opts:[['Red',0xF0685A,0xD54B47],['Green',0x9BD66A,0x7DB54E],['Golden',0xF5C84E,0xDDA73A],['Pink',0xF7A0B8,0xE07F9C],['Russet',0xC98E52,0xA9713C]]},
  key:{keys:['cord'],art:['#D99A5C'],opts:[['Twine',0xD99A5C],['Berry',0xE36A8C],['Sky',0x7FBFEA],['Mint',0x7FD3A8],['Lilac',0xB79CF2]]},
  flowerpot:{keys:['flowerpot','flowerpotRim'],art:['#E08A5E','#C96F45'],opts:[['Terracotta',0xE08A5E,0xC96F45],['Sky',0x9FCBF0,0x7AAEDC],['Mint',0x8FD0B0,0x6FB894],['Butter',0xF7D57A,0xE3B648],['Blossom',0xF7A8C4,0xE087A8]]},
  propeller:{keys:['propA','propB'],art:['#F26B5E','#FFD04A'],opts:[['Classic',0xF26B5E,0xFFD04A],['Sky',0x7FBFEA,0xFFFBF2],['Mint',0x7FD3A8,0xF7A8C4],['Berry',0xE36A8C,0x9FD2F2],['Lilac',0xB79CF2,0xFFE08A]]},
  pearls:{keys:['pearl'],art:['#FBF3EA'],opts:[['Pearl',0xFBF3EA],['Blush',0xF9C9D6],['Golden',0xF5D58A],['Sky',0xBFE0F7],['Lilac',0xD9C8F7]]},
  bubble:{keys:['gum'],art:['#F7A0C4'],opts:[['Bubblegum',0xF7A0C4],['Sky',0x9FD2F2],['Mint',0x9FE0BE],['Butter',0xFFE08A],['Lilac',0xCDB8F5]]},
  earrings:{keys:['earStar'],art:['#F5C14E'],opts:[['Gold',0xF5C14E],['Silver',0xD7DDF0],['Rose',0xF7A8C4],['Sky',0x9FD2F2],['Mint',0x9FE0BE]]},
  plaster:{keys:['plaster','plasterPad'],art:['#F2C9A0','#FFF1DE'],opts:[['Classic',0xF2C9A0,0xFFF1DE],['Blossom',0xF7A8C4,0xFFE3EC],['Sky',0x9FD2F2,0xFFFBF2],['Mint',0x9FE0BE,0xFFFBF2],['Dino',0xC9E77E,0xFFF1A8]]},
  frog:{keys:['frog','frogLight','frogSpot'],art:['#8DD16E','#D3F0A8','#6DB352'],opts:[['Frog',0x8DD16E,0xD3F0A8,0x6DB352],['Tree frog',0x6FCFA0,0xFFE08A,0x4FAE80],['Sky',0x8FC2EE,0xDDF0FF,0x6A9FD6],['Blossom',0xF5A3C0,0xFFE3EC,0xE07A9E],['Butter',0xF5D063,0xFFF4C8,0xD9A932]]},
  pirate:{keys:['pirate'],art:['#463D5C'],opts:[['Midnight',0x463D5C],['Navy',0x3E5491],['Berry',0xB8466A],['Fern',0x3F7F5F],['Cocoa',0x6B4A35]]},
  can:{keys:['canTin','canDark'],art:['#B5CBE0','#8FAAC6'],opts:[['Tin',0xB5CBE0,0x8FAAC6],['Mint',0x9FE0BE,0x6FBF98],['Blossom',0xF7A8C4,0xE087A8],['Butter',0xFFE08A,0xE8BC4E],['Lilac',0xCDB8F5,0xA890E0]]},
  bucket:{keys:['bucket','bucketBand'],art:['#BFD9A6','#6FAE6A'],opts:[['Sage',0xBFD9A6,0x6FAE6A],['Sky',0x9FCBF0,0x5B8FD9],['Blossom',0xF7A8C4,0xE36A8C],['Butter',0xFFE08A,0xE8A93A],['Lilac',0xCDB8F5,0x8E72D6]]},
  snorkel:{keys:['snorkel'],art:['#F5865E'],opts:[['Coral',0xF5865E],['Sky',0x7FBFEA],['Mint',0x7FD3A8],['Butter',0xF5C84E],['Berry',0xE36A8C]]},
  blower:{keys:['blowA','blowB'],art:['#F7A0C4','#FFE08A'],opts:[['Party',0xF7A0C4,0xFFE08A],['Sky',0x9FD2F2,0xFFFBF2],['Mint',0x9FE0BE,0xF7A8C4],['Lilac',0xCDB8F5,0xFFE08A],['Sunny',0xFFD04A,0xF26B5E]]},
  sweatband:{keys:['sweat','sweatStripe'],art:['#FFFBF2','#F27DA2'],opts:[['Classic',0xFFFBF2,0xF27DA2],['Sky',0x9FD2F2,0xFFFBF2],['Lime',0xC9E77E,0x4FAE80],['Sunny',0xFFD04A,0xE4574C],['Berry',0xE36A8C,0xFFFBF2]]}};
let tints=store.json('squirm-tints')||{};
const tintOf=id=>{ const t=TINTS[id]; return t?Math.min(t.opts.length-1,Math.max(0,tints[id]|0)):0; };
const hexStr=n=>'#'+n.toString(16).padStart(6,'0').toUpperCase();
function tintArt(id,svg){ const t=TINTS[id], k=tintOf(id); if(!t||!k) return svg;
  t.art.forEach((h,i)=>{ if(t.opts[k][i+1]!=null) svg=svg.split(h).join(hexStr(t.opts[k][i+1])); }); return svg; }
// swaps the tinted materials in a freshly built hat or extra (option k: your own choice unless given, as for a race ghost)
function tinted(id,proto,k=tintOf(id)){ const t=TINTS[id]; k=t?Math.min(t.opts.length-1,Math.max(0,k|0)):0; if(!t||!k) return proto;
  const map=new Map(t.keys.map((key,i)=>[m(key),MC['tint'+t.opts[k][i+1]]||(MC['tint'+t.opts[k][i+1]]=toon(t.opts[k][i+1]))]).filter((e,i)=>t.opts[k][i+1]!=null));
  proto.traverse(o=>{ if(o.material&&map.has(o.material)) o.material=map.get(o.material); }); return proto; }
// ---------- extras: models for the face, neck and head ----------
const extraProto={};
const SHAPE_HEART=()=>{ const s=new THREE.Shape(); s.moveTo(0,-1); s.bezierCurveTo(-.6,-.45,-1.25,-.1,-1.05,.45); s.bezierCurveTo(-.88,.95,-.25,1.05,0,.55);
  s.bezierCurveTo(.25,1.05,.88,.95,1.05,.45); s.bezierCurveTo(1.25,-.1,.6,-.45,0,-1); return s; };
const SHAPE_STAR=()=>{ const s=new THREE.Shape(); for(let i=0;i<10;i++){ const a=Math.PI/2+i*Math.PI/5, r=i%2?.45:1;
  s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r); } return s; };
// a sunglasses lens like the sticker: nearly flat across the top, round below; +x is the outer side
const SHAPE_WAYFARER=()=>{ const s=new THREE.Shape(); s.moveTo(-1,.46); s.bezierCurveTo(-.4,.54,.4,.6,1.04,.56);
  s.bezierCurveTo(1.12,-.12,.72,-.8,0,-.8); s.bezierCurveTo(-.72,-.8,-1.06,-.22,-1,.46); return s; };
// butterfly wings, root at the origin, reaching out along +x
const SHAPE_FOREWING=()=>{ const s=new THREE.Shape(); s.moveTo(0,.02); s.bezierCurveTo(.1,.5,.62,.98,.98,.84);
  s.bezierCurveTo(1.22,.72,1.1,.2,.8,.04); s.bezierCurveTo(.52,-.08,.2,-.07,0,-.04); s.lineTo(0,.02); return s; };
const SHAPE_HINDWING=()=>{ const s=new THREE.Shape(); s.moveTo(0,-.02); s.bezierCurveTo(.4,-.02,.86,-.2,.8,-.54);
  s.bezierCurveTo(.76,-.88,.36,-.9,.18,-.64); s.bezierCurveTo(.08,-.48,0,-.26,0,-.02); return s; };
function buildExtra(id){ // frames sit in front of the eyes even when they widen (wow) or the head turns: eye front + outline is ~.39
  const g=new THREE.Group(), EY=.14, EZ=.41, V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const glint=MC.exGlint||(MC.exGlint=new THREE.MeshBasicMaterial({color:C.glint}));
  const glass=()=>MC.exGlass||(MC.exGlass=new THREE.MeshBasicMaterial({color:C.glass,transparent:true,opacity:.22,depthWrite:false}));
  // a sphere from the shared cache with radius r, squashed by sc, with an outline t thick (0 for none)
  const dot=(r,mat,t=0,sc=[1,1,1],ws=12,hs=8)=>{ const d=new THREE.Mesh(sph(.1,ws,hs),mat); d.scale.set(r*sc[0]/.1,r*sc[1]/.1,r*sc[2]/.1);
    if(t){ const o=new THREE.Mesh(d.geometry,lineMat); o.scale.set(1+t/(r*sc[0]),1+t/(r*sc[1]),1+t/(r*sc[2])); d.add(o); } return d; };
  // an outline for a closed mesh of any shape: its geometry in lineMat, grown by t on every side round its box's centre
  const hull=(mesh,t)=>{ const geo=mesh.geometry; geo.computeBoundingBox(); const b=geo.boundingBox, c=b.getCenter(V()), s=b.getSize(V());
    const o=new THREE.Mesh(geo,lineMat); o.scale.set(1+2*t/Math.max(s.x,.01),1+2*t/Math.max(s.y,.01),1+2*t/Math.max(s.z,.01));
    o.position.copy(c).multiply(V(1,1,1).sub(o.scale)); mesh.add(o); return mesh; };
  // a round rod from a to b with rounded ends
  const rod=(a,b,r,mat,t=0,seg=8)=>{ const grp=new THREE.Group(), d=V().subVectors(b,a), q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize());
    for(const [rr,mm] of t?[[r,mat],[r+t,lineMat]]:[[r,mat]]){ const c=new THREE.Mesh(new THREE.CylinderGeometry(rr,rr,d.length(),seg,1,true),mm);
      c.position.copy(a).addScaledVector(d,.5); c.quaternion.copy(q); grp.add(c); }
    for(const p of [a,b]){ const e=dot(r,mat,t,[1,1,1],seg,6); e.position.copy(p); grp.add(e); } return grp; };
  // a tube through points (or along a curve), with an outline and rounded ends
  const tube=(pts,r,mat,t=0,segs=24,rs=8,caps=true)=>{ const grp=new THREE.Group(), cv=pts.isCurve?pts:new THREE.CatmullRomCurve3(pts);
    grp.add(new THREE.Mesh(new THREE.TubeGeometry(cv,segs,r,rs,false),mat)); if(t) grp.add(new THREE.Mesh(new THREE.TubeGeometry(cv,segs,r+t,rs,false),lineMat));
    if(caps) for(const u of [0,1]){ const e=dot(r,mat,t,[1,1,1],rs,6); e.position.copy(cv.getPointAt(u)); grp.add(e); } return grp; };
  // a torus (or an arc of one) with its outline
  const ring=(rad,tb,mat,t=0,rs=8,ts=28,arc=Math.PI*2)=>{ const r=new THREE.Mesh(new THREE.TorusGeometry(rad,tb,rs,ts,arc),mat);
    if(t) r.add(new THREE.Mesh(new THREE.TorusGeometry(rad,tb+t,Math.max(6,rs-2),ts,arc),lineMat)); return r; };
  // a tube whose radius follows f(t), optionally fluted (fl) into strands: TubeGeometry samples the curve evenly, so ring k sits at t=k/segs
  const taper=(curve,f,add,fl=0,n=4,segs=32,rs=10)=>{ const tg=new THREE.TubeGeometry(curve,segs,1,rs,false), pa=tg.attributes.position, v=V();
    for(let i=0;i<pa.count;i++){ const t=Math.floor(i/(rs+1))/segs, j=i%(rs+1), c=curve.getPointAt(t), k=fl?1+fl*Math.cos(j/rs*Math.PI*2*n):1;
      v.fromBufferAttribute(pa,i).sub(c).multiplyScalar((f(t)+add)*k).add(c); pa.setXYZ(i,v.x,v.y,v.z); }
    tg.computeVertexNormals(); return tg; };
  // a flat strip (cloth, a scarf's tail) w wide and th thick along a curve, from t0 to t1; side points across it
  const strip=(cv,w,th,segs,side,t0=0,t1=1)=>{ const geo=new THREE.BoxGeometry(1,1,1,2,segs,1), p=geo.attributes.position, T=V(), S=V(), N=V();
    for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i), z=p.getZ(i), u=t0+(y+.5)*(t1-t0), c=cv.getPointAt(u); cv.getTangentAt(u,T);
      S.copy(side).addScaledVector(T,-side.dot(T)).normalize(); N.crossVectors(S,T);
      p.setXYZ(i,c.x+S.x*x*w+N.x*z*th,c.y+S.y*x*w+N.y*z*th,c.z+S.z*x*w+N.z*z*th); }
    geo.computeVertexNormals(); return geo; };
  // a lens glint: a short white arc inside the rim, upper left, and a dot after it
  const glintArc=rad=>{ const grp=new THREE.Group(), a=new THREE.Mesh(new THREE.TorusGeometry(rad,.011,4,14,1.05),glint); a.rotation.z=1.75; a.scale.z=.2; grp.add(a);
    const d=dot(.012,glint,0,[1,1,.2],8,6); d.position.set(Math.cos(3.12)*rad,Math.sin(3.12)*rad,0); grp.add(d); return grp; };
  // a chunky frame cut from a shape, softly bevelled and outlined, with a lens in it and a glint (o.glint: x, y, size in shape units)
  const lensFrame=(mk,sc,fr,lens,o={})=>{ const grp=new THREE.Group(), inner=o.inner||.72, iy=o.iy||0, d=.1, sh=mk();
    const hole=mk().getPoints(10).map(p=>p.multiplyScalar(inner).add(new THREE.Vector2(0,iy))); sh.holes.push(new THREE.Path(hole.slice().reverse()));
    const geo=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelThickness:.06,bevelSize:.05,bevelSegments:2,curveSegments:8});
    geo.translate(0,0,-d/2); geo.scale(sc,sc,sc); const f=new THREE.Mesh(geo,fr); hull(f,.008); grp.add(f);
    const lp=mk().getPoints(10).map(p=>p.multiplyScalar(inner+.03).add(new THREE.Vector2(0,iy)));
    const l=new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(lp)),lens); l.scale.setScalar(sc); grp.add(l);
    if(o.glint){ const [gx,gy,gr]=o.glint, fl=o.flip||1, a=dot(gr*sc,glint,0,[1.7,.5,.2],10,6); a.position.set(gx*sc*fl,gy*sc,.004); a.rotation.z=.65*fl; grp.add(a);
      const b=dot(gr*sc*.42,glint,0,[1,1,.2],8,6); b.position.set((gx+.3)*sc*fl,(gy-.24)*sc,.004); grp.add(b); }
    return grp; };
  // the arms: a hinge at the frame's outer edge (x = ox), then back just off the side of the head and bent into it there, like
  // over an ear (a straight arm to the back would graze the round head and show through in dashes)
  const arms=(mat,ox,z,y=EY)=>{ for(const s of [-1,1]){ const h=V(s*(ox+.006),y,z-.012), k=V(s*.325,y+.01,.09), e=V(s*.24,y+.02,-.13);
    g.add(tube([h,h.clone().lerp(k,.5).add(V(0,0,0)),k,k.clone().lerp(e,.35).add(V(-s*.012,0,0)),e],.015,mat,.008,20,8));
    const hg=new THREE.Mesh(new THREE.BoxGeometry(.026,.046,.044),mat); hg.position.copy(h); outlineBox(hg,.007,.026,.046,.044); g.add(hg); } };
  if(id==='glasses'){ const fm=m('frame'), rad=.12;
    for(const s of [-1,1]){ const c=V(s*.135,EY,EZ), r=ring(rad,.018,fm,.008,8,32); r.position.copy(c); g.add(r);
      const l=new THREE.Mesh(new THREE.CircleGeometry(rad,32),glass()); l.position.set(c.x,c.y,c.z-.004); g.add(l);
      const gl=glintArc(rad*.7); gl.position.set(c.x,c.y,c.z+.002); g.add(gl); }
    const br=ring(.026,.015,fm,.008,8,14,Math.PI); br.position.set(0,EY+.03,EZ+.004); g.add(br); arms(fm,.135+rad,EZ); }
  else if(id==='shades'){ const fm=m('frame'), sc=.14, cy=EY+.022;
    for(const s of [-1,1]){ const l=lensFrame(SHAPE_WAYFARER,sc,fm,m('lensDark'),{inner:.76,iy:-.06,flip:s,glint:[-.42,.12,.17]}); l.position.set(s*.152,cy,EZ);
      l.scale.x=s; g.add(l); }
    g.add(rod(V(-.03,cy+.066,EZ+.006),V(.03,cy+.066,EZ+.006),.017,fm,.008)); arms(fm,.152+sc*1.04,EZ,cy+.05); }
  else if(id==='hearts'||id==='stars'){ const hr=id==='hearts', mk=hr?SHAPE_HEART:SHAPE_STAR, fr=m(hr?'heartFrame':'starFrame'), lens=m(hr?'petalB':'lensDark');
    const sc=hr?.125:.15;
    for(const s of [-1,1]){ const l=lensFrame(mk,sc,fr,lens,{glint:hr?[-.48,.32,.2]:[-.22,.24,.17]}); l.position.set(s*.135,EY,EZ-.01); l.rotation.z=s*-.08; g.add(l); }
    g.add(rod(V(-.035,EY+.025,EZ+.002),V(.035,EY+.025,EZ+.002),.013,fr,.007)); arms(fr,hr?.262:.27,EZ,EY+(hr?.045:.033)); }
  else if(id==='monocle'){ const gm=m('monocle'), rad=.125, c=V(-.135,EY,EZ+.005), r=ring(rad,.02,gm,.009,8,32); r.position.copy(c); g.add(r);
    const l=new THREE.Mesh(new THREE.CircleGeometry(rad,32),glass()); l.position.set(c.x,c.y,c.z-.004); g.add(l);
    const gl=glintArc(rad*.7); gl.position.set(c.x,c.y,c.z+.002); g.add(gl);
    // an eyelet on the rim, and a chain of little links from it sagging over the cheek to a clip on the side of the head (never off in the air)
    const ea=-2.45, ep=V(c.x+Math.cos(ea)*(rad+.024),c.y+Math.sin(ea)*(rad+.024),c.z-.002), ey=ring(.017,.0065,gm,.005,6,14); ey.position.copy(ep); g.add(ey);
    const cb=V(-.27,-.13,.17), chain=new THREE.QuadraticBezierCurve3(ep.clone().add(V(-.008,-.014,0)),V(-.29,-.19,.37),cb), N=11;
    const lk=new THREE.TorusGeometry(.012,.0055,5,10);
    for(let i=0;i<N;i++){ const u=(i+.5)/N, k=new THREE.Mesh(lk,gm); k.position.copy(chain.getPointAt(u));
      k.quaternion.setFromUnitVectors(V(1,0,0),chain.getTangentAt(u)); if(i%2) k.rotateX(Math.PI/2); k.scale.x=1.5; g.add(k); }
    const clip=dot(.027,gm,.008,[.55,1,1]); clip.position.copy(cb); g.add(clip); }
  else if(id==='freckles'){ const R=HEAD_R+.002; // five soft dots on each cheek, clear of the eyes, a few on the blush
    for(const s of [-1,1]) for(const [x,y,r] of [[.17,.015,.012],[.21,.042,.011],[.205,.0,.013],[.245,.024,.011],[.182,-.02,.01]]){
      const xx=s*x, z=Math.sqrt(R*R-xx*xx-y*y), d=dot(r,m('freckle'),0,[1,1,.35],10,6); d.position.set(xx,y,z); d.lookAt(xx*3,y*3,z*3); g.add(d); } }
  else if(id==='nose'){ const c=V(0,.035,HEAD_R+.008), r3=[.067,.057,.054], n=dot(.06,m('bowDark'),.01,[1.12,.95,.9],18,14); n.position.copy(c); g.add(n);
    // shine: a soft streak up on the left and a small dot low on the right, lying on the nose's surface
    for(const [x,y,r,sc,rz] of [[-.024,.022,.017,[1.5,.8,.35],.55],[.022,-.02,.007,[1,1,.4],0]]){ const z=r3[2]*Math.sqrt(Math.max(0,1-(x/r3[0])**2-(y/r3[1])**2));
      const h=dot(r,glint,0,sc,10,6), nr=V(x/r3[0]**2,y/r3[1]**2,z/r3[2]**2).normalize(); h.position.set(c.x+x,c.y+y,c.z+z-.002);
      h.quaternion.setFromUnitVectors(V(0,0,1),nr); h.rotateZ(rz); g.add(h); } }
  else if(id==='flower'){ // clipped on the left, off the top where most hats sit and away from the ribbon bow on the right
    const f=new THREE.Group(), fp=V(-.29,.17,.12).setLength(HEAD_R+.012); f.position.copy(fp); f.lookAt(fp.x*3,fp.y*3,fp.z*3+.3);
      f.scale.setScalar(1.25); g.add(f);
    // two leaves peeking out below, five cupped petals, and a domed centre dotted with seeds
    for(const a of [3.55,5.85]){ const lg=new THREE.Group(); lg.rotation.z=a-Math.PI/2; f.add(lg);
      const lf=dot(.1,m('leaf'),.007,[.25,.55,.09],12,8); lf.position.set(0,.088,-.014); lf.rotation.x=.25; lg.add(lf); }
    for(let k=0;k<5;k++){ const pg=new THREE.Group(); pg.rotation.z=k/5*Math.PI*2; f.add(pg);
      const pt=dot(.1,m('chef'),.008,[.38,.5,.2],14,10); pt.position.set(0,.052,0); pt.rotation.x=.3; pg.add(pt); }
    const c=dot(.034,m('crown'),.008,[1,1,.62],16,12); c.position.z=.022; f.add(c);
    for(let k=0;k<7;k++){ const a=k/7*Math.PI*2+.3, sd=dot(.0055,m('seed'),0,[1,1,.5],6,4); sd.position.set(Math.cos(a)*.019,Math.sin(a)*.019,.039); f.add(sd); }
    const sd=dot(.006,m('seed'),0,[1,1,.5],6,4); sd.position.z=.0435; f.add(sd); }
  else if(id==='bowtie'){ // a band round the neck, and a bow at the front just under the chin, far enough forward to peek out from above
    const rg=new THREE.Group(); rg.position.set(0,-.1,-.07); rg.rotation.x=-.93; rg.scale.x=.92; g.add(rg); rg.add(ring(.33,.013,m('bowDark'),.007,6,48));
    const b=new THREE.Group(); b.position.set(0,-.29,.228); b.rotation.x=.5; g.add(b);
    // each wing: a sphere pinched to the knot, blunt at the end, with soft pleats fanning out from the knot
    const geo=new THREE.SphereGeometry(1,22,16), p=geo.attributes.position;
    for(let i=0;i<p.count;i++){ const x0=p.getX(i), y=p.getY(i), z=p.getZ(i), u=(x0+1)/2, x=x0>0?Math.pow(x0,.6):x0;
      const h=.34+.66*Math.pow(u,.75), fold=1+.22*Math.cos(y*Math.PI*2)*u; p.setXYZ(i,x*.072,y*h*.085,z*.042*fold); }
    geo.computeVertexNormals();
    for(const s of [-1,1]){ const w=new THREE.Mesh(geo,m('bowDark')); w.position.x=s*.066; w.scale.x=s; w.rotation.z=s*.06; hull(w,.008); b.add(w); }
    const k=dot(.033,m('heartFrame'),.008,[1,1.18,.85],14,10); k.position.z=.012; b.add(k); }
  else if(id==='scarf'){ // a soft knitted roll slanting round the bottom of the head: under the chin in front, up over the neck behind
    // (so it shows from the tilted game camera too), with cream stripes knitted in, a knot at the side and two fringed tails
    const R=.33, tube_=.066, rg=new THREE.Group(); rg.position.set(0,-.1,-.07); rg.rotation.x=-.93; rg.scale.x=.92; g.add(rg);
    // one stretch of the roll, with knitted ribs (a little fatter every few degrees) running round it
    const knit=(a0,arc,mat)=>{ const geo=new THREE.TorusGeometry(R,tube_,10,Math.max(2,Math.round(arc/(Math.PI*2)*80)),arc), p=geo.attributes.position, v=V();
      geo.rotateZ(a0);
      for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); const u=Math.atan2(v.y,v.x), cx=R*Math.cos(u), cy=R*Math.sin(u), k=1+.07*Math.cos(u*40);
        p.setXYZ(i,cx+(v.x-cx)*k,cy+(v.y-cy)*k,v.z*k); }
      geo.computeVertexNormals(); return new THREE.Mesh(geo,mat); };
    const sw=.17; for(let k=0;k<8;k++){ const a=k/8*Math.PI*2; rg.add(knit(a,Math.PI/4-sw,m('mushRed')),knit(a+Math.PI/4-sw,sw,m('partyB'))); }
    rg.add(new THREE.Mesh(new THREE.TorusGeometry(R,tube_+.012,10,48),lineMat));
    const kp=V(.215,-.245,.18), knot=dot(.066,m('mushRed'),.01,[1,.85,.8],16,12); knot.position.copy(kp); g.add(knot);
    const kb=ring(.05,.013,m('partyB'),0,6,24); kb.position.copy(kp); kb.lookAt(kp.clone().add(V(.3,1,-.1))); kb.scale.set(1.05,.95,1); g.add(kb);
    // the tails: flat knitted strips hanging from the knot, two stripes and a fringe at the end
    const side=V(.64,0,-.77).normalize(), w=.07, th=.022;
    for(const pts of [[V(.01,-.01,.02),V(.04,-.07,.05),V(.065,-.14,.06)],[V(-.02,-.01,.04),V(-.03,-.06,.075),V(-.028,-.12,.09)]]){
      const cv=new THREE.CatmullRomCurve3(pts.map(p=>p.add(kp))), end=cv.getPointAt(1), dir=cv.getTangentAt(1);
      const hv=new THREE.CatmullRomCurve3([...cv.points.slice(0,-1),end.clone().addScaledVector(dir,.008)]);
      g.add(new THREE.Mesh(strip(cv,w,th,14,side),m('mushRed')),new THREE.Mesh(strip(hv,w+.018,th+.018,14,side),lineMat));
      for(const [a,b] of [[.5,.62],[.74,.86]]) g.add(new THREE.Mesh(strip(cv,w+.004,th+.004,3,side,a,b),m('partyB')));
      const S=side.clone().addScaledVector(dir,-side.dot(dir)).normalize();
      for(let q=0;q<5;q++){ const o=end.clone().addScaledVector(S,(q/4-.5)*w*.86); g.add(rod(o,o.clone().addScaledVector(dir,.03),.0065,m('partyB'),.004,6)); } } }
  else if(id==='eyepatch'){ // over the right eye, its strap running up over the forehead and round the back of the head
    const p=V(.13,.14,.362), pg=new THREE.Group(); pg.position.copy(p); pg.lookAt(p.clone().multiplyScalar(3)); g.add(pg);
    pg.add(dot(.13,m('patch'),.01,[1,.95,.46],22,16));
    // a ring of stitches round the edge, lying on the patch's dome
    for(let k=0;k<16;k++){ const a=k/16*Math.PI*2, x=Math.cos(a)*.1, y=Math.sin(a)*.095, z=.0598*Math.sqrt(Math.max(0,1-(x/.13)**2-(y/.1235)**2));
      const st=dot(.1,m('stitch'),0,[.04,.11,.03],6,4); st.position.set(x,y,z+.001); st.rotation.z=a; pg.add(st); }
    const on=d=>V(...d).normalize().multiplyScalar(HEAD_R+.014);
    // one strap: from under the patch up over the forehead, round the back of the head and forward again to the patch's side
    g.add(tube([on([.33,.37,.87]),on([.05,.62,.75]),on([-.35,.72,.5]),on([-.75,.55,0]),on([-.62,.35,-.7]),on([0,.2,-1]),on([.62,.1,-.75]),on([.86,.13,.45]),
      on([.62,.15,.77]),on([.4,.2,.88])],.017,m('patch'),.007,90,6)); }
  else if(id==='ladybug'){ // a ladybug resting on the right of the head, away from the flower clip and the butterfly
    const b=new THREE.Group(), bp=V(.26,.24,.12).setLength(HEAD_R+.012); b.position.copy(bp); b.lookAt(bp.x*3,bp.y*3,bp.z*3); b.rotateZ(-.6);
      b.scale.setScalar(1.3); g.add(b);
    // in b, z is out of the head and +y is where she looks; the shell is a dome A wide, L long and H high
    const A=.068, L=.074, H=.05, geo=new THREE.SphereGeometry(1,22,12,0,Math.PI*2,0,Math.PI/2); geo.scale(A,H,L);
    const shell=new THREE.Mesh(geo,m('ladybug')); shell.rotation.x=Math.PI/2; hull(shell,.008); b.add(shell);
    const on=(x,y)=>{ const z=H*Math.sqrt(Math.max(0,1-(x/A)**2-(y/L)**2)); return [V(x,y,z),V(x/A/A,y/L/L,z/H/H).normalize()]; };
    const seam=[]; for(let k=0;k<=10;k++){ const y=L*.92*Math.cos(.12+k/10*(Math.PI-.24)); seam.push(on(0,y)[0].add(V(0,0,.001))); }
    b.add(tube(seam,.0045,m('patch'),0,20,5,false));
    for(const [x,y,r] of [[.03,.024,.012],[.044,-.014,.011],[.02,-.046,.01],[-.03,.024,.012],[-.044,-.014,.011],[-.02,-.046,.01]]){ const [ps,nr]=on(x,y);
      const d=dot(r,m('patch'),0,[1,1,.3],10,6); d.position.copy(ps); d.quaternion.setFromUnitVectors(V(0,0,1),nr); b.add(d); }
    const head=dot(.034,m('patch'),.007,[1,.8,.75],14,10); head.position.set(0,.074,.008); b.add(head);
    for(const s of [-1,1]){ const e=dot(.0115,m('eye'),0,[1,1,.7],10,6); e.position.set(s*.015,.09,.022); b.add(e);
      const pu=dot(.006,m('pupil'),0,[1,1,.6],8,6); pu.position.set(s*.016,.096,.028); b.add(pu);
      b.add(tube([V(s*.01,.094,.026),V(s*.018,.116,.042),V(s*.032,.13,.04)],.0035,m('patch'),0,10,4,false));
      const tp=dot(.0065,m('patch')); tp.position.set(s*.032,.13,.04); b.add(tp);
      for(const [y,dy] of [[.03,.016],[0,0],[-.03,-.016]]) b.add(rod(V(s*.055,y,.004),V(s*.082,y+dy,-.008),.0045,m('patch'),0,5)); } }
  else if(id==='sweatband'){ // a stretchy band hugging the top of the head, tipped back round the head's centre so it sits on
    // the forehead above the eyes and lower behind; its two edges follow the head's curve (hats go on top)
    const tilt=new THREE.Group(); tilt.rotation.x=-.42; g.add(tilt);
    const y=.215, hh=.075, rr=v=>Math.sqrt(HEAD_R*HEAD_R-v*v)+.016, band=new THREE.Group(); band.position.y=y; tilt.add(band);
    // towelling: fine ribs running across the band
    const ribbed=geo=>{ const p=geo.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i), z=p.getZ(i), e=1-Math.abs(p.getY(i))/(hh/2), k=1+.01*e*Math.cos(Math.atan2(x,z)*48);
      p.setX(i,x*k); p.setZ(i,z*k); } geo.computeVertexNormals(); return geo; };
    band.add(new THREE.Mesh(ribbed(new THREE.CylinderGeometry(rr(y+hh/2),rr(y-hh/2),hh,192,4,true)),m('sweat')));
    band.add(new THREE.Mesh(new THREE.CylinderGeometry(rr(y+.013)+.006,rr(y-.013)+.006,.026,72,1,true),m('sweatStripe')));
    // rolled hems along both edges
    for(const e of [-hh/2,hh/2]){ const r=ring(rr(y+e),.0085,m('sweat'),.006,6,56); r.rotation.x=Math.PI/2; r.position.y=e; band.add(r); }
    // a little heart stitched on the front, off to the left
    const a=-.55, hy=.025, hr=rr(y+hy)+.009, ht=new THREE.Mesh(new THREE.ShapeGeometry(SHAPE_HEART(),10),m('sweatStripe'));
    ht.scale.setScalar(.0095); ht.position.set(Math.sin(a)*hr,hy,Math.cos(a)*hr); ht.rotation.set(-.17,a,0,'YXZ'); band.add(ht); }
  else if(id==='daisies'){ // a daisy chain worn like a necklace: a green stem round the neck where the scarf sits, with five
    // big daisies along the front (the middle one biggest, like the sticker) and leaves between them
    const R=.335, rg=new THREE.Group(); rg.position.set(0,-.1,-.07); rg.rotation.x=-.93; rg.scale.x=.92; g.add(rg);
    rg.add(new THREE.Mesh(new THREE.TorusGeometry(R,.011,6,56),m('leaf')),new THREE.Mesh(new THREE.TorusGeometry(R,.017,6,56),lineMat));
    // a flower on the ring at angle a (the front is -pi/2), facing out from the head and a little forward
    const at=(a,lift)=>{ const f=new THREE.Group(), wv=V(); f.position.set(Math.cos(a)*(R+lift),Math.sin(a)*(R+lift),0); rg.add(f);
      f.getWorldPosition(wv); f.lookAt(wv.clone().add(wv.clone().setY(wv.y*.3).normalize().add(V(0,.25,.6)))); return f; };
    for(let j=-2;j<=2;j++){ const a=-Math.PI/2+j*.37, f=at(a,.03), s=j?1.4:1.65; f.scale.setScalar(s);
      for(let q=0;q<9;q++){ const pg=new THREE.Group(); pg.rotation.z=q/9*Math.PI*2+j; f.add(pg);
        const pt=dot(.1,m('daisy'),.0035,[.1,.24,.07],8,5); pt.position.set(0,.026,.004); pt.rotation.x=.16; pg.add(pt); }
      const c=dot(.017,m('crown'),.004,[1,1,.65],10,8); c.position.z=.012; f.add(c);
      // a pair of leaves on the stem between this daisy and the next
      if(j<2) for(const sd of [-1,1]){ const lf=at(a+.185,.014), l=dot(.1,m('leaf'),.0035,[.1,.26,.06],8,5);
        l.position.set(0,.014*sd,.002); l.rotation.z=sd>0?.5:Math.PI-.5; lf.add(l); } } }
  else if(id==='bandana'){ // a spotted neckerchief: a roll round the bottom of the head (like the scarf), knotted at the back,
    // and a draped triangle in front
    const R=.33, rg=new THREE.Group(); rg.position.set(0,-.1,-.07); rg.rotation.x=-.93; rg.scale.x=.92; g.add(rg);
    rg.add(new THREE.Mesh(new THREE.TorusGeometry(R,.038,10,40),m('bandana')),new THREE.Mesh(new THREE.TorusGeometry(R,.05,8,40),lineMat));
    // the cloth: a thin slab shaped into a triangle and bent round the chest, with a soft fold down the middle
    const cg=new THREE.BoxGeometry(1,1,1,10,10,1), cp=cg.attributes.position, bend=(X,v)=>-X*X*1.5-.012*v*Math.cos(X/(.15*(1-v)+.02)*Math.PI*.5);
    const hwOf=v=>.15*Math.pow(1-v,.85)+.012;
    for(let i=0;i<cp.count;i++){ const v=.5-cp.getY(i), X=cp.getX(i)*2*hwOf(v); cp.setXYZ(i,X,-v*.2,cp.getZ(i)*.024+bend(X,v)); }
    cg.computeVertexNormals();
    const t=new THREE.Mesh(cg,m('bandana')); t.position.set(0,-.268,.212); t.rotation.x=-.35; hull(t,.009); g.add(t);
    for(const [x,v] of [[-.07,.16],[.07,.16],[0,.33],[-.04,.55],[.04,.55],[0,.76]]){ const X=x, dd=dot(.016,m('bandanaDot'),0,[1,1,.35],10,6);
      dd.position.set(X,-v*.2,.012+bend(X,v)); dd.rotation.y=-X*3; t.add(dd); }
    // the knot behind, with its two little ends
    const B=V(0,.097,-.335), kn=dot(.04,m('bandana'),.009,[1.15,.9,.8],14,10); kn.position.copy(B).add(V(0,0,-.03)); g.add(kn);
    for(const s of [-1,1]){ const e=dot(.1,m('bandana'),.008,[.3,.6,.13],12,8); e.position.copy(B).add(V(s*.045,-.045,-.035)); e.rotation.set(-.4,0,s*.7); g.add(e); } }
  else if(id==='goggles'){ // chunky round goggles: tapered leather cups with brass bezels and rivets, on a strap that hugs the head at eye height
    const lm=m('goggle'), bm=m('brass'), rad=.108, z=EZ+.012, hh=.058, rr=v=>Math.sqrt(HEAD_R*HEAD_R-v*v)+.012, th0=.31*Math.PI, arc=2*Math.PI-2*th0;
    const lens=MC.exLensBlue||(MC.exLensBlue=toon(C.lensBlue,{transparent:true,opacity:.55,depthWrite:false}));
    const sg=new THREE.Group(); sg.position.y=EY; g.add(sg);
    sg.add(new THREE.Mesh(new THREE.CylinderGeometry(rr(EY+hh/2),rr(EY-hh/2),hh,48,1,true,th0,arc),lm));
    for(const e of [-hh/2,hh/2]){ const r=new THREE.Mesh(new THREE.TorusGeometry(rr(EY+e),.006,5,48,arc),lineMat); r.rotation.set(Math.PI/2,0,th0-1.5*Math.PI);
      r.position.y=e; sg.add(r); }
    // a brass buckle on the strap, back on the left
    const ba=1.3*Math.PI, bp=V(Math.sin(ba)*(rr(EY)+.006),EY,Math.cos(ba)*(rr(EY)+.006)), bs=rrShape(.05,.074,.014);
    bs.holes.push(new THREE.Path(rrShape(.026,.05,.008).getPoints(6).reverse()));
    const bk=new THREE.Mesh(new THREE.ExtrudeGeometry(bs,{depth:.01,bevelEnabled:false,curveSegments:6}),bm); bk.geometry.translate(0,0,-.005); hull(bk,.006);
      bk.position.copy(bp); bk.lookAt(bp.clone().multiplyScalar(2)); g.add(bk);
    for(const s of [-1,1]){ const c=V(s*.14,EY,z);
      const cupG=new THREE.CylinderGeometry(rad+.03,.078,.15,30,1,true); cupG.rotateX(Math.PI/2); cupG.translate(c.x,c.y,c.z-.075);
      const hullG=new THREE.CylinderGeometry(rad+.038,.086,.15,30,1,true); hullG.rotateX(Math.PI/2); hullG.translate(c.x,c.y,c.z-.075);
      g.add(new THREE.Mesh(cupG,lm),new THREE.Mesh(hullG,lineMat));
      const lip=ring(rad+.012,.022,lm,.008,8,28); lip.position.set(c.x,c.y,c.z-.004); g.add(lip);
      const bz=ring(rad,.014,bm,.006,6,28); bz.position.set(c.x,c.y,c.z+.012); g.add(bz);
      const l=new THREE.Mesh(new THREE.CircleGeometry(rad,32),lens); l.position.set(c.x,c.y,c.z+.006); g.add(l);
      const gl=glintArc(rad*.68); gl.position.set(c.x,c.y,c.z+.01); g.add(gl);
      for(const a of [.75,2.4,3.9,5.5]){ const rv=dot(.0105,bm,.004,[1,1,.8],8,6); rv.position.set(c.x+Math.cos(a)*(rad+.024),c.y+Math.sin(a)*(rad+.024),c.z+.016); g.add(rv); }
      // a leather tab from the cup's outer side back to the strap
      const a0=V(s*(.14+rad+.03),EY,z-.03), a1=V(Math.sin(th0)*rr(EY)*s,EY,Math.cos(th0)*rr(EY)), len=a0.distanceTo(a1);
      const tab=new THREE.Mesh(new THREE.BoxGeometry(.016,hh,len+.02),lm); tab.position.copy(a0).add(a1).multiplyScalar(.5); tab.lookAt(a1);
        outlineBox(tab,.006,.016,hh,len+.02); g.add(tab); } }
  else if(id==='butterfly'){ // perched where the flower clip sits, wings tipped up a little as if it just landed
    const b=new THREE.Group(), bp=V(-.28,.24,.1).setLength(HEAD_R+.035); b.position.copy(bp); b.lookAt(bp.x*3,bp.y*3,bp.z*3+.3);
      b.scale.setScalar(1.4); g.add(b);
    // in b, +y runs along the body to the head and z is out of the head
    const bm=m('pupil'), ab=dot(.017,bm,.005,[1,2.5,1]), th=dot(.02,bm,.005,[1,1.15,1]), hd=dot(.016,bm,.005);
    ab.position.set(0,-.036,0); th.position.y=.01; hd.position.set(0,.043,.004); b.add(ab,th,hd);
    const fw=.13, hw=.105, F=fw*.12; // wing sizes; F: the wings' front face
    for(const s of [-1,1]){ b.add(tube([V(s*.006,.054,.01),V(s*.018,.086,.022),V(s*.036,.106,.018)],.0035,bm,.003,10,4,false));
      const tp=dot(.008,bm,.004); tp.position.set(s*.036,.106,.018); b.add(tp);
      const wg=new THREE.Group(); wg.position.set(s*.01,.004,.002); wg.rotation.y=-s*.5; wg.scale.x=s; b.add(wg);
      wg.userData.anim={r:[0,-s*.75,0],f:9,one:true,env:.45}; // flaps now and then, both wings together
      const wing=(mk,sc,mat,zz)=>{ const geo=new THREE.ExtrudeGeometry(mk(),{depth:.08,bevelEnabled:true,bevelThickness:.04,bevelSize:.03,bevelSegments:2,curveSegments:9});
        geo.translate(0,0,-.04); geo.scale(sc,sc,sc); const w=new THREE.Mesh(geo,m(mat)); w.position.z=zz; hull(w,.006); wg.add(w); return w; };
      const flat=(mk,k,sc,mat,ox=0,oy=0)=>{ const sh=new THREE.Shape(mk().getPoints(16).map(p=>p.multiplyScalar(k).add(new THREE.Vector2(ox,oy))));
        const pm=new THREE.Mesh(new THREE.ShapeGeometry(sh),m(mat)); pm.scale.setScalar(sc); return pm; };
      // forewing: pink with a deeper flush at the root, veins running out of it and two cream dots near the tip
      const fwM=wing(SHAPE_FOREWING,fw,'petalB',0), fp=flat(SHAPE_FOREWING,.58,fw,'wingDeep',.0,.0); fp.position.z=F+.0008; fwM.parent.add(fp);
      for(const [a,l] of [[.95,.42],[.62,.5],[.3,.44]]){ const vn=dot(.1,m('wingDeep'),0,[.045,l*fw*5,.02],6,4); vn.position.set(Math.cos(a)*fw*(.5+l*.5),Math.sin(a)*fw*(.5+l*.5),F+.0006);
        vn.rotation.z=a-Math.PI/2; wg.add(vn); }
      for(const [x,y,r] of [[.9,.62,.012],[.98,.38,.009]]){ const sp=dot(r,m('daisy'),0,[1,1,.3],8,6); sp.position.set(x*fw,y*fw,F+.001); wg.add(sp); }
      // hindwing: buttercup yellow with a pink eyespot
      wing(SHAPE_HINDWING,hw,'crown',-.004);
      const es=dot(.019,m('petalB'),0,[1,1,.3],10,6); es.position.set(.46*hw,-.5*hw,hw*.12-.004+.001); wg.add(es);
      const ec=dot(.008,m('daisy'),0,[1,1,.3],8,6); ec.position.set(.46*hw,-.5*hw,hw*.12-.004+.003); wg.add(ec); } }
  else if(id==='tash'){ // a handlebar: two smooth tapered lobes from a round knot, curling up at the tips, hugging the face
    const R=HEAD_R, Y=.018, surf=(x,y)=>Math.sqrt(Math.max(0,R*R-x*x-y*y));
    const lobe=[[0,.02],[.05,.006],[.1,-.006],[.15,-.004],[.183,.013],[.19,.035],[.176,.05],[.16,.046],[.157,.034]];
    const rad=t=>.01+.029*Math.pow(1-t,1.2), hullR=t=>rad(t)*1.22+.005;
    for(const sd of [-1,1]){ const pts=lobe.map(([x,y])=>{ const X=sd*x, Yy=Y+y; return V(X,Yy,surf(X,Yy)+.014); });
      const curve=new THREE.CatmullRomCurve3(pts,false,'centripetal');
      // smooth tubes (no fluting, so the outline stays clean) with round caps on the curled tips
      g.add(new THREE.Mesh(taper(curve,rad,0,0,0,48,12),m('tash')), new THREE.Mesh(taper(curve,hullR,0,0,0,48,12),lineMat));
      const tip=curve.getPointAt(1), cap=dot(rad(1),m('tash'),0,[1,1,1],10,8), capL=dot(hullR(1),lineMat,0,[1,1,1],10,8);
      cap.position.copy(tip); capL.position.copy(tip); g.add(cap,capL);
      // one lighter strand combed along the top of the lobe, like the sticker
      const hp=[]; for(let k=0;k<=10;k++){ const t=.07+k/10*.5, c=curve.getPointAt(t), n=c.clone().normalize();
        hp.push(c.addScaledVector(n,rad(t)*.62).add(V(0,rad(t)*.42,0))); }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hp),20,.0048,6,false),m('tashLight'))); }
    const knot=dot(.04,m('tash'),.01,[1.15,.85,.75],16,12); knot.position.set(0,Y+.018,surf(0,Y+.018)+.012); g.add(knot); }
  else if(id==='walrus'){ // a bushy mustache: one soft, scalloped pad, curved round the face
    const half=[[0,.15],[.3,.2],[.6,.13],[.8,-.04],[.79,-.22],[.64,-.3],[.52,-.21],[.38,-.32],[.24,-.22],[.11,-.32],[0,-.22]];
    const pts=[...half,...half.slice(1,-1).reverse().map(([x,y])=>[-x,y])].map(([x,y])=>new THREE.Vector2(x,y)), sh=new THREE.Shape();
    sh.moveTo(pts[0].x,pts[0].y); sh.splineThru([...pts.slice(1),pts[0]]);
    // sized and raised to sit between the eyes and the mouth, clear of every mouth (the wow/yawn 'o' tops out at y -.026)
    const geo=new THREE.ExtrudeGeometry(sh,{depth:.22,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2,curveSegments:24}), w=.18;
    geo.scale(w,w*.78,w); const pos=geo.getAttribute('position'); for(let i=0;i<pos.count;i++){ const x=pos.getX(i);
      pos.setZ(i,pos.getZ(i)-x*x*1.5); } geo.computeVertexNormals();
    const t=new THREE.Mesh(geo,m('tash')); t.position.set(0,.026,.322); t.rotation.x=-.22; outline(t,.008); g.add(t); }
  else if(id==='firefly'){ // a firefly friend hovering by the head: a little brown bug with a glowing tail, a soft halo,
    // clear wings and curled antennae
    const glow=MC.exFireGlow||(MC.exFireGlow=new THREE.MeshBasicMaterial({color:C.fireGlow}));
    const halo=MC.exFireHalo||(MC.exFireHalo=new THREE.MeshBasicMaterial({color:C.fireGlow,transparent:true,opacity:.25,depthWrite:false}));
    const f=new THREE.Group(); f.position.set(.37,.17,.15); f.rotation.set(.15,-.85,.12); f.scale.setScalar(1.7); g.add(f);
    f.userData.anim={p:[.012,.018,.008],r:[.08,.1,.06],f:2.1}; // hovers
    f.add(dot(.022,m('firefly'),.006,[1,.9,1.15],12,8));
    const hd=dot(.017,m('firefly'),.006,[1,1,1],12,8); hd.position.set(0,.004,.03); f.add(hd);
    for(const sd of [-1,1]){ const ey=dot(.006,m('daisy'),0,[1,1,1],8,6); ey.position.set(sd*.009,.01,.042); f.add(ey);
      const ant=new THREE.CatmullRomCurve3([V(sd*.006,.016,.036),V(sd*.016,.04,.05),V(sd*.026,.05,.066)]);
      f.add(new THREE.Mesh(new THREE.TubeGeometry(ant,8,.0026,5,false),lineMat)); const tip=dot(.005,lineMat); tip.position.set(sd*.026,.05,.066); f.add(tip);
      const wp=new THREE.Group(); wp.position.set(sd*.024,.024,-.012); wp.rotation.set(-.2,sd*.5,sd*.35); wp.userData.anim={r:[0,0,sd*.35],f:28}; f.add(wp); // buzzing wings
      const w=dot(.1,glass(),0,[.2,.025,.34],12,6); wp.add(w);
      const wl=dot(.1,lineMat,0,[.215,.02,.355],12,6); wl.position.y=-.003; wp.add(wl); }
    const tail=dot(.026,glow,.006,[1,.95,1.5],14,10); tail.position.set(0,-.004,-.036); f.add(tail);
    const hl=new THREE.Mesh(sph(.075,16,12),halo); hl.position.set(0,-.004,-.036); hl.userData.anim={s:[.22,.22,.22],f:2.6}; f.add(hl); }
  else if(id==='pinwheel'){ // a pinwheel friend tucked behind the head like a pencil behind an ear: a wooden stick rising from
    // a little ribbon bow at the head, and a wheel of four curled pastel sails that spins in the breeze
    const top=V(.5,.13,-.01), low=V(.21,-.17,-.14), dir=V().subVectors(top,low).normalize();
    // where the stick comes out of the head: the point on the line at the head's radius
    const b0=low.dot(dir), into=low.clone().addScaledVector(dir,-b0+Math.sqrt(b0*b0-low.lengthSq()+HEAD_R*HEAD_R));
    g.add(rod(low,top,.011,m('stem'),.006,10));
    const bow=hBow(.058,m('heartFrame'),m('heartFrame'),.006); bow.position.copy(into).addScaledVector(into.clone().normalize(),.012);
    bow.lookAt(bow.position.clone().multiplyScalar(2)); bow.rotateZ(-.7); g.add(bow);
    const wheel=new THREE.Group(); wheel.position.copy(top).add(V(0,0,.028)); wheel.rotation.y=-.35; g.add(wheel);
    const spin=new THREE.Group(); spin.userData.anim={spin:[0,0,-3.2],gust:.55,gf:.45}; wheel.add(spin);
    const cols=['turnCap','heartFrame','starFrame','glass'];
    for(let k=0;k<4;k++){ const sh=new THREE.Shape(); sh.moveTo(.012,-.004); sh.lineTo(.165,-.004); sh.quadraticCurveTo(.175,.1,.115,.15); sh.quadraticCurveTo(.06,.075,.012,-.004);
      const geo=new THREE.ExtrudeGeometry(sh,{depth:.006,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelSegments:1,curveSegments:10});
      // curl the free corner toward the viewer, as a folded paper sail does
      hWarp(geo,v=>{ const k2=Math.max(0,v.y/.15), r=Math.min(1,Math.hypot(v.x,v.y)/.17); v.z+=.06*k2*k2*r; });
      const bl=new THREE.Mesh(geo,m(cols[k])); bl.rotation.z=k*Math.PI/2; hHull(bl,.006); spin.add(bl); }
    const hub=dot(.024,m('brass'),.006,[1,1,.75],12,8); hub.position.z=.016; spin.add(hub);
    const pin=dot(.011,m('daisy'),0,[1,1,.6],8,6); pin.position.z=.032; spin.add(pin); }
  else if(id==='medal'){ // a finisher's medal: a flat ribbon with a pale stripe round the neck where the scarf sits, two ends
    // crossing into a V under the chin, and a gold medal with a raised star hanging from them, tipped up to be seen from above
    const R=.335, rg=new THREE.Group(); rg.position.set(0,-.1,-.07); rg.rotation.x=-.93; rg.scale.x=.92; g.add(rg);
    const flat=(r,tb,mat,z=0,sz=.5)=>{ const t=new THREE.Mesh(new THREE.TorusGeometry(r,tb,6,56),mat); t.scale.z=sz; t.position.z=z; rg.add(t); return t; };
    flat(R,.044,m('ribbon')); flat(R,.055,lineMat,0,.52); flat(R,.015,m('ribbonStripe'),.016,.6);
    rg.updateMatrixWorld(true);
    const md=V(0,-.39,.295), top=md.clone().add(V(0,.09,-.035)), wid=.07, th=.016;
    for(const s of [-1,1]){ const a=rg.localToWorld(V(Math.cos(-Math.PI/2+s*.42)*R,Math.sin(-Math.PI/2+s*.42)*R,0));
      const mid=a.clone().lerp(top,.5).add(V(0,0,.02)), cv=new THREE.CatmullRomCurve3([a,mid,top.clone().add(V(-s*.012,0,0))]), side=V(1,0,-s*.5).normalize();
      g.add(new THREE.Mesh(strip(cv,wid,th,10,side),m('ribbon')),new THREE.Mesh(strip(cv,wid+.016,th+.014,10,side),lineMat));
      g.add(new THREE.Mesh(strip(cv,wid*.3,th+.006,10,side),m('ribbonStripe'))); }
    // the medal, facing forward and up
    const mg=new THREE.Group(); mg.position.copy(md); mg.rotation.x=-.6; g.add(mg);
    const disc=new THREE.Mesh(new THREE.CylinderGeometry(.088,.088,.026,32),m('crown')); disc.rotation.x=Math.PI/2; mg.add(disc);
    mg.add(ring(.088,.013,m('brass'),.008,6,40));
    const star=new THREE.Mesh(new THREE.ExtrudeGeometry(SHAPE_STAR(),{depth:.25,bevelEnabled:true,bevelThickness:.08,bevelSize:.06,bevelSegments:1}),m('chef'));
    star.scale.set(.056,.056,.056); star.position.z=.011; hull(star,.006); mg.add(star);
    const loop=ring(.022,.007,m('brass'),.005,6,16); loop.position.set(0,.102,0); loop.rotation.y=Math.PI/2; mg.add(loop); }
  else if(id==='key'){ // a key necklace: a round cord round the neck where the scarf sits, its two sides meeting in a V under the
    // chin at a brass ring, and a golden garden key (the board's key, with its pink gem) hanging from it, tipped up to be seen from above
    const R=.335, rg=new THREE.Group(); rg.position.set(0,-.1,-.07); rg.rotation.x=-.93; rg.scale.x=.92; g.add(rg);
    rg.add(new THREE.Mesh(new THREE.TorusGeometry(R,.012,6,56),m('cord')),new THREE.Mesh(new THREE.TorusGeometry(R,.019,6,56),lineMat));
    rg.updateMatrixWorld(true);
    const md=V(0,-.4,.3), top=md.clone().add(V(0,.075,-.03));
    for(const s of [-1,1]){ const a=rg.localToWorld(V(Math.cos(-Math.PI/2+s*.36)*R,Math.sin(-Math.PI/2+s*.36)*R,0));
      g.add(tube([a,a.clone().lerp(top,.5).add(V(0,0,.015)),top.clone().add(V(s*.008,.006,0))],.012,m('cord'),.007,10,6,false)); }
    const jr=ring(.02,.007,m('brass'),.005,6,16); jr.position.copy(top); jr.rotation.set(-.6,Math.PI/2,0); g.add(jr);
    // the key, facing forward and up: a round bow with the gem, a shaft and two teeth
    const kg=new THREE.Group(); kg.position.copy(md); kg.rotation.x=-.6; g.add(kg);
    kg.add(ring(.042,.016,m('key'),.007,8,28));
    const gem=dot(.024,m('keyGem'),.005,[1,1,.6],12,8); kg.add(gem);
    kg.add(rod(V(0,-.058,0),V(0,-.17,0),.014,m('key'),.007));
    for(const [y,w] of [[-.162,.05],[-.128,.038]]){ const t=new THREE.Mesh(new THREE.BoxGeometry(w,.022,.022),m('key')); t.position.set(w/2+.008,y,0); hull(t,.006); kg.add(t); } }
  else if(id==='pearls'){ // a string of pearls round the neck where the scarf sits, and a bigger drop pearl at the front
    const R=.345, N=30, rg=new THREE.Group(); rg.position.set(0,-.1,-.07); rg.rotation.x=-.93; rg.scale.x=.92; g.add(rg);
    rg.add(new THREE.Mesh(new THREE.TorusGeometry(R,.006,4,56),lineMat));
    for(let k=0;k<N;k++){ const a=-Math.PI/2+(k+.5)/N*Math.PI*2, p=dot(.028,m('pearl'),.007,[1,1,1],12,8); p.position.set(Math.cos(a)*R,Math.sin(a)*R,0); p.scale.x/=.92; rg.add(p); }
    rg.updateMatrixWorld(true); const fr=rg.localToWorld(V(0,-R,0));
    const cl=dot(.016,m('brass'),.006,[1,1,1],10,8); cl.position.copy(fr).add(V(0,-.032,.012)); g.add(cl);
    const dp=dot(.046,m('pearl'),.008,[.92,1.08,.92],16,12); dp.position.copy(fr).add(V(0,-.078,.026)); g.add(dp);
    const sh=dot(.012,glint,0,[1.4,.8,.3],10,6); sh.position.copy(dp.position).add(V(-.017,.02,.038)); sh.rotation.z=.6; g.add(sh); }
  else if(id==='bubble'){ // blowing a bubble-gum bubble: a round bubble from the mouth with a shine, that swells and shrinks
    const b=new THREE.Group(); b.position.set(0,-.072,.335); b.userData.anim={s:[.12,.12,.1],f:1.6}; g.add(b);
    const bub=dot(.1,m('gum'),.011,[1,.96,.92],22,16); bub.position.z=.085; b.add(bub);
    b.add(ring(.022,.011,m('gum'),.006,8,20)); // puckered at the lips
    const ga=new THREE.Mesh(new THREE.TorusGeometry(.064,.008,4,14,1.1),glint); ga.position.z=.153; ga.rotation.z=1.9; ga.scale.z=.3; b.add(ga);
    const gd=dot(.011,glint,0,[1,1,.3],8,6); gd.position.set(-.07,-.006,.15); b.add(gd); }
  else if(id==='earrings'){ // star earrings dangling from little gold studs at the sides of the head, swinging as the worm moves
    for(const s of [-1,1]){ const sp=V(s,.02,.06).normalize().multiplyScalar(HEAD_R+.006);
      const st=dot(.024,m('brass'),.007,[1,1,1],10,8); st.position.copy(sp); g.add(st);
      const pv=new THREE.Group(); pv.position.copy(sp).add(V(s*.012,-.012,0)); pv.userData.anim={r:[.22,0,.1],f:2.1,ph:s,env:.5}; g.add(pv);
      const lp=ring(.021,.0065,m('brass'),.004,6,16); lp.position.y=-.02; lp.rotation.y=Math.PI/2; pv.add(lp);
      const sg=new THREE.ExtrudeGeometry(SHAPE_STAR(),{depth:.32,bevelEnabled:true,bevelThickness:.12,bevelSize:.1,bevelSegments:2,curveSegments:2});
      sg.translate(0,0,-.16); const star=new THREE.Mesh(sg,m('earStar')); star.scale.setScalar(.1); star.position.y=-.125; star.rotation.y=s*.75; hull(star,.006); pv.add(star); } }
  else if(id==='plaster'){ // two sticking plasters crossed over a bump on the side of the forehead, hugging the head's curve
    const c=V(.3,.17,.06).normalize(), u0=V(0,1,0).cross(c).normalize(), v0=c.clone().cross(u0);
    // a box L long and W wide along direction th, wrapped onto the head from height z0 to z0+T above its surface
    const wrap=(th,L,W,T,z0,mat)=>{ const geo=new THREE.BoxGeometry(L,W,T,14,3,1), p=geo.attributes.position, U=u0.clone().multiplyScalar(Math.cos(th)).addScaledVector(v0,Math.sin(th)),
      W2=c.clone().cross(U), q=V();
      for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i), z=p.getZ(i)+T/2; q.copy(c).multiplyScalar(HEAD_R).addScaledVector(U,x).addScaledVector(W2,y).setLength(HEAD_R+z0+z);
        p.setXYZ(i,q.x,q.y,q.z); }
      geo.computeVertexNormals(); return new THREE.Mesh(geo,mat); };
    for(const [k,th] of [[0,.75],[1,-.75]]){ const lift=k*.009;
      g.add(wrap(th,.18,.05,.007,.003+lift,m('plaster')),wrap(th,.192,.062,.014,lift,lineMat),wrap(th,.056,.05,.004,.009+lift,m('plasterPad')));
      for(const x of [-.07,-.05,.05,.07]){ const U=u0.clone().multiplyScalar(Math.cos(th)).addScaledVector(v0,Math.sin(th)), d=dot(.005,m('stitch'),0,[1,1,.4],6,4);
        d.position.copy(c).multiplyScalar(HEAD_R).addScaledVector(U,x).setLength(HEAD_R+.0115+lift); d.lookAt(d.position.clone().multiplyScalar(2)); g.add(d); } } }
  else if(id==='beebuddy'){ // a bee friend hovering by the side of the head: a round striped body with a happy face, rosy cheeks,
    // curly antennae and clear wings buzzing on its back. It bobs about
    const b=new THREE.Group(); b.position.set(.42,.2,.14); b.rotation.set(.12,-.8,.08); b.scale.setScalar(1.55); g.add(b);
    b.userData.anim={p:[.01,.016,.008],r:[.1,.12,.08],f:2.6}; // bobs and turns a little
    // the body: a fat ellipsoid A wide, H high and L long (z forward), two dark stripes hugging it
    const A=.05, H=.047, L=.058, body=dot(.05,m('bee'),.006,[1,H/A,L/A],18,14); b.add(body);
    for(const z of [-.006,-.032]){ const k=Math.sqrt(1-(z/L)**2), s=new THREE.Mesh(new THREE.TorusGeometry(1,.16,6,28),m('pupil'));
      s.scale.set(A*k+.001,H*k+.001,.05); s.position.z=z; b.add(s); }
    const tail=dot(.012,m('pupil'),.004,[1,1,1.3],8,6); tail.position.z=-L-.004; b.add(tail);
    // the face, on the front of the body: two big eyes with glints, cheeks and a little smile
    const on=(x,y)=>{ const z=L*Math.sqrt(Math.max(0,1-(x/A)**2-(y/H)**2)); return [V(x,y,z),V(x/A/A,y/H/H,z/L/L).normalize()]; };
    for(const s of [-1,1]){ const [ep,en]=on(s*.019,.008), e=dot(.012,m('pupil'),0,[1,1.15,.5],10,8); e.position.copy(ep); e.quaternion.setFromUnitVectors(V(0,0,1),en); b.add(e);
      const gl=dot(.0045,glint,0,[1,1,.5],6,4); gl.position.copy(ep).add(V(-.003,.005,.004)); b.add(gl);
      const [cp,cn]=on(s*.033,-.012), ck=dot(.008,m('cheek'),0,[1.2,.8,.3],8,6); ck.position.copy(cp); ck.quaternion.setFromUnitVectors(V(0,0,1),cn); b.add(ck);
      // antennae: thin curls from the top of the head with round tips
      b.add(tube([V(s*.012,.04,.035),V(s*.022,.07,.046),V(s*.038,.083,.04)],.0032,m('pupil'),0,10,4,false));
      const tp=dot(.008,m('pupil')); tp.position.set(s*.038,.083,.04); b.add(tp);
      // a wing on the back, tipped up and out, buzzing
      const wp=new THREE.Group(); wp.position.set(s*.016,.04,-.012); wp.rotation.set(-.35,s*.35,s*.55); wp.userData.anim={r:[0,0,s*.4],f:30,ph:s}; b.add(wp);
      const w=dot(.1,glass(),0,[.26,.03,.4],14,6); w.position.set(s*.018,.004,-.02); wp.add(w);
      const wl=dot(.1,lineMat,0,[.275,.024,.415],14,6); wl.position.set(s*.018,0,-.02); wp.add(wl); }
    const sm=new THREE.Mesh(new THREE.TorusGeometry(.008,.0022,4,10,Math.PI),m('pupil')), [mp,mn]=on(0,-.012);
    sm.position.copy(mp).addScaledVector(mn,.001); sm.quaternion.setFromUnitVectors(V(0,0,1),mn); sm.rotateZ(Math.PI); b.add(sm); }
  else if(id==='snorkel'){ // a snorkel and mask: one wide oval lens over both eyes in a soft rubber cup that meets the face, a strap
    // round the head, and a tube from a mouthpiece round under the cheek and up the side of the head, with a pale cap on top
    const sk=m('snorkel'), cy=EY+.012, Z0=EZ+.02, RX=.255, RY=.13, bow=1.25;
    const lens=MC.exLensBlue||(MC.exLensBlue=toon(C.lensBlue,{transparent:true,opacity:.55,depthWrite:false}));
    // the cup: an open oval band from the frame back to the face, its back edge laid on the head's surface
    const cup=(grow,mat)=>{ const geo=new THREE.CylinderGeometry(1,.92,1,48,1,true), p=geo.attributes.position;
      for(let i=0;i<p.count;i++){ const y=p.getY(i), x=p.getX(i)*(RX+grow), yy=-p.getZ(i)*(RY+grow)+cy;
        const z=y>0?Z0-bow*x*x-.012:Math.sqrt(Math.max(0,HEAD_R*HEAD_R-x*x*.9-(yy)**2))-.012; p.setXYZ(i,x,yy,z); }
      geo.computeVertexNormals(); return new THREE.Mesh(geo,mat); };
    g.add(cup(0,sk),cup(.012,lineMat));
    // the frame: an oval ring at the front, bent round to follow the face
    const fr=new THREE.Shape(); fr.absellipse(0,0,RX+.012,RY+.012,0,hTAU,false); const hl=new THREE.Path(); hl.absellipse(0,0,RX-.026,RY-.026,0,hTAU,true); fr.holes.push(hl);
    const fg=new THREE.ExtrudeGeometry(fr,{depth:.02,bevelEnabled:true,bevelThickness:.008,bevelSize:.006,bevelSegments:2,curveSegments:40});
    hWarp(fg,v=>v.set(v.x,v.y+cy,v.z+Z0-.02-bow*v.x*v.x)); const frame=new THREE.Mesh(fg,sk); hull(frame,.008); g.add(frame);
    const lg=new THREE.ShapeGeometry((()=>{ const s=new THREE.Shape(); s.absellipse(0,0,RX-.02,RY-.02,0,hTAU,false); return s; })(),40);
    hWarp(lg,v=>v.set(v.x,v.y+cy,v.z+Z0-.005-bow*v.x*v.x)); g.add(new THREE.Mesh(lg,lens));
    const gl=glintArc(.085); gl.position.set(-.1,cy+.005,Z0-.005-bow*.01+.004); gl.scale.set(1,.8,1); g.add(gl);
    // the strap, hugging the head at eye height from one side of the cup round the back to the other
    const hh=.05, rr=v=>Math.sqrt(HEAD_R*HEAD_R-v*v)+.012, th0=.26*Math.PI, arc=2*Math.PI-2*th0, sg=new THREE.Group(); sg.position.y=cy; g.add(sg);
    sg.add(new THREE.Mesh(new THREE.CylinderGeometry(rr(cy+hh/2),rr(cy-hh/2),hh,48,1,true,th0,arc),sk));
    for(const e of [-hh/2,hh/2]){ const r=new THREE.Mesh(new THREE.TorusGeometry(rr(cy+e),.006,5,48,arc),lineMat); r.rotation.set(Math.PI/2,0,th0-1.5*Math.PI); r.position.y=e; sg.add(r); }
    // the tube: a mouthpiece at the lips, then round under the left cheek and up the side of the head, clipped to the strap
    const mp=dot(.034,sk,.008,[1.25,.8,.7],14,10); mp.position.set(0,-.072,.34); g.add(mp);
    const tp=[V(.02,-.074,.35),V(.13,-.13,.32),V(.27,-.14,.21),V(.37,-.05,.1),V(.415,.12,.04),V(.425,.33,-.01),V(.41,.48,-.03)];
    g.add(tube(tp,.026,sk,.008,60,10,false));
    g.add(rod(V(.3,cy,.04),V(.415,cy,.04),.017,sk,.007,10));
    const capG=new THREE.CylinderGeometry(.03,.034,.06,16), cap=new THREE.Mesh(capG,m('chef')); cap.position.copy(tp[6]); cap.quaternion.setFromUnitVectors(V(0,1,0),V().subVectors(tp[6],tp[5]).normalize());
    hull(cap,.008); g.add(cap); const ct=dot(.03,m('chef'),.008,[1,.5,1],12,8); ct.position.copy(tp[6]).addScaledVector(V().subVectors(tp[6],tp[5]).normalize(),.03); g.add(ct); }
  else if(id==='blower'){ // a party blower at the lips: a striped paper horn that lies rolled up in a coil, and now and then
    // unrolls straight out with a toot and curls back (each link of the paper turns a little, the tip last)
    // it points straight out of the mouth (a touch to one side and down, so it reads from the front) and the coil rolls down under it
    const mp=new THREE.Group(); mp.position.set(.03,-.072,.335); mp.rotation.set(.06,.24,0); g.add(mp);
    mp.add(rod(V(0,0,-.005),V(0,0,.06),.02,m('blowMouth'),.007,12));
    const N=14, Lk=.042; let at=new THREE.Group(); at.position.z=.06; mp.add(at);
    for(let i=0;i<N;i++){ const k=new THREE.Group(), t=i/(N-1), curl=.2+.42*t, open=-.012;
      k.position.z=i?Lk:0; k.rotation.x=curl; k.userData.anim={r:[open-curl,0,0],blow:[4.6,1.1],ph:-i*.03}; at.add(k);
      const bd=dot(.1,m(i%2?'blowB':'blowA'),.007,[.36-.08*t,.13,Lk*7],14,8); bd.position.z=Lk*.5; k.add(bd); at=k; }
    const tip=dot(.02,m(N%2?'blowB':'blowA'),.007,[1.4,.6,1],10,8); tip.position.z=Lk; at.add(tip); }
  return g; }
function dressExtra(g){ const slot=g&&g.userData.accSlot; if(!slot) return; slot.clear(); const id=extraOn(); if(id==='none') return;
  const k=id+'|'+tintOf(id); if(!extraProto[k]) extraProto[k]=tinted(id,buildExtra(id)); slot.add(wearAdd(extraProto[k].clone())); }

// ---------- wear motion ----------
// A few hats and extras have a part that moves (the pinwheel spins, the butterfly flaps, the bee's antennae bob). The part
// carries userData.anim, read every frame by wearTick round the pose it was built in:
//   r:[x,y,z] swing (radians) and p:[x,y,z] sway (units), each axis a little out of step; f: speed (rad/s); ph: phase;
//   one: swing to one side only; env: a slow swell (rad/s) so it rests now and then; s:[x,y,z] a scale pulse;
//   spin:[x,y,z] (rad/s) with gust (0-1, how much the speed breathes) and gf (its speed); drip:[fall, speed]: falls and fades, again;
//   blow:[period, hold] (s): instead of a sine, r goes all the way out once a period, holds and comes back (the party blower)
//   blink:[period, ph]: scale.y goes from its rest to 1 for a quick blink once a period, now and then twice (the owl's lids)
//   flick:[period, lit]: shown while lit (1) or hidden (0) at rest, flipped for a few quick stutters once a period (the bulb)
// Only parts of a worn clone in a scene move: a handful of transforms a frame. Reduced motion keeps them still.
const wearMoving=new Set();
// a blink: 0 open, 1 shut, a quick one once every period seconds and every third time a second one just after
function blinkAt(t,[period]){ const s=((t%period)+period)%period, tri=x=>x<0||x>.18?0:1-Math.abs(x-.09)/.09;
  return Math.min(1,tri(s)+(Math.floor(t/period)%3===1?tri(s-.3):0)); }
// a flicker: false for a few short stutters at the start of every period seconds
const flickOff=(t,[period])=>{ const s=((t%period)+period)%period; return s<.07||(s>.14&&s<.19)||(s>.3&&s<.38)||(s>.55&&s<.58); };
// a puff: 0 at rest, eases up to 1, holds for hold seconds and eases back, once every period seconds
function blowAt(t,[period,hold]){ const s=((t%period)+period)%period, e=x=>x*x*(3-2*x);
  return s<.22?e(s/.22):s<.22+hold?1:s<.6+hold?1-e((s-.22-hold)/.38):0; }
function wearAdd(root){ root.userData.worn=true; root.traverse(o=>{ if(o.userData.anim) wearMoving.add(o); }); return root; }
function wearTick(t){ if(!wearMoving.size) return;
  for(const o of wearMoving){ let r=o; while(r.parent) r=r.parent;
    if(r.userData.worn){ wearMoving.delete(o); continue; } // taken off: its clone is no longer on a head
    if(!r.isScene) continue;
    const a=o.userData.anim, b=o.userData.b0||(o.userData.b0=[o.position.toArray(),[o.rotation.x,o.rotation.y,o.rotation.z],o.scale.toArray()]);
    o.position.fromArray(b[0]); o.rotation.set(b[1][0],b[1][1],b[1][2]); o.scale.fromArray(b[2]); if(a.flick) o.visible=!!a.flick[1];
    if(reduceMotion) continue;
    if(a.blink) o.scale.y=b[2][1]+(1-b[2][1])*blinkAt(t+a.blink[1],a.blink);
    if(a.flick&&flickOff(t,a.flick)) o.visible=!a.flick[1];
    const f=a.f||1, ph=a.ph||0, env=a.env?Math.pow(.5+.5*Math.sin(t*a.env+ph*1.3),2):1;
    const pu=a.blow?blowAt(t+ph,a.blow):0, w=k=>{ if(a.blow) return pu; const x=Math.sin(t*f+ph+k*1.7); return (a.one?.5+.5*x:x)*env; };
    if(a.r){ o.rotation.x+=a.r[0]*w(0); o.rotation.y+=a.r[1]*w(1); o.rotation.z+=a.r[2]*w(2); }
    if(a.p){ o.position.x+=a.p[0]*w(0); o.position.y+=a.p[1]*w(1); o.position.z+=a.p[2]*w(2); }
    if(a.s){ const x=Math.sin(t*f+ph); o.scale.x*=1+a.s[0]*x; o.scale.y*=1+a.s[1]*x; o.scale.z*=1+a.s[2]*x; }
    if(a.spin){ const g=a.gust||0, gf=a.gf||1, k=t+(g?-g/gf*Math.cos(t*gf+ph):0);
      o.rotation.x+=a.spin[0]*k; o.rotation.y+=a.spin[1]*k; o.rotation.z+=a.spin[2]*k; }
    if(a.drip){ const u=((t*a.drip[1]+ph)%1+1)%1; o.position.y-=u*a.drip[0]; o.scale.multiplyScalar(u<.15?u/.15:u>.75?(1-u)/.25:1); } } }
// ---------- hats: models, built once per hat and colour option and cloned onto the head ----------
// Each hat is built from the small helpers below (lathes, tubes, leaves, drops, outline hulls), then baked: hBake merges
// its meshes into one per material, so a detailed hat costs only a few draw calls. A part with userData.anim ("wear motion" in extras.js) is baked on its
// own and kept as a child, so it can move.
const hatProto={};
const hV2=(x,y)=>new THREE.Vector2(x,y), hV3=(x,y,z)=>new THREE.Vector3(x,y,z), hTAU=Math.PI*2;
// normals averaged over vertices that share a position (seams, poles, hard rims), so an offset never cracks open
function hSmoothN(g){ const p=g.attributes.position, n=g.attributes.normal, acc=new Map(), out=new Float32Array(p.count*3);
  const key=k=>Math.round(p.getX(k)*2e3)+','+Math.round(p.getY(k)*2e3)+','+Math.round(p.getZ(k)*2e3);
  for(let k=0;k<p.count;k++){ const kk=key(k); let a=acc.get(kk); if(!a) acc.set(kk,a=[0,0,0]); a[0]+=n.getX(k); a[1]+=n.getY(k); a[2]+=n.getZ(k); }
  for(let k=0;k<p.count;k++){ const a=acc.get(key(k)), l=Math.hypot(a[0],a[1],a[2])||1; out[k*3]=a[0]/l; out[k*3+1]=a[1]/l; out[k*3+2]=a[2]/l; }
  return out; }
// moves every vertex through f(v) (a Vector3 changed in place), then recomputes smooth normals
function hWarp(g,f){ const p=g.attributes.position, v=hV3(0,0,0);
  for(let k=0;k<p.count;k++){ v.fromBufferAttribute(p,k); f(v,k); p.setXYZ(k,v.x,v.y,v.z); }
  g.computeVertexNormals(); g.setAttribute('normal',new THREE.BufferAttribute(hSmoothN(g),3)); return g; }
// an outline: the mesh's own shape pushed out along its normals by t, drawn in lineMat (back faces), as a child
function hHull(mesh,t=.01){ const g=mesh.geometry.clone(), p=g.attributes.position, n=hSmoothN(g), s=mesh.scale;
  for(let k=0;k<p.count;k++) p.setXYZ(k,p.getX(k)+n[k*3]*t/s.x,p.getY(k)+n[k*3+1]*t/s.y,p.getZ(k)+n[k*3+2]*t/s.z);
  const o=new THREE.Mesh(g,lineMat); mesh.add(o); return o; }
// a solid of revolution from [radius, y] pairs, listed anticlockwise round the solid's cross-section
const hLathe=(pts,seg,mat)=>new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x,y])=>hV2(x,y)),seg),mat);
// a tube through points; taper(t, centre) scales its radius along the way, post(v) warps it before the outline
function hTube(pts,r,mat,o={}){ const seg=o.seg||16, rs=o.rs||6, c=new THREE.CatmullRomCurve3(pts,!!o.closed), g=new THREE.TubeGeometry(c,seg,r,rs,!!o.closed);
  const p=g.attributes.position, v=hV3(0,0,0);
  if(o.taper) for(let k=0;k<p.count;k++){ const t=Math.floor(k/(rs+1))/seg, cp=c.getPointAt(Math.min(1,t)), f=o.taper(t,cp);
    v.fromBufferAttribute(p,k).sub(cp).multiplyScalar(f).add(cp); p.setXYZ(k,v.x,v.y,v.z); }
  if(o.post) for(let k=0;k<p.count;k++){ v.fromBufferAttribute(p,k); o.post(v); p.setXYZ(k,v.x,v.y,v.z); }
  g.computeVertexNormals(); const me=new THREE.Mesh(g,mat); if(o.line) hHull(me,o.line); return me; }
// a torus (or an arc of one) with a fatter torus behind it as its outline; hRing lays it flat at height y
function hTorus(R,r,mat,line,arc=hTAU,rs=8,ts=32){ const me=new THREE.Mesh(new THREE.TorusGeometry(R,r,rs,ts,arc),mat);
  if(line) me.add(new THREE.Mesh(new THREE.TorusGeometry(R,r+line,rs,ts,arc),lineMat)); return me; }
function hRing(R,r,mat,line,y=0,rs=8,ts=32){ const me=hTorus(R,r,mat,line,hTAU,rs,ts); me.rotation.x=Math.PI/2; me.position.y=y; return me; }
// a leaf or petal lying along +x (base at the origin, tip at L), W wide, edges cupped up; tip 1 is pointed, less is rounder
function hLeafGeo(L,W,o={}){ const th=o.th||.012, cup=o.cup||0, tip=o.tip||1, bend=o.bend||0;
  return hWarp(new THREE.SphereGeometry(1,o.ws||12,o.hs||5),v=>{ const u=v.x, s=Math.pow(Math.max(0,1-u*u),u<0?.55:tip), z=v.z*s, x=(u+1)/2*L;
    v.set(x,v.y*th*Math.max(.25,s)+cup*z*z+bend*x*x/L,z*W/2); }); }
// a drop, round at the bottom and pointed at the top (y up), radius r
function hDropGeo(r,seg=10){ const pts=[]; for(let i=0;i<=4;i++){ const a=i/4*Math.PI/2; pts.push(hV2(Math.sin(a)*r,-Math.cos(a)*r)); }
  for(let i=1;i<=4;i++){ const s=i/4; pts.push(hV2(r*Math.pow(1-s,1.4)*(1+.15*Math.sin(s*Math.PI)),s*1.5*r)); }
  return new THREE.LatheGeometry(pts,seg); }
// a fluffy pompom of radius r: a sphere with soft lumps
const hPomGeo=(r,ws=16,hs=12)=>hWarp(new THREE.SphereGeometry(1,ws,hs),v=>v.multiplyScalar(r*(1+.13*Math.sin(v.x*9+1)*Math.sin(v.y*9+2)*Math.sin(v.z*9+3))));
// a ribbon bow s big along x: two pinched loops, two notched tails and a knot
function hLoopGeo(s){ return hWarp(new THREE.SphereGeometry(1,12,8),v=>{ const t=(v.x+1)/2, k=.28+.72*Math.sin(Math.min(1,t*1.25)*Math.PI/2);
  v.set(t*2*s,v.y*k*.72*s,v.z*k*.42*s); }); }
function hTailGeo(s){ const sh=new THREE.Shape(), w=.2*s, L=s*1.05; sh.moveTo(-w,0); sh.lineTo(w,0); sh.lineTo(w*1.25,-L); sh.lineTo(0,-L+w*.9); sh.lineTo(-w*1.25,-L); sh.lineTo(-w,0);
  const g=new THREE.ExtrudeGeometry(sh,{depth:.12*s,bevelEnabled:true,bevelThickness:.05*s,bevelSize:.05*s,bevelSegments:1}); g.translate(0,0,-.06*s); return g; }
function hBow(s,loop,knot,line=.007){ const g=new THREE.Group();
  for(const sd of [-1,1]){ const l=new THREE.Mesh(hLoopGeo(s),loop); l.scale.x=sd; l.rotation.z=sd*.18; hHull(l,line); g.add(l);
    const t=new THREE.Mesh(hTailGeo(s),loop); t.position.set(sd*.12*s,-.15*s,-.05*s); t.rotation.z=sd*.45; hHull(t,line*.8); g.add(t); }
  const k=new THREE.Mesh(sph(Math.max(.01,.32*s),10,8),knot); k.scale.set(.95,1.1,.85); hHull(k,line); g.add(k); return g; }
// merges a finished hat's meshes into one mesh per material (transforms baked in), keeping the hat's own transform
function hBake(h){ h.updateMatrixWorld(true); const inv=h.matrixWorld.clone().invert(), parts=new Map(), mt=new THREE.Matrix4(), nm=new THREE.Matrix3(), v=hV3(0,0,0);
  // parts that move (userData.anim, see "wear motion") are baked on their own and kept as children at their pose
  const movers=[]; h.traverse(o=>{ if(o!==h&&o.userData.anim){ let a=o.parent; while(a&&a!==h&&!a.userData.anim) a=a.parent; if(a===h) movers.push(o); } });
  const poses=movers.map(o=>inv.clone().multiply(o.matrixWorld)); movers.forEach(o=>o.parent.remove(o));
  h.traverse(o=>{ if(o.isMesh){ if(!parts.has(o.material)) parts.set(o.material,[]); parts.get(o.material).push(o); } });
  const out=new THREE.Group(); out.position.copy(h.position); out.rotation.copy(h.rotation); out.scale.copy(h.scale);
  for(const [mat,list] of parts){ const geos=list.map(o=>o.geometry.index?o.geometry.toNonIndexed():o.geometry), n=geos.reduce((a,g)=>a+g.attributes.position.count,0);
    const P=new Float32Array(n*3), N=new Float32Array(n*3); let off=0;
    list.forEach((o,i)=>{ const g=geos[i], pa=g.attributes.position, na=g.attributes.normal; mt.multiplyMatrices(inv,o.matrixWorld); nm.getNormalMatrix(mt);
      const flip=mt.determinant()<0;
      for(let k=0;k<pa.count;k++){ const kk=flip?k-k%3+[0,2,1][k%3]:k; v.fromBufferAttribute(pa,kk).applyMatrix4(mt); P[(off+k)*3]=v.x; P[(off+k)*3+1]=v.y; P[(off+k)*3+2]=v.z;
        v.fromBufferAttribute(na,kk).applyMatrix3(nm).normalize(); N[(off+k)*3]=v.x; N[(off+k)*3+1]=v.y; N[(off+k)*3+2]=v.z; }
      off+=pa.count; if(g!==o.geometry) g.dispose(); });
    const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(P,3)); geo.setAttribute('normal',new THREE.BufferAttribute(N,3));
    const me=new THREE.Mesh(geo,mat); me.castShadow=mat!==lineMat&&!mat.transparent; out.add(me); }
  movers.forEach((o,i)=>{ const b=hBake(o); poses[i].decompose(b.position,b.quaternion,b.scale); b.userData.anim=o.userData.anim; b.visible=o.visible; out.add(b); });
  return out; }
// a point on an ellipsoid (radii a, b, a) in direction d
const hOnEllipsoid=(d,a,b)=>{ const k=1/Math.sqrt(d.x*d.x/(a*a)+d.y*d.y/(b*b)+d.z*d.z/(a*a)); return d.clone().multiplyScalar(k); };
// lays a small flat piece on a surface: at p, its local z along the normal nrm
function hStick(mesh,p,nrm){ mesh.position.copy(p); mesh.lookAt(p.x+nrm.x,p.y+nrm.y,p.z+nrm.z); return mesh; }

function buildHat(id){ const h=new THREE.Group();
  if(id==='chef'){ // a pleated band with a rolled lip, and a big puffy top spilling over it: a tall middle puff and five round
    // side puffs (like the sticker), blended into one smooth shape with soft creases between them
    const band=new THREE.Mesh(hWarp(new THREE.CylinderGeometry(.19,.2,.17,64,1,true),v=>{ const a=Math.atan2(v.z,v.x), k=1+.025*Math.cos(a*16); v.x*=k; v.z*=k; }),m('chef'));
    band.position.y=.09; hHull(band,.01); h.add(band);
    h.add(hRing(.2,.02,m('chef'),.009,.01,8,40));
    // the top is a union of round puffs, found by casting a ray from the middle out to the farthest puff it meets
    // (a smooth maximum, so they blend into soft creases): a tall middle puff and five side puffs over the band's edge
    const N=5, puffs=[[0,.085,0,.17],[0,-.01,0,.17]];
    for(let k=0;k<N;k++){ const a=k/N*hTAU+.3; puffs.push([.165*Math.cos(a),.015,.165*Math.sin(a),.12]); }
    const pf=v=>{ const l=v.length()||1, dx=v.x/l, dy=v.y/l, dz=v.z/l; let acc=0;
      for(const [cx,cy,cz,r] of puffs){ const b=dx*cx+dy*cy+dz*cz, disc=b*b-(cx*cx+cy*cy+cz*cz)+r*r; if(disc>0) acc+=Math.exp(60*(b+Math.sqrt(disc))); }
      const R=Math.log(acc)/60, under=dy<0?Math.min(1,-dy/.9):0;
      // the underside flattens and tucks in towards the band, so the puffs overhang it
      return v.set(dx*R*(1-.25*under*under),dy*R*(dy<0?.55:1),dz*R*(1-.25*under*under)); };
    const top=new THREE.Mesh(hWarp(new THREE.SphereGeometry(1,64,32),pf),m('chef')); top.position.y=.2; hHull(top,.012); h.add(top);
    // soft creases in the valleys between the side puffs, from the overhang up towards the middle puff
    for(let k=0;k<N;k++){ const a=(k+.5)/N*hTAU+.3, pts=[]; for(let i=0;i<=6;i++){ const th=1.65-i/6*.75;
      pts.push(pf(hV3(Math.sin(th)*Math.cos(a),Math.cos(th),Math.sin(th)*Math.sin(a))).multiplyScalar(1.004).add(hV3(0,.2,0))); }
      h.add(hTube(pts,.005,lineMat,{seg:12,rs:4,taper:t=>Math.sin(Math.PI*Math.min(1,t*1.15))})); } }
  else if(id==='wizard'){ // a floppy brim, a tall cone whose tip flops over with a crumple, a gold band and gold stars
    const brim=hLathe([[.17,.014],[.17,-.012],[.3,-.012],[.335,-.005],[.346,.006],[.335,.016],[.3,.014],[.17,.014]],56,m('wizard'));
    hWarp(brim.geometry,v=>{ const r=Math.hypot(v.x,v.z), a=Math.atan2(v.z,v.x), q=Math.max(0,(r-.19)/.155); v.y+=-.045*q*q+.014*Math.sin(3*a+1)*q*q; });
    hHull(brim,.011); h.add(brim);
    // the bend grows with height, so the base stays round on the band
    const H=.56, bend=t=>[.16*t*t*t,-.04*t*t*t,-.06*t*t*t], cg=new THREE.ConeGeometry(.19,H,28,14), cp=cg.attributes.position;
    for(let k=0;k<cp.count;k++){ const t=cp.getY(k)/H+.5, b=bend(t), f=1-.09*Math.exp(-Math.pow((t-.6)/.035,2))-.06*Math.exp(-Math.pow((t-.72)/.03,2));
      cp.setXYZ(k,cp.getX(k)*f+b[0],cp.getY(k)+b[1],cp.getZ(k)*f+b[2]); }
    cg.computeVertexNormals(); const cone=new THREE.Mesh(cg,m('wizard')); cone.position.y=H/2+.01; hHull(cone,.012); h.add(cone);
    const band=new THREE.Mesh(new THREE.CylinderGeometry(.18,.188,.06,28),m('crown')); band.position.y=.045; hHull(band,.008); h.add(band);
    const sg=new THREE.ExtrudeGeometry(SHAPE_STAR(),{depth:.25,curveSegments:1,bevelEnabled:true,bevelThickness:.12,bevelSize:.08,bevelSegments:1}); sg.translate(0,0,-.125);
    for(const [t,a,s] of [[.3,.35,.05],[.55,-.5,.042],[.16,-.95,.036],[.42,1.25,.036],[.24,2.3,.04],[.48,3.5,.034]]){ const r=.19*(1-t), b=bend(t), nx=Math.sin(a), nz=Math.cos(a);
      const st=new THREE.Mesh(sg,m('crown')); st.position.set(nx*r+b[0],.01+t*H+b[1],nz*r+b[2]); st.lookAt(st.position.x+nx,st.position.y+.33,st.position.z+nz);
      st.scale.setScalar(s); hHull(st,.006); h.add(st); }
    h.rotation.x=.08; h.position.y=.006; }
  else if(id==='cowboy'){ // a wide brim curling up at the sides with a bound edge, a pinched crown with a crease, a band with a concho
    const prof=[[.15,.016],[.15,-.016],[.36,-.016],[.386,0],[.36,.016],[.15,.016]], brim=hLathe(prof,48,m('cowboy'));
    const curl=v=>{ const x=v.x, z=v.z*.84, sx=Math.max(0,Math.abs(x)-.17), sz=Math.max(0,Math.abs(z)-.2); return v.set(x,v.y+2.6*sx*sx-.6*sz*sz,z); };
    hWarp(brim.geometry,curl); hHull(brim,.01); h.add(brim);
    const ep=[]; for(let i=0;i<64;i++){ const a=i/64*hTAU; ep.push(curl(hV3(Math.cos(a)*.384,0,Math.sin(a)*.384))); }
    h.add(hTube(ep,.012,m('cowboyBand'),{seg:96,rs:5,closed:true,line:.007}));
    const tg=new THREE.CylinderGeometry(.155,.195,.21,32,4), tp=tg.attributes.position;
    for(let k=0;k<tp.count;k++){ let x=tp.getX(k), y=tp.getY(k), z=tp.getZ(k); const t=y/.21+.5;
      if(t>.99){ y-=.045*Math.max(0,1-(x/.16)*(x/.16)); } x*=1-.22*t*Math.max(0,z/.17); tp.setXYZ(k,x,y,z); }
    tg.computeVertexNormals(); const top=new THREE.Mesh(tg,m('cowboy')); top.position.y=.115; hHull(top,.012); h.add(top);
    const band=new THREE.Mesh(new THREE.CylinderGeometry(.19,.196,.045,32,1,true),m('cowboyBand')); band.position.y=.04; h.add(band);
    const con=hLathe([[0,-.006],[.03,-.006],[.034,0],[.028,.008],[.012,.011],[0,.012]],16,m('crown')); con.rotation.z=Math.PI/2; con.position.set(-.197,.04,0);
    hHull(con,.006); h.add(con);
    const cd=new THREE.Mesh(sph(.011,8,6),m('crown')); cd.position.set(-.212,.04,0); h.add(cd);
    h.rotation.x=.08; h.position.y=.006; }
  else if(id==='phones'){ // a padded headband over the top, sliders, round cups with soft cushions and a little heart on each
    const arc=hTorus(.36,.034,m('phonesBand'),.009,Math.PI,8,28); arc.position.y=-.22; h.add(arc);
    const pad=[]; for(let i=0;i<=8;i++){ const a=Math.PI*(.3+.4*i/8); pad.push(hV3(Math.cos(a)*.33,-.22+Math.sin(a)*.33,0)); }
    h.add(hTube(pad,.03,m('phones'),{seg:12,rs:6,line:.008,taper:t=>.55+.45*Math.sin(t*Math.PI)}));
    const heart=new THREE.ExtrudeGeometry(SHAPE_HEART(),{depth:.3,curveSegments:5,bevelEnabled:true,bevelThickness:.15,bevelSize:.12,bevelSegments:1});
    for(const sx of [-1,1]){ const cup=hLathe([[0,-.05],[.09,-.05],[.115,-.042],[.126,-.022],[.126,.022],[.115,.042],[.09,.05],[0,.05]],22,m('phones'));
      cup.rotation.z=-sx*Math.PI/2; cup.position.set(sx*.38,-.25,0); hHull(cup,.01); h.add(cup);
      const cush=hTorus(.088,.03,m('phonesBand'),0,hTAU,6,20); cush.rotation.y=Math.PI/2; cush.position.set(sx*.325,-.25,0); h.add(cush);
      const cap=hLathe([[0,0],[.08,0],[.086,.01],[.07,.02],[0,.024]],20,m('phonesBand')); cap.rotation.z=-sx*Math.PI/2; cap.position.set(sx*.428,-.25,0); hHull(cap,.006);
      h.add(cap);
      const ht=new THREE.Mesh(heart,m('chef')); ht.scale.setScalar(.034); ht.position.set(sx*.455,-.248,0); ht.rotation.y=sx*Math.PI/2; hHull(ht,.005); h.add(ht);
      const sl=new THREE.Mesh(sph(.04,10,6),m('phonesBand')); sl.scale.set(.85,1.7,1.15); sl.position.set(sx*.362,-.11,0); hHull(sl,.007); h.add(sl); } }
  else if(id==='crown'){ // a twisted vine ring with leaves, six little flowers in pink and butter, tipped outwards
    const vine=[], twist=[]; for(let i=0;i<48;i++){ const a=i/48*hTAU, w=a*6;
      vine.push(hV3(Math.cos(a)*.21,.05,Math.sin(a)*.21)); twist.push(hV3(Math.cos(a)*(.21+.024*Math.cos(w)),.05+.024*Math.sin(w),Math.sin(a)*(.21+.024*Math.cos(w)))); }
    h.add(hTube(vine,.026,m('leaf'),{seg:56,rs:6,closed:true,line:.009}), hTube(twist,.011,m('leafVein'),{seg:72,rs:3,closed:true}));
    const fg=hWarp(new THREE.SphereGeometry(1,20,4),v=>{ const a=Math.atan2(v.z,v.x), q=Math.hypot(v.x,v.z), s=.6+.4*Math.pow(Math.abs(Math.cos(2.5*a)),.6), R=.076*s*q;
      v.set(Math.cos(a)*R,v.y*.014+.03*q*q*s,Math.sin(a)*R); });
    const lg=hLeafGeo(.11,.055,{cup:.02,ws:10,hs:4});
    for(let i=0;i<6;i++){ const a=i/6*hTAU+.25, f=new THREE.Group(); f.position.set(Math.cos(a)*.21,.1,Math.sin(a)*.21); f.rotation.z=Math.cos(a)*.5;
      f.rotation.x=-Math.sin(a)*.5; h.add(f);
      const fl=new THREE.Mesh(fg,m(i%2?'partyB':'petalB')); fl.rotation.y=i; hHull(fl,.007); f.add(fl);
      const c=new THREE.Mesh(sph(.026,8,6),m(i%2?'flag':'key')); c.position.y=.018; c.scale.y=.7; f.add(c);
      const b=a+Math.PI/6, lf=new THREE.Mesh(lg,m('leaf')); lf.position.set(Math.cos(b)*.21,.06,Math.sin(b)*.21); lf.rotation.set(0,-b-Math.PI/2+(i%2?-.4:.4)+Math.PI*(i%2),.25);
      hHull(lf,.006); h.add(lf); } }
  else if(id==='mush'){ // a toadstool cap with a rolled rim, cream gills underneath and flat cream spots
    const cap=new THREE.Mesh(hWarp(new THREE.SphereGeometry(1,32,10,0,hTAU,0,Math.PI/2),v=>{ const s=Math.hypot(v.x,v.z); v.set(v.x*.27*(1+.04*Math.pow(s,6)),v.y*.21+.008,v.z*.27*(1+.04*Math.pow(s,6))); }),m('mushRed'));
    hHull(cap,.012); h.add(cap);
    h.add(hRing(.272,.024,m('mushRed'),.009,.006,8,40));
    const gills=hLathe([[.06,.03],[.27,-.004]],64,m('stem')); hWarp(gills.geometry,v=>{ const a=Math.atan2(v.z,v.x), r=Math.hypot(v.x,v.z); v.y+=.006*Math.cos(a*32)*Math.min(1,r/.15); });
    h.add(gills);
    for(const [th,a,s] of [[.12,0,.05],[.62,.4,.045],[.7,2.1,.05],[.58,3.6,.042],[.66,5.0,.04],[1.08,1.2,.034],[1.1,2.8,.038],[1.04,4.3,.032],[1.12,5.7,.036],[.95,-.5,.03]]){
      const d=hV3(Math.sin(th)*Math.cos(a),Math.cos(th),Math.sin(th)*Math.sin(a)), p=hV3(d.x*.27,d.y*.21+.008,d.z*.27), nrm=hV3(d.x/.27,d.y/.21,d.z/.27).normalize();
      const sp=hStick(new THREE.Mesh(sph(s,12,8),m('stem')),p,nrm); sp.scale.set(1,1,.3); h.add(sp); } }
  else if(id==='straw'){ // a boater: a woven brim with a turned-up edge, a rounded crown, a pink band with a bow and a little daisy
    const brim=hLathe([[.17,.012],[.17,-.012],[.3,-.012],[.352,-.004],[.372,.01],[.376,.022],[.362,.027],[.3,.012],[.17,.012]],44,m('straw'));
    hHull(brim,.011); h.add(brim);
    h.add(hRing(.27,.0055,m('strawDark'),0,.0125,4,40));
    const top=hLathe([[.192,-.01],[.19,.06],[.184,.125],[.174,.15],[.152,.16],[.08,.164],[0,.165]],32,m('straw')); hHull(top,.011); h.add(top);
    h.add(hRing(.184,.0045,m('strawDark'),0,.112,4,36));
    const band=new THREE.Mesh(new THREE.CylinderGeometry(.194,.196,.05,40,1,true),m('petalB')); band.position.y=.04; h.add(band);
    const bow=hBow(.06,m('petalB'),m('flag'),.007); bow.position.set(.18,.045,.09); bow.lookAt(.18*3,.045,.09*3); h.add(bow);
    const dz=new THREE.Group(); dz.position.set(.12,.06,.16); dz.lookAt(.12*3,.12,.16*3); h.add(dz);
    const pg=hLeafGeo(.045,.022,{tip:.5,cup:.01,ws:8,hs:4});
    for(let i=0;i<7;i++){ const p=new THREE.Mesh(pg,m('chef')); p.rotation.set(Math.PI/2,0,i/7*hTAU); p.rotateY(-.15); hHull(p,.004); dz.add(p); }
    const dc=new THREE.Mesh(sph(.016,10,8),m('key')); dc.position.z=.006; dz.add(dc); }
  else if(id==='tophat'){ // a tall crown that flares at the top, a brim curled up at the sides, a pink band and a bow
    const top=hLathe([[.168,-.005],[.162,.08],[.159,.16],[.164,.24],[.175,.3],[.176,.312],[.168,.32],[.1,.323],[0,.324]],40,m('topHat')); hHull(top,.012); h.add(top);
    const brim=hLathe([[.16,.014],[.16,-.012],[.27,-.012],[.288,-.002],[.29,.01],[.27,.016],[.16,.014]],48,m('topHat'));
    hWarp(brim.geometry,v=>{ const sx=Math.max(0,Math.abs(v.x)-.15), sz=Math.max(0,Math.abs(v.z)-.18); v.y+=1.9*sx*sx-.4*sz*sz; }); hHull(brim,.011); h.add(brim);
    const band=new THREE.Mesh(new THREE.CylinderGeometry(.168,.17,.07,40,1,true),m('petalB')); band.position.y=.05; h.add(band);
    for(const y of [.015,.085]) h.add(hRing(.169,.006,m('flag'),0,y,4,36));
    const bow=hBow(.062,m('petalB'),m('flag'),.007); bow.position.set(.15,.05,.08); bow.lookAt(.45,.05,.24); h.add(bow); }
  else if(id==='leaf'){ // a big pointed leaf laid over the head: it bends down the sides, its tip curls up, a stalk curls at the back, a dewdrop sits on it
    const L=.39, W=.23, R=.48, cy=.098-R, lg=new THREE.SphereGeometry(1,32,10), lp=lg.attributes.position;
    // a point on the bent leaf: x along it, z across it, lifted by d off the middle sheet
    const leafAt=(x,z,d)=>{ const ax=x/R, az=z/R, n=new THREE.Vector3(Math.sin(ax)*Math.cos(az),Math.cos(ax)*Math.cos(az),Math.sin(az));
      return n.multiplyScalar(R+d).add(new THREE.Vector3(0,cy+.06*Math.pow(Math.max(0,x/L),3),0)); };
    for(let k=0;k<lp.count;k++){ const u=lp.getX(k), v=lp.getZ(k), p=leafAt(u*L,v*W*Math.pow(Math.max(0,1-u*u),.4),lp.getY(k)*.022); lp.setXYZ(k,p.x,p.y,p.z); }
    lg.computeVertexNormals(); const lf=new THREE.Mesh(lg,m('leafBig')); hHull(lf,.01); h.add(lf);
    const rib=[], st=[]; for(let k=0;k<=10;k++){ const x=-L*.92+k/10*L*1.75; rib.push(leafAt(x,0,.02)); }
    h.add(hTube(rib,.011,m('leafVein'),{seg:20,rs:5,taper:t=>1-.6*t}));
    for(const sd of [-1,1]) for(const x0 of [-.16,0,.15]){ const pts=[]; for(let k=0;k<=3;k++){ const t=k/3;
      pts.push(leafAt(x0+t*.09,sd*t*W*.55*(1-Math.abs(x0)/L*.6),.016)); }
      h.add(hTube(pts,.007,m('leafVein'),{seg:5,rs:4,taper:t=>1-.5*t})); }
    const s0=leafAt(-L*.95,0,0); for(let k=0;k<=5;k++){ const t=k/5; st.push(new THREE.Vector3(s0.x-.07*t-.02*Math.sin(t*3),s0.y-.01+.09*t*t,s0.z)); }
    h.add(hTube(st,.017,m('leafVein'),{seg:10,rs:6,line:.007,taper:t=>1-.25*t}));
    const dp=leafAt(.12,.07,.03), dr=new THREE.Mesh(sph(.036,14,10),m('dew')); dr.position.copy(dp); dr.scale.set(1,.72,1); hHull(dr,.007); h.add(dr);
    const sh=new THREE.Mesh(sph(.01,6,4),m('chef')); sh.position.copy(dp).add(hV3(-.012,.016,.012)); h.add(sh);
    h.rotation.y=-.5; }
  else if(id==='rainhat'){ // a sou'wester: a six-panel crown with a button, a brim that sweeps long and low at the back, stitched round its edge
    const crown=hLathe([[.205,-.045],[.2,.03],[.19,.09],[.163,.14],[.115,.172],[.05,.186],[0,.188]],36,m('rainHat')); hHull(crown,.012); h.add(crown);
    const cprof=[[.2,.03],[.19,.09],[.163,.14],[.115,.172],[.05,.186],[.012,.188]];
    for(let i=0;i<6;i++){ const a=i/6*hTAU+.5; h.add(hTube(cprof.map(([r,y])=>hV3(Math.cos(a)*(r+.004),y+.003,Math.sin(a)*(r+.004))),.0045,lineMat,{seg:10,rs:4})); }
    const btn=new THREE.Mesh(sph(.03,12,8),m('rainHat')); btn.position.y=.19; btn.scale.y=.6; hHull(btn,.007); h.add(btn);
    const sw=v=>{ const r=Math.hypot(v.x,v.z); if(r<.195) return v; const a=Math.atan2(v.z,v.x), b=Math.max(0,-v.z/r), f=Math.max(0,v.z/r), q=(r-.19)/.16;
      const r2=.19+(r-.19)*(1+.5*b*b); v.x=Math.cos(a)*r2; v.z=Math.sin(a)*r2; v.y+=-.03*b*b*q+.035*f*f*q; return v; };
    const brim=hLathe([[.19,.022],[.19,-.004],[.3,-.026],[.34,-.04],[.356,-.044],[.35,-.03],[.3,-.01],[.19,.022]],48,m('rainHat'));
    hWarp(brim.geometry,sw); hHull(brim,.011); h.add(brim);
    for(let i=0;i<26;i++){ const a0=i/26*hTAU, pts=[]; for(let k=0;k<=2;k++){ const a=a0+k*.09; pts.push(sw(hV3(Math.cos(a)*.3,-.004,Math.sin(a)*.3))); }
      h.add(hTube(pts,.004,lineMat,{seg:2,rs:4})); }
    h.position.y=.012; }
  else if(id==='acorn'){ // an acorn cup: a round cap covered in rows of little scales, a thick rim and a curly stalk
    const cap=new THREE.Mesh(hWarp(new THREE.SphereGeometry(1,28,9,0,hTAU,0,Math.PI/2),v=>v.set(v.x*.24,v.y*.18,v.z*.24)),m('acornCap')); hHull(cap,.012); h.add(cap);
    h.add(hRing(.238,.024,m('acornCap'),.009,.005,8,36));
    for(const [th,n,o] of [[1.35,15,0],[1.08,13,.5],[.8,10,0],[.5,6,.5]]) for(let i=0;i<n;i++){ const a=(i+o)/n*hTAU;
      const d=hV3(Math.sin(th)*Math.cos(a),Math.cos(th),Math.sin(th)*Math.sin(a)), p=hOnEllipsoid(d,.24,.18), nrm=hV3(p.x/.0576,p.y/.0324,p.z/.0576).normalize();
      const sc=hStick(new THREE.Mesh(sph(.034,7,4),m((i+(th>1?0:1))%2?'acornScale':'acornCap')),p.multiplyScalar(.995),nrm); sc.scale.set(.95,1.25,.38); h.add(sc); }
    const st=[hV3(0,.15,0),hV3(.005,.21,0),hV3(.03,.26,0),hV3(.07,.275,0)];
    h.add(hTube(st,.024,m('acornCap'),{seg:10,rs:7,line:.008,taper:t=>1-.35*t}));
    const tipb=new THREE.Mesh(sph(.016,8,6),m('acornCap')); tipb.position.copy(st[3]); hHull(tipb,.008); h.add(tipb); }
  else if(id==='bee'){ // a headband hugging the head from side to side (the head's centre is .27 below the hat slot), springy antennae with fuzzy tips
    const band=hTorus(.355,.026,m('pupil'),0,Math.PI-.7,8,30); band.rotation.z=.35; band.position.y=-.27; h.add(band);
    for(const a of [.35,Math.PI-.35]){ const e=new THREE.Mesh(sph(.026,8,6),m('pupil')); e.position.set(Math.cos(a)*.355,-.27+Math.sin(a)*.355,0); h.add(e); }
    for(const sd of [-1,1]){ const pv=hV3(sd*.2,.01,0), ag=new THREE.Group(); ag.position.copy(pv); h.add(ag);
      ag.userData.anim={r:[.07,0,.11],f:3.2,ph:sd,env:.55}; const put=o=>{ o.position.sub(pv); ag.add(o); }; // springy antennae
      const pts=[hV3(sd*.2,.01,0),hV3(sd*.215,.1,.01),hV3(sd*.225,.19,.03),hV3(sd*.27,.27,.03),hV3(sd*.31,.32,.01)];
      put(hTube(pts,.014,m('pupil'),{seg:14,rs:5}));
      const ball=new THREE.Mesh(sph(.056,14,10),m('crown')); ball.position.set(sd*.325,.345,.005); hHull(ball,.01);
      const stripe=hTorus(.054,.011,m('pupil'),0,hTAU,6,20); stripe.position.copy(ball.position); stripe.rotation.set(Math.PI/2,0,sd*.6);
      const sh=new THREE.Mesh(sph(.014,6,4),m('chef')); sh.position.copy(ball.position).add(hV3(-sd*.018,.03,.035)); put(ball); put(stripe); put(sh); } }
  else if(id==='party'){ // a striped cone with a ruffle round its base and a fluffy pompom on top
    const cone=new THREE.Mesh(new THREE.ConeGeometry(.17,.44,32,4),m('partyA')); cone.position.y=.24; hHull(cone,.012); h.add(cone);
    const sp=[]; for(let i=0;i<=40;i++){ const t=.08+i/40*.74, a=t*2.6*hTAU, r=.17*(1-t)+.004; sp.push(hV3(Math.cos(a)*r,.02+t*.44,Math.sin(a)*r)); }
    h.add(hTube(sp,.016,m('partyB'),{seg:80,rs:5,taper:t=>1-.45*t}));
    const ruf=new THREE.Mesh(hWarp(new THREE.TorusGeometry(.172,.03,6,56),v=>{ const a=Math.atan2(v.y,v.x), k=1+.07*Math.cos(a*14); v.x*=k; v.y*=k; v.z+=.008*Math.sin(a*14); }),m('partyB'));
    ruf.rotation.x=Math.PI/2; ruf.position.y=.035; hHull(ruf,.008); h.add(ruf);
    const pom=new THREE.Mesh(hPomGeo(.066),m('petalB')); pom.position.y=.47; hHull(pom,.01); h.add(pom); }
  else if(id==='brolly'){ h.rotation.set(.22,0,-.18); // a cocktail umbrella stuck in the top: eight sagging panels with a scalloped edge, ribs and a finial
    const stick=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.4,6),m('pole')); stick.position.y=.18; h.add(stick);
    const run=new THREE.Mesh(new THREE.CylinderGeometry(.02,.022,.04,10),m('pole')); run.position.y=.27; hHull(run,.005); h.add(run);
    const RAD=.31, HT=.15, Y=.385, sag=v=>{ const a=Math.atan2(v.z,v.x), f=((a/(hTAU/8))%1+1)%1, s=Math.sin(Math.PI*f), q=Math.min(1,Math.hypot(v.x,v.z)/RAD);
      const k=1-.08*s*q*q; v.x*=k; v.z*=k; v.y-=.022*s*q; return v; };
    const cg=hWarp(new THREE.ConeGeometry(RAD,HT,64,5,true),sag), can=new THREE.Mesh(cg,m('brolly')); can.position.y=Y; h.add(can);
    // seen from below (the home worm looks up at it) the canopy is hollow: a pale lining
    can.add(new THREE.Mesh(cg,MC.brollyIn||(MC.brollyIn=toon(0xE4F4FC,{side:THREE.BackSide}))));
    const edge=[]; for(let i=0;i<64;i++){ const a=i/64*hTAU; edge.push(sag(hV3(Math.cos(a)*RAD,-HT/2,Math.sin(a)*RAD)).add(hV3(0,Y,0))); }
    h.add(hTube(edge,.008,lineMat,{seg:96,rs:4,closed:true}));
    for(let i=0;i<8;i++){ const a=i/8*hTAU, rib=[]; for(let k=0;k<=3;k++){ const q=.08+k/3*.92; rib.push(hV3(Math.cos(a)*RAD*q,Y+HT/2-HT*q+.006,Math.sin(a)*RAD*q)); }
      h.add(hTube(rib,.0045,lineMat,{seg:4,rs:4}));
      const x=Math.cos(a)*RAD*.97, z=Math.sin(a)*RAD*.97, sp=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.3,4),m('pole'));
      sp.position.set(x/2,.36,z/2); sp.lookAt(x,.315,z); sp.rotateX(Math.PI/2); h.add(sp);
      const bead=new THREE.Mesh(sph(.013,6,4),m('pole')); bead.position.set(Math.cos(a)*RAD,Y-HT/2-.004,Math.sin(a)*RAD); h.add(bead); }
    const fin=new THREE.Mesh(new THREE.CylinderGeometry(.008,.014,.04,8),m('pole')); fin.position.y=Y+HT/2+.015; h.add(fin);
    const tip=new THREE.Mesh(sph(.022,10,8),m('pole')); tip.position.y=Y+HT/2+.04; hHull(tip,.006); h.add(tip); }
  else if(id==='beret'){ // a slouchy felt beret on a rolled headband, a little stalk on top and a dewdrop pinned to the front
    const g=new THREE.Group(); g.position.set(.03,.02,0); g.rotation.set(.05,0,-.2); h.add(g);
    const b=hLathe([[.17,-.004],[.2,.002],[.25,.022],[.276,.046],[.272,.07],[.245,.09],[.185,.106],[.1,.116],[0,.119]],44,m('beret')); hHull(b,.012); g.add(b);
    g.add(hRing(.172,.021,m('beret'),.008,.0,8,36));
    g.add(hTube([hV3(0,.112,0),hV3(.004,.14,0),hV3(.02,.158,0),hV3(.04,.16,0)],.014,m('beret'),{seg:8,rs:6,line:.007,taper:t=>1-.3*t}));
    const dp=hV3(-.13,.088,.17), dr=new THREE.Mesh(hDropGeo(.05,14),m('dew')); dr.position.copy(dp); dr.rotation.set(1.15,0,.3); dr.scale.set(1,.85,1); hHull(dr,.007); g.add(dr);
    const sh=new THREE.Mesh(sph(.011,6,4),m('chef')); sh.position.copy(dp).add(hV3(-.014,.008,.034)); g.add(sh); }
  else if(id==='bow'){ // a ribbon bow perched on the top of the head, off to one side: pinched loops with a fold, notched tails, a knot
    const g=new THREE.Group(); g.position.set(.17,.07,.03); g.rotation.set(-.15,-.3,-.5); h.add(g);
    const s=.115;
    for(const sd of [-1,1]){ const l=new THREE.Mesh(hLoopGeo(s),m('bowDark')); l.scale.x=sd; l.rotation.z=sd*.22; hHull(l,.01); g.add(l);
      const fold=[]; for(let k=0;k<=5;k++){ const t=.2+k/5*.6, kk=.28+.72*Math.sin(Math.min(1,t*1.25)*Math.PI/2); fold.push(hV3(t*2*s,0,.42*s*kk*.97)); }
      const fl=hTube(fold,.005,lineMat,{seg:8,rs:4}); fl.scale.x=sd; fl.rotation.z=sd*.22; g.add(fl);
      const t=new THREE.Mesh(hTailGeo(s*.9),m('bowDark')); t.position.set(sd*.03,-.03,-.01); t.rotation.z=sd*.42; hHull(t,.008); g.add(t); }
    const knot=new THREE.Mesh(sph(.048,14,10),m('bowKnot')); knot.scale.set(.9,1.1,.8); knot.position.z=.012; hHull(knot,.008); g.add(knot);
    for(const sd of [-1,1]){ const c=hTube([hV3(sd*.02,-.035,.05),hV3(sd*.026,0,.053),hV3(sd*.02,.035,.05)],.0045,lineMat,{seg:4,rs:4}); g.add(c); } }
  else if(id==='gold'){ // a garden crown: a flared band with six points tipped with balls, a rolled rim and big jewels
    const H=a=>{ const f=((a/(hTAU/6))%1+1)%1, tri=1-Math.abs(f*2-1); return .068+.088*Math.pow(tri,1.25); };
    const prof=[[.18,.98],[.18,.03],[.183,0],[.197,0],[.2,.03],[.2,.98],[.197,1],[.183,1],[.18,.98]];
    const band=hLathe(prof,48,m('crown')); hWarp(band.geometry,v=>{ const a=Math.atan2(v.z,v.x), t=v.y, y=t*H(a), k=1+.12*y/.156; v.set(v.x*k,y,v.z*k); });
    band.position.y=.005; hHull(band,.009); h.add(band);
    h.add(hRing(.198,.017,m('crown'),.008,.016,6,36));
    for(let i=0;i<6;i++){ const a=(i+.5)/6*hTAU, r=.19*(1+.12*H(a)/.156);
      const ball=new THREE.Mesh(sph(.022,8,6),m('crown')); ball.position.set(Math.cos(a)*r,.005+H(a)+.012,Math.sin(a)*r); hHull(ball,.007); h.add(ball);
      const b=i/6*hTAU, gm=new THREE.Mesh(sph(.03,10,6),m(i%2?'petalB':'partyA'));
      hStick(gm,hV3(Math.cos(a)*.215,.058,Math.sin(a)*.215),hV3(Math.cos(a),-.12,Math.sin(a))); gm.scale.set(.85,1.1,.55); hHull(gm,.006); h.add(gm);
      const sm=new THREE.Mesh(sph(.014,6,4),m(i%2?'partyA':'petalB')); hStick(sm,hV3(Math.cos(b)*.21,.05,Math.sin(b)*.21),hV3(Math.cos(b),-.1,Math.sin(b))); sm.scale.z=.6;
      h.add(sm); } }
  else if(id==='beanie'){ // a knitted dome with ribs running to the top, a ribbed turn-up and a fluffy pompom
    const dome=new THREE.Mesh(hWarp(new THREE.SphereGeometry(1,48,8,0,hTAU,0,Math.PI/2),v=>{ const a=Math.atan2(v.z,v.x), s=Math.hypot(v.x,v.z), k=.25*(1+.022*Math.cos(16*a)*Math.pow(s,1.5));
      v.set(v.x*k,v.y*.9*.25,v.z*k); }),m('beanie')); dome.position.y=-.02; hHull(dome,.012); h.add(dome);
    const cuff=hLathe([[.245,-.05],[.27,-.054],[.287,-.04],[.293,-.005],[.287,.03],[.27,.044],[.245,.04]],60,m('beanieRib'));
    hWarp(cuff.geometry,v=>{ const a=Math.atan2(v.z,v.x), r=Math.hypot(v.x,v.z), k=(r+.007*Math.cos(a*30)*Math.min(1,(r-.24)/.03))/r; v.x*=k; v.z*=k; });
    cuff.position.y=-.01; hHull(cuff,.01); h.add(cuff);
    const pom=new THREE.Mesh(hPomGeo(.084,16,12),m('dew')); pom.position.y=.26; hHull(pom,.011); h.add(pom); }
  else if(id==='sunflower'){ // one big bloom tucked on top, tipped toward the front: two rings of pointed petals, a seedy middle, two leaves
    const g=new THREE.Group(); g.position.set(.04,.08,.01); g.rotation.set(.3,0,-.15); g.scale.setScalar(1.12); h.add(g);
    const lg=hLeafGeo(.17,.075,{cup:.025,ws:14,hs:5});
    for(const a of [2.2,3.9]){ const lf=new THREE.Mesh(lg,m('leaf')); lf.position.set(Math.sin(a)*.06,-.03,Math.cos(a)*.06); lf.rotation.set(0,a-Math.PI/2,-.12); hHull(lf,.008); g.add(lf);
      const vp=[]; for(let k=0;k<=3;k++) vp.push(hV3(.03+k*.035,.012,0)); const vn=hTube(vp,.005,m('leafVein'),{seg:4,rs:4}); vn.position.copy(lf.position); vn.rotation.copy(lf.rotation); g.add(vn); }
    const pg=hLeafGeo(.11,.05,{cup:.012,ws:10,hs:4,bend:.02});
    for(let i=0;i<12;i++){ const a=i/12*hTAU, p=new THREE.Mesh(pg,m('sunPetal')); p.position.set(Math.cos(a)*.065,0,Math.sin(a)*.065); p.rotation.set(0,-a,.12); hHull(p,.007); g.add(p);
      const b=a+Math.PI/12, q=new THREE.Mesh(pg,m('key')); q.position.set(Math.cos(b)*.055,.012,Math.sin(b)*.055); q.rotation.set(0,-b,.28); q.scale.setScalar(.82); g.add(q); }
    const core=new THREE.Mesh(sph(.085,18,10),m('sunCore')); core.scale.y=.42; core.position.y=.018; hHull(core,.008); g.add(core);
    for(let i=0;i<16;i++){ const r=.068*Math.sqrt((i+.5)/16), a=i*2.39996, d=new THREE.Mesh(sph(.011,6,4),m('acornNut'));
      d.position.set(Math.cos(a)*r,.018+.085*.42*Math.sqrt(Math.max(0,1-r*r/(.085*.085)))+.002,Math.sin(a)*r); g.add(d); } }
  else if(id==='horn'){ // the beetles' shell worn as a cap: two wing covers split by a seam, pale spots and a shine, a dark rim,
    // a dark front plate and a big rhino horn rising from it, curling forward into a forked tip (like the board beetle's)
    // the head's centre in hat space; the cap hugs it, reaching lower at the sides and back than at the front (clear of the eyes)
    const O=hV3(0,-.269,-.029), R=.357, lim=a=>.68+.43*(1-Math.cos(a))/2+.17*Math.sin(a)**2, swell=u=>.03*(1-u*u);
    const onCap=(a,pol,lift=0)=>{ const u=Math.min(1,pol/lim(a)), r=R+swell(u)+lift; return hV3(Math.sin(pol)*Math.sin(a)*r,Math.cos(pol)*r,Math.sin(pol)*Math.cos(a)*r).add(O); };
    const cap=new THREE.Mesh(hWarp(new THREE.SphereGeometry(1,48,12,0,hTAU,0,Math.PI/2),v=>{ const u=Math.acos(Math.max(-1,Math.min(1,v.y)))/(Math.PI/2), a=Math.atan2(v.x,v.z);
      v.copy(onCap(a,u*lim(a))); }),m('beetle')); hHull(cap,.011); h.add(cap);
    const rim=[]; for(let i=0;i<64;i++){ const a=i/64*hTAU; rim.push(onCap(a,lim(a),-.004)); }
    h.add(hTube(rim,.024,m('beetleDark'),{closed:true,seg:72,rs:7,line:.009}));
    // the seam between the wing covers, from behind the front plate down to the rim at the back
    const seam=[]; for(let k=0;k<=10;k++){ const p=.2+k/10*(lim(Math.PI)-.22); seam.push(onCap(Math.PI,p,.002)); }
    h.add(hTube(seam,.011,m('beetleDark'),{seg:20,rs:5}));
    // pale spots on both wing covers, and a long shine on each
    for(const sd of [-1,1]){
      for(const [a,p,r] of [[1.65,.62,.04],[2.4,.45,.034],[2.45,.86,.028],[1.25,.88,.026]]){ const pos=onCap(sd*a,p,.001), sp=new THREE.Mesh(sph(r,12,8),m('beetleSpot'));
        hStick(sp,pos,pos.clone().sub(O).normalize()); sp.scale.z=.3; h.add(sp); }
      const sh=[]; for(let k=0;k<=5;k++) sh.push(onCap(sd*(1.5+k*.12),.56-k*.03,.004));
      h.add(hTube(sh,.011,m('beetleSpot'),{seg:10,rs:4,taper:t=>.5+.6*Math.sin(t*Math.PI)})); }
    // the front plate: a dark shield lying on the cap's top front, curving with it, edged with a rolled rim
    const shield=v=>{ const d=v.clone().normalize(), a=Math.atan2(d.x,d.z); return onCap(a,Math.min(Math.acos(d.y),lim(a)-.035),.009); };
    const pg=new THREE.SphereGeometry(1,40,6,0,hTAU,0,.44); pg.rotateX(.26);
    const plate=new THREE.Mesh(hWarp(pg,v=>v.copy(shield(v))),m('beetleDark')); hHull(plate,.008); h.add(plate);
    const pe=[]; for(let i=0;i<48;i++){ const f=i/48*hTAU; pe.push(shield(hV3(Math.sin(.44)*Math.cos(f),Math.cos(.44),Math.sin(.44)*Math.sin(f)).applyAxisAngle(hV3(1,0,0),.26))); }
    h.add(hTube(pe,.013,m('beetleDark'),{closed:true,seg:60,rs:6,line:.008}));
    // the horn: thick at the plate, rising and curling forward, ringed at the base, thinning to a fork
    const b0=onCap(0,.2,-.01), pts=[]; for(let k=0;k<=8;k++){ const t=k/8, a=t*1.5; pts.push(hV3(0,b0.y+Math.sin(a)*.23,b0.z-.03+(1-Math.cos(a))*.16-.02*Math.sin(t*Math.PI))); }
    const path=new THREE.CatmullRomCurve3(pts), rad=t=>.078*(1-t*.6)*(1+.55*Math.exp(-t*12));
    h.add(hTube(pts,.078,m('beetleHead'),{seg:28,rs:14,line:.011,taper:t=>rad(t)/.078}));
    for(const t of [.2,.3,.4]){ const c=path.getPointAt(t), tg=path.getTangentAt(t), r=new THREE.Mesh(new THREE.TorusGeometry(rad(t)-.002,.012,6,20),m('beetleHead'));
      r.position.copy(c); r.lookAt(c.clone().add(tg)); h.add(r); }
    // the fork: two rounded prongs splitting sideways and up from the tip
    const e=pts[8], te=path.getTangentAt(1);
    for(const sd of [-1,1]){ const pr=[e.clone().addScaledVector(te,-.02),e.clone().add(hV3(sd*.03,.03,.01)),e.clone().add(hV3(sd*.055,.068,-.005))];
      h.add(hTube(pr,.03,m('beetleHead'),{seg:8,rs:10,line:.009,taper:t=>1-t*.4}));
      const tip=new THREE.Mesh(sph(.018,10,8),m('beetleHead')); tip.position.copy(pr[2]); hHull(tip,.009); h.add(tip); }
    // a pale shine running up the horn's front left
    const hl=[]; for(let k=0;k<=6;k++){ const t=.18+k/6*.6, c=path.getPointAt(t), tg=path.getTangentAt(t), side=hV3(-1,0,0), out=hV3(0,0,0).crossVectors(side,tg).normalize();
      hl.push(c.clone().addScaledVector(side,rad(t)*.45).addScaledVector(out,-rad(t)*.86)); }
    h.add(hTube(hl,.011,m('beetleSpot'),{seg:10,rs:4,taper:t=>.5+.6*Math.sin(t*Math.PI)})); }
  else if(id==='shell'){ // the snails' lilac shell, worn like a cap: a round shell whose whorls swell out in a spiral on both faces, the front one to the front
    // on each face the whorls step out from the middle: s counts turns along the spiral, and each turn bulges between its seams
    const A=.235, B=.215, Cz=.175, P=.36, wh=(v,s)=>{ const f=s-Math.floor(s); return 1+.07*(Math.pow(Math.sin(Math.PI*f),.6)-.55)*Math.pow(Math.abs(v.z),1.4); };
    const sOf=v=>Math.hypot(v.x,v.y)/P+Math.atan2(v.y,v.x)*Math.sign(v.z||1)/hTAU;
    const body=new THREE.Mesh(hWarp(new THREE.SphereGeometry(1,36,24),v=>{ const k=wh(v,sOf(v)); v.set(v.x*A*k,v.y*B*k,v.z*Cz*k); }),m('shellHat'));
    body.position.set(0,.13,-.02); hHull(body,.012); h.add(body);
    // the seams between the whorls, on both faces
    for(const sd of [-1,1]){ const pts=[]; for(let i=0;i<=44;i++){ const u=.08+i/44*2.45, rho=Math.min(.97,P*u), ph=-hTAU*u*sd, vz=Math.sqrt(1-rho*rho)*sd;
        const v=hV3(rho*Math.cos(ph),rho*Math.sin(ph),vz), k=wh(v,Math.round(u))*1.012; pts.push(hV3(v.x*A*k,v.y*B*k+.13,v.z*Cz*k-.02)); }
      h.add(hTube(pts,.011,m('shellSpiral'),{seg:72,rs:4,taper:t=>.45+.55*t})); }
 }
  else if(id==='pumpkin'){ // a little pumpkin: eight plump lobes in two oranges, dimpled on top, a stubby stem, a curly tendril and a leaf
    const p=new THREE.Group(); p.position.y=.085; h.add(p);
    const pw=(i0,n)=>v=>{ const l=v.length()||1, dx=v.x/l, dy=v.y/l, dz=v.z/l, a=Math.atan2(dz,dx), f=(((a+i0)/(hTAU/8))%1+1)%1, s2=1-dy*dy;
      const R=.2*(.86+.14*Math.pow(Math.sin(Math.PI*f),.55)); return v.set(dx*R,dy*R*.7-.045*dy*Math.exp(-s2/.04),dz*R); };
    for(let i=0;i<8;i++){ const g=hWarp(new THREE.SphereGeometry(1,6,14,i/8*hTAU,hTAU/8),pw(0)); p.add(new THREE.Mesh(g,m(i%2?'pumpkin':'pumpkinRib'))); }
    const full=new THREE.Mesh(hWarp(new THREE.SphereGeometry(1,48,14),pw(0)),m('pumpkin')); p.add(hHull(full,.012));
    const stem=new THREE.Mesh(hWarp(new THREE.CylinderGeometry(.024,.032,.1,6,3),v=>{ const t=v.y/.1+.5, k=1+.35*t*t; v.x=v.x*k+.03*t*t; v.z*=k; }),m('acornCap'));
    stem.position.set(0,.135,0); stem.rotation.z=-.15; hHull(stem,.008); p.add(stem);
    const td=[]; for(let i=0;i<=14;i++){ const t=i/14, a=t*3.4*Math.PI, r=.045*(1-t*.6); td.push(hV3(-.03-t*.09+Math.cos(a)*r*.6,.1+t*.05+Math.sin(a)*r,.04+Math.sin(a)*r*.4)); }
    p.add(hTube(td,.007,m('leafVein'),{seg:28,rs:4,line:.005}));
    const lf=new THREE.Mesh(hLeafGeo(.14,.1,{cup:.025,tip:.8}),m('leaf')); lf.position.set(.015,.115,.02); lf.rotation.set(.15,-.6,.35); hHull(lf,.008); p.add(lf);
    const vn=hTube([hV3(.02,.012,0),hV3(.07,.016,0),hV3(.12,.012,0)],.005,m('leafVein'),{seg:4,rs:4}); vn.position.copy(lf.position); vn.rotation.copy(lf.rotation); p.add(vn); }
  else if(id==='bonnet'){ // a soft cap of overlapping petals laid over the head like an upside-down bloom, a pollen bud with stamens on top
    // each petal is bent onto a dome round the head's centre: x runs down from the top, z across, y lifts it off the dome
    const dome=(L,W,R,t0,az,lift)=>hWarp(hLeafGeo(L,W,{cup:.035,tip:.65,ws:10,hs:4}),v=>{ const th=t0+v.x/R, ph=az+v.z/(R*Math.max(.2,Math.sin(th))), rr=R+v.y+lift;
      v.set(Math.sin(th)*Math.cos(ph)*rr,-.27+Math.cos(th)*rr,-.03+Math.sin(th)*Math.sin(ph)*rr); });
    for(let i=0;i<9;i++){ const p=new THREE.Mesh(dome(.3,.21,.37,.12,i/9*hTAU,0),m('petalB')); hHull(p,.009); h.add(p); }
    for(let i=0;i<7;i++){ const p=new THREE.Mesh(dome(.22,.15,.39,.05,(i+.5)/7*hTAU,.004),m('bowDark')); hHull(p,.008); h.add(p); }
    const bud=new THREE.Mesh(sph(.07,14,10),polMat('Y','light')); bud.position.y=.15; hHull(bud,.01); h.add(bud);
    for(let i=0;i<5;i++){ const a=i*1.26, d=new THREE.Mesh(sph(.018,8,6),polMat('Y','dark')); d.position.set(Math.cos(a)*.035,.205,Math.sin(a)*.035); h.add(d); }
    for(let i=0;i<6;i++){ const a=i/6*hTAU+.3, x=Math.cos(a), z=Math.sin(a);
      h.add(hTube([hV3(x*.04,.15,z*.04),hV3(x*.075,.2,z*.075),hV3(x*.11,.225,z*.11)],.0055,m('leafVein'),{seg:5,rs:4}));
      const tb=new THREE.Mesh(sph(.017,6,5),polMat('Y','dark')); tb.position.set(x*.115,.23,z*.115); hHull(tb,.005); h.add(tb); } }
  else if(id==='miner'){ // a hard hat for a worm who digs: three raised ridges, a peak at the front and a lamp with a gold bezel
    const dome=hLathe([[.24,-.005],[.245,.03],[.235,.08],[.21,.13],[.165,.17],[.1,.195],[0,.205]],40,m('miner')); hHull(dome,.012); h.add(dome);
    const pk=v=>{ const r=Math.hypot(v.x,v.z); if(r<.225) return v; const a=Math.atan2(v.z,v.x), f=Math.max(0,v.z/r), q=(r-.225)/.07;
      const r2=.225+(r-.225)*(1+1.3*f*f); v.x=Math.cos(a)*r2; v.z=Math.sin(a)*r2; v.y+=-.03*f*f*q+.012*(1-f)*q; return v; };
    const brim=hLathe([[.225,.016],[.225,-.012],[.285,-.012],[.298,-.002],[.296,.01],[.285,.016],[.225,.016]],48,m('minerDark')); hWarp(brim.geometry,pk);
    hHull(brim,.01); h.add(brim);
    for(const [sx,r] of [[0,.022],[-.42,.014],[.42,.014]]){ const pts=[]; for(let k=0;k<=10;k++){ const ph=-1.25+k/10*2.5;
        const d=hV3(Math.sin(sx)*Math.cos(ph),Math.cos(sx)*Math.cos(ph),Math.sin(ph)), p=hOnEllipsoid(d,.245,.205);
        pts.push(p.multiplyScalar(1.02)); }
      h.add(hTube(pts,r,m('minerDark'),{seg:14,rs:5,line:.007,taper:t=>.55+.45*Math.sin(t*Math.PI)})); }
    const lamp=new THREE.Group(); lamp.position.set(0,.09,.226); lamp.rotation.x=.3; h.add(lamp);
    const plate=new THREE.Mesh(sph(.06,14,8),m('minerDark')); plate.scale.set(1.25,1,.32); plate.position.z=-.012; hHull(plate,.007); lamp.add(plate);
    const body=hLathe([[0,-.03],[.06,-.03],[.068,-.02],[.07,.03],[.066,.04],[0,.04]],20,m('pole')); body.rotation.x=Math.PI/2; body.position.z=.012; hHull(body,.008); lamp.add(body);
    const bez=hTorus(.06,.011,m('crown'),.006,hTAU,6,24); bez.position.z=.054; lamp.add(bez);
    const glass=new THREE.Mesh(new THREE.CircleGeometry(.054,20),MC.hatLamp||(MC.hatLamp=new THREE.MeshBasicMaterial({color:C.lamp}))); glass.position.z=.054; lamp.add(glass);
    const glow=new THREE.Mesh(new THREE.CircleGeometry(.09,20),MC.hatGlow||(MC.hatGlow=new THREE.MeshBasicMaterial({color:C.lamp,transparent:true,opacity:.35,depthWrite:false})));
    glow.position.z=.058; lamp.add(glow); }
  else if(id==='gnome'){ // a tall felt gnome hat, crumpled where its tip flops forward, a patch sewn on, a fluffy band and a pompom
    const H=.56, fl=t=>[0,-.07*t*t*t,.2*t*t*t], cg=new THREE.ConeGeometry(.2,H,30,14), cp=cg.attributes.position;
    for(let k=0;k<cp.count;k++){ const t=cp.getY(k)/H+.5, b=fl(t), f=1-.08*Math.exp(-Math.pow((t-.56)/.04,2))-.06*Math.exp(-Math.pow((t-.7)/.035,2));
      cp.setXYZ(k,cp.getX(k)*f+b[0],cp.getY(k)+b[1],cp.getZ(k)*f+b[2]); }
    cg.computeVertexNormals(); const cone=new THREE.Mesh(cg,m('gnome')); cone.position.y=H/2+.02; hHull(cone,.012); h.add(cone);
    const band=new THREE.Mesh(hWarp(new THREE.TorusGeometry(.205,.055,10,44),v=>{ const a=Math.atan2(v.y,v.x), c=hV3(Math.cos(a)*.205,Math.sin(a)*.205,0), d=v.clone().sub(c);
      const be=Math.atan2(d.z,d.x*Math.cos(a)+d.y*Math.sin(a)), k=1+.14*Math.sin(a*11+be*2); v.copy(c.add(d.multiplyScalar(k))); }),m('chef')); band.rotation.x=Math.PI/2; band.position.y=.03; hHull(band,.01); h.add(band);
    const tp=fl(1), pom=new THREE.Mesh(hPomGeo(.052,14,10),m('chef'));
    pom.position.set(tp[0],H+.02+tp[1],tp[2]); hHull(pom,.008); h.add(pom);
    const pa=.75, t0=.24, pr=.2*(1-t0)+.004, pp=hV3(Math.sin(pa)*pr,.02+t0*H,Math.cos(pa)*pr), pn=hV3(Math.sin(pa),.36,Math.cos(pa)).normalize();
    const patch=hStick(new THREE.Mesh(new THREE.BoxGeometry(.1,.092,.014),m('partyB')),pp,pn); patch.rotateZ(.18); hHull(patch,.007); h.add(patch);
    for(const [x,y,rz] of [[-.02,.032,0],[.022,.032,0],[-.02,-.032,0],[.022,-.032,0],[.036,.0,1],[-.036,0,1]]){ const st=new THREE.Mesh(new THREE.BoxGeometry(.026,.007,.006),lineMat);
      st.position.set(x,y,.008); st.rotation.z=rz*Math.PI/2; patch.add(st); } }
  else if(id==='explorer'){ // a pith helmet for the long trek: a six-panel dome with a vent on top, a long brim, a leather band with a buckle, a fern tucked in
    const brim=hLathe([[.2,.014],[.2,-.012],[.31,-.03],[.345,-.044],[.354,-.036],[.342,-.022],[.3,-.008],[.2,.014]],48,m('explorer'));
    hWarp(brim.geometry,v=>{ const r=Math.hypot(v.x,v.z); if(r<.205) return; const a=Math.atan2(v.z,v.x), fz=Math.abs(v.z/r), q=(r-.2)/.155, r2=.2+(r-.2)*(1+.3*fz*fz);
      v.x=Math.cos(a)*r2; v.z=Math.sin(a)*r2; v.y-=.03*Math.max(0,-v.z/r)*q; });
    hHull(brim,.011); h.add(brim);
    const dp=[[.215,-.005],[.22,.05],[.21,.11],[.18,.17],[.13,.215],[.06,.24],[0,.245]], dome=hLathe(dp,40,m('explorer')); hHull(dome,.012); h.add(dome);
    for(let i=0;i<6;i++){ const a=i/6*hTAU+.26; h.add(hTube(dp.slice(2,6).map(([r,y])=>hV3(Math.cos(a)*(r+.004),y+.003,Math.sin(a)*(r+.004))),.0045,lineMat,{seg:8,rs:4})); }
    const vent=new THREE.Mesh(sph(.034,12,8),m('explorer')); vent.position.y=.245; vent.scale.y=.6; hHull(vent,.007); h.add(vent);
    h.add(hRing(.034,.008,m('explorerBand'),0,.245,6,20));
    const band=new THREE.Mesh(new THREE.CylinderGeometry(.222,.222,.055,40,1,true),m('explorerBand')); band.position.y=.045; hHull(band,.006); h.add(band);
    const bk=hTorus(.026,.006,m('crown'),.004,hTAU,4,4); hStick(bk,hV3(.157,.045,.157),hV3(1,0,1).normalize()); bk.rotateZ(Math.PI/4); h.add(bk);
    const fern=new THREE.Group(); fern.position.set(-.2,.05,-.06); fern.rotation.set(-.25,.3,.42); h.add(fern);
    const fs=[hV3(0,0,0),hV3(.01,.08,0),hV3(.0,.16,-.01),hV3(-.03,.23,-.02)]; fern.add(hTube(fs,.008,m('leafVein'),{seg:10,rs:4,line:.005,taper:t=>1-.5*t}));
    const fc=new THREE.CatmullRomCurve3(fs), lg=hLeafGeo(.07,.03,{cup:.008,ws:8,hs:3});
    for(let i=0;i<5;i++){ const t=.25+i*.16, c=fc.getPointAt(t), s=1-i*.13;
      for(const sd of [-1,1]){ const l=new THREE.Mesh(lg,m('leaf')); l.position.copy(c); l.rotation.set(Math.PI/2,0,0); l.rotateZ(sd>0?.35:Math.PI-.35); l.scale.setScalar(s); hHull(l,.005); fern.add(l); } }
    const ft=new THREE.Mesh(lg,m('leaf')); ft.position.copy(fs[3]); ft.rotation.set(Math.PI/2,0,Math.PI/2+.4); ft.scale.setScalar(.7); hHull(ft,.005); fern.add(ft);
    h.rotation.x=.07; h.position.y=.006; }
  else if(id==='sprout'){ // a seedling growing out of the top of the head: a curved stem, two cupped leaves with veins, a new leaf unfurling
    const sw=new THREE.Group(); sw.userData.anim={r:[.035,0,.07],f:1.3,env:.35}; h.add(sw); // sways from its root
    sw.add(hTube([hV3(0,-.02,0),hV3(.014,.08,0),hV3(-.01,.17,0),hV3(0,.25,0)],.022,m('leaf'),{seg:12,rs:6,line:.008,taper:t=>1-.25*t}));
    const lg=hLeafGeo(.22,.145,{cup:.045,tip:.8,ws:16,hs:6});
    for(const sd of [-1,1]){ const l=new THREE.Mesh(lg,m(sd<0?'leaf':'lawn')); l.position.set(0,.245,0); l.rotation.set(0,sd<0?Math.PI:0,.45); if(sd>0) l.scale.setScalar(.92); hHull(l,.009); sw.add(l);
      const vn=hTube([hV3(.02,.016,0),hV3(.09,.026,0),hV3(.17,.04,0)],.006,m('leafVein'),{seg:5,rs:4}); vn.position.copy(l.position); vn.rotation.copy(l.rotation); vn.scale.copy(l.scale);
      sw.add(vn); }
    const bud=new THREE.Mesh(hLeafGeo(.075,.045,{cup:.025}),m('leaf')); bud.position.set(0,.25,0); bud.rotation.set(0,Math.PI/2,1.35); hHull(bud,.007); sw.add(bud); }
  else if(id==='teacup'){ // a teacup on its saucer: a round bowl on a foot with gold lines, polka dots, tea with a shine, a teabag
    // tag over the rim, an ear-shaped handle, curls of steam, and a sugar cube and a little spoon on the saucer
    // the saucer: a foot, a shallow well and a raised rim, its underside sloping down so the edge rests on the head
    const sau=hLathe([[0,.02],[.1,.024],[.16,.034],[.2,.046],[.218,.062],[.222,.074],[.215,.08],[.195,.07],[.16,.058],[.11,.054],[0,.054]],48,m('chef'));
    hHull(sau,.01); h.add(sau);
    h.add(hRing(.207,.006,m('teacup'),0,.072,4,48)); h.add(hRing(.219,.005,m('crown'),0,.077,4,48));
    // the cup: a ring foot, a round bowl widening to a rolled lip; the inside wall shows above the tea
    const prof=[[.06,.054],[.082,.054],[.088,.064],[.08,.074],[.092,.082],[.118,.105],[.142,.14],[.158,.18],[.166,.22],[.169,.25],[.172,.262],[.168,.27],[.16,.268],[.155,.258],[.15,.236]];
    const cup=hLathe(prof,48,m('teacup')); hHull(cup,.01); h.add(cup);
    h.add(hRing(.171,.0055,m('crown'),0,.258,4,48)); h.add(hRing(.088,.005,m('crown'),0,.066,4,32));
    const tea=new THREE.Mesh(new THREE.CircleGeometry(.152,36),m('tea')); tea.rotation.x=-Math.PI/2; tea.position.y=.238; h.add(tea);
    const gl=new THREE.Mesh(sph(.03,12,6),m('teaLight')); gl.position.set(-.06,.24,-.06); gl.scale.set(1.6,.08,.7); gl.rotation.y=.7; h.add(gl);
    // the cup's radius at height y, read off its profile (outer wall)
    const rAt=y=>{ for(let i=4;i<10;i++){ const [r0,y0]=prof[i], [r1,y1]=prof[i+1]; if(y<=y1) return r0+(r1-r0)*(y-y0)/(y1-y0); } return .169; };
    // polka dots in two rows, kept off the handle and the tag
    for(let i=0;i<14;i++){ const row=i%2, a=(i+.5)/14*hTAU+(row?0:.22), y=row?.135:.192, r=rAt(y), sl=row?-.62:-.3;
      if(Math.abs(Math.sin(a))<.3&&Math.cos(a)>0||Math.abs(a-2.1)<.28) continue;
      const d=new THREE.Mesh(sph(row?.017:.022,10,6),m('teacupDot')); hStick(d,hV3(Math.cos(a)*r,y,Math.sin(a)*r),hV3(Math.cos(a),sl,Math.sin(a)).normalize()); d.scale.z=.35; h.add(d); }
    // the handle: an ear-shaped loop with a little thumb rest on top
    const hp=[hV3(.15,.215,0),hV3(.205,.232,0),hV3(.245,.205,0),hV3(.243,.16,0),hV3(.205,.125,0),hV3(.135,.115,0)];
    h.add(hTube(hp,.019,m('teacup'),{seg:22,rs:8,line:.008}));
    const th=new THREE.Mesh(sph(.022,10,8),m('teacup')); th.position.set(.205,.238,0); th.scale.set(1.3,.6,.9); hHull(th,.008); h.add(th);
    // a teabag: its string from the tea over the lip, down to a white tag with a dot on it
    const ta=2.1, ca=Math.cos(ta), sa=Math.sin(ta), str=[[.1,.24],[.155,.272],[.18,.262],[.185,.22],[.18,.19]].map(([r,y])=>hV3(ca*r,y,sa*r));
    h.add(hTube(str,.005,m('stem'),{seg:12,rs:4,line:.004}));
    const tag=new THREE.Mesh(new THREE.BoxGeometry(.074,.086,.012),m('chef')); hStick(tag,hV3(ca*.172,.155,sa*.172),hV3(ca,-.38,sa).normalize()); hHull(tag,.007); h.add(tag);
    const td=new THREE.Mesh(sph(.017,10,6),m('teacup')); hStick(td,hV3(ca*.18,.155,sa*.18),hV3(ca,-.38,sa).normalize()); td.scale.z=.35; h.add(td);
    // steam: two soft curls side by side, waving the same way so they never cross
    const sm=MC.hatSteam||(MC.hatSteam=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.75}));
    const steam=new THREE.Group(); steam.position.y=.27; steam.userData.anim={spin:[0,.5,0],s:[.06,.12,.06],f:1.7}; h.add(steam); // curls slowly turn and breathe
    for(const [x,z,n,ph] of [[-.05,.01,.19,0],[.04,-.03,.15,.6]]){ const st=[]; for(let k=0;k<=8;k++){ const t=k/8; st.push(hV3(x+Math.sin(t*5.5+ph)*.03,t*n,z+Math.cos(t*4+ph)*.01)); }
      steam.add(hTube(st,.016,sm,{seg:20,rs:6,taper:t=>1-.6*t})); }
    // a sugar cube and a little spoon resting on the saucer
    const cube=new THREE.Mesh(new THREE.BoxGeometry(.046,.046,.046),m('chef')); cube.position.set(.08,.08,.165); cube.rotation.set(.08,.6,.05); hHull(cube,.007); h.add(cube);
    const sp=new THREE.Group(); sp.position.set(-.1,.062,-.16); sp.rotation.set(0,1.08,-.06); h.add(sp);
    sp.add(hTube([hV3(-.02,.006,0),hV3(.05,.012,0),hV3(.11,.024,0)],.009,m('brass'),{seg:8,rs:6,line:.006,taper:t=>.8+.4*t}));
    const bowl=new THREE.Mesh(sph(.028,12,8),m('brass')); bowl.position.set(-.045,.006,0); bowl.scale.set(1.25,.35,.9); hHull(bowl,.007); sp.add(bowl); }
  else if(id==='nest'){ // a nest woven from thin twig rings in two browns, a few loose ends, two speckled eggs and a feather tucked in
    // the hollow inside, facing up, so the head never shows through the middle
    h.add(hLathe([[.19,.088],[.13,.084],[.06,.08],[0,.079]],20,m('acornCap')));
    const rim=hTorus(.17,.055,m('twig'),.01,hTAU,8,28); rim.rotation.x=Math.PI/2; rim.scale.z=.75; rim.position.y=.055; h.add(rim);
    for(let i=0;i<9;i++){ const tw=new THREE.Mesh(new THREE.TorusGeometry(.175+(i%3)*.012,.011,4,24,Math.PI*(1.1+(i%4)*.25)),i%2?m('acornNut'):m('twig'));
      tw.rotation.set(Math.PI/2+((i*37)%7-3)*.06,((i*53)%9-4)*.05,i*.83); tw.position.y=.035+(i%4)*.022; h.add(tw); }
    for(let i=0;i<6;i++){ const a=i*1.31+.4, pts=[]; for(let k=0;k<=4;k++){ const t=a+k*.16;
      pts.push(new THREE.Vector3(Math.cos(t)*(.2+k*.014),.07+(i%2?.03:-.01)+k*.009,Math.sin(t)*(.2+k*.014))); }
      h.add(hTube(pts,.008,m('acornNut'),{seg:8,rs:4,taper:t=>1-.5*t})); }
    for(const [x,z,r] of [[-.05,.02,.2],[.05,-.02,-.3]]){ const e=new THREE.Mesh(sph(.06,12,10),m('egg')); e.scale.set(.85,1.1,.85); e.position.set(x,.1,z);
      e.rotation.z=r; hHull(e,.008); h.add(e);
      for(let k=0;k<4;k++){ const d=new THREE.Mesh(sph(.009,6,4),m('eggDot')); const a=k*1.7+x*20, el=.6+k*.3;
        d.position.set(x+Math.cos(a)*Math.sin(el)*.05,.1+Math.cos(el)*.064,z+Math.sin(a)*Math.sin(el)*.05); h.add(d); } }
    // a soft feather tucked in at the back, curving over: a slim vane on a pale quill that pokes out below it
    const fe=new THREE.Group(); fe.position.set(-.15,.07,-.1); fe.rotation.set(-.45,.7,.75); h.add(fe);
    const fv=new THREE.Mesh(hLeafGeo(.21,.052,{tip:.6,bend:.05,ws:12,hs:4}),m('petalB')); fv.position.x=.02; hHull(fv,.007); fe.add(fv);
    fe.add(hTube([hV3(-.03,0,0),hV3(.08,.004,.008),hV3(.2,.012,.012)],.005,m('chef'),{seg:6,rs:4}));
    for(const [x,sd] of [[.1,1],[.14,-1]]){ const nt=new THREE.Mesh(new THREE.BoxGeometry(.008,.012,.03),lineMat); nt.position.set(x,.008,sd*.024); nt.rotation.y=sd*.6; fe.add(nt); } }
  else if(id==='cloud'){ // a little rain cloud hovering over the head, a sleepy smile and rosy cheeks, a few drops falling from it
    const c=new THREE.Group(); c.position.y=.24; c.userData.anim={p:[.006,.014,0],r:[0,0,.04],f:1.6}; h.add(c); // bobs, dripping
    [[0,.01,0,.12],[-.11,-.02,.0,.09],[.11,-.02,0,.09],[.055,.065,-.01,.085],[-.06,.06,-.01,.08],[.0,-.01,-.07,.1],[.15,-.04,-.03,.06],[-.155,-.04,-.03,.06]].forEach(p=>{
      const s=new THREE.Mesh(sph(p[3],12,8),m('cloud')); s.position.set(p[0],p[1],p[2]); s.scale.y=.92; hHull(s,.01); c.add(s); });
    const base=new THREE.Mesh(sph(.12,16,7),m('cloud')); base.scale.set(1.45,.42,.85); base.position.set(0,-.045,-.01); hHull(base,.01); c.add(base);
    for(const sd of [-1,1]){ const e=hTorus(.019,.0065,m('pupil'),0,Math.PI,6,10); e.position.set(sd*.04,.012,.118); c.add(e);
      const ck=new THREE.Mesh(sph(.019,10,6),m('cheek')); hStick(ck,hV3(sd*.072,-.008,.106),hV3(sd*.4,0,1)); ck.scale.set(1.2,.75,.3); c.add(ck); }
    const sm=hTorus(.013,.005,m('pupil'),0,Math.PI,6,10); sm.position.set(0,-.012,.12); sm.rotation.z=Math.PI; c.add(sm);
    const dg=hDropGeo(.022);
    [[-.08,-.11,.03],[.02,-.11,.04],[.09,-.11,.02]].forEach(([x,y,z],i)=>{ const d=new THREE.Mesh(dg,m('water')); d.position.set(x,y,z); hHull(d,.006);
      d.userData.anim={drip:[.12,.55+i*.13],ph:i*.37}; c.add(d); }); }
  else if(id==='owl'){ // a little owl perched on the head: a round body with a cream belly, big eyes, a beak, ear tufts,
    // folded wings, a tail and toes gripping the crown
    const body=new THREE.Mesh(hWarp(new THREE.SphereGeometry(1,32,24),v=>v.set(v.x*.15,v.y*.165*(v.y<0?.85:1),v.z*.14)),m('owl'));
    body.position.y=.15; hHull(body,.011); h.add(body);
    const belly=new THREE.Mesh(sph(.1,20,14),m('owlBelly')); belly.scale.set(.95,1.05,.5); belly.position.set(0,.11,.092); h.add(belly);
    for(const [x,y] of [[-.035,.12],[.035,.12],[0,.09],[-.04,.07],[.04,.07],[0,.05]]) h.add(hTube([hV3(x-.012,y+.008,.142-Math.abs(x)*.25),hV3(x,y,.146-Math.abs(x)*.25),hV3(x+.012,y+.008,.142-Math.abs(x)*.25)],.0035,lineMat,{seg:6,rs:4}));
    for(const sd of [-1,1]){ // the eyes: cream discs with dark pupils and a glint
      const e=new THREE.Mesh(sph(.1,20,14),m('chef')); e.scale.set(.6,.6,.22); e.position.set(sd*.056,.205,.118); e.rotation.y=sd*.32; hHull(e,.008); h.add(e);
      const pu=new THREE.Mesh(sph(.1,14,10),m('burrow')); pu.scale.set(.29,.31,.12); pu.position.set(sd*.06,.203,.137); pu.rotation.y=sd*.32; h.add(pu);
      const gl=new THREE.Mesh(sph(.1,8,6),m('chef')); gl.scale.setScalar(.085); gl.position.set(sd*.066,.215,.146); h.add(gl);
      // an eyelid hinged at the top of the eye: squashed flat there at rest, it drops over the eye for a blink
      const lid=new THREE.Group(); lid.position.set(sd*.056,.266,.118); lid.rotation.y=sd*.32; lid.scale.y=.02; lid.userData.anim={blink:[4.2,sd*.02]}; h.add(lid);
      const lm=new THREE.Mesh(sph(.1,20,14),m('owl')); lm.scale.set(.65,.62,.38); lm.position.y=-.061; hHull(lm,.007); lid.add(lm);
      const tuft=new THREE.Mesh(new THREE.ConeGeometry(.03,.075,12),m('owlDark')); tuft.position.set(sd*.088,.3,.01); tuft.rotation.set(-.15,0,-sd*.55); hHull(tuft,.008); h.add(tuft);
      const wing=new THREE.Mesh(sph(.1,18,12),m('owlDark')); wing.scale.set(.42,1.05,.85); wing.position.set(sd*.132,.13,-.012); wing.rotation.z=sd*.16; hHull(wing,.008); h.add(wing);
      for(let k=-1;k<=1;k++){ const toe=new THREE.Mesh(sph(.1,8,6),m('beak')); toe.scale.set(.11,.09,.2); toe.position.set(sd*.055+k*.017,.006,.1+(k?-.006:0)); toe.rotation.y=k*.35; hHull(toe,.005); h.add(toe); } }
    const beak=new THREE.Mesh(new THREE.ConeGeometry(.02,.048,10),m('beak')); beak.position.set(0,.168,.142); beak.rotation.x=Math.PI-.35; hHull(beak,.006); h.add(beak);
    const tail=new THREE.Mesh(sph(.1,14,10),m('owlDark')); tail.scale.set(.5,.22,.55); tail.position.set(0,.03,-.135); tail.rotation.x=-.5; hHull(tail,.007); h.add(tail); }
  else if(id==='nightcap'){ // a sleepy nightcap: a soft striped cone flopping down to one side, a rolled cuff and a fluffy pompom
    const H=.5, fl=t=>[.36*Math.pow(t,2.2),-.3*Math.pow(t,3),-.05*t*t], crumple=t=>1-.07*Math.exp(-Math.pow((t-.55)/.045,2))-.05*Math.exp(-Math.pow((t-.68)/.035,2));
    // bends a cone or band whose vertices span t0..t1 of the cap's height
    const bendGeo=(geo,len,t0,t1)=>{ const p=geo.attributes.position; for(let k=0;k<p.count;k++){ const t=t0+(p.getY(k)/len+.5)*(t1-t0), b=fl(t), f=crumple(t);
      p.setXYZ(k,p.getX(k)*f+b[0],t*H+b[1],p.getZ(k)*f+b[2]); } geo.computeVertexNormals(); return geo; };
    const cone=new THREE.Mesh(bendGeo(new THREE.ConeGeometry(.2,H,32,24),H,0,1),m('nightcap')); cone.position.y=.02; hHull(cone,.012); h.add(cone);
    for(const [t0,t1] of [[.2,.3],[.42,.51],[.63,.71],[.82,.88]]){ const rT=.2*(1-t1)*1.02+.002, rB=.2*(1-t0)*1.02+.002, len=(t1-t0)*H;
      const band=new THREE.Mesh(bendGeo(new THREE.CylinderGeometry(rT,rB,len,32,4,true),len,t0,t1),m('nightStripe')); band.position.y=.02; h.add(band); }
    const cuff=new THREE.Mesh(new THREE.TorusGeometry(.205,.045,12,48),m('nightStripe')); cuff.rotation.x=Math.PI/2; cuff.scale.z=.85; cuff.position.y=.035; hHull(cuff,.01); h.add(cuff);
    const tp=fl(1), pom=new THREE.Mesh(hPomGeo(.05,14,10),m('nightStripe')); pom.position.set(tp[0],.02+H+tp[1]-.01,tp[2]); hHull(pom,.008); h.add(pom); }
  else if(id==='idea'){ // a bright idea: a little lightbulb on a springy stalk, like the hint button's bulb
    const cap=hLathe([[0,.03],[.06,.026],[.075,.01],[.078,-.004],[0,-.004]],28,m('ideaBase')); hHull(cap,.008); h.add(cap);
    // the spring: a coil from the cap up to the bulb's screw base
    const spr=new THREE.Group(); spr.userData.anim={r:[.1,0,.1],f:2.3,env:.5}; h.add(spr); // boings on its spring
    const coil=[]; for(let i=0;i<=72;i++){ const t=i/72, a=t*hTAU*3.5; coil.push(hV3(Math.cos(a)*.026,.03+t*.15,Math.sin(a)*.026)); }
    spr.add(hTube(coil,.008,m('ideaBase'),{seg:110,rs:6,line:.006}));
    const screw=hLathe([[0,.18],[.044,.18],[.05,.192],[.044,.204],[.05,.216],[.044,.228],[.05,.24],[.046,.252],[0,.252]],28,m('ideaBase')); hHull(screw,.008); spr.add(screw);
    // the glass: a pear-shaped lathe, glowing butter yellow, with a glint and a little filament showing through
    // the glass: a round globe on a short neck (a lathe), glowing butter yellow, with a glint and a filament showing through
    const C0=.4, R=.1, pts=[[0,.252],[.045,.252],[.05,.27],[.058,.29],[.066,.31]];
    for(let i=0;i<=18;i++){ const th=-.8+i/18*(Math.PI/2+.8); pts.push([R*Math.cos(th),C0+R*Math.sin(th)]); }
    pts[pts.length-1][0]=0;
    const glass=hLathe(pts,40,m('idea')); hHull(glass,.011); spr.add(glass);
    const onGlass=(x,y)=>{ const z=Math.sqrt(Math.max(0,R*R-x*x-(y-C0)*(y-C0)))+.003; return hV3(x,y,z); };
    spr.add(hTube([onGlass(-.07,C0+.04),onGlass(-.082,C0+.005),onGlass(-.075,C0-.03)],.009,m('glint'),{seg:10,rs:5}));
    spr.add(hTube([onGlass(-.03,C0-.045),onGlass(-.018,C0-.01),onGlass(-.006,C0-.035),onGlass(.006,C0-.01),onGlass(.018,C0-.035),onGlass(.03,C0-.01)].map(v=>v.setZ(v.z+.001)),.005,m('tash'),{seg:20,rs:4}));
    // now and then it flickers: a switched-off glass (a little bigger, a dull cream) shows for a few stutters and the glow round
    // the bulb goes out. Both are their own moving parts with the spring's own swing, so they boing along with it
    const sw={r:[.1,0,.1],f:2.3,env:.5};
    const off=new THREE.Group(); off.visible=false; off.userData.anim={...sw,flick:[5.3,0]}; h.add(off);
    off.add(hLathe(pts.map(([x,y])=>[x*1.045,y]),40,m('ideaOff')));
    const glow=new THREE.Group(); glow.userData.anim={...sw,flick:[5.3,1]}; h.add(glow);
    const halo=new THREE.Mesh(sph(.1,20,14),MC.ideaHalo||(MC.ideaHalo=new THREE.MeshBasicMaterial({color:C.idea,transparent:true,opacity:.3,depthWrite:false})));
    halo.scale.setScalar(1.6); halo.position.y=C0; glow.add(halo);
    h.rotation.z=-.1; }
  else if(id==='twirl'){ // a turnaround mushroom to wear: a mint toadstool cap with a cream swirl from the top down to the rim.
    // The whole cap turns slowly, now quicker now slower, so the swirl twirls
    const sp=new THREE.Group(); sp.userData.anim={spin:[0,-1.1,0],gust:.7,gf:.5}; h.add(sp);
    const cap=new THREE.Mesh(hWarp(new THREE.SphereGeometry(1,40,12,0,hTAU,0,Math.PI/2),v=>{ const s=Math.hypot(v.x,v.z); v.set(v.x*.27*(1+.04*Math.pow(s,6)),v.y*.23+.008,v.z*.27*(1+.04*Math.pow(s,6))); }),m('turnCap'));
    hHull(cap,.012); sp.add(cap);
    sp.add(hRing(.272,.024,m('turnCap'),.009,.006,8,40));
    const gills=hLathe([[.06,.03],[.27,-.004]],64,m('stem')); hWarp(gills.geometry,v=>{ const a=Math.atan2(v.z,v.x), r=Math.hypot(v.x,v.z); v.y+=.006*Math.cos(a*32)*Math.min(1,r/.15); });
    sp.add(gills);
    const pts=[]; for(let i=0;i<=80;i++){ const t=i/80, th=.1+t*1.38, a=t*hTAU*2.4; pts.push(hV3(Math.sin(th)*Math.cos(a)*.277,Math.cos(th)*.237+.008,Math.sin(th)*Math.sin(a)*.277)); }
    sp.add(hTube(pts,.019,m('turnSwirl'),{seg:120,rs:6,line:.006}));
    const tip=new THREE.Mesh(sph(.04,14,10),m('turnSwirl')); tip.position.y=.245; tip.scale.y=.75; hHull(tip,.007); sp.add(tip); }
  else if(id==='vane'){ // a little weathervane: a brass pole on a round base, a mint ball, and an arrow that points the way
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.014,.018,.36,12),m('brass')); pole.position.y=.18; hHull(pole,.007); h.add(pole);
    const base=hLathe([[0,.05],[.07,.04],[.085,.012],[.08,0],[0,0]],24,m('brass')); hHull(base,.008); h.add(base);
    const ball=new THREE.Mesh(sph(.032,14,10),m('turnCap')); ball.position.y=.25; hHull(ball,.007); h.add(ball);
    // the arrow: a flat shaft with a pointed head and a feathered tail, slightly turned
    const ar=new THREE.Group(); ar.position.y=.33; ar.rotation.y=.5; ar.userData.anim={spin:[0,.9,0],gust:.92,gf:.45,r:[.07,0,0],f:1.7,env:.4}; h.add(ar); // turns round with gusty wind: lingers, then swings on, with a little wobble
    const sh=new THREE.Shape(); sh.moveTo(-.2,-.012); sh.lineTo(.12,-.012); sh.lineTo(.12,-.045); sh.lineTo(.2,0); sh.lineTo(.12,.045); sh.lineTo(.12,.012); sh.lineTo(-.14,.012);
      sh.lineTo(-.2,.06); sh.lineTo(-.24,.06); sh.lineTo(-.18,0); sh.lineTo(-.24,-.06); sh.lineTo(-.2,-.06); sh.lineTo(-.14,-.012);
    const ag=new THREE.ExtrudeGeometry(sh,{depth:.018,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:1}); ag.translate(0,0,-.009);
    const arrow=new THREE.Mesh(ag,m('turnCap')); hHull(arrow,.007); ar.add(arrow);
    const tip=new THREE.Mesh(sph(.018,10,8),m('brass')); tip.position.y=.375; h.add(tip); }
  else if(id==='racer'){ // a racing helmet: a round shell with a rolled rim, a checkered stripe from front to back, a star roundel
    // on each side, and goggles pushed up on the front on a leather strap. The shell is an ellipsoid (A wide, B tall) round (0, Y0, 0)
    const A=.265, B=.23, Y0=-.02, TH=.56*Math.PI, onShell=(g,o)=>hWarp(g,v=>v.set(v.x*(A+o),v.y*(B+o)+Y0,v.z*(A+o)));
    const shell=new THREE.Mesh(onShell(new THREE.SphereGeometry(1,40,16,0,hTAU,0,TH),0),m('racer')); hHull(shell,.012); h.add(shell);
    h.add(hRing(A*Math.sin(TH),.024,m('racerRim'),.009,Y0+B*Math.cos(TH),8,48));
    // the stripe: little squares of the shell's own surface in a belt over the top (a sphere's equator, turned on its side)
    const belt=(p0,p1,t0,t1,o,mat)=>{ const g=new THREE.SphereGeometry(1,Math.max(2,Math.round((p1-p0)/.08)),2,p0,p1-p0,t0,t1-t0); g.rotateZ(Math.PI/2);
      return new THREE.Mesh(onShell(g,o),mat); };
    const P0=Math.PI/2+.5, P1=Math.PI*1.5+.16, W=.16, N=14, st=(P1-P0)/N;
    h.add(belt(P0-.03,P1+.02,Math.PI/2-W-.024,Math.PI/2+W+.024,.003,m('line')));
    for(let k=0;k<N;k++) for(let c=0;c<2;c++) h.add(belt(P0+k*st,P0+(k+1)*st,Math.PI/2+(c-1)*W,Math.PI/2+c*W,.007,m((k+c)%2?'frame':'racerRim')));
    for(const sx of [-1,1]){ const d=hV3(sx,.72,-.3).normalize(), p=hOnEllipsoid(d,A,B).add(hV3(0,Y0,0)), nrm=hV3(p.x/(A*A),(p.y-Y0)/(B*B),p.z/(A*A)).normalize();
      const disc=new THREE.Mesh(new THREE.CylinderGeometry(.062,.062,.014,24),m('racerRim')); disc.geometry.rotateX(Math.PI/2); hStick(disc,p.addScaledVector(nrm,.004),nrm);
      hHull(disc,.007); h.add(disc);
      const star=new THREE.Mesh(new THREE.ExtrudeGeometry(SHAPE_STAR(),{depth:.3,bevelEnabled:false}),m('crown')); star.scale.set(.042,.042,.042); star.position.z=.006;
      hHull(star,.005); disc.add(star); }
    // goggles pushed up on the front: a strap round the shell, two leather cups looking up, brass bezels and blue lenses
    const SY=.035, sr=A*Math.sqrt(1-Math.pow((SY-Y0)/B,2)); h.add(hRing(sr+.004,.017,m('goggle'),.007,SY,8,48));
    for(const sx of [-1,1]){ const az=sx*.34, p=hV3(Math.sin(az)*sr,SY+.012,Math.cos(az)*sr), nrm=hV3(Math.sin(az),.42,Math.cos(az)).normalize();
      const cup=new THREE.Group(); hStick(cup,p,nrm); h.add(cup);
      const body=hLathe([[0,-.03],[.068,-.03],[.074,-.01],[.07,.03],[0,.03]],24,m('goggle')); body.rotation.x=Math.PI/2; body.position.z=.012; hHull(body,.008); cup.add(body);
      const bez=hTorus(.058,.012,m('brass'),.006,hTAU,6,28); bez.position.z=.044; cup.add(bez);
      const lens=new THREE.Mesh(new THREE.CircleGeometry(.056,24),m('lensBlue')); lens.position.z=.043; cup.add(lens);
      const gl=new THREE.Mesh(new THREE.TorusGeometry(.036,.008,4,12,1.2),MC.hatGlint||(MC.hatGlint=new THREE.MeshBasicMaterial({color:C.glint})));
      gl.position.z=.046; gl.rotation.z=1.7; cup.add(gl); } }
  else if(id==='boat'){ // a folded paper boat, made from a page of the garden paper (lines of print), worn at a jaunty tilt: two hull
    // flaps that meet in points at the ends, a sail folded into a tent between them with a little red pennant on top, a creased
    // floor, and a raindrop resting on one end. The bottom edge arches over the crown
    const L=.33, B=.19, TH=.008, HT=.15, pts=(top,bot,half)=>{ const s=new THREE.Shape(); s.moveTo(-bot,-.03); s.quadraticCurveTo(0,.03,bot,-.03); s.lineTo(half,top); s.lineTo(-half,top); s.lineTo(-bot,-.03); return s; };
    // where a hull flap is at (x, y): it leans out toward the top and curves in to meet the other flap at both ends
    const zAt=(x,y,sd,o=0)=>sd*((.05+Math.max(0,y)*.32)*Math.max(0,1-Math.pow(Math.abs(x)/(L+.004),2.4))+TH+o);
    const flap=sd=>{ const g=new THREE.ExtrudeGeometry(pts(HT,B,L),{depth:TH*2,bevelEnabled:false,curveSegments:10}); g.translate(0,0,-TH);
      const p=g.attributes.position; for(let k=0;k<p.count;k++){ const x=p.getX(k), y=p.getY(k); p.setZ(k,zAt(x,y,sd,-TH)+p.getZ(k)); }
      g.computeVertexNormals(); const me=new THREE.Mesh(g,m('boat')); hHull(me,.009); return me; };
    h.add(flap(1),flap(-1));
    // a crease along each flap where the paper was folded up, and lines of print below it
    for(const sd of [-1,1]){ const cp=[]; for(let i=0;i<=12;i++){ const y=.1, x=-.27+i/12*.54; cp.push(hV3(x,y,zAt(x,y,sd,.003))); }
      h.add(hTube(cp,.0045,lineMat,{seg:24,rs:4}));
      for(const [y,x0,x1] of [[.072,-.2,-.04],[.072,0,.17],[.045,-.16,.06],[.045,.1,.15],[.018,-.1,.1]]){
        const lp=[]; for(let i=0;i<=4;i++){ const x=x0+(x1-x0)*i/4; lp.push(hV3(sd*x,y,zAt(x,y,sd,.002))); } h.add(hTube(lp,.0042,m('boatInk'),{seg:8,rs:4})); } }
    // the sail: a triangle of doubled paper pinched into a tent, wide at the base and closing to a ridge at the top
    const SH=.36, ss=new THREE.Shape(); ss.moveTo(-.19,0); ss.lineTo(.19,0); ss.lineTo(0,SH); ss.lineTo(-.19,0);
    const sg=new THREE.ExtrudeGeometry(ss,{depth:.08,bevelEnabled:false,curveSegments:2}); sg.translate(0,0,-.04);
    { const p=sg.attributes.position; for(let k=0;k<p.count;k++) p.setZ(k,p.getZ(k)*(.12+.88*(1-p.getY(k)/SH))); sg.computeVertexNormals(); }
    const sail=new THREE.Mesh(sg,m('boatIn')); hHull(sail,.009); h.add(sail);
    const onSail=(x,y,sd)=>hV3(x,y,sd*(.04*(.12+.88*(1-y/SH))+.003));
    for(const sd of [-1,1]){ h.add(hTube([onSail(0,.02,sd),onSail(0,SH-.03,sd)],.0045,lineMat,{seg:4,rs:4})); // its middle fold
      for(const [y,w] of [[.07,.11],[.12,.08],[.17,.055]]) for(const x0 of [-w-.012,.018]) h.add(hTube([onSail(x0,y,sd),onSail(x0+w*.8,y,sd)],.0038,m('boatInk'),{seg:4,rs:4})); }
    // a pennant on a little mast at the top
    h.add(hTube([hV3(0,SH-.02,0),hV3(0,SH+.09,0)],.008,m('stalk'),{seg:4,rs:6,line:.006}));
    const fs=new THREE.Shape(); fs.moveTo(0,0); fs.lineTo(.085,-.022); fs.lineTo(0,-.048); fs.lineTo(0,0);
    const fg=new THREE.ExtrudeGeometry(fs,{depth:.01,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelSegments:1}); fg.translate(0,0,-.005);
    const flag=new THREE.Mesh(fg,m('apple')); flag.position.set(.006,SH+.088,0); flag.rotation.y=-.35; hHull(flag,.006); h.add(flag);
    // the floor inside, so looking down into the boat shows paper, not the crown
    const fl=new THREE.Shape(); fl.moveTo(-L*.9,0); fl.quadraticCurveTo(0,.17,L*.9,0); fl.quadraticCurveTo(0,-.17,-L*.9,0);
    const floor=new THREE.Mesh(new THREE.ShapeGeometry(fl,12),m('boatIn')); floor.rotation.x=-Math.PI/2; floor.position.y=.04; h.add(floor);
    // a raindrop resting on the near end
    const drop=new THREE.Mesh(hDropGeo(.032),m('brolly')); drop.position.set(.21,.15,.06); drop.rotation.z=-.2; hHull(drop,.006); h.add(drop);
    h.rotation.z=.07; }
  else if(id==='apple'){ // an apple from the old orchard sitting on the head: a little wider at the shoulders with five soft lobes at
    // the bottom, a dimple top and bottom, darker streaks running down from the stalk, a curved stalk
    // with two leaves, a little shine, and a worm hole on the front with a cream rim
    const R=.17, Y=.135, shape=v=>{ const rho=Math.hypot(v.x,v.z), a=Math.atan2(v.z,v.x), w=(1+.09*v.y)*(1+.04*Math.cos(a*5)*Math.max(0,-v.y));
      v.set(v.x*w,v.y*.9-(v.y>0?.3:.15)*Math.exp(-Math.pow(rho*3.4,2))*Math.sign(v.y),v.z*w).multiplyScalar(R); v.y+=Y; return v; };
    const body=new THREE.Mesh(hWarp(new THREE.SphereGeometry(1,40,28),shape),m('apple')); hHull(body,.012); h.add(body);
    // a point on the apple's skin in direction d, and its outward normal
    const onSkin=d=>{ const v=d.clone().normalize(), p=shape(v.clone()), n=p.clone().sub(hV3(0,Y,0)).normalize(); return [p,n]; };
    const polar=(th,a)=>hV3(Math.sin(th)*Math.cos(a),Math.cos(th),Math.sin(th)*Math.sin(a));
    // streaks: thin darker stripes from the shoulders down the sides
    for(const [a,th0,len] of [[.3,.42,.55],[.95,.38,.75],[1.6,.45,.5],[2.3,.4,.7],[3.0,.44,.6],[3.7,.4,.72],[4.4,.46,.5],[5.1,.4,.68],[5.75,.43,.58]]){
      const sp=[]; for(let i=0;i<=6;i++){ const th=th0+len*i/6, [p,n]=onSkin(polar(th,a+.06*Math.sin(i))); sp.push(p.addScaledVector(n,.002)); }
      h.add(hTube(sp,.009,m('appleStreak'),{seg:12,rs:4,taper:t=>Math.sin(Math.PI*Math.min(1,.15+t*.85))})); }
    const top=Y+R*.9-R*.3+.004, st=[hV3(0,top-.02,0),hV3(.004,top+.04,0),hV3(.022,top+.09,0),hV3(.05,top+.12,0)];
    h.add(hTube(st,.017,m('stalk'),{seg:12,rs:7,line:.007,taper:t=>1-.3*t}));
    const tipb=new THREE.Mesh(sph(.012,8,6),m('stalk')); tipb.position.copy(st[3]); hHull(tipb,.006); h.add(tipb);
    for(const [s,ry,rz,c] of [[1,.7,.32,'leaf'],[.68,-2.3,.45,'lawn']]){
      const leaf=new THREE.Mesh(hLeafGeo(.18*s,.09*s,{cup:.025,th:.012,bend:.03,ws:14,hs:5}),m(c)); leaf.position.set(.004,top+.035,0); leaf.rotation.set(.35,ry,rz); hHull(leaf,.007); h.add(leaf);
      h.add(hTube([hV3(.01*s,0,0),hV3(.09*s,.003,0),hV3(.16*s,0,0)].map(v=>v.applyEuler(leaf.rotation).add(leaf.position).add(hV3(0,.007,0))),.0035,m('leafRib'),{seg:6,rs:4})); }
    const [hp,hn]=onSkin(hV3(.42,-.12,.9)), hole=new THREE.Group(); hStick(hole,hp.addScaledVector(hn,-.004),hn); h.add(hole);
    const rim=hTorus(.026,.009,m('appleFlesh'),.005,hTAU,6,20); hole.add(rim);
    const pit=new THREE.Mesh(new THREE.CircleGeometry(.026,16),m('burrow')); pit.position.z=.001; hole.add(pit);
    const [gp,gn]=onSkin(hV3(-.55,.55,.6)), gl=new THREE.Mesh(sph(.1,10,8),MC.hatGlint||(MC.hatGlint=new THREE.MeshBasicMaterial({color:C.glint})));
    gl.scale.set(.32,.18,.06); hStick(gl,gp.addScaledVector(gn,.002),gn); gl.rotation.z+=.7; h.add(gl); }
  else if(id==='flowerpot'){ // a little clay flowerpot worn upside down: a thick rolled lip round the head, the pot tapering up to
    // its drainage hole, and a seedling that pushed its way out of the hole (it sways from there)
    const pot=hLathe([[.236,.02],[.248,.075],[.205,.27],[.194,.288],[.17,.296],[0,.296]],48,m('flowerpot')); hHull(pot,.012); h.add(pot);
    const lip=hLathe([[.238,-.04],[.268,-.042],[.283,-.03],[.288,.02],[.284,.066],[.27,.08],[.24,.082]],56,m('flowerpotRim')); hHull(lip,.011); h.add(lip);
    const hole=new THREE.Mesh(new THREE.CircleGeometry(.04,20),m('burrow')); hole.rotation.x=-Math.PI/2; hole.position.y=.298; h.add(hole);
    h.add(hRing(.044,.009,m('flowerpot'),.005,.298,6,24));
    const sw=new THREE.Group(); sw.position.y=.29; sw.userData.anim={r:[.04,0,.08],f:1.4,env:.35}; h.add(sw);
    sw.add(hTube([hV3(0,-.02,0),hV3(.01,.05,0),hV3(-.008,.1,0),hV3(0,.14,0)],.017,m('leaf'),{seg:10,rs:6,line:.007,taper:t=>1-.25*t}));
    const lg=hLeafGeo(.19,.125,{cup:.04,tip:.8,ws:14,hs:5});
    for(const sd of [-1,1]){ const l=new THREE.Mesh(lg,m(sd<0?'leaf':'lawn')); l.position.set(0,.135,0); l.rotation.set(0,sd<0?Math.PI:0,.5); if(sd>0) l.scale.setScalar(.9); hHull(l,.008); sw.add(l); } }
  else if(id==='mole'){ // a mole friend popping out of a little molehill on the head: a velvety body, a pink snout with a round
    // nose, tiny eyes squeezed shut in the sun, and two big pink digging paws resting on the soil. It bobs and looks about
    const hill=new THREE.Mesh(hWarp(new THREE.SphereGeometry(1,40,12,0,hTAU,0,Math.PI/2),v=>{ const a=Math.atan2(v.z,v.x), r=Math.hypot(v.x,v.z);
      const k=1+.06*Math.sin(a*5+1)*r; v.set(v.x*.255*k,v.y*.13*(1+.08*Math.sin(a*3)),v.z*.255*k); }),m('hatDirt')); hill.position.y=-.035; hHull(hill,.012); h.add(hill);
    for(const [a,r,s] of [[.5,.2,.024],[1.9,.22,.02],[2.9,.19,.026],[4.2,.21,.022],[5.3,.2,.02],[3.6,.12,.018]]){ const cl=new THREE.Mesh(sph(.1,10,8),m('hatDirtDark'));
      cl.scale.set(s*10,s*7,s*10); const y=-.035+.13*Math.sqrt(Math.max(0,1-(r/.25)**2)); cl.position.set(Math.cos(a)*r,y+.004,Math.sin(a)*r); hHull(cl,.006); h.add(cl); }
    // the paws and arms stay put on the soil (mo); the body and face (hd) bob a little and turn to look about now and then,
    // round the body's own upright axis, so nothing swings through the hill
    const mo=new THREE.Group(); mo.scale.setScalar(1.4); mo.position.y=-.035; h.add(mo);
    const hd=new THREE.Group(); hd.scale.setScalar(1.4); hd.position.y=-.035; hd.userData.anim={p:[0,.014,0],r:[0,.32,0],f:1.3,env:.45}; h.add(hd);
    const body=new THREE.Mesh(hWarp(new THREE.SphereGeometry(1,28,20),v=>v.set(v.x*.115,v.y*.14,v.z*.105)),m('hatMole')); body.position.y=.14; hHull(body,.011); hd.add(body);
    const snout=new THREE.Mesh(sph(.1,16,12),m('hatMoleSnout')); snout.scale.set(.36,.3,.5); snout.position.set(0,.15,.1); snout.rotation.x=-.15; hHull(snout,.007); hd.add(snout);
    const nose=new THREE.Mesh(sph(.024,12,10),m('hatMoleSnout')); nose.scale.set(1.1,.95,.9); nose.position.set(0,.158,.148); hHull(nose,.006); hd.add(nose);
    for(const sd of [-1,1]){ // happy closed eyes, little curves on the fur
      const e=hTube([hV3(sd*.062,.196,.072),hV3(sd*.047,.206,.086),hV3(sd*.031,.198,.094)],.0065,lineMat,{seg:6,rs:4}); hd.add(e);
      const ch=new THREE.Mesh(sph(.1,10,8),m('cheek')); ch.scale.set(.17,.11,.06); ch.position.set(sd*.07,.15,.075); ch.lookAt(sd*.5,.15,.7); hd.add(ch);
      // a digging paw: a flat pink palm with four round fingers, resting on the hill in front
      const pw=new THREE.Group(); pw.position.set(sd*.095,.055,.115); pw.rotation.set(-1.15,0,sd*.35); mo.add(pw);
      const palm=new THREE.Mesh(sph(.1,14,10),m('hatMoleSnout')); palm.scale.set(.42,.36,.15); hHull(palm,.006); pw.add(palm);
      for(let k=0;k<4;k++){ const f=new THREE.Mesh(sph(.1,8,6),m('hatMoleSnout')); f.scale.set(.1,.12,.09); f.position.set((k-1.5)*.024,.038-Math.abs(k-1.5)*.004,0); hHull(f,.005); pw.add(f); }
      const arm=new THREE.Mesh(sph(.1,12,8),m('hatMole')); arm.scale.set(.34,.5,.3); arm.position.set(sd*.088,.09,.075); arm.rotation.set(-.7,0,sd*.45); hHull(arm,.007); mo.add(arm); } }
  else if(id==='propeller'){ // a propeller cap: six felt panels in two colours, a button on top, a short peak at the front, and a
    // two-bladed propeller on a little post that spins in the breeze
    const dome=new THREE.Group(); h.add(dome);
    for(let k=0;k<6;k++){ const pn=new THREE.Mesh(hWarp(new THREE.SphereGeometry(1,10,10,k*hTAU/6,hTAU/6,0,Math.PI/2),v=>v.set(v.x*.255,v.y*.215,v.z*.255)),m(k%2?'propB':'propA'));
      pn.position.y=-.02; dome.add(pn); }
    // one outline round the whole dome (the panels share its shape), and seams between the panels
    const shell=new THREE.Mesh(hWarp(new THREE.SphereGeometry(1,48,10,0,hTAU,0,Math.PI/2),v=>v.set(v.x*.255,v.y*.215,v.z*.255)),m('propA'));
    const ol=hHull(shell,.012); shell.remove(ol); ol.position.y=-.02; dome.add(ol);
    for(let k=0;k<6;k++){ const a=k*hTAU/6, pts=[]; for(let i=0;i<=8;i++){ const ph=i/8*Math.PI/2; pts.push(hV3(Math.cos(a)*Math.cos(ph)*.257,Math.sin(ph)*.217-.02,-Math.sin(a)*Math.cos(ph)*.257)); }
      dome.add(hTube(pts,.0045,lineMat,{seg:10,rs:4})); }
    h.add(hRing(.256,.012,m('propA'),.006,-.012,6,48));
    // the peak: a flat crescent jutting out at the front, tipped down a little
    const ps=new THREE.Shape(), N=24; for(let i=0;i<=N;i++){ const a=-1.15+i/N*2.3, r=.24+.13*Math.pow(Math.cos(a*1.3),1.4); ps[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r); }
    for(let i=N;i>=0;i--){ const a=-1.15+i/N*2.3; ps.lineTo(Math.sin(a)*.235,Math.cos(a)*.235); }
    const pg=new THREE.ExtrudeGeometry(ps,{depth:.012,bevelEnabled:true,bevelThickness:.005,bevelSize:.005,bevelSegments:1,curveSegments:4});
    const pk=new THREE.Group(); pk.position.y=-.01; pk.rotation.x=.14; h.add(pk);
    const peak=new THREE.Mesh(pg,m('propA')); peak.rotation.x=Math.PI/2; hHull(peak,.007); pk.add(peak);
    const btn=new THREE.Mesh(sph(.032,14,10),m('propB')); btn.scale.y=.6; btn.position.y=.195; hHull(btn,.007); h.add(btn);
    const post=new THREE.Mesh(new THREE.CylinderGeometry(.011,.013,.07,10),m('brass')); post.position.y=.23; hHull(post,.005); h.add(post);
    const spin=new THREE.Group(); spin.position.y=.268; spin.userData.anim={spin:[0,-5,0],gust:.5,gf:.5}; h.add(spin);
    for(const sd of [-1,1]){ const b=new THREE.Mesh(hWarp(new THREE.SphereGeometry(1,16,8),v=>{ const u=(v.x+1)/2; v.set(u*.17,v.y*.012,v.z*.034*(.6+.7*Math.sin(Math.PI*Math.min(1,u*1.1)))); }),m('propBlade'));
      b.rotation.set(sd*.3,sd<0?Math.PI:0,0); hHull(b,.006); spin.add(b); }
    const hub=new THREE.Mesh(sph(.024,12,10),m('propB')); hub.scale.y=.75; hHull(hub,.006); spin.add(hub); }
  else if(id==='frog'){ // a frog hood: a soft green hood over the top, back and sides of the head (open round the face), a pale
    // rolled rim, and two big friendly frog eyes on top. Built round the head's centre (hd undoes the hat slot's tilt)
    const hd=new THREE.Group(); hd.position.set(0,-.269,-.029); hd.rotation.x=.18; h.add(hd);
    const R=HEAD_R+.03, sm=(a,b,x)=>{ const t=Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t); };
    // how far down the hood reaches (angle from the top) at azimuth f (0 in front): above the eyes in front, down past the cheeks at the sides
    const reach=f=>{ const a=Math.abs(f); return .62+1.2*sm(.62,1.45,a)-.12*sm(2.1,3.1,a); };
    const at=(f,th,r=R)=>hV3(Math.sin(th)*Math.sin(f)*r,Math.cos(th)*r,Math.sin(th)*Math.cos(f)*r);
    const hood=new THREE.Mesh(hWarp(new THREE.SphereGeometry(1,64,22),v=>{ const f=Math.atan2(v.x,v.z), th=Math.acos(Math.max(-1,Math.min(1,v.y)))/Math.PI*reach(f);
      v.copy(at(f,th)); }),m('frog')); hHull(hood,.012); hd.add(hood);
    const rim=[]; for(let i=0;i<72;i++){ const f=-Math.PI+i/72*hTAU; rim.push(at(f,reach(f),R+.004)); }
    hd.add(hTube(rim,.024,m('frogLight'),{seg:144,rs:7,closed:true,line:.008}));
    for(const sd of [-1,1]){ // the eyes: green bumps on top, each with a big white eye, a dark pupil looking ahead and a glint
      const p=at(sd*.52,.52,R-.025), bump=new THREE.Mesh(sph(.12,20,14),m('frog')); bump.position.copy(p); hHull(bump,.011); hd.add(bump);
      const ep=p.clone().add(hV3(sd*.01,.05,.045)), eye=new THREE.Mesh(sph(.094,20,14),m('chef')); eye.position.copy(ep); hHull(eye,.009); hd.add(eye);
      const look=hV3(sd*.12,.42,1).normalize(), pu=new THREE.Mesh(sph(.05,14,10),m('pupil')); hStick(pu,ep.clone().addScaledVector(look,.082),look); pu.scale.z=.4; hd.add(pu);
      const gl=new THREE.Mesh(sph(.014,8,6),m('chef')); hStick(gl,ep.clone().addScaledVector(hV3(sd*.12-.35,.75,1).normalize(),.095),look); gl.scale.setScalar(1.2); gl.scale.z=.6; hd.add(gl);
      // a green eyelid over the back of each eye, so they look sleepy-friendly rather than startled
      const lid=new THREE.Mesh(new THREE.SphereGeometry(.099,20,8,0,hTAU,0,.95),m('frog')); lid.position.copy(ep); lid.rotation.x=-.5; hHull(lid,.008); hd.add(lid); }
    // a few darker spots scattered over the back and sides
    for(const [f,th,r] of [[2.6,.9,.05],[-2.4,1.15,.042],[3.1,1.45,.036],[1.9,1.55,.04],[-1.75,1.35,.046]]){ const sp=new THREE.Mesh(sph(.1,12,8),m('frogSpot'));
      hStick(sp,at(f,th,R-.002),at(f,th,1)); sp.scale.set(r*10,r*8,.12); hd.add(sp); }
    // two little nostrils between the eyes, at the front of the hood
    for(const sd of [-1,1]){ const n=new THREE.Mesh(sph(.012,8,6),lineMat); hStick(n,at(sd*.14,.5,R+.002),at(sd*.14,.5,1)); n.scale.set(1,.7,.4); hd.add(n); } }
  else if(id==='pirate'){ // a pirate's tricorn: a round crown, a brim turned up in three walls (the front one tall, with a gold coin
    // stamped with a star on it), a gold braid round the edge and a band
    const crown=hLathe([[.205,-.02],[.207,.06],[.196,.13],[.16,.18],[.09,.206],[0,.212]],40,m('pirate')); hHull(crown,.012); h.add(crown);
    // a brim point at distance d out from the crown's edge (y across its thickness), azimuth a (0 in front): folded up steeply in
    // the middle of each wall (front and the two at the back), flat and pointed at the three corners in between
    const fold=(a,d,y)=>{ const c=Math.cos(3*a), lift=Math.pow((1+c)/2,.7), A=lift*(Math.abs(a)<1?1.38:1.22), r=.2+d*Math.cos(A)-y*Math.sin(A), yy=d*Math.sin(A)+y*Math.cos(A);
      const ext=1+.22*(1-lift); return hV3(Math.sin(a)*(.2+(r-.2)*ext),yy+.004,Math.cos(a)*(.2+(r-.2)*ext)); };
    const brim=hLathe([[.2,.012],[.2,-.012],[.36,-.012],[.374,0],[.36,.012],[.2,.012]],72,m('pirate'));
    hWarp(brim.geometry,v=>{ const r=Math.hypot(v.x,v.z), a=Math.atan2(v.x,v.z); v.copy(fold(a,Math.max(0,r-.2),v.y)); }); hHull(brim,.011); h.add(brim);
    const ep=[]; for(let i=0;i<96;i++){ const a=-Math.PI+i/96*hTAU; ep.push(fold(a,.176,0)); }
    h.add(hTube(ep,.014,m('crown'),{seg:192,rs:6,closed:true,line:.007}));
    const band=new THREE.Mesh(new THREE.CylinderGeometry(.203,.206,.04,40,1,true),m('crown')); band.position.y=.02; h.add(band);
    // the coin on the front wall: lying on its outer face, a little star raised on it
    const p0=fold(0,.095,-.013), q=fold(0,.095,.013), nrm=p0.clone().sub(q).normalize();
    const coin=new THREE.Group(); hStick(coin,p0.clone().addScaledVector(nrm,.006),nrm); h.add(coin);
    const disc=new THREE.Mesh(new THREE.CylinderGeometry(.056,.056,.018,28),m('crown')); disc.rotation.x=Math.PI/2; hHull(disc,.007); coin.add(disc);
    coin.add(hTorus(.047,.006,m('coinLight'),0,hTAU,5,28));
    const st=new THREE.Mesh(new THREE.ExtrudeGeometry(SHAPE_STAR(),{depth:.2,bevelEnabled:true,bevelThickness:.06,bevelSize:.05,bevelSegments:1}),m('coinLight'));
    st.scale.setScalar(.03); st.position.z=.008; coin.add(st);
    h.rotation.x=.06; h.position.y=.004; }
  else if(id==='can'){ // a little tin watering can sitting on the head: a round body with two rolled bands, a fill hole on top, an
    // arched handle over it, and a long spout reaching forward to a rose that drips now and then
    const body=hLathe([[0,-.02],[.12,-.02],[.138,-.01],[.148,.03],[.152,.1],[.146,.17],[.13,.2],[.11,.212],[.07,.218],[0,.22]],40,m('canTin')); hHull(body,.012); h.add(body);
    h.add(hRing(.15,.011,m('canDark'),.006,.035,6,40), hRing(.15,.011,m('canDark'),.006,.155,6,40));
    const hole=hRing(.052,.014,m('canDark'),.006,.222,6,24); hole.position.z=-.04; h.add(hole);
    const dark=new THREE.Mesh(new THREE.CircleGeometry(.05,20),m('burrow')); dark.rotation.x=-Math.PI/2; dark.position.set(0,.223,-.04); h.add(dark);
    // the handle: a flat strap arching over the top from front to back
    h.add(hTube([hV3(0,.2,.1),hV3(0,.31,.07),hV3(0,.34,-.02),hV3(0,.3,-.11),hV3(0,.19,-.12)],.017,m('canDark'),{seg:20,rs:7,line:.007,post:v=>v.set(v.x*1.5,v.y,v.z)}));
    // the spout: from low on the front, up and forward, a little thinner at the end
    const sp=[hV3(0,.05,.13),hV3(0,.09,.23),hV3(0,.13,.33),hV3(0,.155,.42)];
    h.add(hTube(sp,.026,m('canTin'),{seg:16,rs:10,line:.008,taper:t=>1-.3*t}));
    // the rose: a flared cap facing along the spout, its face dotted with holes
    const dir=sp[3].clone().sub(sp[2]).normalize(), rose=new THREE.Group(); hStick(rose,sp[3].clone().addScaledVector(dir,.012),dir); h.add(rose);
    const cap=hLathe([[.018,-.02],[.03,0],[.05,.018],[.052,.026],[0,.026]],24,m('canDark')); cap.rotation.x=Math.PI/2; hHull(cap,.007); rose.add(cap);
    for(let k=0;k<7;k++){ const a=k/6*hTAU, rr=k<6?.026:0, d=new THREE.Mesh(sph(.0065,6,4),m('burrow')); d.position.set(Math.cos(a)*rr,Math.sin(a)*rr,.027); d.scale.z=.4; rose.add(d); }
    // drops falling from the rose's lower edge
    const lo=rose.position.clone().add(hV3(0,-.035,.02)), dg=hDropGeo(.017);
    [[-.012,0],[.014,.5]].forEach(([x,ph],i)=>{ const d=new THREE.Mesh(dg,m('water')); d.position.copy(lo).add(hV3(x,-.01,0)); hHull(d,.005);
      d.userData.anim={drip:[.13,.7+i*.15],ph}; h.add(d); });
    h.scale.setScalar(1.22); h.position.set(0,.014,-.03); }
  else if(id==='bucket'){ // a soft bucket hat: a rounded crown with a band, a brim sloping down all round, and rows of stitching
    const crown=hLathe([[.205,-.01],[.203,.06],[.196,.13],[.182,.168],[.15,.18],[.07,.184],[0,.185]],40,m('bucket')); hHull(crown,.012); h.add(crown);
    for(const y of [.1,.14]) h.add(hRing(.2,.0035,lineMat,0,y,4,40));
    const band=new THREE.Mesh(new THREE.CylinderGeometry(.205,.207,.05,40,1,true),m('bucketBand')); band.position.y=.025; hHull(band,.005); h.add(band);
    const brim=hLathe([[.2,.012],[.2,-.012],[.27,-.05],[.33,-.088],[.348,-.094],[.35,-.082],[.33,-.07],[.27,-.032],[.2,.012]],48,m('bucket')); hHull(brim,.011); h.add(brim);
    const top=[[.2,.012],[.27,-.032],[.33,-.07],[.35,-.082]], topY=r=>{ for(let i=1;i<top.length;i++) if(r<=top[i][0]){ const [r0,y0]=top[i-1], [r1,y1]=top[i]; return y0+(y1-y0)*(r-r0)/(r1-r0); } return -.082; };
    for(const r of [.25,.29,.325]) h.add(hRing(r,.0035,lineMat,0,topY(r)+.003,4,48));
    h.position.y=.01; }
  return hBake(h); }
let hatId=store.get('squirm-hat')||'none';
const chapterCleared=k=>{ const ch=CHAPTERS[k]; if(!ch) return false; for(let i=ch.from;i<=ch.to;i++) if(!isCleared(i)) return false; return true; };
const hatTest=h=>h[4]?h[4]():h[2]<0||chapterCleared(h[2]);
const hatUnlocked=h=>h[2]===-1||kept('h:'+h[0],()=>hatTest(h))();
function dressHat(g){ const slot=g&&g.userData.hatSlot; if(!slot) return; slot.clear();
  const h=HATS.find(x=>x[0]===hatId); if(!h||h[0]==='none'||!hatUnlocked(h)) return;
  const k=hatId+'|'+tintOf(hatId); if(!hatProto[k]) hatProto[k]=tinted(hatId,buildHat(hatId)); slot.add(wearAdd(hatProto[k].clone())); }
// ---------- worm colours and patterns ----------
// worm colours, earned with garden stars: [name, body, head, stars needed, cheek blush].
// Head and body share a hex: the head's toon sphere and the body's vertex colours render the same
// colour under the same light, so any difference shows as a seam at the neck.
const WORM_COLS=[['Blossom',0xFFB3C8,0xFFB3C8,0,0xEF6A8F],['Mint',0x7FD9B0,0x7FD9B0,15,0xFF6B99],['Butter',0xFFE58F,0xFFE58F,45,0xFF827C],['Lavender',0xCDB8F5,0xCDB8F5,90,0xF979A6],['Sky',0xA9D8F5,0xA9D8F5,150,0xFF6B91],
  ['Peach',0xFFC29A,0xFFC29A,210,0xF87569],['Teal',0x74CCD2,0x74CCD2,270,0xFF718B],['Cocoa',0xD6AE8C,0xD6AE8C,330,0xD66161],['Twilight',0xA4A6E4,0xA4A6E4,400,0xFD75AE],['Golden',0xF7BE4F,0xF7BE4F,480,0xFB776D],['Moonlight',0xD7DDF0,0xD7DDF0,520,0xF27FA8],['Sprout',0xBCE38A,0xBCE38A,600,0xFF7F8F],['Sage',0xB4CBB0,0xB4CBB0,640,0xF27E93],['Dusk',0xE2B4CF,0xE2B4CF,700,0xEF6A8F],['Seafoam',0x9EDFD0,0x9EDFD0,760,0xF2708E],['Orchid',0xDE9BE6,0xDE9BE6,900,0xF0679C],['Moonbeam',0xBFC8F2,0xBFC8F2,1100,0xF3779F]];
const starTotal=()=>LEVELS.reduce((a,l)=>a+(progress.stars[l.name]||0),0);
const coloursUnlocked=()=>WORM_COLS.filter(c=>starTotal()>=c[3]).length;
let wormCol=Math.max(0,Math.min(WORM_COLS.length-1,parseInt(store.get('squirm-colour')||'0',10)||0));
// worm patterns, earned with milestones: [id, name, how to earn, test]. Drawn by colorAt and tubeMat's shader
const PATTERNS=[['plain','Plain','',()=>true],
  ['stripes','Stripes','Earn 5 badges',counted(()=>[Object.keys(progress.badges).length,5])],
  ['spots','Spots','3 day daily streak',counted(()=>[progress.daily.best,3])],
  ['fade','Soft fade','Clear 5 meadow patches',counted(()=>[['easy','medium','hard'].reduce((a,d)=>a+progress.endless[d].cleared,0),5])],
  ['rainbow','Rainbow tail','Finish 8 chapters',counted(()=>[CHAPTERS.filter((ch,k)=>chapterCleared(k)).length,8])],
  ['bands','Bands','Crawl 2,000 moves',counted(()=>[(progress.stats.moves||0),2000])],
  ['sunset','Sunset','Finish 10 chapters',counted(()=>[CHAPTERS.filter((ch,k)=>chapterCleared(k)).length,10])],
  ['glitter','Glitter','Earn 25 badges',counted(()=>[Object.keys(progress.badges).length,25])],
  ['muddy','Muddy tail','Dig through 75 dirt mounds',counted(()=>[(progress.stats.digs||0),75])],
  ['twotone','Two-tone','Finish a patch after turning around 3 times in it',counted(()=>[(progress.stats.twistyWins||0),1])],
  ['candy','Candy stripe','Finish Secret passages',byChapter(37)],
  // these move (tubeMat's shader, uT)
  ['shimmer','Shimmer','3 stars on 100 patches',counted(()=>[LEVELS.filter(l=>progress.stars[l.name]===3).length,100])],
  ['glow','Glow worm','Finish 15 patches in the evening, 7 to 10 pm',counted(()=>[(progress.stats.evenings||0),15])],
  ['prism','Prism','Finish 30 daily patches',counted(()=>[(progress.stats.dailies||0),30])],
  ['starry','Starry','Finish 20 patches after dark',counted(()=>[(progress.stats.nightWins||0),20])]];
// extras and patterns stay unlocked once earned (kept in core/base.js; hats do the same in hatUnlocked)
EXTRAS.forEach(e=>{ if(e[0]!=='none') e[3]=kept('e:'+e[0],e[3]); });
PATTERNS.forEach(p=>{ if(p[0]!=='plain') p[3]=kept('p:'+p[0],p[3]); });
// at boot: note everything already earned, so a later update with new patches can't lock it again. The garden had 340
// patches before 1.27.0 added chapters 35-39: whoever had grown all of them had "every garden patch" and keeps its prizes.
function keepSweep(){ const k=progress.kept||(progress.kept={}), n=Object.keys(k).length;
  if(!k.v){ k.v=1; if(LEVELS.length>=340&&LEVELS.slice(0,340).every((l,i)=>isCleared(i))) k['e:butterfly']=Date.now(); }
  HATS.forEach(hatUnlocked); EXTRAS.forEach(e=>e[3]()); PATTERNS.forEach(p=>p[3]());
  if(Object.keys(k).length!==n) save(); }
// what finishing chapter k earns, for the garden map: its hat, else an extra or pattern marked with byChapter(k); null if nothing
function chapterReward(k){ const h=HATS.find(x=>x[2]===k); if(h) return {name:h[1],art:s=>hatArt(h[0],s)};
  const e=EXTRAS.find(x=>x[3].chapter===k); if(e) return {name:e[1],art:s=>extraArt(e[0],s)};
  const p=PATTERNS.find(x=>x[3].chapter===k); return p?{name:p[1],art:s=>patArt(p[0],s)}:null; }
const patternsUnlocked=()=>PATTERNS.filter(p=>p[3]()).map(p=>p[0]);
let wormPat=store.get('squirm-pattern')||'plain';
const patOn=()=>PATTERNS.some(p=>p[0]===wormPat&&p[3]())?wormPat:'plain';
function applyWormColour(){ curPat=patOn(); patU.value=PAT_ID[curPat]||0; if(wormCol>=coloursUnlocked()) wormCol=0; const c=WORM_COLS[wormCol];
  COL_A.setHex(c[1]); m('head').color.setHex(c[2]); cheekMat.color.setHex(c[4]); buildHomeBody(); }
// ---------- the worm's body: a tube rebuilt every frame through the segment anchors ----------
const tubePool=[], capPool=[];
function tubeGeo(geo,pts,rads,cols,extra,gs){
  const S=pts.length, RS=20, verts=S*RS;
  let pos=geo.getAttribute('position');
  if(!pos||pos.count!==verts){
    geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(verts*3),3));
    geo.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(verts*3),3));
    geo.setAttribute('color',new THREE.BufferAttribute(new Float32Array(verts*3),3));
    geo.setAttribute('pg',new THREE.BufferAttribute(new Float32Array(verts*3),3));
    const idx=[]; for(let j=0;j<S-1;j++) for(let r=0;r<RS;r++){ const a=j*RS+r, b=j*RS+(r+1)%RS, c=(j+1)*RS+r, d=(j+1)*RS+(r+1)%RS; idx.push(a,c,b, b,c,d); }
    geo.setIndex(idx); pos=geo.getAttribute('position');
  }
  const nor=geo.getAttribute('normal'), col=geo.getAttribute('color'), pg=geo.getAttribute('pg');
  const up=new THREE.Vector3(0,1,0), T=new THREE.Vector3(), side=new THREE.Vector3(), prev=new THREE.Vector3(1,0,0), U=new THREE.Vector3();
  for(let j=0;j<S;j++){
    const p=pts[j]; if(j<S-1) T.subVectors(pts[j+1],p); else T.subVectors(p,pts[j-1]); T.normalize();
    side.crossVectors(T,up); if(side.lengthSq()<1e-4) side.copy(prev); side.normalize(); prev.copy(side); U.crossVectors(side,T).normalize();
    const r=rads[j]+extra;
    for(let k=0;k<RS;k++){ const an=k/RS*Math.PI*2, ca=Math.cos(an), sa=Math.sin(an); const i=(j*RS+k)*3;
      const nx=side.x*ca+U.x*sa, ny=side.y*ca+U.y*sa, nz=side.z*ca+U.z*sa;
      pos.array[i]=p.x+nx*r; pos.array[i+1]=p.y+ny*r; pos.array[i+2]=p.z+nz*r;
      nor.array[i]=nx; nor.array[i+1]=ny; nor.array[i+2]=nz;
      if(cols){ col.array[i]=cols[j].r; col.array[i+1]=cols[j].g; col.array[i+2]=cols[j].b; }
      if(gs){ pg.array[i]=gs[j]; pg.array[i+1]=ca*r; pg.array[i+2]=sa*r; } }
  }
  pos.needsUpdate=true; nor.needsUpdate=true; col.needsUpdate=true; if(gs) pg.needsUpdate=true; geo.computeBoundingSphere();
}
function getTube(i){ if(!tubePool[i]){ const body=new THREE.Mesh(new THREE.BufferGeometry(),tubeMat), line=new THREE.Mesh(new THREE.BufferGeometry(),lineMat);
    body.castShadow=true; body.frustumCulled=false; line.frustumCulled=false; wormG.add(body,line); tubePool[i]={body,line}; } return tubePool[i]; }
function getCap(i){ if(!capPool[i]){ const c=new THREE.Mesh(sph(1,24,16),capMat.clone()); c.castShadow=true; const o=new THREE.Mesh(c.geometry,lineMat);
  c.add(o); c.userData.o=o; wormG.add(c); capPool[i]=c; } return capPool[i]; }
const WHITE=new THREE.Color(0xffffff), SUNSET=new THREE.Color(0xFF9A7A), SUNROSE=new THREE.Color(0xFF8FA8), MUD=new THREE.Color(0x8A5E43), RAINBOW=[0xFFB3C8,0xFFE08A,0x7FD9B0,0xA9D8F5,0xCDB8F5].map(c=>new THREE.Color(c));
let curPat='plain';
// a tint that turns round the colour wheel the short way, so Sunset on Mint or Sky glows instead of going muddy;
// a little paler and softer on the way, so the colours in between stay pastel. hk: how far the hue turns
const hsA={}, hsB={};
function hueMix(c,to,k,hk=k){ c.getHSL(hsA); to.getHSL(hsB); let dh=hsB.h-hsA.h; dh-=Math.round(dh); const w=Math.sin(Math.PI*hk)*Math.min(1,Math.abs(dh)*4);
  return c.setHSL((hsA.h+dh*hk+1)%1,(hsA.s+(hsB.s-hsA.s)*k)*(1-.45*w),hsA.l+(hsB.l-hsA.l)*k+.05*w); }
// the rainbow starts at the band nearest the body colour, so it grows out of the body without a grey blend
function rainbowFrom(base){ let b=0, bd=9; RAINBOW.forEach((c,i)=>{ const d=(c.r-base.r)**2+(c.g-base.g)**2+(c.b-base.b)**2; if(d<bd){ bd=d; b=i; } });
  return b; }
// sunset ends in coral, or in rose on a body that is already coral-ish (Peach, Cocoa) so it still shows
function sunsetTo(base){ base.getHSL(hsA); SUNSET.getHSL(hsB); const dh=Math.abs(hsA.h-hsB.h); return Math.min(dh,1-dh)<.05?SUNROSE:SUNSET; }
// body colour at place g (0 head, n-1 tail tip) as vertex colours: the tints that run along the body. Edges
// (rings, stripes, bands, spots, glitter) are drawn per pixel by tubeMat
const hsT={};
function twoTone(base){ base.getHSL(hsT); return new THREE.Color().setHSL((hsT.h+.45)%1,hsT.s*.82,Math.min(.86,hsT.l+.05)); }
function colorAt(g,n,pat=curPat,base=COL_A){ const c=base.clone(); if(n<=1) return c; const t=Math.min(1,Math.max(0,g/(n-1)));
  if(pat==='fade') c.lerp(WHITE,.6*t);
  else if(pat==='sunset') hueMix(c,sunsetTo(base),.75*t,t);
  // two-tone: the tail half takes the colour's opposite hue, blended softly across the middle
  // muddy tail: the tail end dipped in mud with a soft edge, and a few splashes up the body before it
  else if(pat==='muddy'){ const dip=Math.min(1,Math.max(0,(t-.58)/.16)), sp=t>.25&&t<.6?.6*Math.pow(Math.max(0,Math.sin(g*4.1+.6)),8):0;
    c.lerp(MUD,Math.max(.88*dip,sp)); }
  else if(pat==='twotone') c.lerp(twoTone(base),Math.min(1,Math.max(0,(t-.4)/.2)));
  else if(pat==='rainbow'){ const g0=(n-1)*.4; if(g>g0){ const u=(g-g0)*2, k=rainbowFrom(base)+Math.floor(u);
    c.lerp(tmpC.copy(RAINBOW[k%5]).lerp(RAINBOW[(k+1)%5],u%1),Math.min(1,(g-g0)*1.5)); } }
  return c; }
let crawlK=-1;
function radAt(g,n,anchors){ const i=Math.min(Math.floor(g),anchors.length-2), f=g-i;
  const sc=anchors[Math.max(0,i)].scale.x*(1-f)+anchors[Math.min(i+1,anchors.length-1)].scale.x*f;
  let r=(i===0? segR(0,n)+(segR(1,n)-segR(0,n))*f*f*(3-2*f) : segR(i,n)*(1-f)+segR(i+1,n)*f);
  if(g>.4) r*=1+.04*Math.cos(g*4*Math.PI);
  if(crawlK>=0 && n>1){ const pos=(1-crawlK)*(n-1); r*=1+.15*Math.sin(Math.PI*crawlK)*Math.exp(-((g-pos)*(g-pos))/.35); }
  return r*sc; }
const CORNER=.25, TIP_LEN=.24, TIP_K=.42;
function portalAt(p){ const c=tileAt(state,p[0],p[1]); return c>='1'&&c<='9'; }
function updateWorm(){
  const anchors=segMeshes.concat(tailExtras); const n=anchors.length; let ti=0, ci=0;
  if(wormG.visible && n){
    const idle = !animating && state.status==='play' && !reduceMotion;
    // under soft soil the body (never the head) sinks out of sight, and the heap on the tile hides it
    const P=anchors.map((a,i)=>{ const v=a.position.clone(); if(idle) v.y+=Math.sin(idleT*3-i*.8)*.02; if(i) v.y-=soilDepth(v)*.5; return v; });
    // the length the tints are spread over follows a growing or shrinking tail, so fade, sunset and rainbow glide
    const nP=anchors.reduce((a,s,i)=>a+(i?Math.min(1,s.scale.x):1),0);
    let chains=[], cur=[0];
    for(let i=1;i<n;i++){ if(P[i].distanceTo(P[i-1])>1.3){ chains.push(cur); cur=[i]; } else cur.push(i); }
    chains.push(cur);
    const segs=state.segs;
    for(const ch of chains){
      // control points with their position along the worm (G for the radius, Gp for the pattern, which keeps
      // running through a dive and down the tail tip so spots and glitter never stretch); ends next to a portal dive into it
      let pts=ch.map(i=>P[i]), G=ch.map(i=>i), Gp=G.slice(), diveFront=false, diveBack=false;
      const f=ch[0], l=ch[ch.length-1];
      // round the bends: each inner anchor is pulled a little toward its neighbours, so a corner or a U-turn
      // curves wider than the body is thick instead of pinching into a crease on its inside
      if(pts.length>=3) pts=pts.map((p,j)=>{ if(j===0||j===pts.length-1) return p; const a=pts[j-1], b=pts[j+1];
        return p.clone().set(p.x+((a.x+b.x)/2-p.x)*CORNER,p.y,p.z+((a.z+b.z)/2-p.z)*CORNER); });
      if(f>0 && f<segs.length && portalAt(segs[f-1])){ const q=partner(state,segs[f-1][0],segs[f-1][1]);
        if(q && Math.abs(q[0]-segs[f][0])+Math.abs(q[1]-segs[f][1])===1){ pts=[wp(q[0],q[1],-.3),wp(q[0],q[1],.12),...pts]; G=[f,f,...G]; Gp=[f-.9,f-.6,...Gp];
          diveFront=true; } }
      if(l>0 && l<segs.length-1 && l+1<n && portalAt(segs[l]) && P[l+1].distanceTo(P[l])>1.3){ pts=[...pts,wp(segs[l][0],segs[l][1],-.3)]; G=[...G,l];
        Gp=[...Gp,l+.4]; diveBack=true; }
      // out of a tunnel, one tile on and straight back into the same tunnel: a hairpin, the strand coming up
      // beside the one going down, instead of one tube folding back on itself
      // (the tail end too, when the tail is the bit still coming out of that tunnel)
      if(diveFront && ch.length===2 && l<segs.length){ const q=partner(state,segs[f-1][0],segs[f-1][1]);
        if(q && q[0]===segs[l][0] && q[1]===segs[l][1]){ diveBack=true;
          const a=P[l], b=P[f], dx=b.x-a.x, dz=b.z-a.z, dl=Math.hypot(dx,dz)||1, ux=dx/dl, uz=dz/dl, w=.16;
          const v=(o,y,sd,k)=>new THREE.Vector3(o.x-uz*w*sd+ux*k,y,o.z+ux*w*sd+uz*k);
          pts=[v(a,-.3,1,0),v(a,.12,1,0),v(b,b.y,.85,-.06),v(b,b.y,0,.13),v(b,b.y,-.85,-.06),v(a,a.y,-1,0),v(a,-.3,-1,0)];
          G=[f,f,f,f+.3,f+.6,l,l]; Gp=[f-.9,f-.6,f-.2,f+.1,f+.4,l,l+.4]; } }
      // the tail tapers to a soft point a little past the last anchor, resting on the ground
      let tipP=null, tipR=0; const tip=l===n-1 && !diveBack && ch.length>=2;
      if(tip){ const a=P[l], b=P[l-1], dx=a.x-b.x, dz=a.z-b.z, dl=Math.hypot(dx,dz)||1, rl=radAt(l,n,anchors);
        tipR=rl*TIP_K; tipP=new THREE.Vector3(a.x+dx/dl*TIP_LEN*anchors[l].scale.x,a.y-(rl-tipR),a.z+dz/dl*TIP_LEN*anchors[l].scale.x); pts=[...pts,tipP];
          G=[...G,l]; Gp=[...Gp,l+tipP.distanceTo(a)]; }
      if(pts.length>=2){
        // the neck starts low inside the head: its top stays under a hat's brim and its sides behind the cheeks
        if(ch[0]===0 && !diveFront) pts[0]=pts[0].clone().setY(pts[0].y-.08);
        const curve=new THREE.CatmullRomCurve3(pts,false,'centripetal');
        const S=(pts.length-1)*9+1, sp=[], rr=[], cc=[], gs=[];
        for(let j=0;j<S;j++){ const u=j/(S-1); sp.push(curve.getPoint(u)); const fi=u*(pts.length-1), i0=Math.floor(Math.min(fi,pts.length-1.0001)), t=fi-i0;
          const gg=G[i0]*(1-t)+G[i0+1]*t, gp=Gp[i0]*(1-t)+Gp[i0+1]*t; rr.push(radAt(gg,n,anchors)*(tip&&i0===pts.length-2?1-(1-TIP_K)*t*t:1));
            cc.push(dusty(colorAt(gp,nP))); gs.push(gp); }
        const tb=getTube(ti++); tb.body.visible=tb.line.visible=true; tubeGeo(tb.body.geometry,sp,rr,cc,0,gs);
          tubeGeo(tb.line.geometry,sp,rr.map(r=>r+.03*Math.min(1,r/.15)),null,0);
      }
      const ends=[]; if(!diveFront && f!==0) ends.push(f); if(!diveBack && (l!==f || ch.length===1) && l!==0) ends.push(l);
      for(const end of ends){ const c=getCap(ci++); const atTip=tip&&end===l, r=atTip?Math.max(.001,tipR):Math.max(.001,radAt(Math.min(end,n-1),n,anchors));
        c.visible=true; c.position.copy(atTip?tipP:P[end]); c.scale.setScalar(r); c.userData.o.scale.setScalar(1+.03*Math.min(1,r/.15)/r);
          c.material.color.copy(dusty(colorAt(atTip?Gp[Gp.length-1]:end,nP))); }
    }
  }
  for(let i=ti;i<tubePool.length;i++){ tubePool[i].body.visible=tubePool[i].line.visible=false; }
  for(let i=ci;i<capPool.length;i++) capPool[i].visible=false;
}
// ---------- the worm's idle life: looks, acts, blinks, naps ----------
// head: faces where it's going, then turns to look at you when resting
const angLerp=(a,b,t)=>{ let d=((b-a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI; return a+d*t; };
let blinkT=1.5, lookPhase='off', phaseT=0, lastExpr='smile';
const LOOK_DELAY=2.6, LOOK_TIME=4.2, AWAY_TIME=3.8;
// idle acts: small things the worm does by itself while the player thinks
let act=null, yawned=false;
const ACT_TIME={butterfly:3.4,stretch:1.7,wiggle:1.3,yawn:2.2};
function startAct(h,k){ act={k,t:0}; applyExpr(h,{butterfly:'wow',stretch:'joy',wiggle:'grin',yawn:'yawn'}[k]); if(k==='yawn') sfx('yawn'); }
function endAct(h){ if(!act) return; act=null; const b=h.userData.body; b.scale.set(1,1,1); h.rotation.z=0; h.userData.face.mouths.o.scale.set(1,1,1); }
let glanceT=0;
function burrowPos(){ for(let y=0;y<state.h;y++) for(let x=0;x<state.w;x++) if(state.grid[y][x]==='E') return wp(x,y); return null; }
function updateHead(dt){
  const h=segMeshes[0]; if(!h||!h.userData.body) return;
  const asleep=!animating && state.status==='play' && idleT-lastMoveT>25 && reactT<=0;
  if(asleep){ endAct(h); if(h.userData.expr!=='sleepy'){ applyExpr(h,'sleepy'); bumpStat('naps'); nappedHere=true; checkBadges(null); save(); } lookPhase='sleep';
    h.rotation.y=angLerp(h.rotation.y,Math.atan2(headDir[0],headDir[1]),1-Math.exp(-dt/1000*3));
      h.userData.body.rotation.x+=(.25-h.userData.body.rotation.x)*(1-Math.exp(-dt/1000*3));
    h.userData.face.eyes.forEach(e=>e.scale.set(1,.22,1)); zT-=dt/1000; if(zT<0&&!reduceMotion){ zT=1.3; snore(h); } return; }
  if(lookPhase==='sleep'){ lookPhase='off'; applyExpr(h,'smile'); }
  if(reactT>0){ reactT-=dt/1000; if(reactT<=0 && lookPhase!=='look') applyExpr(h,'smile'); }
  if(photoOn){ const k=1-Math.exp(-dt/1000*5); endAct(h);
    h.rotation.y=angLerp(h.rotation.y,Math.atan2(camera.position.x-h.position.x,camera.position.z-h.position.z),k);
    h.userData.body.rotation.x+=(-.4-h.userData.body.rotation.x)*k; blinkEyes(h,dt); return; }
  const idleNow=!animating && state.status==='play' && idleT-lastMoveT>LOOK_DELAY && reactT<=0;
  if(!idleNow){ if(lookPhase==='look'||act) applyExpr(h,'smile'); endAct(h); lookPhase='off'; phaseT=0; if(idleT-lastMoveT<1) yawned=false; }
  else { phaseT+=dt/1000;
    if(lookPhase==='off'){ lookPhase='look'; phaseT=0; newExpression(h); }
    else if(lookPhase==='look' && phaseT>LOOK_TIME){ lookPhase='away'; phaseT=0; applyExpr(h,'smile');
      if(!reduceMotion&&Math.random()<.6){ const ks=['stretch','wiggle']; if(flyers.children.length) ks.push('butterfly','butterfly');
        startAct(h,ks[Math.floor(Math.random()*ks.length)]); } }
    // a big yawn a few seconds before dozing off
    if(!yawned && !act && idleT-lastMoveT>21 && !reduceMotion){ yawned=true; lookPhase='away'; phaseT=0; startAct(h,'yawn'); }
    else if(lookPhase==='away' && phaseT>AWAY_TIME){ lookPhase='look'; phaseT=0; newExpression(h); } }
  const looking=lookPhase==='look';
  let moveYaw=Math.atan2(headDir[0],headDir[1]);
  if(glanceT>0){ glanceT-=dt/1000; const ex=burrowPos(); if(ex) moveYaw=Math.atan2(ex.x-h.position.x,ex.z-h.position.z); }
  const camYawR=Math.atan2(camera.position.x-h.position.x,camera.position.z-h.position.z);
  const k=1-Math.exp(-dt/1000*(looking?4:lookPhase==='away'?3.5:16));
  h.rotation.y=angLerp(h.rotation.y,looking?camYawR:moveYaw,k);
  let tilt=looking?-.45:0;
  if(act){ act.t+=dt/1000; const p=Math.min(1,act.t/ACT_TIME[act.k]), bell=Math.sin(p*Math.PI), b=h.userData.body;
    if(act.k==='butterfly'){ // follow the nearest butterfly with a look of wonder
      let best=null, bd=1e9; flyers.children.forEach(f=>{ const d=f.position.distanceToSquared(h.position); if(d<bd){ bd=d; best=f; } });
      if(best){ h.rotation.y=angLerp(h.rotation.y,Math.atan2(best.position.x-h.position.x,best.position.z-h.position.z),1-Math.exp(-dt/1000*5)); tilt=-.55; }
      if(p>.6&&h.userData.expr==='wow') applyExpr(h,'grin'); }
    if(act.k==='stretch'){ b.scale.set(1-.08*bell,1+.2*bell,1-.08*bell); tilt=-.35*bell; }
    if(act.k==='wiggle') h.rotation.z=Math.sin(act.t*20)*.13*(1-p);
    if(act.k==='yawn'){ tilt=-.42*bell; h.userData.face.mouths.o.scale.set(1+.4*bell,1+1.1*bell,1); }
    if(p>=1){ endAct(h); applyExpr(h,'smile'); } }
  h.userData.body.rotation.x+=(tilt-h.userData.body.rotation.x)*(act?1-Math.exp(-dt/1000*6):k);
  blinkEyes(h,dt);
}
function blinkEyes(h,dt){ blinkT-=dt/1000; let bl=1; if(blinkT<0){ bl=Math.max(.08,Math.abs(blinkT+.07)/.07);
  if(blinkT<-.14){ blinkT = Math.random()<.25 ? .18 : 1.8+Math.random()*2.5; } }
  h.userData.face.eyes.forEach(e=>{ const s=e.userData.baseS||1; e.scale.set(s,s*(e.userData.baseY||1)*bl,s); }); }
function newExpression(h){ let e; do{ e=EXPRS[Math.floor(Math.random()*EXPRS.length)]; }while(e===lastExpr); lastExpr=e; applyExpr(h,e);
  const b=h.userData.body; tween(320,(x,k)=>{ const s=1+Math.sin(k*Math.PI)*.08; b.scale.set(s,1/s,s); },()=>b.scale.set(1,1,1)); }

// ---------- tweens ----------
const tweens=[]; const dying=new Set();
// removes an effect or a board piece once its animation ends, and frees its GPU resources (disposeTree keeps
// the shared ones): eaten fruit, opened gates, sunk tiles, sparkles and ripples are gone from the board by the
// time the next patch is built, so nothing else would free them
function kill(o){ dying.add(o); return ()=>{ dying.delete(o); removeObj(o); disposeTree(o); }; }
function clearDying(){ dying.forEach(o=>{ removeObj(o); disposeTree(o); }); dying.clear(); }
function tween(dur,fn,done){ if(reduceMotion) dur=Math.min(dur,90); tweens.push({t:0,dur,fn,done}); }
const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;

// ---------- moves ----------
function canMove(){ return ['N','S','W','E'].some(d=>!step(state,d).blocked); }
function tryMove(dir){
  if(!dir||anyOverlay()||photoOn) return;
  if(animating){ if(queue.length<6) queue.push(dir); return; }
  const r=step(state,dir);
  if(r.blocked){ if(r.blocked==='over') return; queue.length=0; sfx('bump'); lastMoveT=idleT; react('oops',650);
    if(r.blocked==='locked') toast('This gate is locked. Find a key first.');
    if(r.blocked==='snail') toast('A snail is in the way. It will slide along soon.');
    if(r.blocked==='beetle'){ const h=state.segs[0], dd=DIRS[dir], bi=beetleAt(state,h[0]+dd[0],h[1]+dd[1]); beetleNope(bi);
      toast('The beetle can\'t budge that way. Something is behind it.'); }
    if(r.blocked==='water') toast('Too wet to cross here. Look for a bridge.');
    if(r.blocked==='bridge') toast('Bridges only go along their planks.');
    if(r.blocked==='flooded') toast('That puddle is full of water. Wait for the sun.');
    if(r.blocked==='sprout') toast('Just a seedling. It needs rain to grow into a leaf.');
    if(r.blocked==='hedge') toast('The hedge only opens while part of you rests on a flower.');
    if(r.blocked==='mole'){ const h=state.segs[0], dd=DIRS[dir]; moleNope(h[0]+dd[0],h[1]+dd[1]); bumpStat('moleBonks'); bonksHere++; if(!checkBadges(null).length) save();
      toast('The mole is up. It ducks back down after your next move.'); }
    if(r.blocked==='dig'){ const h=state.segs[0], dd=DIRS[dir]; digNope(h[0]+dd[0],h[1]+dd[1]); toast('Digging takes three segments. You\'re too short for this mound.'); }
    if(r.blocked==='petals'){ const h=state.segs[0], dd=DIRS[dir], gx=h[0]+dd[0], gy=h[1]+dd[1], P=POLL[tileAt(state,gx,gy).toUpperCase()]; petalsNope(gx,gy);
      toast(`These petals only open for ${P.n} pollen. Find a ${P.n} flower first.`); }
    if(r.blocked==='body'&&tileAt(state,state.segs[0][0]+DIRS[dir][0],state.segs[0][1]+DIRS[dir][1])===SOFT&&state.segs.length>2) toast('Soft soil lets you burrow past your body, but not fold back on yourself.');
    nudge(dir); return; }
  history.push(state); tallyMove(r); const prev=state; state=r.state; lastMoveT=idleT; clearHint(); saveResume(); bumpStat('moves'); dismissTutorial();
  if(r.ev.slide){ progress.stats.slideMax=Math.max(progress.stats.slideMax||0,r.ev.slide.length);
    slideSteps=r.ev.slide.slice(1).map(x=>({state:x.state,ev:x.ev})).concat([{state:r.state,ev:r.ev}]); state=r.ev.slide[0].state;
    animateMove(prev,r.ev.slide[0].ev,dir); return; }
  animateMove(prev,r.ev,dir);
}
// this patch's play, for the Clever crawling badges. The move tally is kept per move like history, so undo and a fresh
// start take it back: the mechanics the moves used (Combo gardener), turnarounds (Full circle) and weather toggles (Rain or
// shine). Mole bonks (Tiptoe) and a nap (Sleepy winner) aren't taken back by undo.
const freshHere=()=>({mechs:[],turns:0,rains:0});
let here=freshHere(), hereHist=[], bonksHere=0, nappedHere=false;
function tallyMove(r){ hereHist.push(here); const h={mechs:here.mechs.slice(),turns:here.turns,rains:here.rains};
  const use=k=>{ if(!h.mechs.includes(k)) h.mechs.push(k); }; if(r.ev.slide) use('slide');
  for(const ev of (r.ev.slide||[]).map(x=>x.ev).concat([r.ev])){
    if(ev.pushed) use('beetle'); if(ev.portal) use('tunnel'); if(ev.rain!==undefined){ use('rain'); h.rains++; } if(ev.swung) use('crank');
    if(ev.eaten==='+'||ev.eaten==='-') use('fruit'); if(ev.eaten==='K'||ev.eaten==='G') use('gate');
    if(ev.crumbled&&ev.crumbled.length) use('crumble'); if(ev.pollen) use('pollen'); if(ev.cross) use('soil');
    if(ev.turn){ use('turn'); h.turns++; } if(ev.dug) use('dig'); }
  here=h; }
function undoHere(){ here=hereHist.pop()||freshHere(); }
// a fresh start of the same patch (all: a new patch, so a nap in the last one doesn't count either)
function resetHere(all){ here=freshHere(); hereHist=[]; bonksHere=0; if(all) nappedHere=false; }
// what a finished patch tells the badges, for a win and a race alike
const patchCtx=()=>({home:true,combo:here.mechs.length,moles:/[MN]/.test(L.map.join('')),bonks:bonksHere,len:state.segs.length,napped:nappedHere});
function nudge(dir){ // the head leans toward the blocked spot and springs back
  const h=segMeshes[0]; if(!h) return; const base=h.position.clone(); const d=DIRS[dir]; animating++;
  const look=Math.atan2(d[0],d[1]); h.rotation.y=angLerp(h.rotation.y,look,.6);
  tween(260,(e,k)=>{ const s=Math.sin(k*Math.PI)*.13*(1-k*.3); h.position.set(base.x+d[0]*s,base.y,base.z+d[1]*s); },()=>{ h.position.copy(base); animating--; if(queue.length) tryMove(queue.shift()); });
}
let slideSteps=[];
function animateMove(prev,ev,dir,sliding){
  animating++;
  // a turnaround crawls onto the mushroom in the old order first; turnAround then swaps the ends
  let turned=null; if(ev.turn){ turned=state; state={...state,segs:state.segs.slice().reverse()}; }
  const d=DIRS[dir]; headDir=[d[0],d[1]];
  sfx(ev.portal?'portal':sliding?'slide':'move',state.moves);
  if(sliding) bumpStat('slides'); if(ev.eaten==='+'||ev.eaten==='-') bumpStat('fruit');
  { const t=ev.eaten&&sayFor(ev.eaten); if(t&&!sliding) wormSays(t,1400); }
  if(ev.eaten==='C') bumpStat('flags'); if(ev.eaten==='G') bumpStat('gates'); if(ev.portal) bumpStat('tunnels'); if(ev.rain===true) bumpStat('rains');
  if(ev.swung&&ev.swung.length) bumpStat('swings'); if(ev.crumbled&&ev.crumbled.length) bumpStat('crumbles',ev.crumbled.length);
  syncBoard(true); syncWeather(true); syncHedges(true); if(ev.snails) syncSnails(true,ev);
  if(ev.pushed){ pushBeetle(ev.pushed,sliding?95:queue.length?110:170); bumpStat('pushes');
    progress.stats.shoveMax=Math.max(progress.stats.shoveMax||0,ev.pushed.path.length); const bb=state.beetles[ev.pushed.i];
    if(bb&&tileAt(state,bb.x,bb.y)==='B') bumpStat('beetleFlower'); }
  if(ev.swung){ sfx('creak'); const it=cells[state.segs[0][1]][state.segs[0][0]].item; if(it&&it.userData.wheel){ const w=it.userData.wheel, z0=w.rotation.z;
    tween(600,(e)=>{ w.rotation.z=z0-e*Math.PI*1.5; }); }
    if(!ev.swung.length) toast('Nothing turned. Bridges with you on them stay put.',2400); }
  if(ev.pollen){ pollensHere.add(ev.pollen); if(pollensHere.size===3&&!progress.stats.allPollen) bumpStat('allPollen'); const h=state.segs[0];
    pollenPuff(wp(h[0],h[1],.25),ev.pollen); sfx('pollen'); bumpStat('dusts'); react('wow',700);
    if(!sliding){ const t=sayFor('pollen'); if(t) wormSays(t,1400); } }
  if(ev.dug){ bumpStat('digs'); if(!sliding){ const t=sayFor('D'); if(t) wormSays(t,1400); } }
  if(ev.cross){ dustPuff(wp(ev.cross[0],ev.cross[1],.05),C.softSoil); sfx('dig'); bumpStat('burrows'); }
  if(ev.rain!==undefined){ sfx(ev.rain?'rainOn':'rainOff');
    toast(ev.rain?'Rain is falling. Leaves grow, puddles fill.':'The sun is back. Puddles dry, leaves fold away.',2400); }
  const n=state.segs.length, on=prev.segs.length;
  while(segMeshes.length<n){ const t=prev.segs[on-1]; const s=makeSeg(segMeshes.length); s.position.copy(wp(t[0],t[1],.25)); s.scale.setScalar(.2);
    segMeshes.push(s); }
  const extras=segMeshes.splice(n); tailExtras=extras;
  const starts=segMeshes.map(s=>s.position.clone()), sc0=segMeshes.map(s=>s.scale.x);
  const targets=state.segs.map((p,i)=>wp(p[0],p[1],segY(i,n)));
  const viaP = ev.portal? wp(ev.via[0],ev.via[1],.3):null;
  const tele=segMeshes.map((s,i)=>{ if(i===0||starts[i].distanceTo(targets[i])<1.3) return null; const q=state.segs[i]; const pp=partner(state,q[0],q[1]);
    return pp ? {down:wp(pp[0],pp[1],-.3), up:wp(q[0],q[1],-.3)} : {down:starts[i].clone().setY(-.3), up:targets[i].clone().setY(-.3)}; });
  const ex0=extras.map(s=>s.position.clone()); const exT=extras.map((s,j)=>j===0?starts[n-1]:ex0[j-1]);
  const dur=sliding?95:queue.length?110:170;
  tween(dur,(e,k)=>{ crawlK=k;
    segMeshes.forEach((s,i)=>{
      const sc=sc0[i]+(1-sc0[i])*e;
      // the head crawls over the tunnel and sinks into it (the turf hides it), then pops up out of the partner
      if(i===0 && viaP){ if(k<.5){ const a=Math.min(1,k*3.2), b=Math.max(0,(k-.28)/.22); s.position.lerpVectors(starts[0],viaP,1-(1-a)*(1-a));
        s.position.y-=b*b*.58; s.scale.setScalar(1-.4*b); }
        else { const a=(k-.5)*2, u=1-(1-a)*(1-a); s.position.copy(targets[0]); s.position.y=-.28+(targets[0].y+.28)*u+Math.sin(a*Math.PI)*.06;
          s.scale.setScalar(.6+.4*u); } return; }
      if(tele[i]){ const t=tele[i]; if(k<.5) s.position.lerpVectors(starts[i],t.down,k*2); else s.position.lerpVectors(t.up,targets[i],(k-.5)*2);
        s.scale.setScalar(sc); return; }
      s.position.lerpVectors(starts[i],targets[i],e);
      if(i===0){ const sq=Math.sin(Math.PI*k)*.14; s.position.y+=Math.sin(Math.PI*k)*.08; s.scale.set(sc*(1+sq*.5),sc*(1-sq),sc*(1+sq*.5)); }
      else { s.scale.setScalar(sc); s.position.y+=Math.sin(Math.PI*k)*(i%2?.07:.02); }
    });
    extras.forEach((s,j)=>{ if(ex0[j].distanceTo(exT[j])<1.3) s.position.lerpVectors(ex0[j],exT[j],e); else s.position.y=ex0[j].y-e*.4; s.scale.setScalar(Math.max(.01,(1-e)*.7)); });
  },()=>{
    crawlK=-1; extras.forEach(removeObj); tailExtras=[]; squishTile(state.segs[0]);
    segMeshes.forEach(s=>s.scale.setScalar(1));
    if(ev.portal) burst(wp(ev.via[0],ev.via[1],.3),C.portal[tileAt(state,ev.via[0],ev.via[1])]||0xffffff);
    if(turned){ state=turned; turnAround(after); } else after(); });
  function after(){
    animating--; lastMoveT=idleT;
    if(slideSteps.length){ const p=state, nx=slideSteps.shift(); state=nx.state; animateMove(p,nx.ev,dir,true); return; }
    updateHUD(); if(state.status!=='won'&&checkBadges(null).length===0) save();
    if(state.status==='won') return winSeq();
    if(ev.exitNote) toast(ev.exitNote==='flags'?'The burrow opens once every flag is touched.':`This burrow fits a length of ${state.exitLen}. You're ${state.segs.length}.`);
    else if(!canMove()){ queue.length=0; sfx('stuck'); pulse($('undoBtn')); toast('No way forward from here. Undo, or hold Undo to start over.',3600); }
    if(queue.length) tryMove(queue.shift());
  }
}
// after a turnaround mushroom: the head ducks down in a swirl where it is and pops up where the tail was
let turnsHere=0;
function turnAround(done){ const h=segMeshes[0], n=state.segs.length, at=h.position.clone(); sfx('turn'); bumpStat('turns'); turnsHere++;
  const a=state.segs[0], b=state.segs[1]; if(b) headDir=[a[0]-b[0],a[1]-b[1]];
  const place=()=>{ state.segs.forEach((p,i)=>segMeshes[i].position.copy(wp(p[0],p[1],segY(i,n)))); h.rotation.y=Math.atan2(headDir[0],headDir[1]); };
  burst(at,C.turnCap); if(reduceMotion){ place(); done(); return; }
  tween(150,(e)=>{ h.scale.setScalar(1-.9*e); h.position.y=at.y-e*.3; h.rotation.y+=.35; },()=>{
    place(); const to=h.position.clone(); burst(to,C.turnCap);
    tween(230,(e,k)=>{ h.scale.setScalar(.1+.9*e); h.position.y=to.y+Math.sin(k*Math.PI)*.14; },()=>{ h.scale.setScalar(1); h.position.copy(to); react('wow',700); done(); }); }); }
function squishTile(p){ if(reduceMotion) return; const c=cells[p[1]]&&cells[p[1]][p[0]]; if(!c||!c.tile) return; const t=c.tile, y0=0;
  tween(260,(e,k)=>{ t.position.y=y0-Math.sin(k*Math.PI)*.045; },()=>{ t.position.y=y0; }); }
function winSeq(){
  animating++; queue.length=0; sfx('win'); react('joy',5000); const ex=state.segs[0]; const target=wp(ex[0],ex[1],0);
  const n=segMeshes.length; const cell=cells[ex[1]][ex[0]]; if(cell.item&&cell.item.userData.sprite) cell.item.userData.sprite.visible=false;
  burst(wp(ex[0],ex[1],.4),C.ready); burst(wp(ex[0],ex[1],.6),C.flag);
  if(!reduceMotion){ const c=wp(ex[0],ex[1],0); for(let i=0;i<8;i++){ const f=bloom(.01); const a=i/8*Math.PI*2;
    f.position.set(c.x+Math.cos(a)*.62,.0,c.z+Math.sin(a)*.62); fx.add(f);
      const d=i*70; tween(500+d,(e,k)=>{ const t=Math.max(0,(k*(500+d)-d)/500); f.scale.setScalar(Math.max(.01,1.1*t*(1+Math.sin(t*Math.PI)*.35))); }); } }
  const total=500+n*90;
  tween(total,(e,k)=>{ segMeshes.forEach((s,i)=>{ const st=i*90/total; const kk=Math.max(0,Math.min(1,(k-st)/(1-st)));
    const path=state.segs.slice(0,i+1).reverse().map(p=>wp(p[0],p[1],segY(i,n))); path.push(target.clone().setY(-.3));
    const f=kk*(path.length-1); const a=Math.floor(Math.min(f,path.length-1.001)); const t=f-a;
    s.position.lerpVectors(path[a],path[a+1],t);
    s.scale.setScalar(a>=path.length-2?Math.max(.02,1-t*.98):1); }); },
    ()=>{ animating--; wormG.visible=false; onWin(); });
}
function petals(){ if(reduceMotion) return; const box=$('petals'); box.innerHTML='';
  const cols=['var(--petal)','var(--honey)','var(--lilac)','var(--berry)','var(--leaf)'];
  for(let i=0;i<36;i++){ const p=document.createElement('i'); p.style.left=Math.random()*100+'%'; p.style.background=cols[i%cols.length];
    p.style.animationDelay=(Math.random()*.9)+'s'; p.style.animationDuration=(2+Math.random()*1.5)+'s'; box.appendChild(p); }
  setTimeout(()=>box.innerHTML='',4200); }
function starsFor(mv,par,hinted){ let s = mv<=par?3 : mv<=Math.ceil(par*1.3)?2 : 1; if(hinted) s=Math.min(s,2); return s; }
const STAR=(on,i)=>`<svg class="star ${on?'on':''}" style="animation-delay:${.15+i*.18}s" width="44" height="44" viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z" style="fill:${on?'var(--honey)':'var(--edge)'}" stroke="#5B4436" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
let shareText='', newBest=false, chapterDone=null;
// shared links carry ?ref=<where> so the stats can tell which sharing brings people in (GoatCounter campaigns)
const shareURL=ref=>GAME_URL?GAME_URL+'?ref='+ref:'';
const shareLine=(what,mv,par,st,ref)=>`Squirm, ${what}: ${mv} moves (par ${par}) ${'★'.repeat(st)}${'☆'.repeat(3-st)}`+(GAME_URL?'\n'+shareURL(ref):'');
// the daily's share, spoiler-free like the word games: a square per move (green within par, yellow past it, ten to a
// row, the worm at the end), then moves, par, hints and the streak. Very long runs show their first 50 squares and a count.
function dailyShare(k,mv,par,st,streak,hints){ const d=new Date(k+'T12:00:00'), day=isNaN(d)?k:d.toLocaleDateString('en-GB',{day:'numeric',month:'short'});
  const n=Math.min(mv,50), cells=[...Array(n)].map((_,i)=>i<par?'🟩':'🟨'); cells.push('🪱');
  const rows=[]; for(let i=0;i<cells.length;i+=10) rows.push(cells.slice(i,i+10).join(''));
  if(mv>n) rows[rows.length-1]+=` +${mv-n}`;
  const notes=[`${mv} moves, par ${par}`,hints?`${hints} ${hints===1?'hint':'hints'}`:'no hints',streak>1?`${streak} day streak`:''].filter(Boolean).join(' · ');
  return [`Squirm daily, ${day} ${'★'.repeat(st)}${'☆'.repeat(3-st)}`,...rows,notes,shareURL('daily')].filter(Boolean).join('\n'); }
// what the wardrobe held when the patch started, so the win card also lists what a move earned on the way (50 gates...)
let winHats=[], winExtras=[];
function wardSnap(){ winHats=HATS.filter(hatUnlocked).map(h=>h[0]); winExtras=EXTRAS.filter(e=>e[3]()).map(e=>e[0]); }
// a won patch (garden, daily or meadow, not a race) for the win counters: the weather, the time of day, a run of 3-star
// wins and a run of different hats (progress.runs keeps the current runs), and a Saturday win for a weekend. Returns true
// when this win finishes a weekend: a Sunday after a Saturday win.
const TOD_BIT={morning:1,day:2,evening:4,night:8};
function noteWin(st){ const S=progress.stats, R=progress.runs=Object.assign({stars:0,hats:[],sat:''},progress.runs), now=new Date(), tod=todOf(now);
  if(state.raining) bumpStat('rainyWins');
  S.tods=(S.tods||0)|TOD_BIT[tod]; if(tod==='evening'||tod==='night') bumpStat('nightWins');
  R.stars=st===3?R.stars+1:0; S.starRun=Math.max(S.starRun||0,R.stars);
  R.hats=hatId==='none'?[]:R.hats.slice(R.hats.lastIndexOf(hatId)+1).concat([hatId]).slice(-3);
  const y=new Date(now); y.setDate(y.getDate()-1);
  if(now.getDay()===6) R.sat=dateKey(now);
  return now.getDay()===0&&R.sat===dateKey(y); }
function onWin(){ shareText=''; newBest=false; chapterDone=null; const coloursBefore=coloursUnlocked(), patsBefore=patternsUnlocked();
  const par=curPar(), mv=state.moves; const st=starsFor(mv,par,hintsUsed>0); clearResume();
  if(mode==='race'){ raceWin(mv,par,st); return; }
  const titles=['Snug as a bug!','Home sweet burrow!','Wiggle well done!','Cozy and curled up!'];
  const gifts=[], gift=(ico,t,sub,hot)=>gifts.push({ico,t,sub,hot});
  const seedGift=(n,why)=>n?gift(art('hintseed',26),`+${n} hint ${n===1?'seed':'seeds'}`,`${why?why+'. ':''}${progress.seeds} in your pouch`,true)
    :gift(art('hintseed',26),'Your pouch is full',`${SEED_MAX} hint seeds, ready for the garden`);
  if(mode==='garden'){
    const nm=LEVELS[li].name, best=progress.best[nm]; if(best==null) stat('clear/'+pad3(li+1)); if(best!=null&&mv<best) newBest=true;
      if(best==null||mv<best) progress.best[nm]=mv;
    const ch=CHAPTERS.find(c=>li>=c.from&&li<=c.to); const wasDone=ch&&best!=null; if(ch && best==null){ let all=true;
      for(let i=ch.from;i<=ch.to;i++) if(i!==li&&!isCleared(i)) all=false; if(all) chapterDone=ch.name; }
    progress.stars[nm]=Math.max(progress.stars[nm]||0,st);
    const last=li===LEVELS.length-1;
    $('winTitle').textContent = last ? 'The whole garden!' : chapterDone ? 'Chapter complete!' : titles[li%titles.length];
    if(chapterDone){ stat('chapter/'+String(CHAPTERS.indexOf(ch)+1).padStart(2,'0')); const rw=chapterReward(CHAPTERS.indexOf(ch)); gift(rw?rw.art(28):art('book',26),`${chapterDone} finished`,'The whole chapter is grown',true); }
    if(!chapterDone && ch){ let left=0; for(let i=ch.from;i<=ch.to;i++) if(i!==li&&!isCleared(i)) left++; if(left) gift(art('sprout',26),`${left} more in ${ch.name}`,`Patch ${li-ch.from+1} of ${ch.to-ch.from+1} grown`); }
    // 5. say so when the next patch opens a new chapter
    const nextCh=!last&&CHAPTERS.find(c=>c.from===li+1);
    $('winNext').textContent = last&&allCleared() ? "What's next?" : last ? 'Back to patch 1' : nextCh ? 'Next chapter' : 'Next patch';
    if(nextCh) gift(art('flag',26),`Next up: ${nextCh.name}`,'A new chapter opens');
    shareText=shareLine(`patch ${li+1} (${nm})`,mv,par,st,'win');
  } else if(L.daily){
    const D=progress.daily, k=L.daily, prev=D.results[k];
    if(!prev){ bumpStat('dailies'); stat('daily'); const y=new Date(); y.setDate(y.getDate()-1); const yk=dateKey(y);
      D.streak = D.last===yk ? D.streak+1 : 1; D.best=Math.max(D.best,D.streak); D.last=k;
      seedGift(addSeeds(hintsUsed?1:2)+(D.streak%7===0?addSeeds(1):0),D.streak%7===0?'With a streak bonus':''); }
    if(!prev||mv<prev.moves) D.results[k]={moves:mv,stars:Math.max(st,prev?prev.stars:0)};
    const old=new Date(); old.setDate(old.getDate()-90); const ok=dateKey(old); for(const d in D.results) if(d<ok) delete D.results[d];
    $('winTitle').textContent="Today's patch, done!"; $('winNext').textContent='Back home'; shareRemindState();
    gift(art('flame',26),`${D.streak} day streak`,`Your best is ${D.best}. See you tomorrow!`,D.streak>1);
    shareText=dailyShare(k,mv,par,st,D.streak,hintsUsed);
  } else {
    const e=progress.endless[endlessDiff]; e.cleared++; stat('meadow/'+endlessDiff); e.streak++; e.best=Math.max(e.best,e.streak); e.stars+=st;
    $('winTitle').textContent = titles[e.cleared%titles.length];
    $('winNext').textContent = 'Grow another'; setTimeout(startPrefetch,900);
    // seeds for a meadow patch solved without hints, and one more for the first of the day
    if(hintsUsed) gift(art('hintseed',26),'No hint seeds this time','Solve a meadow patch without hints to earn them');
    else { const first=progress.meadowDay!==todayKey(); progress.meadowDay=todayKey(); seedGift(addSeeds(endlessDiff==='hard'?2:1)+(first?addSeeds(1):0),first?'With a first-of-the-day bonus':''); }
    shareText=shareLine(`${DIFF_NAME[endlessDiff].toLowerCase()} endless patch, streak ${e.streak}`,mv,par,st,'meadow');
    gift(art(DIFF_ICON_KEY[endlessDiff],26),`${DIFF_NAME[endlessDiff]} streak ${e.streak}`,`${e.cleared} cleared, best streak ${e.best}`,e.streak>1&&e.streak===e.best);
  }
  if(turnsHere>=3) bumpStat('twistyWins');
  { const hr=new Date().getHours(); if(hr>=15&&hr<17) bumpStat('teatime'); if(hr>=19&&hr<22) bumpStat('evenings'); }
  const weekend=noteWin(st);
  if(mode==='garden'&&!hintsUsed) progress.clean[LEVELS[li].name]=true;
  save(); askPersist();
  const hatsBefore=winHats;
  const earned=checkBadges({won:true,mv,par,secs:playT,hour:new Date().getHours(),undos:undosHere,hinted:hintsUsed>0,weekend,...patchCtx()});
  earned.forEach(b=>gift(art(b[1],26),b[2],'New badge',true));
  const newHat=HATS.find(h=>h[0]!=='none'&&hatUnlocked(h)&&!hatsBefore.includes(h[0]));
  if(newHat) gift(hatArt(newHat[0],28),newHat[1],'New hat for your wardrobe',true);
  const newEx=EXTRAS.find(e=>e[0]!=='none'&&e[3]()&&!winExtras.includes(e[0])); if(newEx) gift(extraArt(newEx[0],28),newEx[1],'New extra for your wardrobe',true);
  const newPat=patternsUnlocked().find(x=>!patsBefore.includes(x)); if(newPat){ const p=PATTERNS.find(x=>x[0]===newPat);
    gift(patArt(p[0],30),p[1],'New worm pattern',true); }
  if(coloursUnlocked()>coloursBefore){ const ci=coloursUnlocked()-1; gift(patArt(patOn(),30,ci),WORM_COLS[ci][0],'New worm colour',true); }
  // a nudge to race a friend: after a 3-star garden (once 5 patches are grown) or daily win, while they've raced fewer than
  // 3 times, once a day
  if(st===3&&!hintsUsed&&(L.daily||mode==='garden'&&LEVELS.filter((l,i)=>isCleared(i)).length>=5)&&raceOK()&&(progress.stats.races||0)<3&&progress.raceNudge!==todayKey()){ progress.raceNudge=todayKey(); save();
    gifts.push({ico:art('race',26),t:'Race a friend',sub:'Send a link and see who reaches the burrow first',act:'winRace'}); }
  { const bg=bonusGift(); if(bg) gifts.push(bg); }
  $('winStars').innerHTML=[0,1,2].map(i=>STAR(i<st,i)).join('');
  $('winSub').textContent = hintsUsed ? `You used ${hintsUsed} ${hintsUsed===1?'hint':'hints'}. Solve it on your own for 3 stars.` : mv<=par ? 'Right on par. Lovely crawling!' : `There's a shorter way, in ${par} moves.`;
  $('winStats').innerHTML=`<span class="${mv<=par?'good':''}">${mv}<small>moves</small>${newBest?'<em>New best</em>':''}</span><span>${par}<small>par</small></span><span>${playTime()}<small>time</small></span>`;
  // the rewards first, then progress notes
  gifts.sort((a,b)=>(b.hot?1:0)-(a.hot?1:0));
  gifts.sort((a,b)=>(a.act?1:0)-(b.act?1:0)); // a nudge goes last (Games Hub: the maths bonus)
  $('winGifts').innerHTML=gifts.map(g=>g.act?`<button class="gift go${g.act==='winBonus'?' bonus-offer':''}" id="${g.act}"><span class="gi" aria-hidden="true">${g.ico}</span><span><b>${g.t}</b><small>${g.sub}</small></span>${UI_ICON.chev||''}</button>`
    :`<div class="gift ${g.hot?'hot':''}"><span class="gi" aria-hidden="true">${g.ico}</span><span><b>${g.t}</b><small>${g.sub}</small></span></div>`).join('');
  $('winOv').querySelector('.dialog').classList.toggle('offer-waiting',!!$('winBonus')); wireBonus(); HUB.flush(true);
  if($('winRace')) $('winRace').onclick=()=>{ window.addEventListener('popstate',()=>setTimeout(()=>{ ensureAudio(); raceOpen(); },60),{once:true}); window.history.back(); };
  $('winGifts').scrollTop=0;
  for(let i=0;i<st;i++) setTimeout(()=>buzz(12),200+i*180);
  if(!reduceMotion) for(let i=0;i<st;i++) tone([784,988,1318][i],.25,{vol:.1,delay:.2+i*.18});
  photoInfo={title:mode==='garden'?`${li+1}. ${LEVELS[li].name}`:L.daily?"Today's patch":'A meadow patch',st};
  $('winReplay').hidden=false; $('winShare').hidden=!shareText; petals(); show('winOv'); pushLayer('win');
  stagger([$('winStats'),...qa($('winGifts'),'.gift'),$('winNext'),document.querySelector('.win-acts')],'rise',380,70,8);
}
// ---------- photo mode ----------
// from the win dialog: the HUD steps aside, the worm pops its head out of the burrow and looks at you, and
// Snap saves (or shares) the garden with a little caption. Back returns to the win dialog.
let photoOn=false, photoInfo=null, photoFrom='win';
const photoFrame=()=>({top:Math.max(24,window.innerHeight*.06),bot:window.innerHeight-130});
function enterPhoto(){ if(photoOn) return; photoOn=true; orbit=null; ptrs.clear(); $('photoReset').hidden=true;
  setTimeout(()=>{ if(photoOn) toast(matchMedia('(pointer: coarse)').matches?'Drag to look around. Pinch to zoom, two fingers to move.':'Drag to look around. Right-drag to move, scroll to zoom.',3200); },700);
  photoFrom=isOpen('winOv')?'win':'game'; hide('winOv'); pushLayer('photo'); document.body.classList.add('photo'); $('photoBar').hidden=false;
  glideCamera(photoFrame());
  stagger(qa($('photoBar'),'button'),'rise',120,60);
  if(photoFrom==='game'){ const h=segMeshes[0]; if(h){ applyExpr(h,'joy'); reactT=1e6; } return; }
  const ex=state.segs[0], at=wp(ex[0],ex[1],0), h=segMeshes[0]; wormG.visible=true;
  segMeshes.forEach((sg,i)=>{ sg.position.copy(at).setY(-.3-i*.05); sg.scale.setScalar(i<3?1:.02); });
  if(h){ h.scale.setScalar(1); applyExpr(h,'joy'); reactT=1e6;
    tween(650,(e,k)=>{ const b=1-Math.pow(1-k,3); h.position.y=-.3+(.5+Math.sin(k*Math.PI)*.08)*b; }); } }
function exitPhoto(){ if(!photoOn) return; photoOn=false; orbit=null; ptrs.clear(); document.body.classList.remove('photo'); $('photoBar').hidden=true;
  reactT=0; glideCamera(); if(photoFrom==='win') show('winOv'); else { const h=segMeshes[0]; if(h) applyExpr(h,'smile'); lastMoveT=idleT; } }
function posePhoto(){ const h=segMeshes[0]; if(!h) return; newExpression(h); reactT=1e6; }
async function snapPhoto(){ renderer.render(scene,camera); const src=renderer.domElement, W=src.width, H=src.height;
  const c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d'); g.drawImage(src,0,0);
  // caption: a cream plaque with the patch and its stars, and the game's name
  const css=getComputedStyle(document.documentElement), tok=k=>css.getPropertyValue(k).trim()||'#000', u=Math.min(W,H)/390;
  const title=photoInfo?photoInfo.title:'Squirm', st=photoInfo?photoInfo.st:0; if(!g.roundRect) g.roundRect=g.rect;
  g.font=`800 ${Math.round(17*u)}px "Baloo 2", sans-serif`; const tw=g.measureText(title).width;
  const pw=Math.max(tw,64*u)+32*u, ph=64*u, px=16*u, py=H-ph-18*u, r=18*u;
  g.fillStyle='rgba(91,68,54,.22)'; g.beginPath(); g.roundRect(px,py+4*u,pw,ph,r); g.fill();
  g.fillStyle='#FFF8EA'; g.strokeStyle='#E7CFA8'; g.lineWidth=3*u; g.beginPath(); g.roundRect(px,py,pw,ph,r); g.fill(); g.stroke();
  g.fillStyle='#5B4436'; g.textBaseline='alphabetic'; g.fillText(title,px+16*u,py+27*u);
  const star=new Path2D('M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z');
  for(let i=0;i<3;i++){ g.save(); g.translate(px+14*u+i*21*u,py+33*u); g.scale(.85*u,.85*u); g.fillStyle=i<st?'#F5C14E':'#E7CFA8'; g.fill(star);
    g.lineWidth=1.6; g.strokeStyle='#5B4436'; g.stroke(star); g.restore(); }
  g.font=`800 ${Math.round(13*u)}px "Baloo 2", sans-serif`; g.textAlign='right'; g.fillStyle='rgba(255,248,234,.92)'; g.strokeStyle='rgba(91,68,54,.55)'; g.lineWidth=4*u;
  g.strokeText('Squirm',W-16*u,H-20*u); g.fillText('Squirm',W-16*u,H-20*u);
  sfx('shutter'); buzz(18); if(!reduceMotion) animOnce($('flash'),'go'); bumpStat('photos'); checkBadges(null); save();
  const blob=await new Promise(r=>c.toBlob(r,'image/png')); if(!blob){ toast('That photo didn\'t work. Try again?'); return; }
  const file=new File([blob],`squirm-${title.replace(/^\d+\.\s*/,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'garden'}.png`,{type:'image/png'});
  try{ if(navigator.canShare&&navigator.canShare({files:[file]})){ await navigator.share({files:[file]}); return;
    } }catch(e){ if(e&&e.name==='AbortError') return; }
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=file.name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000); toast('Photo saved to your downloads.'); }
// free camera. Touch: one finger orbits; two fingers pinch to zoom, move together to pan and twist to turn.
// Mouse: drag orbits, right-drag or Shift-drag pans, the wheel zooms. Keys: arrows pan. The point the camera
// looks at (orbit.t, mirrored in camLook) stays over the bed, and tilt and distance stay in range.
let orbit=null; const ptrs=new Map(), camLook=new THREE.Vector3();
function orbitStart(){ if(orbit) return; const p=basePos.clone().sub(camLook), d=p.length();
  orbit={yaw:Math.atan2(p.x,p.z),pitch:Math.asin(p.y/d),d,d0:d,t:camLook.clone()}; }
function orbitApply(){ const o=orbit; o.pitch=Math.max(.42,Math.min(1.45,o.pitch)); o.d=Math.max(o.d0*.35,Math.min(o.d0*1.35,o.d));
  const lim=boardCorners().reduce((m,p)=>({x:Math.max(m.x,Math.abs(p.x)),z:Math.max(m.z,Math.abs(p.z))}),{x:0,z:0});
  o.t.x=Math.max(-lim.x,Math.min(lim.x,o.t.x)); o.t.z=Math.max(-lim.z,Math.min(lim.z,o.t.z)); o.t.y=0; camLook.copy(o.t);
  basePos.set(Math.sin(o.yaw)*Math.cos(o.pitch),Math.sin(o.pitch),Math.cos(o.yaw)*Math.cos(o.pitch)).multiplyScalar(o.d).add(o.t);
  camera.position.copy(basePos); camera.lookAt(o.t); for(const row of cells) for(const c of row) if(c.item) faceCamera(c.item); $('photoReset').hidden=false; }
// slide the look-at point so the ground under the finger follows it
function orbitPan(dx,dy){ const o=orbit, k=2*o.d*Math.tan(camera.fov*Math.PI/360)/window.innerHeight, sy=Math.sin(o.yaw), cy=Math.cos(o.yaw);
  o.t.x-=(cy*dx)*k; o.t.z-=(-sy*dx)*k; const f=k/Math.max(.5,Math.sin(o.pitch)); o.t.x+=(-sy*dy)*f; o.t.z+=(-cy*dy)*f; }
let panBtn=false;
stage.addEventListener('pointerdown',e=>{ if(!photoOn) return; e.preventDefault(); orbitStart(); panBtn=e.pointerType==='mouse'&&(e.button===2||e.shiftKey);
  ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY}); try{ stage.setPointerCapture(e.pointerId); }catch(x){} });
stage.addEventListener('pointermove',e=>{ if(!photoOn||!ptrs.has(e.pointerId)) return; const prev=ptrs.get(e.pointerId), now={x:e.clientX,y:e.clientY};
  if(ptrs.size===1){ const dx=now.x-prev.x, dy=now.y-prev.y; if(panBtn) orbitPan(dx,dy); else { orbit.yaw-=dx*.006; orbit.pitch+=dy*.004; } }
  else { const other=[...ptrs.entries()].find(([id])=>id!==e.pointerId)[1];
    const d0=Math.hypot(prev.x-other.x,prev.y-other.y), d1=Math.hypot(now.x-other.x,now.y-other.y); if(d0>4&&d1>4) orbit.d*=d0/d1;
    orbit.yaw-=Math.atan2(now.y-other.y,now.x-other.x)-Math.atan2(prev.y-other.y,prev.x-other.x);
    orbitPan((now.x-prev.x)/2,(now.y-prev.y)/2); }
  ptrs.set(e.pointerId,now); orbitApply(); });
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>stage.addEventListener(ev,e=>ptrs.delete(e.pointerId)));
stage.addEventListener('contextmenu',e=>{ if(photoOn) e.preventDefault(); });
stage.addEventListener('wheel',e=>{ if(!photoOn) return; e.preventDefault(); orbitStart(); orbit.d*=Math.exp(e.deltaY*(e.ctrlKey?.01:.0012)); orbitApply(); },{passive:false});
// Safari's own pinch gesture would zoom the page instead
document.addEventListener('gesturestart',e=>{ if(photoOn) e.preventDefault(); });
function photoKeyPan(code){ const d={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[code]; if(!d) return false; orbitStart();
  orbitPan(d[0]*40,d[1]*40); orbitApply(); return true; }
function resetView(){ orbit=null; ptrs.clear(); $('photoReset').hidden=true; glideCamera(photoFrame()); }
$('photoReset').onclick=resetView;
$('photoBtn').onclick=()=>{ if(!state||state.status!=='play'||animating||anyOverlay()) return; clearHint();
  const st=mode==='garden'?(progress.stars[LEVELS[li].name]||0):0; photoInfo={title:mode==='garden'?`${li+1}. ${LEVELS[li].name}`:L.daily?"Today's patch":'A meadow patch',st}; enterPhoto(); };
$('winHome').onclick=()=>layerBackNow();
$('photoBack').onclick=()=>layerBackNow();
$('photoSnap').onclick=snapPhoto;
$('photoPose').onclick=posePhoto;
function undo(){
  if(!history.length) return; bumpStat('undos'); undosHere++; checkBadges(null); save(); tweens.length=0; animating=0; queue.length=0; slideSteps.length=0;
    sfx('undo'); lastMoveT=idleT;
  clearDying(); clearHint(); const cur=state; state=history.pop(); undoHere(); syncBoard(false); syncWeather(false); syncSnails(false); snapBeetles(); syncHedges(false);
    updateHUD(true); saveResume();
  // a turnaround swapped the worm's ends, so gliding back would drag the head through the body: snap instead
  const turned=Math.abs(cur.segs[0][0]-state.segs[0][0])+Math.abs(cur.segs[0][1]-state.segs[0][1])!==1;
  if(reduceMotion||turned||cur.segs.length!==state.segs.length||segMeshes.length!==state.segs.length){ snapWorm(); return; }
  const n=state.segs.length, starts=segMeshes.map(s=>s.position.clone()), targets=state.segs.map((p,i)=>wp(p[0],p[1],segY(i,n)));
  const a=state.segs[0], b=state.segs[1]; if(b&&Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])===1) headDir=[a[0]-b[0],a[1]-b[1]];
  animating++;
    tween(150,(e)=>{ segMeshes.forEach((s,i)=>{ if(starts[i].distanceTo(targets[i])>1.3){ s.position.copy(targets[i]); return; } s.position.lerpVectors(starts[i],targets[i],e); }); },()=>{ animating--; if(queue.length) tryMove(queue.shift()); });
}
function restart(){ if(!L) return; if(state&&state.moves>0) bumpStat('restarts'); clearHint(); tweens.length=0; clearDying(); animating=0; queue.length=0;
  slideSteps.length=0; hideAll(); sfx('undo');
  if(state.status==='play' && state.moves>0){ history=[]; resetHere(false); state=initState(L); syncBoard(false); snapWorm(); syncSnails(false); snapBeetles();
    syncWeather(false); syncHedges(false); updateHUD(true); saveResume(); lastMoveT=idleT;
    toast('Fresh start.',1800); return; }
  clearResume(); hintsUsed=0; undosHere=0; if(mode==='garden') loadLevel(li,false); else startLevel(L,false); }

// ---------- hints ----------
let hintsUsed=0, undosHere=0, hintMesh=null, hintBusy=false, hintKey='';
// hint seeds: a garden or daily hint costs one from the pouch (progress.seeds, at most SEED_MAX). The daily and the
// meadow fill it (onWin). Hints are free in the first chapter and in the meadow, but a hinted meadow patch earns nothing.
const SEED_MAX=15; let hintPaid=false; // Games Hub: a hint won with a maths question costs no seed
const hintFree=()=>mode==='garden'?li<10:!(L&&L.daily);
function addSeeds(n){ const got=Math.max(0,Math.min(SEED_MAX,progress.seeds+n)-progress.seeds); progress.seeds+=got; if(got) bumpStat('seedsGot',got); return got; }
const seedChip=n=>`<span class="seed-chip">${art('hintseed',16)}+${n}</span>`;
function renderSeeds(){ const b=$('hintBtn'), free=hintFree(), n=progress.seeds; $('seedN').hidden=free; $('seedN').textContent=n; b.classList.toggle('empty',!free&&n<=0);
  b.setAttribute('aria-label',free?'Hint':`Hint, ${n} hint ${n===1?'seed':'seeds'} left`); }
// the pouch is empty: offer the daily (unless it's done or being played) and the meadow; this patch is saved meanwhile
function openSeeds(){ const daily=!progress.daily.results[todayKey()]&&!(L&&L.daily);
  $('seedTitle').textContent='Out of hint seeds'; $('seedText').textContent='Garden hints use hint seeds. Grow more in today\'s patch or out in the meadow. This patch will wait for you.';
  $('seedHow').hidden=true; $('seedKeep').textContent='Keep trying'; $('seedKeep').classList.remove('primary'); $('seedMeadow').hidden=false;
  $('seedDaily').hidden=!daily; $('seedDaily').innerHTML=`Today's patch ${seedChip(2)}`; $('seedMeadow').innerHTML=`A meadow patch ${seedChip(1)}`;
  $('seedMeadow').classList.toggle('primary',!daily); sfx('stuck'); $('seedOv').querySelector('.dlg-body').scrollTop=0; show('seedOv'); pushLayer('seeds'); }
// the explainer, from the seed pill on the home screen
function seedInfo(){ const n=progress.seeds, row=(t,v)=>`<li><span class="ic" aria-hidden="true">${art('hintseed',18)}</span><span>${t}</span><b>${v}</b></li>`;
  $('seedTitle').textContent='Hint seeds'; $('seedText').textContent=`Each hint in the garden uses one seed. You have ${n} of ${SEED_MAX}; your pouch holds ${SEED_MAX}. Grow more by playing:`;
  $('seedHow').innerHTML=row("Today's patch",'+2')+row('A meadow patch','+1')+row('A hard meadow patch','+2')+row('First meadow patch of the day','+1 more')+row('Every 7 days in a row','+1 more')
    +`<li><span class="ic" aria-hidden="true">${art('bulb',18)}</span><span>Hints stay free in the first chapter and the meadow, and the same hint twice never costs a seed.</span></li>`
    +(HUB.on?row('A maths bonus after a win','+2')+`<li><span class="ic" aria-hidden="true">${art('bulb',18)}</span><span>Out of seeds? Answer a maths question for a hint.</span></li>`:'')
    +((progress.stats.seedsGot||0)<30?`<li><span class="ic" aria-hidden="true">${hatArt('idea',18)}</span><span>Grow 30 seeds to earn the Bright idea hat</span><b>${progress.stats.seedsGot||0} of 30</b></li>`:'');
  $('seedHow').hidden=false; $('seedDaily').hidden=true; $('seedMeadow').hidden=true; $('seedKeep').textContent='Got it'; $('seedKeep').classList.add('primary'); $('seedOv').querySelector('.dlg-body').scrollTop=0; show('seedOv'); pushLayer('seeds'); }
$('homeSeeds').onclick=()=>{ ensureAudio(); seedInfo(); };
const seedGo=f=>()=>{ hide('seedOv'); popLayer('seeds'); f(); };
$('seedKeep').onclick=seedGo(()=>{}); $('seedDaily').onclick=seedGo(()=>$('dailyBtn').onclick()); $('seedMeadow').onclick=seedGo(()=>$('meadowBtn').onclick());
function solveFrom(s0,cap=350000,ms=2500){ const until=performance.now()+ms;
  const seen=new Set([stateKey(s0)]); let q=[[s0,null]];
  while(q.length){ const nq=[];
    for(const [s,first] of q){ for(const d of ['N','S','W','E']){ const r=step(s,d); if(r.blocked) continue; const f=first||d;
        if(r.state.status==='won') return f; const k=stateKey(r.state); if(seen.has(k)) continue; seen.add(k);
          if(seen.size>cap||((seen.size&1023)===0&&performance.now()>until)) return undefined; nq.push([r.state,f]); } }
    q=nq; }
  return null; }
function clearHint(){ if(hintMesh){ removeObj(hintMesh); hintMesh=null; } }
function showHint(){ if(mode==='race'){ toast('No hints in a race. Trust your wiggle!',2200); return; }
  if(animating&&!hintBusy){ setTimeout(showHint,250); return; }
  if(hintBusy||anyOverlay()||state.status!=='play') return;
  // the same hint again is free: just point at it once more
  const key=stateKey(state); if(hintMesh&&hintKey===key){ pulse($('hintBtn')); return; }
  if(!hintFree()&&progress.seeds<=0&&!hintPaid){ if(HUB.on){ HUB.ask('hint').then(ok=>{ if(ok){ hintPaid=true; showHint(); } else toast('Not this time. Tap Hint to try another question.',2600); }); return; } openSeeds(); return; } hintBusy=true; $('hintBtn').classList.add('busy');
  wormSays('Hmm, let me think...',1600);
  setTimeout(()=>{ const d=solveFrom(state); hintBusy=false; $('hintBtn').classList.remove('busy');
    if(d===null){ sfx('stuck'); toast('No way to win from here. Undo a few moves and try again.',3600); pulse($('undoBtn')); return; }
    if(d===undefined){ sfx('stuck'); toast('This one is too tangled to work out from here. Hold Undo to start over.',3200); return; }
    hintsUsed++; hintKey=key; noteHint(); if(!hintFree()&&hintPaid) hintPaid=false; else if(!hintFree()){ progress.seeds--; if(!progress.seeds) stat('seeds/empty'); save(); renderSeeds(); } saveResume(); clearHint(); const h=state.segs[0], dd=DIRS[d], tx=h[0]+dd[0], ty=h[1]+dd[1];
    hintMesh=new THREE.Group(); const am=m('key');
    const cone=new THREE.Mesh(new THREE.ConeGeometry(.13,.26,20),am); cone.rotation.x=Math.PI; outline(cone,.02); hintMesh.add(cone);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.3,.04,10,32),new THREE.MeshBasicMaterial({color:0xFFD866,transparent:true,opacity:.9}));
      ring.rotation.x=-Math.PI/2; ring.position.y=-.82; hintMesh.add(ring);
    hintMesh.position.copy(wp(tx,ty,.85)); fx.add(hintMesh);
    headDir=[dd[0],dd[1]]; lastMoveT=idleT; sfx('ready'); wormSays(`Let's try ${({N:'up',S:'down',W:'left',E:'right'})[screenWord(d)]}!`,2600);
  },60);
}
function screenWord(d){ const v=screenVec(DIRS[d]); return Math.abs(v.x)>Math.abs(v.y) ? (v.x>0?'E':'W') : (v.y>0?'S':'N'); }
// ---------- UI feedback: pops, shakes and staggered entrances ----------
// scroll fades: a .fade-scroll fades its content out at an edge only while there's more to scroll that way, and the
// fade grows with that distance, so nothing is cut off sharply and nothing fades at the very top or end.
// data-fade (px, default 24) sets the size, data-fade-top overrides the top (e.g. under sticky headers).
// Scrolling, resizing and new content update it on their own (el.fadeUpdate() forces it).
function fadeScroll(el){ if(el.fadeUpdate) return el.fadeUpdate;
  const top=+(el.dataset.fadeTop||el.dataset.fade||24), bot=+(el.dataset.fade||24);
  const x=el.classList.contains('x');
  const upd=el.fadeUpdate=()=>{ const t=x?el.scrollLeft:el.scrollTop, rest=(x?el.scrollWidth-el.clientWidth:el.scrollHeight-el.clientHeight)-t;
    el.style.setProperty('--fade-t',Math.max(0,Math.min(t,top))+'px'); el.style.setProperty('--fade-b',Math.max(0,Math.min(rest,bot))+'px'); };
  el.addEventListener('scroll',upd,{passive:true}); if(window.ResizeObserver) new ResizeObserver(upd).observe(el);
  new MutationObserver(()=>requestAnimationFrame(upd)).observe(el,{childList:true,subtree:true});
  // children that slide in stick out while they move, so measure again once they settle
  el.addEventListener('animationend',upd); el.addEventListener('transitionend',upd); upd(); return upd; }
function pulse(el){ el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
function animOnce(el,cls){ el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); const end=e=>{ if(e.target!==el) return;
  el.classList.remove(cls); el.removeEventListener('animationend',end); }; el.addEventListener('animationend',end); }
// selection (seg buttons, difficulty, hats, colours, map stones): the newly chosen one pops into place; the press itself plays 'tap'
const settle=el=>{ if(el) animOnce(el,'pop'); };
// a blocked action (locked stone, hat or colour, a code that won't load, reminders that can't be set): one shake, one bump, one toast
function nope(el,msg,ms=2600){ if(el) animOnce(el,'nope'); sfx('bump'); if(msg) toast(msg,ms); }
// staggered entrance: 'enter' drops in from above, 'rise' comes up from below; long lists cap the delay
function stagger(els,cls='rise',d0=0,step=45,max=12){ if(reduceMotion) return;
  [...els].filter(el=>el&&!el.hidden).forEach((el,i)=>{ el.style.setProperty('--d',(d0+Math.min(i,max)*step)+'ms'); el.classList.remove('pop'); animOnce(el,cls); });
    }
// a new patch: the HUD pieces drop in one after another, the buttons rise from below
function hudIntro(){ stagger([document.querySelector('.plaque'),$('muteBtn'),document.querySelector('.hud-stats'),...document.querySelectorAll('.hud-stats .stat')],'enter');
  stagger(document.querySelectorAll('nav .gbtn'),'enter',120,55); }
// what comes in, in order, when a home tab opens
function tabIntro(name){ const pg=$('tab'+name[0].toUpperCase()+name.slice(1));
  if(name==='play'){ stagger([$('slotPlay'),document.querySelector('.brand'),$('homePlay'),$('installCard'),$('dailyBtn'),$('meadowBtn'),$('raceBtn'),$('goalCard'),$('newsCard')],'rise',0,60);
    return; }
  if(name==='garden'){ const panel=pg.querySelector('.panel'); stagger([panel],'rise'); stagger([$('lvPick')],'rise',220);
    // the list scrolls to the current patch first, then the rows in view come in
    setTimeout(()=>{ const box=$('lvGrid').getBoundingClientRect(); stagger(qa($('lvGrid'),'.ch-banner,.node,.peek').filter(r=>{ const b=r.getBoundingClientRect(); return b.bottom>box.top&&b.top<box.bottom; }),'rise',0,35); },40);
      return; }
  if(name==='meadow') { stagger([pg.querySelector('.panel'),$('mHero'),...qa(pg,'.diff')],'rise',0,40); stagger(qa(pg,'.mech'),'rise',260,22,10);
    stagger(qa(pg,'.m-go .btn'),'rise',420,60); return; }
  if(name==='me'){ stagger([$('slotMe'),pg.querySelector('.panel')],'rise',0,60); stagger(qa(pg,'#wardGrid button'),'rise',140,22,12); return; }
  if(name==='badges'){ stagger([pg.querySelector('.panel')],'rise'); stagger(qa(pg,'.b-card'),'rise',90,30,12); } }

// ---------- resume an unfinished patch after reload ----------
function saveResume(){ if(mode==='race') return; store.set('squirm-resume-'+mode,JSON.stringify({li,name:mode==='garden'?LEVELS[li].name:null,diff:endlessDiff,def:mode==='endless'?L:null,hints:hintsUsed,states:history.concat([state]).slice(-120)}));
  }
function clearResume(){ store.del('squirm-resume-'+mode); }
function readResume(m){ return store.json('squirm-resume-'+m); }
function tryResume(){ if(mode==='race') return false; try{ const r=readResume(mode); if(!r||!r.states||!r.states.length) return false;
  if(mode==='garden'&&r.name!==LEVELS[li].name) return false; if(mode==='endless'&&(!r.def||r.def.seed!==L.seed)) return false;
    const sts=r.states; const last=sts[sts.length-1]; if(last.status!=='play'||sts.length<2) return false;
    state=last; history=sts.slice(0,-1); hintsUsed=r.hints||0;
    syncBoard(false); snapWorm(); syncWeather(false); syncSnails(false); snapBeetles(); syncHedges(false); updateHUD(true); return true;
      }catch(e){ return false; } }

// ---------- sticker icons: one hand-drawn style for every picture in the UI ----------
// 24-unit grid, brown outline with round caps and joins, pastel fills from the garden palette.
// art(name,size) scales the outline so it looks the same weight at every size.
const ART={
  // settings and general
  sound:'<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="#9FD2F2"/><path d="M15.5 9.2a4 4 0 0 1 0 5.6M18.2 6.6a7.6 7.6 0 0 1 0 10.8"/>',
  palette:'<path d="M12 3.5c-4.9 0-8.5 3.6-8.5 8.1 0 4.6 3.7 8.4 8.2 8.4 1.5 0 2.2-.9 2.2-1.9 0-1.6-1.6-2.1 0-3.1h2.3c2.6 0 4.3-1.8 4.3-4.3 0-4-3.7-7.2-8.5-7.2z" fill="#FFE6C2"/><circle cx="8" cy="10.2" r="1.6" fill="#F0859F"/><circle cx="11.6" cy="7.2" r="1.6" fill="#F5C14E"/><circle cx="15.7" cy="8.7" r="1.6" fill="#78B65C"/><circle cx="8.4" cy="14.6" r="1.6" fill="#9FD2F2"/>',
  bell:'<path d="M12 3.3v1.6"/><path d="M6.2 16.6V11a5.8 5.8 0 0 1 11.6 0v5.6l1.6 1.6H4.6z" fill="#F5C14E"/><path d="M10 20.2a2 2 0 0 0 4 0"/>',
  sprout:'<path d="M12 20.5v-8"/><path d="M12 12.5c-.4-4-3.4-6.2-8-6.2 0 4.5 3 7 8 6.2z" fill="#8CC673"/><path d="M12 10.7c.4-3.6 3-5.7 7.6-5.7 0 4-2.8 6.3-7.6 5.7z" fill="#78B65C"/><path d="M7.5 20.5h9"/>',
  info:'<circle cx="12" cy="12" r="8.6" fill="#9FD2F2"/><path d="M12 11v5.6"/><path d="M12 7.6v.1" stroke-width="2.6"/>',
  camera:'<path d="M8.4 7.4l1.5-2.6h4.2l1.5 2.6" fill="#F6E2B0"/><rect x="3" y="7.2" width="18" height="12.8" rx="3.4" fill="#A9D8F5"/><circle cx="12" cy="13.6" r="3.9" fill="#FFF8EA"/><circle cx="12" cy="13.6" r="1.6" fill="#5B4436" stroke="none"/><circle cx="17.6" cy="10.1" r=".85" fill="#F27DA2" stroke="none"/>',
  'hat-chef':'<path d="M7 15.4h10v4.3H7z" fill="#FFFBF2"/><path d="M7 15.4c-2.6-.4-3.8-2.6-3-4.6.8-2 3-2.6 4.5-1.8.4-2.4 2.3-3.9 3.5-3.9s3.1 1.5 3.5 3.9c1.5-.8 3.7-.2 4.5 1.8.8 2-.4 4.2-3 4.6z" fill="#FFFBF2"/>',
  'hat-wizard':'<path d="M3 19.5c2.5-1.6 15.5-1.6 18 0-2.5 1.3-15.5 1.3-18 0z" fill="#8E7BE0"/><path d="M6.8 18.6L12.6 3.2c1.4 1.2 2.3 3.1 2.6 5.2l2 10.2z" fill="#8E7BE0"/><path d="M12.40 11.30L12.99 12.79L14.59 12.89L13.35 13.91L13.75 15.46L12.40 14.60L11.05 15.46L11.45 13.91L10.21 12.89L11.81 12.79z" fill="#F5C14E" stroke-width="1"/>',
  'hat-cowboy':'<path d="M2.5 15c1.5 2.9 5.2 4.2 9.5 4.2s8-1.3 9.5-4.2c-2 .9-4.2 1.3-5.5 1.3H8c-1.3 0-3.5-.4-5.5-1.3z" fill="#C98E52"/><path d="M7.4 16.3l.8-7.2c.3-2.2 1.6-3.4 3.8-2.2 2.2-1.2 3.5 0 3.8 2.2l.8 7.2z" fill="#C98E52"/><path d="M7.7 13.8h8.6" stroke-width="2.2" stroke="#8A5A36"/>',
  'hat-phones':'<path d="M5 15.5V12a7 7 0 0 1 14 0v3.5" stroke="#6E5F86"/><rect x="2.8" y="12.6" width="4.6" height="7.2" rx="2.2" fill="#F7A8C4"/><rect x="16.6" y="12.6" width="4.6" height="7.2" rx="2.2" fill="#F7A8C4"/><g fill="#FFFBF2" stroke-width="1"><path d="M5.1 17.6c-1.3-.9-1.8-1.5-1.8-2.1a.9.9 0 0 1 1.8-.3.9.9 0 0 1 1.8.3c0 .6-.5 1.2-1.8 2.1z"/><path d="M18.9 17.6c-1.3-.9-1.8-1.5-1.8-2.1a.9.9 0 0 1 1.8-.3.9.9 0 0 1 1.8.3c0 .6-.5 1.2-1.8 2.1z"/></g>',
  'extra-glasses':'<circle cx="7.4" cy="12.8" r="4.1" fill="#EAF8FF"/><circle cx="16.6" cy="12.8" r="4.1" fill="#EAF8FF"/><path d="M11.4 12.2q.6-.9 1.2 0M3.3 11.8L1.8 10.4M20.7 11.8l1.5-1.4"/><path d="M5.6 11.2l1.2-1" stroke="#fff" stroke-width="1"/>',
  'extra-shades':'<path d="M2.8 10.2h7.8c0 3.6-1.4 5.8-3.9 5.8S2.8 13.8 2.8 10.2zM13.4 10.2h7.8c0 3.6-1.4 5.8-3.9 5.8s-3.9-2.2-3.9-5.8z" fill="#3E3548"/><path d="M10.6 10.8h2.8"/><path d="M4.8 11.6l1.6-.1" stroke="#fff" stroke-width="1"/>',
  'extra-hearts':'<path d="M7.4 17.4l-3.9-3.9c-1.4-1.4-1.2-3.6.4-4.4 1.3-.7 2.7-.2 3.5.9.8-1.1 2.2-1.6 3.5-.9 1.6.8 1.8 3 .4 4.4z" fill="#F27DA2"/><path d="M16.6 17.4l-3.9-3.9c-1.4-1.4-1.2-3.6.4-4.4 1.3-.7 2.7-.2 3.5.9.8-1.1 2.2-1.6 3.5-.9 1.6.8 1.8 3 .4 4.4z" fill="#F27DA2"/><path d="M11.1 11.6h1.8"/>',
  'extra-stars':'<path d="M7.30 7.80L8.71 10.86L12.06 11.25L9.58 13.54L10.24 16.85L7.30 15.20L4.36 16.85L5.02 13.54L2.54 11.25L5.89 10.86z" fill="#F5C14E"/><path d="M16.70 7.80L18.11 10.86L21.46 11.25L18.98 13.54L19.64 16.85L16.70 15.20L13.76 16.85L14.42 13.54L11.94 11.25L15.29 10.86z" fill="#F5C14E"/>',
  'extra-monocle':'<circle cx="14.4" cy="10.8" r="5" fill="#EAF8FF"/><circle cx="14.4" cy="10.8" r="3.7" stroke="#E0B04A" stroke-width="1.2"/><path d="M14.4 15.8c0 2.6-1.6 4.2-4.4 4.8" stroke-dasharray="1.1 1.7"/>',
  'extra-walrus':'<path d="M12 9.4c-2.6-1-6.2-.9-7.9 1.1-1 1.2-1.3 3-1 4.7.5.8 1.4.6 1.8-.2.3.9 1.2 1.2 1.9.5.3.9 1.3 1.1 1.9.3.4.9 1.4.9 1.9 0 .4.8 1.4.8 1.4.1.4.7 1.4.7 1.8-.1.6.8 1.6.6 1.9-.3.7.7 1.6.4 1.9-.5.6.8 1.5.6 1.8-.2.3-1.7 0-3.5-1-4.7-1.7-2-5.3-2.1-7.9-1.1z" fill="#6B4A35"/><path d="M5.6 11.4c1.8-1 4-1.1 5.4-.5M13 10.9c1.4-.6 3.6-.5 5.4.5" stroke="#B08560" stroke-width="1.1"/>',
  'extra-freckles':'<circle cx="12" cy="12" r="8.6" fill="#FFB0C6"/><g fill="#6B4A35" stroke="none"><circle cx="7.4" cy="12.6" r=".9"/><circle cx="9.2" cy="14.2" r=".9"/><circle cx="6.8" cy="15" r=".8"/><circle cx="16.6" cy="12.6" r=".9"/><circle cx="14.8" cy="14.2" r=".9"/><circle cx="17.2" cy="15" r=".8"/></g>',
  'extra-nose':'<circle cx="12" cy="12" r="6.4" fill="#E36A8C"/><circle cx="10" cy="9.8" r="1.4" fill="#fff" stroke="none"/>',
  'extra-flower':'<path d="M3.2 20.6c.4-2.8 2.6-4 5-3.4-.6 2.6-2.4 3.6-5 3.4zM20.8 20.6c-.4-2.8-2.6-4-5-3.4.6 2.6 2.4 3.6 5 3.4z" fill="#6CC97A"/><g fill="#FFFBF2"><circle cx="12" cy="6.4" r="3.6"/><circle cx="17.4" cy="10.3" r="3.6"/><circle cx="15.3" cy="16.6" r="3.6"/><circle cx="8.7" cy="16.6" r="3.6"/><circle cx="6.6" cy="10.3" r="3.6"/></g><circle cx="12" cy="12" r="3" fill="#F5C14E"/><g fill="#D9952E" stroke="none"><circle cx="11" cy="11.3" r=".55"/><circle cx="13" cy="11.3" r=".55"/><circle cx="12" cy="13" r=".55"/></g>',
  'extra-bowtie':'<path d="M12 12L3.8 7.2v9.6zM12 12l8.2-4.8v9.6z" fill="#E36A8C"/><path d="M5.8 9.6l3.4 1.6M5.8 14.4l3.4-1.6M18.2 9.6l-3.4 1.6M18.2 14.4l-3.4-1.6" stroke-width="1" stroke-opacity=".45"/><rect x="9.8" y="9.8" width="4.4" height="4.4" rx="1.6" fill="#F27DA2"/>',
  'extra-scarf':'<path d="M3.6 9.4c3 3.2 13.8 3.2 16.8 0l.6 3.4c-3.4 3.8-14.6 3.8-18 0z" fill="#F07A6A"/><path d="M7 11.6l-.5 3.3M12 12.4v3.4M17 11.6l.5 3.3" stroke="#FFF1A8" stroke-width="1.3"/><path d="M15.4 14.6l-1.6 5.6 2.8.9 1.2-5.8zM17.4 14.4l1.6 5.4 2.6-1.1-2-5.2z" fill="#F07A6A"/><path d="M14.3 18.5l2.7.9M18.5 18.2l2.5-1.1M14.5 20.5l-.2 1.2M15.2 20.8l-.2 1.2M15.9 21l-.2 1.2M19.7 19.5l.2 1.2M20.3 19.3l.2 1.2M20.9 19l.2 1.2" stroke="#FFF1A8" stroke-width="1.1"/><circle cx="16.4" cy="14.4" r="2" fill="#F07A6A"/><path d="M15.3 13.5l2.2 1.8" stroke="#FFF1A8" stroke-width="1.1"/>',
  'extra-tash':'<path d="M12 11.6c-1.6-1.6-4.6-1.8-6.4-.2-1 .9-2.2 1-3 .2.2 2.6 2.6 4.4 5.4 4.1 1.8-.2 3.2-1.2 4-2.4.8 1.2 2.2 2.2 4 2.4 2.8.3 5.2-1.5 5.4-4.1-.8.8-2 .7-3-.2-1.8-1.6-4.8-1.4-6.4.2z" fill="#6B4A35"/><path d="M6.6 12.5c1.3-.6 2.8-.5 4 .3M13.4 12.8c1.2-.8 2.7-.9 4-.3" stroke="#B08560" stroke-width="1.1"/>',
  dice:'<rect x="4" y="4" width="16" height="16" rx="4.2" fill="#F7A8C4"/><g fill="#5B4436" stroke="none"><circle cx="8.6" cy="8.6" r="1.35"/><circle cx="15.4" cy="15.4" r="1.35"/><circle cx="12" cy="12" r="1.35"/><circle cx="15.4" cy="8.6" r="1.35"/><circle cx="8.6" cy="15.4" r="1.35"/></g>',
  lock:'<path d="M8 10.5V8.2a4 4 0 0 1 8 0v2.3"/><rect x="5" y="10.5" width="14" height="10" rx="3" fill="#F5C14E"/><path d="M12 14.6v2.2"/>',
  // difficulty
  tulip:'<path d="M12 20.5v-7.5"/><path d="M12 18c-2.6-.4-4.2-2-4.6-4.2 2.4 0 4 1.3 4.6 4.2zM12 19c2.6-.4 4.2-2 4.6-4.2-2.4 0-4 1.3-4.6 4.2z" fill="#78B65C"/><path d="M7.6 4.6L10 6.8l2-3 2 3 2.4-2.2v4.8a4.4 4.4 0 0 1-8.8 0z" fill="#F0859F"/>',
  tree:'<path d="M12 20.5v-5.5" stroke-width="2.6"/><path d="M12 3.3a5 5 0 0 1 4.9 3.9 4.3 4.3 0 0 1-1 8.3H8.1a4.3 4.3 0 0 1-1-8.3A5 5 0 0 1 12 3.3z" fill="#78B65C"/><circle cx="9.4" cy="10.2" r="1" fill="#F0859F" stroke="none"/><circle cx="14.7" cy="8.4" r="1" fill="#F0859F" stroke="none"/><circle cx="13.4" cy="12.3" r="1" fill="#F0859F" stroke="none"/>',
  // stats and rewards
  flame:'<path d="M12 20.8c-3.8 0-6.4-2.6-6.4-6.1 0-3.3 2.5-5.2 3.5-8.2 1.6 1.2 2.2 2.7 2.2 4.2 1-1 1.6-2.6 1.5-4.4 3 1.9 5.6 5 5.6 8.5 0 3.4-2.6 6-6.4 6z" fill="#FFA27C"/><path d="M12 20.8c-1.7 0-2.9-1.2-2.9-2.8 0-1.7 1.6-2.7 2.9-4.4 1.3 1.7 2.9 2.7 2.9 4.4 0 1.6-1.2 2.8-2.9 2.8z" fill="#F5C14E"/>',
  trophy:'<path d="M8 5.6H5.2a2.9 2.9 0 0 0 3.1 4.2M16 5.6h2.8a2.9 2.9 0 0 1-3.1 4.2"/><path d="M8 3.8h8v5.4a4 4 0 0 1-8 0z" fill="#F5C14E"/><path d="M12 13.2v3.2"/><path d="M8.6 20.5h6.8l-.9-4.1H9.5z" fill="#D9A56E"/>',
  star:'<path d="M12 2.9l2.75 5.6 6.15.9-4.45 4.35 1.05 6.15L12 17l-5.5 2.9 1.05-6.15L3.1 9.4l6.15-.9z" style="fill:var(--honey)"/>',
  stars:'<path d="M9.5 3.4l1.9 3.9 4.3.6-3.1 3 .7 4.3-3.8-2-3.8 2 .7-4.3-3.1-3 4.3-.6z" style="fill:var(--honey)"/><path d="M17.6 12.6l1 2 2.2.3-1.6 1.6.4 2.2-2-1-2 1 .4-2.2-1.6-1.6 2.2-.3z" fill="#FFF8EA"/>',
  sparkles:'<path d="M10 3.2l1.7 4.6 4.6 1.7-4.6 1.7L10 15.8l-1.7-4.6L3.7 9.5l4.6-1.7z" style="fill:var(--honey)"/><path d="M17.2 12.8l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z" fill="#FFF8EA"/>',
  crown:'<path d="M4.2 17.2L3.2 8l5 4 3.8-6.2L15.8 12l5-4-1 9.2z" fill="#F5C14E"/><path d="M4.2 20h15.6"/><circle cx="12" cy="13.6" r="1.4" fill="#F0859F"/>',
  medal:'<path d="M7.4 2.8h3.3l2.4 5.3-2.6 2.6zM16.6 2.8h-3.3L11 8l2.5 2.7z" fill="#9FD2F2"/><circle cx="12" cy="15" r="5.6" fill="#F5C14E"/><path d="M12 12.2l.85 1.75 1.9.27-1.38 1.34.33 1.9-1.7-.9-1.7.9.33-1.9-1.38-1.34 1.9-.27z" fill="#FFF8EA" stroke-width="1.1"/>',
  podium:'<path d="M8.8 10.2h6.4v10.4H8.8z" fill="#F5C14E"/><path d="M2.8 13.6h6v7H2.8z" fill="#9FD2F2"/><path d="M15.2 15.4h6v5.2h-6z" fill="#F7A8C4"/><path d="M12.00 2.20L12.79 4.31L15.04 4.41L13.28 5.82L13.88 7.99L12.00 6.75L10.12 7.99L10.72 5.82L8.96 4.41L11.21 4.31z" fill="#F5C14E" stroke-width="1.1"/>',
  rematch:'<circle cx="12" cy="12" r="8.6" fill="#FFE08A"/><path d="M7.2 11a5 5 0 0 1 8.6-2.8M16.8 13a5 5 0 0 1-8.6 2.8"/><path d="M16.4 5.6l-.4 2.8-2.8-.3M7.6 18.4l.4-2.8 2.8.3"/>',
  daisy:'<g fill="#FFF8EA"><circle cx="12" cy="6.4" r="3"/><circle cx="17.3" cy="10.3" r="3"/><circle cx="15.3" cy="16.5" r="3"/><circle cx="8.7" cy="16.5" r="3"/><circle cx="6.7" cy="10.3" r="3"/></g><circle cx="12" cy="12" r="3" fill="#F5C14E"/>',
  blossom:'<g fill="#F7B3C5"><circle cx="12" cy="6.4" r="3"/><circle cx="17.3" cy="10.3" r="3"/><circle cx="15.3" cy="16.5" r="3"/><circle cx="8.7" cy="16.5" r="3"/><circle cx="6.7" cy="10.3" r="3"/></g><circle cx="12" cy="12" r="2.8" fill="#FFF8EA"/>',
  calendar:'<path d="M3.6 9.5V8a3 3 0 0 1 3-3h10.8a3 3 0 0 1 3 3v1.5z" fill="#F0859F"/><path d="M3.6 9.5h16.8v8a3 3 0 0 1-3 3H6.6a3 3 0 0 1-3-3z" fill="#FFF8EA"/><path d="M8 3.2v3.6M16 3.2v3.6"/><circle cx="12" cy="15" r="2" fill="#78B65C"/>',
  week:'<path d="M3.6 9.5V8a3 3 0 0 1 3-3h10.8a3 3 0 0 1 3 3v1.5z" fill="#F0859F"/><path d="M3.6 9.5h16.8v8a3 3 0 0 1-3 3H6.6a3 3 0 0 1-3-3z" fill="#FFF8EA"/><path d="M8 3.2v3.6M16 3.2v3.6"/><path d="M9.8 12.8h4.4l-2.6 5"/>',
  month:'<path d="M3.6 9.5V8a3 3 0 0 1 3-3h10.8a3 3 0 0 1 3 3v1.5z" fill="#B79CF2"/><path d="M3.6 9.5h16.8v8a3 3 0 0 1-3 3H6.6a3 3 0 0 1-3-3z" fill="#FFF8EA"/><path d="M8 3.2v3.6M16 3.2v3.6"/><path d="M12 12.4l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z" style="fill:var(--honey)" stroke-width="1.2"/>',
  target:'<circle cx="12" cy="12" r="8.6" fill="#FFF8EA"/><circle cx="12" cy="12" r="5.3" fill="#F0859F"/><circle cx="12" cy="12" r="2" fill="#FFF8EA"/>',
  book:'<path d="M3.8 5.6c2.8-1 5.5-1 8.2.7v14c-2.7-1.7-5.4-1.7-8.2-.7z" fill="#8CC673"/><path d="M20.2 5.6c-2.8-1-5.5-1-8.2.7v14c2.7-1.7 5.4-1.7 8.2-.7z" fill="#78B65C"/>',
  bulb:'<path d="M9.3 17.8h5.4M10.2 20.8h3.6"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" fill="#F5C14E"/>',
  turnshroom:'<path d="M10 15.4h4v4.2a2 2 0 0 1-4 0z" fill="#FFF1DE"/><path d="M3.6 15.4a8.4 7.6 0 0 1 16.8 0z" fill="#6FCFC0"/><path d="M12 8.6c1.6 0 2.4 1.2 1.6 2.2-.9 1.1-3 .6-3.2-.9-.3-2 2-3.4 4.2-2.6 2.6.9 3.4 4.2 1.6 6.3" stroke="#FFF6DE" stroke-width="1.5"/><path d="M6.8 4.6A6.4 3.2 0 0 1 17.2 4.6" stroke-width="1.5"/><path d="M15.4 3.2l1.9 1.5-1.5 1.9" stroke-width="1.5"/>',
  hintseed:'<path d="M12 7.6V4.8"/><path d="M12 5.6c.3-1.8 1.7-2.8 3.8-2.6-.2 2-1.7 2.9-3.8 2.6z" fill="#8CC673" stroke-width="1.2"/><path d="M12 21.2c-3.5 0-5.8-2.5-5.8-5.8 0-3.6 2.8-6.6 5.8-7.8 3 1.2 5.8 4.2 5.8 7.8 0 3.3-2.3 5.8-5.8 5.8z" fill="#F5C14E"/><path d="M9.2 15.6c0-1.6.9-3 2-3.8" stroke="#FFF6C8" stroke-width="1.6"/>',
  dizzy:'<circle cx="12" cy="12.6" r="8.2" fill="#FFB3C8"/><path d="M9.6 10.6a1.3 1.3 0 1 1-1.3-1.3c1 0 1.8.8 1.8 1.8a2.3 2.3 0 0 1-2.3 2.3M17.4 10.6a1.3 1.3 0 1 1-1.3-1.3c1 0 1.8.8 1.8 1.8a2.3 2.3 0 0 1-2.3 2.3" stroke-width="1.2"/><path d="M9 16.4c.8.9 1.6.9 2.4 0s1.6-.9 2.4 0 1.6.9 2.4 0" stroke-width="1.3"/><g fill="#F27DA2" stroke="none"><ellipse cx="6.8" cy="14.6" rx="1.3" ry=".8"/><ellipse cx="17.2" cy="14.6" rx="1.3" ry=".8"/></g><path d="M4.6 4.4l.8 1.6M19.4 4.4l-.8 1.6M12 2.4v1.6" stroke="#F5C14E" stroke-width="1.4"/>',
  lantern:'<path d="M9 5.6c0-2.4 6-2.4 6 0" fill="none"/><path d="M8 7.4h8l-1-1.8H9z" fill="#8A5A36"/><rect x="7.4" y="7.4" width="9.2" height="10.4" rx="2.4" fill="#FFE36B"/><path d="M10 9.6v6M14 9.6v6" stroke-width="1.2"/><path d="M12 10.4c-1.2 1.4-1.2 3 0 4 1.2-1 1.2-2.6 0-4z" fill="#F5A33A" stroke-width="1"/><path d="M7.2 17.8h9.6l-1 2.4H8.2z" fill="#8A5A36"/>',
  house:'<path d="M5.6 10.4V19a1.5 1.5 0 0 0 1.5 1.5h9.8a1.5 1.5 0 0 0 1.5-1.5v-8.6" fill="#FFF8EA"/><path d="M2.8 11.4L12 3.8l9.2 7.6" fill="#F0859F"/><path d="M10 20.5v-5h4v5" fill="#D9A56E"/>',
  wheat:'<path d="M12 20.8V7"/><g fill="#F5C14E"><ellipse cx="9.5" cy="9.4" rx="1.6" ry="2.6" transform="rotate(-38 9.5 9.4)"/><ellipse cx="14.5" cy="9.4" rx="1.6" ry="2.6" transform="rotate(38 14.5 9.4)"/><ellipse cx="9.5" cy="14" rx="1.6" ry="2.6" transform="rotate(-38 9.5 14)"/><ellipse cx="14.5" cy="14" rx="1.6" ry="2.6" transform="rotate(38 14.5 14)"/><ellipse cx="12" cy="5" rx="1.6" ry="2.6"/></g>',
  shield:'<path d="M12 3.2l7 2.5v5.4c0 4.4-2.9 8-7 9.8-4.1-1.8-7-5.4-7-9.8V5.7z" fill="#9FD2F2"/><path d="M8.6 12.1l2.3 2.3 4.5-4.6"/>',
  mountain:'<path d="M2.8 19.5L9.4 8l3.6 5.6 2.4-3.4 5.8 9.3z" fill="#9FD2F2"/><path d="M7.4 11.5L9.4 8l2 3.2-1 .9-1-1z" fill="#FFF8EA"/><path d="M15.4 10.2l1.6 2.6" />',
  leaf:'<path d="M5 19.2C5 10.4 10 5 19.6 4.4c0 9.6-5 14.8-14.6 14.8z" fill="#78B65C"/><path d="M5 19.2l8.3-8.3"/>',
  wetleaf:'<path d="M5 19.2C5 10.4 10 5 19.6 4.4c0 9.6-5 14.8-14.6 14.8z" fill="#8EE0B4"/><path d="M5 19.2l8.3-8.3"/><path d="M16.6 14.6a1.6 1.6 0 0 0 3.2 0c0-1-1.6-3-1.6-3s-1.6 2-1.6 3z" fill="#EAF8FF" stroke-width="1.2"/>',
  hedge:'<path d="M3.5 20V11.3a3 3 0 0 1 3-3 3.4 3.4 0 0 1 5.5-1.5 3.4 3.4 0 0 1 5.5 1.5 3 3 0 0 1 3 3V20z" fill="#5FA64F"/><circle cx="8.2" cy="12.8" r=".9" fill="#F7A8C4" stroke="none"/><circle cx="14.6" cy="11.4" r=".9" fill="#F7A8C4" stroke="none"/><circle cx="12" cy="16.2" r=".9" fill="#F7A8C4" stroke="none"/>',
  beetle:'<path d="M4.8 12.6L2.6 13.8M5 15.8l-2.2 2M19.2 12.6l2.2 1.2M19 15.8l-2.2 2"/><ellipse cx="12" cy="14.6" rx="7.4" ry="6" fill="#7C8CF0"/><path d="M12 9v11.6"/><circle cx="8.9" cy="14.6" r="1.2" fill="#B5C0FA" stroke="none"/><circle cx="15.1" cy="14.6" r="1.2" fill="#B5C0FA" stroke="none"/><circle cx="12" cy="7.4" r="3.4" fill="#3E3F84"/><path d="M12 4c.3-1.6 1.4-2.2 2.6-2.2"/><circle cx="10.8" cy="7.2" r=".85" fill="#fff" stroke="none"/><circle cx="13.2" cy="7.2" r=".85" fill="#fff" stroke="none"/>',
  fruit:'<circle cx="7.5" cy="14.5" r="5.3" fill="#FFA27C"/><path d="M7.5 9.2c0-1.4.5-2.5 1.4-3.1"/><path d="M8.9 6.6c1.5-1.3 3.3-1.2 4-.3-1.1 1.3-2.7 1.5-4 .3z" fill="#6CC97A"/><rect x="16.4" y="13.6" width="3.2" height="6" rx="1.2" fill="#FFF1DE"/><path d="M13.2 14.2a4.8 4.8 0 0 1 9.6 0z" fill="#B79CF2"/><circle cx="16.4" cy="11.6" r=".8" fill="#fff" stroke="none"/><circle cx="19.4" cy="10.9" r=".9" fill="#fff" stroke="none"/>',
  tunnel:'<ellipse cx="12" cy="14" rx="9" ry="6" fill="#A9744F"/><ellipse cx="12" cy="14" rx="5" ry="3.2" fill="#2E2019" stroke="none"/><circle cx="5" cy="9" r="2" fill="#7FCFEA"/><circle cx="19" cy="9" r="2" fill="#7FCFEA"/>',
  flowerbtn:'<path d="M12 21V12.5a2.6 2.6 0 0 1 2.6-2.6 3 3 0 0 1 5.4-1 2.6 2.6 0 0 1 2.5 2.6V21z" fill="#5FA64F"/><g fill="#F7A8C4"><circle cx="5" cy="13.5" r="2.4"/><circle cx="8.6" cy="16" r="2.4"/><circle cx="7.3" cy="20" r="2.4"/><circle cx="2.7" cy="20" r="2.4"/><circle cx="1.4" cy="16" r="2.4"/></g><circle cx="5" cy="17.2" r="1.9" fill="#F7C64F"/>',
  start:'<ellipse cx="10" cy="16.5" rx="8" ry="4.6" fill="#B07B57"/><ellipse cx="10" cy="16.2" rx="4.8" ry="2.5" fill="#3A2A22" stroke="none"/><path d="M18.5 15V9.5"/><rect x="14.5" y="3" width="8" height="6.5" rx="1.5" fill="#D9A56E"/><text x="18.5" y="8.1" font-size="5.5" font-family="sans-serif" font-weight="800" text-anchor="middle" fill="#5B4436" stroke="none">3</text>',
  peach:'<path d="M12 7.6c-4.2-1.4-7.5 1.4-7.5 5.4 0 4.2 3.3 7.5 7.5 7.5s7.5-3.3 7.5-7.5c0-4-3.3-6.8-7.5-5.4z" fill="#FFA27C"/><path d="M12 7.6c-1 2.2-1 5 0 7"/><path d="M12 7.4c.8-2.6 3.2-3.8 5.8-3.4-.8 2.6-3.2 3.8-5.8 3.4z" fill="#6CC97A"/>',
  mushroom:'<path d="M9.6 13.2v5.3a2.4 2.4 0 0 0 4.8 0v-5.3" fill="#FFF1DE"/><path d="M3.6 13.2a8.4 7.6 0 0 1 16.8 0z" fill="#B79CF2"/><circle cx="9" cy="9.4" r="1.3" fill="#fff" stroke="none"/><circle cx="14.6" cy="8.4" r="1" fill="#fff" stroke="none"/><circle cx="16.4" cy="11.2" r=".9" fill="#fff" stroke="none"/>',
  moon:'<path d="M15.4 3.6a8.5 8.5 0 1 0 5 13.2 7 7 0 0 1-5-13.2z" fill="#F5C14E"/><circle cx="18.6" cy="6.2" r=".6" fill="#5B4436" stroke="none"/>',
  bolt:'<path d="M13.6 2.6L5.6 13.5h5.6L9.8 21.4l8-11h-5.6z" fill="#F5C14E"/>',
  // what's new: a letter from the garden, sealed with a heart
  news:'<rect x="3.2" y="6" width="17.6" height="13" rx="2.4" fill="#FFF8EA"/><path d="M3.9 7.1l8.1 6.3 8.1-6.3"/><path d="M12 16.4c-1.8-1.2-2.9-2.1-2.9-3.3 0-.9.6-1.5 1.5-1.5.6 0 1.1.3 1.4.8.3-.5.8-.8 1.4-.8.9 0 1.5.6 1.5 1.5 0 1.2-1.1 2.1-2.9 3.3z" fill="#F27DA2"/>',
  // race a friend: a checkered race flag with a gold knob on its pole
  race:'<path d="M6.6 21.4V4.4" stroke-width="2.2"/><path d="M4.4 21.4h4.4" stroke-width="2"/><path d="M6.6 5h11.6a1.6 1.6 0 0 1 1.6 1.6v6a1.6 1.6 0 0 1-1.6 1.6H6.6z" fill="#F27DA2"/><g fill="#FFF8EA" stroke="none"><rect x="9.9" y="5.9" width="3.3" height="3.7"/><rect x="16.5" y="5.9" width="3.2" height="3.7" rx=".4"/><rect x="6.6" y="9.6" width="3.3" height="4.2"/><rect x="13.2" y="9.6" width="3.3" height="4.2"/></g><path d="M6.6 5h11.6a1.6 1.6 0 0 1 1.6 1.6v6a1.6 1.6 0 0 1-1.6 1.6H6.6z"/><circle cx="6.6" cy="3.6" r="1.6" fill="#F5C14E"/>',
  flag:'<path d="M5.2 21V3.8"/><path d="M5.2 4h12.2l-3 4 3 4H5.2" fill="#F27DA2"/>',
  burrow:'<ellipse cx="12" cy="14.2" rx="9.4" ry="6" fill="#B07B57"/><ellipse cx="12" cy="13.8" rx="5.2" ry="2.9" fill="#3A2A22"/>',
  key:'<circle cx="8" cy="8" r="4.5" fill="#F7C64F"/><path d="M11.2 11.2l8 8M16.2 16.2l2.2-2.2M18.6 18.6l1.8-1.8"/>',
  crack:'<rect x="3.6" y="3.6" width="16.8" height="16.8" rx="4" fill="#EBD59C"/><path d="M7 8l4 3 1.5 4.5 4 2M11 11l5-3.2"/>',
  rain:'<path d="M7 14.5a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 6.1a4 4 0 0 1 .5 8.4z" fill="#C9D6EA"/><path d="M8.5 17.6l-1 2.2M12.5 17.6l-1 2.2M16.5 17.6l-1 2.2"/>',
  drop:'<path d="M12 3.4s-6 6.9-6 11a6 6 0 0 0 12 0c0-4.1-6-11-6-11z" fill="#9FD2F2"/><path d="M9.2 14.6a2.8 2.8 0 0 0 1.8 2.6" stroke-width="1.3"/>',
  bridge:'<rect x="1.5" y="8" width="21" height="8" rx="2.5" fill="#8CCFEA"/><path d="M3.5 12c1-.8 2-.8 3 0M17.5 12c1-.8 2-.8 3 0" stroke="#fff"/><rect x="8.5" y="3.5" width="7" height="17" rx="1.4" fill="#D9A56E"/><path d="M8.5 8h7M8.5 12h7M8.5 16h7" stroke="#B98352"/>',
  steps:'<ellipse cx="8.6" cy="9" rx="3.2" ry="4.6" transform="rotate(-12 8.6 9)" fill="#E8B98F"/><ellipse cx="15.5" cy="15.4" rx="3.2" ry="4.6" transform="rotate(-12 15.5 15.4)" fill="#E8B98F"/>',
  rewind:'<circle cx="12" cy="12" r="8.6" fill="#9FD2F2"/><path d="M12.3 8.2l-3.8 3.8 3.8 3.8M16.3 8.2l-3.8 3.8 3.8 3.8"/>',
  heart:'<path d="M12 20s-7.6-4.6-7.6-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.6 10c0 5.4-7.6 10-7.6 10z" fill="#F0859F"/>',
  zzz:'<circle cx="12" cy="12" r="8.6" fill="#C9D6EA"/><path d="M7.4 9.4h4.2l-4.2 5h4.2M13.4 7.2h3.2l-3.2 3.8h3.2"/>',
  owl:'<path d="M5.8 9.6a6.2 6.2 0 0 1 12.4 0v5a6.2 6.2 0 0 1-12.4 0z" fill="#D9A56E"/><path d="M5.8 5.4l2.6 3M18.2 5.4l-2.6 3"/><circle cx="9.4" cy="11.4" r="2.3" fill="#FFF8EA"/><circle cx="14.6" cy="11.4" r="2.3" fill="#FFF8EA"/><circle cx="9.6" cy="11.6" r=".8" fill="#5B4436" stroke="none"/><circle cx="14.4" cy="11.6" r=".8" fill="#5B4436" stroke="none"/><path d="M11.2 14.4l.8 1.2.8-1.2z" fill="#F5C14E"/>',
  rainbow:'<path d="M2.6 18.4a9.4 9.4 0 0 1 18.8 0z" fill="#F0859F"/><path d="M5.6 18.4a6.4 6.4 0 0 1 12.8 0z" fill="#F5C14E"/><path d="M8.6 18.4a3.4 3.4 0 0 1 6.8 0z" fill="#9FD2F2"/>',
  snail:'<path d="M2.8 18.6c0-1 .9-1.7 2.1-1.7h10.8c1.8 0 2.9-1.2 2.9-2.9v-2.2a1.7 1.7 0 0 1 3.4 0V14c0 2.7-2 4.9-4.8 4.9H3.9c-.6 0-1.1-.1-1.1-.3z" fill="#F6E2B0"/><path d="M19 10.6l-.8-3M21.4 10.6l.8-3"/><circle cx="10.2" cy="11.4" r="5.4" fill="#C9A0E6"/><path d="M10.6 12.2a.9.9 0 1 1 .5-1.5 2.2 2.2 0 1 1-3 2.6 3.4 3.4 0 1 1 5.6-3.4" stroke-width="1.3"/>',
  butterfly:'<path d="M12 7.5v10"/><path d="M12 10C9.6 5.4 4 4.6 4 8.6c0 2.6 3 3.6 8 3.4zM12 10c2.4-4.6 8-5.4 8-1.4 0 2.6-3 3.6-8 3.4z" fill="#F7B3C5"/><path d="M12 12.2c-3.4.2-6 1.8-5 4.2 1 2.2 4 1.4 5-2.6zM12 12.2c3.4.2 6 1.8 5 4.2-1 2.2-4 1.4-5-2.6z" fill="#FFE07A"/><path d="M12 7.5l-1.6-2.6M12 7.5l1.6-2.6"/>',
  bee:'<ellipse cx="12" cy="14" rx="6.2" ry="4.8" fill="#F5C14E"/><path d="M10.2 9.6v8.8M13.8 9.6v8.8" stroke-width="2.2"/><path d="M8.6 9.8C7 6 3.6 6.4 4.2 8.8c.5 1.8 2.6 2.2 4.4 1zM15.4 9.8c1.6-3.8 5-3.4 4.4-1-.5 1.8-2.6 2.2-4.4 1z" fill="#EAF8FF"/>',
  balloon:'<path d="M12 15.4c-3.4 0-5.6-3-5.6-6.2a5.6 5.6 0 0 1 11.2 0c0 3.2-2.2 6.2-5.6 6.2z" fill="#F0859F"/><path d="M11 15.4h2l-1 1.4z" fill="#F0859F"/><path d="M12 16.8c-1.2 1.4 1.2 2.4 0 4"/><path d="M9.4 7.4a2.8 2.8 0 0 1 1.8-1.6" stroke-width="1.3"/>',
  sunflower:'<g fill="#FFD34D"><ellipse cx="12" cy="5.6" rx="2" ry="3"/><ellipse cx="12" cy="18.4" rx="2" ry="3"/><ellipse cx="5.6" cy="12" rx="3" ry="2"/><ellipse cx="18.4" cy="12" rx="3" ry="2"/><ellipse cx="7.5" cy="7.5" rx="2" ry="3" transform="rotate(-45 7.5 7.5)"/><ellipse cx="16.5" cy="16.5" rx="2" ry="3" transform="rotate(-45 16.5 16.5)"/><ellipse cx="16.5" cy="7.5" rx="2" ry="3" transform="rotate(45 16.5 7.5)"/><ellipse cx="7.5" cy="16.5" rx="2" ry="3" transform="rotate(45 7.5 16.5)"/></g><circle cx="12" cy="12" r="3.6" fill="#7A4E2E"/>',
  bowtie:'<path d="M10.4 12C8 8.4 5.6 6.2 3.8 6.8 2.6 7.2 2.4 9.6 2.4 12s.2 4.8 1.4 5.2c1.8.6 4.2-1.6 6.6-5.2zM13.6 12c2.4-3.6 4.8-5.8 6.6-5.2 1.2.4 1.4 2.8 1.4 5.2s-.2 4.8-1.4 5.2c-1.8.6-4.2-1.6-6.6-5.2z" fill="#F0859F"/><rect x="9.8" y="9.2" width="4.4" height="5.6" rx="1.8" fill="#E36A8C"/>',
  sun:'<circle cx="12" cy="12" r="4.6" style="fill:var(--honey)"/><path d="M12 2.6v2.4M12 19v2.4M2.6 12H5M19 12h2.4M5.4 5.4l1.7 1.7M16.9 16.9l1.7 1.7M5.4 18.6l1.7-1.7M16.9 7.1l1.7-1.7"/>',
  worm:'<path d="M3.4 15.6c2.6-5.4 5.4-5.4 7.6 0s5 5.4 7.4 0" stroke-width="6.4"/><path d="M3.4 15.6c2.6-5.4 5.4-5.4 7.6 0s5 5.4 7.4 0" stroke="#FF97B4" stroke-width="3.4"/><circle cx="19" cy="12.6" r="3.2" fill="#FF97B4"/><circle cx="20" cy="12" r=".7" fill="#5B4436" stroke="none"/>',
  // hats, as worn: a little hat sitting on a pink worm-head curve
  'hat-none':'<circle cx="12" cy="12" r="8.6" fill="#FFF8EA"/><path d="M8.8 8.8l6.4 6.4M15.2 8.8l-6.4 6.4"/>',
  'hat-crown':'<path d="M3.4 17.4c1.4-5.2 4.8-8 8.6-8s7.2 2.8 8.6 8" stroke-width="4.6"/><path d="M3.4 17.4c1.4-5.2 4.8-8 8.6-8s7.2 2.8 8.6 8" stroke="#78B65C" stroke-width="2.4"/><g fill="#F7A8C4"><circle cx="5" cy="13.4" r="2.2"/><circle cx="12" cy="9.2" r="2.4"/><circle cx="19" cy="13.4" r="2.2"/></g><g fill="#FFF1A8"><circle cx="8.2" cy="10.6" r="1.9"/><circle cx="15.8" cy="10.6" r="1.9"/></g>',
  'hat-mush':'<path d="M3.4 15.4a8.6 8.6 0 0 1 17.2 0z" fill="#F07A6A"/><circle cx="8.6" cy="11.6" r="1.4" fill="#FFF8EA" stroke="none"/><circle cx="13.8" cy="9.4" r="1.2" fill="#FFF8EA" stroke="none"/><circle cx="16.4" cy="13" r="1" fill="#FFF8EA" stroke="none"/><path d="M6 15.4v1.6a6 2 0 0 0 12 0v-1.6" fill="#F6E2B0"/>',
  'hat-straw':'<ellipse cx="12" cy="15.8" rx="9.6" ry="3.4" fill="#F3D18A"/><path d="M7.2 15.2V12a4.8 4.8 0 0 1 9.6 0v3.2c-1.4.8-2.8 1.2-4.8 1.2s-3.4-.4-4.8-1.2z" fill="#F3D18A"/><path d="M7.2 13h9.6v1.8H7.2z" fill="#F0859F"/>',
  'hat-tophat':'<ellipse cx="12" cy="18.2" rx="9" ry="2.6" fill="#4E3F5C"/><path d="M7.4 18V5.8h9.2V18c-1.4.6-2.8.8-4.6.8s-3.2-.2-4.6-.8z" fill="#4E3F5C"/><path d="M7.4 13.6h9.2v2.2H7.4z" fill="#F0859F"/>',
  'hat-leaf':'<path d="M3.6 15.6C5 9 8.8 5.6 15 5c3.4 0 5.4 1 5.4 1-.4 6-4 9.6-16.8 9.6z" fill="#78B65C"/><path d="M5.2 15.2C9 11.6 13 9 18 7"/><path d="M12.4 6.8c-.6-1.6-.2-3 .8-3.8"/>',
  'hat-rainhat':'<path d="M2.8 15.6c2 1.6 5 2.4 9.2 2.4s7.2-.8 9.2-2.4l-2.2-2.2H5z" fill="#FFD04A"/><path d="M6.6 13.6V11.2a5.4 5.4 0 0 1 10.8 0v2.4" fill="#FFD04A"/><path d="M15 7.4l1.6-1.6" stroke-width="1.3"/>',
  'hat-acorn':'<path d="M5.6 12.6c0 4.4 2.8 7.8 6.4 7.8s6.4-3.4 6.4-7.8" fill="#C98E52"/><path d="M3.8 12.8a8.2 7.4 0 0 1 16.4 0z" fill="#8A5A36"/><path d="M7.2 9.4l2.2 3.4M11 7.6l2.2 5.2M15 8.4l1.8 4.4" stroke-width="1.2"/><path d="M12 5.4V3" stroke-width="2.2"/>',
  'hat-bee':'<path d="M4 19.6a8 8 0 0 1 16 0" stroke-width="2.6"/><path d="M8.8 12.4L6.6 5.6M15.2 12.4l2.2-6.8"/><circle cx="6.4" cy="5" r="2.1" fill="#F5C14E"/><circle cx="17.6" cy="5" r="2.1" fill="#F5C14E"/><path d="M4.4 5.2h4M15.6 5.2h4" stroke-width="1"/>',
  'hat-party':'<path d="M12 2.8l6.2 16.4H5.8z" fill="#9FD2F2"/><path d="M8.4 12.4l6.6-2.2M7 16.4l9.8-3.4" stroke="#FFF1A8" stroke-width="1.8"/><path d="M12 2.8l6.2 16.4H5.8z"/><circle cx="12" cy="3.4" r="2" fill="#F7A8C4"/>',
  'hat-brolly':'<path d="M2.8 12a9.2 8 0 0 1 18.4 0c-1.5-1.1-3-1.1-4.6 0-1.5-1.1-3-1.1-4.6 0-1.5-1.1-3-1.1-4.6 0-1.5-1.1-3-1.1-4.6 0z" fill="#9FD2F2"/><path d="M12 12v6.6a2 2 0 0 1-4 0"/><path d="M12 4v-1"/>',
  'hat-beret':'<ellipse cx="12" cy="13.4" rx="9" ry="5.2" fill="#B79CF2"/><path d="M5 15.6c2 1.4 4.4 2 7 2s5-.6 7-2"/><circle cx="12" cy="7.2" r="1.4" fill="#B79CF2"/><path d="M16.6 12.6a1.4 1.4 0 0 0 2.8 0c0-.9-1.4-2.6-1.4-2.6s-1.4 1.7-1.4 2.6z" fill="#EAF8FF" stroke-width="1.2"/>',
  'hat-bow':'<path d="M11.2 13l-2.4 6.2 2.3-.8 1 1.9zM12.8 13l2.4 6.2-2.3-.8-1 1.9z" fill="#E36A8C" stroke-width="1.2"/><path d="M12 12L4.6 7.4v9.2zM12 12l7.4-4.6v9.2z" fill="#E36A8C"/><circle cx="12" cy="12" r="2.3" fill="#C24E72"/>',
  'hat-gold':'<path d="M4.2 17.2L3.2 8l5 4 3.8-6.2L15.8 12l5-4-1 9.2z" fill="#F5C14E"/><path d="M4.2 17.2h15.6v2.6H4.2z" fill="#F5C14E"/><circle cx="12" cy="18.5" r="1.1" fill="#F7A8C4"/><circle cx="7.6" cy="18.5" r="1" fill="#9FD2F2"/><circle cx="16.4" cy="18.5" r="1" fill="#9FD2F2"/>',
  'hat-beanie':'<path d="M5 15.4a7 7 0 0 1 14 0z" fill="#8FD0B0"/><rect x="4" y="14.6" width="16" height="4.4" rx="1.8" fill="#6FB894"/><path d="M8 15.4v2.8M12 15.4v2.8M16 15.4v2.8" stroke-width="1.2"/><circle cx="12" cy="6.4" r="2.4" fill="#FFF8EA"/>',
  'hat-sunflower':'<g fill="#6CC97A" stroke-width="1.2"><ellipse cx="4" cy="4.6" rx="3.4" ry="1.6" transform="rotate(40 4 4.6)"/><ellipse cx="20" cy="4.6" rx="3.4" ry="1.6" transform="rotate(-40 20 4.6)"/></g><g fill="#FFD34D"><ellipse cx="12" cy="5.6" rx="2" ry="3"/><ellipse cx="12" cy="18.4" rx="2" ry="3"/><ellipse cx="5.6" cy="12" rx="3" ry="2"/><ellipse cx="18.4" cy="12" rx="3" ry="2"/><ellipse cx="7.5" cy="7.5" rx="2" ry="3" transform="rotate(-45 7.5 7.5)"/><ellipse cx="16.5" cy="16.5" rx="2" ry="3" transform="rotate(-45 16.5 16.5)"/><ellipse cx="16.5" cy="7.5" rx="2" ry="3" transform="rotate(45 16.5 7.5)"/><ellipse cx="7.5" cy="16.5" rx="2" ry="3" transform="rotate(45 7.5 16.5)"/></g><circle cx="12" cy="12" r="3.6" fill="#7A4E2E"/>',
  'hat-shell':'<path d="M3.6 19.6h16.8" stroke-width="2.4"/><ellipse cx="12" cy="11.6" rx="8" ry="7.4" fill="#C9A0E6"/><path d="M12.6 12.4a1 1 0 1 1 .5-1.7 2.4 2.4 0 1 1-3.3 2.8 3.8 3.8 0 1 1 6.2-3.8" stroke-width="1.3"/>',
  'hat-pumpkin':'<path d="M12 7.4c.2-1.6.8-3 2-3.8"/><path d="M13.4 6c1.4-1.8 4-2 5.2-.8-1.2 1.6-3.4 2-5.2.8z" fill="#6CC97A" stroke-width="1.2"/><ellipse cx="12" cy="14" rx="9" ry="6.4" fill="#F7A05A"/><path d="M12 7.6c-2.4 2-2.4 10.8 0 12.8M12 7.6c2.4 2 2.4 10.8 0 12.8M7.4 8.6c-2.4 2.6-2.4 8.2 0 10.8M16.6 8.6c2.4 2.6 2.4 8.2 0 10.8" stroke-width="1.2"/>',
  'extra-butterfly':'<path d="M12 7.5v10"/><path d="M12 10C9.6 5.4 4 4.6 4 8.6c0 2.6 3 3.6 8 3.4zM12 10c2.4-4.6 8-5.4 8-1.4 0 2.6-3 3.6-8 3.4z" fill="#F7A8C4"/><path d="M11.6 10.6c-1.4-2.2-3.8-3-4.8-1.9-.6 1 .9 2.2 4.8 1.9zM12.4 10.6c1.4-2.2 3.8-3 4.8-1.9.6 1-.9 2.2-4.8 1.9z" fill="#E57A9C" stroke="none"/><g fill="#FFFBF2" stroke="none"><circle cx="5.6" cy="7.6" r=".8"/><circle cx="18.4" cy="7.6" r=".8"/></g><path d="M12 12.2c-3.4.2-6 1.8-5 4.2 1 2.2 4 1.4 5-2.6zM12 12.2c3.4.2 6 1.8 5 4.2-1 2.2-4 1.4-5-2.6z" fill="#F5C14E"/><g stroke="none"><circle cx="8.9" cy="15" r="1.1" fill="#F7A8C4"/><circle cx="15.1" cy="15" r="1.1" fill="#F7A8C4"/><circle cx="8.9" cy="15" r=".45" fill="#FFFBF2"/><circle cx="15.1" cy="15" r=".45" fill="#FFFBF2"/></g><path d="M12 7.5l-1.6-2.6M12 7.5l1.6-2.6"/><g fill="#5B4436" stroke="none"><circle cx="10.4" cy="4.9" r=".7"/><circle cx="13.6" cy="4.9" r=".7"/></g>',
  'hat-bonnet':'<g fill="#F7A8C4"><ellipse cx="5.6" cy="15" rx="3.4" ry="2.4" transform="rotate(-30 5.6 15)"/><ellipse cx="18.4" cy="15" rx="3.4" ry="2.4" transform="rotate(30 18.4 15)"/><ellipse cx="9" cy="17.4" rx="3.4" ry="2.4"/><ellipse cx="15" cy="17.4" rx="3.4" ry="2.4"/></g><g fill="#E36A8C"><ellipse cx="8.6" cy="11" rx="3" ry="2.2" transform="rotate(-40 8.6 11)"/><ellipse cx="15.4" cy="11" rx="3" ry="2.2" transform="rotate(40 15.4 11)"/><ellipse cx="12" cy="13.4" rx="3" ry="2.2"/></g><circle cx="12" cy="7.6" r="2.6" fill="#FFE9A6"/>',
  'hat-miner':'<path d="M2.6 17.6h18.8" stroke-width="2.4"/><path d="M4.6 17.2a7.4 7.6 0 0 1 14.8 0z" fill="#F5A33A"/><path d="M12 9.6v7.6" stroke-width="1.2"/><rect x="9.6" y="10.6" width="4.8" height="3.8" rx="1.4" fill="#B98A62"/><circle cx="12" cy="12.5" r="1.3" fill="#FFF6C8" stroke-width="1"/>',
  'hat-explorer':'<path d="M2.4 17.4c3.6 2 15.6 2 19.2 0-3.4-1.4-15.8-1.4-19.2 0z" fill="#DCC28C"/><path d="M5.2 16.4C5.2 9.8 8 6 12 6s6.8 3.8 6.8 10.4z" fill="#DCC28C"/><path d="M5.4 14.4h13.2" stroke="#8A5A36" stroke-width="2.2"/><path d="M5.8 13.6C4.8 10.8 4.6 8.2 5.2 5.2" stroke-width="1.2"/><g fill="#6CC97A" stroke-width="1"><ellipse cx="3.7" cy="10.6" rx="1.5" ry=".8" transform="rotate(35 3.7 10.6)"/><ellipse cx="6.5" cy="10.2" rx="1.5" ry=".8" transform="rotate(-35 6.5 10.2)"/><ellipse cx="3.7" cy="7.9" rx="1.3" ry=".7" transform="rotate(35 3.7 7.9)"/><ellipse cx="6.3" cy="7.5" rx="1.3" ry=".7" transform="rotate(-35 6.3 7.5)"/><ellipse cx="5.1" cy="4.6" rx=".8" ry="1.2"/></g>',
  'hat-sprout':'<path d="M12 21v-9"/><path d="M12 13.4c-.6-4.4-3.8-6.6-8.2-6.4.2 4.6 3.4 6.8 8.2 6.4z" fill="#6CC97A"/><path d="M12 11.4c.6-4 3.6-6.2 8-6 0 4.2-3.2 6.4-8 6z" fill="#8CC673"/><path d="M6 20.8h12" stroke-width="2.2"/>',
  'hat-teacup':'<ellipse cx="12" cy="19" rx="9" ry="2.2" fill="#FFF8EA"/><rect x="16.8" y="15.6" width="2.8" height="2.8" rx=".5" fill="#FFF8EA" stroke-width="1" transform="rotate(-8 18.2 17)"/><path d="M5.4 9.8h12.2l-1.4 7.4c-.2 1-1.2 1.6-2.2 1.6H9c-1 0-2-.6-2.2-1.6z" fill="#9FD2F2"/><path d="M17.6 11.4c2.4-.4 3.6 1 3 2.6-.6 1.4-2.2 1.6-3.8 1.2" fill="none"/><g fill="#FFFBF2" stroke="none"><circle cx="9.4" cy="13.4" r="1"/><circle cx="13.6" cy="13.4" r="1"/></g><path d="M11.4 7.8c-1-1.4.6-2.4-.2-4" stroke-width="1.2"/><path d="M9 9.8c-.9.5-1.6 1.2-1.9 2.2" stroke-width=".9"/><rect x="5.6" y="11.9" width="2.8" height="3" rx=".5" fill="#FFF8EA" stroke-width="1"/>',
  'hat-nest':'<path d="M3 13.4c1 4.6 4.8 6.6 9 6.6s8-2 9-6.6z" fill="#9A6B45"/><ellipse cx="9.4" cy="11.8" rx="2.8" ry="3.4" fill="#BFE6F7"/><ellipse cx="14.8" cy="12.2" rx="2.6" ry="3.2" fill="#BFE6F7"/><path d="M5 15.6l3 1.4M10 17.2l4-.6M16 16.6l3-1.6" stroke-width="1.2"/><g fill="#7FA8C2" stroke="none"><circle cx="8.6" cy="10.8" r=".7"/><circle cx="15.4" cy="11.4" r=".7"/></g>',
  'hat-cloud':'<path d="M6.4 14.6a3.4 3.4 0 0 1 .6-6.6 4.6 4.6 0 0 1 8.8-.6 3.4 3.4 0 0 1 2.4 6.6z" fill="#FFFFFF"/><path d="M9.4 11.6q.8-.9 1.6 0M13 11.6q.8-.9 1.6 0M11.4 12.9q.6.6 1.2 0" stroke-width="1.1"/><g fill="#FF6F96" stroke="none"><circle cx="8.5" cy="12.9" r=".85"/><circle cx="15.5" cy="12.9" r=".85"/></g><g fill="#9ED6EF"><path d="M8.4 17.4c-.8 1.4-.8 2.4 0 2.4s.8-1 0-2.4z"/><path d="M12.4 18c-.8 1.4-.8 2.4 0 2.4s.8-1 0-2.4z"/><path d="M16.2 17.2c-.8 1.4-.8 2.4 0 2.4s.8-1 0-2.4z"/></g>',
  'extra-eyepatch':'<path d="M1.6 6.6c6.6.2 14.4 2.6 20.8 5.6" stroke-width="3.6"/><path d="M1.6 6.6c6.6.2 14.4 2.6 20.8 5.6" stroke="#3B2A22" stroke-width="1.6"/><ellipse cx="12.4" cy="13" rx="6.6" ry="6" fill="#3B2A22" transform="rotate(12 12.4 13)"/><ellipse cx="12.4" cy="13" rx="4.9" ry="4.4" stroke="#E8D9C0" stroke-width=".85" stroke-dasharray="1.15 1" transform="rotate(12 12.4 13)"/><path d="M8.6 11.4c.6-1.2 1.8-2 3.2-2.3" stroke="#FFFFFF" stroke-width="1.1" opacity=".6"/>',
  'extra-ladybug':'<path d="M12 6.4a7.4 7.4 0 0 1 7.4 7.4c0 4-3.2 6.8-7.4 6.8s-7.4-2.8-7.4-6.8A7.4 7.4 0 0 1 12 6.4z" fill="#E4574C"/><path d="M8.2 7.6a4 3.2 0 0 1 7.6 0z" fill="#3B2A22"/><path d="M12 7.6v12.8"/><g fill="#3B2A22" stroke="none"><circle cx="9.6" cy="9.6" r=".9"/><circle cx="14.4" cy="9.6" r=".9"/><circle cx="8.6" cy="12.6" r="1.3"/><circle cx="15.4" cy="12.6" r="1.3"/><circle cx="8.8" cy="16.6" r="1.2"/><circle cx="15.2" cy="16.6" r="1.2"/></g><g fill="#FFFFFF" stroke="none"><circle cx="10.7" cy="6.5" r=".7"/><circle cx="13.3" cy="6.5" r=".7"/></g><path d="M10 5.4L8.6 3.4M14 5.4l1.4-2"/>',
  'extra-sweatband':'<path d="M3 9.4c4.8-2 13.2-2 18 0v5.2c-4.8-2-13.2-2-18 0z" fill="#FFFBF2"/><path d="M3 11.6c4.8-2 13.2-2 18 0v1.2c-4.8-2-13.2-2-18 0z" fill="#F27DA2" stroke-width="1"/><path d="M7.2 10.3l-.9-.9c-.45-.45-.15-1.15.35-1.15.3 0 .45.15.55.35.1-.2.25-.35.55-.35.5 0 .8.7.35 1.15z" fill="#F27DA2" stroke="none"/>',
  'extra-daisies':'<path d="M2.6 8.6c4.4 5.4 14.4 5.4 18.8 0" stroke="#6CC97A" stroke-width="1.6"/><g fill="#FFFBF2"><circle cx="6.2" cy="12.6" r="2.4"/><circle cx="12" cy="14.8" r="2.6"/><circle cx="17.8" cy="12.6" r="2.4"/></g><g fill="#F5C14E" stroke="none"><circle cx="6.2" cy="12.6" r="1"/><circle cx="12" cy="14.8" r="1.1"/><circle cx="17.8" cy="12.6" r="1"/></g>',
  'hat-idea':'<path d="M12 21.4h-3.4l.6-1.4h5.6l.6 1.4z" fill="#C3CCD8"/><path d="M12 20c-.9-.6 1.2-1.2 0-1.8s1.2-1.2 0-1.8 1.2-1.2 0-1.8" stroke-width="1.3"/><path d="M10 14.6h4v-1.8h-4z" fill="#C3CCD8"/><path d="M10.2 12.8c0-1.4-3.2-2.6-3.2-5.8a5 5 0 0 1 10 0c0 3.2-3.2 4.4-3.2 5.8z" fill="#FFE27A"/><path d="M10.6 9.2l.7-1.2.7 1.2.7-1.2.7 1.2" stroke="#6B4A35" stroke-width="1"/><path d="M8.9 6.4c.3-1 1-1.7 1.9-2" stroke="#FFFFFF" stroke-width="1.3"/><path d="M4.4 4.4l1.2 1.2M19.6 4.4l-1.2 1.2M3.4 9.2h1.6M19 9.2h1.6" stroke="#F5C14E" stroke-width="1.4"/>',
  'hat-twirl':'<path d="M3.4 15.4a8.6 8.6 0 0 1 17.2 0z" fill="#6FCFC0"/><path d="M12 8.4c1.4 0 2 1 1.3 1.8-.8.9-2.6.5-2.7-.8-.2-1.7 1.8-2.8 3.6-2.1 2.4.9 3.1 3.9 1.6 6" stroke="#FFF6DE" stroke-width="1.5"/><path d="M6 15.4v1.6a6 2 0 0 0 12 0v-1.6" fill="#FFF1DE"/>',
  'hat-vane':'<path d="M12 9v10.4" stroke="#E8B85A" stroke-width="2.2"/><circle cx="12" cy="12.4" r="1.6" fill="#6FCFC0"/><path d="M4 7.4h12.2v-1.8l4.2 3-4.2 3V9.8H6.6l-1.2 1.6H3.2l1.6-2.8-1.6-2.8h2.2z" fill="#6FCFC0"/><path d="M8.4 20.2h7.2" stroke-width="1.8"/>',
  'hat-racer':'<path d="M3 18a9 10.4 0 0 1 18 0z" fill="#F26B5E"/><g stroke="none"><rect x="10.4" y="7.9" width="1.6" height="1.8" fill="#4A3C52"/><rect x="12" y="7.9" width="1.6" height="1.8" fill="#FFF6DE"/><rect x="10.4" y="9.7" width="1.6" height="1.8" fill="#FFF6DE"/><rect x="12" y="9.7" width="1.6" height="1.8" fill="#4A3C52"/></g><path d="M10.4 11.5V7.9M13.6 11.5V7.9" stroke-width="1"/><path d="M3.6 13.8h16.8" stroke="#A9703F" stroke-width="1.8"/><circle cx="8.1" cy="13.6" r="2.1" fill="#BFE6F7"/><circle cx="15.9" cy="13.6" r="2.1" fill="#BFE6F7"/><rect x="2.4" y="17.2" width="19.2" height="2.8" rx="1.4" fill="#FFF6DE"/>',
  'hat-boat':'<path d="M12 4.6V1.8" stroke-width="1.1"/><path d="M12.3 1.9l3.2.9-3.2 1z" fill="#F0685A" stroke-width=".9"/><path d="M7.2 14L12 4.4l4.8 9.6z" fill="#E3DCCF"/><path d="M12 5.6v8" stroke-width="1.1"/><path d="M2.6 12.6h18.8l-3.6 6.6H6.2z" fill="#FFFBF2"/><path d="M4.6 15.2h14.8" stroke-width="1"/><path d="M7.6 17.3h3.4M12.6 17.3h3.6" stroke="#B8AE9E" stroke-width=".9"/><path d="M19.6 8.4c0 1.2-.8 2-1.7 2s-1.7-.8-1.7-2c0-1 1.7-3 1.7-3s1.7 2 1.7 3z" fill="#9FD2F2" stroke-width="1.2"/>',
  'hat-apple':'<path d="M12 8.6c-1.7-1.3-4.8-1.5-6.6.6-2.1 2.4-1.8 6.6.4 9.4 1.5 1.9 3.3 2.6 4.6 2 .7-.3 1.5-.3 2.2 0 1.3.6 3.1-.1 4.6-2 2.2-2.8 2.5-7 .4-9.4-1.8-2.1-4.9-1.9-6.6-.6z" fill="#F0685A"/><path d="M12 8.6c0-2 .5-3.4 1.6-4.4"/><path d="M13.2 6.6c1.2-1.9 3.6-2.6 5.8-1.8-1 2.1-3.5 2.8-5.8 1.8z" fill="#6CC97A" stroke-width="1.2"/><path d="M9.4 10.6c-1 1.6-1.3 3.4-.9 5.2M16.4 10.8c.8 1.4 1.1 2.8.9 4.2" stroke="#D54B47" stroke-width="1"/><circle cx="14.6" cy="15" r="1.5" fill="#5B4436" stroke="#FFF1DE" stroke-width="1"/><path d="M7.4 11.4c.4-.9 1.1-1.5 2-1.7" stroke="#FFFFFF" stroke-width="1.3"/>',
  'extra-key':'<path d="M3.8 3.4c0 5.8 3.4 9.6 8.2 9.6s8.2-3.8 8.2-9.6" stroke-width="3"/><path d="M3.8 3.4c0 5.8 3.4 9.6 8.2 9.6s8.2-3.8 8.2-9.6" stroke="#D99A5C" stroke-width="1.4"/><circle cx="12" cy="15.4" r="2.9" fill="#F7C64F"/><circle cx="12" cy="15.4" r="1" fill="#FF8FB1" stroke-width="1"/><path d="M12 18.3v4M12 21.6h2.4M12 19.9h1.8" stroke-width="1.9"/>',
  'extra-medal':'<path d="M3.6 4l3.8-.6 5.8 8-3 1.2zM20.4 4l-3.8-.6-5.8 8 3 1.2z" fill="#7FBFEA"/><path d="M5.5 3.7l6.2 8.3M18.5 3.7l-6.2 8.3" stroke="#FFFBF2" stroke-width=".7"/><circle cx="12" cy="16.2" r="5.2" fill="#F5C14E"/><path d="M12.00 13.30L12.71 15.23L14.76 15.30L13.14 16.57L13.70 18.55L12.00 17.40L10.30 18.55L10.86 16.57L9.24 15.30L11.29 15.23z" fill="#FFF8EA" stroke-width="1"/>',
  'extra-pinwheel':'<path d="M12 12.4v8.6" stroke-width="1.4"/><path d="M12 12.4L12 4.6c2.8.2 4.6 2.2 4.4 4.8z" fill="#6FCFC0"/><path d="M12 12.4L19.8 12.4c-.2 2.8-2.2 4.6-4.8 4.4z" fill="#F27DA2"/><path d="M12 12.4L4.2 12.4c.2-2.8 2.2-4.6 4.8-4.4z" fill="#DDF2FF"/><path d="M12 12.4L12 4.6M12 12.4l-7.8 0" stroke-width="0"/><path d="M12 12.4l-1.4 6.6c-2.4-1-3.6-3.4-2.8-5.6z" fill="#F5C14E"/><circle cx="12" cy="12.4" r="1.2" fill="#E8B85A"/>',
  'hat-owl':'<path d="M6.2 10.6a5.8 5.8 0 0 1 11.6 0v4.6a5.8 5.8 0 0 1-11.6 0z" fill="#C99A6A"/><path d="M6.6 6.2l1.6 3.4M17.4 6.2l-1.6 3.4" stroke-width="2.2"/><path d="M9 15.6c0-1.4 1.4-2.2 3-2.2s3 .8 3 2.2v1.6c0 1.6-1.4 2.6-3 2.6s-3-1-3-2.6z" fill="#F6E3C3" stroke-width="1"/><circle cx="9.6" cy="11.2" r="2.2" fill="#FFFBF2"/><circle cx="14.4" cy="11.2" r="2.2" fill="#FFFBF2"/><g fill="#3A2A22" stroke="none"><circle cx="9.8" cy="11.4" r="1"/><circle cx="14.2" cy="11.4" r="1"/></g><path d="M11.3 13l.7 1.3.7-1.3z" fill="#F5B83E" stroke-width="1"/><path d="M7.4 20.6h3M13.6 20.6h3" stroke="#F5B83E" stroke-width="1.6"/>',
  'hat-nightcap':'<path d="M4.8 17.2C5.4 10.4 8.6 5 13.4 4.8c3.2-.1 5.4 2.6 5.8 6.6-1-1.2-2.4-1.6-3.6-1 .8 2.2 1 4.6.8 6.8z" fill="#8FA6E8"/><path d="M7 12.6l9.4.4M9.6 7.8l6.4-.6" stroke="#FFF6DE" stroke-width="1.8"/><circle cx="19.4" cy="12.6" r="2" fill="#FFF6DE"/><rect x="3.6" y="16.2" width="16.8" height="3.8" rx="1.9" fill="#FFF6DE"/>',
  'extra-firefly':'<circle cx="14.8" cy="14.8" r="6" fill="#FFE36B" stroke="none" opacity=".35"/><path d="M10.4 9.6c-2.4-3.4-6.4-3-6-.2.3 2 3.2 2.6 6 .2zM12 8.6c.6-4 4.4-5.2 5.2-2.6.6 2-1.8 3.8-5.2 2.6z" fill="#DDF2FF" stroke-width="1"/><ellipse cx="14.6" cy="14.6" rx="3" ry="3.8" transform="rotate(-40 14.6 14.6)" fill="#FFE36B"/><circle cx="10.6" cy="10.8" r="2.6" fill="#6B5646"/><circle cx="8.2" cy="8.4" r="1.9" fill="#6B5646"/><path d="M7.2 7C6.4 5.6 5 5 4 5.4M8.6 6.6c0-1.6.6-2.8 1.8-3.2" stroke-width="1"/>',
  'hat-gnome':'<path d="M6 18.4L11.4 3.6c2.8.4 5.6 2.6 6.2 5.6l.6 9.2z" fill="#E4574C"/><circle cx="18.2" cy="9.6" r="1.8" fill="#FFFBF2"/><rect x="12.4" y="11.6" width="3.2" height="3" rx=".5" fill="#FFF1A8" stroke-width="1" transform="rotate(10 14 13.1)"/><rect x="4.2" y="16.6" width="15.6" height="4" rx="2" fill="#FFFBF2"/>',
  'extra-bandana':'<path d="M3.6 8.4c4.6 2.6 12.2 2.6 16.8 0" stroke-width="2.8" stroke="#5B4436"/><path d="M3.6 8.4c4.6 2.6 12.2 2.6 16.8 0" stroke-width="1.4" stroke="#E4574C"/><path d="M5.4 10.2h13.2c-1.6 4.4-4 8-6.6 10.4-2.6-2.4-5-6-6.6-10.4z" fill="#E4574C"/><g fill="#FFF1DE" stroke="none"><circle cx="9.4" cy="12.6" r="1"/><circle cx="14.6" cy="12.6" r="1"/><circle cx="12" cy="16.4" r="1"/></g>',
  'extra-goggles':'<path d="M2 12.8h20" stroke="#A9703F" stroke-width="2.4"/><circle cx="7.4" cy="12.8" r="4.3" fill="#BFE6F7" stroke-width="2.4"/><circle cx="16.6" cy="12.8" r="4.3" fill="#BFE6F7" stroke-width="2.4"/><circle cx="7.4" cy="12.8" r="3" stroke="#E8B85A" stroke-width="1.1"/><circle cx="16.6" cy="12.8" r="3" stroke="#E8B85A" stroke-width="1.1"/><path d="M5.6 11.2l1.2-1" stroke="#fff" stroke-width="1"/>',
  'hat-horn':'<path d="M3.8 19.4c0-5.2 3.7-8.4 8.2-8.4s8.2 3.2 8.2 8.4z" fill="#7C8CF0"/><path d="M12 14.6v4.6" stroke-width="1"/><g fill="#B5C0FA" stroke="none"><circle cx="7.4" cy="16.6" r="1"/><circle cx="16.6" cy="16.6" r="1"/><circle cx="9.4" cy="14.2" r=".7"/><circle cx="14.6" cy="14.2" r=".7"/></g><path d="M8 13.2c1.1-1.5 2.5-2.3 4-2.3s2.9.8 4 2.3c-1.2.8-2.5 1.2-4 1.2s-2.8-.4-4-1.2z" fill="#5566C8"/><rect x="2.8" y="18.4" width="18.4" height="2.6" rx="1.3" fill="#5566C8"/><path d="M10.1 12.6c.2-2.2.5-3.8.9-4.8l-1.8-3.6c-.2-.7.6-1.1 1.1-.6l1.7 2.6 1.7-2.6c.5-.5 1.3-.1 1.1.6l-1.8 3.6c.4 1 .7 2.6.9 4.8-1.3.6-2.6.6-3.8 0z" fill="#3E3F84"/><path d="M11.2 11.2c0-1.2.2-2.2.5-3" stroke="#B5C0FA" stroke-width="1"/>',
  // digging and moles (chapters 29-34): the garden map, badges, and their hats and extras
  trowel:'<path d="M14.2 9.8l5.4-5.4" stroke-width="4.4"/><path d="M14.2 9.8l5.4-5.4" stroke="#D29A62" stroke-width="2.2"/><path d="M14.4 9.6c-3.4-1.8-7.4-.6-9 3.6l-2.2 7.4 7.4-2.2c4.2-1.6 5.4-5.6 3.8-8.8z" fill="#C3CCD8"/><path d="M12.4 11.6l-7 7" stroke-width="1.1"/><g fill="#A9744F" stroke-width="1"><circle cx="7.6" cy="16.6" r="1.2"/><circle cx="10" cy="14.6" r=".9"/></g>',
  'mole-peek':'<path d="M6.6 16.2c0-5 2.4-8.2 5.4-8.2s5.4 3.2 5.4 8.2z" fill="#857079"/><path d="M2.6 20.6c1.2-4.4 4.6-6.4 9.4-6.4s8.2 2 9.4 6.4z" fill="#B07B57"/><g fill="#93603F" stroke="none"><circle cx="6.4" cy="19" r=".8"/><circle cx="17.8" cy="18.6" r=".7"/><circle cx="11.2" cy="19.4" r=".6"/></g><ellipse cx="8.6" cy="15.2" rx="2" ry="1.3" fill="#F7A0B8" stroke-width="1.2"/><ellipse cx="15.4" cy="15.2" rx="2" ry="1.3" fill="#F7A0B8" stroke-width="1.2"/><circle cx="12" cy="12.4" r="1.6" fill="#F7A0B8" stroke-width="1.2"/><g fill="#3A2A22" stroke="none"><circle cx="10" cy="10.6" r=".75"/><circle cx="14" cy="10.6" r=".75"/></g>',
  'hat-mole':'<path d="M6.6 16.2c0-5 2.4-8.2 5.4-8.2s5.4 3.2 5.4 8.2z" fill="#857079"/><path d="M2.6 20.6c1.2-4.4 4.6-6.4 9.4-6.4s8.2 2 9.4 6.4z" fill="#B07B57"/><g fill="#93603F" stroke="none"><circle cx="6.4" cy="19" r=".8"/><circle cx="17.8" cy="18.6" r=".7"/><circle cx="11.2" cy="19.4" r=".6"/></g><ellipse cx="8.6" cy="15.2" rx="2" ry="1.3" fill="#F7A0B8" stroke-width="1.2"/><ellipse cx="15.4" cy="15.2" rx="2" ry="1.3" fill="#F7A0B8" stroke-width="1.2"/><circle cx="12" cy="12.4" r="1.6" fill="#F7A0B8" stroke-width="1.2"/><g fill="#3A2A22" stroke="none"><circle cx="10" cy="10.6" r=".75"/><circle cx="14" cy="10.6" r=".75"/></g>',
  boots:'<g transform="translate(5.4 -1.2)"><path d="M6.4 4.6h5.8v9.4l4 2.2c1.1.6 1.7 1.6 1.7 2.8v.6H6.4z" fill="#6FB894"/><path d="M6.4 17h11.5v2.6H6.4z" fill="#8A5E43"/></g><path d="M5 4.6h5.8v9.4l4 2.2c1.1.6 1.7 1.6 1.7 2.8v.6H5z" fill="#8FD0B0"/><path d="M5 17h11.5v2.6H5z" fill="#8A5E43"/><path d="M4.4 4.6h7" stroke-width="2.6"/><g fill="#8A5E43" stroke="none"><circle cx="7.4" cy="14.8" r=".8"/><circle cx="9.6" cy="12.6" r=".55"/></g>',
  roots:'<path d="M12 9.6v5.8c0 1.6-1.6 2.6-3.4 3.6M12 13.8c1.2 1.4 3.6 1.6 4.6 3.6M9.4 11.6c-1 .8-2.8.8-3.8 2M14.6 11.2c.9.8 2.6.6 3.4 1.8M8.6 19c-.6.6-.8 1.2-.8 1.8" stroke="#9A6B45" stroke-width="1.7"/><rect x="2.6" y="7.2" width="18.8" height="3.2" rx="1.6" fill="#B07B57"/><path d="M12 7.2V5.4"/><path d="M12 5.8c-.5-2-2.3-2.9-4.4-2.6.4 2 2.2 3 4.4 2.6z" fill="#8CC673"/><path d="M12 5.2c.6-2 2.4-2.8 4.4-2.4-.4 2-2.2 2.9-4.4 2.4z" fill="#78B65C"/>',
  'hat-flowerpot':'<path d="M5.4 17l1.8-9.6h9.6l1.8 9.6z" fill="#E08A5E"/><rect x="3.6" y="15.6" width="16.8" height="4.4" rx="1.6" fill="#C96F45"/><ellipse cx="12" cy="7.4" rx="1.6" ry=".6" fill="#3A2A22" stroke="none"/><path d="M12 7.4V4.8"/><path d="M12 5.4c-.6-2-2.4-2.8-4.4-2.4.4 2 2.2 2.8 4.4 2.4z" fill="#8CC673"/><path d="M12 4.8c.6-2 2.4-2.8 4.4-2.4-.4 2-2.2 2.8-4.4 2.4z" fill="#78B65C"/>',
  'hat-propeller':'<path d="M4.4 17.4a7.6 7.4 0 0 1 15.2 0z" fill="#F26B5E"/><path d="M12 10c-1.6 2-2.2 4.6-2.2 7.4h4.4c0-2.8-.6-5.4-2.2-7.4z" fill="#FFD04A"/><path d="M3 17.4h18c0 1.4-1.4 2.4-3.6 2.4H6.6C4.4 19.8 3 18.8 3 17.4z" fill="#F26B5E"/><path d="M12 10V7.2"/><path d="M12 7.2c-2.4-1.6-5.4-1.8-7.6-.6 2.2 1.4 5.2 1.6 7.6.6zM12 7.2c2.4-1.6 5.4-1.8 7.6-.6-2.2 1.4-5.2 1.6-7.6.6z" fill="#7FBFEA"/><circle cx="12" cy="7.2" r="1.3" fill="#FFD04A"/>',
  'extra-pearls':'<path d="M2.6 8.6c4.4 5.4 14.4 5.4 18.8 0" stroke-width="1.1"/><g fill="#FBF3EA" stroke-width="1.2"><circle cx="4.41" cy="10.31" r="1.75"/><circle cx="6.58" cy="11.55" r="1.75"/><circle cx="9.22" cy="12.38" r="1.75"/><circle cx="12" cy="12.65" r="1.75"/><circle cx="14.78" cy="12.38" r="1.75"/><circle cx="17.42" cy="11.55" r="1.75"/><circle cx="19.59" cy="10.31" r="1.75"/><circle cx="12" cy="16.4" r="2.4"/></g><g fill="#fff" stroke="none"><circle cx="11.2" cy="15.6" r=".55"/><circle cx="8.7" cy="11.9" r=".4"/><circle cx="14.3" cy="11.9" r=".4"/></g>',
  'extra-bubble':'<circle cx="12" cy="12" r="8.2" fill="#F7A0C4"/><path d="M7.2 10a5.4 5.4 0 0 1 3.2-3.4" stroke="#fff" stroke-width="1.6"/><circle cx="6.9" cy="12.4" r=".8" fill="#fff" stroke="none"/><path d="M10.6 20.2q1.4 1.2 2.8 0" stroke-width="1.4"/>',
  'extra-earrings':'<g fill="#E8B85A"><circle cx="6" cy="4.6" r="1.4"/><circle cx="18" cy="4.6" r="1.4"/></g><path d="M6 6v3.2M18 6v3.2" stroke-width="1.3"/><g fill="#F5C14E"><path transform="translate(-1.3 1.6)" d="M7.30 7.80L8.71 10.86L12.06 11.25L9.58 13.54L10.24 16.85L7.30 15.20L4.36 16.85L5.02 13.54L2.54 11.25L5.89 10.86z"/><path transform="translate(10.7 1.6)" d="M7.30 7.80L8.71 10.86L12.06 11.25L9.58 13.54L10.24 16.85L7.30 15.20L4.36 16.85L5.02 13.54L2.54 11.25L5.89 10.86z"/></g>',
  'extra-plaster':'<g transform="rotate(-40 12 12)"><rect x="3" y="9.3" width="18" height="5.4" rx="2.7" fill="#F2C9A0"/><rect x="9.6" y="9.3" width="4.8" height="5.4" fill="#FFF1DE" stroke-width="1"/><g fill="#5B4436" stroke="none" fill-opacity=".45"><circle cx="5.6" cy="12" r=".45"/><circle cx="7.4" cy="12" r=".45"/><circle cx="16.6" cy="12" r=".45"/><circle cx="18.4" cy="12" r=".45"/></g></g><g transform="rotate(40 12 12)"><rect x="3" y="9.3" width="18" height="5.4" rx="2.7" fill="#F2C9A0"/><rect x="9.6" y="9.3" width="4.8" height="5.4" fill="#FFF1DE" stroke-width="1"/><g fill="#5B4436" stroke="none" fill-opacity=".45"><circle cx="5.6" cy="12" r=".45"/><circle cx="7.4" cy="12" r=".45"/><circle cx="16.6" cy="12" r=".45"/><circle cx="18.4" cy="12" r=".45"/></g></g>',
  'hat-frog':'<path d="M3.6 18.4c0-5.6 3.8-9 8.4-9s8.4 3.4 8.4 9z" fill="#8DD16E"/><g fill="#6DB352" stroke="none"><circle cx="5.8" cy="15.4" r="1"/><circle cx="18.4" cy="14.8" r=".9"/></g><rect x="2.8" y="17.2" width="18.4" height="3.2" rx="1.6" fill="#D3F0A8"/><circle cx="7.6" cy="9.4" r="3.6" fill="#8DD16E"/><circle cx="16.4" cy="9.4" r="3.6" fill="#8DD16E"/><circle cx="7.6" cy="9" r="2.4" fill="#FFFBF2" stroke-width="1.1"/><circle cx="16.4" cy="9" r="2.4" fill="#FFFBF2" stroke-width="1.1"/><g fill="#3B2A22" stroke="none"><circle cx="7.9" cy="9.4" r="1.2"/><circle cx="16.1" cy="9.4" r="1.2"/><circle cx="10.8" cy="13.4" r=".55"/><circle cx="13.2" cy="13.4" r=".55"/></g>',
  'hat-pirate':'<path d="M6.4 11.6a5.6 5.4 0 0 1 11.2 0z" fill="#463D5C"/><path d="M2.4 9.4c2.6 1.8 6 2.6 9.6 2.6s7-.8 9.6-2.6c-.3 4.2-1.1 7-2.5 8.6-2.2.9-4.6 1.3-7.1 1.3s-4.9-.4-7.1-1.3c-1.4-1.6-2.2-4.4-2.5-8.6z" fill="#463D5C"/><path d="M3.4 10.6c2.4 1.5 5.4 2.2 8.6 2.2s6.2-.7 8.6-2.2" stroke="#F5C14E" stroke-width="1.1"/><circle cx="12" cy="15.6" r="2.7" fill="#F5C14E" stroke-width="1.2"/><path d="M12 13.9l.5 1.1 1.2.1-.9.8.3 1.2-1.1-.6-1.1.6.3-1.2-.9-.8 1.2-.1z" fill="#FFE08A" stroke="none"/>',
  'hat-can':'<path d="M14.8 17.4l5-7.6" stroke-width="4"/><path d="M14.8 17.4l5-7.6" stroke="#B5CBE0" stroke-width="1.8"/><path d="M18.4 8.6l3.6-2.4 1 3.6-3.4 1.2z" fill="#8FAAC6"/><path d="M7.4 10.6c0-4 2-5.8 3.6-5.8s3.6 1.8 3.6 5.8" stroke-width="3.8"/><path d="M7.4 10.6c0-4 2-5.8 3.6-5.8s3.6 1.8 3.6 5.8" stroke="#8FAAC6" stroke-width="1.6"/><rect x="5" y="9.6" width="12" height="11" rx="2.6" fill="#B5CBE0"/><path d="M5.2 12.4h11.6M5.2 17.8h11.6" stroke="#8FAAC6" stroke-width="1.2"/><path d="M21.4 12.4c.8 1.2 1.2 1.9 1.2 2.4a1.2 1.2 0 0 1-2.4 0c0-.5.4-1.2 1.2-2.4z" fill="#9ED6EF" stroke-width="1"/>',
  'hat-bucket':'<path d="M6.8 14.4c0-4.6 1.2-7.8 5.2-7.8s5.2 3.2 5.2 7.8z" fill="#BFD9A6"/><path d="M6.6 12.4h10.8v2.6H6.6z" fill="#6FAE6A"/><path d="M6.6 15h10.8c1.8.2 3.6 1.4 4.6 3.6-2.6 1.2-6.2 1.8-10 1.8s-7.4-.6-10-1.8c1-2.2 2.8-3.4 4.6-3.6z" fill="#BFD9A6"/><path d="M4 17.8c2.4.8 5 1.2 8 1.2s5.6-.4 8-1.2" stroke-width=".8" stroke-dasharray="1 1.1"/>',
  'extra-beebuddy':'<ellipse cx="9.4" cy="8.2" rx="3.6" ry="2.2" transform="rotate(-30 9.4 8.2)" fill="#DDF2FF" stroke-width="1.1"/><ellipse cx="14.6" cy="7.6" rx="3.4" ry="2" transform="rotate(25 14.6 7.6)" fill="#DDF2FF" stroke-width="1.1"/><ellipse cx="12" cy="14.2" rx="7" ry="6" fill="#FFD04A"/><path d="M13.4 8.6c1.4 3.4 1.4 8 0 11.2M17 9.6c1 2.8 1 6.4 0 9.2" stroke="#3B2A22" stroke-width="2"/><path d="M5.4 9.4c-.6-1.6-.2-3.2 1-4M8 8.4c.2-1.6 1-2.8 2.4-3.4" stroke-width="1"/><g fill="#3B2A22" stroke="none"><circle cx="7.4" cy="13.4" r="1.2"/><circle cx="10.8" cy="13.4" r="1.2"/></g><circle cx="6.6" cy="16" r="1" fill="#FF8FB1" stroke="none"/><path d="M8.2 16.4c.4.6 1.4.6 1.8 0" stroke-width="1"/>',
  'extra-snorkel':'<path d="M10.8 19.4c4 .8 7.6-.2 8.6-3.6.6-2 .6-6 .6-11.2" stroke-width="4.2"/><path d="M10.8 19.4c4 .8 7.6-.2 8.6-3.6.6-2 .6-6 .6-11.2" stroke="#F5865E" stroke-width="2.2"/><rect x="18.2" y="2" width="3.6" height="3" rx="1.2" fill="#FFFBF2" stroke-width="1.2"/><ellipse cx="10.4" cy="11" rx="7.6" ry="4.8" fill="#F5865E"/><ellipse cx="10.4" cy="11" rx="5.6" ry="3" fill="#BFE6F7" stroke-width="1.1"/><path d="M7.4 10.2a3 1.6 0 0 1 2.6-1.2" stroke="#fff" stroke-width="1"/><rect x="8.4" y="17.6" width="3.6" height="3" rx="1.2" fill="#F5865E" stroke-width="1.2"/>',
  'extra-blower':'<path d="M5 12.4h9c3.6 0 6 1.6 6 4 0 2-1.6 3.4-3.6 3.4-1.6 0-2.8-1-2.8-2.4 0-1.2.8-2 1.9-2" stroke-width="4.8"/><path d="M5 12.4h9c3.6 0 6 1.6 6 4 0 2-1.6 3.4-3.6 3.4-1.6 0-2.8-1-2.8-2.4 0-1.2.8-2 1.9-2" stroke="#F7A0C4" stroke-width="2.6"/><path d="M5 12.4h9c3.6 0 6 1.6 6 4 0 2-1.6 3.4-3.6 3.4-1.6 0-2.8-1-2.8-2.4 0-1.2.8-2 1.9-2" stroke="#FFE08A" stroke-width="2.6" stroke-linecap="butt" stroke-dasharray="1.7 1.7"/><rect x="1.6" y="10.6" width="4.2" height="3.6" rx="1.2" fill="#9FD2F2" stroke-width="1.3"/><g stroke="none"><circle cx="17" cy="7" r=".9" fill="#F7A0C4"/><circle cx="20.4" cy="9.6" r=".8" fill="#9FD2F2"/><circle cx="13" cy="6.2" r=".7" fill="#FFD04A"/></g>'
};
// pollen flowers and petal gates come in three colours (and a pale flower for no pollen yet), drawn from POLL
{ const hx=n=>'#'+n.toString(16).padStart(6,'0');
  const flower=(c,l,d)=>`<g fill="${c}">${[0,60,120,180,240,300].map(a=>`<ellipse cx="12" cy="6.3" rx="3.3" ry="4.5" transform="rotate(${a} 12 12)"/>`).join('')}</g><circle cx="12" cy="12" r="3.8" fill="${l}"/><g fill="${d}" stroke="none"><circle cx="10.9" cy="11" r=".85"/><circle cx="13.3" cy="12.1" r=".85"/><circle cx="11.6" cy="13.6" r=".85"/></g>`;
  const bud=c=>`<path d="M4.5 20.6h15" stroke-width="2.2"/><path d="M12 20c-4.6 0-6.6-3.6-6.6-8 0-4 2.4-7.4 6.6-9.4 4.2 2 6.6 5.4 6.6 9.4 0 4.4-2 8-6.6 8z" fill="${c}"/><path d="M12 20c-2-1.6-2.8-4.4-2.8-8 0-3 1-5.6 2.8-7.6M12 20c2-1.6 2.8-4.4 2.8-8 0-3-1-5.6-2.8-7.6" stroke-width="1.2"/><path d="M6.4 19.4c-1.6-.4-2.9-1.5-3.4-3.1 1.7-.4 3.3.2 4.4 1.4M17.6 19.4c1.6-.4 2.9-1.5 3.4-3.1-1.7-.4-3.3.2-4.4 1.4" fill="#6CC97A" stroke-width="1.2"/>`;
  for(const k in POLL){ const P=POLL[k]; ART['pollen'+k]=flower(hx(P.col),hx(P.light),hx(P.dark)); ART['petals'+k]=bud(hx(P.col)); }
  ART.pollen0=flower('#EFE6DA','#FFF8EA','#C9BBA8');
  // the colour helpers' marks (see markPath): a cream disc with the colour's shape
  const disc='<circle cx="12" cy="12" r="10" fill="#FFF8EA"/>';
  ART.markP=disc+`<circle cx="12" cy="12.2" r="4.8" fill="${hx(POLL.P.col)}"/>`;
  ART.markY=disc+`<path d="M12 6.6l5.6 9.4H6.4z" fill="${hx(POLL.Y.col)}"/>`;
  ART.markU=disc+`<rect x="7.6" y="7.8" width="8.8" height="8.8" rx=".8" fill="${hx(POLL.U.col)}"/>`;
  // a dirt mound: a heap of loose earth with a trowel dug into it, crumbs and a pebble
  ART.dirt='<g transform="translate(3 0) rotate(34 12 12)"><rect x="10.5" y="1.4" width="3" height="6.4" rx="1.5" fill="#F07A6A"/><path d="M12 7.8v1.8"/><path d="M8.6 9.8h6.8c0 3.2-1.4 5.8-3.4 7.4-2-1.6-3.4-4.2-3.4-7.4z" fill="#C7D3E0"/></g><path d="M2.2 21c.9-5.8 4.8-9.2 9.8-9.2s8.9 3.4 9.8 9.2z" fill="#D29C68"/><g stroke="none"><circle cx="7.6" cy="17.6" r="1.1" fill="#A06A44"/><circle cx="12.4" cy="15" r="1" fill="#EABF8C"/><circle cx="15.6" cy="18.4" r="1.1" fill="#A06A44"/><circle cx="10.6" cy="19" r=".9" fill="#EABF8C"/></g><ellipse cx="17.6" cy="15.4" rx="1.6" ry="1.1" fill="#C9C0B4" stroke-width="1.2"/>';
  // a mole peeking out of its hill, paws on the rim
  ART.mole='<path d="M1.8 21.4c.6-3 3.4-5.2 7-5.4h6.4c3.6.2 6.4 2.4 7 5.4z" fill="#A8714C"/><path d="M6.2 18.2V10.8a5.8 5.8 0 0 1 11.6 0v7.4z" fill="#7A6E8E"/><path d="M11.2 5.2c.1-1 .7-1.7 1.6-1.9" stroke-width="1.3"/><ellipse cx="12" cy="12.8" rx="2.6" ry="2" fill="#F7C6D0"/><circle cx="12" cy="12.4" r="1.15" fill="#FF8BAA" stroke-width="1.2"/><g stroke="none"><circle cx="9.4" cy="9.6" r=".85" fill="#3B2A22"/><circle cx="14.6" cy="9.6" r=".85" fill="#3B2A22"/><ellipse cx="8.2" cy="12.6" rx="1" ry=".6" fill="#FF6F96" opacity=".55"/><ellipse cx="15.8" cy="12.6" rx="1" ry=".6" fill="#FF6F96" opacity=".55"/></g><ellipse cx="7.4" cy="18" rx="2.5" ry="1.5" fill="#FFB8C8"/><ellipse cx="16.6" cy="18" rx="2.5" ry="1.5" fill="#FFB8C8"/>';
  // soft soil: a tilled heap with the worm arching out of it and diving back in
  ART.soil='<path d="M5.6 16.4c-.6-5.6 1.8-9.6 6-9.6" stroke-width="4.6"/><path d="M5.6 16.4c-.6-5.6 1.8-9.6 6-9.6" stroke="#FFB3C8" stroke-width="2.4"/><circle cx="14.2" cy="7.6" r="3" fill="#FFB3C8"/><circle cx="15.1" cy="7" r=".75" fill="#5B4436" stroke="none"/><path d="M1.8 21c.9-4.6 4.9-7.6 10.2-7.6S21.3 16.4 22.2 21z" fill="#B07850"/><g fill="#8A5A3A" stroke="none"><circle cx="8" cy="18" r="1"/><circle cx="13.4" cy="16.4" r="1"/><circle cx="17.4" cy="18.8" r="1"/></g>';
    }
// play-style badges and their counters (Clever crawling), and the garden map scenes of chapters 35-39
Object.assign(ART,{
  umbrella:'<path d="M12 4.6V3"/><path d="M12 12.6v5.6a1.7 1.7 0 0 1-3.4 0"/><path d="M3 12.6a9 8 0 0 1 18 0c-1-1-2-1-3 0-1-1-2-1-3 0-1-1-2-1-3 0-1-1-2-1-3 0-1-1-2-1-3 0-1-1-2-1-3 0z" fill="#F0859F"/><path d="M12 4.6c-2.2 2.2-3 5-3 8M12 4.6c2.2 2.2 3 5 3 8" stroke-width="1.1"/><path d="M5.6 7.8a7 6 0 0 1 2.6-2.2" stroke="#fff" stroke-width="1.2"/>',
  basket:'<path d="M7 10a5 5 0 0 1 10 0" stroke-width="2.2"/><path d="M7.4 10l1.4-2.4 2 1.4 2-1.6 2 1.6 1.8-1.2.8 2.2z" fill="#F7B3C5" stroke-width="1.2"/><path d="M4.4 12.2h15.2l-1.5 7.2a1.6 1.6 0 0 1-1.6 1.3H7.5a1.6 1.6 0 0 1-1.6-1.3z" fill="#E3B074"/><rect x="3" y="9.8" width="18" height="2.8" rx="1.4" fill="#C98E52"/><path d="M9.4 13.6v5.4M14.6 13.6v5.4M5.6 16.2h12.8" stroke-width="1" stroke-opacity=".55"/>',
  hive:'<path d="M3.4 20h17.2"/><path d="M4.8 20c-.4-7 2.6-12.6 7.2-12.6s7.6 5.6 7.2 12.6z" fill="#F5C14E"/><path d="M5.4 16.2h13.2M6.6 12h10.8" stroke-width="1.2"/><path d="M10.2 20a1.8 1.8 0 0 1 3.6 0z" fill="#5B4436"/><path d="M12 7.4V5.6"/><g transform="translate(14.4 1.2) scale(.36)"><ellipse cx="12" cy="14" rx="6.2" ry="4.8" fill="#FFD04A"/><path d="M10.2 9.6v8.8M13.8 9.6v8.8" stroke-width="2.2"/><path d="M8.6 9.8C7 6 3.6 6.4 4.2 8.8c.5 1.8 2.6 2.2 4.4 1zM15.4 9.8c1.6-3.8 5-3.4 4.4-1-.5 1.8-2.6 2.2-4.4 1z" fill="#EAF8FF"/></g>',
  honeypot:'<path d="M15.6 9.6l3.6-6.2" stroke-width="2.6"/><path d="M15.6 9.6l3.6-6.2" stroke="#D29A62" stroke-width="1.2"/><path d="M6.2 10.4h11.6c.7 3 .5 6.6-1 8.8-.7 1-1.7 1.4-2.8 1.4H10c-1.1 0-2.1-.4-2.8-1.4-1.5-2.2-1.7-5.8-1-8.8z" fill="#F2D49A"/><rect x="5" y="8.2" width="14" height="2.8" rx="1.4" fill="#FFD04A"/><path d="M8.6 11v2.6a1 1 0 0 0 2 0V12a1 1 0 0 0 2 0v-1" fill="#FFD04A" stroke-width="1.2"/><path d="M12 14.6l-1.5-1.4a.9.9 0 0 1 1.5-1 .9.9 0 0 1 1.5 1z" transform="translate(0 2.4)" fill="#F27DA2" stroke-width="1"/>',
  door:'<path d="M2.6 20.6c.8-7.6 4.6-12.2 9.4-12.2s8.6 4.6 9.4 12.2z" fill="#8CC673"/><path d="M8 20.6v-4.8a4 4 0 0 1 8 0v4.8z" fill="#C98E52"/><path d="M12 11.8v8.8M9.4 13v7.6M14.6 13v7.6" stroke-width=".9" stroke-opacity=".55"/><circle cx="14.2" cy="17.2" r=".8" fill="#F5C14E" stroke-width=".8"/><path d="M5.6 12.6l.6-1.4M18.2 12.2l-.4-1.6M4.2 16.4l-.8-.8" stroke="#5E9B45" stroke-width="1.2"/><circle cx="12" cy="5.2" r="1.4" fill="#F7B3C5" stroke-width="1"/><path d="M12 6.6v1.8" stroke-width="1"/>',
  map:'<path d="M3.4 6.6l5.4-2.2 6.4 2.2 5.4-2.2v13.4l-5.4 2.2-6.4-2.2-5.4 2.2z" fill="#FFF1D2"/><path d="M8.8 4.4v13.4M15.2 6.6v13.4" stroke-width="1" stroke-opacity=".5"/><path d="M5.4 16.4c1.8-.6 2.4-2.8 4.4-3.2s2.8 1.2 4.4.6 1.4-2 2.2-2.6" stroke="#E36A8C" stroke-width="1.4" stroke-dasharray="1.2 1.8"/><path d="M16.2 7.4l2.4 2.4M18.6 7.4l-2.4 2.4" stroke="#E4574C" stroke-width="1.8"/>',
  acorn:'<path d="M2.8 9.8a9.4 9.4 0 0 1 3.4-5M21.2 14.2a9.4 9.4 0 0 1-3.4 5" stroke-width="1.4"/><g transform="rotate(30 12 12)"><path d="M7 11.4h10c0 4.8-2.4 8.4-5 8.8-2.6-.4-5-4-5-8.8z" fill="#D9A066"/><path d="M5.8 11.6c0-3.6 2.6-5.4 6.2-5.4s6.2 1.8 6.2 5.4z" fill="#9A6B45"/><path d="M8.4 9.4h.1M11.4 8.4h.1M14.6 9.2h.1M10 10.4h.1M13 10.4h.1" stroke="#C9935E" stroke-width="1.3"/><path d="M12 6.2V4"/><path d="M9.6 14.4a3 3 0 0 0 1.2 2.6" stroke="#fff" stroke-width="1.1"/></g>',
  bouquet:'<path d="M12 20.4l-3.6-8.4M12 20.4V10.6M12 20.4l3.6-8.4" stroke="#5E9B45"/><path d="M12 15.2c-1.6-1.8-3.8-2-5.4-1.2 1 1.8 3.2 2.4 5.4 1.2zM12 15.2c1.6-1.8 3.8-2 5.4-1.2-1 1.8-3.2 2.4-5.4 1.2z" fill="#8CC673" stroke-width="1.2"/><circle cx="7.4" cy="10" r="3.2" fill="#F7B3C5"/><circle cx="16.6" cy="10" r="3.2" fill="#C9B6F2"/><circle cx="12" cy="6.6" r="3.4" fill="#FFD34D"/><g fill="#FFF8EA" stroke="none"><circle cx="7.4" cy="10" r="1.1"/><circle cx="16.6" cy="10" r="1.1"/></g><circle cx="12" cy="6.6" r="1.2" fill="#D9952E" stroke="none"/><path d="M12 18.6l-2.4-1.4v2.8zM12 18.6l2.4-1.4v2.8z" fill="#F0859F" stroke-width="1.1"/>',
  bloom:'<g stroke-width="1.5"><ellipse cx="12" cy="6" rx="3" ry="4.2" fill="#F7B3C5"/><ellipse cx="12" cy="6" rx="3" ry="4.2" fill="#FFD34D" transform="rotate(60 12 12)"/><ellipse cx="12" cy="6" rx="3" ry="4.2" fill="#9FD2F2" transform="rotate(120 12 12)"/><ellipse cx="12" cy="6" rx="3" ry="4.2" fill="#C9B6F2" transform="rotate(180 12 12)"/><ellipse cx="12" cy="6" rx="3" ry="4.2" fill="#8CC673" transform="rotate(240 12 12)"/><ellipse cx="12" cy="6" rx="3" ry="4.2" fill="#F0859F" transform="rotate(300 12 12)"/></g><circle cx="12" cy="12" r="3.4" fill="#FFF8EA"/><g fill="#F5C14E" stroke="none"><circle cx="11" cy="11.2" r=".7"/><circle cx="13.1" cy="11.4" r=".7"/><circle cx="12" cy="13.1" r=".7"/></g>',
  daynight:'<path d="M12 4.6a7.4 7.4 0 0 0 0 14.8z" fill="#F5C14E"/><path d="M12 4.6a7.4 7.4 0 0 1 0 14.8z" fill="#8E9BE0"/><path d="M1.6 12h1.6M3.6 5.4l1.2 1.2M3.6 18.6l1.2-1.2M7.4 2.4l.6 1.5M7.4 21.6l.6-1.5"/><path d="M15.4 8.6a3.2 3.2 0 1 0 1.8 5.8 2.6 2.6 0 0 1-1.8-5.8z" fill="#FFF8EA" stroke-width="1.1"/><path d="M18.2 7.6h.1" stroke="#FFF8EA" stroke-width="1.5"/>',
  combo:'<rect x="3" y="3" width="8.4" height="8.4" rx="2.4" fill="#FFD9C2"/><rect x="12.6" y="3" width="8.4" height="8.4" rx="2.4" fill="#FFE9A8"/><rect x="3" y="12.6" width="8.4" height="8.4" rx="2.4" fill="#CBE7F7"/><rect x="12.6" y="12.6" width="8.4" height="8.4" rx="2.4" fill="#D3EFD0"/><circle cx="7.2" cy="7.6" r="2.3" fill="#F7A27A" stroke-width="1.2"/><path d="M7.2 5.3c.2-.8.8-1.1 1.4-1.1" stroke-width="1"/><circle cx="15.6" cy="6" r="1.5" fill="#F7C64F" stroke-width="1.2"/><path d="M16.6 7l2.6 2.6M18.2 8.6l.9-.9" stroke-width="1.2"/><path d="M7.2 14.4s-2.2 2.5-2.2 4a2.2 2.2 0 0 0 4.4 0c0-1.5-2.2-4-2.2-4z" fill="#9FD2F2" stroke-width="1.2"/><path d="M14.4 19.6c0-3.4 1.8-5.2 5.4-5.4 0 3.6-1.8 5.4-5.4 5.4zM14.4 19.6l2.8-2.8" fill="#78B65C" stroke-width="1.2"/>',
  fullcircle:'<path d="M19.6 13.4A7.8 7.8 0 1 1 18 6.8" stroke-width="1.8"/><path d="M18.8 3.6l-.6 3.4-3.4-.4" stroke-width="1.8"/><g transform="translate(5.6 5) scale(.54)"><path d="M10 15.4h4v4.2a2 2 0 0 1-4 0z" fill="#FFF1DE"/><path d="M3.6 15.4a8.4 7.6 0 0 1 16.8 0z" fill="#6FCFC0"/><circle cx="8.4" cy="12.4" r="1.4" fill="#FFF6DE" stroke="none"/><circle cx="14.6" cy="11" r="1.6" fill="#FFF6DE" stroke="none"/></g>',
  tinyworm:'<path d="M5.4 16.8c0-2.2 1.6-3.6 3.6-3.6h2" stroke-width="6.6"/><path d="M5.4 16.8c0-2.2 1.6-3.6 3.6-3.6h2" stroke="#FF97B4" stroke-width="3.6"/><circle cx="14" cy="13.2" r="4.4" fill="#FF97B4"/><circle cx="13.2" cy="12.4" r=".75" fill="#5B4436" stroke="none"/><circle cx="16.2" cy="12.4" r=".75" fill="#5B4436" stroke="none"/><path d="M13.6 14.6q1.1 1 2.2 0" stroke-width="1.1"/><path d="M19.6 4.2l.7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2z" style="fill:var(--honey)" stroke-width="1"/><path d="M15 6.4l.4-1.4M17.6 9l1.4-.4" stroke-width="1.2"/>',
  sleepy:'<rect x="2.6" y="13" width="18.8" height="7.4" rx="3.6" fill="#C9D6F7"/><path d="M5.4 15.6c1 .6 2.2.6 3.2 0" stroke-width="1" stroke-opacity=".5"/><circle cx="12.4" cy="12.4" r="4.6" fill="#FF97B4"/><path d="M10.4 12.6q.8.7 1.6 0M13.2 12.6q.8.7 1.6 0" stroke-width="1.1"/><ellipse cx="10.2" cy="14.4" rx="1" ry=".6" fill="#F27DA2" stroke="none"/><path d="M15.4 3.4h3l-3 3.2h3" stroke-width="1.3"/><path d="M19.8 7.6h1.8l-1.8 2h1.8" stroke-width="1.1"/>',
  hattrick:'<path d="M6.4 18.6c0-4.2 2.4-6.4 5.6-6.4s5.6 2.2 5.6 6.4z" fill="#8E7BE0"/><path d="M6.6 16.6h10.8" stroke="#FFF8EA" stroke-width="1.2"/><rect x="3.2" y="18" width="17.6" height="2.8" rx="1.4" fill="#8E7BE0"/><path d="M8.6 12.6c0-2.8 1.4-4.6 3.4-4.6s3.4 1.8 3.4 4.6z" fill="#F27DA2"/><rect x="7" y="11.8" width="10" height="2.2" rx="1.1" fill="#F27DA2"/><path d="M12 2.4l2.4 5.6H9.6z" fill="#F5C14E"/><circle cx="12" cy="2.4" r=".9" fill="#FFF8EA" stroke-width="1"/><path d="M10.8 5.4h2.4" stroke="#F27DA2" stroke-width="1.1"/>',
  weekend:'<path d="M3.6 9.5V8a3 3 0 0 1 3-3h10.8a3 3 0 0 1 3 3v1.5z" fill="#9FD2F2"/><path d="M3.6 9.5h16.8v8a3 3 0 0 1-3 3H6.6a3 3 0 0 1-3-3z" fill="#FFF8EA"/><path d="M8 3.2v3.6M16 3.2v3.6"/><rect x="5.8" y="11.8" width="5.4" height="5.4" rx="1.4" fill="#F5C14E" stroke-width="1.3"/><rect x="12.8" y="11.8" width="5.4" height="5.4" rx="1.4" fill="#F0859F" stroke-width="1.3"/><path d="M11.2 14.5h1.6" stroke-width="1.3"/>'
});
// a few drawn from the stickers above: a beetle on a long shove, a slippery leaf, the sun behind the rain, a mole asleep
ART.taxi='<path d="M1.8 10.4h3M1.2 14h3.4M2.2 17.6h2.6" stroke-width="1.5"/><g transform="translate(4.6 1.4) scale(.82)">'+ART.beetle+'</g>';
ART.slipleaf='<path d="M2 8.6h4M1.6 12.2h3.2M2.6 15.8h2.4" stroke-width="1.5"/><g transform="translate(4.4 2.6) scale(.8)">'+ART.wetleaf+'</g><path d="M6.2 21h12.4" stroke="#9FD2F2" stroke-width="1.6"/>';
ART.rainshine='<circle cx="15.4" cy="7.6" r="4.2" fill="#F5C14E"/><path d="M15.4 1.4v1.2M20.6 3.2l-.9.9M22.4 7.6h-1.2" stroke-width="1.4"/><g transform="translate(-1.4 2) scale(.92)">'+ART.rain+'</g>';
ART.tiptoe='<g fill="#FFB3C8" stroke-width="1"><ellipse cx="3.8" cy="9.2" rx="1.3" ry="1.7"/><ellipse cx="7.4" cy="6.4" rx="1.3" ry="1.7"/><ellipse cx="11.2" cy="4.6" rx="1.3" ry="1.7"/></g><g transform="translate(5 6.2) scale(.76)"><path d="M6.6 16.2c0-5 2.4-8.2 5.4-8.2s5.4 3.2 5.4 8.2z" fill="#857079"/><path d="M9.2 11.6q1 .8 2 0M12.8 11.6q1 .8 2 0" stroke-width="1.4"/><circle cx="12" cy="13.2" r="1.1" fill="#F7A0B8" stroke="none"/><path d="M2.6 20.6c1.2-4.4 4.6-6.4 9.4-6.4s8.2 2 9.4 6.4z" fill="#B07B57"/></g><path d="M18.4 3.4h2.6l-2.6 2.8h2.6" stroke-width="1.2"/>';
const art=(n,size=24)=>`<svg class="art" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="#5B4436" stroke-width="${Math.max(1.3,Math.min(2.6,1.9*24/size)).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ART[n]||''}</svg>`;
// small stickers for the HUD tiles, toasts and pills
const ICON={star:art('star',18),flag:art('flag',18),key:art('key',18),worm:art('worm',20),steps:art('steps',18),burrow:art('burrow',18),leaf:art('leaf',18)};
// control icons: one line weight, drawn in the text colour
const UI_ICON={
  chev:'<svg class="ui-ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 5.5L16 12l-6.5 6.5"/></svg>',
  check:'<svg class="ui-ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 12.5l4.2 4.2 8.8-9.2"/></svg>',
  eye:'<svg class="ui-ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeOff:'<svg class="ui-ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12s3.5-6.5 9.5-6.5c1.6 0 3 .4 4.3 1.1M21.5 12s-3.5 6.5-9.5 6.5c-1.6 0-3-.4-4.3-1.1"/><path d="M4 20L20 4"/></svg>'};
const sticker=svg=>`<span class="ic" aria-hidden="true">${svg}</span>`;
// ---------- HUD ----------
function hudSub(){ if(mode==='race') return `Race with a friend · round ${race?race.round:1}`; if(mode==='garden'){ const ch=CHAPTERS.find(c=>li>=c.from&&li<=c.to); return ch?`${ch.name} · ${li-ch.from+1} of ${ch.to-ch.from+1}`:''; }
  if(L.daily) return 'Daily patch'; const k=progress.endless[endlessDiff].streak; return 'Endless · '+DIFF_NAME[endlessDiff]+(k?` · streak ${k}`:''); }
function statTip(k){ const par=curPar(), len=state.segs.length, fruit=/[+-]/.test(state.grid.map(r=>r.join('')).join(''));
  if(k==='moves') return `Par is ${par}. Finish in ${par} moves for 3 stars, or within ${Math.ceil(par*1.3)} for 2.`;
  if(k==='flags') return 'Touch every flag before the burrow will let you in.';
  if(k==='keys') return 'Each key opens one gate, then it is used up.';
  if(len===state.exitLen) return 'You are just the right length for the burrow.';
  return `The burrow fits a worm of ${state.exitLen}. You are ${len}.`+(fruit?(len<state.exitLen?' A peach makes you longer.':' A mushroom makes you shorter.'):''); }
document.querySelector('.hud-stats').addEventListener('keydown',e=>{ if((e.key==='Enter'||e.key===' ')&&e.target.closest('.stat')){ e.preventDefault(); e.target.click(); } });
document.querySelector('.hud-stats').addEventListener('click',e=>{ const st=e.target.closest('.stat'); if(!st||!state) return; toast(statTip(st.dataset.tip||'moves'),3400); });
// one HUD tile: tip picks its statTip, v is the value row and k the caption under it; tappable unless tap is false
const hudTile=(tip,cls,label,v,k,tap=true)=>`<span${tap?' role="button" tabindex="0"':''} class="stat${cls?' '+cls:''}" data-tip="${tip}" aria-label="${label}"><span class="v">${v}</span><span class="k">${k}</span></span>`;
let shownStars=3;
function updateHUD(silent){ renderSeeds();
  $('lvlNum').style.fontSize=String(mode==='garden'?li+1:0).length>2?'16px':'';
    $('lvlNum').textContent= mode==='race' ? (race?race.round:1) : mode==='garden' ? li+1 : L.daily ? new Date().getDate() : (progress.endless[endlessDiff].cleared+1);
    $('lvlName').textContent=L.name;
  $('lvlSub').textContent=hudSub(); document.body.dataset.mode=mode;
  const tabTitle=(mode==='garden'?`${li+1} · `:'')+L.name+' · Squirm'; if(document.title!==tabTitle&&!$('homeOv').classList.contains('show')) document.title=tabTitle;
  const now=starsFor(state.moves,curPar(),hintsUsed>0), meter=[0,1,2].map(j=>`<i class="${j<now?'on':''}"></i>`).join('');
  const mv=$('moves'), mvHtml=`<span class="v">${sticker(ICON.steps)}<b>${state.moves}</b></span><span class="k mv"><em class="mini" aria-hidden="true">${meter}</em><span class="par">par ${curPar()}</span></span>`;
  if(mv.innerHTML!==mvHtml){ mv.innerHTML=mvHtml; if(!silent){ if(now<shownStars) animOnce(mv,'lost'); else pulse(mv); } }
  shownStars=now;
  mv.setAttribute('aria-label',`${state.moves} ${state.moves===1?'move':'moves'}, par ${curPar()}, on track for ${now} ${now===1?'star':'stars'}`); mv.classList.toggle('over',state.moves>curPar());
  const chips=[], map=L.map.join(''), flagsTotal=map.split('C').length-1;
  if(flagsTotal){ const left=countChar(state,'C');
    chips.push(hudTile('flags',left===0&&'done',`Flags ${flagsTotal-left} of ${flagsTotal}`,`${sticker(ICON.flag)}<b>${flagsTotal-left}</b><small>/${flagsTotal}</small>`,left?'Flags':'All flags')); }
  if(map.includes('K')) chips.push(hudTile('keys','',`${state.keys} ${state.keys===1?'key':'keys'}`,`${sticker(ICON.key)}<b>${state.keys}</b>`,state.keys===1?'Key':'Keys',false));
  // colour helpers: the pollen the worm wears, as its shape
  if(colourMarks&&/[PYUpyu]/.test(map)){ const k=state.pollen, n=k?POLL[k].n:'';
    chips.push(hudTile('pollen','',k?`Wearing ${n} pollen`:'No pollen yet',sticker(art(k?'mark'+k:'pollen0',22)),'Pollen',false)); }
  if(mode==='race'){ raceBar(); raceTick(); }
  const ok=state.segs.length===state.exitLen;
  chips.push(hudTile('length',ok&&'done',`Length ${state.segs.length}, burrow fits ${state.exitLen}`,
    `${sticker(ICON.worm)}<b>${state.segs.length}</b><span class="to" aria-hidden="true">${ok?'=':'&rarr;'}</span><b>${state.exitLen}</b>`,ok?'Fits!':'Length'));
  const html=chips.join('');
    if($('chips').innerHTML!==html){ const prev=[...$('chips').children], old=prev.map(c=>c.textContent), wasDone=prev.map(c=>c.classList.contains('done'));
    $('chips').innerHTML=html;
    if(!silent) [...$('chips').children].forEach((c,i)=>{ if(c.classList.contains('done')&&!wasDone[i]) animOnce(c,'cheer'); else if(old[i]!==c.textContent) pulse(c); });
      }
  for(const [id,off] of [['undoBtn',!history.length&&state.moves===0]]){ const b=$(id); if(b.disabled&&!off&&!silent) animOnce(b,'pop'); b.disabled=off; }
  const ready = countChar(state,'C')===0 && ok;
  if(ready && !wasReady && !silent && state.status==='play'){ sfx('ready'); glanceT=1.4; }
  wasReady=ready;
  for(const row of cells) for(const c of row) if(c.item&&c.item.userData.rim){ c.item.userData.rim.material = ready? m('ready') : toon(C.mound);
    c.item.userData.ready=ready; if(c.item.userData.signBoard) c.item.userData.signBoard.material = ready? m('ready') : m('plank'); }
}
// ---------- toasts and dialogs ----------
let toastTimer=0;
$('toast').addEventListener('click',()=>$('toast').classList.remove('show'));
function toast(msg,ms=2600){ const t=$('toast'), bar=document.body.classList.contains('at-home')?document.querySelector('.tabbar'):document.querySelector('#app nav');
  if(bar){ const top=bar.getBoundingClientRect().top; if(top>0) t.style.setProperty('--toast-y',Math.max(16,window.innerHeight-top+12)+'px');
    } t.innerHTML=sticker(ICON.leaf)+'<span class="msg"></span>'; t.querySelector('.msg').textContent=msg; t.classList.add('show'); clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>t.classList.remove('show'),ms); }
function show(id){ const o=$(id); clearTimeout(o._out); o.classList.remove('out'); o.classList.add('show');
  if(id==='homeOv'){ document.body.classList.add('at-home'); return; } const b=$(id).querySelector('.primary')||$(id).querySelector('button');
  b&&b.focus({preventScroll:true}); }
function hide(id){ const o=$(id); if(id==='homeOv'){ o.classList.remove('show'); document.body.classList.remove('at-home'); return; }
  if(!o.classList.contains('show')||o.classList.contains('out')) return;
  const ms=reduceMotion?0:parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dur-fast'))*1000||0;
  if(!ms){ o.classList.remove('show'); return; } o.classList.add('out'); o._out=setTimeout(()=>o.classList.remove('show','out'),ms); }
// open and not on its way out
const isOpen=id=>{ const c=$(id).classList; return c.contains('show')&&!c.contains('out'); };
function hideAll(){ ['winOv','homeOv','setOv','finOv'].forEach(hide); }
// a tap on the dim scrim round a dialog closes it the way Back would (`layerBack` for its layer). Not the
// win card (its Back goes home), the growing dialog, or the race dialog while a patch grows or counts down.
const OV_LAYER={finOv:'finale',setOv:'settings',leaveOv:'leave',resetOv:'reset',seedOv:'seeds',garOv:'gar',raceOv:'race',introOv:'intro'};
let scrimDown=null;
document.addEventListener('pointerdown',e=>{ scrimDown=e.target.classList&&e.target.classList.contains('ov')?e.target:null; },true);
document.addEventListener('click',e=>{ const o=e.target; if(o!==scrimDown||!OV_LAYER[o.id]||!isOpen(o.id)) return; scrimDown=null;
  if(o.id==='raceOv'&&['grow','count'].includes(o.querySelector('.dialog').dataset.step)) return;
  const l=OV_LAYER[o.id]; if(layers[layers.length-1]===l){ popLayer(l); layerBack(l); } });
function anyOverlay(){ return ['winOv','homeOv','genOv','introOv','resetOv','setOv','finOv','seedOv','garOv'].some(isOpen); }
function renderMute(){ if($('homeSound')){ const hb=$('homeSound'); hb.setAttribute('aria-label',muted?'Turn sound on':'Turn sound off');
  setTimeout(()=>{ hb.innerHTML=$('muteBtn').innerHTML; },0); } const b=$('muteBtn'); b.setAttribute('aria-pressed',String(muted));
  b.setAttribute('aria-label',muted?'Turn sound on':'Turn sound off');
  b.innerHTML = muted
   ? '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>'
   : '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12"/></svg>';
     }

// ---------- endless meadow ----------
// a small seeded random number generator (mulberry32); also seeds each patch's garden scenery
function rng(seed){ return ()=>{ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t;
  return ((t^t>>>14)>>>0)/4294967296; }; }
const DIFF_NAME={easy:'Easy',medium:'Medium',hard:'Hard'};
const FEATURES=[['flags','Flags'],['buttons','Flower buttons'],['leaves','Wet leaves'],['fruit','Fruit'],['keys','Keys & gates'],['portals','Tunnels'],['dry','Dry patches'],['rain','Rain'],['rivers','Rivers'],['snails','Snails'],['beetles','Beetles'],['pollen','Pollen'],['soil','Soft soil'],['turn','Turnarounds'],['dig','Dirt mounds'],['moles','Moles']];
const ADJ=['Clover','Mossy','Sunny','Dewy','Puddle','Bramble','Tulip','Daisy','Mint','Fern','Pebble','Willow','Honey','Petal','Thistle','Bluebell','Acorn','Buttercup'];
const NOUN=['Corner','Patch','Hollow','Nook','Lane','Bend','Meadow','Path','Dell','Knoll','Row','Glade'];
function analyzeCapped(Ld,cap){
  const s0=initState(Ld), id=new Map([[stateKey(s0),0]]), states=[s0], edges=[[]], par=[-1], pd=[''], wins=[]; let best=-1;
  for(let i=0;i<states.length;i++){ if(states.length>cap) return null; const s=states[i];
    for(const d of ['N','S','W','E']){ const r=step(s,d); if(r.blocked) continue;
      if(r.state.status==='won'){ wins.push(i); if(best<0) best=i*4+'NSWE'.indexOf(d); continue; }
      const k=stateKey(r.state); let j=id.get(k); if(j===undefined){ j=states.length; id.set(k,j); states.push(r.state); edges.push([]); par.push(i);
        pd.push(d); } edges[i].push(j); } }
  if(best<0) return {par:0};
  let i=Math.floor(best/4), sol='NSWE'[best%4]; while(i>0){ sol=pd[i]+sol; i=par[i]; }
  const rev=states.map(()=>[]); edges.forEach((es,i)=>es.forEach(j=>rev[j].push(i)));
  const good=new Set(wins), st=[...wins]; while(st.length){ const x=st.pop(); for(const q of rev[x]) if(!good.has(q)){ good.add(q); st.push(q); } }
  return {par:sol.length, sol, states:states.length, good:good.size};
}
function genCandidate(r,diff,o){
  const ri=n=>Math.floor(r()*n), pick=a=>a[ri(a.length)], D4=[[1,0],[-1,0],[0,1],[0,-1]];
  // a mole only has a rhythm where the head can reach its hill on either beat: on plain grass every route to a tile
  // takes an odd number of moves, or always an even one, so the mole would just be a wall. Moles bring a tunnel or leaves.
  if(o.moles&&!o.portals&&!o.leaves&&!o.turn) o={...o,[r()<.5?'portals':'leaves']:true};
  const cfg={easy:{w:[5,6],h:[5,7],fill:.5,len:3,flags:1,dry:.14,cap:12000},medium:{w:[6,7],h:[6,8],fill:.56,len:3,flags:2,dry:.2,cap:25000},hard:{w:[7,8],h:[7,9],fill:.5,len:r()<.6?4:3,flags:2,dry:.3,cap:12000}}[diff];
  if(o.size){ cfg.w=o.size.w; cfg.h=o.size.h; }
  // crossing itself needs a worm of five or more, so soft soil brings a longer worm, laid out as a wiggle
  if(o.soil){ cfg.len=Math.max(cfg.len,5)+(diff!=='easy'&&r()<.5?1:0); if(diff==='easy'){ cfg.w=[6,6]; cfg.h=[6,7]; } } if(o.fill) cfg.fill=o.fill;
    if(o.dryRate!=null) cfg.dry=o.dryRate;
  // digging costs a segment, so dirt mounds bring a longer worm (only when they're on: no extra random numbers otherwise)
  if(o.dig) cfg.len=Math.max(cfg.len,4);
  const W=cfg.w[0]+ri(cfg.w[1]-cfg.w[0]+1), H=cfg.h[0]+ri(cfg.h[1]-cfg.h[0]+1);
  const g=Array.from({length:H},()=>Array(W).fill(' ')); const target=Math.floor(W*H*cfg.fill); let cnt=0;
  const walkers=[[W>>1,H>>1],[W>>1,H>>1],[ri(W),ri(H)]];
  for(let t=0;t<4000&&cnt<target;t++){ const w=walkers[t%walkers.length]; if(g[w[1]][w[0]]===' '){ g[w[1]][w[0]]='.'; cnt++; }
    const d=pick(D4); const nx=w[0]+d[0], ny=w[1]+d[1]; if(nx>=0&&ny>=0&&nx<W&&ny<H){ w[0]=nx; w[1]=ny; } }
  const at=(x,y)=>(x<0||y<0||x>=W||y>=H)?' ':g[y][x];
  if(o.rivers){ const vert=r()<.5; const N=vert?W:H, M=vert?H:W; const idx=1+ri(N-2);
    for(let k=0;k<M;k++){ if(vert) g[k][idx]='~'; else g[idx][k]='~'; }
    const spots=[]; for(let k=0;k<M;k++){ const a=vert?at(idx-1,k):at(k,idx-1), b=vert?at(idx+1,k):at(k,idx+1); if(a!==' '&&b!==' ') spots.push(k); }
    if(!spots.length) return null; const nb=Math.min(spots.length,1+ri(2));
    for(let i=0;i<nb;i++){ const k=spots.splice(ri(spots.length),1)[0]; const ch=r()<.5?'=':'|'; if(vert) g[k][idx]=ch; else g[idx][k]=ch; } }
  const floor=()=>{ const f=[]; for(let y=0;y<H;y++) for(let x=0;x<W;x++) if(g[y][x]==='.') f.push([x,y]); return f; };
  // worm in a straight line
  let worm=null; for(let t=0;t<120&&!worm;t++){ const f=floor(); if(!f.length) return null; const s=pick(f), d=pick(D4);
    const segs=[]; if(o.soil){ segs.push(s);
      while(segs.length<cfg.len){ const c=segs[segs.length-1], n=D4.map(e=>[c[0]+e[0],c[1]+e[1]]).filter(q=>at(q[0],q[1])==='.'&&!segs.some(z=>z[0]===q[0]&&z[1]===q[1]));
      if(!n.length) break; segs.push(pick(n)); } }
    else for(let i=0;i<cfg.len;i++){ const x=s[0]+d[0]*i, y=s[1]+d[1]*i; if(at(x,y)!=='.') break; segs.push([x,y]); } if(segs.length===cfg.len) worm=segs; }
  if(!worm) return null; const used=new Set(worm.map(p=>p+''));
  // exit far from the head
  const dist={}; const q=[worm[0]]; dist[worm[0]+'']=0;
  while(q.length){ const c=q.shift(); for(const d of D4){ const n=[c[0]+d[0],c[1]+d[1]], ch=at(n[0],n[1]);
    if(ch===' '||ch==='~'||dist[n+'']!==undefined) continue; dist[n+'']=dist[c+'']+1; q.push(n); } }
  const reach=floor().filter(p=>dist[p+'']!==undefined&&!used.has(p+'')).sort((a,b)=>dist[b+'']-dist[a+'']);
  if(reach.length<6) return null; const ex=reach[ri(Math.max(1,Math.floor(reach.length*.2)))]; g[ex[1]][ex[0]]='E'; used.add(ex+'');
  const free=(filter)=>{ const f=floor().filter(p=>!used.has(p+'')&&(!filter||filter(p))); if(!f.length) return null; const p=pick(f); used.add(p+''); return p;
    };
  const put=(c,filter)=>{ const p=free(filter); if(p) g[p[1]][p[0]]=c; return p; };
  const corridor=p=>{ let n=0; for(const d of D4){ const ch=at(p[0]+d[0],p[1]+d[1]); if(ch!==' '&&ch!=='~') n++; } return n===2; };
  const notNearHead=p=>Math.abs(p[0]-worm[0][0])+Math.abs(p[1]-worm[0][1])>1;
  let exitLen=cfg.len;
  if(o.flags) for(let i=0;i<(diff==='easy'?1:cfg.flags);i++) put('C',notNearHead);
  if(o.fruit){ const pl=diff==='easy'?(r()<.5?['+']:['-']):diff==='medium'?pick([['+','-'],['-'],['+']]):pick([['+','-','-'],['-','+'],['+','+','-']]);
    for(const c of pl){ if(put(c,notNearHead)) exitLen+= c==='+'?1:-1; } if(exitLen<2) return null; }
  if(o.keys){ if(!put('G',p=>corridor(p)&&notNearHead(p))) return null; put('K',notNearHead); }
  if(o.portals){ const a=put('1',notNearHead); if(!a) return null; const b=put('1',p=>Math.abs(p[0]-a[0])+Math.abs(p[1]-a[1])>=3); if(!b) return null; }
  if(o.buttons){ for(let k=0;k<(diff==='hard'?2:1);k++){ const h=put('H',p=>corridor(p)&&notNearHead(p)); if(!h){ if(k) break; return null; }
      if(!k&&!put('B',p=>{ const d=Math.abs(p[0]-h[0])+Math.abs(p[1]-h[1]); return d>=2&&d<=cfg.len+1&&notNearHead(p); })) return null; } }
  if(o.leaves){ let made=0;
    for(let t=0;t<30&&made<(diff==='easy'?1:2);t++){ const f=floor().filter(p=>!used.has(p+'')); if(!f.length) break; const p=pick(f), d=pick(D4); const run=[];
      for(let k=0;k<5;k++){ const q=[p[0]+d[0]*k,p[1]+d[1]*k]; if(at(q[0],q[1])!=='.'||used.has(q+'')) break; run.push(q); }
      if(run.length<2) continue; run.slice(0,2+ri(Math.min(3,run.length-1))).forEach(q=>{ g[q[1]][q[0]]='i'; used.add(q+''); }); made++; }
    if(!made) return null; }
  if(o.rain){ put('R'); if(diff!=='easy') put('R'); for(let i=0;i<1+ri(2);i++) put('s',corridor); for(let i=0;i<1+ri(2);i++) put('w',notNearHead); }
  if(o.rivers){ put('L'); if(diff==='hard'&&r()<.6) put('L'); }
  if(o.dry){ for(const p of floor()){ if(!used.has(p+'') && r()<cfg.dry) g[p[1]][p[0]]='x'; } }
  if(o.snails){ const n=diff==='hard'?2:1; let placed=0;
    for(let t=0;t<60&&placed<n;t++){ const f=floor().filter(p=>!used.has(p+'')&&Math.abs(p[0]-worm[0][0])+Math.abs(p[1]-worm[0][1])>2); if(!f.length) break;
      const p=pick(f);
      const dirs=[['>',1,0],['<',-1,0],['v',0,1],['^',0,-1]].filter(([c,dx,dy])=>at(p[0]+dx,p[1]+dy)==='.'&&at(p[0]+2*dx,p[1]+2*dy)==='.');
        if(!dirs.length) continue;
      const d=pick(dirs); g[p[1]][p[0]]=d[0]; used.add(p+''); placed++; }
    if(!placed) return null; }
  // beetles sit on grass where at least one push is possible: something to stand on behind them, grass ahead
  if(o.beetles){ const n=diff==='hard'?2:diff==='medium'?1+ri(2):1; let placed=0;
    for(let t=0;t<60&&placed<n;t++){ const f=floor().filter(p=>!used.has(p+'')&&Math.abs(p[0]-worm[0][0])+Math.abs(p[1]-worm[0][1])>1); if(!f.length) break;
      const p=pick(f);
      const pushable=D4.some(([dx,dy])=>{ const bk=at(p[0]-dx,p[1]-dy); return bk!==' '&&bk!=='~'&&at(p[0]+dx,p[1]+dy)==='.'; });
      if(!pushable) continue; g[p[1]][p[0]]='O'; used.add(p+''); placed++; }
    if(!placed) return null; }
  // pollen: a flower for each colour, and a petal gate or two of that colour on narrow paths
  if(o.pollen){ const cols=['P','Y','U'].sort(()=>r()-.5).slice(0,diff==='easy'?1:diff==='medium'?1+ri(2):2+(r()<.3?1:0));
    for(const c of cols){ if(!put(c,notNearHead)) return null;
      for(let k=0;k<(diff==='easy'?1:1+ri(2));k++) if(!put(c.toLowerCase(),p=>corridor(p)&&notNearHead(p))&&!k) return null; } }
  // soft soil where paths meet, so there's a way to loop round and burrow back through
  if(o.soil){ const n=diff==='easy'?1:diff==='medium'?1+ri(2):2+ri(2); let placed=0;
    for(let t=0;t<60&&placed<n;t++){ const f=floor().filter(p=>!used.has(p+'')); if(!f.length) break; const p=pick(f);
      if(D4.filter(d=>{ const ch=at(p[0]+d[0],p[1]+d[1]); return ch!==' '&&ch!=='~'; }).length<3) continue; g[p[1]][p[0]]='#'; used.add(p+''); placed++; }
    if(!placed) return null; }
  // turnaround mushrooms, away from the head: the worm swaps ends to back out of a squeeze (drawn last, so other options keep their patches)
  if(o.turn){ for(let i=0;i<(diff==='hard'?2:1);i++) if(!put('T',notNearHead)&&!i) return null; }
  // dirt mounds on soil that joins two stretches of path, so digging one opens a shortcut; the burrow often asks for a
  // dig or two (exitLen drops), as long as the worm stays two long
  if(o.dig){ const n=diff==='easy'?2:diff==='medium'?3:4, spots=[];
    for(let y=0;y<H;y++) for(let x=0;x<W;x++){ if(g[y][x]!==' ') continue;
      const nb=D4.filter(d=>{ const ch=at(x+d[0],y+d[1]); return ch!==' '&&ch!=='~'&&ch!=='D'; }).length; if(nb>=2) spots.push([x,y]); }
    let placed=0; while(placed<n&&spots.length){ const p=spots.splice(ri(spots.length),1)[0]; g[p[1]][p[0]]='D'; placed++; }
    if(!placed) return null; const k=Math.min(placed,diff==='easy'?1:1+ri(2)); if(exitLen-k>=2) exitLen-=k; }
  // molehills on narrow paths, some up and some down at the start, so their rhythm matters
  // solve the board first and put each mole on the shortest route, up just when the worm would arrive, so the mole
  // really is in the way (a mole dropped anywhere is rarely up at the right moment)
  if(o.moles){ const n=diff==='easy'?1:diff==='medium'?2:3;
    const a=analyzeCapped({worm,exitLen,map:g.map(row=>row.join('')),rain:false},cfg.cap); if(!a||!a.sol) return null;
    let st=initState({worm,exitLen,map:g.map(row=>row.join('')),rain:false}); const on=[];
    [...a.sol].forEach((d,t)=>{ const rr=step(st,d); if(!rr.state) return; const h=rr.state.segs[0], k=h+'';
      if(!rr.ev.slide&&g[h[1]][h[0]]==='.'&&!used.has(k)&&notNearHead(h)) on.push([h,t]); st=rr.state; });
    let placed=0; while(placed<n&&on.length){ const [h,t]=on.splice(ri(on.length),1)[0]; if(used.has(h+'')) continue;
      g[h[1]][h[0]]=t%2===0?'M':'N'; used.add(h+''); placed++; }
    if(!placed) return null; }
  return {name:pick(ADJ)+' '+pick(NOUN), exitLen, worm, map:g.map(row=>row.join('')), rain:false};
}
// which optional mechanics a solution actually needs, so the generator can prefer patches that use what was asked for
function usage(Ld,sol){ let s=initState(Ld); const u=new Set();
  for(const d of sol){ const r=step(s,d), ev=r.ev||{}, h=r.state&&r.state.segs[0];
    if(ev.slide) u.add('leaves'); if(ev.pushed||(ev.slide&&ev.slide.some(x=>x.ev.pushed))) u.add('beetles');
    if(h&&tileAt(s,h[0],h[1])==='H') u.add('buttons'); if(ev.portal) u.add('portals'); if(ev.rain!==undefined) u.add('rain');
    if(ev.swung&&ev.swung.length) u.add('rivers'); if(ev.eaten==='+'||ev.eaten==='-') u.add('fruit'); if(ev.eaten==='G') u.add('keys');
    if(h&&r.state.snails&&r.state.snails.some(n=>Math.abs(n.x-h[0])+Math.abs(n.y-h[1])<=1)) u.add('snails');
    if(ev.crumbled&&ev.crumbled.length) u.add('dry'); if(h&&PETALS[tileAt(s,h[0],h[1])]) u.add('pollen'); if(ev.cross) u.add('soil'); if(ev.turn) u.add('turn');
    if(ev.dug) u.add('dig'); if(h&&MOLE[tileAt(s,h[0],h[1])]) u.add('moles'); s=r.state; }
  return u; }
async function generateEndless(diff,o,seed,fixedTries){
  const r=rng(seed); const budget={easy:1400,medium:2600,hard:4800}[diff]; const t0=performance.now(); let best=null, bestScore=-1e9, n=0;
  const enabled=['fruit','keys','portals','dry','rain','rivers','snails','buttons','leaves','beetles','pollen','soil','turn','dig','moles'].filter(k=>o[k]);
    const needUse=Math.min(enabled.length,diff==='easy'?1:2);
  // a board only has room for a few mechanics; with more switched on than fit, each try takes a random handful of them
  // (only then are extra random numbers drawn, so the daily patch, with its four, stays the same for everyone)
  const fit={easy:3,medium:4,hard:5}[diff];
  const pickSome=()=>{ if(enabled.length<=fit) return o; const pool=enabled.slice(), q={flags:o.flags};
    for(let i=0;i<fit;i++) q[pool.splice(Math.floor(r()*pool.length),1)[0]]=true; return q; };
  while(true){ n++; const Ld=genCandidate(r,diff,pickSome());
    if(Ld){ const cap={easy:4000,medium:10000,hard:12000}[diff]; const a=analyzeCapped(Ld,cap);
      if(a&&a.par>=5){ const win=a.good/a.states; const u=usage(Ld,a.sol); const used=enabled.filter(k=>u.has(k)).length;
        const inRange = diff==='easy' ? (a.par>=6&&a.par<=16&&win>=.45) : diff==='medium' ? (a.par>=12&&a.par<=30&&win<=.8) : (a.par>=18&&win<=(enabled.length>=2?.4:enabled.length===1?.7:.95));
        let score = diff==='hard' ? a.par*(1-win)+used*4 : diff==='medium' ? 20-Math.abs(a.par-18)+(1-win)*10+used*3 : 20-Math.abs(a.par-10)+used*3;
        if(used<needUse) score-=40; if(!inRange) score-=25;
        if(score>bestScore){ bestScore=score; best={...Ld,par:a.par}; }
        if(!fixedTries && inRange && used>=needUse && performance.now()-t0>budget*.35) break; } }
    const el=performance.now()-t0;
    if(fixedTries){ if(n>=fixedTries && best) break; }
    else if(el>budget && best && (bestScore>0 || el>budget*1.4)) break;
    if(!fixedTries && el>budget*3 && !best){ o={flags:true}; } // last resort: plain puzzle
    if(n>3) $('genText').textContent=['Planting seeds','Digging tunnels','Watering the soil','Checking every path'][Math.floor(el/700)%4]+'...';
    await new Promise(res=>setTimeout(res,0)); // let the page breathe between candidates
  }
  const feats=FEATURES.filter(([k])=>k!=='flags'&&o[k]&&best.map.join('').match({buttons:/H/,leaves:/i/,fruit:/[+-]/,keys:/K/,portals:/1/,dry:/x/,rain:/R/,rivers:/L|=|\|/,snails:/[<>^v]/,beetles:/O/,pollen:/[PYU]/,soil:/#/,turn:/T/,dig:/D/,moles:/[MN]/}[k])).map(([,n])=>n.toLowerCase());
  best.tries=n; best.seed=seed; best.hint=feats.length?`A fresh ${DIFF_NAME[diff].toLowerCase()} patch with ${feats.join(', ')}.`:`A fresh ${DIFF_NAME[diff].toLowerCase()} patch.`;
  return best;
}
const dateKey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
// ---------- the daily patch ----------
const todayKey=()=>dateKey(new Date());
const GAME_URL=ON_ITCH?SITE_URL:/^https?:$/.test(location.protocol)?location.origin+location.pathname.replace(/index\.html$/,''):'';
const DAILY_OPTS={flags:true,fruit:true,keys:true,dry:true,portals:true};
progress.daily=Object.assign({streak:0,best:0,last:null,results:{}},progress.daily||{});
async function startDaily(){ if(generating) return; generating=true; hideAll(); show('genOv'); $('genText').textContent="Growing today's patch...";
  const k=todayKey(); let seed=0; for(const ch of 'daily'+k) seed=(seed*31+ch.charCodeAt(0))|0;
  let def=store.json('squirm-daily-patch'); if(!def||def.daily!==k) def=null;
  if(!def){ def=await generateEndless('medium',{...DAILY_OPTS},seed,30); def.daily=k; store.set('squirm-daily-patch',JSON.stringify(def));
    } def.name="Today's patch"; def.hint='The same patch for every gardener today.';
  hide('genOv'); generating=false; mode='endless'; startLevel(def,true); enterGame(); }
let generating=false, prefetch=null;
const optsKey=()=>endlessDiff+JSON.stringify(endlessOpts);
function startPrefetch(){ const k=optsKey(); const seed=(Math.random()*2**31)|0; prefetch={k,p:generateEndless(endlessDiff,{...endlessOpts},seed)}; }
async function newEndless(){ if(generating) return; generating=true; hideAll(); clearResume();
  store.set('squirm-endless-opts',JSON.stringify({opts:endlessOpts,diff:endlessDiff}));
  let def; if(prefetch&&prefetch.k===optsKey()){ const p=prefetch.p; prefetch=null; show('genOv'); def=await p; }
  else { prefetch=null; show('genOv'); $('genText').textContent=endlessDiff==='hard'?'Hard patches take a moment to grow...':'Planting seeds...';
    def=await generateEndless(endlessDiff,{...endlessOpts},(Math.random()*2**31)|0); }
  hide('genOv'); generating=false;
  mode='endless'; startLevel(def,true); saveResume(); enterGame(); }
function continueEndless(){ const r=readResume('endless'); if(r&&r.def&&r.diff&&!r.def.daily){ endlessDiff=r.diff; mode='endless'; hideAll();
  startLevel(r.def,false); enterGame(); return true; } return false; }

// ---------- the back button: a small stack of layers ----------
// The original mirrors this stack in the browser's history so the phone's back button closes dialogs. Inside Games Hub
// the game sits in a frame of the hub's page, where history entries would outlive the game, so the stack lives only
// here: Back buttons and Esc call layerBackNow(), and leaving goes through the hub's own buttons.
const layers=[];
function pushLayer(n){ layers.push(n); }
// replace the layers from `from` upward with one new layer
function swapLayers(from,n){ const i=layers.lastIndexOf(from); if(i<0){ pushLayer(n); return; } layers.length=i; layers.push(n); }
function popLayer(n){ const i=layers.lastIndexOf(n); if(i<0) return; layers.length=i; }
function enterGame(){ const top=layers[layers.length-1];
  if(top==='game') return;
  if(layers.includes('game')){ popLayer(layers[layers.indexOf('game')+1]); return; }
  if(top==='tab'){ layers[layers.length-1]='game'; return; }
  pushLayer('game'); }
// what the original's history.back() did: take the top layer off and close it
function layerBackNow(){ const top=layers.pop(); if(top) layerBack(top); }
// what Back does for the layer that was on top (already taken off the stack)
function layerBack(top){
  if(top==='intro') closeIntro(true);
  else if(top==='reset') hide('resetOv');
  else if(top==='seeds') hide('seedOv');
  else if(top==='gate') hide('gateOv');
  else if(top==='gar') hide('garOv');
  else if(top==='race') raceCancel(true);
  else if(top==='finale') hide('finOv');
  else if(top==='settings') hide('setOv');
  else if(top==='tab') showTab('play',true);
  else if(top==='photo') exitPhoto();
  else if(top==='win'){ hide('winOv'); if(layers.includes('game')) popLayer('game'); showHome(); }
  else if(top==='leave') hide('leaveOv');
  else if(top==='game'){ if(raceLive()){ pushLayer('game'); raceAskLeave(); return; } hideAll(); showHome(); } }

// ---------- home ----------
function showHome(quiet){ noteQuit(); if(mode==='race'&&race&&!isOpen('raceOv')) raceEnd(); if(L) homeBackdrop(); if(updateReady){ location.reload(); return; } document.title='Squirm'; const was=curTab; showTab('play',true); renderHome();
  show('homeOv');
  if(quiet) return; if(was==='play') tabIntro('play'); stagger(document.querySelectorAll('.home-top .home-pills,.home-top .round:not([hidden])'),'enter',0,50);
    stagger(document.querySelectorAll('.tabbar .tab'),'rise',150,40); }
// ---------- home tabs: Play, Garden (patch list), Meadow (endless), Me (wardrobe), Badges ----------
let curTab='play';
const TAB_RENDER={garden:()=>renderLevelList(),meadow:()=>renderEndless(),me:()=>renderWardrobe(),badges:()=>renderBadges()};
function showTab(name,fromBack){ const prev=curTab; curTab=name;
  for(const t of ['play','garden','meadow','me','badges']){ const pg=$('tab'+t[0].toUpperCase()+t.slice(1)); pg.hidden=t!==name; }
  document.querySelectorAll('.tabbar .tab').forEach(b=>{ const on=b.dataset.tab===name; b.classList.toggle('on',on); b.setAttribute('aria-current',on?'page':'false'); });
  const pg=$('tab'+name[0].toUpperCase()+name.slice(1)); pg.scrollTop=0;
  // one worm, two homes: it sits on the Play tab and above the wardrobe on the Me tab
  const slot=name==='me'?$('slotMe'):$('slotPlay'); if(homeCanvas.parentNode!==slot) slot.appendChild(homeCanvas); homeStage(name==='me');
  if(TAB_RENDER[name]) TAB_RENDER[name]();
  if(prev!==name){ tabIntro(name); const tb=document.querySelector(`.tabbar .tab[data-tab="${name}"]`); if(tb) animOnce(tb,'pop'); }
  // the back button returns to Play from the other tabs
  if(fromBack) return;
  if(name==='play'){ if(layers[layers.length-1]==='tab') popLayer('tab'); }
  else if(layers[layers.length-1]!=='tab') pushLayer('tab'); }
document.querySelectorAll('.tabbar .tab').forEach(b=>b.onclick=()=>{ ensureAudio(); if(b.dataset.tab!==curTab) showTab(b.dataset.tab); });
function renderHome(){
  $('homeStars').innerHTML=`${ICON.star}<span>${starTotal()}</span>`; $('homeSeeds').innerHTML=`${art('hintseed',24)}<span>${progress.seeds}</span>`;
  $('dailySeeds').innerHTML=seedChip(2); $('meadowSeeds').innerHTML=seedChip(progress.meadowDay!==todayKey()?2:1);
  const k=todayKey(), dr=progress.daily.results[k];
  const mid=new Date(); mid.setHours(24,0,0,0); const left=Math.max(1,Math.ceil((mid-new Date())/60000)), wait=left>=60?`${Math.floor(left/60)}h ${left%60}m`:`${left}m`;
  $('dailyBtn').classList.toggle('done',!!dr); $('dailySeeds').hidden=!!dr; $('dailySub').textContent = dr ? `Done in ${dr.moves} moves. Next one in ${wait}.` : (progress.daily.streak?`Keep your ${progress.daily.streak} day streak going`:'One patch for everyone today');
  $('dailyWeek').innerHTML=[6,5,4,3,2,1,0].map(n=>{ const d=new Date(); d.setDate(d.getDate()-n); return `<span class="${n?'':'today'}"><i class="${progress.daily.results[dateKey(d)]?'on':''}"></i>${'SMTWTFS'[d.getDay()]}</span>`; }).join('');
  const ni=nextGardenIndex(), started=LEVELS.some((l,i)=>isCleared(i));
  if(allCleared()){ const t=shineable().length; $('playTitle').textContent='Garden grown!'; $('playSub').textContent=t?`${t} ${t===1?'patch':'patches'} to shine up · what's next`:"All 3 stars · see what's next"; }
  else { $('playTitle').textContent=started?'Continue':'Play'; $('playSub').textContent=`Patch ${ni+1} · ${LEVELS[ni].name}`; }
  // Continue: how far along its chapter the next patch is
  const pc=CHAPTERS.find(c=>ni>=c.from&&ni<=c.to); $('playPips').innerHTML=pc&&!allCleared()?[...Array(pc.to-pc.from+1).keys()].map(j=>{ const i=pc.from+j; return `<i class="${isCleared(i)?'on':i===ni?'cur':''}"></i>`; }).join(''):'';
  // Meadow: the saved difficulty and its streak; one tap grows (or resumes) a patch
  const em=progress.endless[endlessDiff], er=readResume('endless'), canResume=er&&er.def&&!er.def.daily;
  $('meadowSub').textContent=canResume?'Pick up where you left off':em.streak?`Streak of ${em.streak}`:em.cleared?`${em.cleared} cleared`:'Fresh patches, grown for you';
  const rd=canResume&&DIFF_NAME[er.diff]?er.diff:endlessDiff; $('meadowDiff').innerHTML=`${art(DIFF_ICON_KEY[rd],18)}${DIFF_NAME[rd]}`;
  renderGoal(); sayHello();
  renderMute(); renderNews();
  // what the page shows before the game has loaded next time (see the boot script in shell.html)
  store.set('squirm-boot',JSON.stringify({stars:$('homeStars').innerHTML,title:$('playTitle').textContent,sub:$('playSub').textContent,daily:$('dailySub').textContent,done:!!dr,day:new Date().toDateString()}));
}
// a little sticker worm in the current colour wearing a pattern, for the wardrobe. Sunset and rainbow take their
// colours from colorAt, so the sticker shows the same tint the worm gets
function patArt(id,size=40,col=wormCol){ const c=WORM_COLS[col], hex=n=>'#'+n.toString(16).padStart(6,'0'), body=hex(c[1]), path='M3.5 15.5c2.2-4.4 5.3-4.4 7.5 0s5.3 4.4 7.5 0';
  const base=new THREE.Color(c[1]), sun=[0,.25,.5].map(o=>`<stop offset="${o}" stop-color="#${colorAt(4*(1-o/.75),5,'sunset',base).getHexString()}"/>`).join(''), r0=rainbowFrom(base);
  const star=(x,y,r)=>'M'+[...Array(10)].map((_,i)=>{ const a=-Math.PI/2+i*Math.PI/5, k=i%2?r*.45:r; return (x+Math.cos(a)*k).toFixed(2)+' '+(y+Math.sin(a)*k).toFixed(2); }).join('L')+'z';
  const over={stripes:`<path d="${path}" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-linecap="butt" stroke-dasharray="1.6 2.4" stroke-dashoffset="-6"/>`,
    spots:`<g fill="#fff" fill-opacity=".6" stroke="none"><circle cx="6.4" cy="13.6" r="1.1"/><circle cx="9.6" cy="13" r="1.1"/><circle cx="13" cy="17.4" r="1.1"/><circle cx="16.6" cy="17.6" r="1.1"/></g>`,
    fade:`<path d="${path}" stroke="url(#pf${size}-${col})" stroke-width="5"/>`,
    rainbow:`<path d="${path}" stroke="url(#pr${size}-${col})" stroke-width="5"/>`,
    bands:`<path d="${path}" stroke="#5B4436" stroke-opacity=".3" stroke-width="5" stroke-linecap="butt" stroke-dasharray=".9 3.1" stroke-dashoffset="-5"/>`,
    sunset:`<path d="${path}" stroke="url(#ps${size}-${col})" stroke-width="5"/>`,
    twotone:`<path d="${path}" stroke="url(#pt${size}-${col})" stroke-width="5"/>`,
    muddy:`<path d="${path}" stroke="url(#pm${size}-${col})" stroke-width="5"/><g fill="#8A5E43" stroke="none"><circle cx="9.4" cy="12.6" r=".9"/><circle cx="12.4" cy="15.6" r=".7"/></g>`,
    shimmer:`<path d="${path}" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="butt" stroke-dasharray="2.2 30" stroke-dashoffset="-7"/><path d="${path}" stroke="#fff" stroke-opacity=".35" stroke-width="5" stroke-linecap="butt" stroke-dasharray="1.2 30" stroke-dashoffset="-4.6"/>`,
    glow:`<g stroke="none"><circle cx="5.4" cy="14.4" r="2.1" fill="#FFF1A8" fill-opacity=".55"/><circle cx="5.4" cy="14.4" r="1.1" fill="#FFF6C8"/><circle cx="10" cy="12.6" r="1.6" fill="#FFF1A8" fill-opacity=".45"/><circle cx="10" cy="12.6" r=".9" fill="#FFF6C8"/><circle cx="14.6" cy="17.6" r="2.1" fill="#FFF1A8" fill-opacity=".55"/><circle cx="14.6" cy="17.6" r="1.1" fill="#FFF6C8"/></g>`,
    prism:`<path d="${path}" stroke="url(#pp${size}-${col})" stroke-width="5"/>`,
    candy:`<path d="${path}" stroke="url(#pc${size}-${col})" stroke-width="5" stroke-linecap="butt"/>`,
    starry:`<g fill="#FFE36B" stroke="#5B4436" stroke-width=".45">${[[6.6,13.1],[11.8,16.4],[16.6,17.4]].map(([x,y],i)=>`<path d="${star(x,y,i===1?2.1:1.75)}"/>`).join('')}</g>`,
    glitter:`<g fill="#fff" stroke="none"><circle cx="5.6" cy="14.2" r=".75"/><circle cx="8.6" cy="11.9" r=".55"/><circle cx="11.2" cy="15.4" r=".7"/><circle cx="13.8" cy="18.2" r=".55"/><circle cx="16.4" cy="17" r=".75"/></g>`}[id]||'';
  return `<svg class="art" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><defs><linearGradient id="pf${size}-${col}" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="ps${size}-${col}" x1="0" x2="1">${sun}<stop offset=".75" stop-color="${body}" stop-opacity="0"/></linearGradient><linearGradient id="pr${size}-${col}" x1="0" x2="1">${[4,3,2,1,0].map((k,i)=>`<stop offset="${(i*.13).toFixed(2)}" stop-color="#${RAINBOW[(r0+k)%5].getHexString()}"/>`).join('')}<stop offset=".62" stop-color="${body}" stop-opacity="0"/></linearGradient><linearGradient id="pt${size}-${col}" x1="0" x2="1"><stop offset="0" stop-color="#${twoTone(base).getHexString()}"/><stop offset=".42" stop-color="#${twoTone(base).getHexString()}"/><stop offset=".58" stop-color="${body}" stop-opacity="0"/></linearGradient><linearGradient id="pm${size}-${col}" x1="0" x2="1"><stop offset="0" stop-color="#8A5E43"/><stop offset=".3" stop-color="#8A5E43"/><stop offset=".42" stop-color="${body}" stop-opacity="0"/></linearGradient><pattern id="pc${size}-${col}" patternUnits="userSpaceOnUse" width="4" height="4" patternTransform="rotate(35)"><rect width="1.8" height="4" fill="#fff" fill-opacity=".7"/><rect x="2.5" width=".8" height="4" fill="#F5667F" fill-opacity=".45"/></pattern><linearGradient id="pp${size}-${col}" x1="0" x2="1"><stop offset=".1" stop-color="#FFC2D6"/><stop offset=".35" stop-color="#FFE7A6"/><stop offset=".6" stop-color="#B8EBCB"/><stop offset=".85" stop-color="#BFD8FF"/><stop offset="1" stop-color="#E2CCFF"/></linearGradient></defs>
    <path d="${path}" stroke="#5B4436" stroke-width="7.4"/><path d="${path}" stroke="${body}" stroke-width="5"/>${over}<g stroke="none"><circle cx="20.2" cy="10.6" r="3.6" fill="#5B4436"/><circle cx="20.2" cy="10.6" r="2.5" fill="${hex(c[2])}"/><circle cx="21" cy="9.9" r=".7" fill="#5B4436"/></g></svg>`; }
// ---------- wardrobe (Me tab) ----------
// the worm on its stage shows the whole outfit; Hats / Colours / Patterns switch one grid of tiles
let wardTab='hats';
// one row per item, like the badge cards: its picture in a tile (tinted once it's yours, cream and faded with a lock
// until then), its name, and while locked how to earn it with a bar where it counts up. Still a button: tap to wear.
let wardN=0;
const tile=(key,val,on,ok,ico,name,note,prog)=>{ const t=BADGE_TINT[wardN++%BADGE_TINT.length], p=!ok&&prog&&prog[1]>1?[Math.min(prog[0]||0,prog[1]),prog[1]]:null;
  return `<button data-${key}="${val}" class="hat w-card ${on?'on':''} ${ok?'got':'locked'}" aria-pressed="${on}"><span class="b-medal" style="--tint:var(${t})" aria-hidden="true">${ico}${ok?'':`<span class="b-lock">${art('lock',12)}</span>`}</span>`
    +`<span class="bt"><b>${name}</b>${ok?(triedOn(key+':'+val)?'':'<small class="try-on">New! Answer a question to try it on</small>'):`<small>${note}</small>`}${p?`<small class="b-state"><span class="b-bar" style="--p:${pct(p)}"></span>${p[0].toLocaleString()} of ${p[1].toLocaleString()}</small>`:''}</span></button>`; };
// [have, need] for an item still to unlock: a milestone test written with counted, a chapter's patches, or stars
const testProg=f=>f&&f.prog?f.prog():null;
const chapterProg=k=>{ const c=CHAPTERS[k]; return c?[LEVELS.slice(c.from,c.to+1).filter((l,i)=>isCleared(c.from+i)).length,c.to-c.from+1]:null; };
// a tapped row just moves the worn mark (no rebuild, so the press settles calmly); colour options re-render for the new art
function outfitChanged(el){ bumpStat('outfits'); save(); if(hHead) homeReact('joy');
  if(el){ markWorn(); settle(el); } else renderWardrobe(); }
function markWorn(){ qa($('wardGrid'),'.w-card').forEach(b=>{ const d=b.dataset;
  const on=d.h?d.h===hatId:d.x?d.x===extraOn():d.c!=null?+d.c===wormCol:d.p===patOn(); b.classList.toggle('on',on); b.setAttribute('aria-pressed',String(on)); });
  renderTints(); }
function wearHat(id){ hatId=id; store.set('squirm-hat',hatId); dressHat(hHead); dressHat(segMeshes[0]); }
function wearColour(i){ wormCol=i; store.set('squirm-colour',String(i)); applyWormColour(); }
function wearPattern(id){ wormPat=id; store.set('squirm-pattern',wormPat); applyWormColour(); }
function wearExtra(id){ extraId=id; store.set('squirm-extra',extraId); dressExtra(hHead); dressExtra(segMeshes[0]); }
function renderWardrobe(){ const hats=HATS.filter(hatUnlocked), cols=coloursUnlocked(), pats=patternsUnlocked(), exs=EXTRAS.filter(e=>e[3]()), hat=HATS.find(h=>h[0]===hatId)||HATS[0], ex=EXTRAS.find(e=>e[0]===extraOn());
  const n={hats:[hats.length-1,HATS.length-1],colours:[cols,WORM_COLS.length],patterns:[pats.length,PATTERNS.length],extras:[exs.length-1,EXTRAS.length-1]};
  qa($('wardSeg'),'button').forEach(b=>{ const on=b.dataset.w===wardTab, c=n[b.dataset.w]; b.classList.toggle('on',on); b.setAttribute('aria-selected',String(on)); b.querySelector('small').textContent=`${c[0]} of ${c[1]}`; });
  const g=$('wardGrid'); g.className=`w-list fade-scroll ward-${wardTab}`; wardN=0;
  if(wardTab==='hats') g.innerHTML=HATS.map(h=>tile('h',h[0],h[0]===hatId,hatUnlocked(h),hatArt(h[0],32),h[1],h[3]||`Finish ${CHAPTERS[h[2]]?CHAPTERS[h[2]].name:'a chapter'}`,h[4]?testProg(h[4]):h[2]>=0?chapterProg(h[2]):null)).join('');
  else if(wardTab==='extras') g.innerHTML=EXTRAS.map(e=>tile('x',e[0],e[0]===extraOn(),e[3](),extraArt(e[0],34),e[1],e[2],testProg(e[3]))).join('');
  else if(wardTab==='colours') g.innerHTML=WORM_COLS.map((c,i)=>tile('c',i,i===wormCol,i<cols,patArt(patOn(),36,i),c[0],`Collect ${c[3]} stars`,[starTotal(),c[3]])).join('');
  else g.innerHTML=PATTERNS.map(p=>tile('p',p[0],p[0]===patOn(),pats.includes(p[0]),patArt(p[0],36),p[1],p[2],testProg(p[3]))).join('');
  renderTints();
  qa(g,'button').forEach(b=>b.onclick=()=>{
    if(b.dataset.h){ const h=HATS.find(x=>x[0]===b.dataset.h); if(!hatUnlocked(h)){ nope(b,h[3]?`${h[1]}: ${h[3].charAt(0).toLowerCase()+h[3].slice(1)} to earn it.`:`Finish every patch in ${CHAPTERS[h[2]]?CHAPTERS[h[2]].name:"a new chapter"} to earn the ${h[1].toLowerCase()}.`,2800); return; } tryOn('h:'+h[0],h[1],b,()=>wearHat(h[0])); return; }
    else if(b.dataset.x){ const e=EXTRAS.find(x=>x[0]===b.dataset.x); if(!e[3]()){ nope(b,`${e[1]}: ${e[2].charAt(0).toLowerCase()+e[2].slice(1)} to earn it.`,2800); return; } tryOn('x:'+e[0],e[1],b,()=>wearExtra(e[0])); return; }
    else if(b.dataset.c!=null){ const i=+b.dataset.c, c=WORM_COLS[i]; if(i>=coloursUnlocked()){ nope(b,`${c[0]} unlocks at ${c[3]} stars. You have ${starTotal()}.`,2600); return; } tryOn('c:'+i,c[0],b,()=>wearColour(i)); return; }
    else { const p=PATTERNS.find(x=>x[0]===b.dataset.p); if(!p[3]()){ nope(b,`${p[1]}: ${p[2].charAt(0).toLowerCase()+p[2].slice(1)} to earn it.`,2800); return; } tryOn('p:'+p[0],p[1],b,()=>wearPattern(p[0])); }
    }); }
// a colour picker for the hat or extra being worn, only on its tab and only for items with colour options
function renderTints(){ const row=$('wardTint'), id=wardTab==='hats'?hatId:wardTab==='extras'?extraOn():null, t=id&&TINTS[id];
  const item=t&&(wardTab==='hats'?HATS.find(h=>h[0]===id):EXTRAS.find(e=>e[0]===id));
  row.hidden=!t; if(!t) return; const k=tintOf(id);
  row.innerHTML=`<span class="tint-lbl">${item[1]}<small>${t.opts[k][0]}</small></span>`+t.opts.map((o,i)=>`<button role="radio" class="tint${i===k?' on':''}" aria-checked="${i===k}" aria-label="${o[0]}" data-t="${i}"><svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="${hexStr(o[1])}" stroke="#5B4436" stroke-width="2"/>${o[2]!=null?`<path d="M12 21.5a9.5 9.5 0 0 1 0-19z" fill="${hexStr(o[2])}" stroke="#5B4436" stroke-width="2" transform="rotate(45 12 12)"/>`:''}</svg></button>`).join('');
  qa(row,'button').forEach(b=>b.onclick=()=>{ const i=+b.dataset.t; if(i===tintOf(id)) return; tints[id]=i; store.set('squirm-tints',JSON.stringify(tints));
    if(wardTab==='hats'){ dressHat(hHead); dressHat(segMeshes[0]); } else { dressExtra(hHead); dressExtra(segMeshes[0]); }
    outfitChanged(); settle($('wardTint').querySelector('.tint.on')); }); }
qa($('wardSeg'),'button').forEach(b=>b.onclick=()=>{ if(wardTab===b.dataset.w) return; wardTab=b.dataset.w; renderWardrobe(); $('wardGrid').scrollTop=0; settle(b);
  stagger(qa($('wardGrid'),'button'),'rise',0,22,12); });
// a random outfit from what's unlocked, different from the current one where possible
$('dressRandom').onclick=()=>{ const pick=(a,cur)=>{ const o=a.filter(x=>x!==cur); return (o.length?o:a)[Math.floor(Math.random()*(o.length||a.length))]; };
  for(const k in TINTS) if(Math.random()<.5) tints[k]=Math.floor(Math.random()*TINTS[k].opts.length); store.set('squirm-tints',JSON.stringify(tints));
    bumpStat('outfits');
  wearHat(pick(HATS.filter(h=>hatUnlocked(h)&&triedOn('h:'+h[0])).map(h=>h[0]),hatId)); wearColour(pick([...Array(coloursUnlocked()).keys()].filter(i=>triedOn('c:'+i)),wormCol));
    wearPattern(pick(patternsUnlocked().filter(p=>triedOn('p:'+p)),patOn())); wearExtra(pick(EXTRAS.filter(e=>e[3]()&&triedOn('x:'+e[0])).map(e=>e[0]),extraOn()));
  if(hHead) homeReact('wow'); renderWardrobe(); };
const DIFF_ICON_KEY={easy:'sprout',medium:'tulip',hard:'tree'};
// short names for the mechanic tiles; the full name goes in the label
const FEAT_SHORT={flags:'Flags',buttons:'Flowers',leaves:'Leaves',fruit:'Fruit',keys:'Keys',portals:'Tunnels',dry:'Dry',rain:'Rain',rivers:'Rivers',snails:'Snails',beetles:'Beetles',pollen:'Pollen',soil:'Soil',turn:'Turns',dig:'Digging',moles:'Moles'};
const DIFF_DESC={easy:'Small patches. A gentle stroll.',medium:'Roomier patches with a few more twists.',hard:'Big patches, longer worms, real head-scratchers.'};
function renderEndless(anim){ const e=progress.endless[endlessDiff];
  const h=$('mHero'); h.dataset.d=endlessDiff;
  h.innerHTML=`<span class="m-em" aria-hidden="true">${art(DIFF_ICON_KEY[endlessDiff],46)}</span><div class="m-info"><b>${DIFF_NAME[endlessDiff]}</b><span class="m-desc">${DIFF_DESC[endlessDiff]}</span>`
    +`<div class="m-chips"><span>${art('flame',18)}${e.streak}<small>streak</small></span><span>${art('trophy',18)}${e.best}<small>best</small></span><span>${art('star',18)}${e.stars}<small>stars</small></span><span>${art('sprout',18)}${e.cleared}<small>cleared</small></span></div></div>`;
  if(anim) animOnce(h,'swap');
  $('diffSeg').innerHTML=['easy','medium','hard'].map(d=>`<button role="radio" aria-checked="${d===endlessDiff}" data-d="${d}" class="diff ${d===endlessDiff?'on':''}">${art(DIFF_ICON_KEY[d],22)}<b>${DIFF_NAME[d]}</b></button>`).join('');
  $('diffSeg').querySelectorAll('button').forEach(b=>b.onclick=()=>{ if(endlessDiff===b.dataset.d) return; endlessDiff=b.dataset.d; renderEndless(true); settle($('diffSeg').querySelector('.diff.on')); });
  $('featGrid').innerHTML=FEATURES.map(([k,n])=>`<button role="checkbox" aria-checked="${!!endlessOpts[k]}" aria-label="${n}" title="${n}" data-k="${k}" class="mech ${endlessOpts[k]?'on':''}"><span class="mi" aria-hidden="true">${MECH[k].i}</span>${FEAT_SHORT[k]}<span class="ok" aria-hidden="true">${UI_ICON.check}</span></button>`).join('');
  $('featGrid').querySelectorAll('button').forEach(b=>b.onclick=()=>{ const k=b.dataset.k; endlessOpts[k]=!endlessOpts[k]; sfx(endlessOpts[k]?'on':'off'); renderEndless(); settle($('featGrid').querySelector(`[data-k="${k}"]`)); });
  const on=FEATURES.filter(([k])=>endlessOpts[k]).length; $('mixCount').textContent=on?`${on} of ${FEATURES.length}`:'just the basics';
  $('mixAll').textContent=on===FEATURES.length?'None':'All';
  const r=readResume('endless'); $('homeEndlessCont').hidden=!(r&&r.def&&!r.def.daily&&r.diff===endlessDiff);
}
// All turns every mechanic on; once they all are, the same link clears them back to just the basics
$('mixAll').onclick=()=>{ const all=FEATURES.every(([k])=>endlessOpts[k]); FEATURES.forEach(([k])=>endlessOpts[k]=!all); sfx(all?'off':'on'); renderEndless();
  if(!all) qa($('featGrid'),'.mech.on').forEach(settle); };
// the patch to continue with: the current one, or the next if the current one is already cleared
function nextGardenIndex(){ const i=currentGardenIndex(); if(!isCleared(i)) return i;
  for(let j=i+1;j<LEVELS.length;j++) if(!isCleared(j)&&isUnlocked(j)) return j; return i; }
$('homePlay').onclick=()=>{ ensureAudio(); if(allCleared()){ showFinale(true); return; } const i=nextGardenIndex(); gateCheck(i,()=>{ hideAll(); loadLevel(i); enterGame(); }); };
// ---------- the whole garden: what to do once every patch is cleared ----------
function allCleared(){ return LEVELS.every((l,i)=>isCleared(i)); }
function shineable(){ return LEVELS.map((l,i)=>i).filter(i=>isCleared(i)&&(progress.stars[LEVELS[i].name]||0)<3); }
function renderFinale(){
  const todo=shineable(), left=BADGES.filter(b=>!progress.badges[b[0]]), dailyDone=!!progress.daily.results[todayKey()];
  $('finStats').innerHTML=`<div class="m-stat"><span class="ic" aria-hidden="true">${art('star',26)}</span><b>${starTotal()}</b><small>of ${LEVELS.length*3} stars</small></div>`
    +`<div class="m-stat"><span class="ic" aria-hidden="true">${art('medal',26)}</span><b>${Object.keys(progress.badges).length}</b><small>of ${BADGES.length} badges</small></div>`
    +`<div class="m-stat"><span class="ic" aria-hidden="true">${art('worm',26)}</span><b>${(progress.stats.moves||0).toLocaleString()}</b><small>moves</small></div>`;
  const row=(go,ico,title,sub,done)=>`<button class="set-link${done?' is-done':''}" data-go="${go}"><span class="set-ico" aria-hidden="true">${art(ico,28)}</span><span><b>${title}</b><small>${sub}</small></span><span class="chev" aria-hidden="true">${done?UI_ICON.check:UI_ICON.chev}</span></button>`;
  $('finNext').innerHTML=
    row('shine','star',todo.length?'Shine up your stars':'Every patch has 3 stars',todo.length?`${todo.length} can earn more · next: ${LEVELS[todo[0]].name}`:'Not a single star left to find. Wow.',!todo.length)
    +row('badges','medal',left.length?'Badges to find':'Every badge found',left.length?`${left.length} to go, like ${left.slice(0,2).map(b=>b[2]).join(' and ')}`:'You found every last one.',!left.length)
    +row('meadow','daisy','Endless meadow','Fresh patches, as many as you like',false)
    +row('daily','calendar','Daily patch',dailyDone?'Done today. A new one grows tomorrow.':'A new one for everyone, every day',dailyDone);
  qa($('finNext'),'.set-link').forEach(b=>b.onclick=()=>finGo(b.dataset.go,b)); }
// push: open it as a new layer (from home); otherwise the caller already put a 'finale' layer in place
function showFinale(push){ renderFinale(); show('finOv'); if(push) pushLayer('finale'); petals(); sfx('badge');
  stagger(qa($('finOv'),'.fin-emb,.m-stat,.set-link'),'rise',100,60); }
// each choice takes over the finale's place in the back stack, so back leads home
function finGo(k,el){
  if(k==='shine'){ const t=shineable(); if(!t.length){ nope(el,'Every patch already has 3 stars.'); return; } layers[layers.length-1]='game'; hideAll();
    loadLevel(t[0]); return; }
  if(k==='daily'){ if(progress.daily.results[todayKey()]){ nope(el,'Today\'s patch is done. Come back tomorrow for a new one.'); return;
    } layers[layers.length-1]='game'; hide('finOv'); $('dailyBtn').onclick(); return; }
  layers[layers.length-1]='tab'; hide('finOv'); showTab(k,true); }
$('finClose').onclick=()=>{ hide('finOv'); popLayer('finale'); renderHome(); };
$('endlessGo').onclick=()=>{ newEndless(); };
$('surprise').onclick=()=>{ const ks=['fruit','keys','portals','dry','rain','rivers','snails','buttons','leaves','beetles','pollen','soil','turn','dig','moles'];
  ks.forEach(k=>endlessOpts[k]=false); endlessOpts.flags=Math.random()<.8;
  const n=2+Math.floor(Math.random()*2); for(let i=0;i<n;i++) endlessOpts[ks[Math.floor(Math.random()*ks.length)]]=true; renderEndless();
    qa($('featGrid'),'.mech.on').forEach(settle); };
$('meadowBtn').onclick=()=>{ ensureAudio(); if(!continueEndless()) newEndless(); };
// the badge closest to being earned, as a little goal on the Play tab; tapping opens it on the Badges tab
// the home card for the closest badge: its name as the title and what earns it below, with a bar when it counts up
function renderGoal(){ const g=$('goalCard'), id=nearestBadge(), b=badgeById(id), p=badgeProg(b);
  if(!b||progress.badges[id]){ g.hidden=true; return; } g.hidden=false; g.dataset.b=id;
  g.innerHTML=`<span class="b-medal" aria-hidden="true">${art(b[1],32)}<span class="b-lock">${art('lock',12)}</span></span><span class="gt"><b>${b[2]}</b><small>${b[3]}</small>`
    +(p?`<span class="gbar"><span class="b-bar" style="--p:${pct(p)}"></span>${p[0].toLocaleString()} of ${p[1].toLocaleString()}</span>`:'')+`</span>`; }
// Your garden so far, from the stars pill: the big totals and every counter we keep
const GAR_STATS=[['worm','Moves crawled','moves'],['peach','Snacks eaten','fruit'],['flag','Flags touched','flags'],['key','Gates opened','gates'],
  ['tunnel','Tunnel trips','tunnels'],['rain','Rains started','rains'],['bridge','Bridge swings','swings'],['flowerbtn','Hedges opened','hedges'],
  ['wetleaf','Leaf slides','slides'],['beetle','Beetle bumps','pushes'],['sunflower','Pollen dustings','dusts'],['sprout','Burrowed under','burrows'],
  ['turnshroom','Twirls','turns'],['trowel','Mounds dug','digs'],['mole-peek','Mole bonks','moleBonks'],['zzz','Naps','naps'],['calendar','Days played','days'],['sun','Daily patches','dailies'],
  ['flame','Best daily streak',()=>progress.daily.best||0],['tulip','Meadow patches',()=>Object.values(progress.endless||{}).reduce((n,e)=>n+(e&&e.cleared||0),0)],
  ['hintseed','Seeds grown','seedsGot'],['camera','Photos','photos'],['bowtie','Outfit changes','outfits'],['rewind','Undos','undos'],
  ['race','Races','races'],['trophy','Races won','raceWins'],
  ['umbrella','Rainy wins','rainyWins'],['moon','Wins after dusk','nightWins'],['stars','Best 3-star run','starRun'],
  // tods is a bitmask (1 morning, 2 afternoon, 4 evening, 8 night): how many of the four
  ['daynight','Times of day won',()=>`${[1,2,4,8].filter(b=>(progress.stats.tods||0)&b).length}<small class="of">/4</small>`]];
function gardenInfo(){ const st=progress.stats, v=x=>typeof x==='function'?x():(st[x]||0);
  const grown=LEVELS.filter((l,i)=>isCleared(i)).length, got=BADGES.filter(b=>progress.badges[b[0]]).length, hats=HATS.filter(h=>h[0]!=='none');
  const tile=(ic,val,t)=>`<span><span class="ic" aria-hidden="true">${art(ic,18)}</span><span class="gv"><b>${val}</b><small>${t}</small></span></span>`;
  const of=(a,n)=>`${a.toLocaleString()}<small class="of">/${n.toLocaleString()}</small>`;
  $('garBody').innerHTML=`<p>A look at everything you've done in the garden.</p><div class="gar-grid">`
    +tile('star',of(starTotal(),LEVELS.length*3),'Stars')+tile('blossom',of(grown,LEVELS.length),'Patches grown')
    +tile('medal',of(got,BADGES.length),'Badges')+tile('crown',of(hats.filter(hatUnlocked).length,hats.length),'Hats')
    +GAR_STATS.map(([ic,t,k])=>tile(ic,v(k).toLocaleString(),t)).join('')+`</div>`;
  $('garBody').parentElement.scrollTop=0; show('garOv'); pushLayer('gar'); }
$('homeStars').onclick=()=>{ ensureAudio(); gardenInfo(); };
$('garOk').onclick=()=>{ hide('garOv'); popLayer('gar'); };
$('goalCard').onclick=()=>{ badgeSel=$('goalCard').dataset.b; badgeFilter='all'; showTab('badges'); };
// The home worm speaks now and then, not all the time: a greeting on the first visit and sometimes after that, a word on
// some taps, and a run of jokes when someone keeps poking it. Every bubble fades away after a few seconds.
const SAY_TAP=['Hi there!','That tickles!','Wheee!','Hello, friend!','*wiggle wiggle*','I like your hat.','Shall we crawl?','Mmm, peaches.'];
const SAY_SPAM=['Hey, that tickles!','Okay, okay, I\'m awake!','Boop received.','You poke, I wiggle. Deal.','I\'m getting dizzy...',
  'Are you trying to wake the snails?','*giggles uncontrollably*','Boop limit reached!','I\'ll tell the beetles.','My hat is going to fall off!',
  'Is this a tickle attack?','I surrender! Take my peaches!','Fine. I\'ll just wiggle forever.','You must really like worms.'];
let sayI=0, spamI=0, sayT=0, lastHello=0, pokes=[];
function say(t,ms=4200){ const el=$('wormSay'); if(!el) return; clearTimeout(sayT); el.classList.remove('bye');
  if(el.textContent!==t){ el.textContent=t; animOnce(el,'say'); }
  sayT=setTimeout(()=>{ el.classList.add('bye'); sayT=setTimeout(()=>{ el.textContent=''; el.classList.remove('bye'); },reduceMotion?0:180); },ms); }
function sayHello(){ const now=performance.now(); if(lastHello&&(now-lastHello<90000||Math.random()>.35)) return; lastHello=now;
  const h=new Date().getHours(), d=progress.daily, done=!!d.results[todayKey()];
  const hi=h<5?'Up late?':h<12?'Good morning!':h<18?'Hello again!':'Good evening!', played=LEVELS.some((l,i)=>isCleared(i));
  say(!done&&played?`${hi} Today's patch is ready.`:h<5?'Up late? Me too.':hi,6000); }
// a tap on the home worm: four or more within a couple of seconds is a poking spree
function sayTap(){ const now=performance.now(); pokes=pokes.filter(t=>now-t<2500); pokes.push(now);
  if(pokes.length>=4) say(SAY_SPAM[spamI++%SAY_SPAM.length],2600);
  else if(Math.random()<.3) say(SAY_TAP[sayI++%SAY_TAP.length]); }
$('dailyBtn').onclick=()=>{ ensureAudio(); const r=readResume('endless'); if(r&&r.def&&r.def.daily===todayKey()){ mode='endless'; hideAll();
  startLevel(r.def,false); enterGame(); return; } startDaily(); };
$('homeEndlessCont').onclick=()=>{ continueEndless(); };
$('homeSound').onclick=()=>toggleMute($('homeSound'));
// colour theme: follow the system, or force light or dark
const THEMES=['auto','light','dark'];
let theme=store.get('squirm-theme')||'auto'; if(!THEMES.includes(theme)) theme='auto';
function applyTheme(){ if(theme==='auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme=theme;
  $('setTheme').querySelectorAll('button').forEach(b=>{ const on=b.dataset.t===theme; b.classList.toggle('on',on); b.setAttribute('aria-checked',String(on)); });
    }
$('setTheme').querySelectorAll('button').forEach(b=>b.onclick=()=>{ theme=b.dataset.t; store.set('squirm-theme',theme); applyTheme(); settle(b); });
applyTheme();

// ---------- settings: pages, toggles, theme, save code backup and restore ----------
function renderSettings(){ renderNews(); $('setMusic').setAttribute('aria-checked',String(musicOn)); $('setMusicVol').value=Math.round(musicVol*100);
  $('volRow').hidden=!musicOn;
  // a little summary of the garden at the top
  qa($('setGfx'),'button').forEach(b=>{ const on=b.dataset.g===gfx; b.classList.toggle('on',on); b.setAttribute('aria-checked',String(on)); });
    $('setSound').setAttribute('aria-checked',String(!muted)); applyTheme();
  qa($('setHaptic'),'button').forEach(b=>{ const on=+b.dataset.h===hapticLvl; b.classList.toggle('on',on); b.setAttribute('aria-checked',String(on)); });
  $('setCalm').setAttribute('aria-checked',String(calmMotion)); $('setBig').setAttribute('aria-checked',String(bigText)); $('setMarks').setAttribute('aria-checked',String(colourMarks));
  $('statsRow').hidden=$('statsNote').hidden=!statsLive(); $('setStats').setAttribute('aria-checked',String(statsOn())); $('saveCode').hidden=true;
    $('saveCode').value=''; $('saveLoad').textContent='Restore'; renderRemind(); }
$('settingsBtn').onclick=()=>{ ensureAudio(); renderSettings(); $('setScroll').scrollTop=0; const d=$('setOv').querySelector('details'); if(d) d.open=false;
  show('setOv'); pushLayer('settings'); stagger(qa($('setScroll'),':scope > *'),'rise',60,45); };
$('setClose').onclick=()=>{ hide('setOv'); popLayer('settings'); renderHome(); };
$('setGfx').querySelectorAll('button').forEach(b=>b.onclick=()=>{ if(gfx===b.dataset.g) return; gfx=b.dataset.g; store.set('squirm-gfx',gfx);
  if(gfx==='saver') setQuality(0); else if(gfx==='best') setQuality(2); renderSettings(); settle(b); });
$('setSound').onclick=()=>{ toggleMute(); renderSettings(); };
$('setStats').onclick=()=>{ const on=!statsOn(); store.set('squirm-stats',on?'1':'0'); sfx(on?'on':'off'); renderSettings(); };
// vibration strength: the choice plays a little sample (the flag's ta-da) so the difference can be felt
qa($('setHaptic'),'button').forEach(b=>b.onclick=()=>{ setHaptics(+b.dataset.h); buzz(HAPTIC.flag); renderSettings(); settle(b); });
// comfort: device-specific switches (in SAVE_SKIP)
const comfort=(key,get,set)=>{ const on=!get(); set(on); store.set(key,on?'1':'0'); applyComfort(); sfx(on?'on':'off'); renderSettings(); };
$('setCalm').onclick=()=>comfort('squirm-calm',()=>calmMotion,v=>calmMotion=v);
$('setBig').onclick=()=>comfort('squirm-bigtext',()=>bigText,v=>bigText=v);
$('setMarks').onclick=()=>comfort('squirm-marks',()=>colourMarks,v=>{ colourMarks=v; syncMarks(); if(state) updateHUD(true); });
$('setMusicVol').oninput=e=>{ musicVol=e.target.value/100; store.set('squirm-music-vol',String(musicVol)); ensureAudio(); musicTick(); };
$('setMusic').onclick=()=>{ musicOn=!musicOn; store.set('squirm-music',musicOn?'1':'0'); ensureAudio(); sfx(musicOn?'on':'off'); renderSettings();
  if(musicOn&&muted) toast('Turn sound on to hear the music.',2400); };
// a save code is every squirm- key (except throwaway ones) as base64 JSON with a version prefix
const SAVE_PREFIX='SQUIRM1:', SAVE_SKIP=['squirm-quality','squirm-gfx','squirm-offline-told','squirm-daily-patch','squirm-remind','squirm-boot','squirm-stats','squirm-stats-v','squirm-calm','squirm-bigtext','squirm-marks','squirm-haptics','squirm-install-hide'];
function saveCode(){ const d={}; for(const k of store.keys()) if(!SAVE_SKIP.includes(k)) d[k]=store.get(k);
  return SAVE_PREFIX+btoa(unescape(encodeURIComponent(JSON.stringify(d)))); }
function readSaveCode(code){ code=String(code||'').trim(); if(!code.startsWith(SAVE_PREFIX)) return null;
  try{ const d=JSON.parse(decodeURIComponent(escape(atob(code.slice(SAVE_PREFIX.length))))); if(!d||typeof d!=='object'||!d['squirm-progress']) return null;
    for(const k in d) if(!k.startsWith('squirm-')||typeof d[k]!=='string') return null; JSON.parse(d['squirm-progress']); return d; }catch(e){ return null; } }
$('saveCopy').onclick=async()=>{ const c=saveCode(); try{ await navigator.clipboard.writeText(c); toast('Save code copied. Keep it somewhere safe.',2600); }
  catch(e){ const t=$('saveCode'); t.hidden=false; t.value=c; t.focus(); t.select(); toast('Copy the code from the box.',2600); } };
$('saveLoad').onclick=()=>{ const t=$('saveCode');
  if(t.hidden||!t.value.trim()){ t.hidden=false; t.value=''; t.focus(); $('saveLoad').textContent='Load it'; return; }
  const d=readSaveCode(t.value); if(!d){ nope(t,"That code doesn't look right. Check it was copied in full.",3000); return; }
  try{ Object.keys(localStorage).filter(k=>k.startsWith('squirm-')&&!SAVE_SKIP.includes(k)).forEach(k=>localStorage.removeItem(k));
    for(const k in d) localStorage.setItem(k,d[k]); }catch(e){ toast("Couldn't save on this device.",2600); return; }
  buzz([20,40,20]); location.reload(); };

// ---------- badges: small goals, checked after wins and after moves that bump a counter ----------
progress.badges=progress.badges||{}; progress.stats=Object.assign({slides:0,hedges:0,fruit:0},progress.stats||{}); progress.clean=progress.clean||{};
// dailies finished, counted from now on; players from before start with the days still on record (the last 90)
if(progress.stats.dailies==null) progress.stats.dailies=Object.keys(progress.daily.results).length;
const anyChapter=f=>CHAPTERS.some(ch=>{ for(let i=ch.from;i<=ch.to;i++) if(!f(i)) return false; return true; });
// a badge test that also reports progress: [have, need], shown on the badges screen
const BADGES=[
  ['first','sprout','First wiggle','Finish your first patch.',c=>(c&&c.won)||LEVELS.some((l,i)=>isCleared(i))],
  ['par','target','Right on par','Finish a patch in par moves or fewer.',c=>c&&c.won&&c.mv<=c.par],
  ['chapter','book','Chapter done','Finish every patch in a chapter.',()=>anyChapter(isCleared)],
  ['clean','bulb','All by myself','Finish a whole chapter without using a hint.',()=>anyChapter(i=>progress.clean[LEVELS[i].name])],
  ['stars50','star','Star gazer','Collect 50 stars in the garden.',counted(()=>[starTotal(),50])],
  ['stars150','stars','Constellation','Collect 150 stars in the garden.',counted(()=>[starTotal(),150])],
  ['garden','house','The whole garden','Finish every garden patch.',counted(()=>[LEVELS.filter((l,i)=>isCleared(i)).length,LEVELS.length])],
  ['daily','calendar','Early bird','Finish a daily patch.',()=>Object.keys(progress.daily.results).length>0],
  ['streak7','week','Week of wiggles','Keep a seven day daily streak.',counted(()=>[progress.daily.best,7])],
  ['meadow','wheat','Meadow wanderer','Clear ten endless patches.',counted(()=>[['easy','medium','hard'].reduce((a,d)=>a+progress.endless[d].cleared,0),10])],
  ['brave','shield','Brave little worm','Clear a hard endless patch.',()=>progress.endless.hard.cleared>0],
  ['slides','wetleaf','Slip and slide','Slide across 50 wet leaves.',counted(()=>[progress.stats.slides,50])],
  ['hedges','hedge','Green thumb','Open hedges 20 times.',counted(()=>[progress.stats.hedges,20])],
  ['pushes','beetle','Heave-ho','Push beetles 25 times.',counted(()=>[progress.stats.pushes,25])],
  ['snacks','peach','Snack attack','Eat 30 peaches and mushrooms.',counted(()=>[progress.stats.fruit,30])],
  ['owl','moon','Night owl','Finish a patch between 10 pm and 5 am.',c=>c&&c.won&&(c.hour>=22||c.hour<5)],
  ['quick','bolt','Quick crawl','Finish a patch with a par of 10 or more in under 30 seconds.',c=>c&&c.won&&c.par>=10&&c.secs<30],
  ['flags','flag','Flag collector','Touch 100 flags.',counted(()=>[progress.stats.flags,100])],
  ['tunnels','tunnel','Burrow buddy','Travel through tunnels 25 times.',counted(()=>[progress.stats.tunnels,25])],
  ['gates','key','Key keeper','Open 15 gates.',counted(()=>[progress.stats.gates,15])],
  ['crumbs','crack','Crumbly ground','Watch 50 dry patches sink.',counted(()=>[progress.stats.crumbles,50])],
  ['rain','rain','Rain dancer','Start the rain 10 times.',counted(()=>[progress.stats.rains,10])],
  ['bridges','bridge','Bridge keeper','Swing bridges 15 times.',counted(()=>[progress.stats.swings,15])],
  ['moves','steps','Long crawl','Crawl 1,000 moves.',counted(()=>[progress.stats.moves,1000])],
  ['undos','rewind','Second thoughts','Take back 100 moves.',counted(()=>[progress.stats.undos,100])],
  ['taps','heart','Best friends','Say hi to the worm 20 times.',counted(()=>[progress.stats.taps,20])],
  ['nap','zzz','Nap time','Let the worm doze off mid-patch.',counted(()=>[progress.stats.naps,1])],
  ['sage','owl','Puzzle sage','Finish 20 patches without a hint.',counted(()=>[Object.keys(progress.clean).length,20])],
  ['shiny','sparkles','Shining garden','Get three stars on 30 patches.',counted(()=>[LEVELS.filter(l=>progress.stars[l.name]===3).length,30])],
  ['chapters','blossom','Seasoned gardener','Finish seven chapters.',counted(()=>[CHAPTERS.filter((ch,k)=>chapterCleared(k)).length,7])],
  ['month','month','Month of wiggles','Keep a 30 day daily streak.',counted(()=>[progress.daily.best,30])],
  ['fearless','mountain','Fearless','Clear ten hard endless patches.',counted(()=>[progress.endless.hard.cleared,10])],
  ['dressup','hat-tophat','Dress-up box','Unlock five hats.',counted(()=>[HATS.filter(h=>h[0]!=='none'&&hatUnlocked(h)).length,5])],
  ['rainbow','rainbow','Rainbow worm','Unlock every worm colour.',counted(()=>[coloursUnlocked(),WORM_COLS.length])],
  ['patterns','worm','Dressed to wiggle','Unlock every worm pattern.',counted(()=>[patternsUnlocked().length,PATTERNS.length])],
  ['golden','trophy','Golden chapter','Get three stars on every patch in a chapter.',()=>anyChapter(i=>progress.stars[LEVELS[i].name]===3)],
  ['allstars','crown','Every star in the sky','Get three stars on every garden patch.',counted(()=>[LEVELS.filter(l=>progress.stars[l.name]===3).length,LEVELS.length])],
  ['pure','daisy','Pure gardener','Finish 100 patches without a hint.',counted(()=>[Object.keys(progress.clean).length,100])],
  ['notake','tulip','No take-backs','Finish a patch with a par of 25 or more without undo or hints.',c=>c&&c.won&&c.par>=25&&c.undos===0&&!c.hinted],
  ['lightning','flame','Lightning worm','Finish a patch with a par of 30 or more, right on par, in under a minute.',c=>c&&c.won&&c.par>=30&&c.mv<=c.par&&c.secs<60],
  ['sunrises','sun','Fifty sunrises','Finish 50 daily patches.',counted(()=>[progress.stats.dailies,50])],
  ['legend','tree','Meadow legend','Clear 50 hard endless patches.',counted(()=>[progress.endless.hard.cleared,50])],
  ['unstoppable','bee','Unstoppable','Clear 10 hard endless patches in a row.',counted(()=>[progress.endless.hard.best,10])],
  ['appetite','mushroom','Big appetite','Eat 200 peaches and mushrooms.',counted(()=>[progress.stats.fruit,200])],
  ['flowerpower','flowerbtn','Flower power','Push a beetle onto a flower button.',counted(()=>[progress.stats.beetleFlower,1])],
  ['wheee','leaf','Wheee!','Slide across four wet leaves in one go.',counted(()=>[progress.stats.slideMax,4])],
  ['photos','camera','Say cheese','Snap 5 photos of your garden.',counted(()=>[progress.stats.photos,5])],
  ['marathon','butterfly','Marathon worm','Crawl 10,000 moves.',counted(()=>[progress.stats.moves,10000])],
  ['dawn','drop','Dawn chorus','Finish a patch between 5 and 7 in the morning.',c=>c&&c.won&&c.hour>=5&&c.hour<7],
  ['hatrack','hat-gold','Hat collector','Unlock every hat.',counted(()=>[HATS.filter(h=>h[0]!=='none'&&hatUnlocked(h)).length,HATS.length-1])],
  ['fashion','extra-shades','Fashion icon','Unlock every extra.',counted(()=>[EXTRAS.filter(e=>e[0]!=='none'&&e[3]()).length,EXTRAS.length-1])],
  ['critters','hat-shell','Critter wrangler','Finish every patch in Critter crossing.',()=>chapterCleared(16)],
  ['harvest','hat-pumpkin','Harvest home','Finish every patch in Harvest moon.',()=>chapterCleared(17)],
  ['pollinator','pollenY','Busy pollinator','Get dusted with pollen 50 times.',counted(()=>[progress.stats.dusts,50])],
  ['knots','soil','Tied in knots','Burrow under yourself 25 times.',counted(()=>[progress.stats.burrows,25])],
  ['tangled','hat-gnome','Deep roots','Finish every patch in Tangled roots.',()=>chapterCleared(20)],
  ['farfields','hat-explorer','Far and wide','Finish every patch in Far fields.',()=>chapterCleared(21)],
  ['moonlit','hat-owl','Moonlit wanderer','Finish every patch in Moonlit meadow.',()=>chapterCleared(22)],
  ['homeward','hat-nightcap','Home at last','Finish every patch in Long way home.',()=>chapterCleared(23)],
  ['twirl','hat-twirl','Turnabout','Finish every patch in Twirl-caps.',()=>chapterCleared(24)],
  ['vane','hat-vane','Which way now?','Finish every patch in Topsy-turvy.',()=>chapterCleared(25)],
  ['showers','hat-boat','Puddle sailor','Finish every patch in Spring showers.',()=>chapterCleared(26)],
  ['orchard','hat-apple','Orchard keeper','Finish every patch in Old orchard.',()=>chapterCleared(27)],
  ['digin','hat-flowerpot','Down to earth','Finish every patch in Digging in.',()=>chapterCleared(28)],
  ['molelane','hat-mole','Hello, mole!','Finish every patch in Molehill lane.',()=>chapterCleared(29)],
  ['underlawn','extra-pearls','Buried treasure','Finish every patch in Under the lawn.',()=>chapterCleared(30)],
  ['muddyboots','boots','Muddy but happy','Finish every patch in Muddy boots.',()=>chapterCleared(31)],
  ['molepatrol','extra-earrings','Mole whisperer','Finish every patch in Mole patrol.',()=>chapterCleared(32)],
  ['deeproots','roots','All the way down','Finish every patch in Deep roots.',()=>chapterCleared(33)],
  ['digs','trowel','Little digger','Dig through 25 dirt mounds.',counted(()=>[progress.stats.digs||0,25])],
  ['digsmore','mountain','Earth mover','Dig through 150 dirt mounds.',counted(()=>[progress.stats.digs||0,150])],
  ['bonk','extra-plaster','Bonk!','Get bonked by a mole 10 times. Ouch!',counted(()=>[progress.stats.moleBonks||0,10])],
  ['bridgemaster','bridge','Bridge master','Swing bridges 75 times.',counted(()=>[progress.stats.swings||0,75])],
  ['showery','rain','April showers','Start the rain 100 times.',counted(()=>[progress.stats.rains||0,100])],
  ['molehills','tunnel','Down the rabbit hole','Travel through tunnels 150 times.',counted(()=>[progress.stats.tunnels||0,150])],
  ['uturn','turnshroom','U-turn','Turn around 50 times.',counted(()=>[progress.stats.turns||0,50])],
  ['longhaul','lantern','The long haul','Finish a patch with a par of 45 or more.',c=>c&&c.won&&c.par>=45],
  ['tickles','dizzy','Tickle monster','Tap the worm 15 times in a row during a patch.',counted(()=>[progress.stats.pokeRun||0,15])],
  ['stocked','hintseed','Well stocked','Fill your pouch with 15 hint seeds.',counted(()=>[progress.seeds,SEED_MAX])],
  ['raceday','race','Ready, set, wiggle!','Race a friend for the first time.',counted(()=>[progress.stats.races||0,1])],
  ['racewin','trophy','First past the burrow','Win a race against a friend.',counted(()=>[progress.stats.raceWins||0,1])],
  ['racewins','podium','Speedy wiggler','Win 10 races against friends.',counted(()=>[progress.stats.raceWins||0,10])],
  ['rematch','rematch','Again, again!','Ask for a rematch and race again 5 times.',counted(()=>[progress.stats.rematches||0,5])],
  // Clever crawling: how a patch was played (the per-patch tally is `here` in play/moves.js, win runs in progress.runs)
  ['combo','combo','Combo gardener','Finish a patch using four different tricks on the way, like tunnels, keys, snacks and rain.',c=>c&&c.home&&c.combo>=4],
  ['taxi','taxi','Beetle taxi','Shove a beetle three tiles in one push. Wet leaves help!',counted(()=>[progress.stats.shoveMax||0,3])],
  ['fullcircle','fullcircle','Full circle','Turn around twice in one patch.',()=>here.turns>=2],
  ['rainshine','rainshine','Rain or shine','Switch the weather five times in one patch.',()=>here.rains>=5],
  ['tiptoe','tiptoe','Tiptoe','Finish a patch with moles without bumping into one. Shh!',c=>c&&c.home&&c.moles&&!c.bonks],
  ['tiny','tinyworm','Tiny but mighty','Reach the burrow only two segments long.',c=>c&&c.home&&c.len<=2],
  ['sleepywin','sleepy','Sleepy winner','Finish a patch after your worm had a nap in it.',c=>c&&c.home&&c.napped],
  ['hattrick','hattrick','Hat trick','Finish three patches in a row, each in a different hat.',counted(()=>[((progress.runs||{}).hats||[]).length,3])],
  ['weekend','weekend','Weekend gardener','Finish a patch on the Saturday and the Sunday of one weekend.',c=>c&&c.weekend],
  ['collector','medal','Badge collector','Earn 40 other badges.',counted(()=>[Object.keys(progress.badges).filter(k=>k!=='collector').length,40])]];
// returns the badges earned just now; quiet ones (earned before badges existed) don't celebrate
function checkBadges(ctx,quiet){ const got=[];
  for(const b of BADGES){ if(progress.badges[b[0]]) continue; let ok=false; try{ ok=!!b[4](ctx); }catch(e){} if(ok){ progress.badges[b[0]]=Date.now();
    got.push(b); } }
  if(got.length){ save(); // after a win the win card lists them, so only the jingle plays
    if(!quiet) setTimeout(()=>{ sfx('badge'); if(!(ctx&&ctx.won)) toast(`Badge earned: ${got[0][2].replace(/&[^;]+;/g,'')}${got.length>1?` and ${got.length-1} more`:''}!`,3200); },ctx&&ctx.won?1400:200); }
  return got; }
function bumpStat(k,n=1){ progress.stats[k]=(progress.stats[k]||0)+n; }
// badges screen: a filter, groups of sticker tiles in a fading scroller, and a card for the picked badge
const BADGE_GROUPS=[['Garden journey',['first','par','chapter','clean','sage','stars50','stars150','shiny','chapters','garden','golden','pure','notake','lightning','critters','harvest','tangled','farfields','moonlit','homeward','twirl','vane','showers','orchard','digin','molelane','underlawn','muddyboots','molepatrol','deeproots','longhaul','allstars']],
  ['Daily and meadow',['daily','streak7','month','sunrises','meadow','brave','fearless','unstoppable','legend','stocked']],
  ['Garden helpers',['flags','snacks','appetite','crumbs','gates','tunnels','molehills','rain','showery','bridges','bridgemaster','slides','wheee','hedges','pushes','flowerpower','pollinator','knots','uturn','digs','digsmore','bonk']],
  ['Racing',['raceday','racewin','racewins','rematch']],
  ['Clever crawling',['combo','taxi','fullcircle','rainshine','tiptoe','tiny','sleepywin','hattrick','weekend']],
  ['Just for fun',['moves','marathon','undos','taps','tickles','nap','owl','dawn','quick','photos','dressup','hatrack','rainbow','patterns','fashion','collector']]];
// a badge left out of every group still shows, in the last one
{ const seen=new Set(BADGE_GROUPS.flatMap(g=>g[1])); BADGE_GROUPS[BADGE_GROUPS.length-1][1].push(...BADGES.map(b=>b[0]).filter(id=>!seen.has(id))); }
// earned badges' tiles take turns through the home cards' tints, so a list of them is colourful
const BADGE_TINT=['--tint-berry','--tint-leaf','--tint-honey','--tint-lilac'];
const badgeTint=id=>BADGE_TINT[Math.max(0,BADGES.findIndex(b=>b[0]===id))%BADGE_TINT.length];
let badgeFilter='all', badgeSel=null; // badgeSel: a badge to scroll to when the tab opens
const badgeById=id=>BADGES.find(b=>b[0]===id);
// [have, need] for a counted badge that isn't earned yet and has more than one step, else null
const badgeProg=b=>{ if(progress.badges[b[0]]||!b[4].prog) return null; const [a,n]=b[4].prog(); return n>1?[Math.min(a||0,n),n]:null; };
const pct=([a,n])=>(100*a/n).toFixed(1)+'%';
// the badge to show first: the closest one to earning, else the first not earned, else the first
function nearestBadge(){ let best=null, br=-1;
  for(const b of BADGES){ const p=badgeProg(b); if(p&&p[0]/p[1]>br){ br=p[0]/p[1]; best=b; } }
  return (best||BADGES.find(b=>!progress.badges[b[0]])||BADGES[0])[0]; }
// one card per badge: its medal, name, what earns it and where you stand (earned, a bar with the count, or not yet)
function badgeCard(b){ const t=!!progress.badges[b[0]], p=badgeProg(b);
  return `<div class="b-card ${t?'on':''}" data-b="${b[0]}"><span class="b-medal" style="--tint:var(${badgeTint(b[0])})" aria-hidden="true">${art(b[1],32)}${t?'':`<span class="b-lock">${art('lock',12)}</span>`}</span>`
    +`<span class="bt"><b>${b[2]}</b><small>${b[3]}</small>`
    +(t?`<small class="b-state got">${UI_ICON.check} Earned</small>`:p?`<small class="b-state"><span class="b-bar" style="--p:${pct(p)}"></span>${p[0].toLocaleString()} of ${p[1].toLocaleString()}</small>`:'')
    +`</span></div>`; }
function renderBadges(){ const n=Object.keys(progress.badges).length;
  // the filter only makes sense once a badge is earned
  $('badgeFilter').hidden=!n; if(!n) badgeFilter='all';
  qa($('badgeFilter'),'button').forEach(b=>{ const on=b.dataset.f===badgeFilter; b.classList.toggle('on',on); b.setAttribute('aria-checked',String(on)); });
  const show=b=>badgeFilter==='all'||(badgeFilter==='earned')===!!progress.badges[b[0]];
  // Earned is one list, newest first (progress.badges holds when each was earned); the others keep their groups
  const html=badgeFilter==='earned'?(n?`<section class="b-group" aria-label="Earned"><p class="label">Newest first<span>${n} of ${BADGES.length}</span></p><div class="b-cards">${
      BADGES.filter(b=>progress.badges[b[0]]).sort((a,b)=>(+progress.badges[b[0]]||0)-(+progress.badges[a[0]]||0)).map(badgeCard).join('')}</div></section>`:'')
    :BADGE_GROUPS.map(([title,ids])=>{ const list=ids.map(badgeById).filter(show); if(!list.length) return '';
    const got=ids.filter(id=>progress.badges[id]).length;
    return `<section class="b-group" aria-label="${title}"><p class="label">${title}<span>${got} of ${ids.length}</span></p><div class="b-cards">${list.map(badgeCard).join('')}</div></section>`; }).join('');
  const g=$('badgeGrid'); g.innerHTML=html||`<p class="b-empty">${badgeFilter==='earned'?'No badges yet. Finish a patch to earn your first one.':'You found every badge. What a garden!'}</p>`;
  // arriving for one badge (the home card): bring its card into view and give it a little pop
  if(badgeSel){ const el=g.querySelector(`[data-b="${badgeSel}"]`); badgeSel=null;
    if(el) requestAnimationFrame(()=>{ g.scrollTop=Math.max(0,el.offsetTop-g.offsetTop-g.clientHeight/2+el.offsetHeight/2); settle(el); }); } }
qa($('badgeFilter'),'button').forEach(b=>b.onclick=()=>{ if(badgeFilter===b.dataset.f) return; badgeFilter=b.dataset.f; renderBadges(); $('badgeGrid').scrollTop=0; settle(b);
  stagger(qa($('badgeGrid'),'.b-card'),'rise',0,25,12); });

// ---------- secret reset ----------
function askReset(){ sfx('stuck'); show('resetOv'); pushLayer('reset'); }
$('resetNo').onclick=()=>{ hide('resetOv'); popLayer('reset'); if(hHead) applyExpr(hHead,'joy'); };
$('resetYes').onclick=()=>{ store.keys().forEach(k=>store.del(k));
  buzz([40,60,40]); location.reload(); };

// ---------- the worm on the home screen: just the head, full of personality ----------
const homeCanvas=$('homeWorm'); let homeR=null, hScene, hCam, hRig, hBody=null, hHead, hExprT=0, hBlink=2, hReactT=0;
function initHomeWorm(){ try{ homeR=new THREE.WebGLRenderer({canvas:homeCanvas,antialias:true,alpha:true}); }catch(e){ return; }
  homeR.setPixelRatio(Math.min(window.devicePixelRatio||1,3)); homeR.setSize(220,200,false);
  hScene=new THREE.Scene(); hScene.add(new THREE.HemisphereLight(0xfffaf0,0xb7d79a,.32)); hScene.add(new THREE.AmbientLight(0xfff4e2,.2));
  const d=new THREE.DirectionalLight(0xfff1dc,.6); d.position.set(-2,4,3); hScene.add(d);
  // framed with headroom above the worm so tall hats (top hat, umbrella) fit
  hCam=new THREE.PerspectiveCamera(24,220/200,.1,50); hCam.position.set(0,.5,4.66); hCam.lookAt(0,.63,0);
  hRig=new THREE.Group(); hScene.add(hRig);
  hHead=makeSeg(0,hRig); hHead.position.set(0,.34,0); hHead.scale.setScalar(1.45); applyExpr(hHead,'grin');
  // on the Me tab the worm shows its whole body, curled on the ground beside it, so colour and pattern show
  hBody=new THREE.Group(); hBody.visible=false; hRig.add(hBody);
  const tb=new THREE.Mesh(new THREE.BufferGeometry(),tubeMat), tl=new THREE.Mesh(new THREE.BufferGeometry(),lineMat), tip=new THREE.Mesh(sph(1,20,14),capMat.clone()), to=new THREE.Mesh(tip.geometry,lineMat);
  tip.add(to); hBody.add(tb,tl,tip); hBody.userData={tb,tl,tip,to};
  const sh=new THREE.Mesh(new THREE.CircleGeometry(1,40),new THREE.MeshBasicMaterial({color:0x5B4436,transparent:true,opacity:.16,depthWrite:false}));
  sh.rotation.x=-Math.PI/2; sh.scale.set(1.15,.55,1); sh.position.set(.35,-.43,.15); hBody.add(sh);
  buildHomeBody();
  // tap: a happy reaction. Hold for 3 seconds: the secret reset (the worm gets more and more worried)
  let holdT=null, holdStart=0, held=false;
  const endHold=()=>{ clearInterval(holdT); holdT=null; if(hHead) hHead.userData.shake=0; };
  homeCanvas.addEventListener('pointerdown',e=>{ ensureAudio(); held=false; holdStart=performance.now(); clearInterval(holdT);
    holdT=setInterval(()=>{ const t=(performance.now()-holdStart)/1000; if(t<.6) return;
      if(hHead){ hHead.userData.shake=Math.min(1,(t-.6)/2.4); if(hHead.userData.expr!=='wow') applyExpr(hHead,'wow'); }
      if(Math.floor(t*4)!==Math.floor((t-.05)*4)) buzz(Math.round(6+t*6));
      if(t>=3){ endHold(); held=true; } },50); });
  ['pointerup','pointerleave','pointercancel'].forEach(ev=>homeCanvas.addEventListener(ev,()=>{ const short=holdT && performance.now()-holdStart<600; endHold();
    if(short&&!held){ homeReact(EXPRS[Math.floor(Math.random()*EXPRS.length)]); sfx('grow'); if(curTab==='play') sayTap();
      bumpStat('taps'); checkBadges(null); save(); } else if(!held && hHead) applyExpr(hHead,'smile'); }));
  homeCanvas.addEventListener('contextmenu',e=>e.preventDefault());
  homeCanvas.addEventListener('keydown',e=>{ if(e.key!=='Enter'&&e.key!==' ') return; e.preventDefault(); ensureAudio(); homeReact(EXPRS[Math.floor(Math.random()*EXPRS.length)]); sfx('grow'); });
}
// the curl: from the neck behind the head, down to the ground and round to a tail in front
function buildHomeBody(){ if(!hBody) return; const {tb,tl,tip,to}=hBody.userData;
  const pts=[[0,.22,-.18],[.12,-.14,-.3],[.5,-.3,-.28],[.9,-.3,-.05],[1.02,-.31,.32],[.78,-.33,.6],[.5,-.36,.66]].map(p=>new THREE.Vector3(...p));
  // about one game segment per unit of length, like in a patch, so stripes and spots keep their size
  const curve=new THREE.CatmullRomCurve3(pts,false,'centripetal'), S=60, len=curve.getLength(), n=1+len, sp=[], rr=[], cc=[], gs=[];
  for(let j=0;j<S;j++){ const u=j/(S-1), g=.5+u*len; sp.push(curve.getPoint(u)); rr.push(.33*(1-.55*u*u)*(1+.04*Math.cos(g*4*Math.PI))); cc.push(colorAt(g,n));
    gs.push(g); }
  tubeGeo(tb.geometry,sp,rr,cc,0,gs); tubeGeo(tl.geometry,sp,rr.map(r=>r+.035),null,0);
  const end=sp[S-1], r=rr[S-1]; tip.position.copy(end); tip.scale.setScalar(r); to.scale.setScalar(1+.035/r); tip.material.color.copy(cc[S-1]); }
// the Play tab shows the head alone; the Me tab a wider stage with the whole worm
function homeStage(me){ if(!homeR) return; const w=me?320:220, h=me?(window.innerHeight<760?210:280):200; homeR.setSize(w,h,false); hCam.aspect=w/h;
  homeCanvas.style.height=me?h+'px':'';
  // headroom above the head so the tallest hats (wizard hat, umbrella) stay in frame
  if(me){ hCam.position.set(.32,2.3,6); hCam.lookAt(.32,.42,.1); hRig.position.set(-.42,0,0); } else { hCam.position.set(0,.5,4.66); hCam.lookAt(0,.63,0);
    hRig.position.set(0,0,0); }
  hCam.updateProjectionMatrix(); hBody.visible=me; }
function homeReact(e){ if(!hHead) return; applyExpr(hHead,e); hReactT=1.4; hExprT=0; const b=hHead.userData.body;
  tween(380,(x,k)=>{ const s=1+Math.sin(k*Math.PI)*.14; b.scale.set(s,1/s,s); b.position.y=Math.sin(k*Math.PI)*.12; },()=>{ b.scale.set(1,1,1); b.position.y=0; });
    }
function renderHomeWorm(dt){ if(!homeR) return; const t=idleT;
  const sk=hHead.userData.shake||0; hHead.position.x=Math.sin(t*60)*.03*sk;
  hHead.position.y=.34+Math.sin(t*2.2)*.03; hHead.rotation.y=Math.sin(t*.8)*.28; hHead.rotation.z=Math.sin(t*1.1)*.06;
    hHead.userData.body.rotation.x=-.1+Math.sin(t*.6)*.08;
  hExprT+=dt/1000; if(hReactT>0) hReactT-=dt/1000; else if(hExprT>2.8){ hExprT=0; let e; do{ e=EXPRS[Math.floor(Math.random()*EXPRS.length)];
    }while(e===hHead.userData.expr); applyExpr(hHead,Math.random()<.3?'smile':e); }
  hBlink-=dt/1000; let bl=1; if(hBlink<0){ bl=Math.max(.08,Math.abs(hBlink+.07)/.07); if(hBlink<-.14) hBlink=1.6+Math.random()*2.5; }
  hHead.userData.face.eyes.forEach(e=>{ const s=e.userData.baseS||1; e.scale.set(s,s*(e.userData.baseY||1)*bl,s); });
  homeR.render(hScene,hCam); homeCanvas.classList.add('ready'); }

// ---------- first time you meet a mechanic ----------
const MECH={
  basics:{t:'Crawl to the burrow',d:'Swipe to crawl. The burrow only fits a worm of the exact length on its sign.',k:/E/,i:art('start',40)},
  flags:{t:'Flags',d:'Touch every flag before the burrow will let you in.',k:/C/,i:art('flag',40)},
  fruit:{t:'Peaches and mushrooms',d:'A peach makes you one longer. A mushroom makes you one shorter. Shorter worms can turn in tight spots.',k:/[+-]/,i:art('fruit',40)},
  keys:{t:'Keys and gates',d:'Pick up a key to open one wooden gate. Each key works once.',k:/[KG]/,i:art('key',40)},
  dry:{t:'Dry patches',d:'Cracked ground sinks into the soil once your tail leaves it. You only get one visit.',k:/x/,i:art('crack',40)},
  portals:{t:'Tunnels',d:'Worms dig! Crawl into a tunnel and come out of the one marked with the same flowers.',k:/[1-9]/,i:art('tunnel',40)},
  rain:{t:'Rain',d:'Step on a cloud stone to start or stop the rain. Rain grows seedlings into leaves you can cross, and fills puddles so you can\'t.',k:/[Rsw]/,i:art('rain',40)},
  snails:{t:'Snails',d:'A snail slides one tile every time you move and turns around when something blocks it. You cannot crawl through a snail, so time your moves.',k:/[<>^v]/,i:art('snail',40)},
  buttons:{t:'Flower buttons',d:'Hedges open while any part of you rests on a big flower. Keep your tail on the flower while your head slips through.',k:/[BH]/,i:art('flowerbtn',40)},
  beetles:{t:'Beetles',d:'Bump into a beetle to push it one tile ahead. Beetles only move onto grass, flowers, dry patches and leaves, where they slide. A beetle resting on a flower holds the hedges open for you.',k:/O/,i:art('beetle',40)},
  leaves:{t:'Wet leaves',d:'Dewy leaves are slippery. Crawl onto one and you slide along until you reach dry grass or bump into something.',k:/i/,i:art('wetleaf',40)},
  pollen:{t:'Pollen and petal gates',d:'Crawl over a flower to get dusted in its pollen. Petal gates only open for a worm wearing their colour, and the next flower you visit swaps your colour.',k:/[PYUpyu]/,i:art('pollenY',40)},
  soil:{t:'Soft soil',d:'Worms love loose earth! On soft soil you burrow under, so you can cross your own body there. Just never fold back onto yourself.',k:/#/,i:art('soil',40)},
  turn:{t:'Turnaround mushrooms',d:'Nibble a twirl-cap and you turn around: your tail becomes your head, and off you crawl the other way. Each one works once.',k:/T/,i:art('turnshroom',40)},
  dig:{t:'Dirt mounds',d:'Loose earth you can dig through. Crawl into a mound and it turns to grass, but digging tires you out: you come out one segment shorter. You need three segments to dig.',k:/D/,i:art('dirt',40)},
  moles:{t:'Moles',d:'A mole pops out of its hill every other move. While it\'s up you can\'t crawl in, so watch its rhythm and time your way past.',k:/[MN]/,i:art('mole',40)},
  rivers:{t:'Rivers and bridges',d:'Water blocks the way. Bridges only go along their planks, and a crank swings every bridge you are not standing on.',k:/[~=|L]/,i:art('bridge',40)},
};
let seenMech=store.json('squirm-seen')||{};
let introDone=null;
function newMechanics(){ const m=L.map.join(''); return Object.keys(MECH).filter(k=>!seenMech[k]&&MECH[k].k.test(m)); }
// one card per mechanic: a big bobbing sticker, its name and what it does; Next pages through, the last says Let's go
let introList=[], introI=0;
const INTRO_TINT=['--tint-leaf','--tint-honey','--tint-berry'];
// the card's picture: the real board pieces, turning slowly on their own (the sticker in a tile if that fails). They're
// drawn live into a small render target and copied to the card's canvas (flipped by CSS, as WebGL rows run bottom up).
const MECH_PIECES={basics:['E'],flags:['C'],fruit:['+','-'],keys:['K','G'],dry:['x'],portals:['1'],rain:['R','s'],snails:['>'],
  buttons:['B','H'],beetles:['O'],leaves:['i'],pollen:['P','p'],soil:['#'],turn:['T'],dig:['D'],moles:['M'],rivers:['=','L']};
const SPIN_PX=320;
let spin=null;
function spinBuild(k){ spinDrop(); const pcs=MECH_PIECES[k]; if(!pcs||!state) return false;
  const sc=new THREE.Scene(), pivot=new THREE.Group(), grp=new THREE.Group(), f0=flowTiles.length, p0=polItems.length, m0=moleItems.length;
  sc.add(new THREE.HemisphereLight(0xfffaf0,0xb7d79a,.38), new THREE.AmbientLight(0xfff4e2,.2));
  const sun=new THREE.DirectionalLight(0xfff1dc,.55); sun.position.set(-4,10,5); sc.add(sun, pivot); pivot.add(grp);
  try{ const at=pcs.map((ch,x)=>wp(x,0));
    pcs.forEach((ch,x)=>{ const tile=makeTile(x,0,ch==='>'||ch==='O'?'.':ch), item=makeItem(x,0,ch); [tile,item].forEach(o=>o&&grp.add(o));
      if(ch==='>'){ const sn=makeSnail(); sn.userData.inner.scale.setScalar(1); sn.children[0].scale.setScalar(1.4); sn.position.copy(at[x]); sn.rotation.y=Math.PI/2; grp.add(sn); }
      if(ch==='O'){ const bt=makeBeetle(); bt.position.copy(at[x]); bt.rotation.y=.4; beetleFace(bt,'idle'); grp.add(bt); }
      // a dirt mound rises out of the bed's soil, so it gets a square of soil under it; a mole is shown up
      if(ch===DIG){ const so=new THREE.Mesh(slab(1.1,1.1,.14,.14,.04),m('soil')); so.position.copy(at[x]).setY(-.29); grp.add(so); }
      if(item&&item.userData.moleG){ const u=item.userData.moleG.userData; u.want=u.v=1; setMole(u,1); } });
    // the pivot sits in the middle of the pieces, so they turn round their own centre
    const mid=at.reduce((v,p)=>v.add(p),new THREE.Vector3()).multiplyScalar(1/at.length); grp.position.set(-mid.x,0,-mid.z);
    // the camera looks down from the patch's angle, as far back as the pieces need to fit at any turn, tall ones included
    pivot.updateMatrixWorld(true); const box=new THREE.Box3().setFromObject(pivot);
    const r=Math.max(Math.hypot(box.min.x,box.min.z),Math.hypot(box.max.x,box.max.z),Math.hypot(box.min.x,box.max.z),Math.hypot(box.max.x,box.min.z));
    const c=new THREE.Vector3(0,(box.min.y+box.max.y)/2,0), rad=Math.hypot(r,(box.max.y-box.min.y)/2);
    const cam=new THREE.PerspectiveCamera(28,1,.1,50), dir=new THREE.Vector3(0,.8,.75).normalize();
    cam.position.copy(c).addScaledVector(dir,rad/Math.sin(14*Math.PI/180)*.92); cam.lookAt(c);
    spin={k,sc,cam,pivot,grp,rt:new THREE.WebGLRenderTarget(SPIN_PX,SPIN_PX),px:new Uint8Array(SPIN_PX*SPIN_PX*4),acc:1,cv:null}; }
  catch(e){ disposeTree(grp); spin=null; }
  flowTiles.length=f0; polItems.length=p0; moleItems.length=m0; return !!spin; }
function spinDrop(){ if(!spin) return; disposeTree(spin.grp); spin.rt.dispose(); spin=null; }
function spinDraw(){ const cv=spin.cv||(spin.cv=$('introSpin')); if(!cv) return;
  const old=renderer.getRenderTarget(), cc=new THREE.Color(); renderer.getClearColor(cc); const ca=renderer.getClearAlpha();
  renderer.setRenderTarget(spin.rt); renderer.setClearColor(0x000000,0); renderer.clear(); renderer.render(spin.sc,spin.cam);
  renderer.readRenderTargetPixels(spin.rt,0,0,SPIN_PX,SPIN_PX,spin.px); renderer.setRenderTarget(old); renderer.setClearColor(cc,ca);
  cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(spin.px.buffer),SPIN_PX,SPIN_PX),0,0); }
// from frame: about a turn every 14 s, drawn at up to 30 fps; held still under reduced motion; freed once the card closes
function spinTick(dt){ if(!spin) return; if(!isOpen('introOv')){ spinDrop(); return; }
  if(reduceMotion&&spin.acc<0) return; spin.pivot.rotation.y+=reduceMotion?0:dt*.45; spin.acc+=dt;
  if(spin.acc<1/30) return; spin.acc=reduceMotion?-1:0; try{ spinDraw(); }catch(e){ spinDrop(); } }
function renderIntro(anim){ const k=introList[introI], n=introList.length, b=$('introBody'), live=spinBuild(k);
  b.innerHTML=`<p class="label">${n===1?'Something new':`New in this patch · ${introI+1} of ${n}`}</p>`
    +(live?`<canvas class="intro-spin" id="introSpin" width="${SPIN_PX}" height="${SPIN_PX}" aria-hidden="true"></canvas>`
      :`<div class="intro-art" style="--tint:var(${INTRO_TINT[(Object.keys(MECH).indexOf(k))%3]})"><span class="ia">${MECH[k].i.replace('width="40" height="40"','width="64" height="64"').replace(/stroke-width="[\d.]+"/,'stroke-width="1.5"')}</span><i></i><i></i><i></i></div>`)
    +`<h2 id="introTitle">${MECH[k].t}</h2><p class="desc">${MECH[k].d}</p>`;
  $('introDots').innerHTML=n>1?introList.map((x,i)=>`<i class="${i===introI?'on':''}"></i>`).join(''):'';
  $('introOk').textContent=introI<n-1?'Next':"Let's go!";
  if(anim&&!reduceMotion) animOnce(b,'swap'); }
function showIntro(list,done){ introList=list; introI=0; renderIntro(false);
  list.forEach(k=>seenMech[k]=1); store.set('squirm-seen',JSON.stringify(seenMech));
  introDone=done; show('introOv'); pushLayer('intro'); sfx('ready'); }
function introNext(){ if(introI<introList.length-1){ introI++; renderIntro(true); sfx('ready'); } else closeIntro(false); }
// ---------- the worm talks ----------
// a speech bubble that follows the worm's head during play: little reactions and hints
let gSayT=0;
function wormSays(t,ms=2000){ const el=$('wormSayG'); if(!state||anyOverlay()||photoOn) return; el.textContent=t; el.hidden=false; gSayT=ms/1000; placeSay();
  animOnce(el,'say'); }
function placeSay(){ const el=$('wormSayG'), h=segMeshes[0]; if(el.hidden) return;
  if(!h||anyOverlay()||photoOn||document.body.classList.contains('at-home')){ el.hidden=true; gSayT=0; return; }
  const v=h.position.clone(); v.y+=.45; v.project(camera); const W=window.innerWidth, H=window.innerHeight, x=(v.x+1)/2*W, y=(1-v.y)/2*H;
  const w=el.offsetWidth, left=x+30+w>W-8; el.classList.toggle('left',left);
  el.style.transform=`translate(${Math.round(Math.max(8,left?x-30-w:x+30))}px,${Math.round(Math.max(8,y-el.offsetHeight/2))}px)`; }
const SAY={ '+':['Yum!','Peachy!','Nom nom!'], '-':['Whoa, smaller!','Shrinking!'], C:['Got it!','A flag!','Tagged!'], K:['A key!','Ooh, shiny!'], G:['Open sesame!'], D:['Dig dig dig!','Scrunch!','Earthy!'], T:['Wheee, other way!','Tail first? Head first!','All turned around!'], pollen:['Achoo!','Tickles!','So fluffy!','Pretty colour!'] };
let sayN=0;
let sayLast=-99;
const sayFor=k=>{ const a=SAY[k]; if(!a||idleT-sayLast<40||Math.random()>.25) return null; sayLast=idleT; return a[sayN++%a.length]; };
function closeIntro(fromBack){ hide('introOv'); if(!fromBack) popLayer('intro'); const d=introDone; introDone=null; if(d) d(); }
$('introOk').onclick=introNext;

// ---------- first-time tutorial ----------
function maybeTutorial(){ if(store.get('squirm-tutorial')==='1'||mode!=='garden'||li!==0||history.length) return false; $('tutorial').classList.add('show');
  return true; }
function dismissTutorial(){ const t=$('tutorial'); if(!t.classList.contains('show')) return; t.classList.remove('show'); store.set('squirm-tutorial','1'); }

// ---------- levels: starting a patch, and the garden map ----------
function loadLevel(i,withHint=true){ if(i!==li) noteQuit(); mode='garden'; li=i; startLevel(LEVELS[i],withHint); store.set('squirm-current-name',LEVELS[i].name); }
let nudged=false, playT=0;
const playTime=()=>{ const s=Math.round(playT); return s<60?`${s}s`:`${Math.floor(s/60)}m ${String(s%60).padStart(2,'0')}s`; };
let pollensHere=new Set();
// The home screen's backdrop: just the garden (trees, bushes, flowers, critters) round an empty clearing, with no patch,
// board or worm. A patch is only built when one is played; heading home swaps back to this (the resume slot keeps play).
const HOME_DEF={name:'Home',home:true,hint:'',par:1,exitLen:2,seed:7,worm:[[1,2],[0,2]],map:['.....','.....','....E','.....','.....']};
function homeBackdrop(){ if(L&&L.home) return; L=HOME_DEF; state=initState(L); history=[]; queue.length=0; slideSteps.length=0; clearHint();
  $('wormSayG').hidden=true; buildBoard(); board.visible=fx.visible=wormG.visible=false; fitCamera(); }
function startLevel(def,withHint=true){ board.visible=fx.visible=true; wardSnap(); nudged=false; playT=0; pollensHere=new Set(); turnsHere=0; resetHere(true);
  L=def; state=initState(L); history=[]; queue.length=0; slideSteps.length=0; wasReady=false; hintsUsed=0; undosHere=0; clearHint(); $('wormSayG').hidden=true;
    gSayT=0;
  $('raceBar').hidden=mode!=='race'; buildBoard(); snapWorm(); fitCamera(); updateHUD(true); hudIntro(); lastMoveT=idleT;
  const resumed=tryResume(); if(!resumed) clearResume();
  introAnim();
  if(resumed) toast('Picking up where you left off.',2400);
  else if(withHint){ const nm=newMechanics();
    if(nm.length) setTimeout(()=>{ if(!$('homeOv').classList.contains('show')) showIntro(nm,()=>maybeTutorial()); },reduceMotion?0:900); else maybeTutorial(); }
  $('skipBtn').hidden = mode!=='endless' || !!L.daily;
}
function introAnim(){ if(reduceMotion) return;
  const items=[...snailMeshes,...beetleMeshes].map(s=>({o:s,d:.3,y0:s.position.y})); [...snailMeshes,...beetleMeshes].forEach(s=>s.scale.setScalar(.01));
    for(let y=0;y<state.h;y++) for(let x=0;x<state.w;x++){ const c=cells[y][x];
    [c.tile,c.item].forEach((o,j)=>{ if(o){ items.push({o,d:(x+y)*.035+j*.08,y0:o.position.y}); o.scale.setScalar(.01); } }); }
  const worm=segMeshes.slice(); worm.forEach(s=>s.scale.setScalar(.01)); wormG.visible=false;
  const total=.55+(state.w+state.h)*.035+.35; animating++;
  const back=t=>{ const c1=1.70158, c3=c1+1; return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2); };
  tween(total*1000,(e,k)=>{ const tt=k*total;
    items.forEach(it=>{ const t=Math.max(0,Math.min(1,(tt-it.d)/.4)); it.o.scale.setScalar(Math.max(.01,back(t))); it.o.position.y=it.y0-(1-t)*.5; });
    const wt=Math.max(0,Math.min(1,(tt-(total-.45))/.4)); wormG.visible=wt>0; worm.forEach(s=>s.scale.setScalar(Math.max(.01,back(wt)))); },
    ()=>{ items.forEach(it=>{ it.o.scale.setScalar(1); it.o.position.y=it.y0; }); worm.forEach(s=>s.scale.setScalar(1)); wormG.visible=true; animating--;
      if(queue.length) tryMove(queue.shift()); });
}
const CHAPTERS=CHAPTER_NAMES.map((name,k)=>({name,from:k*10,to:Math.min(LEVELS.length-1,k*10+9)}));
const THUMB_COL={'T':'#6FCFC0','O':'#7C8CF0','B':'#F7A8C4','H':'#4E8F40','i':'#8EE0B4','<':'#C9A0E6','>':'#C9A0E6','^':'#C9A0E6','v':'#C9A0E6','.':'#B9E49E','x':'#EBD59C','~':'#8CCFEA','=':'#D9A56E','|':'#D9A56E','E':'#3A2A22','C':'#F27DA2','K':'#F7C64F','G':'#C88A55','+':'#FFA27C','-':'#B79CF2','R':'#C9D6EA','w':'#9ED6EF','s':'#7CC95F','L':'#B98352','P':'#FF7A6B','Y':'#FFC63A','U':'#63A9F2','p':'#FFC6BC','y':'#FFE9A6','u':'#C4E2FF','#':'#C99063','D':'#A9774F','M':'#8A6A55','N':'#C9A88E'};
function drawThumb(cv,lv){ const g=cv.getContext('2d'); const h=lv.map.length, w=Math.max(...lv.map.map(r=>r.length));
  const s=Math.floor(80/Math.max(w,h)), ox=(88-w*s)/2, oy=(88-h*s)/2;
  g.fillStyle='#9A6A4C'; g.fillRect(0,0,88,88);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const c=lv.map[y][x]||' '; if(c===' ') continue; g.fillStyle=THUMB_COL[c]||(c>='1'&&c<='9'?'#7FCFEA':'#B9E49E');
    g.fillRect(ox+x*s+1,oy+y*s+1,s-2,s-2); }
  g.fillStyle='#FF8FAF'; lv.worm.forEach(p=>{ g.fillRect(ox+p[0]*s+2,oy+p[1]*s+2,s-4,s-4); }); }
// the garden map: one little scene per chapter, its patches stepping stones along a winding path
const SCENE_COL=['#CFEFB8','#FFD9C2','#E2D6FA','#FFE9A8','#CBE7F7','#FBD3E0','#D3EFD0','#F3DCC4','#CFE1F8','#F8D8EA','#D9F2C9','#FFD6DE','#C9EEDF','#FFE0C2','#FFF0A8','#D9DEFC','#E8F2C0','#F9D2BE','#FDE0EA','#EED9C4','#DCEFD6','#E6EDC8','#D8D6F2','#F7DCC6','#D3F2EC','#F3E3F7','#D9ECFA','#ECEBC6','#F0DCC8','#DCEDC4','#DCD6F0','#EBD8BE','#D2EBDD','#E8D2DC',
  '#D2E3F5','#FFE6A3','#DDD3EE','#CDEFE3','#FAD6E4'];
const SCENE_DECO=[['sprout','flag'],['peach','mushroom'],['wheat','crack'],['key','sunflower'],['tunnel','sprout'],['drop','rain'],['bridge','drop'],['blossom','butterfly'],['tree','bee'],['daisy','leaf'],['snail','leaf'],['blossom','hedge'],['wetleaf','drop'],['balloon','bowtie'],['sunflower','stars'],['beetle','daisy'],['snail','beetle'],['moon','wheat'],['pollenY','butterfly'],['soil','sprout'],['pollenU','soil'],['tree','flag'],['moon','owl'],['lantern','house'],['turnshroom','mushroom'],['turnshroom','dizzy'],['hat-boat','rain'],['hat-apple','key'],['trowel','sprout'],['mole-peek','daisy'],['roots','tunnel'],['boots','rain'],['mole-peek','snail'],['roots','lantern'],
  ['umbrella','basket'],['hive','honeypot'],['door','map'],['slipleaf','acorn'],['bouquet','bloom']];
// a few pebble outlines so the stepping stones don't all look stamped from one mould
const STONES=['48% 52% 46% 54% / 56% 50% 50% 44%','54% 46% 52% 48% / 48% 56% 44% 52%','46% 54% 50% 50% / 52% 46% 54% 48%','52% 48% 56% 44% / 50% 54% 46% 50%','50% 50% 44% 56% / 46% 52% 48% 54%'];
const LOCK_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M8 10.5V8.2a4 4 0 0 1 8 0v2.3"/><rect x="5" y="10.5" width="14" height="10" rx="3"/><path d="M12 14.6v2.2"/></svg>';
let picked=-1;
function renderLevelList(){
  const g=$('lvGrid'); g.innerHTML=''; const stars=i=>progress.stars[LEVELS[i].name]||0;
  $('chStrip').innerHTML=CHAPTERS.map((ch,k)=>{ const n=ch.to-ch.from+1, open=isUnlocked(ch.from), rw=chapterReward(k); let c=0; for(let i=ch.from;i<=ch.to;i++) if(isCleared(i)) c++;
    // once every patch is grown the ring fills with stars instead; the badge counts patches below 3 stars, a star when none are
    let s=0, shine=0; for(let i=ch.from;i<=ch.to;i++){ s+=stars(i); if(isCleared(i)&&stars(i)<3) shine++; }
    const badge=c===n&&!shine?`<span class="shine perfect">${STAR(true,0).replace('width="44" height="44"','width="13" height="13"')}</span>`:shine?`<span class="shine">${shine}</span>`:'';
    return `<button class="ch-chip ${c===n?'done':''} ${open?'':'locked'}" role="tab" data-k="${k}" aria-label="Chapter ${k+1}, ${ch.name}, ${c} of ${n} grown, ${s} of ${n*3} stars${shine?`, ${shine} to shine`:''}"><span class="ring" style="--p:${(100*c/n).toFixed(1)}%;--s:${(100*s/(n*3)).toFixed(1)}%">${badge}<span class="emb">${open&&rw?rw.art(28):art(open?'sprout':'lock',open?24:20)}</span></span>${k+1}</button>`; }).join('');
  // Shine: the next cleared patch below 3 stars, from the chapter in view on
  const toShine=shineable(), sb=$('shineBtn'); sb.hidden=!toShine.length;
  sb.innerHTML=`${STAR(true,0).replace('width="44" height="44"','width="16" height="16"')}Shine ${toShine.length}`;
  sb.setAttribute('aria-label',`${toShine.length} ${toShine.length===1?'patch':'patches'} to shine up to 3 stars. Show the next one`);
  sb.onclick=()=>{ const t=shineable(); if(!t.length) return; const from=picked>=0?picked+1:CHAPTERS[+(($('chStrip').querySelector('.ch-chip.on')||{dataset:{k:0}}).dataset.k)].from;
    const i=t.find(x=>x>=from)??t[0], n=g.querySelector(`.node[data-i="${i}"]`);
    if(n) n.scrollIntoView({block:'center',behavior:reduceMotion?'auto':'smooth'}); pickPatch(i,true); };
  qa($('chStrip'),'.ch-chip').forEach(b=>b.onclick=()=>{ const sc=g.querySelector(`.scene[data-k="${b.dataset.k}"]`); if(!sc) return;
    g.scrollTo({top:g.scrollTop+sc.getBoundingClientRect().top-g.getBoundingClientRect().top-2,behavior:reduceMotion?'auto':'smooth'});
      markChapter(+b.dataset.k); settle(b.querySelector('.ring')); });
  const RH=96, TOP=56; let shownLocked=false;
  CHAPTERS.forEach((ch,k)=>{ const n=ch.to-ch.from+1, open=isUnlocked(ch.from); let cs=0, allDone=true, fresh=ch.from>0&&open;
    for(let i=ch.from;i<=ch.to;i++){ cs+=stars(i); if(!isCleared(i)) allDone=false; else fresh=false; }
    const rw=chapterReward(k), sc=document.createElement('section'); sc.className='scene'+(open?'':' later'); sc.dataset.k=k;
      sc.style.setProperty('--scene',SCENE_COL[k%SCENE_COL.length]);
    const sub=!open?(shownLocked?'Locked':`Finish ${CHAPTERS[k-1].name} to open`):allDone?(rw?`${rw.name} earned`:'All done'):(rw?`Reward: ${rw.name.toLowerCase()}`:`${n} patches`);
    sc.innerHTML=`<div class="ch-banner"><span class="emb" aria-hidden="true">${!open?art('lock',28):rw?rw.art(34):art('sprout',30)}</span><span class="tt"><b>${ch.name}${fresh?' <small class="new">New</small>':''}</b><small>${sub}</small></span><span class="cnt">${allDone?`<span class="done" aria-label="Finished">${UI_ICON.check}</span>`:''}${open?STAR(true,0).replace('width="44" height="44"','width="18" height="18"')+`${cs}/${n*3}`:''}</span></div>`;
    g.appendChild(sc);
    // a chapter you can't reach yet is just its banner and a row of dots
    if(!open){ shownLocked=true; sc.insertAdjacentHTML('beforeend',`<div class="peek" aria-hidden="true">${'<i></i>'.repeat(n)}</div>`); return; }
    const tr=document.createElement('div'); tr.className='trail'; const H=TOP+(n-1)*RH+56; tr.style.height=H+'px'; sc.appendChild(tr);
    const pts=[]; for(let j=0;j<n;j++) pts.push([50+28*Math.sin(j*1.05+k*1.7),TOP+j*RH]);
    const pathTo=last=>pts.slice(0,last+1).map((p,j)=>j?`C${pts[j-1][0]},${pts[j-1][1]+RH/2} ${p[0]},${p[1]-RH/2} ${p[0]},${p[1]}`:`M${p[0]},${p[1]}`).join(' ');
    let walked=-1; for(let j=0;j<n;j++) if(isUnlocked(ch.from+j)) walked=j;
    tr.innerHTML=`<svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><path class="road" d="${pathTo(n-1)}"/><path class="edge" d="${pathTo(n-1)}"/>${walked>0?`<path class="walked" d="${pathTo(walked)}"/>`:''}</svg>`;
    // a few garden bits near the edges, away from the path
    const deco=SCENE_DECO[k%SCENE_DECO.length];
      [1,4,7].forEach((j,q)=>{ const x=pts[j][0]; const d=document.createElement('span'); d.className='deco'; d.innerHTML=art(deco[q%2],26);
      d.style.left=(x<50?88:12)+'%'; d.style.top=(pts[j][1]+RH/2)+'px'; d.style.setProperty('--r',((j*37+k*11)%40-20)+'deg'); tr.appendChild(d); });
    for(let j=0;j<n;j++){ const i=ch.from+j, lv=LEVELS[i], st=stars(i), best=progress.best[lv.name], locked=!isUnlocked(i), [x,y]=pts[j];
      const b=document.createElement('button'); b.className='node'+(i===li?' cur':'')+(locked?' locked':isCleared(i)?' done':'')+(st===3?' gold':'');
        b.dataset.i=i;
      b.style.left=x+'%'; b.style.top=y+'px';
      b.setAttribute('aria-label',`Patch ${i+1}, ${lv.name}`+(locked?', locked':`, ${st} ${st===1?'star':'stars'}${best?`, best ${best}`:''}, par ${lv.par}`));
      b.style.setProperty('--shape',STONES[(i*7+3)%STONES.length]);
      b.innerHTML=(locked?LOCK_SVG:`${i+1}`)+(locked?'':`<em class="mini" aria-hidden="true">${[0,1,2].map(q=>`<i class="${q<st?'on':''}"></i>`).join('')}</em>`);
      // first tap picks the stone and shows its card; tapping it again (or Play) opens it
      b.onclick=()=>{ if(locked){ nope(b,`Finish patch ${i} first, then this one opens.`,2200); return; }
        if(picked===i){ playPicked(); return; } pickPatch(i,true); };
      tr.appendChild(b); } });
  // the end of the map: what's next once it's all grown, or a note that more is on the way
  const end=document.createElement('div'); end.className='map-end';
  end.innerHTML=allCleared()?`<span class="emb" aria-hidden="true">${art('crown',30)}</span><b>The whole garden is grown!</b><small>More patches are growing and will show up here by themselves.</small><button class="btn primary">What's next?</button>`
    :`<span aria-hidden="true">${art('sprout',30)}</span><b>More patches are growing</b><small>New ones will show up here by themselves when they're ready.</small>`;
  const eb=end.querySelector('button'); if(eb) eb.onclick=()=>showFinale(true); g.appendChild(end);
  pickPatch(isUnlocked(li)?li:0,false);
  setTimeout(()=>{ const c=g.querySelector('.node.sel'); if(c) c.scrollIntoView({block:'center'}); spyChapter(); },30);
}
// the chip of the chapter in view lights up, and the strip keeps it on screen
function markChapter(k){ qa($('chStrip'),'.ch-chip').forEach(b=>{ const on=+b.dataset.k===k; b.classList.toggle('on',on); b.setAttribute('aria-selected',String(on));
  if(on){ const st=$('chStrip'), l=b.offsetLeft-st.offsetLeft, want=l-(st.clientWidth-b.offsetWidth)/2;
    if(Math.abs(st.scrollLeft-want)>20) st.scrollTo({left:want,behavior:reduceMotion?'auto':'smooth'}); } }); }
let spyQ=false;
function spyChapter(){ const g=$('lvGrid'), top=g.getBoundingClientRect().top+60; let k=0;
  qa(g,'.scene').forEach(sc=>{ if(sc.getBoundingClientRect().top<=top) k=+sc.dataset.k; }); markChapter(k); }
$('lvGrid').addEventListener('scroll',()=>{ if(spyQ) return; spyQ=true; requestAnimationFrame(()=>{ spyQ=false; spyChapter(); }); },{passive:true});
function pickPatch(i,anim){ picked=i; const lv=LEVELS[i], st=progress.stars[lv.name]||0, best=progress.best[lv.name], ch=CHAPTERS.find(c=>i>=c.from&&i<=c.to);
  document.querySelectorAll('#lvGrid .node').forEach(n=>n.classList.toggle('sel',+n.dataset.i===i));
  const p=$('lvPick'); p.innerHTML=`<canvas class="thumb" width="88" height="88" aria-hidden="true"></canvas><span class="pt"><b>${i+1}. ${lv.name}</b><small><em class="mini" aria-hidden="true">${[0,1,2].map(q=>`<i class="${q<st?'on':''}"></i>`).join('')}</em>${best?`best ${best} · par ${lv.par}`:`par ${lv.par}`}</small>${best&&st<3?`<small class="tip">${best<=lv.par?'Finish without a hint for 3 stars':`Finish in ${lv.par} moves or fewer for 3 stars`}</small>`:''}<small>${ch?ch.name:''}<span class="mechs" aria-hidden="true">${Object.keys(MECH).filter(k=>k!=='basics'&&MECH[k].k.test(lv.map.join(''))).map(k=>MECH[k].i.replace(/width="40" height="40"/,'width="21" height="21"').replace(/stroke-width="[\d.]+"/,'stroke-width="2.2"')).join('')}</span></small></span><button class="go" aria-label="Play patch ${i+1}"><svg width="26" height="26" viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg></button>`;
  drawThumb(p.querySelector('canvas'),lv); p.querySelector('.go').onclick=playPicked;
  if(anim){ settle(document.querySelector('#lvGrid .node.sel')); animOnce(p,'swap'); } }
function playPicked(){ if(picked<0) return; const i=picked; gateCheck(i,()=>{ hideAll(); loadLevel(i); enterGame(); }); }

// ---------- camera: tilted 3/4 view; the board sits between the header and the buttons ----------
const PITCH=56*Math.PI/180, TILT=0;
function camDir(yawDeg){ const y=yawDeg*Math.PI/180; return new THREE.Vector3(Math.sin(y)*Math.cos(PITCH),Math.sin(PITCH),Math.cos(y)*Math.cos(PITCH)); }
let camYaw=TILT; const basePos=new THREE.Vector3(), camOff=new THREE.Vector3(), camTgt=new THREE.Vector3();
function boardCorners(){ const pts=[];
  for(let y=0;y<state.h;y++) for(let x=0;x<state.w;x++){ if(state.grid[y][x]===' ') continue;
    for(const [ox,oz] of [[-1.3,-1.3],[1.3,-1.3],[-1.3,1.3],[1.3,1.3]]) for(const yy of [-.35,.9]) pts.push(wp(x+ox,y+oz,yy)); }
  return pts; }
function measure(yaw,d,pts,W,H){ camera.clearViewOffset(); camera.aspect=W/H; camera.updateProjectionMatrix();
  camera.position.copy(camDir(yaw)).multiplyScalar(d); camera.lookAt(0,0,0); camera.updateMatrixWorld();
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; const v=new THREE.Vector3();
  for(const p of pts){ v.copy(p).project(camera); const px=(v.x+1)/2*W, py=(1-v.y)/2*H; x0=Math.min(x0,px); x1=Math.max(x1,px); y0=Math.min(y0,py);
    y1=Math.max(y1,py); }
  return {x0,x1,y0,y1}; }
function fitFor(yaw,pts,W,H,availW,availH){ let lo=2, hi=120;
  for(let i=0;i<28;i++){ const mid=(lo+hi)/2, b=measure(yaw,mid,pts,W,H); if(b.x1-b.x0<=availW && b.y1-b.y0<=availH) hi=mid; else lo=mid; }
  return hi; }
// frame the board between the HUD's header and nav, or between `frame.top` and `frame.bot` (photo mode)
function fitCamera(refit,frame){
  const W=window.innerWidth, H=window.innerHeight; renderer.setSize(W,H,false);
  if(!state) return;
  if(!frame&&photoOn) frame=photoFrame();
  const top=frame?frame.top:document.querySelector('header').getBoundingClientRect().bottom+6;
  const bot=frame?frame.bot:document.querySelector('nav').getBoundingClientRect().top-6;
  const availW=W-16, availH=Math.max(120,bot-top); const pts=boardCorners();
  if(refit!==false){ const a=fitFor(TILT,pts,W,H,availW,availH), b=fitFor(90+TILT,pts,W,H,availW,availH); camYaw = b<a*0.95 ? 90+TILT : TILT; }
  const d=fitFor(camYaw,pts,W,H,availW,availH); const bb=measure(camYaw,d,pts,W,H);
  basePos.copy(camera.position);
  const offX=(bb.x0+bb.x1)/2-W/2, offY=(bb.y0+bb.y1)/2-(top+bot)/2;
  camera.setViewOffset(W,H,offX,offY,W,H); camera.updateProjectionMatrix();
  for(const row of cells) for(const c of row) if(c.item) faceCamera(c.item);
  if(refit!==false) placeTrees();
}
// move the camera to a new framing over a moment instead of jumping (basePos is where the frame loop puts it)
function glideCamera(frame){ const W=window.innerWidth, H=window.innerHeight, p0=basePos.clone(), v=camera.view, o0=v&&v.enabled?[v.offsetX,v.offsetY]:[0,0];
  fitCamera(false,frame); if(reduceMotion){ camLook.set(0,0,0); return; } const p1=basePos.clone(), o1=[camera.view.offsetX,camera.view.offsetY];
    basePos.copy(p0);
  const l0=camLook.clone();
    tween(700,(e,k)=>{ const t=ease(k); basePos.lerpVectors(p0,p1,t); camLook.copy(l0).multiplyScalar(1-t); camera.position.copy(basePos); camera.lookAt(camLook); camera.setViewOffset(W,H,o0[0]+(o1[0]-o0[0])*t,o0[1]+(o1[1]-o0[1])*t,W,H); camera.updateProjectionMatrix(); });
    }
let resizeQueued=false;
window.addEventListener('resize',()=>{ if(resizeQueued) return; resizeQueued=true; requestAnimationFrame(()=>{ resizeQueued=false; fitCamera(); }); });

// ---------- input ----------
function screenVec(d){
  const h=state.segs[0]; const a=wp(h[0],h[1]).project(camera), b=wp(h[0]+d[0],h[1]+d[1]).project(camera);
  return new THREE.Vector2((b.x-a.x)*window.innerWidth,-(b.y-a.y)*window.innerHeight).normalize();
}
function dirFromScreen(dx,dy){
  const s=new THREE.Vector2(dx,dy).normalize(); let best=null,bd=-2;
  for(const k of ['N','S','W','E']){ const dd=screenVec(DIRS[k]).dot(s); if(dd>bd){bd=dd;best=k;} } return best;
}
// every press of a button or HUD tile plays one 'tap' with one light haptic, or the sfx named in its data-sfx
// ('none' when its handler picks the sound itself, maybe later). If the handler already played a sound or
// buzzed during this click, the press adds nothing, so no action ever sounds twice. The element is found in the
// capture phase, because some handlers re-render the very button that was pressed.
let pressEl=null;
document.addEventListener('click',e=>{ pressEl=e.target.closest?e.target.closest('button,[role=button]:not(canvas)'):null; fbNow.s=fbNow.b=false; },true);
document.addEventListener('click',()=>{ const el=pressEl; pressEl=null; if(!el||el.disabled) return; const k=el.dataset.sfx||'tap';
  if(k==='none'||fbNow.s||!SFX[k]) return; try{ SFX[k](); }catch(e){} if(!fbNow.b) buzz(HAPTIC[k]); });
const SWIPE=22, TAP=10; let gest=null;
const ignoreTarget=t=>t.closest && t.closest('button,.ov,.home,.dialog');
document.addEventListener('pointerdown',e=>{ ensureAudio(); if(e.button>0||ignoreTarget(e.target)) return;
  gest={x:e.clientX,y:e.clientY,id:e.pointerId,fired:false,onBoard:!e.target.closest('header,nav,#toast')}; },{passive:true});
// one swipe is one move; keep the finger down and every further stretch of drag is another move
const CHAIN=48;
document.addEventListener('pointermove',e=>{ if(!gest||e.pointerId!==gest.id) return;
  const dx=e.clientX-gest.x, dy=e.clientY-gest.y;
  if(Math.hypot(dx,dy)>=(gest.fired?CHAIN:SWIPE)){ gest.fired=true; gest.x=e.clientX; gest.y=e.clientY; tryMove(dirFromScreen(dx,dy)); } },{passive:true});
document.addEventListener('pointerup',e=>{ if(!gest||e.pointerId!==gest.id) return; ensureAudio();
  const dx=e.clientX-gest.x, dy=e.clientY-gest.y, dist=Math.hypot(dx,dy);
  if(!gest.fired){ if(dist>=TAP) tryMove(dirFromScreen(dx,dy)); else if(gest.onBoard) tapMove(e); }
  gest=null; },{passive:true});
document.addEventListener('pointercancel',()=>{ gest=null; });
document.addEventListener('touchmove',e=>{ if(!e.target.closest('.list,.home,.dialog')) e.preventDefault(); },{passive:false});
document.addEventListener('gesturestart',e=>e.preventDefault());
const ray=new THREE.Raycaster(); const plane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
// taps in quick succession (each within 1.5 s) make a run; the longest run is kept for the Tickle monster badge
let pokeRun=0, pokeT=0;
function wormEmote(){ const h=segMeshes[0]; if(!h||animating||state.status!=='play') return; bumpStat('taps');
  const now=performance.now(); pokeRun=now-pokeT<1500?pokeRun+1:1; pokeT=now; if(pokeRun>(progress.stats.pokeRun||0)) progress.stats.pokeRun=pokeRun;
  if(pokeRun===8) wormSays('Hey! That tickles!',1600); else if(pokeRun===15) wormSays('Hee hee hee! Okay, you win!',2200);
  checkBadges(null); save();
  react(EXPRS[Math.floor(Math.random()*EXPRS.length)],1200); lastMoveT=idleT;
  sfx('tap'); tone(660+Math.random()*300,.18,{type:'sine',vol:.08,slide:1.4}); buzz(10); const b=h.userData.body;
  if(!reduceMotion) tween(420,(e,k)=>{ const s=1+Math.sin(k*Math.PI)*.16; b.scale.set(s,1/s,s); b.rotation.z=Math.sin(k*Math.PI*3)*.25*(1-k); },()=>{ b.scale.set(1,1,1); b.rotation.z=0; });
    }
function tapMove(e){
  const ndc=new THREE.Vector2((e.clientX/window.innerWidth)*2-1,-(e.clientY/window.innerHeight)*2+1); camera.updateMatrixWorld();
  ray.setFromCamera(ndc,camera); const p=new THREE.Vector3(); if(!ray.ray.intersectPlane(plane,p)) return; const h=state.segs[0];
  const gx=Math.round(p.x+(state.w-1)/2), gy=Math.round(p.z+(state.h-1)/2); const dx=gx-h[0], dy=gy-h[1];
  if(dx===0&&dy===0){ wormEmote(); return; }
  if(Math.abs(dx)+Math.abs(dy)!==1) return;
  tryMove(Object.keys(DIRS).find(k=>DIRS[k][0]===dx&&DIRS[k][1]===dy));
}
const KEYMAP={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]};
window.addEventListener('keydown',e=>{ if(e.ctrlKey||e.metaKey||e.altKey||(e.target&&/^(TEXTAREA|INPUT)$/.test(e.target.tagName))) return; ensureAudio();
  if(photoOn){ if(e.code==='Escape') layerBackNow(); else if(e.code==='Enter'||e.code==='Space'){ e.preventDefault(); snapPhoto();
    } else if(e.code==='KeyP') posePhoto(); else if(e.code==='KeyR') resetView(); else if(photoKeyPan(e.code)) e.preventDefault(); return; }
  if((e.code==='Enter'||e.code==='Space') && isOpen('winOv')){ e.preventDefault(); $('winNext').click(); return; }
  if(e.code==='KeyR' && isOpen('winOv')){ e.preventDefault(); $('winReplay').click(); return; }
  if(e.code==='Enter' && calmMoment() && curTab==='play' && (document.activeElement===document.body||!document.activeElement)){ e.preventDefault();
    $('homePlay').click(); return; }
  if((e.code==='Enter'||e.code==='Space'||e.code==='ArrowRight') && isOpen('introOv')){ e.preventDefault(); introNext(); return; }
  if(KEYMAP[e.code] && !anyOverlay()){ e.preventDefault(); tryMove(dirFromScreen(...KEYMAP[e.code])); }
  else if((e.code==='KeyZ'||e.code==='Backspace'||e.code==='KeyU') && !anyOverlay()){ e.preventDefault(); undo(); }
  else if(e.code==='KeyR' && !anyOverlay()) restart();
  else if(e.code==='KeyH' && !anyOverlay()) showHint();
  else if(e.code==='KeyP' && !anyOverlay()) $('photoBtn').click();
  else if(e.code==='KeyM') toggleMute(anyOverlay()?null:$('muteBtn'));
  else if(e.code==='Escape'){ if(layers.length&&!generating) layerBackNow(); }
});

// ---------- buttons ----------
// Undo: a tap takes back one move; holding it fills a ring around the button and then starts the patch over
let holdRAF=0, undoHeld=false;
const HOLD_WAIT=220, HOLD_MS=900;
function endHold(){ cancelAnimationFrame(holdRAF); holdRAF=0; const b=$('undoBtn'); b.classList.remove('holding'); b.style.removeProperty('--hold'); }
$('undoBtn').addEventListener('pointerdown',e=>{ if(e.button>0||!state||state.moves===0) return; undoHeld=false; endHold(); const t0=performance.now(), b=$('undoBtn');
  const tick=now=>{ const k=(now-t0-HOLD_WAIT)/HOLD_MS; if(k>0){ b.classList.add('holding'); b.style.setProperty('--hold',Math.min(1,k).toFixed(3)); }
    if(k>=1){ endHold(); undoHeld=true; buzz(30); restart(); return; } holdRAF=requestAnimationFrame(tick); };
  holdRAF=requestAnimationFrame(tick); });
['pointerup','pointerleave','pointercancel'].forEach(ev=>$('undoBtn').addEventListener(ev,endHold));
$('undoBtn').addEventListener('contextmenu',e=>e.preventDefault());
$('undoBtn').onclick=()=>{ if(undoHeld){ undoHeld=false; return; } undo(); }; $('hintBtn').onclick=showHint; $('tutorial').onclick=dismissTutorial; 
$('levelsBtn').onclick=()=>{ if(raceLive()){ raceAskLeave(); return; } hideAll(); popLayer('game'); showHome(); };
$('skipBtn').onclick=()=>{ if(mode!=='endless'||animating) return; const e=progress.endless[endlessDiff]; e.streak=0; save(); clearResume();
  toast('Skipped. Your streak starts over.',2000); newEndless(); };
$('winShare').onclick=async()=>{ try{ if(navigator.share){ await navigator.share({text:shareText}); return; } }catch(e){ return; }
  try{ await navigator.clipboard.writeText(shareText); toast('Result copied. Paste it anywhere.',2200); }catch(e){ toast(shareText,5000); } };
$('winReplay').onclick=()=>{ hideAll(); popLayer('win'); if(mode==='garden') loadLevel(li,false); else startLevel(L,false); };
$('winNext').onclick=()=>{ if(mode==='race'){ raceNext(); return; } hideAll(); if(L.daily){ popLayer('game'); showHome(); return; }
  if(mode==='garden'&&li===LEVELS.length-1&&allCleared()){ swapLayers(layers.includes('game')?'game':'win','finale'); showHome(true); showFinale(false); return;
    } if(mode==='garden'){ const n=li===LEVELS.length-1?0:li+1; if(gateShut(n)&&HUB.on){ popLayer('win'); popLayer('game'); showHome(); gateCheck(n,()=>{ hideAll(); loadLevel(n); enterGame(); }); return; } popLayer('win'); loadLevel(n); } else { popLayer('win'); newEndless(); } };
function toggleMute(el){ ensureAudio(); muted=!muted; if(el) settle(el); store.set('squirm-muted',muted?'1':'0'); renderMute(); if(state) syncWeather(false);
  sfx(muted?'off':'on'); }
$('muteBtn').onclick=()=>toggleMute($('muteBtn'));
renderMute();

// ---------- loop ----------
let drawn=false, last=performance.now(), last0=last, frameN=0, slowT=0, fastT=0, sampleT=0, raisedOnce=false;
// steps quality down when frames run under ~25 fps (a phone in low power mode capped at 30 fps is fine),
// and back up once frames are quick again, so one rough patch doesn't leave the garden blurry for good
function watchSpeed(ms){ if(ms>250||gfx!=='auto') return; sampleT+=ms; if(ms>40) slowT+=ms; if(ms<20) fastT+=ms;
  if(sampleT<4000) return; const slow=slowT/sampleT>.5, fast=fastT/sampleT>.9; sampleT=slowT=fastT=0;
  if(slow&&quality>0) setQuality(quality-1);
  else if(fast&&quality<2&&!raisedOnce){ raisedOnce=true; setQuality(quality+1); } }
function setQuality(q){ quality=q; store.set('squirm-quality',String(quality));
  renderer.setPixelRatio(pixelRatio()); sun.shadow.mapSize.setScalar(quality===2?2048:1024); if(sun.shadow.map){ sun.shadow.map.dispose(); sun.shadow.map=null;
    } fitCamera(false); }
function frame(now){
  const dt=Math.min(50,now-last); last=now; idleT+=dt/1000;
  for(let i=tweens.length-1;i>=0;i--){ const t=tweens[i]; if(!t) continue; t.t+=dt; const k=Math.min(1,t.t/t.dur); t.fn(ease(k),k);
    if(k>=1){ const j=tweens.indexOf(t); if(j>=0) tweens.splice(j,1); t.done&&t.done(); } }
  if(!reduceMotion){
    for(const row of cells) for(const c of row){ const it=c.item; if(!it) continue; const u=it.userData;
      if(u.bob){ u.bob.position.y=(u.bobBase||0)+Math.sin(idleT*2.4+it.position.x)*.05;
        if(u.noSpin){ if(u.keyBody) u.keyBody.rotation.z=Math.sin(idleT*1.8+it.position.z)*.25; } else u.bob.rotation.y+=dt*.0012; }
      if(u.swirl) u.swirl.rotation.z-=dt*.003;
      if(u.cloudMat) u.cloudMat.color.copy(cloudDry).lerp(cloudWet,wet); // greys over as the rain sets in
      if(u.drops&&u.drops.visible) u.drops.children.forEach(d=>{ const k=(idleT*1.4+d.userData.ph)%1; d.position.y=-.12-k*.3; d.material.opacity=1-k; d.material.transparent=true; });
      if(u.flag){ const wave=x=>{ x=Math.min(.42,Math.max(0,x)); return Math.sin(x*13-idleT*6)*.04*(x/.42); };
        for(const [mesh,b] of [[u.flag,u.flagBase],[u.flagLine,u.flagLineBase]]){ if(!mesh) continue; const pa=mesh.geometry.attributes.position;
          for(let v=0;v<pa.count;v++) pa.array[v*3+2]=wave(b[v*3]); pa.needsUpdate=true; } }
      if(u.rim){ const s=u.ready?1+Math.sin(idleT*5)*.07:1; u.rim.scale.set(s,s,.8*s); }
    }
    flyers.children.forEach((b,i)=>{ const u=b.userData, t=idleT*u.sp+u.ph, dt2=Math.sign(u.sp)*.05;
      const x=u.c[0]+Math.cos(t)*u.R, z=u.c[1]+Math.sin(t*u.fz)*u.R*.7, y=u.y0+Math.sin(t*3)*.25;
      const nx=u.c[0]+Math.cos(t+dt2)*u.R, nz=u.c[1]+Math.sin((t+dt2)*u.fz)*u.R*.7;
      b.position.set(x,y,z); b.rotation.y=Math.atan2(nx-x,nz-z);
      const sh=b.userData.shadow; if(sh){ const inBed=Math.abs(x-bedBox.cx)<bedBox.hw&&Math.abs(z-bedBox.cz)<bedBox.hd;
        const gx=Math.round(x+(state.w-1)/2), gz=Math.round(z+(state.h-1)/2), onTile=tileAt(state,gx,gz)!==' '; sh.position.set(x,onTile?.02:inBed?-.2:-.33,z);
        const k=1.15-(y-1.05)*.6; sh.scale.setScalar(k); sh.material.opacity=.55+.25*(1.55-y); }
      const f=Math.sin(idleT*22+i)*1.0; b.userData['w-1'].rotation.z=-f; b.userData['w1'].rotation.z=f; });
  }
  // a cloud floats above its stone and drifts up out of the way while the worm is under it
  if(state) for(const row of cells) for(const c of row){ const u=c.item&&c.item.userData; if(!u||!u.cloud) continue;
    const want=occupied(u.at[0],u.at[1])?1.12:.76; u.bobBase+=(want-u.bobBase)*(reduceMotion?1:1-Math.exp(-dt/1000*6));
      if(reduceMotion) u.cloud.position.y=u.bobBase; }
  if(state&&state.status==='play'&&!anyOverlay()&&!document.hidden) playT+=dt/1000;
  // the idle clock (yawns, naps, the stuck nudge) only runs while the patch is on screen, so waiting on home earns nothing
  else if(state) lastMoveT=idleT;
  if(!reduceMotion && state) for(let y=0;y<state.h;y++) for(let x=0;x<state.w;x++){ const c=cells[y]&&cells[y][x]; if(!c||c.ch!=='x'||!c.tile) continue;
    const on=state.status==='play'&&occupied(x,y); c.tile.rotation.z=on?Math.sin(idleT*31+x*3+y)*.012:0; c.tile.rotation.x=on?Math.cos(idleT*27+x+y*2)*.012:0; }
  if(!nudged && state && state.status==='play' && state.moves>0 && idleT-lastMoveT>45 && !anyOverlay() && !document.body.classList.contains('at-home')){
    nudged=true; wormSays('Stuck? The bulb has ideas.',3200); pulse($('hintBtn')); }
  if(segMeshes[0]){ const hp=segMeshes[0].position; camTgt.set(THREE.MathUtils.clamp(hp.x*.06,-.35,.35),0,THREE.MathUtils.clamp(hp.z*.06,-.35,.35));
    if(reduceMotion) camTgt.set(0,0,0);
    if(photoOn) camTgt.set(0,0,0); camOff.lerp(camTgt,1-Math.exp(-dt/1000*1.6)); camera.position.copy(basePos).add(camOff); }
  if(!reduceMotion){ fxTimer-=dt;
    if(fxTimer<0){ fxTimer=90;
      for(const row of cells) for(const c of row){ const u=c.item&&c.item.userData;
        if(u&&c.item.userData.kind==='K'&&Math.random()<.08) sparkle(c.item.position); }
      if(wet>.5) for(let i=0;i<3;i++) splash(); } }
  // wind: a steady sway with an occasional soft gust rolling through
  if(!reduceMotion) windU.value=idleT; gustU.value=reduceMotion?1:1+1.2*Math.pow(Math.max(0,Math.sin(idleT*.21)),4);
  if(!reduceMotion) for(const s of swayers){ const a=(s.amp||1)*.07; s.o.rotation.z=Math.sin(idleT*1.6+s.ph)*a; s.o.rotation.x=Math.cos(idleT*1.3+s.ph)*a*.5; }
  const hp0=segMeshes[0]&&segMeshes[0].position;
  updateBeetles(dt); updatePollen(dt); updateMoles(dt); wearTick(now/1000); if(mode==='race'){ raceGhostTick(dt); raceClockTick(); } spinTick(dt/1000); if(!reduceMotion) patT.value=idleT;
  snailMeshes.forEach((s,i)=>{ let lean=0; if(hp0){ const a=Math.atan2(hp0.x-s.position.x,hp0.z-s.position.z)-s.rotation.y; lean=-Math.sin(a)*.35; }
    s.userData.eyes.forEach((e,j)=>{ e.rotation.z=(j?-.25:.25)+lean+Math.sin(idleT*3+i+j)*.08; }); });
  if(hintMesh){ hintMesh.children[0].position.y=Math.sin(idleT*5)*.08; hintMesh.rotation.y+=dt*.002; }
  flowH.offset.x-=dt*.00025; flowV.offset.x-=dt*.00025;
  if(!reduceMotion) for(const f of flowTiles){ f.w.position.y=-.19+Math.sin(idleT*1.8+f.ph)*.006;
    if(f.leaf){ const u=((idleT*.25+f.ph/6.28)%1+1)%1, a=-.5+u, k=Math.min(1,(.5-Math.abs(a))*6); f.leaf.position[f.along]=a;
      f.leaf.position[f.along==='x'?'z':'x']=Math.sin(idleT*1.3+f.ph)*.12;
      f.leaf.rotation.y=f.ph+idleT*.6; f.leaf.position.y=-.125+Math.sin(idleT*3+f.ph)*.008; f.leaf.scale.setScalar(Math.max(.01,k)); }
    { const t=(idleT*.45+f.ph*.37)%2.4; if(t<1.2){ const k=t/1.2; if(k<.05){ f.ripple.position.x=(Math.sin(f.ph*9+Math.floor(idleT*.45))*.25);
      f.ripple.position.z=(Math.cos(f.ph*7+Math.floor(idleT*.45))*.25); }
        f.ripple.visible=true; f.ripple.scale.setScalar(.6+k*1.6); f.rippleMat.opacity=.7*(1-k); } else f.ripple.visible=false; }
    for(const gl of f.glints){ const t=(idleT*.7+gl.userData.ph)%3, k=t<.6?Math.sin(t/.6*Math.PI):0; gl.visible=k>.02; gl.scale.set(k,.45*k,1); } }
  if(document.body.classList.contains('at-home')) renderHomeWorm(dt);
  updateHead(dt);
  if(gSayT>0){ gSayT-=dt/1000; if(gSayT<=0) $('wormSayG').hidden=true; else placeSay(); }
  updateRain(dt); ambient(dt); updateCritters(dt);
  updateWorm();
  // behind menus the garden is blurred, so a third of the frames is plenty
  const behind=anyOverlay(); frameN++;
  // the home backdrop never shows the last patch's worm or board, even if a finishing animation turned them back on
  if(L&&L.home) wormG.visible=board.visible=fx.visible=false;
  if(!isOpen('genOv') && (!behind || frameN%3===0)){ renderer.render(scene,camera); if(!drawn){ drawn=true; canvas.classList.add('ready'); } }
  if(!behind && !document.hidden) watchSpeed(now-last0);
  last0=now;
  if(!document.hidden) requestAnimationFrame(frame); else paused=true;
}
let paused=false;
  document.addEventListener('visibilitychange',()=>{ if(ac){ try{ document.hidden?ac.suspend():ac.resume(); }catch(e){} } if(!document.hidden&&paused){ paused=false; last=performance.now(); requestAnimationFrame(frame); } if(rainGain&&ac) rainGain.gain.setTargetAtTime(document.hidden?0:(state&&state.raining&&!muted?.07:0),ac.currentTime,.2); });

// ---------- unexpected errors: tell the player instead of failing silently ----------
let errorShown=false;
const onGameError=src=>{ if(errorShown||(src&&!String(src).startsWith(location.origin))) return; errorShown=true;
  try{ animating=0; queue.length=0; toast('Oops, the garden hiccupped. If something looks stuck, restart the patch.',4200); }catch(e){} };
window.addEventListener('error',e=>onGameError(e.filename));
window.addEventListener('unhandledrejection',()=>onGameError(null));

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
// ---------- boot ----------
// Calm motion: a copy of the CSS reduced-motion block under body.calm, so the setting needs no second list of rules
(function calmCSS(){ for(const sh of document.styleSheets){ let rules; try{ rules=[...sh.cssRules]; }catch(e){ continue; }
  for(const r of rules) if(r.media&&/prefers-reduced-motion/.test(r.media.mediaText)) for(const x of [...r.cssRules]) try{
    sh.insertRule(x.selectorText.split(',').map(s=>'body.calm '+s.trim()).join(',')+'{'+x.style.cssText+'}',sh.cssRules.length); }catch(e){} } })();
applyComfort();
qa(document,'.fade-scroll').forEach(fadeScroll);
document.querySelectorAll('[data-art]').forEach(e=>e.insertAdjacentHTML('afterbegin',art(e.dataset.art,+e.dataset.size||24)));
// upload the shared effect textures once up front: otherwise each one is first sent to the GPU
// whenever its effect first happens (a random sparkle, a snore), which shows up as a tiny hitch
const warmTextures=()=>{ for(const t of [gradTex,glowTex,sparkTex,turfTex,crackTex,swirlTex,lawnTex,flowH,flowV,blobTex,zTex,slimeTex]) try{ renderer.initTexture(t);
  }catch(e){} };
const start=()=>{ const i=currentGardenIndex();
  { const dk=todayKey(); if(progress.lastDay!==dk){ progress.lastDay=dk; bumpStat('days'); save(); setTimeout(()=>noteDays(progress.stats.days),2500); } } warmTextures(); applyWormColour();
    keepSweep(); checkBadges(null,true); pickTod(); setInterval(pickTod,60000); setTimeout(statsBoot,2000);
  mode='garden'; li=i; showHome(true);
  // the home screen is already up; the garden and the home worm are built on the next frame and fade in
  requestAnimationFrame(()=>{ homeBackdrop(); initHomeWorm(); requestAnimationFrame(frame);
    HUB.send('ready'); }); };
(document.fonts&&document.fonts.ready? document.fonts.ready : Promise.resolve()).then(start);

});
})();
