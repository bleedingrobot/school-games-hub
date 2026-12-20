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
