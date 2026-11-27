// Gobble Dash — the run itself: distance, stages and pickups.
// One job: turn scrolled pixels into yards, yards into stages, and scatter
// corn and golden feathers along the way for the turkey to grab.

import { ESCAPE_YARDS, GROUND_Y, PX_PER_YARD, SCORE, STAGES } from './config.js';
import { range } from './random.js';

export class World {
  constructor(rng) {
    this.rng = rng;
    this.distancePx = 0;
    this.stageIndex = 0;
    this.pickups = [];
    this.nextPickupAt = 700;
    this.stageAnnounce = '';
    this.stageAnnounceTimer = 0;
  }

  reset() {
    this.distancePx = 0;
    this.stageIndex = 0;
    this.pickups = [];
    this.nextPickupAt = 700;
    this.stageAnnounce = '';
    this.stageAnnounceTimer = 0;
  }

  get yards() {
    return Math.floor(this.distancePx / PX_PER_YARD);
  }

  get yardsLeft() {
    return Math.max(0, ESCAPE_YARDS - this.yards);
  }

  get stage() {
    return STAGES[this.stageIndex];
  }

  get escaped() {
    return this.yards >= ESCAPE_YARDS;
  }

  update(dt, speed) {
    this.distancePx += speed * dt;
    this.stageAnnounceTimer -= dt;
    if (this.stageAnnounceTimer <= 0) this.stageAnnounce = '';
    const next = STAGES[this.stageIndex + 1];
    if (next && this.yards >= next.fromYard) {
      this.stageIndex += 1;
      this.stageAnnounce = `${STAGES[this.stageIndex].name} — IT GETS HOTTER!`;
      this.stageAnnounceTimer = 2.6;
      return { stageUp: true };
    }
    return { stageUp: false };
  }

  maybeSpawnPickup() {
    if (this.distancePx < this.nextPickupAt) return;
    const golden = this.rng() < 0.14;
    const count = golden ? 1 : 3 + Math.floor(this.rng() * 3);
    const baseX = 1280 + range(this.rng, 40, 200);
    for (let i = 0; i < count; i += 1) {
      this.pickups.push({
        kind: golden ? 'feather' : 'corn',
        x: baseX + i * 56,
        // Corn bobs at jump height or on the ground, alternating runs.
        y: golden ? GROUND_Y - 150 : this.rng() < 0.5 ? GROUND_Y - 120 : GROUND_Y - 30,
        taken: false,
        wobble: this.rng() * Math.PI * 2,
      });
    }
    this.nextPickupAt = this.distancePx + range(this.rng, 500, 1100);
  }

  updatePickups(dt, speed, time) {
    for (const p of this.pickups) p.x -= speed * dt;
    this.pickups = this.pickups.filter((p) => !p.taken && p.x > -60);
  }

  // Corn is worth SCORE.corn, a golden feather SCORE.feather; both also
  // open a little gap to the farmer. Returns what was grabbed this frame.
  collect(turkeyBox) {
    let points = 0;
    let gapGain = 0;
    let corn = 0;
    let feathers = 0;
    for (const p of this.pickups) {
      if (p.taken) continue;
      const hit =
        turkeyBox.x < p.x + 20 && turkeyBox.x + turkeyBox.w > p.x - 20 &&
        turkeyBox.y < p.y + 20 && turkeyBox.y + turkeyBox.h > p.y - 20;
      if (!hit) continue;
      p.taken = true;
      if (p.kind === 'corn') {
        points += SCORE.corn;
        gapGain += 4;
        corn += 1;
      } else {
        points += SCORE.feather;
        gapGain += 55;
        feathers += 1;
      }
    }
    return { points, gapGain, corn, feathers };
  }
}
