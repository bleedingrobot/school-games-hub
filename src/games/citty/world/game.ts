import * as THREE from 'three';
import type { BiText } from './text';
import { SCHOOLS, getMonsterAffinity } from './schools';
import type { MathBranch } from './text';
import { AssetLibrary } from './assets';
import { SoundFX } from './audio';
import { computeOccludedCameraDistance, findOccludingBlockerIndices } from './cameraOcclusion';
import { buildCity, BuiltCity, GROUND_Y } from './city';
import type { CodeLockId, ShardId } from './creatures';
import { KittyAppearance, KittyCharacter } from './kitty';
import type { OutdoorNpcAction } from './npcs';

export interface InteractableTarget {
  id: string;
  kind:
    | 'fairy'
    | 'owl'
    | 'shopkeeper'
    | 'dummy'
    | 'npc'
    | 'monster'
    | 'miniboss'
    | 'boss'
    | 'codelock'
    | 'boss2';
  icon: string;
  label: BiText;
  teacherName?: BiText;
  teacherShop?: BiText;
  preferredBranch?: MathBranch;
  npcAction?: OutdoorNpcAction;
  npcDialogue?: BiText;
  monsterId?: string;
  monsterArchetype?: string;
  monsterName?: BiText;
  monsterLife?: number;
  shardId?: ShardId;
  lockId?: CodeLockId;
}

export interface HudCallbacks {
  onDistrictChanged: (district: string) => void;
  onKeeperSpeech?: (speaker: string, text: string) => void;
  onInteractableChanged?: (target: InteractableTarget | null) => void;
}

interface MagicParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
}

export class CittyGame {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly kitty = new KittyCharacter();
  private readonly sound = new SoundFX();
  private readonly keys = new Set<string>();
  private readonly particles: MagicParticle[] = [];
  private readonly particleGeo = new THREE.OctahedronGeometry(0.14, 0);

  private moonLight!: THREE.DirectionalLight;
  private readonly shadowAnchor = new THREE.Vector2(999, 999);
  private kittyGlow!: THREE.PointLight;
  private readonly compassArrow = new THREE.Group();
  private compassTarget: THREE.Vector3 | null = null;
  private city!: BuiltCity;
  private rafId = 0;
  private disposed = false;
  private readonly abort = new AbortController();
  private lastTime = 0;
  private elapsedTime = 0;
  private currentDistrict = '';
  private currentInteractableId = '';
  private currentInteractable: InteractableTarget | null = null;
  private inputPaused = false;

  // Kitty physics
  private readonly velocity = new THREE.Vector3();
  private readonly kittyRadius = 0.48;
  private isGrounded = true;
  private facingYaw = Math.PI;

  // Touch / external input state
  private touchMoveX = 0;
  private touchMoveZ = 0;
  private touchSprint = false;
  private touchJumpHeld = false;
  private jumpBufferTimer = 0;

