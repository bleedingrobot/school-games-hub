// School Games Hub: Hearthlight runs only inside Class Live. The Class Live page opens this game (or its
// pad.html) in a frame, with the Cloudflare room's address and ticket in the hash: #<base64url JSON>
// { relay: 'wss://…/hl/<room>/ws?ticket=…', id: '<this iPad>' }. The pupils' single-player page (src/games/hearthlight/)
// opens it with { solo: true }: hub 'solo', the solo story only, maths asked of that page. Nothing else is called: no counters,
// no online relay, no online saves (the original's addresses are left out on purpose).
(function () {
  var c = {};
  try {
    var h = location.hash.slice(1);
    if (h) c = JSON.parse(decodeURIComponent(escape(atob(h.replace(/-/g, '+').replace(/_/g, '/')))));
    history.replaceState(null, '', location.pathname + location.search);
  } catch (e) { c = {}; }
  window.HEARTHLIGHT = { relay: typeof c.relay === 'string' ? c.relay : '', pad: '', stats: '', onlineRelay: '', onlinePad: '', saves: '', newDays: typeof c.newDays === 'number' ? c.newDays : null, today: typeof c.today === 'string' ? c.today : '', hub: c.solo === true ? 'solo' : true, code: 'HUBS', padId: typeof c.id === 'string' ? c.id : '' };
})();
