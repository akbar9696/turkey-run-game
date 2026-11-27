// The turkey: a runaway bird with legs. Physics, states and the stumble
// that lets the farmer close in. Drawn by render.js, driven from main.js.
import { GRAVITY, GROUND_Y, JUMP_V, TURKEY_X, DASH_TIME, DASH_BOOST } from './config.js';

export class Turkey {
  constructor() { this.reset(); }
  reset() {
    this.x = TURKEY_X;
    this.y = GROUND_Y;
    this.vy = 0;
    this.onGround = true;
    this.hiding = false;
    this.dashT = 0;
    this.stumbleT = 0;
    this.invulnT = 0;
    this.runPhase = 0;
    this.hidden = false; // inside a hay bale, invisible to the farmer
  }
  get w() { return 64; }
  get h() { return this.hiding ? 34 : 56; }
  jump(sfx) {
    if (!this.onGround || this.hiding) return false;
    this.vy = -JUMP_V;
    this.onGround = false;
    if (sfx) sfx.jump();
    return true;
  }
  dash() {
    if (this.dashT > 0 || this.stumbleT > 0) return false;
    this.dashT = DASH_TIME;
    return true;
  }
  stumble() {
    this.stumbleT = 0.7;
    this.invulnT = 1.4;
    this.vy = -260;
    this.onGround = false;
  }
  update(dt, speed) {
    this.runPhase += dt * (this.onGround ? speed / 26 : 6);
    if (this.dashT > 0) this.dashT -= dt;
    if (this.stumbleT > 0) this.stumbleT -= dt;
    if (this.invulnT > 0) this.invulnT -= dt;
    if (!this.onGround) {
      this.vy += GRAVITY * dt;
      this.y += this.vy * dt;
      if (this.y >= GROUND_Y) { this.y = GROUND_Y; this.vy = 0; this.onGround = true; }
    }
  }
  get speedFactor() {
    if (this.stumbleT > 0) return 0.45;
    if (this.dashT > 0) return 1 + DASH_BOOST / 260;
    return 1;
  }
  get invulnerable() { return this.invulnT > 0; }
}
