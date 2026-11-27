// Gobble Dash — tuning, stages and palette.
// One job: every number the game balances on lives here, so tuning never
// means hunting through the physics, the art or the spawner.

export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 600;
export const TURKEY_X = 230;
export const ESCAPE_YARDS = 1500;
export const PX_PER_YARD = 12;

export const PHYSICS = {
  gravity: 2500,
  jumpVelocity: -880,
  doubleJumpVelocity: -760,
  baseSpeed: 330,
  speedPerHundredYards: 9,
  maxSpeed: 640,
  slideSeconds: 0.55,
  hideSeconds: 1.2,
};

export const FARMER = {
  startGap: 250,
  maxGap: 260,
  stumbleCost: 75,
  cornGain: 4,
  featherGain: 55,
  hideGain: 110,
  // How fast the farmer closes in on his own, per stage (px per second).
  creepPerSecond: [2.5, 4.5, 7],
};

// A stage is a stretch of the run: its own backdrop, its own dangers.
export const STAGES = [
  {
    name: 'THE FARMYARD',
    fromYard: 0,
    toYard: 500,
    sky: ['#ffd9a0', '#ff9e5e'],
    ground: '#b97a3f',
    grass: '#7fae4c',
    // Obstacle kinds this stage may throw, with a weight each.
    spawnTable: [
      ['haybale', 5],
      ['fence', 4],
      ['puddle', 2],
      ['haystack', 1],
    ],
    gapMin: 300,
    gapMax: 560,
  },
  {
    name: 'THE PUMPKIN PATCH',
    fromYard: 500,
    toYard: 1000,
    sky: ['#ffb36b', '#e56b2e'],
    ground: '#8a5a2b',
    grass: '#c98a2e',
    spawnTable: [
      ['pumpkin', 5],
      ['haybale', 3],
      ['fence', 3],
      ['roller', 2],
      ['haystack', 1],
    ],
    gapMin: 270,
    gapMax: 500,
  },
  {
    name: 'THE KITCHEN',
    fromYard: 1000,
    toYard: 1500,
    sky: ['#ffe3b3', '#d98a4a'],
    ground: '#9c6b4f',
    grass: '#cbb59a',
    spawnTable: [
      ['oven', 4],
      ['knife', 4],
      ['rollingpin', 3],
      ['pot', 2],
    ],
    gapMin: 250,
    gapMax: 460,
  },
];

// Every obstacle kind: its size, how it hurts, and how the player beats it.
// hitTop/hitH is the collision band measured up from the ground: slide-only
// dangers hang in the air (a standing turkey hits them, a sliding one ducks
// under), jump dangers sit on the ground.
export const OBSTACLES = {
  haybale: { w: 78, h: 74, kind: 'jump', hitTop: 74, hitH: 74, label: 'HAY BALE' },
  fence: { w: 86, h: 100, kind: 'slide', hitTop: 100, hitH: 60, label: 'WASHING LINE' },
  puddle: { w: 110, h: 16, kind: 'slow', hitTop: 16, hitH: 16, label: 'MUD PUDDLE' },
  pumpkin: { w: 72, h: 64, kind: 'jump', hitTop: 64, hitH: 64, label: 'PUMPKIN' },
  roller: { w: 66, h: 66, kind: 'jump', hitTop: 66, hitH: 66, label: 'ROLLING PUMPKIN', moves: true },
  haystack: { w: 120, h: 130, kind: 'hide', hitTop: 130, hitH: 130, label: 'HAYSTACK' },
  oven: { w: 110, h: 120, kind: 'jump', hitTop: 120, hitH: 120, label: 'HOT OVEN' },
  knife: { w: 96, h: 40, kind: 'slide', hitTop: 96, hitH: 40, label: 'CARVING KNIFE', flies: true },
  rollingpin: { w: 84, h: 30, kind: 'jump', hitTop: 30, hitH: 30, label: 'ROLLING PIN', moves: true },
  pot: { w: 84, h: 70, kind: 'jump', hitTop: 70, hitH: 70, label: 'BOILING POT' },
};

export const PALETTE = {
  ink: '#3a2415',
  cream: '#fff3d6',
  hudPanel: 'rgba(58, 36, 21, 0.82)',
  gold: '#ffc93c',
  red: '#d9382b',
  green: '#5da244',
};

export const SCORE = {
  corn: 10,
  feather: 50,
  yard: 1,
  stageBonus: 250,
  hideBonus: 25,
};
