// The road out: farmyard, then kitchen, then the forest gate. Obstacles,
// pickups and hazards are dealt from a seeded deck, so the same seed
// always builds the same farm (screenshots stay reproducible).
import { mulberry32, range } from './random.js';
import { GROUND_Y, STAGE2_M, FINISH_M } from './config.js';

const STAGE1 = 'farmyard';
const STAGE2 = 'kitchen';

export class World {
  constructor(seed) {
    this.seed = seed || 7;
    this.reset();
  }
  reset() {
    const rng = mulberry32(this.seed);
    this.items = [];
    let m = 60;
    while (m < FINISH_M - 40) {
      const stage2 = m >= STAGE2_M;
      const roll = rng();
      const gap = range(rng, 55, 95) * (stage2 ? 0.9 : 1);
      if (roll < 0.24) {
        this.items.push({ kind: 'fence', m, w: 26, h: 52, passed: false });
      } else if (roll < 0.38) {
        this.items.push({ kind: 'hay', m, w: 70, h: 46, passed: false });
      } else if (roll < 0.5) {
        this.items.push({ kind: 'mud', m, w: 90, h: 12, passed: false });
      } else if (roll < 0.68) {
        this.items.push({ kind: 'knife', m, w: 18, h: 64, fall: range(rng, 0, 0.8), passed: false });
      } else if (roll < 0.8) {
        this.items.push({ kind: 'corn', m, w: 30, h: 34, bob: range(rng, 0, 6.28), passed: false });
      } else if (roll < 0.88 && stage2) {
        this.items.push({ kind: 'oven', m, w: 84, h: 92, blast: range(rng, 0, 1.6), passed: false });
      } else if (roll < 0.94) {
        this.items.push({ kind: 'feather', m, w: 26, h: 30, bob: range(rng, 0, 6.28), passed: false });
      } else {
        this.items.push({ kind: 'pie', m, w: 34, h: 26, bob: range(rng, 0, 6.28), passed: false });
      }
      m += gap;
    }
    this.items.push({ kind: 'gate', m: FINISH_M, w: 60, h: 150, passed: false });
  }
  stageAt(m) { return m >= 1100 ? 'forest' : m >= STAGE2_M ? 'kitchen' : 'farmyard'; }
  // Screen x of a world item, given the turkey's distance in metres.
  // 1 metre = 14 px of travel; the turkey sits at x = 320.
  itemX(item, distanceM) {
    return 320 + (item.m - distanceM) * 14;
  }
  // Items near the screen, for drawing and collision.
  visible(distanceM) {
    return this.items.filter((it) => {
      const x = this.itemX(it, distanceM);
      return x > -160 && x < 1440;
    });
  }
  groundY() { return GROUND_Y; }
}
