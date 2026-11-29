// Ember Clash — one fighter: physics, state machine and attack timing.
// A fighter is always in exactly one state; attacks run on a startup/active/recovery
// frame clock so every move has a distinct reach and recovery, as the design needs.
import { ARENA, GRAVITY, MAX_HEALTH } from './config.js';

export class Fighter {
  constructor(def, x, facing) {
    this.def = def;
    this.name = def.name;
    this.title = def.title;
    this.color = def.color;
    this.dark = def.dark;
    this.accent = def.accent;
    this.width = def.width;
    this.height = def.height;
    this.reset(x, facing);
    this.roundsWon = 0;
  }

  reset(x, facing) {
    this.x = x; // centre-x in arena pixels
    this.y = ARENA.floorY; // feet on the floor
    this.vx = 0;
    this.vy = 0;
    this.facing = facing; // 1 faces right, -1 faces left
    this.hp = MAX_HEALTH;
    this.state = 'idle'; // idle | walk | jump | attack | block | hit | ko | win
    this.stateFrame = 0;
    this.attackName = null;
    this.attackFrame = 0;
    this.attackHasHit = false;
    this.blocking = false;
    this.onGround = true;
    this.flash = 0; // white hit-flash frames left
    this.lungeVx = 0;
  }

  get busy() {
    return this.state === 'attack' || this.state === 'hit' || this.state === 'ko' || this.state === 'win';
  }

  get move() {
    return this.attackName ? this.def.moves[this.attackName] : null;
  }

  // Begin a move. Returns false when the fighter cannot act right now.
  startAttack(name) {
    if (this.busy || !this.onGround) return false;
    if (!this.def.moves[name]) return false;
    this.attackName = name;
    this.attackFrame = 0;
    this.attackHasHit = false;
    this.state = 'attack';
    this.stateFrame = 0;
    this.blocking = false;
    const move = this.def.moves[name];
    if (move.lunge) this.lungeVx = this.facing * move.lunge;
    return true;
  }

  // The attack's current phase, from its frame clock.
  attackPhase() {
    const move = this.move;
    if (!move) return null;
    const f = this.attackFrame;
    if (f < move.startup) return 'startup';
    if (f < move.startup + move.active) return 'active';
    if (f < move.startup + move.active + move.recovery) return 'recovery';
    return 'done';
  }

  // The striking hitbox while the move is in its active frames, else null.
  attackHitbox() {
    if (this.state !== 'attack' || this.attackPhase() !== 'active') return null;
    const move = this.move;
    const reach = move.reach;
    const front = this.x + this.facing * (this.width / 2);
    const x0 = this.facing === 1 ? front : front - reach;
    return { x: x0, y: this.y - this.height * 0.72, w: reach, h: 52 };
  }

  // Body box other attacks test against.
  hurtbox() {
    return { x: this.x - this.width / 2, y: this.y - this.height, w: this.width, h: this.height };
  }

  // Take a hit: chip damage through block, knockback, hitstun scaled by the move.
  takeHit(move, attackerX, blocked) {
    if (this.state === 'ko') return 0;
    const damage = blocked ? 1 : move.damage;
    this.hp = Math.max(0, this.hp - damage);
    const dir = this.x >= attackerX ? 1 : -1;
    const push = (blocked ? move.push * 0.5 : move.push) / this.def.weight;
    this.x += dir * push * 3;
    this.x = Math.max(ARENA.leftWall + this.width / 2, Math.min(ARENA.rightWall - this.width / 2, this.x));
    if (this.hp <= 0) {
      this.state = 'ko';
      this.stateFrame = 0;
      this.attackName = null;
      this.vy = -7;
      this.onGround = false;
    } else if (!blocked) {
      this.state = 'hit';
      this.stateFrame = 0;
      this.attackName = null;
      this.flash = 6;
    }
    return damage;
  }

  // One fixed 60 fps step: movement, jumping, blocking, gravity, attack clock.
  update(input, opponent) {
    this.stateFrame += 1;
    if (this.flash > 0) this.flash -= 1;

    // Face the opponent whenever free to turn.
    if (!this.busy) this.facing = opponent.x >= this.x ? 1 : -1;

    if (this.state === 'ko') {
      // A knocked-out fighter falls and stays down.
      if (!this.onGround) {
        this.vy += GRAVITY;
        this.y += this.vy;
        if (this.y >= ARENA.floorY) { this.y = ARENA.floorY; this.vy = 0; this.onGround = true; }
      }
      return;
    }

    if (this.state === 'hit') {
      // Hitstun lasts 12 frames for a light hit, longer for heavy ones.
      const stun = 10 + (this.lastHitMove ? this.lastHitMove.hitstop : 0);
      if (this.stateFrame >= stun) { this.state = 'idle'; this.stateFrame = 0; }
      return;
    }

    if (this.state === 'attack') {
      this.attackFrame += 1;
      if (this.lungeVx !== 0) {
        this.x += this.lungeVx;
        this.lungeVx *= 0.82;
        if (Math.abs(this.lungeVx) < 0.5) this.lungeVx = 0;
      }
      if (this.attackPhase() === 'done') {
        this.attackName = null;
        this.lungeVx = 0;
        this.state = 'idle';
        this.stateFrame = 0;
      }
      this.clampToArena();
      return;
    }

    if (this.state === 'win') return;

    // Free states: walk, jump, block, idle.
    this.blocking = Boolean(input.block && this.onGround);
    if (this.blocking) {
      this.state = 'block';
      this.vx = 0;
    } else {
      const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      this.vx = dir * this.def.speed;
      if (dir !== 0) { this.state = 'walk'; this.facing = dir; }
      else this.state = 'idle';
      if (input.jump && this.onGround) {
        this.vy = -this.def.jumpPower;
        this.onGround = false;
        this.state = 'jump';
      }
    }

    this.x += this.vx;
    this.vy += GRAVITY;
    this.y += this.vy;
    if (this.y >= ARENA.floorY) { this.y = ARENA.floorY; this.vy = 0; this.onGround = true; if (this.state === 'jump') this.state = 'idle'; }
    this.clampToArena();
  }

  clampToArena() {
    const half = this.width / 2;
    this.x = Math.max(ARENA.leftWall + half, Math.min(ARENA.rightWall - half, this.x));
  }

  // Keep the two fighters from standing inside each other.
  separateFrom(other) {
    const minGap = (this.width + other.width) / 2 - 6;
    const gap = other.x - this.x;
    if (Math.abs(gap) < minGap && this.state !== 'ko' && other.state !== 'ko') {
      const push = (minGap - Math.abs(gap)) / 2;
      const dir = gap >= 0 ? 1 : -1;
      this.x -= dir * push;
      other.x += dir * push;
      this.clampToArena();
      other.clampToArena();
    }
  }
}
