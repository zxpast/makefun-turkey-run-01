// Gobble Dash — Farmer Barnaby Brine, the chase behind the run.
// One job: track how far behind the turkey the farmer is, close the gap
// when Giblet stumbles, fall back when Giblet is clever, and catch the
// turkey when the gap closes. He also searches and taunts.

import { FARMER } from './config.js';
const TAUNTS = [
  'COME BACK HERE, DINNER!',
  'YOU CAN\u2019T OUTRUN THANKSGIVING!',
  'MY OVEN IS ALREADY HOT!',
  'THAT BIRD IS MINE!',
  'NO TURKEY ESCAPES BARNABY!',
  'GRAVY NEEDS A TURKEY!',
];

const SEARCH_LINES = [
  'WHERE DID THAT BIRD GO?',
  'I KNOW YOU\u2019RE IN THERE!',
  'HAYSTACKS... ALWAYS HAYSTACKS.',
];

export class Farmer {
  constructor(rng) {
    this.rng = rng;
    this.gap = 250;
    this.pose = 0;
    this.taunt = '';
    this.tauntTimer = 0;
    this.tauntCooldown = 2;
    this.angry = false;
  }

  reset(gap) {
    this.gap = gap;
    this.taunt = '';
    this.tauntTimer = 0;
    this.tauntCooldown = 2;
    this.angry = false;
  }

  // x of the farmer on screen: the turkey sits at TURKEY_X, the farmer
  // trails behind, his on-screen distance compressed so he stays visible
  // at the left edge even at the full gap.
  x(turkeyX) {
    return turkeyX - 60 - this.gap * 0.55;
  }

  update(dt, stageIndex, speed, turkeyX) {
    this.pose += dt * (speed / 60);
    // He creeps closer on his own, faster in later stages.
    this.gap -= FARMER.creepPerSecond[stageIndex] * dt;
    // But a fast turkey slowly opens the gap again, up to the max.
    if (speed > 420) this.gap += 6 * dt;
    this.gap = Math.min(this.gap, FARMER.maxGap);
    this.angry = this.gap < 110;
    this.tauntTimer -= dt;
    this.tauntCooldown -= dt;
    if (this.tauntTimer <= 0) this.taunt = '';
    if (this.tauntCooldown <= 0 && this.gap < 170) {
      this.taunt = TAUNTS[Math.floor(this.rng() * TAUNTS.length)];
      this.tauntTimer = 2.2;
      this.tauntCooldown = 6 + this.rng() * 4;
    }
  }

  stumble(cost) {
    this.gap -= cost;
  }

  gain(amount) {
    this.gap = Math.min(this.gap + amount, FARMER.maxGap);
  }

  // The turkey ducked into a haystack: the farmer stops, searches, loses him.
  search() {
    this.taunt = SEARCH_LINES[Math.floor(this.rng() * SEARCH_LINES.length)];
    this.tauntTimer = 2.4;
    this.tauntCooldown = 7;
    this.gain(110);
  }

  caught() {
    return this.gap <= 0;
  }
}
