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

