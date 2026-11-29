// Ember Clash — hit resolution: attack hitboxes vs hurtboxes, damage, hit-stop,
// screen shake and hit sparks. Pure logic, no drawing: render.js draws the sparks.
import { ARENA } from './config.js';

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// One combat step. Returns a list of hit events for sound and feedback.
export function resolveCombat(attacker, defender, sparks, state) {
  const events = [];
  if (attacker.state !== 'attack' || attacker.attackHasHit) return events;
  const hitbox = attacker.attackHitbox();
  if (!hitbox) return events;
  if (!boxesOverlap(hitbox, defender.hurtbox())) return events;

  attacker.attackHasHit = true;
  const move = attacker.move;
  // A block only works when the defender is in block stance facing the attacker.
  const blocked = defender.state === 'block' && Math.sign(attacker.x - defender.x) === defender.facing;
  const dealt = defender.takeHit(move, attacker.x, blocked);
  defender.lastHitMove = move;

  // Hit-stop freezes both fighters for a few frames; heavier moves freeze longer.
  state.hitstop = blocked ? 2 : move.hitstop;
  // Screen shake scales with the move: a light jab barely moves the camera.
  state.shake = blocked ? 2 : Math.min(12, 3 + move.damage);
  spawnSparks(sparks, hitbox, attacker, blocked);
  state.damageNumbers.push({
    x: defender.x, y: defender.y - defender.height - 14,
    text: blocked ? 'BLOCK' : `-${dealt}`, life: 34, blocked,
  });
  events.push({ type: blocked ? 'block' : 'hit', move: move.label, damage: dealt, blocked });
  return events;
}

// A burst of star sparks at the point of contact, coloured by the attacker.
export function spawnSparks(sparks, hitbox, attacker, blocked) {
  const cx = attacker.facing === 1 ? hitbox.x + hitbox.w : hitbox.x;
  const cy = hitbox.y + hitbox.h / 2;
  const count = blocked ? 10 : 22;
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
    const speed = 2 + Math.random() * 5;
    sparks.push({
      x: cx, y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1,
      life: 14 + Math.floor(Math.random() * 10),
      maxLife: 24,
      size: 4 + Math.random() * 5,
      color: blocked ? '#9fd0ff' : (i % 3 === 0 ? '#ffffff' : attacker.accent),
    });
  }
  // A bright impact flash at the contact point — small, so it never hides the fighter.
  sparks.push({ x: cx, y: cy, vx: 0, vy: 0, life: 6, maxLife: 6, size: 14, color: '#ffffff', flash: true });
}

export function updateSparks(sparks) {
  for (let i = sparks.length - 1; i >= 0; i -= 1) {
    const s = sparks[i];
    s.life -= 1;
    if (s.life <= 0) { sparks.splice(i, 1); continue; }
    s.x += s.vx;
    s.y += s.vy;
    s.vy += 0.25;
    s.vx *= 0.96;
  }
}

export function updateDamageNumbers(list) {
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const d = list[i];
    d.life -= 1;
    d.y -= 1.2;
    if (d.life <= 0) list.splice(i, 1);
  }
}

// The round ends when a fighter is KO'd or the clock runs out.
export function roundWinner(p1, p2, timeLeft) {
  if (p1.hp <= 0 && p2.hp <= 0) return 'draw';
  if (p1.hp <= 0) return 'p2';
  if (p2.hp <= 0) return 'p1';
  if (timeLeft <= 0) {
    if (p1.hp === p2.hp) return 'draw';
    return p1.hp > p2.hp ? 'p1' : 'p2';
  }
  return null;
}

export { ARENA };
