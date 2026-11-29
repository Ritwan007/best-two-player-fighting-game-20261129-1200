// Ember Clash — every pixel the game draws: the volcano stage, the two fighters
// (distinct silhouettes and colours, drawn as vectors), the HUD, sparks and banners.
// No images: the whole look is canvas shapes, so the game needs no network at all.
import { ARENA, MAX_HEALTH } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawStage(ctx, time) {
  // Dusk sky over a volcano valley.
  const sky = ctx.createLinearGradient(0, 0, 0, ARENA.height);
  sky.addColorStop(0, '#1b0f2e');
  sky.addColorStop(0.55, '#57203a');
  sky.addColorStop(0.85, '#8a3b26');
  sky.addColorStop(1, '#2a1410');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);

  // Sun low on the horizon.
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(1060, 470, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 179, 71, 0.25)';
  ctx.beginPath();
  ctx.arc(1060, 470, 92, 0, Math.PI * 2);
  ctx.fill();

  // Volcano and ridges, far to near.
  ctx.fillStyle = '#3a1c33';
  ctx.beginPath();
  ctx.moveTo(0, 560); ctx.lineTo(180, 330); ctx.lineTo(300, 330); ctx.lineTo(430, 560); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ff6a2a';
  ctx.beginPath();
  ctx.moveTo(215, 330); ctx.lineTo(265, 330); ctx.lineTo(240, 385); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#241428';
  ctx.beginPath();
  ctx.moveTo(0, 560); ctx.lineTo(520, 430); ctx.lineTo(820, 540); ctx.lineTo(1280, 420); ctx.lineTo(1280, 560); ctx.closePath();
  ctx.fill();

  // Stone floor with cracks and a centre emblem.
  const floor = ctx.createLinearGradient(0, ARENA.floorY, 0, ARENA.height);
  floor.addColorStop(0, '#4a3a30');
  floor.addColorStop(1, '#241a14');
  ctx.fillStyle = floor;
  ctx.fillRect(0, ARENA.floorY, ARENA.width, ARENA.height - ARENA.floorY);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, ARENA.floorY);
  ctx.lineTo(ARENA.width, ARENA.floorY);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 179, 71, 0.35)';
  ctx.beginPath();
  ctx.arc(640, ARENA.floorY + 54, 120, 0, Math.PI);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.moveTo(300, ARENA.floorY + 30); ctx.lineTo(360, ARENA.floorY + 80); ctx.lineTo(330, ARENA.floorY + 104);
  ctx.moveTo(950, ARENA.floorY + 22); ctx.lineTo(900, ARENA.floorY + 70);
  ctx.stroke();

  drawTorch(ctx, 120, ARENA.floorY, time);
  drawTorch(ctx, 1160, ARENA.floorY, time);
}

function drawTorch(ctx, x, floorY, time) {
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(x - 5, floorY - 72, 10, 72);
  ctx.fillStyle = '#6b4a26';
  ctx.fillRect(x - 9, floorY - 78, 18, 10);
  const flick = Math.sin(time * 0.35 + x) * 3;
  ctx.fillStyle = '#ff8c1a';
  ctx.beginPath();
  ctx.moveTo(x, floorY - 118 + flick);
  ctx.quadraticCurveTo(x + 13, floorY - 96, x, floorY - 76);
  ctx.quadraticCurveTo(x - 13, floorY - 96, x, floorY - 118 + flick);
  ctx.fill();
  ctx.fillStyle = '#ffe08a';
  ctx.beginPath();
  ctx.arc(x, floorY - 88, 6, 0, Math.PI * 2);
  ctx.fill();
}

// One fighter, drawn in local space facing right; the caller mirrors with scale.
function drawFighterBody(ctx, f, time) {
  const bob = f.state === 'idle' ? Math.sin(time * 0.12 + f.x) * 2 : 0;
  const flash = f.flash > 0;
  ctx.save();
  ctx.translate(0, bob);
  if (flash) { ctx.globalAlpha = 0.75; }

  if (f.def.id === 'kira') drawKira(ctx, f, time);
  else drawBoru(ctx, f, time);

  ctx.restore();
}

