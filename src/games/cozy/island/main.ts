// @ts-nocheck
/* Cozy Island - main: camera rig, activity hub, journal, game loop.
   Adapted from Cozy Island by Juwen Lie (MIT, see LICENSE-cozy-island.txt). Changes: mounts inside one container and
   can be taken down again (destroy), pauses its keys and taps while the maths pop-up is open, no start card, no focus
   timer, desk mode, village or season / time / weather cheat keys. */

/** Builds the island inside `root` (the .ci-root element) and starts its loop. */
export function runIsland(Cozy, THREE, root) {
  const ui = Cozy.ui;
  const sound = Cozy.sound;
  const input = Cozy.input;
  const progress = Cozy.progress;

  const appEl = ui.el('app');
  const world = Cozy.world.build(appEl);
  const canvas = world.renderer.domElement;
  input.init(canvas);

  // ------------------------------------------------------------------ picking

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  function pick(objects) {
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    ndc.set((input.pointer.x / width) * 2 - 1, -(input.pointer.y / height) * 2 + 1);
    raycaster.setFromCamera(ndc, world.camera);
    const hits = raycaster.intersectObjects(objects, false);
    return hits.length ? hits[0] : null;
  }

  // ------------------------------------------------------------------ camera rig (slow cozy glide + right-drag orbit)

  const EXPLORE = { focus: new THREE.Vector3(2, 0.5, 0), yaw: 0.85, pitch: 0.55, distance: 42 };
  const rig = {
    focus: EXPLORE.focus.clone(), yaw: EXPLORE.yaw, pitch: EXPLORE.pitch, distance: EXPLORE.distance,
    current: { focus: EXPLORE.focus.clone(), yaw: EXPLORE.yaw, pitch: EXPLORE.pitch, distance: EXPLORE.distance },
  };

  /** Narrow, tall screens (phones held upright) step back a little so the whole island fits. */
  function exploreDistance() {
    const aspect = world.camera.aspect || 1;
    return aspect < 1 ? Math.min(70, EXPLORE.distance / Math.max(0.55, aspect)) : EXPLORE.distance;
  }

  function focusRig(activity) {
    if (!activity) {
      rig.focus.copy(EXPLORE.focus);
      rig.yaw = EXPLORE.yaw;
      rig.pitch = EXPLORE.pitch;
      rig.distance = exploreDistance();
      return;
    }
    rig.focus.copy(activity.focus).add(new THREE.Vector3(0, 1, 0));
    rig.pitch = activity.pitch;
    rig.distance = activity.distance;
    if (activity.from) {
      const dx = activity.from.x - activity.focus.x;
      const dz = activity.from.z - activity.focus.z;
      rig.yaw = Math.atan2(dx, dz);
    }
    frameWithoutOcclusion();
  }

  // ---- Occlusion-aware framing: nudge the camera yaw (then distance) so trees,
  // roofs and hills never sit between the camera and the activity. ----
  const occluders = [];
  world.scene.traverse((object) => {
    if (object.isMesh && !object.userData.noOcclude && !(object.material && object.material.transparent)) {
      occluders.push(object);
    }
  });
  const occlusionRay = new THREE.Raycaster();

  function cameraOffset(yaw, pitch, distance) {
    return new THREE.Vector3(
      Math.sin(yaw) * Math.cos(pitch),
      Math.sin(pitch),
      Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(distance);
  }

  /** Distance from the focus to the first blocking surface along a few rays
   *  that cover the centre and edges of the view. */
  function clearDistance(focus, yaw, pitch, distance) {
    const ignoreNear = 1.3;
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const camera = focus.clone().add(cameraOffset(yaw, pitch, distance));
    // rays from the centre and the left/right of the framed area back to the camera:
    // catches trees that sit beside the camera and cover half the screen
    const halfWidth = Math.max(1.2, distance * 0.42);
    let nearest = distance;
    [-1, -0.5, 0, 0.5, 1].forEach((side) => {
      const origin = focus.clone().addScaledVector(right, side * halfWidth);
      const toCamera = camera.clone().sub(origin);
      const length = toCamera.length();
      occlusionRay.set(origin, toCamera.normalize());
      occlusionRay.near = ignoreNear;
      occlusionRay.far = length;
      const hit = occlusionRay.intersectObjects(occluders, false)[0];
      if (hit) {
        nearest = Math.min(nearest, hit.distance);
      }
    });
    return nearest;
  }

  function frameWithoutOcclusion() {
    const preferredYaw = rig.yaw;
    let bestYaw = preferredYaw;
    let bestClear = -1;
    for (let step = 0; step <= 16; step++) {
      const offset = (step % 2 ? 1 : -1) * Math.ceil(step / 2) * 0.17;
      const yaw = preferredYaw + offset;
      const clear = clearDistance(rig.focus, yaw, rig.pitch, rig.distance);
      if (clear >= rig.distance - 0.01) {
        rig.yaw = yaw;
        return;
      }
      if (clear > bestClear) {
        bestClear = clear;
        bestYaw = yaw;
      }
    }
    // Nothing fully clear within ±80°: take the most open view and move in front of the blocker.
    rig.yaw = bestYaw;
    rig.distance = Math.max(2.5, bestClear - 0.6);
  }

  const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function updateRig(dt, time) {
    if (input.dragX || input.dragY) {
      rig.yaw -= input.dragX * 0.005;
      rig.pitch = Math.min(1.35, Math.max(0.06, rig.pitch + input.dragY * 0.003));
    }
    if (input.wheel) {
      rig.distance = Math.min(80, Math.max(2.5, rig.distance * (1 + input.wheel * 0.1)));
    }
    const k = 1 - Math.exp(-3.5 * dt);
    const c = rig.current;
    let deltaYaw = rig.yaw - c.yaw;
    deltaYaw = Math.atan2(Math.sin(deltaYaw), Math.cos(deltaYaw));
    c.yaw += deltaYaw * k;
    c.pitch += (rig.pitch - c.pitch) * k;
    c.distance += (rig.distance - c.distance) * k;
    c.focus.lerp(rig.focus, k);
    const swayAmount = reduceMotion ? 0 : 0.12;
    const sway = new THREE.Vector3(Math.sin(time * 0.25), Math.sin(time * 0.32 + 1) * 0.5, Math.cos(time * 0.18)).multiplyScalar(swayAmount);
    const offset = new THREE.Vector3(
      Math.sin(c.yaw) * Math.cos(c.pitch),
      Math.sin(c.pitch),
      Math.cos(c.yaw) * Math.cos(c.pitch)).multiplyScalar(c.distance);
    world.camera.position.copy(c.focus).add(offset).add(sway);
    world.camera.lookAt(c.focus);
    world.sky.position.copy(world.camera.position);
  }

  // ------------------------------------------------------------------ activities + hub

  const game = { world, input, pick, refocus: (activity) => focusRig(activity) };
  const A = Cozy.activities;
  const activities = [
    A.createFishing(game),
    A.createGarden(game),
    A.createTea(game),
    A.createBirds(game),
    A.createViewpoint(game),
    A.createCooking(game),
  ];
  const cat = A.createCat(game);
  let catHovered = false;

  const stationHits = [];
  const stationMarkers = [];
  activities.forEach((activity) => {
    const hit = new THREE.Mesh(new THREE.SphereGeometry(1.8, 10, 8),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    hit.position.copy(activity.station).add(new THREE.Vector3(0, 0.8, 0));
    hit.userData.activity = activity;
    world.scene.add(hit);
    stationHits.push(hit);

    const marker = new THREE.Group();
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.4, 0), Cozy.world.material('#FFD08A', { emissive: 1.4 }));
    marker.add(gem);
    const glow = Cozy.world.glowSprite('#FFC46B', 2.6, 0.75);
    marker.add(glow);
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.32, 3.0, 10, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#FFD79A', transparent: true, opacity: 0.22, depthWrite: false,
        blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      }));
    beam.position.y = -1.7;
    marker.add(beam);
    marker.position.copy(activity.station).add(new THREE.Vector3(0, 3.2, 0));
    marker.userData = { gem, base: marker.position.clone(), phase: Math.random() * 6 };
    world.scene.add(marker);
    stationMarkers.push(marker);
  });

  const els = {
    explore: ui.el('explore'),
    list: ui.el('explore-list'),
    title: ui.el('activity-title'),
    rail: ui.el('mode-rail'),
    railList: ui.el('mode-list'),
    back: ui.el('back-button'),
    actTools: ui.el('act-tools'),
    actPrev: ui.el('act-prev'),
    actNext: ui.el('act-next'),
    actJournal: ui.el('act-journal'),
    actBack: ui.el('act-back'),
    exploreToggle: ui.el('explore-toggle'),
    journal: ui.el('journal'),
    journalRows: ui.el('journal-rows'),
    journalClose: ui.el('journal-close'),
    status: ui.el('island-status'),
  };

  // ------------------------------------------------------------------ seasons, clock and weather (from the calendar)

  const SEASON_WELCOME = {
    spring: 'Spring on the island: blossom on the trees, strawberries in the seed bag.',
    summer: 'Summer on the island: warm water, bass by the lilies, watermelon seeds.',
    autumn: 'Autumn on the island: falling leaves, salmon coming home, pumpkin seeds.',
    winter: 'Winter on the island: soft snow, Arctic char under the dock, snowdrop seeds.',
  };
  Cozy.events.on('rainbow', () => {
    progress.add('rainbows');
    sound.softChime();
    ui.toast('The rain has stopped. Look, a rainbow over the lake!', 6);
  });

  let shownSeason = Cozy.season.current();
  let seasonCheckTimer = 0;
  let timeLabelTimer = 0;
  let wasRaining = Cozy.weather.isRaining();

  const capital = (word) => word.charAt(0).toUpperCase() + word.slice(1);

  /** A quiet line on the island menu: "Summer · Day · Clear". */
  function showClockLabels() {
    const phase = Cozy.daytime.phaseName(Cozy.daytime.hours());
    ui.setText(els.status, `${Cozy.season.name()} · ${capital(phase)} · ${capital(Cozy.weather.label())}`);
  }

  Cozy.season.onChange((season) => {
    shownSeason = season;
    Cozy.world.applySeason(world, season);
    showClockLabels();
    sound.softChime();
    ui.toast(SEASON_WELCOME[season], 5);
  });
  showClockLabels();

  function updateSeason(dt) {
    timeLabelTimer -= dt;
    if (timeLabelTimer <= 0) {
      timeLabelTimer = 1;
      showClockLabels();
      const raining = Cozy.weather.isRaining();
      if (raining !== wasRaining) {
        wasRaining = raining;
        const snowy = Cozy.season.current() === 'winter';
        ui.toast(raining
          ? (snowy ? 'A soft, snowy spell settles over the island.' : 'Soft rain is falling. Fish bite sooner, and the rain waters your garden.')
          : 'The sky is clearing up.', 5);
      }
    }
    // pick up a new season if the island stays open across the change
    seasonCheckTimer -= dt;
    if (seasonCheckTimer <= 0) {
      seasonCheckTimer = 60;
      Cozy.season.notifyIfChanged(shownSeason);
    }
  }

  // ------------------------------------------------------------------ navigation (mouse, touch and keys)

  const SHORT_NAMES = {
    fishing: 'Fishing', garden: 'Garden', tea: 'Tea', birds: 'Birds', viewpoint: 'Sunset', cooking: 'Cooking',
  };
  const ICONS = {
    fishing: 'fish', garden: 'sprout', tea: 'cup', birds: 'bird', viewpoint: 'sunset', cooking: 'flame',
  };
  // which activities have previous/next (Q/E) and a journal (J), and what they are called there
  const ACTION_LABELS = {
    garden: { cycle: 'seed' },
    tea: { cycle: 'tea' },
    cooking: { cycle: 'recipe', journal: 'Cookbook' },
    fishing: { journal: 'Fish journal' },
    birds: { journal: 'Bird journal' },
  };

  /** A button that never keeps keyboard focus, so Space still casts / reels after a click. */
  function onPress(button, handler) {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      if (!Cozy.blocked()) {
        handler();
      }
      button.blur();
    });
  }

  /** One line icon from the inline SVG sprite (no emoji anywhere in the UI). */
  function svgIcon(name) {
    return `<svg class="ci-ico" aria-hidden="true"><use href="#ci-i-${name}"/></svg>`;
  }

  const railButtons = new Map();
  activities.forEach((activity) => {
    const icon = svgIcon(ICONS[activity.id] || 'island');
    const short = SHORT_NAMES[activity.id] || activity.name;
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'ci-ui-btn ci-row ci-clickable';
    row.setAttribute('aria-label', activity.name);
    row.title = `${activity.name} (${activity.key})`;
    row.innerHTML = `<span class="ci-key">${activity.key}</span><span class="ci-row-icon" aria-hidden="true">${icon}</span> `
      + `<span class="ci-name-long">${activity.name}</span><span class="ci-name-short" aria-hidden="true">${short}</span>`;
    onPress(row, () => switchTo(activity));
    els.list.appendChild(row);

    const railButton = document.createElement('button');
    railButton.type = 'button';
    railButton.className = 'ci-ui-btn ci-rail-btn';
    railButton.setAttribute('aria-label', activity.name);
    railButton.title = `${activity.name} (${activity.key})`;
    railButton.innerHTML = `<span class="ci-rail-icon" aria-hidden="true">${icon}</span>`
      + `<span class="ci-rail-label"><span class="ci-name-long">${activity.name}</span>`
      + `<span class="ci-name-short" aria-hidden="true">${short}</span></span><span class="ci-key">${activity.key}</span>`;
    onPress(railButton, () => switchTo(activity));
    els.railList.appendChild(railButton);
    railButtons.set(activity, railButton);
  });
  // the island journal sits with the places as one more tile
  const journalTile = document.createElement('button');
  journalTile.type = 'button';
  journalTile.className = 'ci-ui-btn ci-row ci-clickable ci-tool';
  journalTile.title = 'Journal (J)';
  journalTile.dataset.key = 'KeyJ';
  journalTile.innerHTML = `<span class="ci-key">J</span><span class="ci-tool-icon" aria-hidden="true">${svgIcon('book')}</span>`
    + '<span class="ci-tool-text">journal</span><span class="ci-tool-short" aria-hidden="true">Journal</span>';
  els.list.appendChild(journalTile);

  // the tab strip fades at its right edge while more places are hidden there
  function markRailEnd() {
    const rail = els.rail;
    rail.classList.toggle('ci-at-end', rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2);
  }
  els.rail.addEventListener('scroll', markRailEnd, { passive: true });
  onPress(els.back, () => switchTo(null));
  onPress(els.actBack, () => switchTo(null));
  onPress(els.journalClose, () => {
    showJournal = false;
    ui.show(els.journal, false);
  });

  /** Fold the island menu away (or back out) so the scene can breathe on small screens. */
  function setExploreCollapsed(collapsed) {
    els.explore.classList.toggle('ci-collapsed', collapsed);
    els.exploreToggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    els.exploreToggle.setAttribute('aria-label', collapsed ? 'Show menu' : 'Hide menu');
    els.exploreToggle.querySelector('.ci-toggle-text').textContent = collapsed ? 'Menu' : 'Hide';
  }
  onPress(els.exploreToggle, () => setExploreCollapsed(!els.explore.classList.contains('ci-collapsed')));

  // dragging the island with one finger tucks the menu away; returning to the island brings it back
  const dragStart = { x: 0, y: 0, active: false };
  appEl.addEventListener('pointerdown', (event) => {
    dragStart.active = event.pointerType === 'touch' && !current && !Cozy.blocked();
    dragStart.x = event.clientX;
    dragStart.y = event.clientY;
  });
  appEl.addEventListener('pointermove', (event) => {
    if (!dragStart.active || current) {
      return;
    }
    if (Math.hypot(event.clientX - dragStart.x, event.clientY - dragStart.y) > 32) {
      dragStart.active = false;
      setExploreCollapsed(true);
    }
  });
  appEl.addEventListener('pointerup', () => {
    dragStart.active = false;
  });

  // every on-screen tool button with data-key does exactly what that key does
  root.querySelectorAll('[data-key]').forEach((button) => {
    onPress(button, () => input.tap(button.dataset.key));
  });

  /** Put the previous / next / journal chips inside the current activity's HUD panel. */
  function placeActionChips(activity) {
    const labels = activity ? ACTION_LABELS[activity.id] : null;
    const host = activity && (root.querySelector(`#ci-hud-${activity.id} .ci-hud`) || ui.el('hud-' + activity.id));
    if (!host) {
      ui.show(els.actTools, false);
      return;
    }
    host.appendChild(els.actTools);
    // activities without previous/next or a journal still get the phone back chip
    els.actTools.classList.toggle('ci-only-back', !labels);
    if (!labels) {
      els.actPrev.hidden = true;
      els.actNext.hidden = true;
      els.actJournal.hidden = true;
      ui.show(els.actTools, true);
      return;
    }
    const cycle = labels.cycle;
    els.actPrev.hidden = !cycle;
    els.actNext.hidden = !cycle;
    els.actJournal.hidden = !labels.journal;
    if (cycle) {
      els.actPrev.setAttribute('aria-label', `Previous ${cycle}`);
      els.actNext.setAttribute('aria-label', `Next ${cycle}`);
      els.actPrev.querySelector('.ci-chip-text').textContent = 'Previous';
      els.actNext.querySelector('.ci-chip-text').textContent = 'Next';
    }
    if (labels.journal) {
      els.actJournal.setAttribute('aria-label', labels.journal);
      els.actJournal.querySelector('.ci-chip-text').textContent = labels.journal;
    }
    ui.show(els.actTools, true);
  }

  let current = null;
  let showJournal = false;

  function switchTo(next) {
    if (next === current) {
      return;
    }
    if (current) {
      current.exit();
    }
    current = next;
    showJournal = false;
    ui.show(els.journal, false);
    activities.forEach((activity) => ui.show(ui.el('hud-' + activity.id), activity === current));
    ui.show(els.explore, !current);
    ui.show(els.rail, !!current);
    root.classList.toggle('ci-in-activity', !!current);
    ui.show(els.title, !!current);
    railButtons.forEach((button, activity) => button.setAttribute('aria-current', activity === current ? 'true' : 'false'));
    // on a narrow strip, keep the current place in view
    const activeTab = current ? railButtons.get(current) : null;
    if (activeTab && els.rail.scrollWidth > els.rail.clientWidth + 1) {
      els.rail.scrollLeft = Math.max(0, activeTab.offsetLeft - els.rail.clientWidth / 2 + activeTab.offsetWidth / 2);
    }
    markRailEnd();
    placeActionChips(current);
    if (current) {
      current.enter();
      ui.setText(els.title, current.name);
      // the activity hint lives inside its own HUD, so there is one panel to read instead of two
      const hud = ui.el('hud-' + current.id);
      if (hud) {
        let hintLine = hud.querySelector('.ci-hud-hint');
        if (!hintLine) {
          hintLine = document.createElement('div');
          hintLine.className = 'ci-hud-hint';
          (hud.querySelector('.ci-hud') || hud).appendChild(hintLine);
        }
        ui.setText(hintLine, current.hint);
        ui.clearToast();
      } else {
        ui.toast(current.hint, 5);
      }
      sound.tick(0.05, 1200);
    } else {
      // the activity hint ("Tap to cast...") means nothing back on the island
      ui.clearToast();
      setExploreCollapsed(false);
    }
    focusRig(current);
  }

  function updateHub() {
    activities.forEach((activity) => {
      if (input.pressed('Digit' + activity.key) || input.pressed('Numpad' + activity.key)) {
        switchTo(activity);
      }
    });
    if (input.pressed('Escape')) {
      if (current) {
        switchTo(null);
      } else {
        showJournal = false;
      }
    }
    if (current) {
      return;
    }
    if (input.pressed('KeyJ')) {
      showJournal = !showJournal;
      if (showJournal) {
        renderJournal();
      }
    }
    ui.show(els.journal, showJournal);
    const hit = pick(stationHits);
    if (hit && !catHovered) {
      ui.tooltip(`Click: ${hit.object.userData.activity.name}`);
      if (input.leftPressed) {
        switchTo(hit.object.userData.activity);
      }
    }
  }

  const STATS = [
    ['Fish caught', 'fish'], ['Plants picked', 'harvest'], ['Cups of tea', 'tea_cups'], ['Bird photos', 'photos'],
    ['Eye rests', 'eye_rests'], ['Stretch breaks', 'stretch_sessions'],
  ];

  function renderJournal() {
    els.journalRows.innerHTML = '';
    const rows = STATS.map(([label, key]) => [label, progress.get(key)]);
    rows.push(['Calm minutes', Math.floor(progress.get('mindful_seconds') / 60)]);
    rows.push(['Fish kinds found', `${A.fishSpeciesCount()}/${A.FISH.length}`]);
    rows.push(['Dishes cooked', progress.get('dishes')]);
    rows.push([`${cat.name} the cat`, cat.friendship() ? `friendship ${cat.friendship()}` : `${progress.get('cat_pets')} pats`]);
    rows.push(['Bird kinds seen', `${A.birdSpeciesCount()}/${A.BIRDS.length}`]);
    rows.push(['Rainbows seen', progress.get('rainbows')]);
    rows.push(['Season', Cozy.season.label()]);
    rows.push(['Time', capital(Cozy.daytime.label())]);
    rows.push(['Weather', capital(Cozy.weather.label())]);
    for (const [label, value] of rows) {
      const row = document.createElement('div');
      row.className = 'ci-row';
      const name = document.createElement('span');
      name.textContent = label;
      const amount = document.createElement('span');
      amount.textContent = String(value);
      row.append(name, amount);
      els.journalRows.appendChild(row);
    }
  }

  // ------------------------------------------------------------------ size (follows the container)

  let lastWidth = 0;
  let lastHeight = 0;
  function resizeView() {
    const width = Math.max(1, Math.round(root.clientWidth));
    const height = Math.max(1, Math.round(root.clientHeight));
    if (width === lastWidth && height === lastHeight) {
      return;
    }
    lastWidth = width;
    lastHeight = height;
    world.resize(width, height);
    if (!current) {
      rig.distance = exploreDistance();
    }
  }
  const resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(() => resizeView()) : null;
  if (resizeObserver) {
    resizeObserver.observe(root);
  } else {
    Cozy.listen(window, 'resize', resizeView);
  }
  resizeView();

  // ------------------------------------------------------------------ loop

  let last = performance.now();
  let time = 0;
  let frameId = 0;
  let wasBlocked = false;
  let pausedFrame = false;

  function schedule() {
    frameId = window.requestAnimationFrame(frame);
  }

  function frame() {
    frameId = 0;
    if (Cozy.dead) {
      return;
    }
    // measure with performance.now(): rAF timestamps can lag it (and even predate the first frame)
    const now = performance.now();
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    // while the maths pop-up is open, draw every other frame: the island keeps moving calmly behind it
    pausedFrame = Cozy.paused && !pausedFrame;
    if (pausedFrame) {
      schedule();
      return;
    }
    last = now;
    time += dt;
    try {
      step(dt);
    } catch (error) {
      console.error(error);   // one bad frame must never freeze the island
    } finally {
      input.endFrame();
    }
    schedule();
  }

  function step(dt) {
    ui.tooltip(null);
    const blocked = Cozy.blocked();
    if (blocked && !wasBlocked) {
      input.clear();
    }
    wasBlocked = blocked;

    input.touchOrbit = !current;
    if (!blocked) {
      // Mochi first: clicking her pets her instead of casting / switching activity
      catHovered = !!pick([cat.hit]);
      if (catHovered && input.leftPressed) {
        cat.pet();
        input.leftPressed = false;
      }
      updateHub();
      if (catHovered) {
        ui.tooltip(`Pat ${cat.name}`);
      }
    } else {
      catHovered = false;
    }
    updateSeason(dt);
    activities.forEach((activity) => activity.update(dt, time, activity === current));
    cat.update(dt, time);

    stationMarkers.forEach((marker) => {
      marker.visible = !current;
      marker.position.y = marker.userData.base.y + Math.sin(time * 1.6 + marker.userData.phase) * 0.15;
      marker.userData.gem.rotation.y = time * 1.2;
    });

    updateRig(dt, time);
    // rain sounds closer and woodier on the cabin roof (tea porch, campfire)
    const cabinDistance = rig.current.focus.distanceTo(world.places.teaSpot);
    sound.roof = Cozy.clamp01(1 - (cabinDistance - 3) / 6) * Cozy.clamp01(1.4 - rig.current.distance / 12);
    Cozy.world.update(world, time, dt);
    sound.update(dt);
    ui.update(dt);
    world.renderer.render(world.scene, world.camera);
  }

  switchTo(null);
  // start in place (the original's start card is gone: the site's game page is the start)
  rig.current.focus.copy(rig.focus);
  rig.current.yaw = rig.yaw;
  rig.current.pitch = rig.pitch;
  rig.current.distance = rig.distance;
  ui.toast('Welcome to the island. Click a glowing spot to start.', 5);
  schedule();

  // ------------------------------------------------------------------ the handle

  function disposeScene() {
    const materials = new Set();
    const textures = new Set();
    world.scene.traverse((object) => {
      if (object.geometry) {
        object.geometry.dispose();
      }
      const list = Array.isArray(object.material) ? object.material : (object.material ? [object.material] : []);
      for (const material of list) {
        materials.add(material);
      }
    });
    for (const material of materials) {
      for (const value of Object.values(material)) {
        if (value && value.isTexture) {
          textures.add(value);
        }
      }
      material.dispose();
    }
    textures.forEach((texture) => texture.dispose());
  }

  return {
    destroy() {
      if (Cozy.dead) {
        return;
      }
      Cozy.store.flush();
      Cozy.dead = true;
      if (frameId) {
        window.cancelAnimationFrame(frameId);
        frameId = 0;
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      Cozy.removeListeners();
      sound.stop();
      try {
        disposeScene();
        world.renderer.dispose();
        world.renderer.forceContextLoss();
      } catch (error) {
        console.error(error);
      }
    },
    setPaused(paused) {
      Cozy.paused = !!paused;
      if (!paused) {
        Cozy.blockUntil = performance.now() + 300;   // the tap or key that closed the pop-up is not an island tap
      }
      input.clear();
    },
    setSound(on) {
      sound.setMuted(!on);
    },
    backToIsland() {
      showJournal = false;
      ui.show(els.journal, false);
      switchTo(null);
    },
    debug: { world, activities, switchTo, rig, cat, current: () => current, pick },
  };
}
