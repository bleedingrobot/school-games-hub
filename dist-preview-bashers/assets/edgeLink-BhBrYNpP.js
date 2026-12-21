import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
//#region shared/classlive/hearthRelay.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var BOONS = [
	"heal",
	"shield",
	"power",
	"light",
	"dust"
];
var BOON_WORDS = {
	heal: {
		name: "Heal",
		emoji: "❤️",
		cost: 1,
		how: "Heals your hero. Knocked out? Back up!"
	},
	dust: {
		name: "Stardust",
		emoji: "✨",
		cost: 1,
		how: "Five stardust to upgrade your hero's gear."
	},
	shield: {
		name: "Shield",
		emoji: "🛡️",
		cost: 2,
		how: "A bubble that soaks up hits for 15 seconds."
	},
	power: {
		name: "Power up",
		emoji: "⚡",
		cost: 2,
		how: "Stronger hits for 45 seconds, and a burst of speed."
	},
	light: {
		name: "Lantern blast",
		emoji: "🏮",
		cost: 3,
		how: "A burst of light round your hero and a big charge for its special move."
	}
};
/** Crews: animal names from the cove (Hearthlight's Marigold Cove). */
var CREW_WORDS = [
	{
		name: "Fox Crew",
		emoji: "🦊"
	},
	{
		name: "Owl Crew",
		emoji: "🦉"
	},
	{
		name: "Otter Crew",
		emoji: "🦦"
	},
	{
		name: "Badger Crew",
		emoji: "🦡"
	},
	{
		name: "Hedgehog Crew",
		emoji: "🦔"
	},
	{
		name: "Rabbit Crew",
		emoji: "🐇"
	},
	{
		name: "Deer Crew",
		emoji: "🦌"
	},
	{
		name: "Heron Crew",
		emoji: "🪶"
	}
];
new TextEncoder();
//#endregion
//#region src/games/classlive/edgeLink.ts
/**
* A Cloudflare room's spots over a WebSocket (shared/classlive/edge.ts, docs/plans/classlive-edge/PLAN.md). For a
* room with `edge`, `useEdgeLink` gives back the same link with `move`, `ghostMove`, `crewMove`, `positions` and Colour Clash's `clashPaint`/`clashBoard` answered
* from the socket at once (the latest frame the room sent); every other step still goes to the server function. A dropped socket
* reconnects by itself (a new ticket each time) and, meanwhile, the spot calls answer null ("nothing new this time").
*/
/** How long a socket the room replaced (the same pupil on another device) waits before connecting again (ms). */
var REPLACED_MS = 3e4;
var EdgeSocket = class {
	getTicket;
	frame = null;
	people = null;
	/** Colour Clash: the board from the room's frames, and the tiles changed since the game last read it. */
	board = {
		round: 0,
		tiles: /* @__PURE__ */ new Map(),
		seen: false
	};
	changed = [];
	given = -1;
	ws = null;
	stopped = false;
	tries = 0;
	ping = 0;
	last = {
		x: -1,
		y: -1,
		at: 0
	};
	/** The newest room view the room pushed (C4) and who wants it. */
	view = null;
	watchers = /* @__PURE__ */ new Set();
	/** Hearthlight: this pupil's crew and who steers it (shared/classlive/hearthRelay.ts), and the socket's address with its ticket. */
	hl = null;
	url = "";
	/** How many hooks share this socket (one socket per room on a device: the room closes a second one). */
	refs = 0;
	constructor(getTicket) {
		this.getTicket = getTicket;
		this.connect();
	}
	get open() {
		return this.ws?.readyState === WebSocket.OPEN;
	}
	async connect() {
		if (this.stopped) return;
		let url = "";
		try {
			const out = await this.getTicket();
			const b = out.body;
			if (out.status === 200 && typeof b.url === "string" && typeof b.ticket === "string") url = `${b.url}?ticket=${encodeURIComponent(b.ticket)}`;
		} catch {}
		if (this.stopped) return;
		if (!url) return this.retry();
		this.url = url;
		const ws = new WebSocket(url);
		this.ws = ws;
		ws.onopen = () => {
			this.tries = 0;
			this.last.at = 0;
			for (const w of this.watchers) w.open(true);
		};
		ws.onmessage = (e) => {
			if (typeof e.data !== "string" || e.data === "pong") return;
			try {
				const m = JSON.parse(e.data);
				if (m.hl) {
					this.hl = m.hl;
					for (const w of this.watchers) w.hl?.(m.hl);
				}
				if (m.v !== void 0 && typeof m.n === "number" && m.n > (this.view?.n ?? -1)) {
					this.view = {
						v: m.v,
						n: m.n
					};
					for (const w of this.watchers) w.view(m.v);
				}
				if (m.s) this.frame = m.s;
				if (m.c) this.paint(m.c);
				if (m.p) this.people = Object.fromEntries(Object.entries(m.p).map(([id, [x, y]]) => [id, {
					x,
					y
				}]));
			} catch {}
		};
		ws.onclose = (e) => {
			if (this.ws === ws) {
				this.ws = null;
				for (const w of this.watchers) w.open(false);
				this.retry(e.code === 4e3 ? REPLACED_MS : void 0);
			}
		};
		window.clearInterval(this.ping);
		this.ping = window.setInterval(() => {
			if (this.ws?.readyState === WebSocket.OPEN) this.ws.send("ping");
		}, 2e4);
	}
	paint(c) {
		if (c.full || c.n !== this.board.round) {
			this.board = {
				round: c.n,
				tiles: new Map(c.d),
				seen: true
			};
			this.changed = [];
			if (c.full) this.given = -1;
			return;
		}
		for (const [i, team] of c.d) {
			this.board.tiles.set(i, team);
			this.changed.push([i, team]);
		}
	}
	/** Like classlive_clash_board: the whole board when asked afresh or the round changed, else what changed since the last read. */
	read(since) {
		if (!this.board.seen) return null;
		const tiles = since === null || this.given !== this.board.round ? [...this.board.tiles] : this.changed;
		this.changed = [];
		this.given = this.board.round;
		return {
			round: this.board.round,
			now: Date.now(),
			tiles
		};
	}
	retry(after) {
		if (this.stopped) return;
		const wait = (after ?? Math.min(8e3, 500 * 2 ** this.tries++)) * (.75 + Math.random() * .5);
		window.setTimeout(() => void this.connect(), wait);
	}
	/** Says where I am, unless I haven't moved and said so less than a second ago. */
	move(x, y) {
		if (!this.open) return false;
		const now = Date.now();
		if (Math.abs(x - this.last.x) < 5e-4 && Math.abs(y - this.last.y) < 5e-4 && now - this.last.at < 1e3) return true;
		this.last = {
			x,
			y,
			at: now
		};
		this.ws.send(JSON.stringify({ m: [Math.round(x * 1e4) / 1e4, Math.round(y * 1e4) / 1e4] }));
		return true;
	}
	watch(w) {
		this.watchers.add(w);
		return () => void this.watchers.delete(w);
	}
	close() {
		this.stopped = true;
		window.clearInterval(this.ping);
		try {
			this.ws?.close(1e3, "bye");
		} catch {}
		this.ws = null;
	}
};
/** One socket per room on this device, shared by every hook that wants it (the pad and the Controller's room view). */
/** Keys are `cl:<room>` (Class Live) and `sd:<room>` (Class Showdown): a room number means a different room in each. */
var shared = /* @__PURE__ */ new Map();
function acquire(key, getTicket) {
	let s = shared.get(key);
	if (!s) {
		s = new EdgeSocket(getTicket);
		shared.set(key, s);
	}
	s.refs++;
	return s;
}
function release(key, s) {
	if (--s.refs > 0) return;
	s.close();
	if (shared.get(key) === s) shared.delete(key);
}
/** The link to use for this room: the Cloudflare one for a pilot room, else `link` itself. */
function useEdgeLink(link, room, edge) {
	const sock = (0, import_react.useRef)(null);
	const on = !!edge && room !== null;
	(0, import_react.useEffect)(() => {
		if (!on || room === null) return;
		const s = acquire(`cl:${room}`, () => link.send({
			action: "edge",
			room
		}));
		sock.current = s;
		return () => {
			release(`cl:${room}`, s);
			if (sock.current === s) sock.current = null;
		};
	}, [
		on,
		room,
		link
	]);
	return (0, import_react.useMemo)(() => {
		if (!on) return link;
		return {
			...link,
			sendMs: 100,
			readMs: 100,
			async move(_room, x, y) {
				const s = sock.current;
				if (!s?.move(x, y)) return null;
				return s.frame ? s.frame.spots.map(([sx, sy]) => ({
					x: sx,
					y: sy
				})) : [];
			},
			async ghostMove(_room, x, y) {
				const s = sock.current;
				if (!s?.move(x, y) || !s.frame || !("me" in s.frame) || !("ghost" in s.frame.me)) return null;
				return s.frame;
			},
			async crewMove(_room, x, y) {
				const s = sock.current;
				if (!s?.move(x, y) || !s.frame || !("me" in s.frame) || !("glitch" in s.frame.me)) return null;
				return s.frame;
			},
			async clashPaint(_room, x, y, since) {
				const s = sock.current;
				if (!s?.move(x, y)) return null;
				const b = s.read(since);
				if (!b) return null;
				return {
					...b,
					spots: s.frame ? s.frame.spots.map(([sx, sy]) => ({
						x: sx,
						y: sy
					})) : []
				};
			},
			async clashBoard(_room, since) {
				return sock.current?.read(since) ?? null;
			},
			async positions() {
				return sock.current?.people ?? null;
			}
		};
	}, [on, link]);
}
/**
* The room view a Cloudflare room pushes (C4, docs/plans/cloudflare-move/PLAN.md): `onView` gets each new one. Gives
* true while the socket is open, so the caller can ask the server less often.
*/
function useEdgeView(link, room, edge, onView) {
	const getTicket = (0, import_react.useCallback)(() => link.send({
		action: "edge",
		room
	}), [link, room]);
	return useEdgeViewWith(room === null ? null : `cl:${room}`, getTicket, edge, onView);
}
/** The same for any game: `key` names the room's socket on this device (null: none), `getTicket` fetches a ticket from that game's server function. */
function useEdgeViewWith(key, getTicket, on, onView) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const latest = (0, import_react.useRef)(onView);
	latest.current = onView;
	const ticket = (0, import_react.useRef)(getTicket);
	ticket.current = getTicket;
	(0, import_react.useEffect)(() => {
		if (!on || key === null) return;
		const s = acquire(key, () => ticket.current());
		const stop = s.watch({
			view: (v) => latest.current(v),
			open: setOpen
		});
		setOpen(s.open);
		if (s.view) latest.current(s.view.v);
		return () => {
			stop();
			release(key, s);
			setOpen(false);
		};
	}, [on, key]);
	return open;
}
/**
* Hearthlight (docs/HEARTH-PLAN.md): who steers this pupil's crew, from the room's own socket, and the address (with
* its ticket) the game's pad.html frame connects to when it's this pupil's turn (`&role=pad`).
*/
function useEdgeHearth(link, room, on) {
	const [hl, setHl] = (0, import_react.useState)(null);
	const [url, setUrl] = (0, import_react.useState)("");
	const ticket = (0, import_react.useRef)(() => link.send({
		action: "edge",
		room
	}));
	ticket.current = () => link.send({
		action: "edge",
		room
	});
	(0, import_react.useEffect)(() => {
		if (!on || room === null) return;
		const key = `cl:${room}`;
		const s = acquire(key, () => ticket.current());
		const stop = s.watch({
			view: () => void 0,
			open: () => setUrl(s.url),
			hl: (h) => {
				setHl(h);
				setUrl(s.url);
			}
		});
		setHl(s.hl);
		setUrl(s.url);
		return () => {
			stop();
			release(key, s);
		};
	}, [on, room]);
	return {
		hl,
		url
	};
}
//#endregion
export { BOONS as a, useEdgeViewWith as i, useEdgeLink as n, BOON_WORDS as o, useEdgeView as r, CREW_WORDS as s, useEdgeHearth as t };