function drawKira(ctx, f, time) {
  const h = f.height;
  const attacking = f.state === 'attack';
  const phase = attacking ? f.attackPhase() : null;
  const extend = phase === 'active' ? 1 : phase === 'startup' ? 0.35 : 0.55;
  const blocking = f.state === 'block';
  const hit = f.state === 'hit';
  const ko = f.state === 'ko';
  const win = f.state === 'win';

  ctx.fillStyle = f.color;
  if (ko) {
    // Lying flat on the floor, blade dropped beside her.
    ctx.save();
    ctx.rotate(0);
    ctx.fillRect(-h * 0.42, -26, h * 0.84, 26);
    ctx.beginPath(); ctx.arc(h * 0.5, -14, 14, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#cfd6e4';
    ctx.save();
    ctx.translate(h * 0.62, -6);
    ctx.rotate(0.5);
    ctx.fillRect(0, -3, 64, 5);
    ctx.restore();
    return;
  }

  // Legs: slim, one forward in a fighting stance.
  ctx.fillStyle = '#2a1a2e';
  const step = f.state === 'walk' ? Math.sin(time * 0.5) * 8 : 0;
  ctx.fillRect(-16, -58, 13, 58 + step * 0.2);
  ctx.fillRect(4, -58, 13, 58 - step * 0.2);
  // Torso: slim ember gi.
  ctx.fillStyle = f.color;
  ctx.beginPath();
  ctx.moveTo(-20, -58); ctx.lineTo(18, -58); ctx.lineTo(14, -118); ctx.lineTo(-14, -118); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = f.accent;
  ctx.fillRect(-20, -84, 38, 6); // sash
  // Head with ember ponytail.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath(); ctx.arc(2, -134, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = f.dark;
  ctx.beginPath(); ctx.arc(2, -138, 15, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = f.color;
  ctx.beginPath();
  ctx.moveTo(-10, -146); ctx.quadraticCurveTo(-34, -120 - (hit ? 6 : 0), -26, -96); ctx.lineTo(-12, -108); ctx.closePath();
  ctx.fill();
  // Rear arm tucked; front arm holds the blade, extended when striking.
  ctx.fillStyle = '#f2c89b';
  ctx.fillRect(-22, -112, 12, 26);
  const armLen = 26 + extend * 44;
  ctx.save();
  ctx.translate(10, -110);
  ctx.rotate(win ? -1.2 : (attacking ? -0.15 : -0.5));
  ctx.fillRect(0, -5, armLen, 10);
  // The ember blade: a glowing edge on the front arm, bright enough to read at a glance.
  if (attacking || win) {
    ctx.fillStyle = f.accent;
    ctx.beginPath();
    ctx.moveTo(armLen, -7); ctx.lineTo(armLen + 66, -3); ctx.lineTo(armLen, 7); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(armLen, -4); ctx.lineTo(armLen + 62, -2); ctx.lineTo(armLen, 4); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = f.accent;
    ctx.fillRect(armLen - 4, -8, 7, 16);
  }
  ctx.restore();
  if (blocking) {
    ctx.strokeStyle = 'rgba(159, 208, 255, 0.9)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(26, -96, 34, -1.1, 1.1); ctx.stroke();
  }
  if (hit) { ctx.fillStyle = '#fff'; ctx.fillRect(-24, -160, 48, 4); }
}

function drawBoru(ctx, f, time) {
  const h = f.height;
  const attacking = f.state === 'attack';
  const phase = attacking ? f.attackPhase() : null;
  const extend = phase === 'active' ? 1 : phase === 'startup' ? 0.3 : 0.5;
  const blocking = f.state === 'block';
  const hit = f.state === 'hit';
  const ko = f.state === 'ko';
  const win = f.state === 'win';

  if (ko) {
    // A big fighter down: broad body flat, one fist still clenched.
    ctx.fillStyle = f.color;
    ctx.fillRect(-h * 0.48, -34, h * 0.96, 34);
    ctx.beginPath(); ctx.arc(h * 0.56, -18, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = f.dark;
    ctx.beginPath(); ctx.arc(h * 0.62, -34, 12, 0, Math.PI * 2); ctx.fill();
    return;
  }

  // Legs: thick, planted wide.
  ctx.fillStyle = '#1d2733';
  ctx.fillRect(-30, -64, 24, 64);
  ctx.fillRect(8, -64, 24, 64);
  // Torso: broad stone-plate chest.
  ctx.fillStyle = f.color;
  ctx.beginPath();
  ctx.moveTo(-36, -64); ctx.lineTo(34, -64); ctx.lineTo(28, -138); ctx.lineTo(-28, -138); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = f.dark;
  ctx.fillRect(-36, -100, 70, 8); // belt
  // Shoulder plates.
  ctx.fillStyle = '#5d6b7d';
  ctx.beginPath(); ctx.arc(-28, -128, 16, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(28, -128, 16, 0, Math.PI * 2); ctx.fill();
  // Head: square jaw, stone brow.
  ctx.fillStyle = '#e8b98a';
  ctx.fillRect(-14, -168, 30, 32);
  ctx.fillStyle = f.dark;
  ctx.fillRect(-14, -168, 30, 9);
  ctx.fillStyle = '#222';
  ctx.fillRect(2, -152, 5, 4);
  // Rear arm tucked; front arm is a huge fist, extended when striking.
  ctx.fillStyle = '#e8b98a';
  ctx.fillRect(-44, -128, 16, 34);
  const armLen = 30 + extend * 52;
  ctx.save();
  ctx.translate(20, -122);
  ctx.rotate(win ? -1.3 : (attacking ? -0.1 : -0.45));
  ctx.fillRect(0, -8, armLen, 16);
  ctx.fillStyle = f.dark;
  ctx.beginPath(); ctx.arc(armLen + 8, 0, 15, 0, Math.PI * 2); ctx.fill(); // the stone fist
  ctx.restore();
  if (f.attackName === 'special' && attacking) {
    // Quake Slam: both fists raised, then driven down.
    ctx.fillStyle = 'rgba(255, 210, 90, 0.85)';
    ctx.beginPath(); ctx.arc(30, -150, 10, 0, Math.PI * 2); ctx.fill();
  }
  if (blocking) {
    ctx.strokeStyle = 'rgba(159, 208, 255, 0.9)';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(40, -100, 40, -1.1, 1.1); ctx.stroke();
  }
  if (hit) { ctx.fillStyle = '#fff'; ctx.fillRect(-40, -186, 80, 5); }
}

export function drawFighter(ctx, f, time) {
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.facing, 1);
  drawFighterBody(ctx, f, time);
  ctx.restore();
  // A soft shadow under the feet.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(f.x, ARENA.floorY + 8, f.width * 0.7, 7, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawHealthBar(ctx, x, y, w, fighter, alignRight) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(ctx, x - 3, y - 3, w + 6, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#3a0d0d';
  roundRect(ctx, x, y, w, 24, 4);
  ctx.fill();
  const frac = Math.max(0, fighter.hp / MAX_HEALTH);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#ffe14d');
  grad.addColorStop(0.6, '#ff7a1a');
  grad.addColorStop(1, '#ff2e2e');
  ctx.fillStyle = grad;
  const barW = Math.max(0, w * frac);
  if (alignRight) roundRect(ctx, x + w - barW, y, barW, 24, 4);
  else roundRect(ctx, x, y, barW, 24, 4);
  ctx.fill();
  // Chip damage ghost: a pale tail behind the lost health.
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  if (alignRight) roundRect(ctx, x, y, w - barW, 24, 4);
  else roundRect(ctx, x + barW, y, w - barW, 24, 4);
  ctx.fill();
}

export function drawHUD(ctx, game) {
  const { p1, p2 } = game;
  ctx.textBaseline = 'alphabetic';
  // Names above the bars.
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = p1.color;
  ctx.textAlign = 'left';
  ctx.fillText(`${p1.name} — ${p1.title}`, 40, 44);
  ctx.fillStyle = p2.color;
  ctx.textAlign = 'right';
  ctx.fillText(`${p2.name} — ${p2.title}`, 1240, 44);
  // Health bars.
  drawHealthBar(ctx, 40, 56, 480, p1, false);
  drawHealthBar(ctx, 760, 56, 480, p2, true);
  // Round-win pips under each bar.
  for (let i = 0; i < 2; i += 1) {
    ctx.fillStyle = i < p1.roundsWon ? '#ffd23d' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(52 + i * 26, 102, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i < p2.roundsWon ? '#ffd23d' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(1228 - i * 26, 102, 8, 0, Math.PI * 2); ctx.fill();
  }
  // Round clock in the middle.
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(ctx, 596, 48, 88, 52, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(game.timeLeft))), 640, 88);
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = '#ffc23d';
  ctx.fillText(`ROUND ${game.round}`, 640, 116);
}

export function drawSparks(ctx, sparks) {
  for (const s of sparks) {
    const alpha = Math.max(0, s.life / s.maxLife);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = s.color;
    if (s.flash) {
      ctx.beginPath(); ctx.arc(s.x, s.y, s.size * alpha, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.life * 0.3);
      ctx.fillRect(-s.size / 2, -s.size / 2, s.size, s.size);
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}

export function drawDamageNumbers(ctx, list) {
  ctx.textAlign = 'center';
  ctx.font = 'bold 26px system-ui, sans-serif';
  for (const d of list) {
    ctx.globalAlpha = Math.min(1, d.life / 18);
    ctx.fillStyle = d.blocked ? '#9fd0ff' : '#ffd23d';
    ctx.fillText(d.text, d.x, d.y);
  }
  ctx.globalAlpha = 1;
}

export function drawBanner(ctx, lines, sub) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 250, ARENA.width, 190);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23d';
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.fillText(lines[0], 640, 330);
  if (lines[1]) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.fillText(lines[1], 640, 392);
  }
  if (sub) {
    ctx.fillStyle = '#cfd6e4';
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText(sub, 640, 424);
  }
}

export function drawTitle(ctx, game, time) {
  drawStage(ctx, time);
  // The two fighters face off on the stage.
  drawFighter(ctx, game.p1, time);
  drawFighter(ctx, game.p2, time);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23d';
  ctx.font = 'bold 96px system-ui, sans-serif';
  ctx.fillText('EMBER CLASH', 640, 190);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText('KIRA  vs  BORU', 640, 250);
  ctx.fillStyle = '#ffb347';
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText('Two fighters. One arena. First to two rounds takes the match.', 640, 292);
  const pulse = 0.6 + Math.sin(time * 0.15) * 0.4;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('PRESS ENTER OR CLICK TO FIGHT', 640, 360);
  ctx.globalAlpha = 1;
  // Control cards for both players.
  drawControlCard(ctx, 300, 420, 'PLAYER 1 — KIRA', ['Move  A / D', 'Jump  W', 'Block  S', 'Light  F   Heavy  G   Special  H'], '#ff5a2a');
  drawControlCard(ctx, 980, 420, 'PLAYER 2 — BORU', ['Move  ← / →', 'Jump  ↑', 'Block  ↓', 'Light  ,   Heavy  .   Special  /'], '#3f8cff');
  ctx.fillStyle = '#cfd6e4';
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText('Light is fast and short · Heavy is slow and long · Special is the signature move · R restarts', 640, 660);
}

function drawControlCard(ctx, cx, y, title, lines, color) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(ctx, cx - 240, y, 480, 170, 10);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, cx, y + 34);
  ctx.fillStyle = '#fff';
  ctx.font = '21px system-ui, sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, cx, y + 70 + i * 32));
}
