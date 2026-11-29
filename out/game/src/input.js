// Ember Clash — keyboard and mouse input, with edge-triggered attack presses.
// Movement reads held keys; attacks fire once per press and are buffered for a few
// frames so a press just before recovery ends still comes out (input buffering).
import { CONTROLS } from './config.js';

const BUFFER_FRAMES = 8;

export class Input {
  constructor() {
    this.held = new Set(); // key codes currently down
    this.pressed = new Map(); // key code -> frames left in its press buffer
    this.mouse = { x: 0, y: 0, clicked: false };
    this.onKeyDown = (event) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) event.preventDefault();
      if (!event.repeat) {
        this.held.add(event.code);
        this.pressed.set(event.code, BUFFER_FRAMES);
      }
    };
    this.onKeyUp = (event) => this.held.delete(event.code);
    this.onMouseMove = (event) => {
      const rect = event.target.getBoundingClientRect();
      this.mouse.x = (event.clientX - rect.left) * (event.target.width / rect.width);
      this.mouse.y = (event.clientY - rect.top) * (event.target.height / rect.height);
    };
    this.onMouseDown = (event) => { this.onMouseMove(event); this.mouse.clicked = true; };
  }

  attach(canvas) {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    canvas.addEventListener('mousemove', this.onMouseMove);
    canvas.addEventListener('mousedown', this.onMouseDown);
  }

  // One fixed step: age the press buffers.
  tick() {
    for (const [code, frames] of this.pressed) {
      if (frames <= 1) this.pressed.delete(code);
      else this.pressed.set(code, frames - 1);
    }
  }

  // Held-key state for one player's movement keys.
  playerState(player) {
    const keys = CONTROLS[player];
    return {
      left: this.held.has(keys.left),
      right: this.held.has(keys.right),
      jump: this.held.has(keys.jump),
      block: this.held.has(keys.block),
    };
  }

  // True once when the player taps an attack key (consumes the buffered press).
  attackPressed(player, kind) {
    const code = CONTROLS[player][kind];
    if (this.pressed.has(code)) { this.pressed.delete(code); return true; }
    return false;
  }

  anyKeyPressed() {
    return this.pressed.size > 0;
  }

  consumeClick() {
    const was = this.mouse.clicked;
    this.mouse.clicked = false;
    return was;
  }
}
