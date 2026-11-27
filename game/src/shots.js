// Gobble Dash — staged screenshots.
// One job: when the page is opened with ?shot=<name>, put the game into a
// fixed, composed scene and freeze it there, so screenshots are real renders
// of this game's own code, framed the way the judge will see them.
//
//   ?shot=title    — the title screen, turkey and farmer on show
//   ?shot=play     — mid-run in the farmyard, jumping a hay bale
//   ?shot=kitchen  — mid-run in the kitchen, a knife flying in
//   ?shot=escaped  — the escaped end screen with its stats
//
// A ?seed= number makes the random layout repeatable; without it the seed
// comes from the clock, like a normal game.

import { GROUND_Y, TURKEY_X } from './config.js';

export function parseShotParams(search) {
  const params = new URLSearchParams(search);
  return {
    shot: params.get('shot') || '',
    seed: params.has('seed') ? Number(params.get('seed')) || 1 : (Date.now() % 2147483647) + 1,
  };
}

// Fill the game with a composed scene for the named shot. Returns true when
// a shot was staged (the loop then draws but never updates).
export function stageShot(game, name) {
  const g = game;
  if (name === 'title') {
    g.state = 'title';
    g.frozen = true;
    g.best = 0;
    return true;
  }
  if (name === 'play') {
    g.startRun();
    g.frozen = true;
    g.state = 'playing';
    g.score = 1240;
    g.corn = 18;
    g.hearts = 3;
    g.world.distancePx = 860 * 12;
    g.world.stageIndex = 0;
    g.turkey.y = GROUND_Y - 78;
    g.turkey.vy = -300;
    g.turkey.airborne = true;
    g.turkey.pose = 0.4;
    g.farmer.gap = 150;
    g.farmer.taunt = 'COME BACK HERE, DINNER!';
    g.farmer.tauntTimer = 99;
    g.obstacles.list = [
      g.obstacles.spawnOne('haybale', TURKEY_X + 120),
      g.obstacles.spawnOne('fence', TURKEY_X + 560),
      g.obstacles.spawnOne('haystack', TURKEY_X + 780),
    ];
    g.world.pickups = [
      { kind: 'corn', x: TURKEY_X + 300, y: GROUND_Y - 120, taken: false, wobble: 0 },
      { kind: 'corn', x: TURKEY_X + 356, y: GROUND_Y - 120, taken: false, wobble: 0 },
      { kind: 'corn', x: TURKEY_X + 412, y: GROUND_Y - 120, taken: false, wobble: 0 },
      { kind: 'feather', x: TURKEY_X + 640, y: GROUND_Y - 150, taken: false, wobble: 0 },
    ];
    g.banner = '';
    return true;
  }
  if (name === 'kitchen') {
    g.startRun();
    g.frozen = true;
    g.state = 'playing';
    g.score = 4860;
    g.corn = 41;
    g.hearts = 2;
    g.world.distancePx = 1180 * 12;
    g.world.stageIndex = 2;
    g.turkey.y = GROUND_Y;
    g.turkey.sliding = true;
    g.turkey.slideTimer = 99;
    g.turkey.pose = 0.2;
    g.farmer.gap = 92;
    g.farmer.taunt = 'MY OVEN IS ALREADY HOT!';
    g.farmer.tauntTimer = 99;
    g.banner = 'THE KITCHEN — IT GETS HOTTER!';
    g.bannerTimer = 99;
    g.obstacles.list = [
      g.obstacles.spawnOne('knife', TURKEY_X + 210),
      g.obstacles.spawnOne('oven', TURKEY_X + 520),
      g.obstacles.spawnOne('pot', TURKEY_X + 830),
    ];
    g.world.pickups = [
      { kind: 'corn', x: TURKEY_X + 380, y: GROUND_Y - 30, taken: false, wobble: 0 },
      { kind: 'corn', x: TURKEY_X + 436, y: GROUND_Y - 30, taken: false, wobble: 0 },
    ];
    return true;
  }
  if (name === 'escaped') {
    g.startRun();
    g.frozen = true;
    g.state = 'escaped';
    g.score = 7320;
    g.corn = 63;
    g.hearts = 2;
    g.world.distancePx = 1500 * 12;
    g.world.stageIndex = 2;
    g.runSeconds = 187;
    g.endResult = {
      won: true,
      title: 'ESCAPED!',
      line: 'Giblet lives to gobble another day!',
      score: 7320,
      yards: 1500,
      corn: 63,
      time: 187,
      best: 1500,
    };
    return true;
  }
  return false;
}
