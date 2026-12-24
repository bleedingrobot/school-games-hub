// @ts-nocheck
/* Cozy Island - activities. Each activity: { id, name, station, focus, from, distance, pitch, hint,
   enter(), exit(), update(dt, time, active) }. Shared context `game` is provided by main.ts.
   Adapted from Cozy Island by Juwen Lie (MIT). Changes: no village, desk mode or focus-timer rewards; landing a
   fish, harvesting, cooking a dish and logging a bird each wait for a maths question (Cozy.askMaths); words for
   ages 7 to 11. */
import { pictureEl } from './art';

export function installActivities(Cozy, THREE) {
  const ui = Cozy.ui;
  const sound = Cozy.sound;
  const progress = Cozy.progress;

  const SEEDS = [
    { id: 'daisy', name: 'Daisy', color: '#FFF8E8', minutes: 5, size: 0.16 },
    { id: 'tulip', name: 'Tulip', color: '#F4809E', minutes: 15, size: 0.16 },
    { id: 'tomato', name: 'Tomato', color: '#E5402F', minutes: 25, size: 0.14 },
    { id: 'sunflower', name: 'Sunflower', color: '#FFD23F', minutes: 50, size: 0.24 },
    { id: 'moonflower', name: 'Moonflower', color: '#BFD9FF', minutes: 90, size: 0.2 },
    // seasonal seeds: only plantable in their season (anything already planted keeps growing)
    { id: 'strawberry', name: 'Strawberry', color: '#E8434F', minutes: 20, size: 0.14, season: 'spring' },
    { id: 'watermelon', name: 'Watermelon', color: '#5DAA4F', minutes: 40, size: 0.26, season: 'summer' },
    { id: 'pumpkin', name: 'Pumpkin', color: '#E8862F', minutes: 45, size: 0.28, season: 'autumn' },
    { id: 'snowdrop', name: 'Snowdrop', color: '#F4F8FF', minutes: 10, size: 0.14, season: 'winter' },
  ];

  function seedById(id) {
    return SEEDS.find((seed) => seed.id === id) || null;
  }

  function availableSeeds() {
    const season = Cozy.season.current();
    // this season's special seed first, so it's what you plant by default
    const seasonal = SEEDS.filter((seed) => seed.season === season);
    return seasonal.concat(SEEDS.filter((seed) => !seed.season));
  }

  function formatMinutes(minutes) {
    return minutes < 60 ? `${Math.max(1, Math.round(minutes))} min` : `${(minutes / 60).toFixed(1).replace('.0', '')} h`;
  }

  /** A little label that floats over a spot in the 3D island (planting, chopping …). `place(null)` hides it. */
  function floatTag(game, extraClass) {
    const tag = document.createElement('div');
    tag.className = `ci-bed-tag ${extraClass || ''}`;
    tag.setAttribute('aria-hidden', 'true');
    ui.root.appendChild(tag);
    const v = new THREE.Vector3();
    let shown = '';
    return {
      place(position, text, lift = 0.8) {
        let show = !!position && !Cozy.paused && !Cozy.asking;
        if (show) {
          v.copy(position);
          v.y += lift;
          v.project(game.world.camera);
          show = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
        }
        tag.classList.toggle('ci-on', show);
        if (!show) return;
        const canvas = game.world.renderer.domElement;
        tag.style.transform = `translate(${((v.x + 1) / 2) * canvas.clientWidth}px, ${((1 - v.y) / 2) * canvas.clientHeight}px) translate(-50%, -100%)`;
        if (text !== shown) {
          shown = text;
          ui.setText(tag, text); // says "tap" on phones
        }
      },
    };
  }

  /** Real-time plant growth (keeps growing while the tab is closed). Water at planting + once around halfway. */
  class PlotModel {
    constructor(storageKey) {
      this.key = storageKey;
      const saved = storageKey ? Cozy.store.get(storageKey, null) : null;
      this.seedId = saved ? saved.seedId : '';
      this.grownMs = saved ? saved.grownMs : 0;
      this.lastTick = saved ? saved.lastTick : 0;
      this.waterEnds = saved ? saved.waterEnds : 0;
    }

    get seed() {
      return seedById(this.seedId);
    }

    totalMs() {
      const seed = this.seed;
      // A new pupil's very first plant is ready in a minute, so the first pick (and its maths question) comes in the first visit.
      return seed ? (progress.get('harvest') === 0 ? Math.min(1, seed.minutes) : seed.minutes) * 60000 : 1;
    }

    projected(now) {
      if (!this.seed) {
        return 0;
      }
      const growEnd = Math.min(now, this.waterEnds);
      return this.grownMs + Math.max(0, growEnd - this.lastTick);
    }

    stage(now) {
      if (!this.seed) {
        return 'empty';
      }
      if (this.projected(now) >= this.totalMs()) {
        return 'bloomed';
      }
      return now >= this.waterEnds ? 'thirsty' : 'growing';
    }

    growth(now) {
      return this.seed ? Math.min(1, this.projected(now) / this.totalMs()) : 0;
    }

    minutesLeft(now) {
      return Math.max(0, (this.totalMs() - this.projected(now)) / 60000);
    }

    plant(seedId, now) {
      this.seedId = seedId;
      this.grownMs = 0;
      this.lastTick = now;
      this.waterEnds = 0;
      this.save();
    }

    water(now) {
      this.grownMs = this.projected(now);
      this.lastTick = now;
      this.waterEnds = now + this.totalMs() * 0.55;
      this.save();
    }

    harvest() {
      const seed = this.seed;
      this.seedId = '';
      this.grownMs = 0;
      this.waterEnds = 0;
      this.save();
      return seed;
    }

    save() {
      if (this.key) {
        Cozy.store.set(this.key, { seedId: this.seedId, grownMs: this.grownMs, lastTick: this.lastTick, waterEnds: this.waterEnds });
      }
    }
  }

  /** Plant-bed interaction for the garden. */
  class BedSet {
    constructor(game, positions, keyPrefix, phaseOffset) {
      this.game = game;
      this.beds = positions.map((position, i) => ({
        model: new PlotModel(`${keyPrefix}.${i}`),
        visual: new Cozy.world.PlantVisual(game.world.scene, position, phaseOffset + i * 1.7),
        shownSeed: null,
      }));
      this.selectedSeed = 0;           // index into availableSeeds()
      this.wateringProgress = 0;
      this.dripTimer = 0;
      this.hovered = null;
      this.clock = () => Date.now();
      this.labelsOn = false;
      // A little floating label over each planted bed (James, 18 Dec 2026 NZ): what's growing and how long it has left.
      for (const bed of this.beds) {
        const tag = document.createElement('div');
        tag.className = 'ci-bed-tag';
        tag.setAttribute('aria-hidden', 'true');
        ui.root.appendChild(tag);
        bed.tag = tag;
        bed.tagText = '';
        bed.tagSeed = null;
      }
    }

    /** Shows the floating labels while `on` (the garden is open, or the camera is near the beds). */
    updateLabels(on) {
      const camera = this.game.world.camera;
      const canvas = this.game.world.renderer.domElement;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const now = this.clock();
      const v = new THREE.Vector3();
      for (const bed of this.beds) {
        const seed = bed.model.seed;
        let show = on && !!seed && !Cozy.paused && !Cozy.asking;
        if (show) {
          v.copy(bed.visual.root.position);
          v.y += 0.95;
          v.project(camera);
          show = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
        }
        bed.tag.classList.toggle('ci-on', show);
        if (!show) {
          continue;
        }
        bed.tag.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px) translate(-50%, -100%)`;
        const stage = bed.model.stage(now);
        const text = stage === 'bloomed' ? `${seed.name} is ready to pick!`
          : stage === 'thirsty' ? (bed.model.growth(now) < 0.01 ? `${seed.name} · hold to water` : `${seed.name} · thirsty, hold to water`)
            : `${seed.name} · ${formatMinutes(bed.model.minutesLeft(now))} left`;
        if (text !== bed.tagText || bed.tagSeed !== seed.id) {
          bed.tagText = text;
          bed.tagSeed = seed.id;
          bed.tag.className = `ci-bed-tag ci-on ci-bed-tag--${stage}`;
          bed.tag.textContent = '';
          const pic = pictureEl('plants', seed.name);
          if (pic) bed.tag.appendChild(pic);
          const words = document.createElement('span');
          words.textContent = text;
          bed.tag.appendChild(words);
          if (stage === 'growing') {
            const bar = document.createElement('span');
            bar.className = 'ci-bed-bar';
            bar.appendChild(document.createElement('span'));
            bed.tag.appendChild(bar);
          }
        }
        const fill = bed.tag.querySelector('.ci-bed-bar > span');
        if (fill) fill.style.width = `${Math.round(bed.model.growth(now) * 100)}%`;
      }
    }

    currentSeed() {
      const seeds = availableSeeds();
      return seeds[((this.selectedSeed % seeds.length) + seeds.length) % seeds.length];
    }

    hitObjects() {
      return this.beds.map((bed) => bed.visual.hit);
    }

    updateVisuals(time) {
      const now = this.clock();
      for (const bed of this.beds) {
        const seed = bed.model.seed;
        if (bed.shownSeed !== bed.model.seedId) {
          bed.shownSeed = bed.model.seedId;
          bed.visual.setPlant(!!seed, seed ? seed.color : null, seed ? seed.size : 0);
        }
        bed.visual.update(bed.model.growth(now), bed.model.stage(now) === 'thirsty', time);
      }
    }

    /** Returns true if something under the pointer was handled. */
    interact(dt, canPlant, canHarvest, canWater = true) {
      const input = this.game.input;
      const seedCount = availableSeeds().length;
      if (input.pressed('KeyQ')) {
        this.selectedSeed = (this.selectedSeed + seedCount - 1) % seedCount;
        sound.tick(0.05, 1800);
      }
      if (input.pressed('KeyE')) {
        this.selectedSeed = (this.selectedSeed + 1) % seedCount;
        sound.tick(0.05, 1800);
      }
      const hit = this.game.pick(this.hitObjects());
      this.hovered = hit ? this.beds.find((bed) => bed.visual.hit === hit.object) : null;
      let watering = false;
      if (this.hovered) {
        const bed = this.hovered;
        const now = this.clock();
        const stage = bed.model.stage(now);
        if (stage === 'empty' && input.primaryPressed && canPlant) {
          const seed = this.currentSeed();
          bed.model.plant(seed.id, now);
          sound.thud();
          Cozy.world.FX.puff(bed.visual.root.position.clone().add(new THREE.Vector3(0, 0.1, 0)), '#B89A7A', 0.2);
        } else if (stage === 'thirsty' && input.primaryHeld && canWater) {
          watering = true;
          this.wateringProgress += dt / 1.2;
          this.dripTimer -= dt;
          if (this.dripTimer <= 0) {
            this.dripTimer = 0.08;
            const above = bed.visual.root.position.clone().add(new THREE.Vector3(Cozy.rand(-0.1, 0.1), 0.9, Cozy.rand(-0.1, 0.1)));
            Cozy.world.FX.splash(above, 1, '#9FD4FF');
          }
          if (this.wateringProgress >= 1) {
            bed.model.water(now);
            this.wateringProgress = 0;
            sound.softChime();
          }
        } else if (stage === 'bloomed' && input.primaryPressed && canHarvest) {
          // MATHS MOMENT (garden): a right answer picks the ripe plant; otherwise it stays ripe for another go
          Cozy.askMaths('garden', (right) => {
            if (!right) {
              ui.toast('Not yet! Try picking it again.', 4);
              return;
            }
            if (bed.model.stage(this.clock()) !== 'bloomed') {
              return;
            }
            const seed = bed.model.harvest();
            progress.add('harvest');
            progress.add('harvest_' + seed.name);
            Cozy.pantry.add('crops', seed.id);
            Cozy.events.emit('harvest', seed);
            sound.pop();
            Cozy.world.FX.splash(bed.visual.root.position.clone().add(new THREE.Vector3(0, 0.4, 0)), 8, seed.color);
            ui.toast(`You picked a ${seed.name}! (${progress.get('harvest_' + seed.name)} so far)`, 4, pictureEl('plants', seed.name));
          });
        }
      }
      if (watering) {
        sound.startLoop('pour');
      } else {
        sound.stopLoop('pour');
        this.wateringProgress = Math.max(0, this.wateringProgress - dt);
      }
      return this.hovered;
    }

    status(bed, canPlant, canHarvest) {
      const now = this.clock();
      const seed = bed.model.seed;
      switch (bed.model.stage(now)) {
        case 'empty':
          return canPlant ? `Click to plant ${this.currentSeed().name}` : 'Empty bed';
        case 'thirsty':
          return bed.model.growth(now) < 0.01 ? 'Hold to water the seed' : `${seed.name} is thirsty. Hold to water.`;
        case 'growing':
          return `${seed.name} · ${Math.round(bed.model.growth(now) * 100)}% · ~${formatMinutes(bed.model.minutesLeft(now))} left`;
        default:
          return canHarvest ? `Click to pick the ${seed.name}` : `${seed.name} is ready`;
      }
    }

    seedLabel() {
      const seed = this.currentSeed();
      const when = seed.season ? ` · ${Cozy.season.name(seed.season)} only` : '';
      return { title: `Q  ‹  ${seed.name}  ›  E`, sub: `${formatMinutes(progress.get('harvest') === 0 ? Math.min(1, seed.minutes) : seed.minutes)} to grow${when}` };
    }

    thirstyCount() {
      const now = this.clock();
      return this.beds.filter((bed) => bed.model.stage(now) === 'thirsty').length;
    }

    stopSounds() {
      sound.stopLoop('pour');
      this.wateringProgress = 0;
    }
  }

  // ================================================================== 1. Fishing

  /** Rarity sets how often a fish bites (weight) and how hard it fights (difficulty). */
  const RARITY = {
    common: { weight: 6, difficulty: 0.25, stars: '', label: 'common' },
    uncommon: { weight: 2.5, difficulty: 0.45, stars: '(uncommon)', label: 'uncommon' },
    rare: { weight: 0.8, difficulty: 0.65, stars: '(rare)', label: 'rare' },
    legendary: { weight: 0.2, difficulty: 0.82, stars: '(legendary)', label: 'legendary' },
  };
  const ALL_YEAR = ['spring', 'summer', 'autumn', 'winter'];

  /** Species list. Names stay stable: catches are saved as progress 'fish_<name>'. */
  const FISH = [
    { name: 'Bluegill', rarity: 'common', seasons: ALL_YEAR, kg: [0.1, 0.5], color: '#7FA7C9', accent: '#E8A04A',
      note: 'A friendly regular under the dock.' },
    { name: 'Perch', rarity: 'common', seasons: ALL_YEAR, kg: [0.2, 1.0], color: '#C9B458', accent: '#E36B3A',
      note: 'Striped and curious.' },
    { name: 'Rainbow Trout', rarity: 'uncommon', seasons: ALL_YEAR, kg: [0.5, 2.5], color: '#C7CDB8', accent: '#E39BB0',
      note: 'A pink stripe that catches the sunset.' },
    { name: 'Golden Koi', rarity: 'legendary', seasons: ALL_YEAR, kg: [1.5, 4.0], color: '#F2A23A', accent: '#FFF1D6',
      note: 'Said to grant one quiet afternoon.' },

    { name: 'Crappie', rarity: 'common', seasons: ['spring'], kg: [0.2, 0.9], color: '#B9C4B0', accent: '#5E6B58',
      note: 'Speckled like spring rain.' },
    { name: 'Cherry Salmon', rarity: 'uncommon', seasons: ['spring'], kg: [0.3, 1.2], color: '#D8B9C0', accent: '#F28BA8',
      note: 'Swims up with the blossom petals.' },
    { name: 'Northern Pike', rarity: 'rare', seasons: ['spring', 'autumn'], kg: [2.0, 8.0], color: '#6E8B4E', accent: '#D9D18A',
      note: 'Long, patient, a little grumpy.' },
    { name: 'Golden Trout', rarity: 'rare', seasons: ['spring'], kg: [0.4, 1.5], color: '#F0C04A', accent: '#D9573A',
      note: 'Only rises when the meltwater is clear.' },

    { name: 'Largemouth Bass', rarity: 'common', seasons: ['summer'], kg: [0.5, 3.0], color: '#7E9A5A', accent: '#3F5230',
      note: 'Loves the warm shallows by the lilies.' },
    { name: 'Pufferfish', rarity: 'uncommon', seasons: ['summer'], kg: [0.2, 1.0], color: '#E8D49A', accent: '#8A7448',
      note: 'Puffs up, then forgives you.' },
    { name: 'Catfish', rarity: 'rare', seasons: ['summer', 'autumn'], kg: [2.0, 12.0], color: '#7A6E62', accent: '#C9B9A2',
      night: true, note: 'Whiskers that know every secret of the lake.' },
    { name: 'Mahi-mahi', rarity: 'rare', seasons: ['summer'], kg: [4.0, 14.0], color: '#3FB08A', accent: '#F2D33A',
      note: 'A flash of green and gold far out past the dock.' },

    { name: 'Common Carp', rarity: 'common', seasons: ['autumn'], kg: [1.0, 6.0], color: '#B89A5A', accent: '#7A5E32',
      note: 'Slow and steady, like a Sunday.' },
    { name: 'Brown Trout', rarity: 'uncommon', seasons: ['autumn', 'winter'], kg: [0.5, 3.0], color: '#A88158', accent: '#D9573A',
      note: 'Freckled with autumn colours.' },
    { name: 'Sockeye Salmon', rarity: 'uncommon', seasons: ['autumn'], kg: [2.0, 5.0], color: '#D9483A', accent: '#3F7A5A',
      note: 'Comes home red when the leaves turn.' },
    { name: 'Sturgeon', rarity: 'rare', seasons: ['autumn'], kg: [10.0, 30.0], color: '#8A8F98', accent: '#5A5F68',
      note: 'Older than the cabin. Much older.' },

    { name: 'Whitefish', rarity: 'common', seasons: ['winter'], kg: [0.4, 1.8], color: '#D8DEE6', accent: '#9AA6B4',
      note: 'Hard to see against the snow light.' },
    { name: 'Smelt', rarity: 'common', seasons: ['winter'], kg: [0.05, 0.2], color: '#C4D6DE', accent: '#6E9AAA',
      note: 'Tiny, silvery, smells faintly of cucumber.' },
    { name: 'Arctic Char', rarity: 'uncommon', seasons: ['winter'], kg: [1.0, 4.0], color: '#6E7F96', accent: '#F28A5A',
      note: 'Cold-water jewel with a sunset belly.' },
    { name: 'Burbot', rarity: 'rare', seasons: ['winter'], kg: [1.0, 5.0], color: '#6B6A4E', accent: '#B5AE7A',
      night: true, note: 'Only bites on the darkest, coziest days.' },
    { name: 'Aurora Koi', rarity: 'legendary', seasons: ['winter'], kg: [2.0, 5.0], color: '#9FE3E0', accent: '#C7A3F2',
      night: true, note: 'Its scales shimmer like northern lights.' },
  ];
  FISH.forEach((fish) => {
    fish.difficulty = RARITY[fish.rarity].difficulty;
  });

  /** Night fish bite 3x as often after dark; rare and legendary fish 1.5x as often in the rain. */
  function biteWeight(fish, night, rain) {
    const rainy = rain > 0.5 && (fish.rarity === 'rare' || fish.rarity === 'legendary') ? 1.5 : 1;
    return RARITY[fish.rarity].weight * (fish.night && night > 0.6 ? 3 : 1) * rainy;
  }

  const fishBook = {
    caught(fish) {
      return progress.get('fish_' + fish.name);
    },
    best(fish) {
      return Cozy.store.get('fishBest', {})[fish.name] || 0;
    },
    /** Returns true if this is a new personal best. */
    record(fish, kg) {
      const bests = Cozy.store.get('fishBest', {});
      const isBest = kg > (bests[fish.name] || 0);
      if (isBest) {
        bests[fish.name] = kg;
        Cozy.store.set('fishBest', bests);
      }
      return isBest;
    },
    speciesCount() {
      return FISH.filter((fish) => this.caught(fish) > 0).length;
    },
    inSeason(season) {
      return FISH.filter((fish) => fish.seasons.includes(season));
    },
  };

  function seasonList(fish) {
    const when = fish.seasons.length === 4 ? 'all year' : fish.seasons.map((id) => Cozy.season.name(id)).join(' & ');
    return fish.night ? `${when} · loves night` : when;
  }

  function createFishing(game) {
    const { world } = game;
    const places = world.places;
    const scene = world.scene;
    const els = {
      hint: ui.el('fish-hint'),
      bars: ui.el('fish-bars'),
      progress: ui.el('fish-progress'),
      tension: ui.el('fish-tension'),
      count: ui.el('fish-count'),
      journal: ui.el('fish-journal'),
      list: ui.el('fish-list'),
    };
    let showJournal = false;

    const bobber = new THREE.Group();
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), Cozy.world.material('#E4473C'));
    const bottom = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), Cozy.world.material('#FAF5EC'));
    bobber.add(top, bottom);
    scene.add(bobber);

    const lineSegments = 24;
    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array((lineSegments + 1) * 3), 3));
    const line = new THREE.Line(lineGeometry, new THREE.LineBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.7 }));
    line.frustumCulled = false;
    scene.add(line);

    const state = {
      mode: 'idle', timer: 0, castT: 0, castFrom: new THREE.Vector3(), castPoint: new THREE.Vector3(),
      dip: 0, nibbles: 0, nibbling: false, fish: null, progress: 0, tension: 0, seed: 0, reelStart: new THREE.Vector3(),
      message: 'Click or Space to cast', jumping: null,
    };

    /** A pupil who has never landed a fish gets a quick, gentle first one, so the first maths question is close. */
    const firstFish = () => progress.get('fish') === 0;

    const hangPosition = (time) => places.rodTip.clone().add(new THREE.Vector3(0, -0.6, Math.sin(time * 1.3) * 0.03));
    bobber.position.copy(hangPosition(0));

    function pickFish() {
      const pool = fishBook.inSeason(Cozy.season.current());
      const night = world.night;
      const rain = world.rain;
      const total = pool.reduce((sum, fish) => sum + biteWeight(fish, night, rain), 0);
      let roll = Math.random() * total;
      for (const fish of pool) {
        roll -= biteWeight(fish, night, rain);
        if (roll <= 0) {
          return fish;
        }
      }
      return pool[pool.length - 1];
    }

    function renderJournal() {
      const season = Cozy.season.current();
      els.list.innerHTML = '';
      for (const fish of FISH) {
        const caught = fishBook.caught(fish);
        const row = document.createElement('div');
        row.className = 'ci-fish-row' + (fish.seasons.includes(season) ? ' ci-in-season' : '');
        const swatch = document.createElement('span');
        swatch.className = 'ci-fish-swatch';
        swatch.style.background = caught ? `linear-gradient(90deg, ${fish.color} 60%, ${fish.accent} 60%)` : 'rgba(255,245,225,0.15)';
        const fishPic = pictureEl('fish', fish.name, !caught);
        const name = document.createElement('span');
        name.className = 'ci-fish-name';
        const stars = RARITY[fish.rarity].stars;
        name.textContent = caught ? `${fish.name} ${stars}` : `? ? ?  ${stars}`;
        name.title = caught ? fish.note : `${RARITY[fish.rarity].label} · ${seasonList(fish)}`;
        const info = document.createElement('span');
        info.className = 'ci-fish-info';
        info.textContent = caught
          ? `×${caught} · best ${fishBook.best(fish).toFixed(2)} kg`
          : seasonList(fish);
        row.append(fishPic ?? swatch, name, info);
        els.list.appendChild(row);
      }
      ui.setText(ui.el('fish-journal-title'), `Fish journal  ${fishBook.speciesCount()}/${FISH.length}`);
      ui.setText(ui.el('fish-journal-sub'), `${Cozy.season.name()} · highlighted fish are biting now`);
    }

    function finish(message, hold) {
      sound.stopReel();
      state.mode = 'result';
      state.timer = hold || 1.8;
      state.message = message;
      state.nibbling = false;
    }

    function startCast() {
      state.mode = 'casting';
      state.castT = 0;
      state.message = '';
      state.castFrom.copy(bobber.position);
      const distance = Cozy.rand(3, 7);
      state.castPoint.copy(places.rodTip).addScaledVector(places.castDirection, distance);
      state.castPoint.y = 0;
      sound.whoosh();
    }

    function jumpFish(fish) {
      const kg = state.caughtKg || fish.kg[0];
      // bigger fish look bigger: scale 0.8..1.6 across the species' weight range
      const size = 0.8 + 0.8 * Cozy.clamp01((kg - fish.kg[0]) / Math.max(0.01, fish.kg[1] - fish.kg[0]));
      const group = new THREE.Group();
      const bodyMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 1), Cozy.world.material(fish.color, { roughness: 0.4 }));
      bodyMesh.scale.set(0.12, 0.09, 0.26);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.14, 4), Cozy.world.material(fish.accent));
      tail.rotation.x = -Math.PI / 2;
      tail.position.z = -0.16;
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.09, 3), Cozy.world.material(fish.accent));
      fin.position.set(0, 0.06, 0.01);
      group.add(bodyMesh, tail, fin);
      group.scale.setScalar(size);
      group.position.copy(bobber.position);
      scene.add(group);
      state.jumping = { group, t: 0, from: bobber.position.clone(), to: places.playerSpot.clone().add(new THREE.Vector3(0, 0.9, 0)) };
      if (fish.rarity === 'legendary' || fish.rarity === 'rare') {
        const sparkle = fish.rarity === 'legendary' ? '#FFE9A8' : '#E8FAFF';
        Cozy.world.FX.splash(bobber.position.clone().add(new THREE.Vector3(0, 0.3, 0)), fish.rarity === 'legendary' ? 30 : 14, sparkle);
      }
    }

    /** Records a catch (journal, pantry, stats), plays the jump + sounds and returns the weight. */
    function landFish(fish) {
      const kg = Cozy.rand(fish.kg[0], fish.kg[1]);
      const isNewSpecies = fishBook.caught(fish) === 0;
      progress.add('fish');
      progress.add('fish_' + fish.name);
      Cozy.pantry.add('fish', fish.name);
      const isBest = fishBook.record(fish, kg);
      sound.jingle();
      if (fish.rarity === 'legendary') {
        sound.softChime();
      }
      Cozy.world.FX.splash(bobber.position, 20);
      state.caughtKg = kg;
      jumpFish(fish);
      Cozy.events.emit('catch', fish);
      if (isNewSpecies) {
        ui.toast(`New species: ${fish.name} (${RARITY[fish.rarity].label}). "${fish.note}"  Journal ${fishBook.speciesCount()}/${FISH.length}`, 6, pictureEl('fish', fish.name));
      } else if (isBest) {
        ui.toast(`New personal best for ${fish.name}: ${kg.toFixed(2)} kg!`, 4);
      }
      if (showJournal) {
        renderJournal();
      }
      return kg;
    }

    const fishTag = floatTag(game);
    const activity = {
      id: 'fishing', name: 'Fishing', key: 1,
      station: places.playerSpot, focus: places.playerSpot, from: places.fishingFrom, distance: 9, pitch: 0.42,
      hint: 'Cast, wait for the big dip, then hold to reel.',

      enter() {
        state.mode = 'idle';
        state.message = 'Click or Space to cast';
        showJournal = false;
        ui.show(els.journal, false);
      },

      exit() {
        sound.stopReel();
        if (state.mode !== 'asking') {
          state.mode = 'idle';
        }
        showJournal = false;
        ui.show(els.journal, false);
      },

      update(dt, time, active) {
        const input = game.input;
        const pressed = active && input.primaryPressed;
        const held = active && input.primaryHeld;
        if (active && input.pressed('KeyJ')) {
          showJournal = !showJournal;
          if (showJournal) {
            renderJournal();
          }
          ui.show(els.journal, showJournal);
        }
        state.dip *= Math.max(0, 1 - dt * 3);
        const waveAt = (p) => Cozy.world.waveHeight(p.x, p.z, time);

        switch (state.mode) {
          case 'idle':
            bobber.position.lerp(hangPosition(time), Math.min(1, dt * 6));
            if (pressed) {
              startCast();
            }
            break;

          case 'casting': {
            state.castT = Math.min(1, state.castT + dt / 0.9);
            const p = state.castFrom.clone().lerp(state.castPoint, state.castT);
            p.y += Math.sin(state.castT * Math.PI) * 2.5;
            bobber.position.copy(p);
            if (state.castT >= 1) {
              sound.plop(1);
              Cozy.world.FX.ripple(state.castPoint, 1);
              Cozy.world.FX.splash(state.castPoint, 10);
              state.dip = -0.12;
              state.mode = 'waiting';
              state.timer = Cozy.rand(2, 6) * (1 - 0.4 * world.rain);  // fish bite sooner in the rain
              state.nibbles = Math.floor(Math.random() * 4);
              if (firstFish()) { state.timer = 2; state.nibbles = 0; } // the first fish ever bites straight away, with no false nibbles
              state.message = 'Waiting... (click to reel in)';
            }
            break;
          }

          case 'waiting':
          case 'bite': {
            const shake = state.mode === 'bite' ? Math.sin(time * 40) * 0.03 : 0;
            bobber.position.set(state.castPoint.x + shake, waveAt(state.castPoint) + state.dip + Math.sin(time * 2.1) * 0.01, state.castPoint.z);
            state.timer -= dt;
            if (state.mode === 'waiting') {
              if (pressed) {
                finish(state.nibbling ? 'Too early! It was only nibbling.' : 'Reeled in... nothing yet.');
                break;
              }
              if (state.timer <= 0) {
                if (state.nibbles > 0) {
                  state.nibbles--;
                  state.nibbling = true;
                  state.dip = -0.05;
                  state.timer = Cozy.rand(0.7, 1.8);
                  sound.tick(0.06, 1400);
                  Cozy.world.FX.ripple(state.castPoint, 0.4);
                } else {
                  state.mode = 'bite';
                  state.timer = firstFish() ? 4 : 1.1;
                  state.fish = pickFish();
                  state.dip = -0.35;
                  state.message = 'Bite! Click now!';
                  sound.splash(1);
                  Cozy.events.emit('bite', state.fish);
                  Cozy.world.FX.splash(state.castPoint, 16);
                  Cozy.world.FX.ripple(state.castPoint, 1.4);
                }
              }
            } else if (pressed) {
              state.mode = 'reeling';
              state.progress = 0.15;
              state.tension = 0.2;
              state.seed = Math.random() * 100;
              state.reelStart.copy(state.castPoint);
              state.message = 'Hold to reel. Let go when the line gets tight!';
            } else if (state.timer <= 0) {
              finish('It got away...');
            }
            break;
          }

          case 'reeling': {
            const difficulty = firstFish() ? 0 : state.fish.difficulty; // the first fish ever comes in gently
            const perlin = Cozy.clamp01(0.5 + 0.75 * Cozy.noise2(time * (0.8 + difficulty * 1.5), state.seed));
            const surge = Cozy.clamp01(perlin * 1.6 - 0.5);
            if (held) {
              state.progress += 0.22 * (1 - 0.5 * difficulty) * dt;
              state.tension += (firstFish() ? 0.12 : 0.55 + 0.6 * difficulty * surge * 2) * dt;
              if (!sound.loops.reel) {
                sound.startReel(0.07);
              }
            } else {
              state.progress -= (0.04 + surge * difficulty * 0.1) * dt;
              state.tension -= 0.9 * dt;
              sound.stopReel();
            }
            state.progress = Math.max(0, state.progress);
            state.tension = Cozy.clamp01(state.tension);
            if (state.tension >= 1) {
              sound.snap();
              finish('Snap! The line broke.');
              break;
            }
            if (state.progress >= 1) {
              // MATHS MOMENT (fish): the fish waits on the line; a right answer lands it, otherwise it wriggles free
              const fish = state.fish;
              sound.stopReel();
              state.mode = 'asking';
              state.message = 'Nearly there...';
              Cozy.askMaths('fish', (right) => {
                if (state.mode !== 'asking') {
                  return;
                }
                if (right) {
                  const kg = landFish(fish);
                  finish(`You caught a ${kg.toFixed(2)} kg ${fish.name}! ${RARITY[fish.rarity].stars}`.trim(), 3.2);
                } else {
                  Cozy.world.FX.splash(bobber.position, 8);
                  sound.splash(0.6);
                  ui.toast('It wriggled free! Cast again.', 4);
                  state.mode = 'idle';
                  state.nibbling = false;
                  state.message = 'Click or Space to cast';
                }
              });
              break;
            }
            const landing = hangPosition(time);
            landing.y = 0;
            const target = state.reelStart.clone().lerp(landing, state.progress);
            const thrashX = (Cozy.noise2(time * 6, state.seed + 3)) * surge * 0.6;
            const thrashZ = (Cozy.noise2(time * 6, state.seed + 7)) * surge * 0.6;
            bobber.position.set(target.x + thrashX, waveAt(target) + state.dip - surge * 0.08, target.z + thrashZ);
            if (surge > 0.7 && Math.random() < dt * 3) {
              Cozy.world.FX.splash(bobber.position, 4);
            }
            break;
          }

          case 'asking': {
            // held still on the line while the maths question is open
            const landing = hangPosition(time);
            bobber.position.set(landing.x, waveAt(landing) + Math.sin(time * 8) * 0.02, landing.z);
            break;
          }

          case 'result':
            bobber.position.lerp(hangPosition(time), Math.min(1, dt * 6));
            state.timer -= dt;
            if (state.timer <= 0) {
              state.mode = 'idle';
              state.message = 'Click or Space to cast';
            }
            break;
        }

        if (state.jumping) {
          const jump = state.jumping;
          jump.t += dt / 1.1;
          const p = jump.from.clone().lerp(jump.to, Math.min(1, jump.t));
          p.y += Math.sin(Math.min(1, jump.t) * Math.PI) * 1.4;
          jump.group.position.copy(p);
          jump.group.rotation.x = -jump.t * Math.PI * 2;
          jump.group.rotation.y = Math.atan2(jump.to.x - jump.from.x, jump.to.z - jump.from.z);
          if (jump.t >= 1.2) {
            scene.remove(jump.group);
            state.jumping = null;
          }
        }

        // sagging line
        const a = places.rodTip;
        const b = bobber.position;
        const slack = state.mode === 'asking' ? 0.2 : state.mode === 'reeling' ? 1 - state.tension : (state.mode === 'idle' || state.mode === 'result' ? 0.1 : 1);
        const sag = 0.6 * slack * Math.min(1, a.distanceTo(b) / 5);
        const control = a.clone().add(b).multiplyScalar(0.5);
        control.y -= sag * 2;
        const positions = lineGeometry.attributes.position;
        for (let i = 0; i <= lineSegments; i++) {
          const t = i / lineSegments;
          const u = 1 - t;
          positions.setXYZ(i,
            u * u * a.x + 2 * u * t * control.x + t * t * b.x,
            u * u * a.y + 2 * u * t * control.y + t * t * b.y,
            u * u * a.z + 2 * u * t * control.z + t * t * b.z);
        }
        positions.needsUpdate = true;

        const fishText = !active ? null : {
          idle: '🎣 Click to cast',
          waiting: '⏳ Wait for the big dip...',
          bite: '❗ Bite! Click now!',
          reeling: state.tension > 0.75 ? '✋ Let go! Too tight' : '🎣 Hold to reel in',
        }[state.mode];
        fishTag.place(fishText ? (state.mode === 'idle' ? places.rodTip : bobber.position) : null, fishText, 0.5);
        if (active) {
          ui.setText(els.hint, state.message);
          ui.show(els.bars, state.mode === 'reeling' || state.mode === 'asking');
          ui.bar(els.progress, state.progress);
          ui.bar(els.tension, state.tension);
          els.tension.style.background = `hsl(${Math.round(40 - state.tension * 35)}, 80%, ${Math.round(70 - state.tension * 12)}%)`;
          const season = Cozy.season.current();
          const biting = fishBook.inSeason(season);
          const newHere = biting.filter((fish) => fishBook.caught(fish) === 0).length;
          // two short rows: your progress, then what is biting right now
          ui.setText(els.count,
            `Caught ${progress.get('fish')} · Journal ${fishBook.speciesCount()}/${FISH.length}`
            + ` · ${biting.length} biting${newHere ? ` (${newHere} new)` : ''}`
            + `${world.rain > 0.5 ? ' · rain: quicker bites' : ''}`);
        }
      },
    };
    return activity;
  }

  // ================================================================== 2. Garden

  function createGarden(game) {
    const places = game.world.places;
    const beds = new BedSet(game, places.gardenPlots, 'garden', 0);
    const plantTag = floatTag(game);
    const els = { title: ui.el('garden-seed'), sub: ui.el('garden-sub'), thirsty: ui.el('garden-thirsty'), bar: ui.el('garden-water') };
    let rainCheck = 0;

    /** Rain waters your own garden (even while you're busy elsewhere on the island). */
    function rainWatering(dt) {
      rainCheck -= dt;
      if (rainCheck > 0 || game.world.rain < 0.6 || (game.world.seasonLook && game.world.seasonLook.snow)) {
        return;
      }
      rainCheck = 3;
      const now = beds.clock();
      let watered = 0;
      for (const bed of beds.beds) {
        if (bed.model.stage(now) === 'thirsty') {
          bed.model.water(now);
          watered++;
          Cozy.world.FX.splash(bed.visual.root.position.clone().add(new THREE.Vector3(0, 0.5, 0)), 5, '#9FD4FF');
        }
      }
      if (watered) {
        ui.toast(watered === 1 ? 'The rain watered a thirsty plant in your garden.' : `The rain watered ${watered} plants in your garden.`, 4);
      }
    }

    return {
      id: 'garden', name: 'Garden', key: 2,
      station: places.gardenCenter, focus: places.gardenCenter, from: null, distance: 8, pitch: 0.8,
      hint: 'Plant a seed. It keeps growing while you are away.',
      beds,
      enter() {},
      exit() {
        beds.stopSounds();
      },
      update(dt, time, active) {
        beds.updateVisuals(time);
        const cam = game.world.camera.position;
        beds.updateLabels(active || cam.distanceTo(beds.beds[0].visual.root.position) < 16);
        rainWatering(dt);
        if (!active) {
          plantTag.place(null);
          return;
        }
        const emptyBed = beds.beds.find((bed) => !bed.model.seed);
        const seedNow = beds.currentSeed();
        plantTag.place(emptyBed && seedNow ? emptyBed.visual.root.position : null, seedNow ? `🌱 Click to plant ${seedNow.name}` : '', 0.7);
        const hovered = beds.interact(dt, true, true);
        ui.tooltip(hovered ? beds.status(hovered, true, true) : null);
        const label = beds.seedLabel();
        ui.setText(els.title, label.title);
        ui.setText(els.sub, label.sub);
        const thirsty = beds.thirstyCount();
        ui.setText(els.thirsty, thirsty === 0 ? '' : thirsty === 1 ? '1 plant is thirsty' : `${thirsty} plants are thirsty`);
        ui.show(els.bar.parentElement, beds.wateringProgress > 0.01);
        ui.bar(els.bar, beds.wateringProgress);
      },
    };
  }

  // ================================================================== 3. Tea porch + guided breathing

  const TEAS = [
    { name: 'Chamomile', mood: 'Calm and sleepy', phases: [4, 4, 6, 0], cycles: 4, color: 'rgba(242, 204, 115, 0.55)', cup: '#D9A845' },
    { name: 'Green tea', mood: 'Ready to learn', phases: [4, 4, 4, 4], cycles: 3, color: 'rgba(158, 209, 115, 0.55)', cup: '#8DB85A' },
    { name: 'Peppermint', mood: 'Fresh and cool', phases: [4, 2, 5, 0], cycles: 4, color: 'rgba(140, 219, 184, 0.55)', cup: '#6FBF96' },
  ];
  const PHASE_LABELS = ['Breathe in', 'Hold', 'Breathe out', 'Hold'];

  function createTea(game) {
    const places = game.world.places;
    const els = {
      panel: ui.el('tea-panel'), title: ui.el('tea-title'), sub: ui.el('tea-sub'), bar: ui.el('tea-heat'),
      breath: ui.el('breath'), circle: ui.el('breath-circle'), label: ui.el('breath-label'),
      count: ui.el('breath-count'), cycle: ui.el('breath-cycle'),
    };
    const s = { step: 'choose', tea: 0, timer: 0, phase: 0, phaseTimer: 0, cycle: 0, scale: 0.35, sips: 0, startTime: 0, steamTimer: 0 };
    const teaTag = floatTag(game);

    const startPhase = () => {
      const tea = TEAS[s.tea];
      if (tea.phases[s.phase] <= 0) {
        return;
      }
      if (s.phase === 0) {
        sound.bowl(196);
      } else if (s.phase === 2) {
        sound.bowl(147);
      }
    };

    return {
      id: 'tea', name: 'Tea Porch', key: 3,
      station: places.teaSpot, focus: places.teaSpot, from: places.teaFrom, distance: 6, pitch: 0.55,
      hint: 'Pick a tea. Breathe in... and out while it brews.',
      enter() {
        s.step = 'choose';
      },
      exit() {
        sound.stopLoop('kettle');
        ui.show(els.breath, false);
      },
      update(dt, time, active) {
        const input = game.input;
        const pressed = active && input.primaryPressed;
        s.steamTimer -= dt;
        // The cup only sits on the table once the tea is poured, and goes once it is drunk.
        const cupOut = s.step === 'steeping' || s.step === 'ready';
        if (game.world.teaCup) {
          game.world.teaCup.visible = cupOut;
          if (cupOut) {
            game.world.teaCupTea.material.color.set(TEAS[s.tea].cup);
            game.world.teaCupTea.position.y = s.step === 'ready' ? 0.012 + 0.021 * (s.sips / 3) : 0.033;
          }
        }
        const steamSource = s.step === 'heating' ? places.kettle : (s.step === 'steeping' || s.step === 'ready') ? places.cup : null;
        if (steamSource && s.steamTimer <= 0) {
          s.steamTimer = s.step === 'heating' ? 0.12 + 0.4 * (1 - s.timer / 6) : 0.35;
          Cozy.world.FX.puff(steamSource.clone().add(new THREE.Vector3(Cozy.rand(-0.03, 0.03), 0, Cozy.rand(-0.03, 0.03))), '#FFFFFF', 0.35);
        }
        if (!active) {
          teaTag.place(null);
          return;
        }
        const tea = TEAS[s.tea];
        switch (s.step) {
          case 'choose':
            if (input.pressed('KeyQ')) {
              s.tea = (s.tea + TEAS.length - 1) % TEAS.length;
            }
            if (input.pressed('KeyE')) {
              s.tea = (s.tea + 1) % TEAS.length;
            }
            if (pressed) {
              s.step = 'heating';
              s.timer = 0;
              sound.startLoop('kettle');
            }
            break;
          case 'heating':
            s.timer += dt;
            sound.setLoopPitch('kettle', 220 + s.timer * 80);
            if (s.timer >= 6) {
              sound.stopLoop('kettle');
              sound.startLoop('pour');
              setTimeout(() => sound.stopLoop('pour'), 1300);
              s.step = 'steeping';
              s.phase = 0;
              s.phaseTimer = 0;
              s.cycle = 0;
              s.startTime = time;
              startPhase();
            }
            break;
          case 'steeping': {
            if (pressed) {
              s.step = 'ready';
              s.sips = 3;
              break;
            }
            s.phaseTimer += dt;
            let guard = 0;
            while (s.phaseTimer >= tea.phases[s.phase] && guard++ < 8) {
              s.phaseTimer -= tea.phases[s.phase];
              s.phase++;
              if (s.phase >= 4) {
                s.phase = 0;
                s.cycle++;
                if (s.cycle >= tea.cycles) {
                  s.step = 'ready';
                  s.sips = 3;
                  break;
                }
              }
              startPhase();
            }
            const duration = tea.phases[s.phase];
            const t = duration > 0 ? s.phaseTimer / duration : 1;
            const eased = 0.5 - 0.5 * Math.cos(t * Math.PI);
            const from = [0.35, 1, 1, 0.35][s.phase];
            const to = [1, 1, 0.35, 0.35][s.phase];
            s.scale = from + (to - from) * eased;
            break;
          }
          case 'ready':
            if (pressed) {
              sound.sip();
              s.sips--;
              if (s.sips <= 0) {
                s.step = 'done';
                progress.add('tea_cups');
                progress.add('mindful_seconds', Math.round(time - s.startTime));
              }
            }
            break;
          case 'done':
            if (pressed) {
              s.step = 'choose';
            }
            break;
        }

        // HUD
        const breathing = s.step === 'steeping';
        ui.show(els.breath, breathing);
        ui.show(els.panel, !breathing);
        ui.show(els.bar.parentElement, s.step === 'heating');
        if (breathing) {
          const duration = tea.phases[s.phase];
          els.circle.style.transform = `scale(${s.scale.toFixed(3)})`;
          els.circle.style.background = tea.color;
          ui.setText(els.label, PHASE_LABELS[s.phase]);
          ui.setText(els.count, String(Math.max(1, Math.ceil(duration - s.phaseTimer))));
          ui.setText(els.cycle, `Breath ${s.cycle + 1} of ${tea.cycles} · click to skip`);
        } else {
          const rhythm = tea.phases.filter((p, i) => p > 0 || i < 3).join('-');
          const texts = {
            choose: [`Q  ‹  ${tea.name}  ›  E`, `${tea.mood} · breathe ${rhythm} · click to brew`],
            heating: ['Warming the kettle...', 'Listen to it hum.'],
            ready: [`Your ${tea.name} is ready`, `Click to sip (${s.sips} sips left)`],
            done: ['Ahh. Nice and calm.', `${progress.get('tea_cups')} cups so far · click to make another`],
          }[s.step];
          ui.setText(els.title, texts[0]);
          ui.setText(els.sub, texts[1]);
          ui.bar(els.bar, s.timer / 6);
        }
        const tagText = {
          choose: `🍵 Click to brew ${tea.name}`,
          heating: '♨️ Kettle warming...',
          ready: `☕ Click to sip! (${s.sips} left)`,
          done: '🍵 Click to make another cup',
        }[s.step];
        teaTag.place(s.step === 'steeping' ? null : s.step === 'ready' ? places.cup : places.kettle, tagText, 0.45);
      },
    };
  }

  // ================================================================== 4. Birdwatching

  // `seasons` limits a bird to part of the year (omitted = all year); `night` birds only come after dark.
  const BIRDS = [
    { name: 'Sparrow', body: '#94734F', accent: '#DCC7A5', weight: 8, size: 0.9 },
    { name: 'Robin', body: '#80664F', accent: '#F27F40', weight: 6, size: 1 },
    { name: 'Blue Tit', body: '#598CD9', accent: '#FFE05A', weight: 5, size: 0.85 },
    { name: 'Goldfinch', body: '#FFD940', accent: '#262020', weight: 3, size: 0.85 },
    { name: 'Cardinal', body: '#D92626', accent: '#8C1419', weight: 2, size: 1.1 },
    { name: 'Kingfisher', body: '#1A99BF', accent: '#F28C33', weight: 0.5, size: 1 },
    { name: 'Barn Swallow', body: '#2B3A67', accent: '#C8553D', weight: 4, size: 0.9, seasons: ['spring', 'summer'] },
    { name: 'Hummingbird', body: '#3FA34D', accent: '#C2185B', weight: 2, size: 0.6, seasons: ['summer'] },
    { name: 'Blue Jay', body: '#3D6FC4', accent: '#F0F0F0', weight: 3, size: 1.15, seasons: ['autumn'] },
    { name: 'Waxwing', body: '#B59A7A', accent: '#F5D547', weight: 3, size: 0.95, seasons: ['autumn', 'winter'] },
    { name: 'Snow Bunting', body: '#F2F2F2', accent: '#8C6A4F', weight: 4, size: 0.9, seasons: ['winter'] },
    { name: 'Barn Owl', body: '#D9B98C', accent: '#FFF6E8', weight: 1, size: 1.6, night: true },
  ];
  const BIRD_SEASON_NAMES = { spring: 'spring', summer: 'summer', autumn: 'autumn', winter: 'winter' };

  function birdIsAround(bird, season, night) {
    if (!!bird.night !== night) {
      return false;
    }
    return !bird.seasons || bird.seasons.includes(season);
  }

  function birdWhen(bird) {
    const parts = [];
    if (bird.seasons) {
      parts.push(bird.seasons.map((season) => BIRD_SEASON_NAMES[season]).join(' & '));
    }
    if (bird.night) {
      parts.push('after dark');
    }
    return parts.length ? parts.join(', ') : 'all year, by day';
  }

  function createBirds(game) {
    const { world } = game;
    const places = world.places;
    const scene = world.scene;
    const els = { hint: ui.el('bird-hint'), journal: ui.el('bird-journal'), list: ui.el('bird-list'), flash: ui.el('flash') };
    const birds = [];
    let nextSpawn = 2;
    let showJournal = false;

    const seenCount = () => BIRDS.filter((b) => progress.get('bird_' + b.name) > 0).length;

    const isNight = () => world.night > 0.6;

    /** Birds that visit right now (season + day/night). */
    function birdsAround() {
      const season = Cozy.season.current();
      return BIRDS.filter((b) => birdIsAround(b, season, isNight()));
    }

    function pickSpecies() {
      const around = birdsAround();
      const total = around.reduce((sum, b) => sum + b.weight, 0);
      let roll = Math.random() * total;
      for (const b of around) {
        roll -= b.weight;
        if (roll <= 0) {
          return b;
        }
      }
      return around[0];
    }

    function spawn() {
      if (birds.length >= (isNight() ? 1 : 4)) {
        return;
      }
      const free = places.perches.filter((perch) => !birds.some((b) => b.perch === perch && b.mode !== 'leaving'));
      if (free.length === 0) {
        return;
      }
      const perch = Cozy.randomFrom(free);
      const species = pickSpecies();
      const model = Cozy.world.buildBirdModel(species);
      const angle = Math.random() * Math.PI * 2;
      const from = perch.clone().add(new THREE.Vector3(Math.cos(angle) * 18, 6, Math.sin(angle) * 18));
      model.group.position.copy(from);
      scene.add(model.group);
      const bird = { species, model, perch, mode: 'arriving', yaw: 0, targetYaw: 0, nextAction: 0, action: -1, actionTime: 0, nextSong: 0, stayUntil: 0 };
      startFlight(bird, from, perch.clone());
      birds.push(bird);
    }

    function startFlight(bird, from, to) {
      bird.from = from;
      bird.to = to;
      bird.t = 0;
      const distance = from.distanceTo(to);
      bird.duration = Math.min(4, Math.max(1.2, distance / 6));
      bird.control = from.clone().add(to).multiplyScalar(0.5).add(new THREE.Vector3(0, Math.max(1.5, distance * 0.25), 0));
    }

    function bezier(bird, t) {
      const u = 1 - t;
      return bird.from.clone().multiplyScalar(u * u).add(bird.control.clone().multiplyScalar(2 * u * t)).add(bird.to.clone().multiplyScalar(t * t));
    }

    function panFor(position) {
      const projected = position.clone().project(world.camera);
      return Math.max(-0.9, Math.min(0.9, projected.x));
    }

    function photograph(bird) {
      sound.shutter();
      els.flash.classList.remove('ci-go');
      void els.flash.offsetWidth;
      els.flash.classList.add('ci-go');
      const key = 'bird_' + bird.species.name;
      const first = progress.get(key) === 0;
      progress.add(key);
      progress.add('photos');
      ui.toast(first
        ? `New species! ${bird.species.name} added to your journal (${seenCount()}/${BIRDS.length})`
        : `Lovely shot of a ${bird.species.name}.`, first ? 5 : 3, pictureEl('birds', bird.species.name));
    }

    function renderJournal() {
      els.list.innerHTML = '';
      const around = birdsAround();
      for (const b of BIRDS) {
        const photos = progress.get('bird_' + b.name);
        const row = document.createElement('div');
        row.className = around.includes(b) ? 'ci-row ci-in-season' : 'ci-row';
        const when = around.includes(b) ? 'around now' : birdWhen(b);
        const birdPic = pictureEl('birds', b.name, photos === 0);
        const words = document.createElement('span');
        words.textContent = photos > 0
          ? `${b.name}  ·  ${photos} photo${photos === 1 ? '' : 's'}  ·  ${when}`
          : `? ? ?  ·  ${when}`;
        if (birdPic) row.classList.add('ci-row--pic');
        row.append(...(birdPic ? [birdPic, words] : [words]));
        els.list.appendChild(row);
      }
      ui.setText(ui.el('bird-journal-title'), `Bird journal  ${seenCount()}/${BIRDS.length}`);
    }

    const birdTag = floatTag(game);
    return {
      id: 'birds', name: 'Birdwatching', key: 4,
      station: places.feederSpot, focus: places.feederSpot, from: places.birdFrom, distance: 5, pitch: 0.26,
      hint: 'Sit still... click a bird to take its photo. J opens your bird journal.',
      enter() {},
      exit() {
        showJournal = false;
        ui.show(els.journal, false);
      },
      update(dt, time, active) {
        nextSpawn -= dt;
        if (nextSpawn <= 0) {
          // birds shelter from the rain, so visits are rarer while it pours
          nextSpawn = Cozy.rand(4, 12) * (1 + 1.5 * world.rain);
          spawn();
        }
        for (let i = birds.length - 1; i >= 0; i--) {
          const bird = birds[i];
          const group = bird.model.group;
          if (bird.mode === 'perched') {
            if (time >= bird.nextAction) {
              bird.action = Math.floor(Math.random() * 3);
              bird.actionTime = 0;
              if (bird.action !== 1) {
                bird.targetYaw += Cozy.rand(-1.2, 1.2);
              }
              bird.nextAction = time + Cozy.rand(1.5, 4);
            }
            bird.actionTime += dt;
            const hop = bird.action === 0 && bird.actionTime < 0.3 ? Math.sin(bird.actionTime / 0.3 * Math.PI) * 0.06 : 0;
            const peck = bird.action === 1 && bird.actionTime < 0.5 ? Math.sin(bird.actionTime / 0.5 * Math.PI) * 0.6 : 0;
            bird.yaw += (bird.targetYaw - bird.yaw) * Math.min(1, dt * 8);
            group.position.copy(bird.perch).add(new THREE.Vector3(0, hop, 0));
            group.rotation.set(peck, bird.yaw, 0, 'YXZ');
            if (time >= bird.nextSong) {
              if (bird.species.night) {
                bird.nextSong = time + Cozy.rand(9, 16);
                sound.owl();
              } else {
                bird.nextSong = time + Cozy.rand(4, 10);
                sound.birdSong(panFor(group.position), 0.07);
              }
            }
            if (time >= bird.stayUntil && !bird.held) {
              bird.mode = 'leaving';
              const angle = Math.random() * Math.PI * 2;
              startFlight(bird, group.position.clone(), group.position.clone().add(new THREE.Vector3(Math.cos(angle) * 20, 8, Math.sin(angle) * 20)));
            }
          } else {
            bird.t += dt / bird.duration;
            const t = Math.min(1, bird.t);
            const eased = bird.mode === 'arriving' ? 1 - (1 - t) * (1 - t) : t * t;
            const position = bezier(bird, eased);
            const ahead = bezier(bird, Math.min(1, eased + 0.02)).sub(position);
            if (ahead.x * ahead.x + ahead.z * ahead.z > 1e-6) {
              bird.yaw = Math.atan2(ahead.x, ahead.z);
              bird.targetYaw = bird.yaw;
            }
            group.position.copy(position);
            group.rotation.set(0, bird.yaw, 0);
            if (t >= 1) {
              if (bird.mode === 'arriving') {
                bird.mode = 'perched';
                bird.stayUntil = time + Cozy.rand(15, 35);
                bird.nextAction = time + Cozy.rand(1, 3);
                bird.nextSong = time + Cozy.rand(0.5, 3);
              } else {
                scene.remove(group);
                birds.splice(i, 1);
                continue;
              }
            }
          }
          const flap = bird.mode === 'perched' ? 1.25 : Math.sin(time * 26) * 0.95;
          bird.model.wingLeft.rotation.z = flap;
          bird.model.wingRight.rotation.z = -flap;
        }

        if (!active) {
          birdTag.place(null);
          return;
        }
        if (game.input.pressed('KeyJ')) {
          showJournal = !showJournal;
          if (showJournal) {
            renderJournal();
          }
        }
        ui.show(els.journal, showJournal);
        const perched = birds.find((b) => b.mode === 'perched' && !b.held);
        if (perched) {
          birdTag.place(perched.model.group.position, '📷 Click the bird!', 0.35);
        } else {
          birdTag.place(birds.some((b) => b.held) ? null : places.feederSpot, '🐦 Wait for a bird...', 1.4);
        }
        const hit = game.pick(birds.map((b) => b.model.hit));
        const hovered = hit ? birds.find((b) => b.model.hit === hit.object) : null;
        ui.tooltip(hovered ? `${hovered.species.name} - click to take a photo` : null);
        if (hovered && game.input.primaryPressed && hovered.mode === 'perched') {
          // MATHS MOMENT (bird): the bird waits on its perch; a right answer logs the photo, otherwise it flies off
          const bird = hovered;
          bird.held = true;
          Cozy.askMaths('bird', (right) => {
            bird.held = false;
            if (!birds.includes(bird)) {
              return;
            }
            if (right) {
              photograph(bird);
              if (showJournal) {
                renderJournal();
              }
            } else {
              ui.toast('It flew off! Wait for the next bird.', 4);
              bird.stayUntil = 0;
            }
          });
        }
        ui.setText(els.hint, `Click a bird to photograph · J journal (${seenCount()}/${BIRDS.length})`);
      },
    };
  }

  // ================================================================== 5. Sunset viewpoint: eye rest + stretches

  const STRETCHES = [
    ['Roll your shoulders back, slowly, five times.', 12],
    ['Tilt your head to the left... hold... now to the right.', 14],
    ['Shake out your hands, like you are drying them.', 10],
    ['Link your fingers and reach up high, like a tall tree.', 10],
    ['Close your eyes. Take three slow breaths.', 15],
  ];

  function createViewpoint(game) {
    const places = game.world.places;
    const els = { title: ui.el('view-title'), sub: ui.el('view-sub'), bar: ui.el('view-bar') };
    const s = { step: 'rest', timer: 0, index: 0 };
    const viewTag = floatTag(game);
    return {
      id: 'viewpoint', name: 'Sunset Viewpoint', key: 5,
      station: places.viewpointSpot, focus: places.viewpointSpot, from: places.viewpointFrom, distance: 3.5, pitch: 0.12,
      hint: 'Look far away and rest your eyes.',
      enter() {
        s.step = 'rest';
        s.timer = 0;
      },
      exit() {},
      update(dt, time, active) {
        viewTag.place(active && (s.step === 'offer' || s.step === 'done') ? places.viewpointSpot : null,
          s.step === 'offer' ? '🙆 Click for a stretch' : '👀 Click to rest your eyes again', 1.2);
        if (!active) {
          return;
        }
        s.timer += dt;
        const pressed = game.input.primaryPressed;
        switch (s.step) {
          case 'rest':
            ui.setText(els.title, 'Look far away at the mountains and rest your eyes.');
            ui.setText(els.sub, String(Math.max(1, Math.ceil(20 - s.timer))));
            ui.bar(els.bar, s.timer / 20);
            if (s.timer >= 20) {
              progress.add('eye_rests');
              sound.softChime();
              s.step = 'offer';
              s.timer = 0;
            }
            break;
          case 'offer':
            ui.setText(els.title, 'Eyes rested. Well done!');
            ui.setText(els.sub, 'Click for a quick stretch, or go back to the island.');
            ui.bar(els.bar, 1);
            if (pressed) {
              s.step = 'stretch';
              s.index = 0;
              s.timer = 0;
              sound.bowl(220);
            }
            break;
          case 'stretch': {
            const [text, seconds] = STRETCHES[s.index];
            ui.setText(els.title, text);
            ui.setText(els.sub, `${s.index + 1} / ${STRETCHES.length} · click to skip`);
            ui.bar(els.bar, s.timer / seconds);
            if (s.timer >= seconds || pressed) {
              s.index++;
              s.timer = 0;
              if (s.index >= STRETCHES.length) {
                s.step = 'done';
                progress.add('stretch_sessions');
                sound.softChime();
              } else {
                sound.bowl(220);
              }
            }
            break;
          }
          case 'done':
            ui.setText(els.title, 'All done. Your body says thanks!');
            ui.setText(els.sub, 'Click to rest your eyes again.');
            if (pressed) {
              s.step = 'rest';
              s.timer = 0;
            }
            break;
        }
      },
    };
  }

  // ================================================================== 7. Campfire cooking

  /** Ingredients: { fish: 'any' | 'small' | [names] } or { crop: seedId }.
   *  `heat` is the comfy zone on the heat bar; `seconds` is cooking time spent in that zone. */
  const RECIPES = [
    { id: 'grilled_fish', name: 'Campfire Grilled Fish', needs: [{ fish: 'any' }], heat: [0.4, 0.7], seconds: 6,
      note: 'Smoky, simple, perfect.' },
    { id: 'fish_stew', name: 'Tomato Fish Stew', needs: [{ fish: 'any' }, { crop: 'tomato' }], heat: [0.3, 0.55], seconds: 8,
      note: 'Slow bubbles, big flavour.' },
    { id: 'cedar_salmon', name: 'Cedar-Plank Salmon', needs: [{ fish: ['Cherry Salmon', 'Sockeye Salmon'] }], heat: [0.5, 0.78],
      seconds: 8, note: 'Spring or autumn salmon on a warm plank.' },
    { id: 'pumpkin_soup', name: 'Pumpkin Soup', needs: [{ crop: 'pumpkin' }], heat: [0.3, 0.55], seconds: 8,
      note: 'Orange, velvety, autumn in a bowl.' },
    { id: 'strawberry_cake', name: 'Skillet Strawberry Cake', needs: [{ crop: 'strawberry' }], heat: [0.35, 0.6], seconds: 7,
      note: 'Spring berries, golden edges.' },
    { id: 'watermelon_skewers', name: 'Grilled Watermelon Skewers', needs: [{ crop: 'watermelon' }], heat: [0.5, 0.8],
      seconds: 5, note: 'Sweet, charred, summery.' },
    { id: 'sunflower_seeds', name: 'Toasted Sunflower Seeds', needs: [{ crop: 'sunflower' }], heat: [0.4, 0.65], seconds: 5,
      note: 'A crunchy snack for a busy day.' },
    { id: 'cat_treat', name: 'Fish Treat for Mochi', needs: [{ fish: 'small' }], heat: [0.3, 0.55], seconds: 4,
      note: 'Mochi approves. Mochi always approves.' },
  ];

  /** Gives the player credit for catches / harvests made before the pantry existed (once, capped). */
  function backfillPantry() {
    if (Cozy.store.get('pantryInit', false)) {
      return;
    }
    for (const fish of FISH) {
      Cozy.pantry.add('fish', fish.name, Math.min(3, progress.get('fish_' + fish.name)));
    }
    for (const seed of SEEDS) {
      Cozy.pantry.add('crops', seed.id, Math.min(3, progress.get('harvest_' + seed.name)));
    }
    Cozy.store.set('pantryInit', true);
  }

  /** Turns a recipe's needs into concrete pantry items, or reports what's missing. */
  function resolveRecipe(recipe) {
    const items = [];
    const missing = [];
    for (const need of recipe.needs) {
      if (need.crop) {
        const seed = seedById(need.crop);
        const have = Cozy.pantry.count('crops', need.crop);
        (have > 0 ? items : missing).push({ kind: 'crops', key: need.crop, label: seed.name, have });
        continue;
      }
      let options = FISH;
      if (need.fish === 'small') {
        options = FISH.filter((fish) => fish.rarity === 'common');
      } else if (Array.isArray(need.fish)) {
        options = FISH.filter((fish) => need.fish.includes(fish.name));
      } else {
        options = FISH.filter((fish) => fish.rarity !== 'legendary');  // nobody cooks a legendary koi
      }
      // use whichever matching fish you have the most of
      const best = options
        .map((fish) => ({ fish, have: Cozy.pantry.count('fish', fish.name) }))
        .sort((a, b) => b.have - a.have)[0];
      if (best && best.have > 0) {
        items.push({ kind: 'fish', key: best.fish.name, label: best.fish.name, have: best.have });
      } else {
        const label = Array.isArray(need.fish) ? need.fish.join(' or ') : (need.fish === 'small' ? 'a common fish' : 'any fish');
        missing.push({ kind: 'fish', label, have: 0 });
      }
    }
    return { items, missing };
  }

  function createCooking(game) {
    const { world } = game;
    const places = world.places;
    const els = {
      title: ui.el('cook-title'), sub: ui.el('cook-sub'), bars: ui.el('cook-bars'),
      zone: ui.el('cook-zone'), marker: ui.el('cook-marker'), progress: ui.el('cook-progress'),
      book: ui.el('cook-book'), list: ui.el('cook-list'),
    };
    const cookTag = floatTag(game);
    const s = { step: 'choose', recipe: 0, chops: 0, heat: 0.3, progress: 0, inZone: 0, total: 0, steamTimer: 0, crackleTimer: 0, stars: 0 };
    let showBook = false;
    backfillPantry();

    function renderBook() {
      els.list.innerHTML = '';
      for (const recipe of RECIPES) {
        const { missing } = resolveRecipe(recipe);
        const cooked = progress.get('dish_' + recipe.id);
        const row = document.createElement('div');
        row.className = 'ci-fish-row' + (missing.length === 0 ? ' ci-in-season' : '');
        const swatch = document.createElement('span');
        swatch.className = 'ci-fish-swatch';
        swatch.style.background = missing.length === 0 ? '#9ED99A' : 'rgba(255,245,225,0.15)';
        const dishPic = pictureEl('dishes', recipe.name, !cooked);
        const name = document.createElement('span');
        name.className = 'ci-fish-name';
        name.textContent = recipe.name;
        name.title = recipe.note;
        const info = document.createElement('span');
        info.className = 'ci-fish-info';
        const needs = recipe.needs.map((need) => {
          if (need.crop) {
            return seedById(need.crop).name;
          }
          if (need.fish === 'small') {
            return 'common fish';
          }
          return Array.isArray(need.fish) ? 'salmon' : 'fish';
        }).join(' + ');
        info.textContent = `${needs}${cooked ? ` · cooked ×${cooked}` : ''}`;
        row.append(dishPic ?? swatch, name, info);
        els.list.appendChild(row);
      }
      const known = RECIPES.filter((recipe) => progress.get('dish_' + recipe.id) > 0).length;
      ui.setText(ui.el('cook-book-title'), `Cookbook  ${known}/${RECIPES.length}`);
    }

    function setBook(visible) {
      showBook = visible;
      if (visible) {
        renderBook();
      }
      ui.show(els.book, visible);
    }

    /** MATHS MOMENT (cook): the dish waits over the fire; a right answer uses the ingredients and serves it, otherwise
     *  nothing is used up and the cook goes back to choosing a recipe. */
    function serve() {
      const recipe = RECIPES[s.recipe];
      sound.setLoopVolume('sizzle', 0.4);
      s.step = 'asking';
      Cozy.askMaths('cook', (right) => {
        if (s.step !== 'asking') {
          return;
        }
        const { items, missing } = resolveRecipe(recipe);
        if (!right || missing.length) {
          sound.stopLoop('sizzle');
          if (!right) {
            ui.toast('Oops, it burnt a little! Your food is safe, try again.', 5);
          }
          s.step = 'choose';
          return;
        }
        items.forEach((item) => Cozy.pantry.take(item.kind, item.key));
        finishDish(recipe);
      });
    }

    function finishDish(recipe) {
      const ratio = s.total > 0 ? s.inZone / s.total : 1;
      s.stars = ratio > 0.8 ? 3 : ratio > 0.55 ? 2 : 1;
      progress.add('dishes');
      progress.add('dish_' + recipe.id);
      if (recipe.id !== 'cat_treat') {
        Cozy.pantry.add('dishes', recipe.id);  // keep it in your basket
      }
      if (s.stars === 3) {
        progress.add('perfect_dishes');
      }
      sound.stopLoop('sizzle');
      sound.jingle();
      Cozy.world.FX.splash(places.pot.clone().add(new THREE.Vector3(0, 0.25, 0)), 14, '#FFE3A8');
      Cozy.events.emit('cooked', recipe);
      const known = RECIPES.filter((r) => progress.get('dish_' + r.id) > 0).length;
      ui.toast(recipe.id === 'cat_treat'
        ? `${recipe.name} is ready! ${'★'.repeat(s.stars)} Mochi gobbles it up.`
        : `${recipe.name} is ready! ${'★'.repeat(s.stars)} It's in your Cookbook (${known} of ${RECIPES.length}). Try a new recipe next!`, 6, pictureEl('dishes', recipe.name));
      s.step = 'done';
    }

    return {
      id: 'cooking', name: 'Campfire Cooking', key: 6,
      station: places.campfire, focus: places.campfire, from: places.campfireFrom, distance: 5.5, pitch: 0.5,
      hint: 'Cook what you caught and grew. Q/E pick a recipe, J opens the cookbook.',

      enter() {
        if (s.step !== 'asking') {
          s.step = 'choose';
        }
        sound.startLoop('fire');
        setBook(false);
      },

      exit() {
        sound.stopLoop('fire');
        sound.stopLoop('sizzle');
        if (s.step !== 'asking') {
          s.step = 'choose';
        }
        world.campfire.heat = 0.35;
        setBook(false);
      },

      update(dt, time, active) {
        if (!active) {
          cookTag.place(null);
          return;
        }
        const input = game.input;
        const pressed = input.primaryPressed;
        let recipe = RECIPES[s.recipe];
        if (input.pressed('KeyJ')) {
          setBook(!showBook);
        }
        s.crackleTimer -= dt;
        if (s.crackleTimer <= 0) {
          s.crackleTimer = 0.4 + Math.random() * 1.6 * (1.2 - world.campfire.heat);
          sound.crackle();
        }

        switch (s.step) {
          case 'choose': {
            if (input.pressed('KeyQ')) {
              s.recipe = (s.recipe + RECIPES.length - 1) % RECIPES.length;
              sound.tick(0.05, 1800);
            }
            if (input.pressed('KeyE')) {
              s.recipe = (s.recipe + 1) % RECIPES.length;
              sound.tick(0.05, 1800);
            }
            world.campfire.heat += (0.35 - world.campfire.heat) * Math.min(1, dt * 2);
            if (pressed) {
              // the ingredients are only used up once the dish is made (after the maths question)
              const { missing } = resolveRecipe(RECIPES[s.recipe]);
              if (missing.length) {
                ui.toast(`You need ${missing.map((item) => item.label).join(' + ')}. Catch or grow it first.`, 4);
              } else {
                s.step = 'prep';
                s.chops = 0;
              }
            }
            break;
          }
          case 'prep':
            if (pressed) {
              s.chops++;
              sound.chop();
              Cozy.world.FX.splash(places.crate.clone(), 3, s.chops % 2 ? '#FFE3A8' : '#9ED99A');
              if (s.chops >= 4) {
                s.step = 'cook';
                s.heat = 0.25;
                s.progress = 0;
                s.inZone = 0;
                s.total = 0;
                sound.startLoop('sizzle');
              }
            }
            break;
          case 'cook': {
            // hold to fan the fire, let go to let it settle; keep the needle in the green zone
            s.heat = Cozy.clamp01(s.heat + (input.primaryHeld ? 0.45 : -0.28) * dt);
            const [low, high] = recipe.heat;
            const inZone = s.heat >= low && s.heat <= high;
            s.total += dt;
            if (inZone) {
              s.inZone += dt;
            }
            s.progress = Math.min(1, s.progress + (dt / recipe.seconds) * (inZone ? 1 : 0.3));
            world.campfire.heat = s.heat;
            sound.setLoopVolume('sizzle', 0.3 + s.heat * 1.4);
            s.steamTimer -= dt;
            if (s.steamTimer <= 0) {
              s.steamTimer = s.heat > 0.88 ? 0.12 : 0.35;
              const smoky = s.heat > 0.88;
              Cozy.world.FX.puff(places.pot.clone().add(new THREE.Vector3(Cozy.rand(-0.08, 0.08), 0.1, Cozy.rand(-0.08, 0.08))),
                smoky ? '#8A8480' : '#FFFFFF', smoky ? 0.5 : 0.35);
            }
            if (s.progress >= 1) {
              serve();
            }
            break;
          }
          case 'asking':
            // the pot simmers quietly while the maths question is open
            world.campfire.heat += (0.45 - world.campfire.heat) * Math.min(1, dt * 2);
            break;
          case 'done':
            world.campfire.heat += (0.35 - world.campfire.heat) * Math.min(1, dt * 2);
            if (pressed) {
              s.step = 'choose';
            }
            break;
        }

        // HUD
        recipe = RECIPES[s.recipe];  // Q/E may have changed it this frame
        ui.show(els.bars, s.step === 'cook' || s.step === 'asking');
        let title = '';
        let sub = '';
        if (s.step === 'choose') {
          const { items, missing } = resolveRecipe(recipe);
          title = `Q  ‹  ${recipe.name}  ›  E`;
          sub = missing.length
            ? `needs ${missing.map((item) => item.label).join(' + ')} · ${recipe.note}`
            : `uses ${items.map((item) => `${item.label} (${item.have} in pantry)`).join(' + ')} · click to cook`;
        } else if (s.step === 'prep') {
          title = 'Chop chop';
          sub = `click to chop (${4 - s.chops} left)`;
        } else if (s.step === 'asking') {
          title = 'Almost ready...';
          sub = recipe.name;
          ui.bar(els.progress, 1);
        } else if (s.step === 'cook') {
          const [low, high] = recipe.heat;
          title = s.heat > 0.88 ? 'Too hot! Let the fire settle' : (s.heat < low ? 'Hold to fan the fire' : 'Just right... keep it cozy');
          sub = `${recipe.name} · keep the flame in the green zone`;
          els.zone.style.left = `${low * 100}%`;
          els.zone.style.width = `${(high - low) * 100}%`;
          els.marker.style.left = `calc(${(s.heat * 100).toFixed(1)}% - 3px)`;
          ui.bar(els.progress, s.progress);
        } else {
          title = `${recipe.name} · ${s.stars} of 3`;
          sub = `Saved in your Cookbook · ${progress.get('dishes')} dishes cooked · Next for a new recipe, or click to cook again`;
        }
        ui.setText(els.title, title);
        ui.setText(els.sub, sub);
        // a floating hint over what to click (James, 18 Dec 2026 NZ: "a hovering notification saying click to chop")
        if (s.step === 'prep') {
          cookTag.place(places.crate, `🔪 Click to chop! (${4 - s.chops} left)`, 0.6);
        } else if (s.step === 'cook') {
          cookTag.place(places.pot, s.heat < recipe.heat[0] ? '🔥 Hold to fan the fire' : s.heat > 0.88 ? 'Let go! Too hot' : 'Just right!', 0.9);
        } else if (s.step === 'choose' && !resolveRecipe(recipe).missing.length) {
          cookTag.place(places.pot, `🍳 Click to cook ${recipe.name}`, 0.9);
        } else {
          cookTag.place(null);
        }
        if (showBook && Math.random() < dt * 2) {
          renderBook();
        }
      },
    };
  }

  // ================================================================== Mochi, the dock cat

  const CAT_NAME = 'Mochi';
  const CAT_LINES = {
    catch: ['{cat} stares at your {fish} with enormous eyes.', '{cat} meows approvingly at the {fish}.', '{cat} pretends not to care about the {fish}.'],
    treat: ['{cat} crunches the treat and purrs like a little engine.', '{cat} headbutts your hand. Best day ever.'],
    harvest: ['{cat} sniffs the {crop} and sneezes.'],
  };

  function createCat(game) {
    const cat = game.world.cat;
    const state = { excited: 0, look: 0, lookTarget: 0, lookTimer: 2, blinkTimer: 3, blink: 0, sleep: 0, nuzzle: 0, zzzTimer: 0, meowCooldown: 0 };
    const say = (key, values) => {
      let line = Cozy.randomFrom(CAT_LINES[key]).replace('{cat}', CAT_NAME);
      for (const [name, value] of Object.entries(values || {})) {
        line = line.replace(`{${name}}`, value);
      }
      ui.toast(line, 4);
    };

    Cozy.events.on('bite', () => {
      state.excited = Math.max(state.excited, 1.5);
    });
    Cozy.events.on('catch', (fish) => {
      state.excited = 4;
      if (state.meowCooldown <= 0) {
        sound.meow();
        state.meowCooldown = 6;
      }
      if (Math.random() < 0.35) {
        state.sayLater = { at: 1.8, key: 'catch', values: { fish: fish.name } };
      }
    });
    Cozy.events.on('cooked', (recipe) => {
      if (recipe.id === 'cat_treat') {
        progress.add('cat_treats');
        state.excited = 3;
        state.nuzzle = 2;
        sound.purr(2.4);
        say('treat');
      }
    });

    const catTag = floatTag(game);

    function friendship() {
      return Math.min(5, Math.floor(progress.get('cat_pets') / 8) + progress.get('cat_treats'));
    }

    return {
      name: CAT_NAME,
      hit: cat.hit,
      friendship,
      isHome: () => true,

      pet() {
        const pets = progress.add('cat_pets');
        state.nuzzle = 1.6;
        state.sleep = Math.min(state.sleep, 0.4);  // a sleepy cat still opens one eye for pets
        sound.purr(1.8);
        const top = cat.root.position.clone().add(new THREE.Vector3(0, 0.6, 0));
        Cozy.world.FX.splash(top, 6, '#FF9EB5');
        if (pets === 1) {
          ui.toast(`This is ${CAT_NAME}, the dock cat. She likes chin scratches and fish.`, 5);
        } else if (pets % 8 === 0) {
          ui.toast(`${CAT_NAME} trusts you a little more (friendship ${friendship()})`, 3);
        }
      },

      update(dt, time) {
        // new players: a hint over Mochi until they have petted her a few times
        const near = game.world.camera.position.distanceTo(cat.root.position) < 11;
        catTag.place(near && progress.get('cat_pets') < 3 ? cat.root.position : null, `🐱 Click to pet ${CAT_NAME}`, 0.75);
        if (state.sayLater) {
          state.sayLater.at -= dt;
          if (state.sayLater.at <= 0) {
            say(state.sayLater.key, state.sayLater.values);
            state.sayLater = null;
          }
        }
        state.excited = Math.max(0, state.excited - dt);
        state.nuzzle = Math.max(0, state.nuzzle - dt);
        state.meowCooldown -= dt;
        // naps at night and through the rain (unless something exciting happens)
        const sleepy = game.world.night > 0.7 || game.world.rain > 0.6;
        const wantsSleep = sleepy && state.excited <= 0 && state.nuzzle <= 0 ? 1 : 0;
        state.sleep += (wantsSleep - state.sleep) * Math.min(1, dt * 0.8);
        const sleep = state.sleep;

        // posture: sitting upright -> curled loaf
        cat.body.rotation.x = -0.08 * (1 - sleep) + Math.sin(time * 1.4) * 0.01;
        cat.body.position.y = -0.1 * sleep;
        cat.body.scale.set(1 + 0.12 * sleep, 1 - 0.25 * sleep, 1 + 0.1 * sleep);
        const hop = state.excited > 3 ? Math.abs(Math.sin(time * 9)) * 0.05 : 0;
        cat.root.position.y = game.world.places.cat.y + hop;

        // head: look around, toward the water when excited, down when asleep, nuzzle when petted
        state.lookTimer -= dt;
        if (state.lookTimer <= 0) {
          state.lookTimer = 2 + Math.random() * 4;
          state.lookTarget = Cozy.rand(-0.7, 0.7);
        }
        const target = state.excited > 0 ? -0.35 : state.lookTarget;
        state.look += (target - state.look) * Math.min(1, dt * 3);
        cat.head.rotation.y = state.look * (1 - sleep);
        cat.head.rotation.x = 0.55 * sleep + (state.nuzzle > 0 ? Math.sin(time * 6) * 0.15 : 0);
        cat.head.rotation.z = state.nuzzle > 0 ? Math.sin(time * 5) * 0.2 : 0;
        cat.head.position.y = 0.36 - 0.12 * sleep;

        // blink (or keep eyes closed while asleep / purring)
        state.blinkTimer -= dt;
        if (state.blinkTimer <= 0) {
          state.blinkTimer = 2.5 + Math.random() * 4;
          state.blink = 0.15;
        }
        state.blink -= dt;
        const closed = sleep > 0.5 || state.nuzzle > 0 || state.blink > 0;
        cat.eyes.forEach((eye) => {
          eye.scale.y = closed ? 0.003 : 0.022;
        });
        cat.ears.forEach((ear, index) => {
          ear.rotation.x = Math.max(0, Math.sin(time * 0.7 + index * 2) - 0.96) * 6;  // the occasional twitch
        });

        // tail: lazy sway, faster flicks when excited, wrapped around when asleep
        const speed = state.excited > 0 ? 6 : 1.6;
        const amount = state.excited > 0 ? 0.35 : 0.22;
        cat.tail.forEach((pivot, index) => {
          const curl = 0.35 * sleep;
          pivot.rotation.y = (Math.sin(time * speed - index * 0.6) * amount) * (1 - sleep * 0.8) + curl;
          pivot.rotation.x = index === 0 ? 0.35 - 0.3 * sleep : -0.05;
        });

        // little Zzz while napping
        if (sleep > 0.8) {
          state.zzzTimer -= dt;
          if (state.zzzTimer <= 0) {
            state.zzzTimer = 1.6;
            Cozy.world.FX.puff(cat.root.position.clone().add(new THREE.Vector3(0.05, 0.45, 0)), '#DDE6FF', 0.25);
          }
        }
      },
    };
  }

  Cozy.activities = {
    createCooking, createCat, RECIPES,
    createFishing, createGarden, createTea, createBirds, createViewpoint,
    SEEDS, FISH, RARITY, BIRDS,
    fishSpeciesCount: () => fishBook.speciesCount(),
    birdSpeciesCount: () => BIRDS.filter((b) => progress.get('bird_' + b.name) > 0).length,
    /** What's been found so far, for the Goals list (CozyGame). */
    collections: () => ({
      fish: [fishBook.speciesCount(), FISH.length],
      birds: [BIRDS.filter((b) => progress.get('bird_' + b.name) > 0).length, BIRDS.length],
      dishes: [RECIPES.filter((r) => progress.get('dish_' + r.id) > 0).length, RECIPES.length],
      plants: [SEEDS.filter((seed) => progress.get('harvest_' + seed.name) > 0).length, SEEDS.length],
    }),
  };
}
