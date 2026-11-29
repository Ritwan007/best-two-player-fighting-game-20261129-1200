// Ember Clash — game loop and screen flow: title, round intro, fight, round end,
// match end. Fixed 60 fps steps with hit-stop freezes and screen shake on top.
import { ARENA, FIGHTERS, ROUND_TIME, ROUNDS_TO_WIN } from './config.js';
import { Fighter } from './fighter.js';
import { Input } from './input.js';
import { resolveCombat, roundWinner, updateDamageNumbers, updateSparks } from './combat.js';
import { drawBanner, drawDamageNumbers, drawFighter, drawHUD, drawSparks, drawStage, drawTitle } from './render.js';
import { SoundFX } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

class Game {
  constructor() {
    this.input = new Input();
    this.input.attach(canvas);
    this.sfx = new SoundFX();
    this.p1 = new Fighter(FIGHTERS.kira, 430, 1);
    this.p2 = new Fighter(FIGHTERS.boru, 850, -1);
    this.screen = 'title'; // title | fight
    this.round = 1;
    this.timeLeft = ROUND_TIME;
    this.sparks = [];
    this.damageNumbers = [];
    this.hitstop = 0;
    this.shake = 0;
    this.frame = 0;
    this.timeMs = 0;
    this.roundTimer = 0; // counts down the ROUND/FIGHT intro
    this.banner = null;
    this.bannerSub = null;
    this.matchWinner = null;
    this.frozen = false; // screenshot scenes hold one frame
    this.last = performance.now();
    this.accumulator = 0;

    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    if (shot) {
      // Screenshot scenes fill the whole viewport: hide the help line.
      const help = document.getElementById('help');
      if (help) help.style.display = 'none';
      applyShot(this, shot);
    }
  }

  startMatch() {
    this.p1.roundsWon = 0;
    this.p2.roundsWon = 0;
    this.round = 1;
    this.startRound();
  }

  startRound() {
    this.p1.reset(430, 1);
    this.p2.reset(850, -1);
    this.timeLeft = ROUND_TIME;
    this.sparks = [];
    this.damageNumbers = [];
    this.screen = 'fight';
    this.banner = [`ROUND ${this.round}`, 'FIGHT!'];
    this.bannerSub = null;
    this.roundTimer = 90; // 1.5 s intro before the fighters can move
    this.matchWinner = null;
    this.sfx.roundStart();
  }

  endRound(winner) {
    if (winner === 'draw') {
      this.banner = ['DRAW', 'Nobody takes the round'];
    } else {
      const victor = winner === 'p1' ? this.p1 : this.p2;
      victor.roundsWon += 1;
      victor.state = 'win';
      victor.stateFrame = 0;
      const loser = winner === 'p1' ? this.p2 : this.p1;
      if (loser.hp > 0) { loser.state = 'ko'; loser.stateFrame = 0; }
      this.banner = ['K.O.!', `${victor.name} WINS THE ROUND`];
      this.sfx.ko();
    }
    this.bannerSub = 'Press R or click for the next round';
    this.roundTimer = 150; // 2.5 s on the banner before the next round
    this.roundEnding = winner;
  }

  nextAfterRound() {
    if (this.p1.roundsWon >= ROUNDS_TO_WIN || this.p2.roundsWon >= ROUNDS_TO_WIN) {
      const victor = this.p1.roundsWon >= ROUNDS_TO_WIN ? this.p1 : this.p2;
      this.matchWinner = this.p1.roundsWon >= ROUNDS_TO_WIN ? 'p1' : 'p2';
      this.banner = ['K.O.!', `${victor.name} WINS THE MATCH`];
      this.bannerSub = 'Press R or click for a rematch';
      this.roundTimer = 0;
      return;
    }
    this.round += 1;
    this.startRound();
  }

  // One fixed 60 fps step.
  step() {
    this.frame += 1;
    this.input.tick();

    if (this.screen === 'title') {
      if (this.input.anyKeyPressed() || this.input.consumeClick()) {
        this.sfx.ensure();
        this.startMatch();
      }
      return;
    }

    // Hit-stop: freeze the world for a few frames after a clean hit.
    if (this.hitstop > 0) { this.hitstop -= 1; return; }

    if (this.roundTimer > 0) {
      this.roundTimer -= 1;
      if (this.roundTimer === 0 && this.banner) {
        if (this.roundEnding) { const w = this.roundEnding; this.roundEnding = null; this.nextAfterRound(); }
        else this.banner = null;
      }
      // During the intro the fighters idle; during the end banner they hold poses.
      this.p1.stateFrame += 1;
      this.p2.stateFrame += 1;
      return;
    }

    if (this.matchWinner) {
      if (this.input.attackPressed('p1', 'light') || this.input.anyKeyPressed() || this.input.consumeClick()) {
        this.startMatch();
      }
      return;
    }

    // Live fight: inputs, movement, combat, clock.
    const s1 = this.input.playerState('p1');
    const s2 = this.input.playerState('p2');
    for (const [fighter, player] of [[this.p1, 'p1'], [this.p2, 'p2']]) {
      if (this.input.attackPressed(player, 'light')) fighter.startAttack('light');
      else if (this.input.attackPressed(player, 'heavy')) fighter.startAttack('heavy');
      else if (this.input.attackPressed(player, 'special')) fighter.startAttack('special');
    }
    const p1WasAttacking = this.p1.state === 'attack';
    const p2WasAttacking = this.p2.state === 'attack';
    this.p1.update(s1, this.p2);
    this.p2.update(s2, this.p1);
    this.p1.separateFrom(this.p2);
    if (this.p1.state === 'attack' && !p1WasAttacking) this.sfx.swing();
    if (this.p2.state === 'attack' && !p2WasAttacking) this.sfx.swing();

    for (const event of resolveCombat(this.p1, this.p2, this.sparks, this)) {
      if (event.blocked) this.sfx.block(); else this.sfx.hit();
    }
    for (const event of resolveCombat(this.p2, this.p1, this.sparks, this)) {
      if (event.blocked) this.sfx.block(); else this.sfx.hit();
    }

    updateSparks(this.sparks);
    updateDamageNumbers(this.damageNumbers);
    this.timeLeft -= 1 / 60;

    const winner = roundWinner(this.p1, this.p2, this.timeLeft);
    if (winner) this.endRound(winner);
  }

  render() {
    ctx.save();
    if (this.shake > 0) {
      const mag = Math.min(10, this.shake);
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
      this.shake *= 0.82;
      if (this.shake < 0.5) this.shake = 0;
    }
    if (this.screen === 'title') {
      drawTitle(ctx, this, this.frame);
    } else {
      drawStage(ctx, this.frame);
      drawFighter(ctx, this.p1, this.frame);
      drawFighter(ctx, this.p2, this.frame);
      drawSparks(ctx, this.sparks);
      drawDamageNumbers(ctx, this.damageNumbers);
      drawHUD(ctx, this);
      if (this.banner) drawBanner(ctx, this.banner, this.bannerSub);
    }
    ctx.restore();
  }

  loop(now) {
    requestAnimationFrame((t) => this.loop(t));
    if (this.frozen) { this.render(); return; }
    const delta = Math.min(100, now - this.last);
    this.last = now;
    this.accumulator += delta;
    while (this.accumulator >= 1000 / 60) {
      this.step();
      this.accumulator -= 1000 / 60;
    }
    this.render();
  }
}

const game = new Game();
// Restart key works on every screen.
window.addEventListener('keydown', (event) => {
  if (event.code === 'KeyR' && game.screen === 'fight') game.startMatch();
});
requestAnimationFrame((t) => game.loop(t));
