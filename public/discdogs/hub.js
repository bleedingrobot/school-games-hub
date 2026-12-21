// School Games Hub: how Disc Dogs talks to the hub page around it (src/games/discdogs/DiscDogsGame.tsx), by
// postMessage on the same site. The hub page owns everything that counts (the maths questions, made and marked on the
// server, and the pupil's save); the game only says what happened and gives what a right answer wins.
// Loaded before game.js as a plain script (no build step), so everything here is on `window`.
//
//   game -> hub  { dd: 1, type: 'ready' }                  the game is up
//                { dd: 1, type: 'dirty' }                  its save (localStorage zoomies*) changed
//                { dd: 1, type: 'screen', screen, lost }   which screen is up: title, table, matchup, champions, final,
//                                                          or match (a match is on) / over (its results; lost: you lost)
//                { dd: 1, type: 'ask', id, kind }          a maths moment the game waits on (bonus, rematch)
//                { dd: 1, type: 'sound', on }              the game's own speaker was tapped
//   hub -> game  { dd: 1, type: 'answer', id, right }      the answer to an 'ask'
//                { dd: 1, type: 'pause', on }              a question or card is up: the game waits
//                { dd: 1, type: 'sound', on }              the hub's sound switch
//                { dd: 1, type: 'treat' }                  a pre-match treat was won: the next match starts with
//                                                          Zoomies ready
//                { dd: 1, type: 'disc' }                   the disc design changed (read zoomies-disc again)
//                { dd: 1, type: 'limit', matches, today }  matches allowed today (null: no limit) and today's NZ date

'use strict';

const HUB = window.parent !== window ? window.parent : null;
// every key the game keeps starts with this (the hub saves them for the pupil)
const SAVE_PREFIX = 'zoomies';

const hubBridge =
{
    inHub: HUB !== null,
    nextId: 1,
    waiting: new Map,
    handlers: {},
    // a question or a card is up (from the hub), or the game is waiting on an answer: the game holds still
    hubPause: false,
    asking: 0,
    send(m)
    {
        if (HUB)
            HUB.postMessage({dd: 1, ...m}, location.origin);
    },
    // ask the hub for a maths moment; resolves true if it was answered right. Without a hub (the game on its own),
    // false straight away. The game holds still till the answer comes
    ask(kind)
    {
        if (!HUB)
            return Promise.resolve(false);
        const id = this.nextId++;
        ++this.asking;
        this.hold();
        return new Promise((resolve)=>
        {
            this.waiting.set(id, (right)=>
            {
                --this.asking;
                this.hold();
                resolve(right);
            });
            this.send({type: 'ask', id, kind});
        });
    },
    hold()
    {
        typeof setPaused == 'function' && setPaused(this.hubPause || this.asking > 0);
    },
    on(h)
    {
        Object.assign(this.handlers, h);
    },
    // Games Hub (James, 21 Dec 2026): 10 matches a NZ day, counted when a match starts (a rematch counts too); more on a
    // Double Turns Day, no limit on an Unlimited today day or on its own. The count is kept in the save, under its own key.
    matchesAllowed: null,
    today: null,
    dayKey: SAVE_PREFIX + '-day',
    day()
    {
        const today = this.today || new Date().toISOString().slice(0, 10);
        let day;
        try { day = JSON.parse(localStorage.getItem(this.dayKey)); } catch (e) { day = null; }
        return day && day.date === today && Number.isFinite(day.matches) ? day : {date: today, matches: 0};
    },
    // matches left today (Infinity: no limit)
    matchesLeft()
    {
        return this.matchesAllowed === null ? Infinity : Math.max(0, this.matchesAllowed - this.day().matches);
    },
    // a match starts: true if it may (and it's counted), false if today's matches are used up
    useMatch()
    {
        if (this.matchesLeft() <= 0)
            return false;
        if (this.matchesAllowed !== null)
        {
            const day = this.day();
            ++day.matches;
            localStorage.setItem(this.dayKey, JSON.stringify(day));
        }
        return true;
    },
};

hubBridge.handlers.limit = (m)=>
{
    hubBridge.matchesAllowed = typeof m.matches == 'number' ? m.matches : null;
    hubBridge.today = typeof m.today == 'string' ? m.today : null;
};

addEventListener('message', (e)=>
{
    const m = e.data;
    if (e.origin !== location.origin || e.source !== HUB || !m || m.dd !== 1)
        return;
    if (m.type == 'answer' && typeof m.id == 'number')
    {
        hubBridge.waiting.get(m.id)?.(m.right === true);
        hubBridge.waiting.delete(m.id);
    }
    else if (m.type == 'pause')
    {
        hubBridge.hubPause = m.on === true;
        hubBridge.hold();
    }
    else
        hubBridge.handlers[m.type]?.(m);
});

// the save: tell the hub (soon after) when any of the game's keys change; it reads them itself
{
    let dirtyTimer = 0;
    const dirty = ()=>
    {
        clearTimeout(dirtyTimer);
        dirtyTimer = setTimeout(()=> hubBridge.send({type: 'dirty'}), 1200);
    };
    const setItem = Storage.prototype.setItem, removeItem = Storage.prototype.removeItem;
    Storage.prototype.setItem = function(k, v)
    {
        setItem.call(this, k, v);
        if (this === localStorage && String(k).startsWith(SAVE_PREFIX))
            dirty();
    };
    Storage.prototype.removeItem = function(k)
    {
        removeItem.call(this, k);
        if (this === localStorage && String(k).startsWith(SAVE_PREFIX))
            dirty();
    };
}
