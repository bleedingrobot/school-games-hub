// Games Hub: Tornado Simulator. Starts the engine, runs the frame loop and moves between the menus, the storms and the maths moments.
// Based on Tornado Simulator: Storm County by oryn-dev (MIT): its engine, weather, twister and wreckage; the places, the season, the lab,
// the looks and the menus are the hub's own.
import { Matrix, Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Viewport } from "@babylonjs/core/Maths/math.viewport";
import { Scene } from "@babylonjs/core/scene";
import { StormCamera } from "./camera";
import { assetUrl } from "./engine/assets";
import { createEngine } from "./engine/engine";
import { Fx } from "./engine/fx";
import { Input } from "./engine/input";
import { Look } from "./engine/look";
import type { Quality } from "./engine/settings";
import { tuning } from "./engine/tuning";
import { askHub, inHub, keep, kept, onHub, say, sendHub } from "./hub";
import type { UpgradeId } from "./lab";
import { CALL } from "./lines";
import { lookOf } from "./looks";
import { PLACES, PLACE_IDS, type PlaceId } from "./places";
import { QualityControl } from "./quality";
import { allStars, buy, coinsFor, earn, finishStorm, goldStar, lookState, nextStorm, passed, passedCount, readSave, starsOn, stormState } from "./save";
import { STORMS, type Storm } from "./season";
import { BIG_STARS, points } from "./sim/run";
import { MEGA_SECONDS, SECOND_WIND, StormSim } from "./sim/storm";
import { StormSound } from "./sound";
import { Ui, num, type Pin, type Screen } from "./ui/ui";
import { Effects } from "./weather/effects";
import { Flecks } from "./weather/flecks";
import { Funnel } from "./weather/funnel";
import { createNoise } from "./weather/noise";
import { applyWeather } from "./weather/palettes";
import { StormSky } from "./weather/sky";
import { createBatches, type Batch } from "./world/batches";
import type { Piece, Structure } from "./world/builder";
import { Crops } from "./world/crops";
import { Ground } from "./world/ground";
import { WIND } from "./world/plugins";
import { Rebuild } from "./world/rebuild";

const MAX_STEP = 0.1;
/** The longest step the simulation takes: a slow device takes two. */
const SIM_STEP = 1 / 20;

