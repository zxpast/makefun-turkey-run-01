// Gobble Dash — the things in Giblet's way.
// One job: decide what spawns, where it sits, how it moves, and whether the
// turkey clears it, stumbles on it, hides in it, or gets slowed by it.

import { GROUND_Y, OBSTACLES, VIEW } from './config.js';
import { pickWeighted, range } from './random.js';

export class ObstacleField {
  constructor(rng) {
    this.rng = rng;
    this.list = [];
    this.nextSpawnAt = 260;
  }

  reset() {
    this.list = [];
    this.nextSpawnAt = 260;
  }

  // Spawn by distance travelled, so gaps stay fair at any speed.
  maybeSpawn(stage, distancePx) {
    if (distancePx < this.nextSpawnAt) return null;
    const kind = pickWeighted(this.rng, stage.spawnTable);
    const spawned = this.spawnOne(kind, VIEW.width + range(this.rng, 40, 160));
    this.nextSpawnAt = distancePx + range(this.rng, stage.gapMin, stage.gapMax);
    return spawned;
  }

  spawnOne(kind, x) {
    const def = OBSTACLES[kind];
    const obstacle = {
      kind,
      def,
      x,
      y: GROUND_Y - def.hitTop,
      passed: false,
      hidden: false,
      spin: 0,
      wobble: this.rng() * Math.PI * 2,
    };
    this.list.push(obstacle);
    return obstacle;
  }

  update(dt, speed, time) {
    for (const o of this.list) {
      o.x -= speed * dt;
      if (o.def.moves) {
        // Rolling things roll toward the turkey a little faster.
        o.x -= 70 * dt;
        o.spin += dt * 9;
      }
      if (o.def.flies) {
        o.y = GROUND_Y - o.def.hitTop + Math.sin(time * 5 + o.wobble) * 8;
      }
    }
    this.list = this.list.filter((o) => o.x + o.def.w > -80);
  }

  // The turkey's hit box, smaller than its drawing so near-misses feel fair.
  turkeyBox(turkey) {
    if (turkey.sliding) {
      return { x: turkey.x - 26, y: GROUND_Y - 34, w: 64, h: 34 };
    }
    return { x: turkey.x - 24, y: turkey.y - 62, w: 52, h: 62 };
  }

  // Returns 'clear' | 'stumble' | 'slow' | 'hide' | null for the first
  // obstacle the turkey touches this frame.
  collide(turkey) {
    const box = this.turkeyBox(turkey);
    for (const o of this.list) {
      if (o.passed) continue;
      const ob = { x: o.x + 6, y: o.y + 4, w: o.def.w - 12, h: o.def.hitH - 8 };
      const overlap =
        box.x < ob.x + ob.w && box.x + box.w > ob.x &&
        box.y < ob.y + ob.h && box.y + box.h > ob.y;
      if (!overlap) continue;
      if (o.kind === 'haystack') {
        o.passed = true;
        o.hidden = true;
        return { result: 'hide', obstacle: o };
      }
      if (o.kind === 'puddle') {
        o.passed = true;
        return { result: 'slow', obstacle: o };
      }
      // A slide-only danger is beaten by sliding under it.
      if (o.def.kind === 'slide' && turkey.sliding) {
        o.passed = true;
        return { result: 'clear', obstacle: o };
      }
      // A jump danger is beaten by being above it.
      if (o.def.kind === 'jump' && box.y + box.h <= ob.y + 14) {
        o.passed = true;
        return { result: 'clear', obstacle: o };
      }
      o.passed = true;
      return { result: 'stumble', obstacle: o };
    }
    return null;
  }
}
