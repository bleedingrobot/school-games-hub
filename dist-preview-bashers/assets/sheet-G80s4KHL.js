import { L as PALETTE } from "./TinyTownPlay-Bpap4fkE.js";
import { a as copyText, c as iconButton, d as t, i as whenText, l as icon, r as readIdentity, s as el, t as FORUM_KEY, u as say } from "./boot-CRaumIhV.js";
//#region vendor/littlecity/src/forum/api.ts
var ForumError = class extends Error {
	/** The HTTP status; 0 for no answer. */
	status;
	/** The server's line as it came, or '' for no answer. */
	line;
	constructor(status, line) {
		super(line || "unreachable");
		this.status = status;
		this.line = line;
	}
	/** Nothing came back from the server (down, slow, blocked). */
	get unreachable() {
		return this.status === 0 || !this.line;
	}
	/** What the player reads. */
	get text() {
		return this.unreachable ? t("Global Village can't be reached right now.") : say(this.line);
	}
};
/** Text counted as a reader sees it (code points): Chinese and emoji count one each. */
function codePoints(s) {
	let n = 0;
	for (const _ of s) n++;
	return n;
}
/** The first `max` code points of `s`. */
function clip(s, max) {
	if (s.length <= max) return s;
	let out = "";
	let n = 0;
	for (const ch of s) {
		if (n++ >= max) break;
		out += ch;
	}
	return out;
}
/** The limits the server keeps (design, "What it checks on every post"). */
var LIMITS = {
	caption: 140,
	name: 20,
	comment: 280,
	code: 2e5,
	thumbBytes: 40960
};
/** Where a player with no forum identity keeps the random id their visits are counted by (nothing else is in it). */
var VISITOR_KEY = "lc:visitor";
/** The visitor id kept in storage, made now if there is none (one for the page when storage refuses). */
var pageVisitor = "";
function visitorId(storage) {
	try {
		const kept = storage?.getItem("lc:visitor") ?? "";
		if (/^[0-9a-z]{12}$/.test(kept)) return kept;
	} catch {}
	if (!pageVisitor) {
		const bytes = crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(12));
		pageVisitor = Array.from(bytes, (b) => "0123456789abcdefghijklmnopqrstuvwxyz"[b % 36]).join("");
	}
	try {
		storage?.setItem(VISITOR_KEY, pageVisitor);
	} catch {}
	return pageVisitor;
}
var num = (v) => typeof v === "number" && Number.isFinite(v) ? v : Number(v) || 0;
var str = (v) => typeof v === "string" ? v : v === null || v === void 0 ? "" : String(v);
/** A time as the server writes it: ms since 1970 (an ISO date is read too). */
function toTime(v) {
	if (typeof v === "number" && Number.isFinite(v)) return v;
	if (typeof v === "string") {
		const n = Number(v);
		if (v.trim() !== "" && Number.isFinite(n)) return toTime(n);
		const d = Date.parse(v);
		if (Number.isFinite(d)) return d;
	}
	return Date.now();
}
function readPost(raw) {
	const p = raw ?? {};
	const parentRaw = p.parent;
	const parent = parentRaw && typeof parentRaw === "object" && parentRaw.id !== void 0 && parentRaw.id !== null ? {
		id: str(parentRaw.id),
		name: str(parentRaw.name),
		...parentRaw.gone === true || parentRaw.name === null || parentRaw.name === void 0 ? { gone: true } : {}
	} : null;
	return {
		id: str(p.id),
		name: str(p.name),
		caption: str(p.caption),
		created: toTime(p.created),
		likes: num(p.likes),
		comments: num(p.comments),
		copies: num(p.copies),
		liked: p.liked === true,
		mine: p.mine === true,
		parent,
		...p.newLikes !== void 0 ? { newLikes: num(p.newLikes) } : {},
		...p.newComments !== void 0 ? { newComments: num(p.newComments) } : {}
	};
}
function readComment(raw) {
	const c = raw ?? {};
	return {
		id: str(c.id),
		name: str(c.name),
		text: str(c.text),
		created: toTime(c.created),
		mine: c.mine === true
	};
}
function createForumApi(opts) {
	const base = opts.base.replace(/\/+$/, "");
	const doFetch = opts.fetch ?? ((input, init) => fetch(input, init));
	const timeoutMs = opts.timeoutMs ?? 1e4;
	/** The identity for this page: what storage holds, or what it would not take. */
	let held = readIdentity(opts.storage);
	let making = null;
	const keep = (who) => {
		held = who;
		try {
			opts.storage?.setItem(FORUM_KEY, JSON.stringify(who));
		} catch {}
	};
	const current = () => readIdentity(opts.storage) ?? held;
	/** Forgets an identity the server does not know any more. */
	const forget = () => {
		held = null;
		try {
			opts.storage?.setItem(FORUM_KEY, "null");
		} catch {}
	};
	const unknown = (e) => e instanceof ForumError && e.line === "This browser's Global Village identity wasn't recognised.";
	async function call(method, path, body, secret) {
		const stop = new AbortController();
		const timer = setTimeout(() => stop.abort(), timeoutMs);
		let res;
		try {
			const headers = {};
			if (body !== void 0) headers["Content-Type"] = "application/json";
			if (secret) headers.Authorization = `Bearer ${secret}`;
			res = await doFetch(`${base}${path}`, {
				method,
				headers,
				signal: stop.signal,
				...body !== void 0 ? { body: JSON.stringify(body) } : {}
			});
		} catch {
			clearTimeout(timer);
			throw new ForumError(0, "");
		}
		try {
			const text = await res.text();
			let data = null;
			try {
				data = text ? JSON.parse(text) : null;
			} catch {
				data = null;
			}
			if (!res.ok) {
				const line = data && typeof data === "object" && typeof data.error === "string" ? data.error : "";
				throw new ForumError(line ? res.status : 0, line);
			}
			return data;
		} catch (e) {
			if (e instanceof ForumError) throw e;
			throw new ForumError(0, "");
		} finally {
			clearTimeout(timer);
		}
	}
	const identity = () => {
		const have = current();
		if (have) return Promise.resolve(have);
		making ??= call("POST", "/v1/players").then((r) => {
			const id = str(r?.id), secret = str(r?.secret);
			if (!id || !secret) throw new ForumError(0, "");
			const who = {
				id,
				secret
			};
			keep(who);
			return who;
		}).finally(() => {
			making = null;
		});
		return making;
	};
	const authed = async (method, path, body) => {
		try {
			return await call(method, path, body, (await identity()).secret);
		} catch (e) {
			if (!unknown(e)) throw e;
			const name = current()?.name;
			forget();
			const who = await identity();
			if (name) {
				await call("PUT", "/v1/me", { name }, who.secret);
				keep({
					...who,
					name
				});
			}
			return call(method, path, body, who.secret);
		}
	};
	/** Reads that work without an identity, but say who is asking when there is one (liked, mine). */
	const read = async (path) => {
		try {
			return await call("GET", path, void 0, current()?.secret);
		} catch (e) {
			if (!unknown(e)) throw e;
			forget();
			return call("GET", path, void 0);
		}
	};
	const enc = encodeURIComponent;
	return {
		me: current,
		identity,
		async setName(name) {
			const clean = clip(name.trim(), LIMITS.name);
			const who = await identity();
			if (who.name === clean) return;
			await call("PUT", "/v1/me", { name: clean }, who.secret);
			keep({
				...current() ?? who,
				name: clean
			});
		},
		async posts(tab, after) {
			const data = await read(`/v1/posts?tab=${tab}${after ? `&after=${enc(after)}` : ""}`);
			const list = Array.isArray(data?.posts) ? data.posts : [];
			const next = data?.next ?? null;
			return {
				posts: list.map(readPost),
				next: next === null || next === void 0 || next === "" ? null : str(next)
			};
		},
		async post(id) {
			const data = await read(`/v1/posts/${enc(id)}`);
			const thread = (Array.isArray(data?.commentList) ? data.commentList : []).map(readComment).sort((a, b) => a.created - b.created);
			const earlier = data?.earlierComments;
			return {
				...readPost(data),
				code: str(data?.code),
				thread,
				earlier: earlier ? str(earlier) : null
			};
		},
		async earlierComments(id, before) {
			const data = await read(`/v1/posts/${enc(id)}/comments?before=${enc(before)}`);
			return {
				thread: (Array.isArray(data?.commentList) ? data.commentList : []).map(readComment).sort((a, b) => a.created - b.created),
				earlier: data?.earlierComments ? str(data.earlierComments) : null
			};
		},
		async publish(p) {
			const picture = p.picture.replace(/^data:image\/jpeg;base64,/, "");
			const small = p.thumb?.replace(/^data:image\/jpeg;base64,/, "") ?? "";
			const thumb = small && small.length * 3 / 4 <= LIMITS.thumbBytes ? small : null;
			const data = await authed("POST", "/v1/posts", {
				code: p.code,
				caption: p.caption,
				picture,
				...thumb ? { thumb } : {},
				...p.parent ? { parent: p.parent } : {}
			});
			const who = current();
			if (who && !who.posted) keep({
				...who,
				posted: true
			});
			return str(data?.id);
		},
		remove: (id) => authed("DELETE", `/v1/posts/${enc(id)}`),
		like: (id, on) => authed(on ? "PUT" : "DELETE", `/v1/posts/${enc(id)}/like`),
		copied: (id) => authed("POST", `/v1/posts/${enc(id)}/copied`),
		async comment(id, text) {
			const c = readComment(await authed("POST", `/v1/posts/${enc(id)}/comments`, { text }));
			return {
				...c,
				mine: true,
				name: c.name || current()?.name || "",
				text: c.text || text
			};
		},
		removeComment: (id) => authed("DELETE", `/v1/comments/${enc(id)}`),
		async news() {
			const who = current();
			if (!who) return {
				likes: 0,
				comments: 0
			};
			const data = await call("GET", "/v1/me/news", void 0, who.secret);
			return {
				likes: num(data?.likes),
				comments: num(data?.comments)
			};
		},
		async seen(what) {
			const who = current();
			if (who) await call("POST", "/v1/me/seen", { what }, who.secret);
		},
		async visited(id) {
			const who = current();
			await call("POST", `/v1/posts/${enc(id)}/visited`, who ? {} : { visitor: visitorId(opts.storage) }, who?.secret);
		},
		picture: (id) => `${base}/pics/${enc(id)}.jpg`,
		thumb: (id) => `${base}/pics/${enc(id)}.t.jpg`,
		link: (id) => `${base}/p/${enc(id)}`
	};
}
//#endregion
//#region vendor/littlecity/src/forum/glyphs.ts
var DRAWINGS = {
	comment: `<path d="M7.4 11.6 Q7.6 8.4 11 8.4 L37.2 8.2 Q40.6 8.4 40.6 11.8 L40.4 29 Q40.2 32.2 37 32.2 L21.6 32.4 L13 40.2 L14 32.4 L10.8 32.4 Q7.6 32.2 7.6 29 Z" fill="${PALETTE.white}" stroke-width="2.4"/><path stroke-width="2" d="M14 17 Q23.6 16 34 17 M14 23.6 Q21 22.8 28 23.4"/>`,
	copy: `<path d="M16.6 7.8 L39.8 7.4 L40.2 30.4 L17 30.8 Z" fill="${PALETTE.white}" stroke-width="2.2"/><path d="M8 17.4 L31.2 17 L31.6 40.2 L8.4 40.6 Z" fill="${PALETTE.white}" stroke-width="2.4"/><path stroke-width="1.6" d="M10.6 38.2 Q15.4 30.6 20.4 33 Q25.6 28.8 29.6 38 Z" fill="${PALETTE.grass}"/><path stroke-width="1.6" d="M14.6 33.6 L14.6 28.4 L17.6 25.4 L20.6 28.4 L20.6 32.6 Z" fill="${PALETTE.pink}"/>`,
	back: `<path stroke-width="3" d="M20.4 12.6 L9.4 24.2 L20.6 35.4"/><path stroke-width="3" d="M10.4 24 Q24.6 23.4 39 24.4"/>`,
	send: `<path d="M6.4 22.6 L41.6 8.6 L31.4 40.4 L22.6 28 Z" fill="${PALETTE.white}" stroke-width="2.4"/><path stroke-width="2" d="M22.6 28 L41.6 8.6"/>`,
	camera: `<path d="M6.6 15.6 L16 15.4 L19 10.6 L29.4 10.4 L32.4 15.2 L41.4 15.2 L41.2 37.6 L6.8 37.8 Z" fill="${PALETTE.white}" stroke-width="2.4"/><circle cx="24" cy="26" r="7.2" fill="${PALETTE.glass}" stroke-width="2.2"/>`
};
/** SVG markup for one of the forum's drawings (sized by the box it is put in, like icon()). */
function glyph(id) {
	return `<svg class="lc-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false" fill="none" stroke="${PALETTE.ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><g filter="url(#lc-wobble)">${DRAWINGS[id] ?? ""}</g></svg>`;
}
//#endregion
//#region vendor/littlecity/src/forum/post.ts
/** A heart that likes and takes back: filled when liked, with the count beside it. */
function heartButton(post, onToggle, cls = "") {
	const count = el("span", { class: "lc-forum-n" });
	const button = el("button", {
		class: `lc-btn lc-forum-heart ${cls}`.trim(),
		attrs: {
			type: "button",
			"data-forum": "like"
		}
	}, [el("span", {
		class: "lc-forum-glyph",
		html: icon("heart")
	}), count]);
	const show = (p) => {
		count.textContent = String(p.likes);
		button.setAttribute("aria-pressed", String(p.liked));
		button.classList.toggle("lc-liked", p.liked);
		const label = p.liked ? t("Take back your like") : t("Like");
		button.setAttribute("aria-label", `${label} (${p.likes})`);
		button.title = label;
	};
	show(post);
	button.addEventListener("click", (e) => {
		e.stopPropagation();
		onToggle(button.getAttribute("aria-pressed") !== "true");
	});
	return {
		el: button,
		show
	};
}
/** Likes a post or takes the like back, at once on screen; put back if the server says no. */
function toggleLike(api, post, liked, shown, say) {
	const before = {
		liked: post.liked,
		likes: post.likes
	};
	if (before.liked === liked) return;
	post.liked = liked;
	post.likes = Math.max(0, post.likes + (liked ? 1 : -1));
	shown(post);
	if (liked);
	api.like(post.id, liked).catch((e) => {
		post.liked = before.liked;
		post.likes = before.likes;
		shown(post);
		say(e instanceof ForumError ? e.text : t("Global Village can't be reached right now."));
	});
}
/** "mira · 2 hours ago" and, for a copy, "built on tom's town" (a link to it) or "built on a town that is gone". */
function metaLine(post, now, openParent) {
	const meta = el("div", { class: "lc-forum-meta" }, [el("b", {
		class: "lc-forum-who",
		text: post.name
	}), el("span", { text: ` · ${whenText(post.created, now)}` })]);
	if (post.parent) {
		meta.append(el("span", { text: " · " }));
		if (post.parent.gone || !openParent) meta.append(el("span", {
			class: "lc-forum-parent",
			text: post.parent.gone ? t("built on a town that is gone") : t("built on {name}'s town", { name: post.parent.name })
		}));
		else {
			const parentId = post.parent.id;
			meta.append(el("button", {
				class: "lc-forum-link",
				text: t("built on {name}'s town", { name: post.parent.name }),
				attrs: {
					type: "button",
					"data-forum": "parent"
				},
				on: { click: () => openParent(parentId) }
			}));
		}
	}
	return meta;
}
/** The name a post or a comment goes out under: what was typed, or Anonymous (in the writer's own language) when nothing was. */
function nameOr(name) {
	return name.trim() || t("Anonymous");
}
/** A text box that holds at most `max` characters as a reader counts them (code points). */
function limitTo(input, max, counter) {
	const update = () => {
		if (codePoints(input.value) > max) input.value = clip(input.value, max);
		if (counter) counter.textContent = `${codePoints(input.value)}/${max}`;
	};
	input.addEventListener("input", update);
	update();
	return update;
}
function createPostView(host, id) {
	const now = () => host.now?.() ?? Date.now();
	const body = el("div", {
		class: "lc-forum-post-body",
		attrs: { "data-forum": "post-body" }
	});
	const backButton = el("button", {
		class: "lc-btn lc-round lc-forum-back-btn",
		title: t("Back"),
		attrs: {
			type: "button",
			"aria-label": t("Back"),
			"data-forum": "back"
		}
	}, [el("span", {
		class: "lc-btn-icon",
		html: glyph("back")
	})]);
	backButton.addEventListener("click", () => host.back());
	const close = iconButton("close", t("Close"), {
		class: "lc-round",
		attrs: { "data-forum": "close" },
		on: { click: () => host.close() }
	});
	const root = el("div", {
		class: "lc-pop lc-forum-post",
		attrs: {
			role: "dialog",
			"aria-modal": "true",
			"aria-label": t("A town in Global Village"),
			"data-forum": "post",
			"data-post": id
		}
	}, [el("div", { class: "lc-forum-post-head" }, [backButton, close]), body]);
	const wait = () => body.replaceChildren(el("p", {
		class: "lc-forum-wait",
		text: t("Fetching the town…")
	}));
	const failed = (e) => {
		const gone = e instanceof ForumError && e.status === 404;
		const text = gone ? t("That town is gone.") : e instanceof ForumError ? e.text : t("Global Village can't be reached right now.");
		if (!gone && (!(e instanceof ForumError) || e.unreachable));
		body.replaceChildren(el("div", {
			class: "lc-forum-state",
			attrs: { "data-forum": gone ? "gone" : "unreachable" }
		}, [el("p", { text }), gone ? null : el("button", {
			class: "lc-text-btn lc-primary",
			text: t("Try again"),
			attrs: {
				type: "button",
				"data-forum": "retry"
			},
			on: { click: () => void load() }
		})]));
	};
	const show = (post) => {
		const picture = el("div", { class: "lc-forum-post-pic" }, [el("img", { attrs: {
			src: host.api.picture(post.id),
			alt: t("A picture of the town"),
			draggable: "false"
		} })]);
		const caption = post.caption ? el("p", {
			class: "lc-forum-post-caption",
			text: post.caption,
			attrs: { "data-forum": "caption" }
		}) : null;
		const meta = metaLine(post, now(), (pid) => host.openPost(pid));
		const town = {
			id: post.id,
			name: post.name,
			code: post.code
		};
		const visit = el("button", {
			class: "lc-text-btn lc-primary",
			text: t("Visit"),
			attrs: {
				type: "button",
				"data-forum": "visit"
			}
		});
		visit.addEventListener("click", () => {
			const reason = host.app.visit(town, {
				back: () => host.reopen(post.id),
				copied: () => {
					countCopy(host.api, post.id);
					post.copies++;
					host.changed(post);
				}
			});
			if (reason) return host.say(reason);
			host.api.visited(post.id).catch(() => void 0);
			host.close();
		});
		const heart = heartButton(post, (liked) => toggleLike(host.api, post, liked, (p) => (heart.show(p), host.changed(p)), host.say), "lc-forum-heart-big");
		const share = el("button", {
			class: "lc-text-btn",
			text: t("Share"),
			attrs: {
				type: "button",
				"data-forum": "share"
			}
		});
		share.addEventListener("click", () => void sharePost(host, post.id));
		const actions = el("div", { class: "lc-forum-actions" }, [
			visit,
			heart.el,
			share
		]);
		if (post.mine) {
			const del = el("button", {
				class: "lc-text-btn lc-forum-quiet",
				text: t("Delete"),
				attrs: {
					type: "button",
					"data-forum": "delete"
				}
			});
			del.addEventListener("click", () => askDelete());
			actions.append(del);
		}
		const askDelete = () => {
			if (root.querySelector(".lc-forum-ask")) return;
			const ask = el("div", {
				class: "lc-forum-ask",
				attrs: { "data-forum": "delete-ask" }
			}, [el("p", { text: t("Delete this post? The town itself stays in My towns.") }), el("div", { class: "lc-confirm-buttons" }, [el("button", {
				class: "lc-text-btn lc-primary",
				text: t("Delete"),
				attrs: {
					type: "button",
					"data-forum": "delete-yes"
				},
				on: { click: () => {
					ask.remove();
					host.api.remove(post.id).then(() => {
						host.say(t("Post deleted."));
						host.removed(post.id);
					}, (e) => host.say(e instanceof ForumError ? e.text : t("Global Village can't be reached right now.")));
				} }
			}), el("button", {
				class: "lc-text-btn",
				text: t("Keep it"),
				attrs: {
					type: "button",
					"data-forum": "delete-no"
				},
				on: { click: () => ask.remove() }
			})])]);
			actions.after(ask);
		};
		const list = el("ol", {
			class: "lc-forum-comments",
			attrs: { "data-forum": "comments" }
		});
		const row = (c) => {
			const li = el("li", {
				class: "lc-forum-comment",
				attrs: { "data-comment": c.id }
			}, [
				el("b", {
					class: "lc-forum-who",
					text: c.name
				}),
				el("span", {
					class: "lc-forum-said",
					text: c.text
				}),
				el("small", {
					class: "lc-forum-when",
					text: whenText(c.created, now())
				})
			]);
			if (c.mine) li.append(el("button", {
				class: "lc-forum-link lc-forum-del",
				text: t("Delete"),
				attrs: {
					type: "button",
					"data-forum": "comment-delete"
				},
				on: { click: () => host.api.removeComment(c.id).then(() => {
					li.remove();
					post.thread = post.thread.filter((x) => x.id !== c.id);
					post.comments = Math.max(0, post.comments - 1);
					host.changed(post);
					showCount();
				}, (e) => host.say(e instanceof ForumError ? e.text : t("Global Village can't be reached right now."))) }
			}));
			return li;
		};
		const countLine = el("h3", { class: "lc-forum-comments-head" });
		const showCount = () => {
			countLine.textContent = post.comments ? t({
				one: "{n} comment",
				other: "{n} comments"
			}, { n: post.comments }) : t("No comments yet.");
		};
		showCount();
		list.replaceChildren(...post.thread.map(row));
		let before = post.earlier;
		const earlier = el("button", {
			class: "lc-text-btn lc-forum-earlier",
			text: t("Earlier comments"),
			attrs: {
				type: "button",
				"data-forum": "earlier"
			}
		});
		earlier.toggleAttribute("hidden", !before);
		earlier.addEventListener("click", () => {
			if (!before) return;
			earlier.disabled = true;
			host.api.earlierComments(post.id, before).then((page) => {
				post.thread.unshift(...page.thread);
				list.prepend(...page.thread.map(row));
				before = page.earlier;
				earlier.toggleAttribute("hidden", !before);
				earlier.disabled = false;
			}, (e) => {
				earlier.disabled = false;
				host.say(e instanceof ForumError ? e.text : t("Global Village can't be reached right now."));
			});
		});
		const nameBox = host.api.me()?.name ? null : el("input", {
			class: "lc-forum-input lc-forum-name",
			attrs: {
				type: "text",
				placeholder: t("Your name"),
				"aria-label": t("Your name"),
				autocomplete: "nickname",
				enterkeyhint: "next",
				"data-forum": "name"
			}
		});
		if (nameBox) limitTo(nameBox, LIMITS.name);
		const text = el("textarea", {
			class: "lc-forum-input lc-forum-text",
			attrs: {
				rows: "2",
				placeholder: t("Say something…"),
				"aria-label": t("Say something…"),
				enterkeyhint: "send",
				"data-forum": "comment-text"
			}
		});
		const counter = el("small", {
			class: "lc-forum-counter",
			attrs: { "aria-hidden": "true" }
		});
		const recount = limitTo(text, LIMITS.comment, counter);
		const send = el("button", {
			class: "lc-text-btn lc-primary lc-forum-send",
			text: t("Send"),
			attrs: {
				type: "button",
				"data-forum": "send"
			}
		});
		let sending = false;
		const submit = async () => {
			const said = text.value.trim();
			if (sending || !said) return;
			const name = nameBox ? nameOr(nameBox.value) : "";
			sending = true;
			send.disabled = true;
			try {
				if (nameBox) await host.api.setName(name);
				const c = await host.api.comment(post.id, said);
				post.thread.push(c);
				post.comments++;
				list.append(row(c));
				text.value = "";
				recount();
				nameBox?.remove();
				showCount();
				host.changed(post);
				list.lastElementChild?.scrollIntoView?.({ block: "nearest" });
			} catch (e) {
				host.say(e instanceof ForumError ? e.text : t("Global Village can't be reached right now."));
			} finally {
				sending = false;
				send.disabled = false;
			}
		};
		send.addEventListener("click", () => void submit());
		text.addEventListener("keydown", (e) => {
			if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
				e.preventDefault();
				submit();
			}
		});
		text.addEventListener("focus", () => setTimeout(() => form.scrollIntoView?.({ block: "end" }), 300));
		const form = el("div", {
			class: "lc-forum-say",
			attrs: { "data-forum": "say" }
		}, [nameBox, el("div", { class: "lc-forum-say-row" }, [el("div", { class: "lc-forum-say-box" }, [text, counter]), send])]);
		body.replaceChildren(picture, ...caption ? [caption] : [], meta, actions, el("section", { class: "lc-forum-thread" }, [
			countLine,
			earlier,
			list,
			form
		]));
	};
	let ticket = 0;
	const load = async () => {
		const mine = ++ticket;
		wait();
		try {
			const post = await host.api.post(id);
			if (mine === ticket) show(post);
		} catch (e) {
			if (mine === ticket) failed(e);
		}
	};
	load();
	return {
		el: root,
		id
	};
}
/** A copy made: counted on the server (once per player; the identity made silently if need be) when it can be reached. The copy is the player's either way. */
function countCopy(api, id) {
	api.copied(id).catch(() => void 0);
}
/** Share: the post's link copied, or shown to copy by hand. */
async function sharePost(host, id) {
	const link = host.api.link(id);
	if (await copyText(link)) host.say(t("Link copied"));
	else if (host.linkBox) host.linkBox(t("Copy this link to share the town:"), link);
	else host.say(link);
}
//#endregion
//#region vendor/littlecity/src/forum/publish.ts
/** Why the town on screen cannot be posted, or null. */
function cannotPost(town) {
	if (town.visiting) return t("Make a copy first.");
	if (!town.worth) return t("Build something first.");
	if (town.code.length > LIMITS.code) return t("This town is too big to post.");
	return null;
}
/** Why what was typed cannot be sent, or null: a name of up to 20 characters (none is Anonymous), a caption of up to 140 (code points). */
function checkWords(name, caption) {
	if (codePoints(name.trim()) > LIMITS.name) return t("A name is 1 to 20 characters.");
	if (codePoints(caption.trim()) > LIMITS.caption) return t("A caption is at most 140 characters.");
	return null;
}
function createPublishDialog(host) {
	const town = host.app.town();
	let picture = host.app.picture();
	const img = el("img", { attrs: {
		alt: t("A picture of the town"),
		draggable: "false"
	} });
	const showPicture = () => {
		if (picture) img.setAttribute("src", picture.full);
		else img.removeAttribute("src");
	};
	showPicture();
	const retake = el("button", {
		class: "lc-text-btn lc-forum-retake",
		attrs: {
			type: "button",
			"data-forum": "retake"
		}
	}, [el("span", {
		class: "lc-forum-glyph",
		html: glyph("camera")
	}), el("span", { text: t("Retake") })]);
	retake.addEventListener("click", () => host.retake(() => {
		picture = host.app.picture();
		showPicture();
	}));
	const me = host.api.me();
	const name = el("input", {
		class: "lc-forum-input",
		attrs: {
			type: "text",
			id: "lc-forum-pub-name",
			value: me?.name ?? "",
			placeholder: t("Anonymous"),
			autocomplete: "nickname",
			enterkeyhint: "next",
			"data-forum": "pub-name"
		}
	});
	name.value = me?.name ?? "";
	limitTo(name, LIMITS.name);
	const counter = el("small", {
		class: "lc-forum-counter",
		attrs: { "data-forum": "pub-count" }
	});
	const caption = el("textarea", {
		class: "lc-forum-input lc-forum-caption-box",
		attrs: {
			id: "lc-forum-pub-caption",
			rows: "3",
			"data-forum": "pub-caption"
		}
	});
	limitTo(caption, LIMITS.caption, counter);
	const cancel = el("button", {
		class: "lc-text-btn",
		text: t("Cancel"),
		attrs: {
			type: "button",
			"data-forum": "pub-cancel"
		},
		on: { click: () => host.cancel() }
	});
	const post = el("button", {
		class: "lc-text-btn lc-primary",
		text: host.preview ? t("Post (preview: not sent)") : t("Post"),
		attrs: {
			type: "button",
			"data-forum": "pub-post"
		}
	});
	const why = el("p", {
		class: "lc-forum-why",
		attrs: {
			hidden: "",
			"data-forum": "pub-why"
		}
	});
	const refuse = cannotPost(town);
	if (refuse) {
		why.textContent = refuse;
		why.removeAttribute("hidden");
		post.disabled = true;
	}
	let sending = false;
	post.addEventListener("click", async () => {
		if (sending || refuse) return;
		if (host.preview) {
			host.cancel();
			return host.say(t("Preview: nothing was sent."));
		}
		const wrong = checkWords(name.value, caption.value) ?? (picture ? null : t("The picture could not be taken."));
		if (wrong) {
			why.textContent = wrong;
			why.removeAttribute("hidden");
			return;
		}
		sending = true;
		post.disabled = true;
		post.textContent = t("Posting…");
		try {
			await host.api.setName(nameOr(name.value));
			const said = caption.value.trim();
			const id = await host.api.publish({
				code: town.code,
				caption: said,
				picture: picture.full,
				thumb: picture.thumb,
				parent: town.from
			});
			said.length, town.from, { ...host.app.flying?.() ? { from: "fly" } : {} };
			host.posted(id);
			host.say(t("Posted"));
		} catch (e) {
			why.textContent = e instanceof ForumError ? e.text : t("Global Village can't be reached right now.");
			why.removeAttribute("hidden");
			post.disabled = false;
			post.textContent = t("Post");
		} finally {
			sending = false;
		}
	});
	return { el: el("div", {
		class: "lc-pop lc-forum-publish",
		attrs: {
			role: "dialog",
			"aria-modal": "true",
			"aria-label": t("Post my town"),
			"data-forum": "publish"
		}
	}, [
		el("div", { class: "lc-forum-pub-head" }, [el("h2", { text: t("Post my town") }), iconButton("close", t("Close"), {
			class: "lc-round",
			attrs: { "data-forum": "pub-close" },
			on: { click: () => host.cancel() }
		})]),
		el("div", { class: "lc-forum-pub-pic" }, [img]),
		el("div", { class: "lc-forum-pub-note" }, [el("small", { text: t("The picture is what you see now.") }), retake]),
		el("label", {
			class: "lc-forum-label",
			text: t("Your name"),
			attrs: { for: "lc-forum-pub-name" }
		}),
		name,
		el("label", {
			class: "lc-forum-label",
			text: t("Say something about it (optional)"),
			attrs: { for: "lc-forum-pub-caption" }
		}),
		el("div", { class: "lc-forum-say-box" }, [caption, counter]),
		why,
		el("div", { class: "lc-confirm-buttons lc-forum-pub-buttons" }, [cancel, post])
	]) };
}
/** How near the end of the list (px) the next page is fetched. */
var MORE_PX = 600;
var TABS = [
	"top",
	"new",
	"mine"
];
function createForum(opts) {
	const api = opts.api ?? createForumApi({
		base: opts.base,
		storage: opts.storage
	});
	const now = () => opts.now?.() ?? Date.now();
	const notes = el("div", {
		class: "lc-toasts lc-forum-notes",
		attrs: {
			"aria-live": "polite",
			"data-forum": "notes"
		}
	});
	const say = (text) => {
		if (!isOpen()) return opts.say(text);
		const node = el("div", {
			class: "lc-card lc-toast",
			text,
			attrs: { "data-ui": "toast" }
		});
		node.addEventListener("animationend", () => node.remove());
		notes.append(node);
	};
	const linkBox = (text, link) => {
		if (!isOpen()) return opts.linkBox?.(text, link) ?? opts.say(link);
		const input = el("input", { attrs: {
			type: "text",
			readonly: "",
			value: link,
			"aria-label": t("Link")
		} });
		const node = el("div", {
			class: "lc-card lc-link-box",
			attrs: { "data-ui": "link-box" }
		}, [
			el("span", { text }),
			input,
			el("button", {
				class: "lc-text-btn",
				text: t("Done"),
				attrs: { type: "button" },
				on: { click: () => node.remove() }
			})
		]);
		notes.append(node);
		input.focus();
		input.select();
	};
	const fresh = () => ({
		posts: [],
		next: null,
		status: "idle",
		error: "",
		more: "idle",
		ticket: 0,
		scroll: 0
	});
	const tabs = {
		top: fresh(),
		new: fresh(),
		mine: fresh()
	};
	let tab = "top";
	const tabLabel = (id) => id === "top" ? t("Top") : id === "new" ? t("New") : t("Mine");
	const tabButtons = TABS.map((id) => el("button", {
		class: "lc-forum-tab",
		text: tabLabel(id),
		attrs: {
			type: "button",
			role: "tab",
			"aria-selected": "false",
			"data-tab": id
		},
		on: { click: () => showTab(id) }
	}));
	const close = iconButton("close", t("Close"), {
		class: "lc-round lc-forum-close",
		attrs: { "data-forum": "close" },
		on: { click: () => api_.close() }
	});
	const postMine = el("button", {
		class: "lc-text-btn lc-primary lc-forum-post-mine",
		text: t("Post my town"),
		attrs: {
			type: "button",
			"data-forum": "post-mine"
		},
		on: { click: () => openPublish() }
	});
	const postNote = el("small", {
		class: "lc-forum-post-note",
		text: t("Make a copy first."),
		attrs: { hidden: "" }
	});
	const grid = el("div", {
		class: "lc-forum-grid",
		attrs: {
			"data-forum": "grid",
			role: "tabpanel"
		}
	});
	const panel = el("div", {
		class: "lc-pop lc-forum",
		attrs: {
			role: "dialog",
			"aria-modal": "true",
			"aria-label": t("Global Village"),
			"data-forum": "sheet"
		}
	}, [
		el("div", { class: "lc-forum-head" }, [
			el("h2", {}, [el("span", {
				class: "lc-forum-title-icon",
				html: icon("village")
			}), el("span", { text: t("Global Village") })]),
			el("div", {
				class: "lc-forum-tabs",
				attrs: { role: "tablist" }
			}, tabButtons),
			close
		]),
		el("div", { class: "lc-forum-bar" }, [postNote, postMine]),
		grid
	]);
	const chip = el("div", {
		class: "lc-card lc-forum-retake-chip",
		attrs: {
			hidden: "",
			"aria-live": "polite",
			"data-forum": "retake-chip"
		}
	});
	const back = el("div", {
		class: "lc-forum-back",
		attrs: {
			hidden: "",
			"data-ui": "forum-sheet"
		}
	}, [
		panel,
		chip,
		notes
	]);
	back.addEventListener("pointerdown", (e) => {
		if (e.target === back) api_.back();
	});
	back.addEventListener("keydown", (e) => {
		e.stopPropagation();
		if (e.key === "Escape") api_.back();
	});
	back.addEventListener("keyup", (e) => e.stopPropagation());
	const vv = typeof window !== "undefined" ? window.visualViewport : null;
	const fit = () => {
		if (!vv) return;
		back.style.height = `${Math.round(vv.height)}px`;
		back.style.top = `${Math.round(vv.offsetTop)}px`;
	};
	const watchViewport = (on) => {
		if (!vv) return;
		if (on) {
			vv.addEventListener("resize", fit);
			vv.addEventListener("scroll", fit);
			fit();
		} else {
			vv.removeEventListener("resize", fit);
			vv.removeEventListener("scroll", fit);
			back.style.height = "";
			back.style.top = "";
		}
	};
	/** The cards on screen, by post: kept in step when a post's counts change elsewhere. */
	const shown = /* @__PURE__ */ new Map();
	const card = (post, inMine) => {
		const pic = el("button", {
			class: "lc-forum-pic",
			attrs: {
				type: "button",
				"aria-label": post.caption ? t("Open {name}", { name: post.caption }) : t("Open {name}'s town", { name: post.name }),
				"data-forum": "open"
			}
		}, [el("img", { attrs: {
			src: api.thumb(post.id),
			alt: "",
			loading: "lazy",
			decoding: "async",
			draggable: "false",
			width: "320",
			height: "200"
		} })]);
		pic.addEventListener("click", () => openPost(post.id));
		const caption = el("p", {
			class: "lc-forum-caption",
			text: post.caption,
			attrs: { "data-forum": "caption" }
		});
		if (!post.caption) caption.classList.add("lc-forum-caption-none");
		const heart = heartButton(post, (liked) => toggleLike(api, post, liked, changed, say));
		const comments = el("span", {
			class: "lc-forum-count",
			attrs: { "data-forum": "comments" }
		});
		const copies = el("span", {
			class: "lc-forum-count",
			attrs: { "data-forum": "copies" }
		});
		const news = inMine ? el("div", {
			class: "lc-forum-news",
			attrs: { "data-forum": "news" }
		}) : null;
		const refresh = (p) => {
			heart.show(p);
			comments.replaceChildren(el("span", {
				class: "lc-forum-glyph",
				html: glyph("comment")
			}), el("span", {
				class: "lc-forum-n",
				text: String(p.comments)
			}));
			comments.setAttribute("title", t({
				one: "{n} comment",
				other: "{n} comments"
			}, { n: p.comments }));
			copies.replaceChildren(el("span", {
				class: "lc-forum-glyph",
				html: glyph("copy")
			}), el("span", {
				class: "lc-forum-n",
				text: String(p.copies)
			}));
			copies.setAttribute("title", t({
				one: "{n} copy",
				other: "{n} copies"
			}, { n: p.copies }));
			if (news) {
				const bits = [];
				if (p.newLikes) bits.push(t("+{n} ♥", { n: p.newLikes }));
				if (p.newComments) bits.push(t({
					one: "{n} new comment",
					other: "{n} new comments"
				}, { n: p.newComments }));
				news.textContent = bits.join(" · ");
				news.toggleAttribute("hidden", bits.length === 0);
			}
		};
		refresh(post);
		shown.set(post.id, refresh);
		const node = el("article", {
			class: "lc-forum-card",
			attrs: { "data-post": post.id }
		}, [
			pic,
			news,
			caption,
			metaLine(post, now()),
			el("div", { class: "lc-forum-counts" }, [
				heart.el,
				comments,
				copies
			])
		]);
		node.addEventListener("click", (e) => {
			const target = e.target;
			if (target?.closest?.(".lc-forum-heart, .lc-forum-link")) return;
			if (target?.closest?.(".lc-forum-pic")) return;
			openPost(post.id);
		});
		return node;
	};
	/** A post's counts changed (a like, a comment, a copy): every list holding it, and its card, follow. */
	const changed = (p) => {
		for (const id of TABS) {
			const mine = tabs[id].posts.find((x) => x.id === p.id);
			if (mine && mine !== p) Object.assign(mine, {
				likes: p.likes,
				liked: p.liked,
				comments: p.comments,
				copies: p.copies
			});
		}
		shown.get(p.id)?.(p);
	};
	const state = (msg, kind, button) => el("div", {
		class: "lc-forum-state",
		attrs: { "data-forum": kind }
	}, [el("p", { text: msg }), button ?? null]);
	const render = () => {
		const s = tabs[tab];
		shown.clear();
		for (const b of tabButtons) b.setAttribute("aria-selected", String(b.dataset.tab === tab));
		if (s.status === "loading" || s.status === "idle") return grid.replaceChildren(state(t("Fetching towns…"), "loading"));
		if (s.status === "failed") return grid.replaceChildren(state(s.error, "unreachable", el("button", {
			class: "lc-text-btn lc-primary",
			text: t("Try again"),
			attrs: {
				type: "button",
				"data-forum": "retry"
			},
			on: { click: () => void load(tab, true) }
		})));
		if (s.posts.length === 0) {
			if (tab === "mine") {
				const again = el("button", {
					class: "lc-text-btn lc-primary",
					text: t("Post my town"),
					attrs: {
						type: "button",
						"data-forum": "post-first"
					},
					on: { click: () => openPublish() }
				});
				again.disabled = postMine.disabled;
				return grid.replaceChildren(state(t("You haven't posted a town yet."), "empty", again));
			}
			return grid.replaceChildren(state(t("No towns yet. Post the first one."), "empty"));
		}
		const cards = s.posts.map((p) => card(p, tab === "mine"));
		const foot = s.more === "loading" ? el("p", {
			class: "lc-forum-more",
			text: t("Fetching more…")
		}) : s.more === "failed" ? el("div", { class: "lc-forum-more" }, [el("button", {
			class: "lc-text-btn",
			text: t("Try again"),
			attrs: {
				type: "button",
				"data-forum": "more-retry"
			},
			on: { click: () => void more() }
		})]) : null;
		grid.replaceChildren(...cards, ...foot ? [foot] : []);
	};
	const failText = (e) => e instanceof ForumError ? e.text : t("Global Village can't be reached right now.");
	let unreachableSaid = false;
	const noAnswer = (e, where) => {
		if ((!(e instanceof ForumError) || e.unreachable) && !unreachableSaid) unreachableSaid = true;
	};
	const load = async (which, again = false) => {
		const s = tabs[which];
		const ticket = ++s.ticket;
		s.status = "loading";
		s.more = "idle";
		if (which === tab) render();
		try {
			const page = await api.posts(which);
			if (ticket !== s.ticket) return;
			s.posts = page.posts;
			s.next = page.next;
			s.status = "ready";
			if (which === "mine" && api.me()) api.seen("mine").catch(() => void 0);
		} catch (e) {
			if (ticket !== s.ticket) return;
			s.status = "failed";
			s.error = failText(e);
			noAnswer(e, again ? "retry" : which);
		}
		if (which === tab && isOpen()) {
			render();
			grid.scrollTop = 0;
		}
	};
	const more = async () => {
		const s = tabs[tab];
		if (s.status !== "ready" || s.more === "loading" || !s.next) return;
		const which = tab;
		const ticket = s.ticket;
		s.more = "loading";
		const keep = grid.scrollTop;
		render();
		grid.scrollTop = keep;
		try {
			const page = await api.posts(which, s.next);
			if (ticket !== s.ticket) return;
			const have = new Set(s.posts.map((p) => p.id));
			s.posts.push(...page.posts.filter((p) => !have.has(p.id)));
			s.next = page.next;
			s.more = "idle";
		} catch (e) {
			if (ticket !== s.ticket) return;
			s.more = "failed";
			noAnswer(e, "more");
		}
		if (which === tab && isOpen()) {
			const at = grid.scrollTop;
			render();
			grid.scrollTop = at;
		}
	};
	grid.addEventListener("scroll", () => {
		if (grid.scrollTop + grid.clientHeight > grid.scrollHeight - MORE_PX) more();
	});
	const showTab = (which) => {
		if (which === tab && tabs[which].status !== "idle") return;
		tabs[tab].scroll = grid.scrollTop;
		tab = which;
		load(which);
	};
	let post = null;
	let dialog = null;
	/** The dialog was opened with the forum shut (My towns' Post): cancelling shuts it again. */
	let dialogAlone = false;
	const isOpen = () => !back.hasAttribute("hidden");
	const show = () => {
		if (isOpen()) return;
		back.removeAttribute("hidden");
		watchViewport(true);
		unreachableSaid = false;
		opts.changed?.(true);
	};
	const closePost = () => {
		if (!post) return;
		post.el.remove();
		post = null;
		panel.removeAttribute("hidden");
	};
	const closeDialog = () => {
		dialog?.remove();
		dialog = null;
	};
	const refreshPostMine = () => {
		const visiting = opts.app.town().visiting;
		postMine.disabled = visiting;
		postNote.toggleAttribute("hidden", !visiting);
		postMine.title = visiting ? t("Make a copy first.") : t("Post my town");
	};
	const openPost = (id) => {
		show();
		closePost();
		post = createPostView({
			api,
			app: opts.app,
			say,
			linkBox,
			back: () => {
				closePost();
				if (tabs[tab].status === "idle") load(tab);
				else render();
			},
			close: () => api_.close(),
			openPost,
			reopen: (pid) => api_.openPost(pid),
			changed,
			removed: (pid) => {
				for (const which of TABS) tabs[which].posts = tabs[which].posts.filter((p) => p.id !== pid);
				closePost();
				render();
			},
			...opts.now ? { now: opts.now } : {}
		}, id);
		back.append(post.el);
		post.el.querySelector("[data-forum=\"back\"]")?.focus();
	};
	const openPublish = () => {
		if (opts.app.town().visiting) {
			say(t("Make a copy first."));
			return false;
		}
		dialogAlone = !isOpen();
		show();
		closeDialog();
		dialog = createPublishDialog({
			api,
			...opts.preview ? { preview: true } : {},
			app: opts.app,
			say,
			retake(done) {
				back.classList.add("lc-forum-retaking");
				document.activeElement?.blur?.();
				opts.retaking?.(true);
				let left = 3;
				const tick = () => {
					chip.textContent = t("Frame your town. The picture is taken in {n}…", { n: left });
				};
				chip.removeAttribute("hidden");
				tick();
				const timer = setInterval(() => {
					left--;
					if (left > 0) return tick();
					clearInterval(timer);
					chip.setAttribute("hidden", "");
					opts.retaking?.(false);
					done();
					back.classList.remove("lc-forum-retaking");
				}, 1e3);
			},
			posted() {
				if (dialogAlone && opts.app.flying?.()) {
					dialogAlone = false;
					return api_.close();
				}
				closeDialog();
				closePost();
				dialogAlone = false;
				panel.removeAttribute("hidden");
				tabs.mine = fresh();
				tab = "new";
				load("new");
			},
			cancel() {
				closeDialog();
				if (dialogAlone) api_.close();
				else panel.removeAttribute("hidden");
			}
		}).el;
		if (dialogAlone) panel.setAttribute("hidden", "");
		back.append(dialog);
		return true;
	};
	const api_ = {
		el: back,
		get isOpen() {
			return isOpen();
		},
		open(which = "top") {
			const was = isOpen();
			show();
			closeDialog();
			closePost();
			panel.removeAttribute("hidden");
			refreshPostMine();
			if (!was) {
				opts.setBadge(0);
				if (api.me()) api.seen("forum").catch(() => void 0);
			}
			tab = which;
			load(which);
			close.focus();
		},
		openPost(id) {
			const was = isOpen();
			show();
			refreshPostMine();
			if (!was) {
				panel.removeAttribute("hidden");
				if (tabs[tab].status === "idle" || tabs[tab].status === "failed") load(tab);
				else render();
			}
			openPost(id);
		},
		visitLink(id) {
			api.post(id).then((p) => {
				const reason = opts.app.visit({
					id: p.id,
					name: p.name,
					code: p.code
				}, {
					back: () => api_.openPost(p.id),
					copied: () => countCopy(api, p.id)
				});
				if (reason) return say(reason);
				api.visited(p.id).catch(() => void 0);
			}, (e) => {
				if (e instanceof ForumError && e.status === 404) say(t("That town is gone."));
				else {
					noAnswer(e, "link");
					say(failText(e));
				}
			});
		},
		publish() {
			refreshPostMine();
			return openPublish();
		},
		back() {
			if (!isOpen()) return false;
			if (back.classList.contains("lc-forum-retaking")) return true;
			if (dialog) {
				closeDialog();
				if (dialogAlone) api_.close();
				else panel.removeAttribute("hidden");
			} else if (post) {
				closePost();
				render();
			} else api_.close();
			return true;
		},
		close() {
			for (const which of TABS) tabs[which].ticket++;
			closeDialog();
			closePost();
			back.setAttribute("hidden", "");
			watchViewport(false);
			opts.changed?.(false);
		}
	};
	return api_;
}
//#endregion
export { createForum };
