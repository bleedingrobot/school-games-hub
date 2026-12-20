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
