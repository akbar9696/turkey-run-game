// Gobble Dash — the game itself: loop, states, collisions, scoring.
// Title -> playing -> caught / escaped, with pause and restart.
// Shot mode (?shot=title|play|end) renders one fixed frame and stops.
import { VIEW_W, VIEW_H, GROUND_Y, BASE_SPEED, MAX_SPEED, FINISH_M, STAGE2_M } from './config.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { World } from './world.js';
import { Renderer } from './render.js';
import { SoundFX } from './sound.js';
import { Input } from './input.js';
import { applyShot } from './shots.js';

export class Game {
  constructor(opts) {
    this.silent = !!(opts && opts.silent);
    this.canvas = null;
    this.ctx = null;
    this.sfx = new SoundFX();
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.world = new World(7);
    this.render = new Renderer();
    this.state = 'title'; // title | playing | paused | over
    this.outcome = null; // caught | escaped
    this.score = 0;
    this.distance = 0;
    this.lives = 3;
    this.time = 0;
    this.speed = BASE_SPEED;
    this.alarmed = false;
    this.last = 0;
  }
  get stage() {
    if (this.distance >= 1100) return 'forest';
    return this.distance >= STAGE2_M ? 'kitchen' : 'farmyard';
  }
  get gap() { return this.turkey.x - this.farmer.x; }
  attach(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    new Input(canvas, {
      onJump: () => { this.sfx.unlock(); this.pressJump(); },
      onHide: (held) => { this.setHide(held); },
      onDash: () => { this.sfx.unlock(); if (this.state === 'playing') this.turkey.dash(); },
      onPause: () => { this.togglePause(); },
      onMute: () => { this.sfx.toggleMute(); },
      onRestart: () => { if (this.state === 'over') this.start(); },
      onStart: () => { if (this.state === 'title') this.start(); },
      onPointer: () => {
        if (this.state === 'title') this.start();
        else if (this.state === 'over') this.start();
      },
    });
  }
  start() {
    this.turkey.reset();
    this.farmer.reset();
    this.world.reset();
    this.state = 'playing';
    this.outcome = null;
    this.score = 0;
    this.distance = 0;
    this.lives = 3;
    this.time = 0;
    this.speed = BASE_SPEED;
    this.alarmed = false;
    this.sfx.gobble();
  }
  pressJump() {
    if (this.state === 'title') { this.start(); return; }
    if (this.state === 'over') { this.start(); return; }
    if (this.state !== 'playing') return;
    this.turkey.jump(this.sfx);
  }
  setHide(held) {
    if (this.state !== 'playing') return;
    this.turkey.hiding = held && this.turkey.onGround;
    if (held && this.turkey.hidden) this.farmer.startSearch();
  }
  togglePause() {
    if (this.state === 'playing') this.state = 'paused';
    else if (this.state === 'paused') this.state = 'playing';
  }
  speedNow() {
    const ramp = Math.min(1, this.distance / FINISH_M);
    return (BASE_SPEED + (MAX_SPEED - BASE_SPEED) * ramp) * this.turkey.speedFactor;
  }
  update(dt) {
    this.time += dt;
    if (this.state !== 'playing') return;
    this.speed = this.speedNow();
    // Mud under the turkey's feet slows this frame's run.
    for (const it of this.world.visible(this.distance)) {
      if (it.kind !== 'mud' || it.passed) continue;
      const ix = this.world.itemX(it, this.distance);
      if (ix + it.w / 2 > this.turkey.x - 32 && ix - it.w / 2 < this.turkey.x + 32) this.speed *= 0.55;
    }
    const prevDist = this.distance;
    this.distance += (this.speed / 14) * dt;
    this.score += Math.floor(this.distance) - Math.floor(prevDist);
    this.turkey.update(dt, this.speed);
    this.farmer.update(dt, this.turkey, this.speed, this.stage === 'kitchen');
    // Farmer alarm
    if (this.gap < 200 && !this.alarmed) { this.alarmed = true; this.sfx.alarm(); }
    if (this.gap > 260) this.alarmed = false;
    // Caught by the farmer
    if (this.farmer.caughtTurkey && !this.turkey.invulnerable) {
      this.loseLife('caught');
      return;
    }
    // Items: collisions and pickups
    const tk = this.turkey;
    const tx0 = tk.x - tk.w / 2, tx1 = tk.x + tk.w / 2;
    const ty0 = tk.y - tk.h, ty1 = tk.y;
    let inHay = false;
    for (const it of this.world.visible(this.distance)) {
      if (it.passed) continue;
      const ix = this.world.itemX(it, this.distance);
      const ix0 = ix - it.w / 2, ix1 = ix + it.w / 2;
      // A falling knife is only dangerous where its blade actually is.
      let iy0 = GROUND_Y - it.h, iy1 = GROUND_Y;
      if (it.kind === 'knife') {
        const tipY = 60 + (it.fall || 0) * 300 + 26;
        iy0 = tipY - 70; iy1 = tipY;
      }
      const overlap = ix1 > tx0 && ix0 < tx1 && iy1 > ty0 && iy0 < ty1;
      if (it.kind === 'hay' && overlap && tk.hiding && tk.onGround) inHay = true;
      if (!overlap) continue;
      if (it.kind === 'fence') {
        if (tk.onGround && !tk.invulnerable) { this.hitObstacle(it); }
        else if (!tk.onGround) { it.passed = true; this.score += 10; }
      } else if (it.kind === 'knife') {
        if (!tk.invulnerable) { this.hitObstacle(it); }
      } else if (it.kind === 'oven') {
        if (tk.onGround && !tk.invulnerable) { this.hitObstacle(it); }
      } else if (it.kind === 'corn') {
        it.passed = true; this.score += 50; this.sfx.pickup();
      } else if (it.kind === 'feather') {
        it.passed = true; this.score += 150; this.sfx.feather();
      } else if (it.kind === 'pie') {
        it.passed = true; this.lives = Math.min(3, this.lives + 1); this.score += 25; this.sfx.feather();
      } else if (it.kind === 'gate') {
        this.winGame();
        return;
      }
    }
    // Hiding inside hay: the farmer cannot see the turkey.
    tk.hidden = inHay && tk.hiding;
    if (tk.hidden) this.farmer.startSearch();
    // Knives fall as the turkey nears them.
    for (const it of this.world.visible(this.distance)) {
      if (it.kind === 'knife') {
        const ix = this.world.itemX(it, this.distance);
        if (ix > 200 && ix < 700) it.fall = Math.min(1, (it.fall || 0) + dt * 1.6);
      }
    }
    if (this.distance >= FINISH_M) this.winGame();
  }
  hitObstacle(it) {
    it.passed = true;
    this.loseLife('hit');
  }
  loseLife(how) {
    if (this.turkey.invulnerable && how === 'hit') return;
    this.lives -= 1;
    this.sfx.hurt();
    if (this.lives <= 0) {
      this.outcome = 'caught';
      this.state = 'over';
      this.sfx.caught();
      return;
    }
    this.turkey.stumble();
    this.farmer.x = Math.max(30, this.farmer.x - 60);
    this.distance = Math.max(0, this.distance - 12);
  }
  winGame() {
    this.outcome = 'escaped';
    this.state = 'over';
    this.score += 500;
    this.sfx.fanfare();
  }
  draw(ctx) {
    const c = ctx || this.ctx;
    if (!c) return;
    const stage = this.stage;
    this.render.drawBackground(c, stage, this.distance, this.time);
    this.render.drawGround(c, stage, this.distance);
    // Items behind the actors first (gate is tall: draw before turkey).
    for (const it of this.world.visible(this.distance)) {
      const x = this.world.itemX(it, this.distance);
      this.render.drawItem(c, it, x, this.time, stage);
    }
    if (this.state !== 'title') {
      this.render.drawFarmer(c, this.farmer, this.time);
      this.render.drawTurkey(c, this.turkey, this.time);
    } else {
      // Title screen: turkey and farmer posing on the lawn, clear of the text.
      const tk = { ...this.turkey, x: 290, y: GROUND_Y, runPhase: 0, onGround: true, hiding: false, stumbleT: 0, invulnT: 0 };
      const fm = { ...this.farmer, x: 1010, y: GROUND_Y, runPhase: 0, angry: 0 };
      this.render.drawTurkey(c, tk, this.time);
      this.render.drawFarmer(c, fm, this.time);
    }
    if (this.state === 'playing' || this.state === 'paused') {
      this.render.drawHUD(c, { score: this.score, distance: this.distance, lives: this.lives, stage, gap: this.gap });
    }
    if (this.state === 'title') this.render.drawTitle(c, this.time);
    if (this.state === 'over') this.render.drawEnd(c, { outcome: this.outcome, score: this.score, distance: this.distance }, this.time);
    if (this.state === 'paused') this.render.drawPaused(c);
  }
  frame(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000 || 0.016);
    this.last = now;
    this.update(dt);
    this.draw();
    if (this.state !== 'over' || true) requestAnimationFrame((t) => this.frame(t));
  }
  run() {
    this.last = performance.now();
    requestAnimationFrame((t) => this.frame(t));
  }
}

// Boot: shot mode renders one fixed frame; otherwise the game runs.
const canvas = document.getElementById('game');
const game = new Game();
game.attach(canvas);
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (params.get('debug')) window.__game = game;
if (shot) {
  applyShot(game, shot);
  game.draw();
  window.__shotReady = true;
} else {
  game.run();
}