async function main() {
  void new FontFace("Montserrat", `url(${assetUrl("fonts/montserrat.woff2")})`, { weight: "100 900" }).load().then((f) => document.fonts.add(f)).catch(() => undefined);
  const root = document.querySelector<HTMLElement>("#oryn-ui")!;
  const canvas = document.querySelector<HTMLCanvasElement>("#game")!;
  const engine = createEngine(canvas);
  const scene = new Scene(engine);
  const input = new Input(canvas, root);
  const look = new Look(scene);
  const phone = matchMedia("(pointer: coarse)").matches;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const save = readSave(kept("save"));
  const keepSave = () => keep("save", JSON.stringify(save));

  const noise = createNoise(scene);
  const batches = createBatches(scene, look, assetUrl);
  const sound = new StormSound();
  sound.music = save.music;

  const near = (p: Piece) => Math.max(1, Vector3.Distance(camera.camera.position, new Vector3(p.x, p.y, p.z)));
  const loudness = (p: Piece) => Math.min(1, 75 / near(p)) * (0.5 + Math.min(0.5, p.weight * 0.2));

  const sim = new StormSim(batches, {
    landed(piece, speed) {
      if (piece.weight > 1.2 && speed > 9) {
        effects.smash(piece.x, 0.5, piece.z, 2 + piece.hx, 7);
        if (near(piece) < 190) sound.play(piece.weight > 2 || piece.s.kind === "vehicle" ? "crash" : "thud", loudness(piece));
        if (piece.weight > 2) camera.kick(Math.min(0.35, (piece.weight * 4) / near(piece)));
      } else if (speed > 12 && near(piece) < 90) sound.play("thud", loudness(piece) * 0.5);
    },
    thrown(piece) {
      if (piece.weight > 0.8 && near(piece) < 120) sound.play("whoosh", loudness(piece), 1.3 / (0.8 + piece.weight * 0.2));
    },
    torn(piece) {
      activity = Math.min(1.4, activity + 0.05 + piece.weight * 0.02);
      if (piece.weight > 0.35) effects.smash(piece.x, piece.y, piece.z, 1 + Math.max(piece.hx, piece.hz), 3 + piece.weight * 2.5);
      const b = piece.batch.name;
      const group = b === "window" || b === "windowLit" ? "glass" : b === "brick" || b === "concrete" ? "brick" : b === "metal" || b === "cyl" || b === "sedan" || b === "pickup" || b === "tractor" ? "metal" : "wood";
      sound.play(group, loudness(piece));
    },
    down: (s) => structureDown(s),
    spark(x, y, z) {
      effects.spark(x, y, z);
      sound.play("zap", 60 / Math.max(60, Math.hypot(x - tornado.shape.x, z - tornado.shape.z)));
    },
  });
  const { builder, tornado, debris, damage, guide } = sim;
  const camera = new StormCamera(scene, tuning, tornado);
  const sky = new StormSky(scene, noise);
  const ground = new Ground(scene, look, assetUrl, noise, phone ? 2048 : 4096);
  const crops = new Crops(scene, look, phone ? 1.35 : 1);
  const funnel = new Funnel(scene, camera.camera, noise);
  const flecks = new Flecks(scene, phone ? 220 : 420);
  const effects = new Effects(scene, look, phone ? 0.6 : 1);
  effects.shape = tornado.shape;
  effects.lightning = !calm;
  const rain = new Fx(scene, look).ambient("rain", { colors: ["#a8bcc0", "#8fa5a8"], amount: phone ? 0.35 : 0.7 });
  rain.color1.a = rain.color2.a = 0.3;
  const quality = new QualityControl(scene, look, funnel, phone, save.quality);
  const rebuild = new Rebuild(builder);
  effects.onThunder = (distance) => window.setTimeout(() => sound.play(distance < 520 ? "crack" : "thunder", 1.2 - distance / 1100), distance * 1.6);

  let screen: Screen = "home";
  let paused = false;
  /** The hub has a card or a question up. */
  let held = false;
  let storm: Storm | null = null;
  let shownStorm: Storm | null = null;
  let place: PlaceId = "farms";
  let today = "";
  let allowed: number | null = null;
  let soundOn = true;
  let lastEf = 0;
  let ready = false;
  let activity = 0;
  let clock = 0;
  let megaUsed = false;
  let windUsed = false;
  let sayLate = false;
  let topEf = 0;
  /** Coins the result's double offer would give again. */
  let offered = 0;
  let after: (() => void) | null = null;
  const playing = () => (screen === "run" || screen === "sandbox") && !paused && !held;

  function structureDown(s: Structure) {
    const big = s.kind === "building";
    if (big) {
      sound.play(s.heft > 90 ? "huge" : "collapse", 0.9);
      camera.kick(Math.min(1, s.heft / 260));
      effects.smash(s.x, 1.5, s.z, s.radius * 1.4, 30);
    }
    if (screen !== "run" && screen !== "sandbox") return;
    if (big || s.kind === "vehicle" || s.value > 8000) ui.feed(s.name, points(s.value));
    if (big || s.value > 60000 || sim.run?.wants(s) === "down") {
      const at = toScreen(s.x, 8, s.z);
      if (at) ui.popup(at.x, at.y, points(s.value));
    }
  }

  function toScreen(x: number, y: number, z: number) {
    const p = Vector3.Project(new Vector3(x, y, z), Matrix.IdentityReadOnly, scene.getTransformMatrix(), new Viewport(0, 0, engine.getRenderWidth(), engine.getRenderHeight()));
    if (p.z < 0 || p.z > 1) return null;
    const k = engine.getHardwareScalingLevel();
    return { x: p.x * k, y: p.y * k };
  }

  function wear(id: string) {
    const l = lookOf(id);
    funnel.look = l;
    flecks.tones(l.bits);
  }

  /** Shows a place, built and painted (at once if it already stands). */
  function show(p: PlaceId, s: Storm | null) {
    place = p;
    if (!sim.load(p, s)) return;
    const plan = PLACES[p];
    applyWeather(plan.sky, look, sky, effects, scene);
    ground.load(plan, builder.structures);
    crops.load(plan);
  }

  function setPhase(next: Screen) {
    const was = screen === "run" || screen === "sandbox" || screen === "rebuild";
    screen = next;
    ui.setScreen(next);
    const now = next === "run" || next === "sandbox" || next === "rebuild";
    if (was !== now) sendHub({ type: "phase", playing: now });
    sound.track(next === "run" || next === "sandbox" ? "chase" : "menu");
  }

  /** The menu's own little storm, wandering behind the buttons. */
  function attractIn() {
    sim.run = null;
    rebuild.active = false;
    debris.clear();
    builder.reset();
    crops.reset();
    ground.clearScar();
    const start = PLACES[place].start;
    tornado.mods.grow = 1;
    tornado.mods.start = 0;
    tornado.reset(start.x * 0.45, start.z * 0.45);
    tornado.sandbox = { radius: 7, wind: 0.16 };
    tornado.silhouette = "cone";
    camera.yaw = start.yaw;
    camera.idle = true;
    camera.snap();
  }
  function home() {
    const next = nextStorm(save);
    storm = null;
    if (screen !== "season" && screen !== "lab" && screen !== "looks" && screen !== "brief") {
      if (next) show(next.place, null);
      attractIn();
    }
    setPhase("home");
    ui.home(save, next, next ? stormState(save, next.i, today, allowed) : "");
  }
  function season() {
    if (screen === "end" || screen === "rebuild") attractIn();
    storm = null;
    setPhase("season");
    ui.season(save, today, allowed);
  }

  function begin(p: PlaceId, s: Storm | null, sandbox = false) {
    storm = s;
    held = false;
    ui.offer(null);
    rebuild.active = false;
    show(p, s);
    const start = sim.begin(p, s, s ? save.up : null, s ? (save.losses[s.i] ?? 0) : 0);
    crops.reset();
    ground.clearScar();
    camera.yaw = start.yaw;
    camera.idle = false;
    camera.snap();
    paused = false;
    lastEf = tornado.ef;
    topEf = lastEf;
    ready = megaUsed = windUsed = sayLate = false;
    if (sandbox) {
      sim.run = null;
      tornado.sandbox = { radius: 14, wind: 0.55 };
      tornado.silhouette = "cone";
    }
    setPhase(sandbox ? "sandbox" : "run");
    ui.jobs(s);
    sound.play("siren");
    ui.hint(input.device === "touch" ? "Drag on the left to steer" : "Steer with <b>WASD</b> or the arrow keys, drag to look around");
    if (!s) say(sandbox ? CALL.sandbox : CALL.big);
    canvas.focus();
  }

  function setPaused(next: boolean) {
    if (screen !== "run" && screen !== "sandbox") return;
    paused = next;
    ui.setPaused(next);
  }

  /** Everything flies home, and then the result shows. */
  function rebuildThen(then: () => void) {
    setPhase("rebuild");
    camera.idle = true;
    tornado.sandbox = { radius: 1.6, wind: 0 };
    tornado.surge = tornado.mega = 0;
    debris.clear();
    rebuild.start(tornado.shape.x, tornado.shape.z);
    sound.play("end");
    say(CALL.end);
    after = then;
  }

  function finish() {
    const run = sim.run;
    if (!run || screen !== "run") return;
    const s = storm;
    const { main, bonus } = run.result();
    const score = points(damage.dollars);
    const things = damage.destroyed;
    const lifted = damage.lifted?.name ?? "Nothing yet";
    const coins = coinsFor(things, main, bonus);
    save.broken += things;
    save.done++;
    earn(save, coins);
    let best = "";
    let stars = 0;
    if (s) {
      finishStorm(save, s.i, main, bonus, today);
      stars = starsOn(save, s.i).reduce((a, b) => a + b, 0);
      best = main ? (bonus ? "Both jobs done!" : "Main job done!") : "So close! The next go is a little easier.";
    } else {
      stars = BIG_STARS.filter((n) => score >= n).length;
      const fresh = score > save.big;
      if (fresh) save.big = score;
      save.bigStars = Math.max(save.bigStars, stars);
      if (run.toEf5 && (!save.fast || run.toEf5 < save.fast)) save.fast = Math.round(run.toEf5 * 10) / 10;
      best = `${fresh ? "New best storm!" : `Your best: ${num(save.big)}`}${run.toEf5 ? ` · EF5 in ${Math.round(run.toEf5)} seconds` : ""}`;
    }
    keepSave();
    sendHub({ type: "finish" });
    offered = main && inHubOrDebug ? coins : 0;
    const result = (offer: boolean, got: number) => {
      const next = s ? nextStorm(save) : null;
      ui.result({
        title: s ? (main ? "Storm complete!" : "The wind died down") : "", storm: s, stars: s ? starsOn(save, s.i).reduce((a, b) => a + b, 0) : stars, of: s ? 3 : 5, points: score, ef: topEf, lifted, things, coins: got, best,
        offer, next: !!next && main && stormState(save, next.i, today, allowed) === "open", again: s && !main ? "Try again" : "Play again",
      });
    };
    showResult = result;
    rebuildThen(() => {
      crops.reset();
      ground.clearScar();
      setPhase("end");
      result(offered > 0, coins);
    });
  }
  let showResult: (offer: boolean, coins: number) => void = () => undefined;
  const inHubOrDebug = inHub || /[?&]debug/.test(location.search);

  /** A maths moment: the storm waits while the hub asks. */
  async function moment(kind: "power" | "rescue" | "star" | "unlock" | "upgrade") {
    held = true;
    const right = await askHub(kind);
    held = false;
    return right;
  }

  async function mega() {
    if (megaUsed || !playing() || screen !== "run" || !storm) return;
    megaUsed = true;
    const run = sim.run;
    if ((await moment("power")) && sim.run === run && screen === "run") {
      tornado.mega = MEGA_SECONDS;
      ui.say("Mega Twister!", `Full power for ${MEGA_SECONDS} seconds`);
      sound.play("surge");
      camera.kick(1);
    }
  }

  function timeUp() {
    const run = sim.run!;
    if (storm && !run.mainDone && !windUsed && inHubOrDebug) {
      windUsed = true;
      held = true;
      ui.offer({ title: "Out of wind!", text: "You’re not done yet. Want some more?", yes: `Second wind! <span>A right answer: ${SECOND_WIND} more seconds</span>`, no: "No thanks, stop here" });
      return;
    }
    finish();
  }
  async function secondWind(yes: boolean) {
    ui.offer(null);
    held = false;
    const run = sim.run!;
    if (yes && (await moment("rescue"))) {
      run.left = SECOND_WIND;
      sayLate = false;
      ui.say("Second wind!", `${SECOND_WIND} more seconds`);
      sound.play("grow");
    } else finish();
  }

  async function double(yes: boolean) {
    const coins = offered;
    offered = 0;
    if (yes && (await moment("star"))) {
      earn(save, coins);
      if (storm) goldStar(save, storm.i);
      keepSave();
      sound.play("star");
      showResult(false, coins * 2);
      ui.toast("Coins doubled!");
    } else showResult(false, coins);
  }

  /** One maths question before each upgrade: right buys it; wrong or "Not now" spends nothing. */
  async function buyUpgrade(id: UpgradeId) {
    if (held || !buy({ ...save, up: { ...save.up } }, id)) return; // already asking, full or not enough
    if (!(await moment("upgrade"))) return;
    if (buy(save, id)) {
      sound.play("ready");
      keepSave();
      ui.lab(save);
    }
  }

  async function winLook(id: string) {
    if (lookState(save, id) !== "win") return;
    if (!(await moment("unlock"))) return ui.toast("Not this time. Try again!");
    save.looks.push(id);
    save.look = id;
    wear(id);
    keepSave();
    ui.looks(save);
    ui.toast(`${lookOf(id).name} is yours!`);
    sound.play("grow");
  }

  function act(what: string, id: string) {
    sound.play("tap");
    if (held && what !== "offer-yes" && what !== "offer-no") return;
    switch (what) {
      case "home": return home();
      case "season": return season();
      case "brief": {
        shownStorm = STORMS[Number(id)];
        setPhase("brief");
        ui.brief(save, shownStorm);
        return say(shownStorm.say);
      }
      case "go": return begin(STORMS[Number(id)].place, STORMS[Number(id)]);
      case "big": return begin("town", null);
      case "sandbox": return begin(place, null, true);
      case "lab": setPhase("lab"); return ui.lab(save);
      case "looks": setPhase("looks"); return ui.looks(save);
      case "buy": return void buyUpgrade(id as UpgradeId);
      case "wear":
        save.look = id;
        wear(id);
        keepSave();
        return ui.looks(save);
      case "win": return void winLook(id);
      case "locked": return ui.toast(id === "tomorrow" ? "This storm opens tomorrow. Play any other storm again!" : id === "look" ? "Win more stars to open this look." : id === "sandbox" ? "Finish 4 storms to open the Sandbox." : "Do the storm before this one first.");
      case "mega": return void mega();
      case "finish": return finish();
      case "pause": return setPaused(true);
      case "resume": return setPaused(false);
      case "again": return screen === "sandbox" ? begin(place, null, true) : begin(storm?.place ?? "town", storm);
      case "menu": return screen === "sandbox" || !storm ? home() : (attractIn(), season());
      case "next": {
        const next = nextStorm(save);
        if (!next) return season();
        attractIn();
        return act("brief", String(next.i));
      }
      case "double": return void double(true);
      case "no-double": return void double(false);
      case "offer-yes": return void secondWind(true);
      case "offer-no": return void secondWind(false);
      case "rebuild": debris.clear(); builder.reset(); crops.reset(); ground.clearScar(); return;
      case "nextplace": {
        const open = PLACE_IDS.filter((p) => p === "farms" || STORMS.some((x) => x.place === p && (passed(save, x.i) || passed(save, x.i - 1))));
        return begin(open[(open.indexOf(place) + 1) % open.length], null, true);
      }
      case "sound": setSound(!soundOn); return sendHub({ type: "sound", on: soundOn });
      case "music":
        save.music = sound.music = !save.music;
        ui.setMusic(save.music);
        return keepSave();
      case "quality":
        save.quality = id as Quality;
        quality.choose(save.quality as Quality);
        ui.setQuality(id);
        return keepSave();
      case "goals": return sendHub({ type: "goals" });
      case "hub": return sendHub({ type: "home" });
    }
  }
  function setSound(on: boolean) {
    soundOn = on;
    sound.setOn(on);
    ui.setSound(on);
  }

  const ui: Ui = new Ui(root, {
    act,
    tune({ radius, wind, shape }) {
      if (tornado.sandbox && radius !== undefined) tornado.sandbox.radius = radius;
      if (tornado.sandbox && wind !== undefined) tornado.sandbox.wind = wind;
      if (shape) tornado.silhouette = shape;
    },
    star: () => sound.play("star"),
  });
  ui.setSound(true);
  ui.setMusic(save.music);
  ui.setQuality(quality.level === "tiny" ? "low" : quality.level);
  ui.setDevice(input.device === "touch");
  input.onDevice((device) => ui.setDevice(device === "touch"));
  input.touch.configure({ stick: true, buttons: [{ action: "jump", label: "Surge" }] });

  onHub({
    pause(on) {
      hubPause = on;
    },
    sound: setSound,
    today(day, n) {
      today = day;
      allowed = n;
      if (screen === "home") home();
      else if (screen === "season") ui.season(save, today, allowed);
    },
  });
  let hubPause = false;

  /** Where a thing is: its place on screen, or the direction to it as seen from the storm. */
  function aim(t: { x: number; z: number }) {
    const dx = t.x - tornado.shape.x;
    const dz = t.z - tornado.shape.z;
    const c = Math.cos(camera.yaw);
    const s = Math.sin(camera.yaw);
    return { at: toScreen(t.x, 14 + tornado.growth * 12, t.z), angle: Math.atan2(dx * c - dz * s, dx * s + dz * c) };
  }

  let pinClock = 0;
  let pinned: { s: Structure; safe: boolean }[] = [];
  function pins(dt: number): Pin[] {
    const run = sim.run;
    if (!run?.storm) return [];
    pinClock -= dt;
    const { x, z } = tornado.shape;
    if (pinClock <= 0) {
      pinClock = 0.4;
      const list: { s: Structure; safe: boolean; d: number }[] = [];
      for (const s of builder.structures) {
        if (s.down) continue;
        const w = run.wants(s);
        if (w) list.push({ s, safe: w === "spare", d: Math.hypot(s.x - x, s.z - z) });
      }
      list.sort((a, b) => a.d - b.d);
      pinned = [...list.filter((p) => !p.safe).slice(0, 3), ...list.filter((p) => p.safe).slice(0, 1)];
    }
    const out: Pin[] = [];
    const w = root.clientWidth;
    const h = root.clientHeight;
    for (const { s, safe } of pinned) {
      if (s.down) continue;
      const tall = Math.min(34, Math.max(...s.pieces.slice(0, 40).map((p) => p.home[1])) + 4);
      const at = toScreen(s.x, tall, s.z);
      if (!at || at.x < 24 || at.x > w - 24 || at.y < h * 0.16 || at.y > h * 0.86) continue;
      const far = !safe && s.need > tornado.power + 0.1;
      const ef = Math.min(5, Math.ceil(((s.need - tuning.number("power_start", 0.85)) / (tuning.number("power_full", 4.4) - tuning.number("power_start", 0.85))) * 5));
      const icon = safe ? "🛡️" : run.storm.goal.k !== "spare" && !run.mainDone && isFor(run.storm.goal, s) ? run.storm.goal.icon : run.storm.bonus.icon;
      out.push({ at, icon, safe, far, text: safe ? "Leave me!" : far ? `Needs EF${ef}` : `${Math.max(10, Math.round(Math.hypot(s.x - x, s.z - z) / 10) * 10)} m` });
    }
    return out;
  }
  const isFor = (g: Storm["goal"], s: Structure) => (g.k === "down" && g.what.includes(s.name)) || (g.k === "golden" && s.name === "Golden ute");

  function play(dt: number, surge: boolean) {
    const axis = input.axis();
    const go = camera.move(axis.x, axis.y);
    guide.update(dt);
    const run = sim.run;
    if (surge && tornado.trySurge()) {
      sound.play("surge");
      camera.kick(0.7);
    }
    const lean = run ? sim.lean(go) : go;
    for (let left = dt; left > 0; left -= SIM_STEP) sim.step(Math.min(left, SIM_STEP), lean.x, lean.z);
    const cut = crops.flatten(tornado.shape.x, tornado.shape.z, tornado.reach * 1.15);
    if (cut) {
      damage.dollars += cut * 22;
      tornado.feed(cut * 0.02);
      activity = Math.min(1.2, activity + cut * 0.004);
    }
    const moved = Math.hypot(tornado.vx, tornado.vz);
    ground.dig(tornado.shape.x, tornado.shape.z, tornado.radius * 1.5 + 1.5, Math.min(0.5, dt * (2.2 + moved * 0.1)));
    topEf = Math.max(topEf, tornado.ef);
    if (tornado.ef > lastEf) {
      lastEf = tornado.ef;
      if (run) {
        ui.banner(lastEf);
        say(CALL[`ef${lastEf}` as "ef1"]);
        sound.play("grow");
        camera.kick(0.4);
      }
    }
    if (tornado.charge >= 1 && !ready) sound.play("ready");
    ready = tornado.charge >= 1;

    const target = run ? guide.target : null;
    const wanted = target && builder.structures.some((s) => s.x === target.x && s.z === target.z && run!.wants(s) === "down");
    const a = target && aim(target);
    // The arrow shows for the job's own things whenever they are out of sight, and for anything when nothing has broken for a while.
    const seen = a?.at && a.at.x > 24 && a.at.x < root.clientWidth - 24;
    const shown = target && (guide.quiet > tuning.number("guide_after", 5) || (wanted && !seen)) ? target : null;
    ui.guide(shown, shown && a);
    ui.setPins(pins(dt));

    if (run) {
      const r = run.update(dt);
      if (r.main) {
        ui.say("Job done!", run.bonusDone ? "Both jobs! Finish now or keep going" : "Keep going, or finish now");
        say(CALL.done);
        sound.play("star");
      } else if (r.bonus) {
        ui.say("Bonus job done!", "");
        say(CALL.bonus);
        sound.play("star");
      }
      if (storm) {
        ui.goal("main", run.progress(storm.goal));
        ui.goal("bonus", run.progress(storm.bonus));
      }
      if (run.left <= 10 && !sayLate) {
        sayLate = true;
        say(CALL.late);
      }
      if (r.over) return timeUp();
    }
    const score = points(damage.dollars);
    ui.hud({
      points: score, seconds: run ? run.left : null, growth: tornado.growth, ef: tornado.ef, wind: tornado.wind, charge: tornado.charge, surging: tornado.surge > 0,
      stars: storm ? 0 : BIG_STARS.filter((n) => score >= n).length, mega: tornado.mega > 0 ? "on" : storm && !megaUsed && run && run.t > 12 && inHubOrDebug ? "ready" : "", finish: !!storm && !!run?.mainDone,
    });
    camera.update(dt, axis.x, input.look());
  }

  function attract(dt: number) {
    clock += dt;
    if (rebuild.active) {
      tornado.update(dt, 0, 0);
      camera.update(dt, 0, { x: 0, y: 0 });
      if (rebuild.update(dt)) after?.();
      return;
    }
    tornado.update(dt, Math.sin(clock * 0.3) * 0.2, Math.cos(clock * 0.3) * 0.2);
    sim.damage.update(dt * 0.5);
    camera.update(dt, 0, { x: 0, y: 0 });
  }

  function update(dt: number) {
    const jump = input.pressed("jump");
    const escape = input.pressed("pause");
    if (escape && !held && !hubPause) setPaused(!paused);
    const live = playing() && !hubPause;
    if (input.touch.state.enabled !== live) input.touch.setEnabled(live);
    const still = paused || held || hubPause;
    if (!still) {
      if (live) play(dt, jump);
      else attract(dt);
      for (let left = dt; left > 0; left -= SIM_STEP) debris.update(Math.min(left, SIM_STEP));
      const s = tornado.shape;
      WIND.x = s.x;
      WIND.z = s.z;
      WIND.reach = tornado.reach * 1.5;
      WIND.time += dt;
      WIND.power = tornado.growth;
      effects.update(dt, tuning.number("lightning_every", 8));
      flecks.update(s);
      crops.update(dt);
      ground.update(dt);
      sky.update(s);
      funnel.update(s);
    }
    for (const batch of Object.values(builder.batches) as Batch[]) batch.flush();
    activity *= Math.exp(-dt * 0.9);
    sound.update(dt, tornado.growth, activity, tornado.surge > 0 || tornado.mega > 0, still ? 0.2 : live ? 0.85 : 0.35);
    quality.update(dt, live);
  }

  wear(save.look);
  show(nextStorm(save)?.place ?? "city", null);
  attractIn();
  effects.start();
  await scene.whenReadyAsync();
  home();
  engine.runRenderLoop(() => {
    const dt = Math.min(engine.getDeltaTime() / 1000, MAX_STEP);
    if (manual) return;
    input.update(dt);
    update(dt);
    scene.render();
  });
  window.addEventListener("resize", () => engine.resize());
  let manual = false;
  if (/[?&]debug/.test(location.search) || (window as unknown as { __tornadoDebug?: boolean }).__tornadoDebug)
    (window as unknown as { __tornado: unknown }).__tornado = {
      engine, scene, sim, camera, save, ui, act, begin, finish, quality, look, input, funnel, STORMS, PLACES, allStars, passedCount, keepSave, show, attractIn, wear,
      get screen() { return screen; },
      /** Runs n steps without drawing, then draws once: how the screen tests play fast. */
      run(n: number, dt = 1 / 30, steer?: { x: number; y: number }, draw = true) {
        manual = true;
        for (let i = 0; i < n; i++) {
          input.update(dt);
          if (steer) input.touch.stick = steer;
          update(dt);
        }
        if (draw) scene.render();
      },
      resume() { manual = false; },
    };
  sendHub({ type: "ready" });
}

main().catch((error) => {
  console.error(error);
  document.querySelector("#oryn-ui")!.innerHTML = '<p style="padding:24px;font:600 18px system-ui">This device can’t draw the storm. Try another device, or go back to the hub.</p>';
  sendHub({ type: "ready" });
});
