// Games Hub: the maths moments added to Atelier Air Hockey (docs/HOCKEY-PLAN.md). Each needs one right answer to a
// question from the pupil's own maths ladder, asked by the hub (hub.js `hubAsk`):
//   saved   the computer scores its winning goal: a right answer and it doesn't count (once a match, vs the computer)
//   head    a menu button: the next match against the computer starts 1-0 up
//   room    a locked table: a right answer opens it for good (the original's ways to open it still work too)
//   mallet  a new mallet colour (unlocked by wins against the computer), the first time it is picked
// The original's code calls in here at the few places marked "Games Hub". Everything else is the original game.
// Loaded before game.js, so only functions here: they use the game's globals (G, Record, Settings, ...) when called.

var HubGlue = (function () {
  var KEY = 'atelier-ah-hub';
  /** Wins against the computer for each colour (shared/hockey/config.ts MALLET_WINS). */
  var MALLETS = [
    { id: 'own', name: 'Table colour', wins: 0, c: null },
    { id: 'cherry', name: 'Cherry', wins: 2, c: { ring: '#ff3b5c', knob: '#ff3b5c', knobHi: '#ff9aab' } },
    { id: 'ocean', name: 'Ocean', wins: 4, c: { ring: '#1fa2ff', knob: '#1fa2ff', knobHi: '#9ad8ff' } },
    { id: 'lime', name: 'Lime', wins: 7, c: { ring: '#7ee000', knob: '#7ee000', knobHi: '#d2ff8a' } },
    { id: 'sunny', name: 'Sunny', wins: 10, c: { ring: '#ffc400', knob: '#ffc400', knobHi: '#fff08a' } },
    { id: 'grape', name: 'Grape', wins: 15, c: { ring: '#a35bff', knob: '#a35bff', knobHi: '#d9b8ff' } },
    { id: 'candy', name: 'Candy', wins: 20, c: { ring: '#ff5fd2', knob: '#ff5fd2', knobHi: '#ffc2ee' } },
  ];
  var state = { rooms: [], tried: ['own'], mallet: 'own' };
  var headReady = false;
  var chanceUsed = false;
  var asking = false;

  function load() {
    try {
      var o = JSON.parse(HubStore.getItem(KEY) || '{}');
      if (Array.isArray(o.rooms)) state.rooms = o.rooms.filter(function (x) { return typeof x === 'string'; }).slice(0, 20);
      if (Array.isArray(o.tried)) state.tried = o.tried.filter(function (x) { return typeof x === 'string'; }).slice(0, 20);
      if (typeof o.mallet === 'string') state.mallet = o.mallet;
    } catch (e) { /* a fresh start */ }
    if (state.tried.indexOf('own') < 0) state.tried.push('own');
  }
  function keep() { HubStore.setItem(KEY, JSON.stringify(state)); }

  function wins() {
    var n = 0;
    ['ai0', 'ai1', 'ai2'].forEach(function (k) {
      var r = Record.data && Record.data[k];
      if (r && typeof r.w === 'number') n += r.w;
    });
    return n;
  }
  function malletOf(id) { return MALLETS.filter(function (m) { return m.id === id; })[0] || MALLETS[0]; }

  function toast(text) {
    var el = document.getElementById('hubToast');
    if (!el) return;
    el.textContent = text;
    el.classList.remove('hidden');
    clearTimeout(toast.t);
    toast.t = setTimeout(function () { el.classList.add('hidden'); }, 2600);
  }

  /** One maths moment. The question shows over the game, so the game's own "you looked away" veil is lifted after. */
  function ask(what, name) {
    asking = true;
    return hubAsk(what, name ? { name: name } : null).then(function (ok) {
      asking = false;
      try { resumeFromFocusLoss(); } catch (e) { /* not paused */ }
      return ok;
    });
  }

  function paintMenu() {
    var head = document.getElementById('hubHead');
    if (head) {
      head.classList.toggle('selected', headReady);
      head.setAttribute('aria-pressed', headReady ? 'true' : 'false');
      head.querySelector('small').textContent = headReady ? 'READY · NEXT MATCH VS HOUSE STARTS 1-0' : 'ANSWER A QUESTION · START 1-0 UP';
    }
    var btn = document.getElementById('hubMallet');
    if (btn) {
      var m = malletOf(state.mallet);
      var w = wins();
      var next = MALLETS.filter(function (x) { return x.wins > w; })[0];
      btn.querySelector('b').textContent = m.name;
      btn.querySelector('small').textContent = next
        ? (next.wins - w) + (next.wins - w === 1 ? ' MORE WIN' : ' MORE WINS') + ' FOR A NEW COLOUR'
        : 'TAP TO CHANGE COLOUR';
      var sw = btn.querySelector('i');
      sw.style.background = m.c ? m.c.ring : 'linear-gradient(135deg,#c9a227,#26262c)';
    }
  }

  function nextMallet() {
    var w = wins();
    var open = MALLETS.filter(function (x) { return x.wins <= w; });
    var at = open.map(function (x) { return x.id; }).indexOf(state.mallet);
    return open[(at + 1) % open.length];
  }

  function onMalletTap() {
    if (asking) return;
    try { AudioSys.init(); AudioSys.ui(); } catch (e) { /* no sound yet */ }
    var m = nextMallet();
    if (!m || m.id === state.mallet) { toast('Win matches against the computer for new colours'); return; }
    if (state.tried.indexOf(m.id) >= 0) { state.mallet = m.id; keep(); paintMenu(); return; }
    ask('mallet', m.name + ' mallet').then(function (ok) {
      if (!ok) return;
      state.tried.push(m.id);
      state.mallet = m.id;
      keep();
      paintMenu();
      toast(m.name + ' mallet is yours!');
    });
  }

  function onHeadTap() {
    if (asking || headReady) return;
    try { AudioSys.init(); AudioSys.ui(); } catch (e) { /* no sound yet */ }
    ask('head').then(function (ok) {
      if (!ok) return;
      headReady = true;
      paintMenu();
      toast('Head start ready! Your next match vs House starts 1-0.');
    });
  }

  load(); // the save is already in place: hub.js loads this file only after the hub sent it

  return {
    /** Has this table been opened with a maths answer? */
    roomOpen: function (id) { return state.rooms.indexOf(id) >= 0; },
    /** A maths question can be asked (always: on its own the answer is always "right"). */
    canAsk: function () { return true; },
    /** The left mallet's colours, or null for the table's own. */
    malletColours: function () { return malletOf(state.mallet).c; },

    /** startGame: a head start counts only against the computer, and every match gets one fresh second chance. */
    onStart: function (mode) {
      chanceUsed = false;
      if (mode === 'ai' && headReady) {
        headReady = false;
        G.score[0] = 1;
        boardKick(0);
        paintMenu();
      }
    },

    /** The rival's winning goal against a pupil: offer the maths. True: the hub is asking, so the game waits. */
    secondChance: function () {
      if (G.mode !== 'ai' || chanceUsed || asking || G.score[1] < Settings.firstTo || G.score[0] >= Settings.firstTo) return false;
      chanceUsed = true;
      G.state = 'hubask';
      $('topbar').classList.add('hidden');
      ask('saved').then(function (ok) {
        if (G.state !== 'hubask') return;
        if (ok) {
          G.score[1] -= 1;
          boardKick(1);
          resetPositions();
          rollServe(G.goalSide === 0 ? 1 : -1);
          startCount();
          $('topbar').classList.remove('hidden');
          toast('Second chance! That goal doesn’t count.');
        } else {
          G.winSide = 1;
          G.state = 'win';
          showWin();
        }
      });
      return true;
    },

    openRoom: function (id) {
      if (asking) return;
      ask('room', THEMES[id] ? THEMES[id].name : null).then(function (ok) {
        if (!ok) return;
        if (state.rooms.indexOf(id) < 0) state.rooms.push(id);
        keep();
        try { buildCarousel(); } catch (e) { /* menu not built */ }
        try { setTheme(id, true); refreshTour(); updateStartLabel(); } catch (e) { /* menu not built */ }
        toast((THEMES[id] ? THEMES[id].name : 'The table') + ' is open!');
      });
    },

    /** ui.js boot(): the menu's two extra buttons and the toast. */
    boot: function () {
      var rules = document.getElementById('btnRules');
      if (rules && !document.getElementById('hubRow')) {
        var row = document.createElement('div');
        row.id = 'hubRow';
        row.className = 'hubrow';
        row.innerHTML =
          '<button class="btn" id="hubHead" type="button">Head start<small></small></button>' +
          '<button class="btn" id="hubMallet" type="button"><span class="hubmallet"><i aria-hidden="true"></i><b></b></span><small></small></button>';
        rules.parentNode.insertBefore(row, rules.nextSibling);
        document.getElementById('hubHead').addEventListener('click', onHeadTap);
        document.getElementById('hubMallet').addEventListener('click', onMalletTap);
      }
      if (!document.getElementById('hubToast')) {
        var t = document.createElement('div');
        t.id = 'hubToast';
        t.className = 'hubtoast hidden';
        t.setAttribute('role', 'status');
        document.body.appendChild(t);
      }
      var menu = document.getElementById('menu');
      if (menu && window.MutationObserver) new MutationObserver(paintMenu).observe(menu, { attributes: true, attributeFilter: ['class'] });
      if (typeof HUB !== 'undefined') HUB.onMute = function () { try { AudioSys.syncMute(); AudioSys.syncMusic(); } catch (e) { /* no sound yet */ } };
      paintMenu();
    },
  };
})();

