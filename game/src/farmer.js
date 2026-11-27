// The farmer: he chases, he searches, he corners. His position is the
// danger meter — when he reaches the turkey, dinner is served.
// States: chase (closing in while the turkey stumbles), stalk (steady
// approach), search (turkey hidden in hay: he stops, looks around, moves on).
import { GROUND_Y } from './config.js';

export class Farmer {
  constructor() { this.reset(); }
  reset() {
    this.x = 40;
    this.y = GROUND_Y;
    this.state = 'stalk';
    this.searchT = 0;
    this.runPhase = 0;
    this.angry = 0;
  }
  get w() { return 72; }
  get h() { return 96; }
  update(dt, turkey, turkeySpeed, stage2) {
    this.runPhase += dt * 9;
    const gap = turkey.x - this.x;
    if (this.state === 'search') {
      this.searchT -= dt;
      if (this.searchT <= 0) { this.state = 'stalk'; this.x = Math.max(30, this.x - 40); }
      return;
    }
    // The farmer gains ground whenever the turkey is slow or hiding, and
    // loses it when the turkey runs clean. Stage 2 (kitchen) he is quicker.
    let chase = 150 + (stage2 ? 55 : 0);
    if (turkey.stumbleT > 0) chase += 260;
    if (turkey.hiding) chase += 60;
    if (turkey.dashT > 0) chase -= 320;
    const approach = chase - turkeySpeed * 0.62;
    this.x += approach * dt;
    if (this.x < 20) this.x = 20;
    this.angry = gap < 260 ? 1 : 0;
    if (gap < 200) this.state = 'chase'; else this.state = 'stalk';
  }
  startSearch() {
    if (this.state !== 'search') { this.state = 'search'; this.searchT = 1.6; }
  }
  get caughtTurkey() { return this.x + this.w >= 320 - 10; }
}
