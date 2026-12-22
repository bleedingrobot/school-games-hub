// Games Hub bridge (not in the original Cinderwatch). When the game runs inside the hub's page (an iframe), building or
// upgrading a tower first asks the hub for a maths question, the AI commander stays out, and the end of a battle is told to
// the hub. Messages go to and come from the same origin only. Opened on its own, the game plays as the original did.
const HOST = (() => {
  const H = { on: window.parent !== window, tips: /[#&]tips=1/.test(location.hash), asks: new Map(), n: 0, land: 0, waves: 0 };
  H.send = (type, data) => { if (H.on) { try { window.parent.postMessage(Object.assign({ cw: type }, data || {}), location.origin); } catch (e) {} } };
  // Asks the hub for a question; `go` runs only after a right answer. The battle waits meanwhile.
  H.ask = (what, kind, cost, go) => {
    if (!H.on) { go(); return; }
    const id = ++H.n; H.asks.set(id, go); H.wasPaused = G.paused; G.paused = true;
    H.send('ask', { id, what, kind, name: TOWER[kind] ? TOWER[kind].name : kind, cost });
  };
  window.addEventListener('message', e => {
    if (e.origin !== location.origin || e.source !== window.parent || !e.data || typeof e.data.cw !== 'string') return;
    const d = e.data;
    if (d.cw === 'answer') { const go = H.asks.get(d.id); H.asks.delete(d.id); G.paused = !!H.wasPaused; if (go && d.ok === true) go(); }
    else if (d.cw === 'pause') { G.paused = !!d.on; }
    else if (d.cw === 'mute') { AU.muted = !!d.on; if (AU.ready) AU.setMuted(!!d.on); }
    else if (d.cw === 'speed') { G.speed = Math.max(1, Math.min(2, +d.speed || 1)); }
  });
  return H;
})();
