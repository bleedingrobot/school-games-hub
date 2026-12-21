import * as THREE from 'three';
import { createCharacter } from './characters.js';
import { GEO, part, toon } from './assets.js';
import { PHYSICS } from './levels.js';

const HALF_W = 0.32;
const HEIGHT = 1.35;
const COYOTE = 0.12; // seconds you can still jump after walking off an edge
const JUMP_BUFFER = 0.14; // seconds a jump press is remembered before landing

export const POWERUPS = {
  superJump: { label: 'Super Jump', emoji: '⭐', duration: 10 },
  speed: { label: 'Speed Boost', emoji: '🚀', duration: 8 },
  shield: { label: 'Star Shield', emoji: '🛡️', duration: 12 },
  magnet: { label: 'Coin Magnet', emoji: '🧲', duration: 12 },
};

export class Player {
  constructor(characterId) {
    this.root = new THREE.Group();
    this.setCharacter(characterId);
    this.shieldMesh = part(GEO.sphere, 0x74c0fc, {
      mat: toon(0x74c0fc, { transparent: true, opacity: 0.32, emissive: 0x74c0fc, emissiveIntensity: 0.5 }),
      pos: [0, 0.7, 0],
      scale: [1.7, 1.9, 1.7],
      shadow: false,
    });
    this.shieldMesh.visible = false;
    this.root.add(this.shieldMesh);
    this.reset(0, 0);
  }

  setCharacter(id) {
    if (this.character) this.root.remove(this.character.root);
    this.characterId = id;
    this.character = createCharacter(id);
    this.root.add(this.character.root);
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.grounded = true;
    this.ground = null;
    this.coyote = 0;
    this.jumpBuffer = 0;
    this.invincible = 0;
    this.dashTime = 0;
    this.dashCooldown = 0;
    this.powers = { superJump: 0, speed: 0, shield: 0, magnet: 0 };
    this.root.position.set(x, y, 0);
  }

  respawn(x, y) {
    this.x = x;
    this.y = y + 0.5;
    this.vx = 0;
    this.vy = 0;
    this.grounded = false;
    this.invincible = 1.5;
  }

  get speedLimit() {
    return this.powers.speed > 0 ? PHYSICS.boostSpeed : PHYSICS.runSpeed;
  }

  // Moves the player for one frame. `emit` reports events such as 'jump' or 'land' back to the game.
  update(dt, input, world, emit) {
    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (dir !== 0) this.facing = dir;
    for (const k of Object.keys(this.powers)) this.powers[k] = Math.max(0, this.powers[k] - dt);
    this.invincible = Math.max(0, this.invincible - dt);
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);

    // Action button: a short sparkly dash.
    if (input.actionPressed && this.dashCooldown === 0) {
      this.dashTime = 0.18;
      this.dashCooldown = 1.0;
      emit('dash');
    }

    if (this.dashTime > 0) {
      this.dashTime -= dt;
      this.vx = this.facing * 13;
      this.vy = Math.max(this.vy, 0);
    } else {
      const target = dir * this.speedLimit;
      const accel = this.grounded ? 45 : 28;
      const diff = target - this.vx;
      this.vx += Math.sign(diff) * Math.min(Math.abs(diff), accel * dt);
    }

    // Jumping, with coyote time and a jump buffer to keep it forgiving for small hands.
    this.coyote = this.grounded ? COYOTE : Math.max(0, this.coyote - dt);
    this.jumpBuffer = input.jumpPressed ? JUMP_BUFFER : Math.max(0, this.jumpBuffer - dt);
    if (this.jumpBuffer > 0 && this.coyote > 0) {
      this.vy = this.powers.superJump > 0 ? PHYSICS.superJumpVelocity : PHYSICS.jumpVelocity;
      this.grounded = false;
      this.ground = null;
      this.coyote = 0;
      this.jumpBuffer = 0;
      emit('jump');
    }

    // Releasing jump early makes a smaller hop.
    const g = PHYSICS.gravity * (this.vy > 0 ? (input.jumpHeld ? 1 : 1.9) : PHYSICS.fallGravityScale);
    if (this.dashTime <= 0) this.vy -= g * dt;
    this.vy = Math.max(this.vy, -22);

    // Ride moving platforms.
    if (this.grounded && this.ground) {
      this.x += this.ground.dx;
      this.y += this.ground.dy;
    }

    const prevY = this.y;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.x = Math.max(-4.2, Math.min(this.x, world.level.end + 0.5));

    // Land on platform tops (platforms are one-way: you can jump up through them).
    const wasGrounded = this.grounded;
    this.grounded = false;
    let landedOn = null;
    if (this.vy <= 0) {
      for (const p of world.platforms) {
        const left = p.x - p.w / 2 - HALF_W * 0.6;
        const right = p.x + p.w / 2 + HALF_W * 0.6;
        if (this.x < left || this.x > right) continue;
        const top = p.y;
        if (prevY >= top - 0.05 - Math.max(0, -p.dy) && this.y <= top + 0.01) {
          this.y = top;
          this.vy = 0;
          this.grounded = true;
          landedOn = p;
          break;
        }
      }
    }
    this.ground = landedOn;
    if (this.grounded && !wasGrounded) emit('land');

    if (this.y < -9) emit('fall');

    // Visuals.
    this.root.position.set(this.x, this.y, 0);
    const turn = this.facing > 0 ? 0.9 : -0.9;
    this.character.root.rotation.y += (turn - this.character.root.rotation.y) * Math.min(1, dt * 12);
    this.character.animate(dt, { speed: this.vx, grounded: this.grounded, vy: this.vy, landed: this.grounded && !wasGrounded });
    this.shieldMesh.visible = this.powers.shield > 0;
    if (this.shieldMesh.visible) this.shieldMesh.rotation.y += dt * 2;
    this.character.root.visible = this.invincible > 0 ? Math.floor(this.invincible * 12) % 2 === 0 : true;
  }

  // Axis-aligned box overlap with something centred at (x, y-bottom) of size w x h.
  touches(x, bottom, w, h) {
    return Math.abs(this.x - x) < HALF_W + w / 2 && this.y < bottom + h && this.y + HEIGHT > bottom;
  }

  get centerY() {
    return this.y + HEIGHT / 2;
  }
}