  // Orbiting follow camera (multi-touch aware)
  private camYaw = 0;
  private camPitch = 0.52;
  private camDistance = 10.5;
  private effectiveCamPitch = 0.52;
  private effectiveCamDistance = 10.5;
  /** Anti-flicker hold timers (seconds) for outdoor walls/trees hidden when blocking camera sightline. */
  private readonly occluderHoldTimers = new Map<number, number>();
  private isInsideBuilding = false;
  private activeBuildingIndex = -1;
  private readonly canvasPointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist: number | null = null;
  private lastPinchMid: { x: number; y: number } | null = null;
  private readonly camTarget = new THREE.Vector3();

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly hud: HudCallbacks,
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const { w: initW, h: initH } = this.viewSize();
    this.renderer.setSize(initW, initH, false);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    // Dark spooky midnight twilight sky & creeping exponential fog
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b1020);
    this.scene.fog = new THREE.FogExp2(0x0b1020, 0.025);

    this.camera = new THREE.PerspectiveCamera(
      52,
      initW / initH,
      0.6,
      220,
    );

    this.setupLighting();
    this.bindEvents();
  }

  /** The size of the box the canvas lives in (its parent), falling back to the window. */
  private viewSize(): { w: number; h: number } {
    const el = this.canvas.parentElement;
    const w = el?.clientWidth || window.innerWidth;
    const h = el?.clientHeight || window.innerHeight;
    return { w: Math.max(1, w), h: Math.max(1, h) };
  }

  /** Re-fits the renderer and camera to the canvas's parent box (call when the container changes size). */
  resize(): void {
    if (this.disposed) return;
    const { w, h } = this.viewSize();
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  private setupLighting(): void {
    // Low moody midnight sky / shadow ground ambient fill
    const hemi = new THREE.HemisphereLight(0x314473, 0x0d1419, 0.62);
    this.scene.add(hemi);

    // Pale silvery moonlight casting long eerie shadows (follows kitty across the 100x100 world)
    this.moonLight = new THREE.DirectionalLight(0x8faae0, 0.95);
    this.moonLight.position.set(-22, 34, -30);
    this.moonLight.castShadow = true;
    this.moonLight.shadow.mapSize.set(2048, 2048);
    this.moonLight.shadow.camera.near = 4;
    this.moonLight.shadow.camera.far = 110;
    const d = 42;
    this.moonLight.shadow.camera.left = -d;
    this.moonLight.shadow.camera.right = d;
    this.moonLight.shadow.camera.top = d;
    this.moonLight.shadow.camera.bottom = -d;
    this.moonLight.shadow.bias = -0.0005;
    this.moonLight.shadow.normalBias = 0.04;
    this.scene.add(this.moonLight);
    this.scene.add(this.moonLight.target);

    // Subtle warm lantern-like personal light around kitty so she stays clearly visible in dark alleys
    this.kittyGlow = new THREE.PointLight(0xffcf8a, 1.45, 13.5, 1.6);
    this.scene.add(this.kittyGlow);

    // Floating glowing 3D Compass Arrow orbiting kitty to guide toward current story objective!
    const arrowMat = new THREE.MeshBasicMaterial({
      color: 0x62ffd0,
      transparent: true,
      opacity: 0.85,
    });
    const arrowCone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.55, 4), arrowMat);
    arrowCone.rotation.x = Math.PI / 2;
    arrowCone.position.set(0, 0.35, 1.55);
    this.compassArrow.add(arrowCone);
    this.compassArrow.visible = false;
    this.scene.add(this.compassArrow);
  }

  private bindEvents(): void {
    const signal = this.abort.signal;

    window.addEventListener('keydown', (e) => {
      this.sound.unlock();
      if (this.inputPaused) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (!this.keys.has(e.code)) {
        if (e.code === 'Space') this.triggerJump();
        if (e.code === 'KeyM') this.meow();
        if (e.code === 'KeyR') this.resetPosition();
      }
      this.keys.add(e.code);
    }, { signal });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    }, { signal });

    window.addEventListener('blur', () => {
      this.keys.clear();
      this.canvasPointers.clear();
      this.lastPinchDist = null;
      this.lastPinchMid = null;
      this.touchMoveX = 0;
      this.touchMoveZ = 0;
      this.touchJumpHeld = false;
    }, { signal });

    window.addEventListener(
      'pointerdown',
      () => {
        this.sound.unlock();
      },
      { passive: true, signal },
    );

    this.canvas.addEventListener('pointerdown', (e) => {
      this.canvasPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.canvasPointers.size === 2) {
        this.syncPinchState();
      }
    }, { signal });

    window.addEventListener('pointermove', (e) => {
      const prev = this.canvasPointers.get(e.pointerId);
      if (!prev) return;

      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      prev.x = e.clientX;
      prev.y = e.clientY;

      if (this.canvasPointers.size === 1) {
        const yawSens = e.pointerType === 'touch' ? 0.0075 : 0.0065;
        const pitchSens = e.pointerType === 'touch' ? 0.0055 : 0.005;
        this.camYaw -= dx * yawSens;
        this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * pitchSens, 0.22, 1.15);
      } else if (this.canvasPointers.size >= 2) {
        const [a, b] = Array.from(this.canvasPointers.values());
        const dist = Math.hypot(b.x - a.x, b.y - a.y);
        const midX = (a.x + b.x) * 0.5;
        const midY = (a.y + b.y) * 0.5;

        if (this.lastPinchDist !== null) {
          const deltaDist = dist - this.lastPinchDist;
          this.camDistance = THREE.MathUtils.clamp(
            this.camDistance - deltaDist * 0.035,
            5.5,
            20,
          );
        }
        if (this.lastPinchMid !== null) {
          const mdx = midX - this.lastPinchMid.x;
          const mdy = midY - this.lastPinchMid.y;
          this.camYaw -= mdx * 0.005;
          this.camPitch = THREE.MathUtils.clamp(this.camPitch + mdy * 0.004, 0.22, 1.15);
        }
        this.lastPinchDist = dist;
        this.lastPinchMid = { x: midX, y: midY };
      }
    }, { signal });

    const onPointerEnd = (e: PointerEvent): void => {
      if (!this.canvasPointers.delete(e.pointerId)) return;
      if (this.canvasPointers.size >= 2) {
        this.syncPinchState();
      } else {
        this.lastPinchDist = null;
        this.lastPinchMid = null;
      }
    };
    window.addEventListener('pointerup', onPointerEnd, { signal });
    window.addEventListener('pointercancel', onPointerEnd, { signal });

    this.canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.camDistance = THREE.MathUtils.clamp(
          this.camDistance + e.deltaY * 0.008,
          5.5,
          20,
        );
      },
      { passive: false, signal },
    );
  }

  async init(onProgress?: (loaded: number, total: number) => void): Promise<void> {
    const assets = new AssetLibrary();
    await assets.loadAll(onProgress, this.renderer.capabilities.getMaxAnisotropy());
    if (this.disposed) return;

    this.city = buildCity(assets);
    this.scene.add(this.city.group);
    this.scene.add(this.kitty.root);

    this.spawnAtPrologue();
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  setInputPaused(paused: boolean): void {
    this.inputPaused = paused;
    if (paused) {
      this.keys.clear();
      this.touchMoveX = 0;
      this.touchMoveZ = 0;
      this.touchJumpHeld = false;
    }
  }

  spawnAtPrologue(): void {
    this.kitty.root.position.copy(this.city.prologueSpawn);
    this.velocity.set(0, 0, 0);
    this.isGrounded = true;
    this.facingYaw = 0; // Face South toward Lumia, Ollie, and Midnight Citty!
    this.kitty.root.rotation.y = this.facingYaw;
    this.camYaw = Math.PI; // Camera behind kitty looking South!
    this.camTarget.copy(this.city.prologueSpawn);
    this.kitty.setCollarLevel(0);
    this.kitty.setAppearance({ hat: null, outfit: null, shoes: null, face: 'classic' });
    this.city.fairy.setCaptured(null);
    for (const m of this.city.monsters) m.revive();
    for (const mb of this.city.miniBosses) mb.revive();
    this.city.boss.revive();
    for (const cl of this.city.codeLocks) {
      cl.setUnlocked(false);
      cl.setActive(false);
    }
    this.city.chapter2Boss.revive();
    this.city.chapter2Boss.setActive(false);
    this.updateDistrict();
  }

  setKittyHat(hatId: string | null): void {
    this.kitty.setHat(hatId);
  }

  setKittyAppearance(look: KittyAppearance): void {
    this.kitty.setAppearance(look);
  }

  setCompassObjective(targetPos: THREE.Vector3 | null): void {
    this.compassTarget = targetPos;
    this.compassArrow.visible = targetPos !== null;
  }

  getObjectivePositions(): {
    owl: THREE.Vector3;
    fountain: THREE.Vector3;
    boss: THREE.Vector3;
    chapter2Boss: THREE.Vector3;
    shards: Record<ShardId, THREE.Vector3>;
    codeLocks: Record<CodeLockId, THREE.Vector3>;
    kitty: THREE.Vector3;
  } {
    const shardMap = {} as Record<ShardId, THREE.Vector3>;
    for (const mb of this.city.miniBosses) {
      shardMap[mb.spec.id] = mb.root.position;
    }
    const lockMap = {} as Record<CodeLockId, THREE.Vector3>;
    for (const cl of this.city.codeLocks) {
      lockMap[cl.spec.id] = cl.root.position;
    }
    return {
      owl: this.city.owl.root.position,
      fountain: new THREE.Vector3(4, GROUND_Y, -4), // Toby at Citadel Fountain
      boss: this.city.boss.root.position,
      chapter2Boss: this.city.chapter2Boss.root.position,
      shards: shardMap,
      codeLocks: lockMap,
      kitty: this.kitty.root.position,
    };
  }

  getMapSnapshot(chapter: 1 | 2 = 1): {
    chapter: 1 | 2;
    kittyX: number;
    kittyZ: number;
    owl: { x: number; z: number };
    pip: { x: number; z: number };
    fountain: { x: number; z: number };
    shops: { name: string; x: number; z: number }[];
    shards: { id: ShardId; name: string; x: number; z: number; collected: boolean; color: string }[];
    codeLocks: { id: CodeLockId; name: string; x: number; z: number; unlocked: boolean; color: string }[];
    boss: { x: number; z: number; defeated: boolean };
    boss2: { x: number; z: number; defeated: boolean };
  } | null {
    if (!this.city) return null;
    const pipNpc = this.city.outdoorNpcs.find((n) => n.spec.id === 'npc-pip');
    return {
      chapter,
      kittyX: this.kitty.root.position.x,
      kittyZ: this.kitty.root.position.z,
      owl: { x: this.city.owl.root.position.x, z: this.city.owl.root.position.z },
      pip: { x: pipNpc?.root.position.x ?? 12, z: pipNpc?.root.position.z ?? -32 },
      fountain: { x: 4, z: -4 },
      shops: this.city.buildings.map((b) => ({
        name: b.name,
        x: b.center.x,
        z: b.center.z,
      })),
      shards: this.city.miniBosses.map((mb) => ({
        id: mb.spec.id,
        name: mb.spec.district.en,
        x: mb.root.position.x,
        z: mb.root.position.z,
        collected: mb.defeated,
        color: `#${mb.spec.shardColor.toString(16).padStart(6, '0')}`,
      })),
      codeLocks: this.city.codeLocks.map((cl) => ({
        id: cl.spec.id,
        name: cl.spec.district.en,
        x: cl.root.position.x,
        z: cl.root.position.z,
        unlocked: cl.unlocked,
        color: `#${cl.spec.color.toString(16).padStart(6, '0')}`,
      })),
      boss: {
        x: this.city.boss.root.position.x,
        z: this.city.boss.root.position.z,
        defeated: this.city.boss.defeated,
      },
      boss2: {
        x: this.city.chapter2Boss.root.position.x,
        z: this.city.chapter2Boss.root.position.z,
        defeated: this.city.chapter2Boss.defeated,
      },
    };
  }

  activateChapter2(
    brokenLocks: Set<CodeLockId>,
    boss2Defeated: boolean,
    respawnMonsters = true,
  ): void {
    if (!this.city) return;
    // Ensure Chapter 1 bosses are cleared
    for (const mb of this.city.miniBosses) mb.markDefeated();
    this.city.boss.markDefeated();

    // Activate Chapter 2 Code-Lock Pylons
    for (const cl of this.city.codeLocks) {
      cl.setActive(true);
      cl.setUnlocked(brokenLocks.has(cl.spec.id));
    }

    // Activate Lord Umbra + Shadow Cage holding Lumia!
    if (boss2Defeated) {
      this.city.chapter2Boss.markDefeated();
      this.city.fairy.setCaptured(null);
    } else {
      this.city.chapter2Boss.revive();
      this.city.chapter2Boss.setActive(true);
      this.city.chapter2Boss.setBrokenLockCount(brokenLocks.size);
      this.city.fairy.setCaptured(this.city.chapter2Boss.getLumiaCageWorldPos());
    }

    // Respawn roaming monsters so kitty has fresh enemies to fight in Chapter 2!
    if (respawnMonsters) {
      for (const m of this.city.monsters) m.revive();
    }
  }

  breakCodeLockVisual(lockId: CodeLockId, totalBroken: number): void {
    const cl = this.city.codeLocks.find((x) => x.spec.id === lockId);
    if (cl) {
      cl.setUnlocked(true);
      this.spawnMagicBurst(
        cl.root.position.clone().add(new THREE.Vector3(0, 2.2, 0)),
        0x34d399,
        24,
      );
    }
    this.city.chapter2Boss.setBrokenLockCount(totalBroken);
  }

  triggerChapter2BossHitVisual(): void {
    this.city.chapter2Boss.triggerHit();
    this.spawnMagicBurst(
      this.city.chapter2Boss.root.position.clone().add(new THREE.Vector3(2.2, 2.2, 0.6)),
      0xff5fa2,
      22,
    );
  }

  defeatChapter2Boss(): void {
    const pos = this.city.chapter2Boss.root.position.clone().add(new THREE.Vector3(0, 2.0, 0));
    this.city.chapter2Boss.markDefeated();
    this.city.fairy.setCaptured(null); // Free Lumia right back to kitty's shoulder!
    this.spawnMagicBurst(pos, 0xffd25a, 38);
    this.spawnMagicBurst(pos, 0x62ffd0, 30);
    this.spawnMagicBurst(pos, 0xc578ff, 24);
  }

  defeatMiniBoss(shardId: ShardId): void {
    const mb = this.city.miniBosses.find((x) => x.spec.id === shardId);
    if (!mb) return;
    const pos = mb.root.position.clone().add(new THREE.Vector3(0, 1.8, 0));
    mb.markDefeated();
    this.city.fairy.triggerCheer();
    this.spawnMagicBurst(pos, mb.spec.shardColor, 28);
  }

  triggerMiniBossHitVisual(shardId: ShardId): void {
    const mb = this.city.miniBosses.find((x) => x.spec.id === shardId);
    if (!mb) return;
    mb.triggerHit();
    this.city.fairy.triggerCheer();
    this.spawnMagicBurst(mb.root.position.clone().add(new THREE.Vector3(0, 1.8, 0)), mb.spec.shardColor, 18);
  }

  syncSavedDefeats(defeatedShards: Set<ShardId>, bossDefeated: boolean): void {
    for (const mb of this.city.miniBosses) {
      if (defeatedShards.has(mb.spec.id)) mb.markDefeated();
    }
    if (bossDefeated) this.city.boss.markDefeated();
  }

  enchantCollar(level: number): void {
    this.kitty.setCollarLevel(level);
    if (level >= 1) {
      this.city.fairy.startFollowing();
      this.spawnMagicBurst(
        this.kitty.root.position.clone().add(new THREE.Vector3(0, 0.8, 0)),
        level >= 2 ? 0xffd25a : 0x62ffd0,
        18,
      );
    }
  }

  triggerDummyHitVisual(): void {
    const pos = this.kitty.root.position;
    this.city.fairy.triggerCheer();
    // Hit nearest training dummy (either woods dummy or current shop's dummy!)
    if (this.activeBuildingIndex >= 0) {
      const dummy = this.city.buildings[this.activeBuildingIndex].dummy;
      dummy.triggerHit();
      const wp = new THREE.Vector3();
      dummy.root.getWorldPosition(wp);
      this.spawnMagicBurst(wp.add(new THREE.Vector3(0, 1.1, 0)), 0xffb347, 16);
    } else if (pos.distanceTo(this.city.woodsDummy.root.position) < 12) {
      this.city.woodsDummy.triggerHit();
      this.city.owl.triggerHop();
      this.spawnMagicBurst(
        this.city.woodsDummy.root.position.clone().add(new THREE.Vector3(0, 1.1, 0)),
        0xffb347,
        16,
      );
    }
  }

  /** Sets the life of each listed roaming monster (by id) and redraws its badge. The hub decides the lives. */
  setMonsterLives(lives: Record<string, number>): void {
    if (!this.city) return;
    for (const m of this.city.monsters) {
      const life = lives[m.id];
      if (typeof life === 'number' && Number.isFinite(life)) m.setLife(Math.max(1, Math.round(life)));
    }
  }

  /** Brings every defeated roaming monster back to its home spot (for a new visit). */
  respawnMonsters(): void {
    if (!this.city) return;
    for (const m of this.city.monsters) m.revive();
  }

  defeatMonster(monsterId: string, overkill: boolean): void {
    const m = this.city.monsters.find((x) => x.id === monsterId);
    if (!m) return;
    const pos = m.root.position.clone().add(new THREE.Vector3(0, 1.0, 0));
    m.markDefeated();
    this.city.fairy.triggerCheer();
    this.spawnMagicBurst(pos, overkill ? 0xffd25a : 0xc578ff, overkill ? 26 : 16);
  }

  triggerBossHitVisual(): void {
    this.city.boss.triggerHit();
    this.city.fairy.triggerCheer();
    this.spawnMagicBurst(
      this.city.boss.root.position.clone().add(new THREE.Vector3(0, 2.2, 0)),
      0xc578ff,
      20,
    );
  }

  defeatBoss(): void {
    const pos = this.city.boss.root.position.clone().add(new THREE.Vector3(0, 2.2, 0));
    this.city.boss.markDefeated();
    this.city.fairy.triggerCheer();
    this.spawnMagicBurst(pos, 0xffd25a, 34);
    this.spawnMagicBurst(pos, 0x62ffd0, 24);
  }

  getCurrentInteractable(): InteractableTarget | null {
    return this.currentInteractable;
  }

  private spawnMagicBurst(origin: THREE.Vector3, colorHex: number, count = 14): void {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.particleGeo, mat);
      mesh.position.copy(origin);
      const ang = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const speed = 2.0 + Math.random() * 3.2;
      const vel = new THREE.Vector3(
        Math.cos(ang) * speed,
        2.4 + Math.random() * 3.0,
        Math.sin(ang) * speed,
      );
      this.scene.add(mesh);
      this.particles.push({ mesh, vel, life: 0.75, maxLife: 0.75 });
    }
  }

  private syncPinchState(): void {
    const [a, b] = Array.from(this.canvasPointers.values());
    if (!a || !b) {
      this.lastPinchDist = null;
      this.lastPinchMid = null;
      return;
    }
    this.lastPinchDist = Math.hypot(b.x - a.x, b.y - a.y);
    this.lastPinchMid = { x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5 };
  }

  setTouchMove(x: number, z: number): void {
    this.touchMoveX = x;
    this.touchMoveZ = z;
  }

  setTouchSprint(active: boolean): void {
    this.touchSprint = active;
  }

  setTouchJumpHeld(held: boolean): void {
    this.touchJumpHeld = held;
  }

  triggerJump(): void {
    this.jumpBufferTimer = 0.14;
  }

  meow(): void {
    this.kitty.triggerMeow();
    this.sound.playMeow();
    if (this.activeBuildingIndex >= 0 && this.city) {
      const keeper = this.city.buildings[this.activeBuildingIndex].shopkeeper;
      const line = keeper.triggerGreeting();
      keeper.markGreeted();
      this.sound.playKeeperChime();
      this.hud.onKeeperSpeech?.(line.speaker, line.text);
    }
  }

  toggleMute(): boolean {
    return this.sound.toggleMute();
  }

  setMuted(muted: boolean): void {
    this.sound.setMuted(muted);
  }

  isMuted(): boolean {
    return this.sound.isMuted();
  }

  playSpellSuccess(): void {
    this.sound.playKeeperChime();
  }

  playUiTick(): void {
    this.sound.playJump();
  }

  resetPosition(): void {
    this.kitty.root.position.copy(this.city.spawnPoint);
    this.velocity.set(0, 0, 0);
    this.isGrounded = true;
    this.facingYaw = Math.PI;
    this.kitty.root.rotation.y = this.facingYaw;
    this.camYaw = 0;
    this.camTarget.copy(this.city.spawnPoint);
    this.updateDistrict();
  }

  private updateDistrict(): void {
    const pos = this.kitty.root.position;
    const district = this.city.getDistrictName(pos.x, pos.z);
    if (district !== this.currentDistrict) {
      this.currentDistrict = district;
      this.hud.onDistrictChanged(district);
    }
  }

  private loop = (now: number): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    this.elapsedTime += dt;

    this.updateKitty(dt);
    this.updateBuildings(dt);
    this.updateCreatures(dt);
    this.updateInteractables();
    this.updateParticles(dt);
    this.updateLanterns();
    this.updateWisps(dt);
    this.updateClouds(dt);
    this.updateCamera(dt);

    this.renderer.render(this.scene, this.camera);
  };

  private updateKitty(dt: number): void {
    let kbX = 0;
    let kbZ = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) kbZ -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) kbZ += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) kbX -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) kbX += 1;

    if (kbX !== 0 || kbZ !== 0) {
      const kbLen = Math.hypot(kbX, kbZ);
      kbX /= kbLen;
      kbZ /= kbLen;
    }

    let inputX = kbX + this.touchMoveX;
    let inputZ = kbZ + this.touchMoveZ;
    let inputMag = Math.hypot(inputX, inputZ);
    if (inputMag > 1) {
      inputX /= inputMag;
      inputZ /= inputMag;
      inputMag = 1;
    }

    const sprinting =
      this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.touchSprint;
    const maxSpeed = sprinting ? 11.2 : 6.8;

    const moveDir = new THREE.Vector3();
    if (inputMag > 0.001) {
      // Move relative to camera horizontal heading
      const forward = new THREE.Vector3(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw));
      const right = new THREE.Vector3(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw));
      moveDir.addScaledVector(forward, -inputZ).addScaledVector(right, inputX).normalize();

      const targetYaw = Math.atan2(moveDir.x, moveDir.z);
      let diff = targetYaw - this.facingYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.facingYaw += diff * Math.min(1, dt * 13);
    }

    const targetVx = moveDir.x * maxSpeed * inputMag;
    const targetVz = moveDir.z * maxSpeed * inputMag;
    const accel = this.isGrounded ? 15 : 6;
    this.velocity.x = THREE.MathUtils.lerp(this.velocity.x, targetVx, Math.min(1, dt * accel));
    this.velocity.z = THREE.MathUtils.lerp(this.velocity.z, targetVz, Math.min(1, dt * accel));

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    const wantsJump =
      this.jumpBufferTimer > 0 || this.keys.has('Space') || this.touchJumpHeld;
    if (wantsJump && this.isGrounded) {
      this.velocity.y = 8.4;
      this.isGrounded = false;
      this.jumpBufferTimer = 0;
      this.sound.playJump();
    }

    // Gravity
    this.velocity.y -= 23 * dt;

    const pos = this.kitty.root.position;
    const prevY = pos.y;
    pos.x += this.velocity.x * dt;
    pos.z += this.velocity.z * dt;
    pos.y += this.velocity.y * dt;

    // Clamp to world bounds
    const limit = this.city.worldHalfSize;
    pos.x = THREE.MathUtils.clamp(pos.x, -limit, limit);
    pos.z = THREE.MathUtils.clamp(pos.z, -limit, limit);

    // Resolve circle-vs-AABB collisions against walls, buildings, and climbable platforms
    let supportY = GROUND_Y;
    for (const box of this.city.colliders) {
      const closestX = THREE.MathUtils.clamp(pos.x, box.minX, box.maxX);
      const closestZ = THREE.MathUtils.clamp(pos.z, box.minZ, box.maxZ);
      const dx = pos.x - closestX;
      const dz = pos.z - closestZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < this.kittyRadius * this.kittyRadius) {
        if (
          box.topY < Infinity &&
          (prevY >= box.topY - 0.25 || (this.velocity.y <= 0 && pos.y >= box.topY - 0.22))
        ) {
          supportY = Math.max(supportY, box.topY);
          continue;
        }
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const push = this.kittyRadius - dist;
          pos.x += (dx / dist) * push;
          pos.z += (dz / dist) * push;
        } else {
          pos.z = box.maxZ + this.kittyRadius;
        }
      }
    }

    if (pos.y <= supportY) {
      pos.y = supportY;
      if (this.velocity.y < 0) this.velocity.y = 0;
      this.isGrounded = true;
    } else {
      this.isGrounded = false;
    }

    this.kitty.root.rotation.y = this.facingYaw;
    const horizontalSpeed = Math.hypot(this.velocity.x, this.velocity.z);
    this.kitty.update(dt, horizontalSpeed, this.isGrounded, this.elapsedTime);

    // Keep kitty's personal night aura centered on kitty
    this.kittyGlow.position.set(pos.x, pos.y + 1.85, pos.z);

    // Keep moonlight shadow frustum rock-solid stationary while nearby (eliminates shadow wobble!)
    if (
      Math.abs(pos.x - this.shadowAnchor.x) > 12 ||
      Math.abs(pos.z - this.shadowAnchor.y) > 12
    ) {
      this.shadowAnchor.set(Math.round(pos.x), Math.round(pos.z));
      this.moonLight.position.set(this.shadowAnchor.x - 22, 36, this.shadowAnchor.y - 30);
      this.moonLight.target.position.set(this.shadowAnchor.x, 0, this.shadowAnchor.y);
      this.moonLight.target.updateMatrixWorld();
    }

    this.updateDistrict();
  }

  private updateBuildings(dt: number): void {
    const pos = this.kitty.root.position;
    const t = this.elapsedTime;
    let insideIndex = -1;

    // Camera horizontal heading direction (from target toward camera) — independent of kitty position!
    const camDirX = Math.sin(this.camYaw);
    const camDirZ = Math.cos(this.camYaw);

    for (let i = 0; i < this.city.buildings.length; i++) {
      const b = this.city.buildings[i];
      // Slight hysteresis on building bounds so doorway edge never flickers
      const wasInside = i === this.activeBuildingIndex;
      const pad = wasInside ? 0.35 : -0.05;
      const inside =
        pos.x >= b.bounds.minX - pad &&
        pos.x <= b.bounds.maxX + pad &&
        pos.z >= b.bounds.minZ - pad &&
        pos.z <= b.bounds.maxZ + pad;
      if (inside) {
        insideIndex = i;
      } else {
        b.shopkeeper.resetVisitGreeting();
      }

      // Smoothly lift & hide roof when kitty steps inside
      const targetLift = inside ? 1 : 0;
      b.roofLift = THREE.MathUtils.lerp(b.roofLift, targetLift, Math.min(1, dt * 10));
      b.roofGroup.position.y = b.roofBaseY + b.roofLift * 2.6;
      b.roofGroup.visible = b.roofLift < 0.72;

      // Stable camera-heading wall cutaway with hysteresis (depends ONLY on camYaw, never on kitty position!)
      if (inside) {
        for (const w of b.walls) {
          const dot = w.outwardNormal.x * camDirX + w.outwardNormal.z * camDirZ;
          if (!w.hidden && dot > 0.6) {
            w.hidden = true;
          } else if (w.hidden && dot < 0.45) {
            w.hidden = false;
          }
          w.group.visible = !w.hidden;
        }
      } else {
        for (const w of b.walls) {
          w.hidden = false;
          w.group.visible = true;
        }
      }

      const dx = pos.x - b.center.x;
      const dz = pos.z - b.center.z;
      const distSq = dx * dx + dz * dz;

      // Keep only nearby interior point lights active with completely steady cozy warmth
      const lightNearby = distSq < 28 * 28;
      b.interiorLight.visible = lightNearby;
      if (lightNearby) {
        const boost = inside ? 1.25 : 0.85;
        b.interiorLight.intensity = b.baseLightIntensity * boost;
      }

      if (distSq < 30 * 30) {
        // Animate the spooky shopkeeper, shop dummy & trigger a welcome greeting on entering
        b.shopkeeper.update(dt, t, pos, inside);
        b.dummy.update(dt);
        if (inside && !b.shopkeeper.hasGreetedThisVisit()) {
          b.shopkeeper.markGreeted();
          const line = b.shopkeeper.triggerGreeting();
          this.sound.playKeeperChime();
          this.hud.onKeeperSpeech?.(line.speaker, line.text);
        }

        for (const prop of b.animatedProps) {
          if (prop.kind === 'candle') {
            const f = Math.sin(t * 8.5 + prop.phase) * 0.16;
            prop.mesh.scale.set(1 + f * 0.6, 1 + f, 1 + f * 0.6);
            prop.mesh.position.y = prop.baseY + f * 0.04;
          } else if (prop.kind === 'ember') {
            const f = Math.sin(t * 7.2 + prop.phase) * 0.14;
            prop.mesh.scale.set(1 + f * 0.4, 1 + f * 0.9, 1 + f * 0.4);
          } else if (prop.kind === 'bubble') {
            const cycle = ((t * 0.65 + prop.phase) % 1 + 1) % 1;
            prop.mesh.position.y = prop.baseY + cycle * 0.68;
            const s = Math.sin(cycle * Math.PI);
            prop.mesh.scale.setScalar(Math.max(0.01, s * 1.15));
          } else if (prop.kind === 'crystal') {
            prop.mesh.position.y = prop.baseY + Math.sin(t * 2.2 + prop.phase) * 0.12;
            prop.mesh.rotation.y += dt * 1.1;
            prop.mesh.rotation.x = Math.sin(t * 1.3 + prop.phase) * 0.25;
          }
        }
      }
    }

    this.activeBuildingIndex = insideIndex;
    this.isInsideBuilding = insideIndex >= 0;
  }

  private updateCreatures(dt: number): void {
    const pos = this.kitty.root.position;
    const t = this.elapsedTime;
    this.city.fairy.update(dt, t, pos, this.facingYaw);
    this.city.owl.update(dt, t, pos);
    this.city.woodsDummy.update(dt);
    for (const npc of this.city.outdoorNpcs) {
      npc.update(dt, t, pos);
    }
    for (const m of this.city.monsters) {
      m.update(dt, t, pos);
    }
    for (const mb of this.city.miniBosses) {
      mb.update(dt, t, pos);
    }
    this.city.boss.update(dt, t, pos);
    for (const cl of this.city.codeLocks) {
      cl.update(dt, t);
    }
    this.city.chapter2Boss.update(dt, t, pos);

    // Update 3D Objective Compass Arrow around kitty
    if (this.compassTarget && this.activeBuildingIndex < 0) {
      const dx = this.compassTarget.x - pos.x;
      const dz = this.compassTarget.z - pos.z;
      const dist = Math.hypot(dx, dz);
      this.compassArrow.visible = dist > 5.0;
      if (this.compassArrow.visible) {
        this.compassArrow.position.set(pos.x, pos.y + Math.sin(t * 4) * 0.08, pos.z);
        this.compassArrow.rotation.y = Math.atan2(dx, dz);
      }
    } else {
      this.compassArrow.visible = false;
    }
  }

  private updateInteractables(): void {
    const pos = this.kitty.root.position;
    let best: InteractableTarget | null = null;
    let bestDist = 4.5;

    // 1. Lumia waiting in the woods (only before following & not captured)
    if (!this.city.fairy.isFollowing() && !this.city.fairy.isCaptured()) {
      const d = pos.distanceTo(this.city.fairy.root.position);
      if (d < bestDist) {
        bestDist = d;
        best = {
          id: 'fairy-prologue',
          kind: 'fairy',
          icon: '🧚',
          label: { de: 'Mit Lumia sprechen', en: 'Talk to Lumia' },
        };
      }
    }

    // 2. Ollie the Lantern Owl & Woods Dummy
    const dOwl = pos.distanceTo(this.city.owl.root.position);
    if (dOwl < bestDist) {
      bestDist = dOwl;
      best = {
        id: 'owl-ollie',
        kind: 'owl',
        icon: '🦉',
        label: { de: 'Bei Ollie Zauber lernen', en: 'Learn Spell from Ollie' },
        teacherName: { de: 'Ollie die Laterneneule', en: 'Ollie the Lantern Owl' },
        teacherShop: { de: 'Schattenwald-Lichtung', en: 'Shadow Woods Clearing' },
      };
    }

    const dWoodsDummy = pos.distanceTo(this.city.woodsDummy.root.position);
    if (dWoodsDummy < 3.0 && dWoodsDummy < bestDist) {
      bestDist = dWoodsDummy;
      best = {
        id: 'woods-dummy',
        kind: 'dummy',
        icon: '🎯',
        label: { de: 'An der Übungspuppe üben', en: 'Practice on Training Dummy' },
        teacherName: { de: 'Ollie die Laterneneule', en: 'Ollie the Lantern Owl' },
        teacherShop: { de: 'Schattenwald-Lichtung', en: 'Shadow Woods Clearing' },
      };
    }

    // 3. Shopkeeper or Training Dummy inside current shop
    if (this.activeBuildingIndex >= 0) {
      const b = this.city.buildings[this.activeBuildingIndex];
      const dummyPos = new THREE.Vector3();
      b.dummy.root.getWorldPosition(dummyPos);
      const dDummy = pos.distanceTo(dummyPos);

      if (dDummy < 2.6) {
        best = {
          id: `dummy-${b.name}`,
          kind: 'dummy',
          icon: '🎯',
          label: { de: 'An der Übungspuppe üben', en: 'Practice on Training Dummy' },
          teacherName: { de: b.shopkeeper.displayName, en: b.shopkeeper.displayName },
          teacherShop: { de: b.name, en: b.name },
        };
        bestDist = dDummy;
      } else {
        const lower = b.name.toLowerCase();
        const preferredBranch: MathBranch = lower.includes('alchem')
          ? 'fractions'
          : lower.includes('smith') || lower.includes('forge')
            ? 'geometry'
            : lower.includes('apothe') || lower.includes('herb')
              ? 'measures'
              : lower.includes('occult') || lower.includes('curio') || lower.includes('arcane')
                ? 'logic'
                : 'arithmetic';
        best = {
          id: `keeper-${b.name}`,
          kind: 'shopkeeper',
          icon: '✨',
          label: {
            de: `Mit ${b.shopkeeper.displayName} lernen / üben`,
            en: `Learn / Practice with ${b.shopkeeper.displayName}`,
          },
          teacherName: {
            de: `${b.shopkeeper.displayName} (${b.shopkeeper.title})`,
            en: `${b.shopkeeper.displayName} (${b.shopkeeper.title})`,
          },
          teacherShop: { de: b.name, en: b.name },
          preferredBranch,
        };
        bestDist = 1.0;
      }
    }

    // 4. Outdoor Animals & Townsfolk
    for (const npc of this.city.outdoorNpcs) {
      const d = pos.distanceTo(npc.root.position);
      if (d < 4.2 && d < bestDist) {
        bestDist = d;
        const icon =
          npc.spec.action === 'hat-shop'
            ? '🎩'
            : npc.spec.action === 'teach'
              ? '✨'
              : npc.spec.action === 'study-hub'
                ? '🐾'
                : '💬';
        best = {
          id: npc.spec.id,
          kind: 'npc',
          icon,
          label:
            npc.spec.action === 'hat-shop'
              ? { de: 'Pips Mode-Boutique öffnen', en: "Open Pip's Style Boutique" }
              : { de: `Mit ${npc.spec.name.de} sprechen`, en: `Talk to ${npc.spec.name.en}` },
          teacherName: npc.spec.name,
          teacherShop: npc.spec.name,
          preferredBranch: npc.spec.preferredBranch,
          npcAction: npc.spec.action,
          npcDialogue: npc.spec.dialogue,
        };
      }
    }

    // 5. Roaming Monsters
    for (const m of this.city.monsters) {
      if (m.defeated) continue;
      const d = pos.distanceTo(m.root.position);
      if (d < bestDist) {
        bestDist = d;
        const weakId = getMonsterAffinity(m.archetype).weakSchools[0];
        const weakIcon = SCHOOLS.find((t) => t.id === weakId)?.icon ?? '✨';
        best = {
          id: m.id,
          kind: 'monster',
          icon: '⚔️',
          label: {
            de: `${m.name.de} bekämpfen (❤️ ${m.life} · 💥${weakIcon})`,
            en: `Battle ${m.name.en} (❤️ ${m.life} · 💥${weakIcon})`,
          },
          monsterId: m.id,
          monsterArchetype: m.archetype,
          monsterName: m.name,
          monsterLife: m.life,
        };
      }
    }

    // 6. 3 District Shard Mini-Bosses
    for (const mb of this.city.miniBosses) {
      if (mb.defeated) continue;
      const d = pos.distanceTo(mb.root.position);
      if (d < 5.0 && d < bestDist + 0.8) {
        bestDist = d;
        best = {
          id: `miniboss-${mb.spec.id}`,
          kind: 'miniboss',
          icon: '💎',
          label: {
            de: `${mb.spec.name.de} (Mond-Scherben!)`,
            en: `Battle ${mb.spec.name.en} (Moon-Shard!)`,
          },
          shardId: mb.spec.id,
          monsterName: mb.spec.name,
        };
      }
    }

    // 7. Chapter 1 Endboss (Bramble Shade)
    if (!this.city.boss.defeated) {
      const dBoss = pos.distanceTo(this.city.boss.root.position);
      if (dBoss < 5.2 && dBoss < bestDist + 1.2) {
        best = {
          id: 'boss-bramble',
          kind: 'boss',
          icon: '🌿',
          label: {
            de: 'Endboss Dornenschatten herausfordern!',
            en: 'Challenge Endboss Bramble Shade!',
          },
        };
      }
    }

    // 8. Chapter 2 Arcane Code-Lock Pylons
    for (const cl of this.city.codeLocks) {
      if (!cl.root.visible || cl.unlocked) continue;
      const d = pos.distanceTo(cl.root.position);
      if (d < 4.8 && d < bestDist + 0.8) {
        bestDist = d;
        best = {
          id: `codelock-${cl.spec.id}`,
          kind: 'codelock',
          icon: '🔐',
          label: {
            de: `${cl.spec.name.de} knacken!`,
            en: `Crack ${cl.spec.name.en}!`,
          },
          lockId: cl.spec.id,
          monsterName: cl.spec.name,
        };
      }
    }

    // 9. Chapter 2 Endboss (Lord Umbra & Lumia's Shadow Cage)
    if (this.city.chapter2Boss.root.visible && !this.city.chapter2Boss.defeated) {
      const dBoss2 = pos.distanceTo(this.city.chapter2Boss.root.position);
      if (dBoss2 < 6.0 && dBoss2 < bestDist + 1.5) {
        best = {
          id: 'boss-umbra',
          kind: 'boss2',
          icon: '🧙',
          label: {
            de: 'Schattenmagier Umbra besiegen & Lumia retten!',
            en: 'Battle Lord Umbra & Rescue Lumia!',
          },
        };
      }
    }

    const nextId = best ? `${best.id}:${best.monsterLife ?? ''}` : '';
    if (nextId !== this.currentInteractableId) {
      this.currentInteractableId = nextId;
      this.currentInteractable = best;
      this.hud.onInteractableChanged?.(best);
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.particles.splice(i, 1);
        continue;
      }
      p.vel.y -= 8.5 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += dt * 7;
      p.mesh.rotation.y += dt * 5;
      p.mesh.scale.setScalar(Math.max(0.01, p.life / p.maxLife));
    }
  }

  private updateLanterns(): void {
    const t = this.elapsedTime;
    for (const lantern of this.city.lanterns) {
      const flicker =
        Math.sin(t * 7.3 + lantern.phase) * 0.1 +
        Math.sin(t * 13.7 + lantern.phase * 2.1) * 0.06;
      const scale = 1 + flicker * 0.45;
      lantern.flame.scale.set(scale, 1 + flicker * 0.7, scale);
      if (lantern.light) {
        lantern.light.intensity = lantern.baseIntensity * (1 + flicker);
      }
    }
  }

  private updateWisps(dt: number): void {
    const t = this.elapsedTime;
    for (const wisp of this.city.wisps) {
      const a = t * wisp.speed + wisp.phase;
      wisp.mesh.position.set(
        wisp.origin.x + Math.cos(a) * wisp.radius,
        wisp.origin.y + Math.sin(a * 1.4) * 0.45,
        wisp.origin.z + Math.sin(a * 0.85) * wisp.radius,
      );
      wisp.mesh.rotation.y += dt * 2.2;
      const pulse = 0.8 + Math.sin(t * 3.8 + wisp.phase) * 0.3;
      wisp.mesh.scale.setScalar(pulse);
    }
  }

  private updateClouds(dt: number): void {
    for (const cloud of this.city.clouds) {
      cloud.mesh.position.x += cloud.speed * dt;
      if (cloud.mesh.position.x > 64) {
        cloud.mesh.position.x = -64;
      }
      cloud.mesh.position.y =
        cloud.baseY + Math.sin(this.elapsedTime * 0.45 + cloud.mesh.position.z) * 0.35;
    }
  }

  private updateCamera(dt: number): void {
    const desiredTarget = new THREE.Vector3(
      this.kitty.root.position.x,
      this.kitty.root.position.y + 1.0,
      this.kitty.root.position.z,
    );
    this.camTarget.lerp(desiredTarget, Math.min(1, dt * 8));

    const desiredDistance = this.isInsideBuilding
      ? Math.min(this.camDistance, 9.2)
      : this.camDistance;
    const desiredPitch = this.isInsideBuilding
      ? Math.max(this.camPitch, 0.7)
      : this.camPitch;
    this.effectiveCamPitch = THREE.MathUtils.lerp(
      this.effectiveCamPitch,
      desiredPitch,
      Math.min(1, dt * 6),
    );

    const cosPitch = Math.cos(this.effectiveCamPitch);
    const sinPitch = Math.sin(this.effectiveCamPitch);
    const dirX = Math.sin(this.camYaw) * cosPitch;
    const dirY = sinPitch;
    const dirZ = Math.cos(this.camYaw) * cosPitch;

    // 3D spring-arm wall occlusion: pulls camera cleanly in front of city walls/buildings blocking sightline!
    const safeDistance = this.city
      ? computeOccludedCameraDistance(
          this.camTarget,
          { x: dirX, y: dirY, z: dirZ },
          desiredDistance,
          this.city.cameraBlockers,
          this.activeBuildingIndex,
        )
      : desiredDistance;

    // Fast pull-in so walls never obscure kitty; smooth pull-out once the street opens up
    const distRate = safeDistance < this.effectiveCamDistance ? 26 : 5.5;
    this.effectiveCamDistance = THREE.MathUtils.lerp(
      this.effectiveCamDistance,
      safeDistance,
      Math.min(1, dt * distRate),
    );

    const camPos = new THREE.Vector3(
      this.camTarget.x + dirX * this.effectiveCamDistance,
      Math.max(GROUND_Y + 0.65, this.camTarget.y + dirY * this.effectiveCamDistance),
      this.camTarget.z + dirZ * this.effectiveCamDistance,
    );

    this.camera.position.copy(camPos);
    this.camera.lookAt(this.camTarget);

    // Layer 2: Any outdoor wall, building, or tree STILL sitting between camera and kitty
    // (e.g. when hugging a sidewalk wall 0.4 m away) smoothly clears out of view with 0.24s anti-flicker hold!
    if (this.city) {
      const blockers = this.city.cameraBlockers;
      const occludingNow = findOccludingBlockerIndices(
        this.camTarget,
        camPos,
        blockers,
        this.activeBuildingIndex,
      );
      for (const idx of occludingNow) {
        this.occluderHoldTimers.set(idx, 0.24);
      }

      // First restore any expired timers, then hide all currently active occluders
      // (important when multiple blockers share the same occluder objects, e.g. gatehouse pillars + lintel!)
      const activeHidden = new Set<number>();
      for (const [idx, remaining] of this.occluderHoldTimers.entries()) {
        const b = blockers[idx];
        if (!b || (b.buildingIndex !== undefined && b.buildingIndex === this.activeBuildingIndex)) {
          this.occluderHoldTimers.delete(idx);
          continue;
        }
        const next = remaining - dt;
        if (next <= 0) {
          this.occluderHoldTimers.delete(idx);
          if (b.occluderObjects) {
            for (const obj of b.occluderObjects) obj.visible = true;
          }
        } else {
          this.occluderHoldTimers.set(idx, next);
          activeHidden.add(idx);
        }
      }
      for (const idx of activeHidden) {
        const b = blockers[idx];
        if (b?.occluderObjects) {
          for (const obj of b.occluderObjects) obj.visible = false;
        }
      }
    }
  }

  dispose(): void {
    this.disposed = true;
    this.abort.abort();
    cancelAnimationFrame(this.rafId);
    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Sprite) {
        if (obj instanceof THREE.Mesh) obj.geometry.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          const map = (m as THREE.Material & { map?: THREE.Texture | null }).map;
          map?.dispose();
          m.dispose();
        }
      }
    });
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
