// Games Hub: the maths moments added to Atelier Air Hockey (docs/HOCKEY-PLAN.md). Each needs one right answer to a
// question from the pupil's own maths ladder, asked by the hub (hub.js `hubAsk`):
//   saved   the computer scores a goal: a right answer and it doesn't count (vs the computer)
//   goal    two players on one screen: every goal counts only after a right answer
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
  /** The tables that start locked: limited to a few new ones a NZ day (shared/hockey/config.ts NEW_TABLES_A_DAY; the school's server
   *  sends the allowance, 2 on a Double Turns Day, null on Unlimited today). A table counts when a match is first started on it. */
  var GATED = ['mem', 'sashi', 'bau', 'zel', 'swi', 'neon'];
  var state = { rooms: [], tried: ['own'], mallet: 'own', opened: null, day: { date: '', n: 0 } };
  var headReady = false;
  var asking = false;

  function load() {
    try {
      var o = JSON.parse(HubStore.getItem(KEY) || '{}');
      if (Array.isArray(o.rooms)) state.rooms = o.rooms.filter(function (x) { return typeof x === 'string'; }).slice(0, 20);
      if (Array.isArray(o.tried)) state.tried = o.tried.filter(function (x) { return typeof x === 'string'; }).slice(0, 20);
      if (typeof o.mallet === 'string') state.mallet = o.mallet;
      if (Array.isArray(o.opened)) state.opened = o.opened.filter(function (x) { return typeof x === 'string'; }).slice(0, 20);
      if (o.day && typeof o.day.date === 'string' && typeof o.day.n === 'number') state.day = { date: o.day.date, n: o.day.n };
    } catch (e) { /* a fresh start */ }
    if (state.tried.indexOf('own') < 0) state.tried.push('own');
    if (!state.opened) state.opened = state.rooms.slice(); // saves from before the daily limit: tables opened with maths stay open
  }
  function allowed() { return HUB.on && typeof HUB.newTables === 'number' ? HUB.newTables : null; }
  function today() { return HUB.on && HUB.today ? HUB.today : new Date().toISOString().slice(0, 10); }
  function usedToday() {
    if (state.day.date !== today()) state.day = { date: today(), n: 0 };
    return state.day.n;
  }
  function left() { return allowed() === null ? Infinity : Math.max(0, allowed() - usedToday()); }
  /** May this table be entered now: no limit, not a limited table, opened before (or conquered), or a new table is still allowed today. */
  function mayEnter(id) {
    if (GATED.indexOf(id) < 0 || allowed() === null || state.opened.indexOf(id) >= 0) return true;
    try { if (Tour.won(id)) return true; } catch (e) { /* not built yet */ }
    return left() > 0;
  }
  function restText() { return '\uD83C\uDF19 ' + allowed() + (allowed() === 1 ? ' new table' : ' new tables') + ' a day: opens tomorrow'; }
  /** A limited table is entered for the first time today: it is open from now on and uses one of today's new tables. */
  function openedNow(id) {
    if (GATED.indexOf(id) < 0 || state.opened.indexOf(id) >= 0) return;
    state.opened.push(id);
    if (allowed() !== null) state.day.n = usedToday() + 1;
    keep();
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
    var day = document.getElementById('hubDay');
    if (day) {
      day.textContent = allowed() === null ? '' : left() === 0
        ? '\uD83C\uDF19 That\u2019s ' + allowed() + (allowed() === 1 ? ' new table' : ' new tables') + ' today! Play the tables you have opened, or come back tomorrow for more.'
        : 'New tables today: ' + left() + ' of ' + allowed() + ' left';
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
    canAsk: function (id) { return !id || mayEnter(id); },
    mayEnter: mayEnter,
    restText: restText,
    /** The left mallet's colours, or null for the table's own. */
    malletColours: function () { return malletOf(state.mallet).c; },

    /** startGame: a head start counts only against the computer. */
    onStart: function (mode) {
      if (typeof G !== 'undefined' && G.themeId) { openedNow(G.themeId); paintMenu(); }
      if (mode === 'ai' && headReady) {
        headReady = false;
        G.score[0] = 1;
        boardKick(0);
        paintMenu();
      }
    },

    /** After each goal's ceremony (James, 20 Dec 2026): against the computer, a computer goal can be blocked with a right
     *  answer; with two players, every goal is confirmed with a right answer. True: the hub is asking, so the game waits. */
    checkGoal: function () {
      if (!G.hubGoalPending) return false;
      G.hubGoalPending = false;
      var side = G.goalSide;
      var vsComputer = G.mode === 'ai' && side === 1;
      var twoPlayers = G.mode === '2p';
      if (!vsComputer && !twoPlayers) return false;
      G.state = 'hubask';
      $('topbar').classList.add('hidden');
      ask(vsComputer ? 'saved' : 'goal', twoPlayers ? (side === 0 ? 'Player One' : 'Player Two') : null).then(function (ok) {
        if (G.state !== 'hubask') return;
        var undo = vsComputer ? ok : !ok;
        if (undo && G.score[side] > 0) {
          G.score[side] -= 1;
          boardKick(side);
        }
        toast(vsComputer ? (ok ? 'Blocked! That goal doesn’t count.' : 'The goal counts.') : (ok ? 'Goal confirmed!' : 'No goal this time.'));
        G.state = 'goal';
        advanceAfterGoal();
      });
      return true;
    },

    openRoom: function (id) {
      if (asking) return;
      if (!mayEnter(id)) { toast(restText()); return; }
      ask('room', THEMES[id] ? THEMES[id].name : null).then(function (ok) {
        if (!ok) return;
        if (state.rooms.indexOf(id) < 0) state.rooms.push(id);
        openedNow(id);
        keep();
        paintMenu();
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
        var dayLine = document.createElement('p');
        dayLine.id = 'hubDay';
        dayLine.className = 'hubday';
        row.parentNode.insertBefore(dayLine, row.nextSibling);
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

