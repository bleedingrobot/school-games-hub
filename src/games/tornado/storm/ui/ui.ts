// All screens and the HUD, as DOM over the canvas. The game pushes values in; buttons call back out. The original's HUD, with the hub's
// menus round it (season, lab, looks), and small animations on the browser's own Web Animations (the original used GSAP).
import "./ui.css";
import { COST, MAX_LEVEL, UPGRADES, type UpgradeId } from "../lab";
import { LOOKS } from "../looks";
import { PLACE_IDS, PLACE_NAME, type PlaceId } from "../places";
import { STORMS, goalText, type Storm } from "../season";
import { SANDBOX_AFTER, allStars, lookState, passedCount, starsOn, stormState, type Save } from "../save";
import type { Progress } from "../sim/run";
import { ICON } from "./icons";

export type Screen = "home" | "season" | "brief" | "lab" | "looks" | "run" | "sandbox" | "rebuild" | "end";
export interface UiActions {
  /** Every button: its data-do, and data-id. */
  act(what: string, id: string): void;
  tune(change: { radius?: number; wind?: number; shape?: "rope" | "cone" | "wedge" }): void;
  star(): void;
}
export interface Result {
  title: string;
  storm: Storm | null;
  /** The three season stars now, or how many of five for the Big Storm. */
  stars: number;
  of: number;
  points: number;
  ef: number;
  lifted: string;
  things: number;
  coins: number;
  best: string;
  offer: boolean;
  next: boolean;
  again: string;
}
export interface Pin { at: { x: number; y: number }; icon: string; text: string; safe: boolean; far: boolean }

const ART = import.meta.glob<string>(["../art/places/*.webp", "!../art/places/*-800.webp"], { eager: true, query: "?url", import: "default" });
const art = (p: PlaceId) => ART[`../art/places/${p}.webp`] ?? "";
export const num = (v: number) => Math.round(v).toLocaleString("en-NZ");
const RATING = ["", "Breezy!", "Fence rattler!", "Barn lifter!", "House spinner!", "Biggest twister ever!"];
const UNLOCK = ["", "Cars and trees can fly now", "Barns can fly now", "Houses can fly now", "Warehouses can fly now", "Nothing can hold on now"];
const PINS = 4;

const easeOut = "cubic-bezier(.2,.8,.3,1)";
function pop(el: Element, from = 1.5, delay = 0) {
  el.animate([{ transform: `scale(${from})`, opacity: 0.2 }, { transform: "scale(1)", opacity: 1 }], { duration: 320, delay: delay * 1000, easing: "cubic-bezier(.3,1.6,.5,1)", fill: "backwards" });
}
function stagger(list: Iterable<Element>, delay = 0) {
  [...list].forEach((el, i) => el.animate([{ transform: "translateY(18px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 320, delay: delay * 1000 + i * 50, easing: easeOut, fill: "backwards" }));
}

export class Ui {
  readonly root = document.createElement("div");
  private q = <T extends HTMLElement = HTMLElement>(s: string) => this.root.querySelector<T>(s)!;
  private shown: Record<string, string | number> = {};
  private popups: { el: HTMLElement; x: number; y: number; value: number; born: number; anim: Animation | null }[] = [];
  private pins: HTMLElement[] = [];
  private banner_: Animation | null = null;
  private hint_: Animation | null = null;

  constructor(parent: HTMLElement, private actions: UiActions) {
    this.root.className = "ts";
    this.root.innerHTML = template();
    parent.append(this.root);
    this.root.addEventListener("click", (e) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-do],[data-shape],[data-tune]");
      if (!el || !this.root.contains(el)) return;
      el.blur();
      if (el.dataset.shape) {
        this.mark("[data-shape]", el);
        this.actions.tune({ shape: el.dataset.shape as "rope" });
      } else if ("tune" in el.dataset) this.openTune(!this.q(".ts-tune").classList.contains("is-open"));
      this.actions.act(el.dataset.do ?? "tap", el.dataset.id ?? "");
    });
    for (const key of ["radius", "wind"] as const) {
      const input = this.q<HTMLInputElement>(`[name=${key}]`);
      input.addEventListener("input", () => {
        this.paintSlider(input);
        this.actions.tune({ [key]: Number(input.value) });
      });
      this.paintSlider(input);
    }
    for (let i = 0; i < 6; i++) {
      const el = document.createElement("div");
      el.className = "ts-popup";
      this.q(".ts-popups").append(el);
      this.popups.push({ el, x: 0, y: 0, value: 0, born: -1e9, anim: null });
    }
    for (let i = 0; i < PINS; i++) {
      const el = document.createElement("div");
      el.className = "ts-pin";
      this.q(".ts-pins").append(el);
      this.pins.push(el);
    }
  }

  private paintSlider(input: HTMLInputElement) {
    const f = (Number(input.value) - Number(input.min)) / (Number(input.max) - Number(input.min));
    input.style.setProperty("--fill", `${f * 100}%`);
    this.q(`[data-out=${input.name}]`).textContent = input.name === "radius" ? `${Math.round(Number(input.value) * 2)} m` : `${Math.round(116 + 306 * Number(input.value))} km/h`;
  }

  private openTune(open: boolean) {
    this.q(".ts-tune").classList.toggle("is-open", open);
    document.body.classList.toggle("ts-tuning", open);
  }

  private mark(group: string, active: HTMLElement | null) {
    this.root.querySelectorAll(group).forEach((el) => el.classList.toggle("is-on", el === active));
  }

  private set(key: string, selector: string, text: string) {
    if (this.shown[key] === text) return false;
    this.shown[key] = text;
    this.q(selector).textContent = text;
    return true;
  }

  setScreen(screen: Screen) {
    this.root.dataset.screen = screen;
    this.setPaused(false);
    this.offer(null);
    this.root.scrollTop = 0;
    if (screen === "run" || screen === "sandbox") {
      this.shown = {};
      this.q(".ts-feed").replaceChildren();
      this.openTune(screen === "sandbox" && window.innerHeight > 520 && window.innerWidth > 700);
    } else document.body.classList.remove("ts-tuning");
    if (screen !== "run" && screen !== "sandbox") this.hideMessages();
  }

  setPaused(paused: boolean) {
    this.root.classList.toggle("is-paused", paused);
  }

  setSound(on: boolean) {
    this.root.querySelectorAll("[data-do=sound]").forEach((el) => {
      const icon = el.querySelector("i");
      if (icon) icon.innerHTML = on ? ICON.sound : ICON.muted;
      const label = el.querySelector("span");
      if (label) label.textContent = on ? "Sound on" : "Sound off";
      el.setAttribute("aria-label", on ? "Turn sound off" : "Turn sound on");
    });
  }
  setMusic(on: boolean) {
    this.q("[data-do=music]").textContent = on ? "Music on" : "Music off";
  }
  setQuality(q: string) {
    this.mark("[data-do=quality]", this.root.querySelector<HTMLElement>(`[data-do=quality][data-id=${q}]`));
  }

  setDevice(touch: boolean) {
    this.root.classList.toggle("is-touch", touch);
    document.body.classList.toggle("ts-touch", touch);
  }

  // ------------------------------------------------------------------ menus

  private purse(s: Save) {
    this.root.querySelectorAll("[data-purse]").forEach((el) => (el.innerHTML = `<b class="ts-coin">${num(s.coins)}</b><b class="ts-starcount">${allStars(s)}</b>`));
  }

  home(s: Save, next: Storm | null, state: string) {
    this.purse(s);
    const big = s.big ? `Best: ${num(s.big)} points` : "3 minutes, as big as you can get";
    const open = passedCount(s) >= SANDBOX_AFTER;
    const win = LOOKS.filter((l) => lookState(s, l.id) === "win").length;
    const buyable = UPGRADES.some((u) => s.up[u.k] < MAX_LEVEL && COST[s.up[u.k]] <= s.coins);
    this.q(".ts-home-grid").innerHTML = `
      <button class="ts-tile is-main" data-do="season"><b>Storm Season</b><span>${next ? (state === "tomorrow" ? "A new storm opens tomorrow" : `Next: ${next.i + 1}. ${next.name}`) : "All 24 storms done!"}</span></button>
      <button class="ts-tile" data-do="big"><b>Big Storm</b><span>${big}</span></button>
      <button class="ts-tile${open ? "" : " is-locked"}" data-do="${open ? "sandbox" : "locked"}" data-id="sandbox"><b>${open ? "" : "🔒 "}Sandbox</b><span>${open ? "Make your own twister" : `Opens after ${SANDBOX_AFTER} storms`}</span></button>
      <button class="ts-tile" data-do="lab"><b>Storm Lab</b><span>${buyable ? "You can buy an upgrade!" : "Upgrades"}</span>${buyable ? '<i class="ts-dot"></i>' : ""}</button>
      <button class="ts-tile" data-do="looks"><b>Twister looks</b><span>${win ? `${win} ready to win!` : `${s.looks.length} of ${LOOKS.length}`}</span>${win ? '<i class="ts-dot"></i>' : ""}</button>`;
    stagger(this.root.querySelectorAll(".ts-home h1, .ts-home > p, .ts-tile"), 0.05);
  }

  season(s: Save, today: string, allowed: number | null) {
    this.purse(s);
    const next = STORMS.find((x) => stormState(s, x.i, today, allowed) === "open" && !starsOn(s, x.i)[0]);
    this.q(".ts-places").innerHTML = PLACE_IDS.map((p) => {
      const storms = STORMS.filter((x) => x.place === p).map((x) => {
        const st = stormState(s, x.i, today, allowed);
        const stars = starsOn(s, x.i);
        const sub = st === "open" ? `<span class="ts-mini">${stars.map((v, k) => `<i class="${v ? "is-on" : ""}${k === 2 ? " is-gold" : ""}">${ICON.star}</i>`).join("")}</span>` : `<span class="ts-mini">${st === "tomorrow" ? "Tomorrow" : "🔒"}</span>`;
        return `<button class="ts-storm${st === "open" ? "" : " is-locked"}${x === next ? " is-next" : ""}${x.boss ? " is-boss" : ""}" data-do="${st === "open" ? "brief" : "locked"}" data-id="${st === "open" ? x.i : st}" aria-label="Storm ${x.i + 1}, ${x.name}"><b>${x.i + 1}</b><em>${x.name}</em>${sub}</button>`;
      });
      return `<section class="ts-place" style="background-image:linear-gradient(rgba(8,24,28,.15),rgba(8,24,28,.82)),url('${art(p)}')"><h3>${PLACE_NAME[p]}</h3><div>${storms.join("")}</div></section>`;
    }).join("");
    const target = this.root.querySelector(".ts-storm.is-next");
    target?.closest(".ts-place")?.scrollIntoView({ block: "center" });
  }

  brief(s: Save, storm: Storm) {
    const stars = starsOn(s, storm.i);
    const job = (k: number, icon: string, title: string, text: string) => `<li class="${stars[k] ? "is-done" : ""}"><i>${ICON.star}</i><span class="ts-job-icon">${icon}</span><div><small>${title}</small>${text}</div></li>`;
    this.q(".ts-brief").innerHTML = `
      <div class="ts-brief-art" style="background-image:linear-gradient(rgba(8,24,28,0),rgba(8,24,28,.75)),url('${art(storm.place)}')"><small>${PLACE_NAME[storm.place]} · Storm ${storm.i + 1}${storm.boss ? " · Giant!" : ""}</small><h2>${storm.name}</h2></div>
      <ul class="ts-jobs">${job(0, storm.goal.icon, "Main job", goalText(storm.goal))}${job(1, storm.bonus.icon, "Bonus job", goalText(storm.bonus))}${job(2, "🧮", "Gold star", "Answer right after the storm")}</ul>
      <div class="ts-actions"><button class="ts-btn" data-do="go" data-id="${storm.i}">Start the storm</button><button class="ts-btn is-quiet" data-do="season">Back</button></div>`;
    pop(this.q(".ts-brief"), 0.94);
  }

  lab(s: Save) {
    this.purse(s);
    this.q(".ts-upgrades").innerHTML = UPGRADES.map((u) => {
      const level = s.up[u.k];
      const cost = COST[level];
      const full = level >= MAX_LEVEL;
      return `<div class="ts-up"><span class="ts-up-icon">${u.icon}</span><div><b>${u.name}</b><span>${u.what}</span><div class="ts-pips">${Array.from({ length: MAX_LEVEL }, (_, i) => `<i class="${i < level ? "is-on" : ""}"></i>`).join("")}</div></div>
        <button class="ts-btn ts-buy${full || cost > s.coins ? " is-quiet" : ""}" data-do="buy" data-id="${u.k satisfies UpgradeId}" ${full || cost > s.coins ? "disabled" : ""}>${full ? "Full" : `<b class="ts-coin">${cost}</b>`}</button></div>`;
    }).join("");
  }

  looks(s: Save) {
    this.purse(s);
    this.q(".ts-lookgrid").innerHTML = LOOKS.map((l) => {
      const st = lookState(s, l.id);
      const on = s.look === l.id;
      const c = (v: number[] | undefined, d: number[]) => `rgb(${(v ?? d).map((x) => Math.round(Math.min(1, Math.pow(Math.max(0, x), 0.45)) * 255)).join(",")})`;
      const paint = l.rainbow && l.rainbow[0] > 0.5 ? "linear-gradient(#ff5a5a,#ffc21f,#5cc04a,#33a8e0,#b36be0)" : `linear-gradient(${c(l.glow ?? l.light, [0.4, 0.42, 0.4])},${c(l.light, [0.3, 0.32, 0.3])},${c(l.dark, [0.08, 0.1, 0.1])})`;
      return `<button class="ts-look${on ? " is-on" : ""}${st === "win" ? " is-win" : ""}${st === "stars" ? " is-locked" : ""}" data-do="${st === "have" ? "wear" : st === "win" ? "win" : "locked"}" data-id="${st === "stars" ? "look" : l.id}">
        <span class="ts-look-art" style="background:${paint}"></span><b>${l.icon} ${l.name}</b><span>${on ? "On now" : st === "have" ? "Tap to wear" : st === "win" ? "Win it!" : `${l.stars} stars`}</span></button>`;
    }).join("");
  }

  // ------------------------------------------------------------------ HUD

  jobs(storm: Storm | null) {
    this.q(".ts-goals").innerHTML = storm
      ? ["main", "bonus"].map((k) => {
          const g = k === "main" ? storm.goal : storm.bonus;
          return `<div data-goal="${k}"><span>${g.icon}</span><b></b><em>${goalText(g)}</em></div>`;
        }).join("")
      : "";
    this.q(".ts-stars").innerHTML = storm ? "" : `<i>${ICON.star}</i>`.repeat(5);
  }
  goal(which: "main" | "bonus", p: Progress) {
    const text = p.need > 1 ? `${p.have}/${p.need}` : p.lost ? "✗" : p.done ? "✓" : "";
    const key = `goal-${which}`;
    const state = `${text}${p.done}`;
    if (this.shown[key] === state) return;
    const el = this.q(`[data-goal=${which}]`);
    const was = this.shown[key] !== undefined;
    this.shown[key] = state;
    el.querySelector("b")!.textContent = p.done && p.need > 1 ? "✓" : text;
    el.classList.toggle("is-done", p.done);
    el.classList.toggle("is-lost", !!p.lost);
    if (was) pop(el.querySelector("b")!, 1.4);
  }

  hud(v: { points: number; seconds: number | null; growth: number; ef: number; wind: number; charge: number; surging: boolean; stars: number; mega: "" | "ready" | "on"; finish: boolean }) {
    this.set("points", ".ts-damage", num(v.points));
    const left = v.seconds === null ? 0 : Math.ceil(v.seconds);
    if (this.set("time", ".ts-time", v.seconds === null ? "" : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`)) this.q(".ts-time").classList.toggle("is-late", v.seconds !== null && left <= 10);
    this.set("ef", ".ts-ef", `EF${v.ef}`);
    this.set("wind", ".ts-mph", `${v.wind} km/h`);
    this.root.style.setProperty("--grow", String(v.ef >= 5 ? 1 : (v.growth * 5) % 1));
    const charge = v.surging ? 0 : v.charge;
    const ready = v.charge >= 1 && !v.surging;
    document.body.style.setProperty("--ts-charge", charge.toFixed(3));
    if (this.shown.ready !== String(ready)) {
      this.shown.ready = String(ready);
      document.body.classList.toggle("ts-ready", ready);
    }
    this.root.dataset.ef = String(v.ef);
    if (this.shown.mega !== v.mega) {
      this.shown.mega = v.mega;
      this.q(".ts-mega").classList.toggle("is-shown", v.mega === "ready");
      document.body.classList.toggle("ts-mega-on", v.mega === "on");
      if (v.mega === "ready") pop(this.q(".ts-mega"), 0.5);
    }
    this.q(".ts-finish").classList.toggle("is-shown", v.finish);
    if (v.stars !== this.shown.stars) {
      const stars = this.root.querySelectorAll<HTMLElement>(".ts-stars > i");
      stars.forEach((el, i) => el.classList.toggle("is-on", i < v.stars));
      if (typeof this.shown.stars === "number" && v.stars > this.shown.stars && stars[v.stars - 1]) {
        pop(stars[v.stars - 1], 2.4);
        this.actions.star();
      }
      this.shown.stars = v.stars;
    }
  }

  feed(text: string, value: number) {
    const el = document.createElement("div");
    const name = document.createElement("span");
    const sum = document.createElement("b");
    name.textContent = text;
    sum.textContent = `+${num(value)}`;
    el.append(name, sum);
    const list = this.q(".ts-feed");
    list.prepend(el);
    while (list.children.length > 3) list.lastElementChild!.remove();
    el.animate([{ transform: "translateX(40px)", opacity: 0 }, { transform: "none", opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 2800, easing: easeOut }).onfinish = () => el.remove();
  }

  /** Points rising from a place on screen. Ones close together add up in one label. */
  popup(x: number, y: number, value: number) {
    const now = performance.now();
    const mate = this.popups.find((p) => now - p.born < 700 && Math.abs(p.x - x) < 150 && Math.abs(p.y - y) < 90);
    const p = mate ?? this.popups.reduce((a, b) => (a.born < b.born ? a : b));
    if (!mate) {
      for (let i = 0; i < 4 && this.popups.some((o) => o !== p && now - o.born < 1100 && Math.abs(o.x - x) < 130 && Math.abs(o.y - y) < 38); i++) y += 42;
      p.x = Math.max(70, Math.min(this.root.clientWidth - 70, x));
      p.y = y;
      p.value = 0;
    }
    p.value += value;
    p.born = now;
    p.el.textContent = `+${num(p.value)}`;
    p.el.classList.toggle("is-big", p.value >= 2000);
    p.anim?.cancel();
    const at = (dy: number, s: number) => `translate(${p.x}px, ${p.y - dy}px) translateX(-50%) scale(${s})`;
    p.anim = p.el.animate([{ transform: at(0, mate ? 1.25 : 0.5), opacity: mate ? 1 : 0 }, { transform: at(12, 1), opacity: 1, offset: 0.15 }, { transform: at(45, 1), opacity: 1, offset: 0.7 }, { transform: at(60, 1), opacity: 0 }], { duration: 1200 });
  }

  /** The nearest things the jobs want, each with its picture, how far it is, and the size needed. */
  setPins(pins: Pin[]) {
    this.pins.forEach((el, i) => {
      const p = pins[i];
      el.classList.toggle("is-on", !!p);
      if (!p) return;
      el.style.transform = `translate(${p.at.x.toFixed(1)}px, ${p.at.y.toFixed(1)}px)`;
      const key = `${p.icon}|${p.text}|${p.safe}|${p.far}`;
      if (el.dataset.key === key) return;
      el.dataset.key = key;
      el.className = `ts-pin is-on${p.safe ? " is-safe" : ""}${p.far ? " is-far" : ""}`;
      el.innerHTML = `<i>${p.icon}</i><span>${p.text}</span>`;
    });
  }

  banner(ef: number) {
    this.say(`EF${ef}`, UNLOCK[ef]);
  }
  say(title: string, text: string) {
    const el = this.q(".ts-banner");
    el.querySelector("b")!.textContent = title;
    el.querySelector("span")!.textContent = text;
    this.banner_?.cancel();
    this.banner_ = el.animate([{ opacity: 0, transform: "scale(1.8)" }, { opacity: 1, transform: "scale(1)", offset: 0.1 }, { opacity: 1, transform: "scale(1)", offset: 0.82 }, { opacity: 0, transform: "scale(1)" }], { duration: 2600, easing: easeOut });
  }
  hint(text: string) {
    const el = this.q(".ts-hint");
    el.innerHTML = text;
    this.hint_?.cancel();
    this.hint_ = el.animate([{ opacity: 0 }, { opacity: 1, offset: 0.07 }, { opacity: 1, offset: 0.93 }, { opacity: 0 }], { duration: 6000, delay: 500 });
  }

  /** Points at the nearest thing worth breaking: over it when it is in view, on a ring round the storm when not. */
  guide(target: { name: string; distance: number } | null, aim: { at: { x: number; y: number } | null; angle: number } | null) {
    const el = this.q(".ts-guide");
    el.classList.toggle("is-on", !!target);
    if (!target || !aim) return;
    const w = this.root.clientWidth;
    const h = this.root.clientHeight;
    const inView = aim.at && aim.at.x > w * 0.1 && aim.at.x < w * 0.9 && aim.at.y > h * 0.24 && aim.at.y < h * 0.72;
    const x = inView ? aim.at!.x : w / 2 + Math.sin(aim.angle) * w * 0.34;
    const y = inView ? aim.at!.y - 44 : h * 0.5 - Math.cos(aim.angle) * h * 0.24;
    el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    el.style.setProperty("--turn", `${inView ? 180 : (aim.angle * 180) / Math.PI}deg`);
    this.set("guide", ".ts-guide span", `${target.name} ${Math.max(1, Math.round(target.distance / 10)) * 10} m`);
  }

  hideMessages() {
    this.banner_?.cancel();
    this.hint_?.cancel();
    this.guide(null, null);
    this.setPins([]);
  }

  /** The Second wind card over a stopped storm. */
  offer(o: { title: string; text: string; yes: string; no: string } | null) {
    const el = this.q(".ts-offer");
    el.classList.toggle("is-shown", !!o);
    if (!o) return;
    el.innerHTML = `<h2>${o.title}</h2><p>${o.text}</p><button class="ts-gold" data-do="offer-yes">${o.yes}</button><button class="ts-skip" data-do="offer-no">${o.no}</button>`;
    pop(el, 0.8);
  }

  result(r: Result) {
    this.q(".ts-end").innerHTML = `
      <div class="ts-end-head"><div class="ts-end-stars">${Array.from({ length: r.of }, (_, i) => `<i class="${i < r.stars ? "is-on" : ""}">${ICON.star}</i>`).join("")}</div>
      <h2>${r.title || RATING[r.stars] || "The storm fizzled out"}</h2><div class="ts-end-damage">${num(r.points)}<small> storm points</small></div><div class="ts-end-best">${r.best}</div></div>
      <div class="ts-end-rows"><div><span>Biggest size</span><b>EF${r.ef}</b></div><div><span>Biggest lift</span><b></b></div><div><span>Things lifted</span><b>${num(r.things)}</b></div><div class="is-coins"><span>Coins</span><b class="ts-coin">+${r.coins}</b></div></div>
      ${r.offer
        ? `<div class="ts-double"><button class="ts-gold" data-do="double">⭐ Double it! ⭐<span>${r.storm ? `A right answer: ${r.coins * 2} coins and the gold star` : `A right answer: ${r.coins * 2} coins`}</span></button><button class="ts-skip" data-do="no-double">No thanks</button></div>`
        : `<div class="ts-actions">${r.next ? '<button class="ts-btn" data-do="next">Next storm</button>' : ""}<button class="ts-btn${r.next ? " is-quiet" : ""}" data-do="again">${r.again}</button><button class="ts-btn is-quiet" data-do="menu">${r.storm ? "Storm map" : "Menu"}</button></div>`}`;
    this.q(".ts-end-rows > div:nth-child(2) b").textContent = r.lifted;
    const stars = [...this.root.querySelectorAll<HTMLElement>(".ts-end-stars > i.is-on")];
    stars.forEach((el, i) => {
      pop(el, 2.6, 0.25 + i * 0.25);
      window.setTimeout(() => this.root.dataset.screen === "end" && this.actions.star(), 300 + i * 250);
    });
    stagger(this.root.querySelectorAll(".ts-end-rows > div"), 0.2);
  }

  toast(text: string) {
    const el = this.q(".ts-toast");
    el.textContent = text;
    el.getAnimations().forEach((a) => a.cancel());
    el.animate([{ opacity: 0, transform: "translate(-50%, 12px)" }, { opacity: 1, transform: "translate(-50%, 0)", offset: 0.08 }, { opacity: 1, transform: "translate(-50%, 0)", offset: 0.9 }, { opacity: 0, transform: "translate(-50%, 0)" }], { duration: 2600 });
  }
}

function template() {
  const icon = (name: string, action: string, label: string, body: string) => `<button class="ts-icon ${name}" data-do="${action}" aria-label="${label}"><i>${body}</i></button>`;
  const head = (title: string) => `<header class="ts-head"><button class="ts-btn is-quiet" data-do="home">‹ Back</button><h2>${title}</h2><div class="ts-purse" data-purse></div></header>`;
  return `
<div class="ts-hud">
  <div class="ts-pins"></div>
  <div class="ts-score"><div class="ts-damage">0</div><div class="ts-stars"></div><div class="ts-goals"></div></div>
  <div class="ts-mid"><div class="ts-time"></div><button class="ts-finish" data-do="finish">Finish</button></div>
  <div class="ts-power"><div class="ts-ef">EF0</div><div class="ts-meter"><div class="ts-mph"></div><div class="ts-bar"><i></i></div></div></div>
  <div class="ts-feed"></div>
  <div class="ts-popups"></div>
  <div class="ts-guide"><i>${ICON.arrow}</i><span></span></div>
  <div class="ts-surge"><kbd>Space</kbd><span>Surge</span><div class="ts-bar"><i></i></div></div>
  <button class="ts-mega" data-do="mega"><b>Mega Twister</b><span>Answer for full power!</span></button>
  <div class="ts-banner"><b></b><span></span></div>
  <div class="ts-hint"></div>
  <div class="ts-tune">
    <label><span>Twister width</span><em data-out="radius"></em><input type="range" name="radius" min="2" max="60" step="0.5" value="14"></label>
    <label><span>Wind speed</span><em data-out="wind"></em><input type="range" name="wind" min="0" max="1" step="0.01" value="0.55"></label>
    <div class="ts-seg"><button data-shape="rope">Rope</button><button data-shape="cone" class="is-on">Cone</button><button data-shape="wedge">Wedge</button></div>
    <button class="ts-btn is-quiet" data-do="rebuild">Put it all back</button>
    <button class="ts-btn is-quiet" data-do="nextplace">Another place</button>
  </div>
</div>
<div class="ts-top">
  <button class="ts-icon is-tune" data-tune aria-label="Twister settings"><i>${ICON.tune}</i></button>
  ${icon("is-sound", "sound", "Turn sound off", ICON.sound)}
  ${icon("is-pause", "pause", "Pause", ICON.pause)}
  <button class="ts-chip" data-do="goals">Goals</button><button class="ts-chip" data-do="hub">Hub</button>
</div>
<div class="ts-home">
  <div class="ts-purse" data-purse></div>
  <h1>Tornado Simulator</h1>
  <p>You are the twister! Spin through a toy county, grow huge, then watch it all fly back together.</p>
  <div class="ts-home-grid"></div>
</div>
<div class="ts-page ts-season">${head("Storm Season")}<div class="ts-places"></div></div>
<div class="ts-page ts-labpage">${head("Storm Lab")}<p class="ts-askline">Each upgrade: one maths question</p><div class="ts-upgrades"></div></div>
<div class="ts-page ts-lookspage">${head("Twister looks")}<div class="ts-lookgrid"></div></div>
<div class="ts-sheet ts-brief"></div>
<div class="ts-pause ts-sheet">
  <h2>Paused</h2>
  <div class="ts-actions is-column">
    <button class="ts-btn" data-do="resume">Keep going</button>
    <button class="ts-btn is-quiet" data-do="again">Start again</button>
    <button class="ts-btn is-quiet" data-do="sound"><span>Sound on</span></button>
    <button class="ts-btn is-quiet" data-do="music">Music on</button>
    <div class="ts-seg" role="group" aria-label="Picture quality"><button data-do="quality" data-id="low">Fast</button><button data-do="quality" data-id="medium">Good</button><button data-do="quality" data-id="high">Best</button></div>
    <button class="ts-btn is-quiet" data-do="menu">Leave the storm</button>
  </div>
</div>
<div class="ts-sheet ts-offer"></div>
<div class="ts-rebuild">Everything flies back home!</div>
<div class="ts-sheet ts-end"></div>
<div class="ts-toast" role="status"></div>`;
}
