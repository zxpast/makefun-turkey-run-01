// Gobble Dash — the game itself: state, physics, collisions, scoring.
// One job: run the loop. It owns the turkey, asks the world, the obstacle
// field and the farmer what happened this frame, and tells the art and the
// HUD what to draw. Everything else is a helper it calls.

import {
  ESCAPE_YARDS,
  FARMER,
  GROUND_Y,
  PALETTE,
  PHYSICS,
  PX_PER_YARD,
  SCORE,
  TURKEY_X,
  VIEW,
} from './config.js';
import { makeRng } from './random.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { World } from './world.js';
import { ObstacleField } from './obstacles.js';
import { Farmer } from './farmer.js';
import {
  drawBackdrop,
  drawCorn,
  drawFarmer,
  drawFeather,
  drawFence,
  drawHayBale,
  drawHaystack,
  drawKnife,
  drawOven,
  drawPot,
  drawPuddle,
  drawPumpkin,
  drawRollingPin,
  drawTurkey,
} from './art.js';
import { drawEnd, drawHud, drawPaused, drawTitle } from './hud.js';
import { parseShotParams, stageShot } from './shots.js';

const BEST_KEY = 'gobble-dash-best-yards';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = new Input(canvas);
    this.sound = new SoundBank();
    this.state = 'title';
    this.frozen = false;
    this.time = 0;
    this.last = 0;
    this.best = this.loadBest();
    this.resetRun();
    const { shot, seed } = parseShotParams(window.location.search);
    this.rng = makeRng(seed);
    this.world = new World(this.rng);
    this.obstacles = new ObstacleField(this.rng);
    this.farmer = new Farmer(this.rng);
    if (shot) stageShot(this, shot);
    window.GOBBLE = this;
  }

  loadBest() {
    try {
      return Number(window.localStorage.getItem(BEST_KEY)) || 0;
    } catch {
      return 0;
    }
  }

  saveBest() {
    try {
      window.localStorage.setItem(BEST_KEY, String(this.best));
    } catch {
      // No storage available: the best is forgotten, the game still runs.
    }
  }

  resetRun() {
    this.turkey = {
      x: TURKEY_X,
      y: GROUND_Y,
      vy: 0,
      jumps: 0,
      airborne: false,
      sliding: false,
      slideTimer: 0,
      pose: 0,
      hidden: false,
      hideTimer: 0,
      slowTimer: 0,
      invulnTimer: 0,
    };
    this.score = 0;
    this.scoreFrac = 0;
    this.corn = 0;
    this.hearts = 3;
    this.runSeconds = 0;
    this.banner = '';
    this.bannerTimer = 0;
    this.endResult = null;
    if (this.world) this.world.reset();
    if (this.obstacles) this.obstacles.reset();
    if (this.farmer) this.farmer.reset(FARMER.startGap);
  }

  startRun() {
    this.resetRun();
    this.state = 'playing';
    this.sound.unlock();
    this.sound.resume();
    this.sound.startMusic();
    this.sound.gobble();
    this.showBanner('RUN, GIBLET, RUN!');
  }

  showBanner(text, seconds = 2) {
    this.banner = text;
    this.bannerTimer = seconds;
  }

  speed() {
    const base = Math.min(
      PHYSICS.baseSpeed + (this.world.yards / 100) * PHYSICS.speedPerHundredYards,
      PHYSICS.maxSpeed,
    );
    return this.turkey.slowTimer > 0 ? base * 0.55 : base;
  }

  jump() {
    const t = this.turkey;
    if (t.hidden) return;
    if (!t.airborne) {
      t.vy = PHYSICS.jumpVelocity;
      t.airborne = true;
      t.jumps = 1;
      t.sliding = false;
      this.sound.jump();
    } else if (t.jumps < 2) {
      t.vy = PHYSICS.doubleJumpVelocity;
      t.jumps = 2;
      this.sound.doubleJump();
    }
  }

  slide() {
    const t = this.turkey;
    if (t.airborne || t.hidden) return;
    t.sliding = true;
    t.slideTimer = PHYSICS.slideSeconds;
    this.sound.slide();
  }

  stumble(obstacle) {
    const t = this.turkey;
    if (t.invulnTimer > 0 || t.hidden) return;
    this.hearts -= 1;
    this.farmer.stumble(FARMER.stumbleCost);
    t.invulnTimer = 0.9;
    this.sound.stumble();
    this.showBanner(`OUCH! ${obstacle.def.label} — THE FARMER GAINS!`, 1.6);
    if (this.hearts <= 0) this.endRun(false, 'CAUGHT!');
  }

  hideInHaystack() {
    const t = this.turkey;
    t.hidden = true;
    t.hideTimer = PHYSICS.hideSeconds;
    this.farmer.search();
    this.score += SCORE.hideBonus;
    this.sound.hide();
    this.showBanner('HIDDEN IN THE HAY! THE FARMER LOST YOU!', 1.8);
  }

  endRun(won, title) {
    this.state = won ? 'escaped' : 'caught';
    this.sound.stopMusic();
    if (won) this.sound.escaped();
    else this.sound.caught();
    const yards = this.world.yards;
    if (yards > this.best) {
      this.best = yards;
      this.saveBest();
    }
    this.endResult = {
      won,
      title,
      line: won
        ? 'Giblet lives to gobble another day!'
        : 'Farmer Barnaby got his Thanksgiving dinner...',
      score: this.score,
      yards,
      corn: this.corn,
      time: Math.round(this.runSeconds),
      best: this.best,
    };
  }

  update(dt) {
    this.time += dt;
    if (this.state === 'title') {
      if (this.input.takeStart()) this.startRun();
      return;
    }
    if (this.state === 'caught' || this.state === 'escaped') {
      if (this.input.takeRestart()) this.startRun();
      return;
    }
    if (this.input.takePause()) {
      this.state = this.state === 'paused' ? 'playing' : 'paused';
      if (this.state === 'paused') this.sound.stopMusic();
      else this.sound.startMusic();
      return;
    }
    if (this.state === 'paused') return;
    if (this.input.takeMute()) this.sound.toggleMute();
    // A restart pressed mid-run means nothing: drain it so it cannot leak
    // into the next end screen and restart a game nobody asked to restart.
    this.input.takeRestart();
    this.input.takeStart();

    const t = this.turkey;
    const speed = this.speed();
    this.runSeconds += dt;

    if (this.input.takeJump()) this.jump();
    if (this.input.takeSlide()) this.slide();

    // Timers.
    t.slideTimer -= dt;
    if (t.slideTimer <= 0) t.sliding = false;
    t.hideTimer -= dt;
    if (t.hideTimer <= 0) t.hidden = false;
    t.slowTimer -= dt;
    t.invulnTimer -= dt;
    this.bannerTimer -= dt;
    if (this.bannerTimer <= 0) this.banner = '';

    // Vertical physics.
    if (t.airborne) {
      t.vy += PHYSICS.gravity * dt;
      t.y += t.vy * dt;
      if (t.y >= GROUND_Y) {
        t.y = GROUND_Y;
        t.vy = 0;
        t.airborne = false;
        t.jumps = 0;
      }
    }
    t.pose += dt * (speed / 55);

    // The world moves: stages, pickups, obstacles, the farmer.
    const stageNews = this.world.update(dt, speed);
    if (stageNews.stageUp) {
      this.score += SCORE.stageBonus;
      this.sound.stageClear();
      this.showBanner(this.world.stageAnnounce, 2.6);
    }
    this.world.maybeSpawnPickup();
    this.world.updatePickups(dt, speed, this.time);
    this.obstacles.maybeSpawn(this.world.stage, this.world.distancePx);
    this.obstacles.update(dt, speed, this.time);

    // A flying knife announces itself before it arrives.
    const knife = this.obstacles.list.find(
      (o) => o.kind === 'knife' && o.x > VIEW.width - 60 && o.x < VIEW.width + 200,
    );
    if (knife && !knife.warned) {
      knife.warned = true;
      this.sound.knifeWhistle();
      this.showBanner('CARVING KNIFE! SLIDE!', 1.2);
    }

    const box = this.obstacles.turkeyBox(t);
    const pickup = this.world.collect(box);
    if (pickup.points > 0) {
      this.score += pickup.points;
      this.corn += pickup.corn;
      this.farmer.gain(pickup.gapGain);
      if (pickup.feathers > 0) this.sound.collectFeather();
      else this.sound.collectCorn();
    }

    const hit = this.obstacles.collide(t);
    if (hit) {
      if (hit.result === 'stumble') this.stumble(hit.obstacle);
      else if (hit.result === 'slow') {
        t.slowTimer = 0.8;
        this.showBanner('MUD PUDDLE! SLOWED DOWN!', 1.2);
      } else if (hit.result === 'hide') this.hideInHaystack();
    }

    // Score ticks up with every yard run (fractional part carried over, so
    // slow frames still count instead of flooring to zero each frame).
    this.scoreFrac += (speed * dt) / PX_PER_YARD;
    const wholeYards = Math.floor(this.scoreFrac);
    if (wholeYards > 0) {
      this.score += wholeYards * SCORE.yard;
      this.scoreFrac -= wholeYards;
    }

    if (!t.hidden) this.farmer.update(dt, this.world.stageIndex, speed, TURKEY_X);
    if (this.farmer.caught()) {
      this.endRun(false, 'CAUGHT!');
      return;
    }
    if (this.world.escaped) {
      this.endRun(true, 'ESCAPED!');
    }
  }

  frame(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000 || 0.016);
    this.last = now;
    if (!this.frozen) this.update(dt);
    this.draw();
    window.requestAnimationFrame((t) => this.frame(t));
  }

  start() {
    window.requestAnimationFrame((t) => {
      this.last = t;
      this.frame(t);
    });
  }

  drawObstacle(ctx, o) {
    const { x, y } = o;
    const { w, h } = o.def;
    switch (o.kind) {
      case 'haybale':
        drawHayBale(ctx, x, y, w, h);
        break;
      case 'fence':
        drawFence(ctx, x, y, w, h);
        break;
      case 'puddle':
        drawPuddle(ctx, x, y, w);
        break;
      case 'pumpkin':
      case 'roller':
        drawPumpkin(ctx, x, y, w, h);
        break;
      case 'haystack':
        drawHaystack(ctx, x, y, w, h);
        break;
      case 'oven':
        drawOven(ctx, x, y, w, h, this.time);
        break;
      case 'knife':
        drawKnife(ctx, x, y, w, h);
        break;
      case 'rollingpin':
        drawRollingPin(ctx, x, y, w, h, o.spin);
        break;
      case 'pot':
        drawPot(ctx, x, y, w, h, this.time);
        break;
      default:
        break;
    }
  }

  draw() {
    const ctx = this.ctx;
    const t = this.turkey;
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    drawBackdrop(ctx, this.world.stage, this.world.distancePx, this.time);

    // Pickups.
    for (const p of this.world.pickups) {
      const bob = Math.sin(this.time * 4 + p.wobble) * 5;
      if (p.kind === 'corn') drawCorn(ctx, p.x, p.y, bob);
      else drawFeather(ctx, p.x, p.y, bob, this.time);
    }

    // Obstacles, the farmer, then the turkey on top.
    for (const o of this.obstacles.list) this.drawObstacle(ctx, o);

    const farmerX = this.farmer.x(TURKEY_X);
    if (this.state !== 'title') {
      drawFarmer(ctx, farmerX, GROUND_Y, 1, this.farmer.pose, this.farmer.angry);
    }

    const blink = t.invulnTimer > 0 && Math.floor(this.time * 12) % 2 === 0;
    if (this.state !== 'title' && !blink) {
      if (t.hidden) {
        // Crouched inside a hay mound: only the tail feathers show.
        drawHaystack(ctx, t.x - 46, GROUND_Y - 60, 92, 60);
        drawTurkey(ctx, t.x, t.y, 0.55, t.pose, false, true);
      } else {
        drawTurkey(ctx, t.x, t.y, 1, t.pose, t.airborne, t.sliding);
      }
    }

    if (this.state === 'title') {
      // The stars of the show, posing at the edges so the title text stays clear.
      drawTurkey(ctx, 180, GROUND_Y, 1.15, 0.5, false, false);
      drawFarmer(ctx, 1100, GROUND_Y, 1.15, 0.2, true);
      drawTitle(ctx, this.best);
    } else if (this.state === 'playing' || this.state === 'paused') {
      drawHud(ctx, {
        score: this.score,
        hearts: this.hearts,
        yardsLeft: this.world.yardsLeft,
        stageName: this.world.stage.name,
        farmerGap: this.farmer.gap,
        farmerClose: this.farmer.gap < 110,
        speed: this.speed(),
        corn: this.corn,
        banner: this.banner,
        bannerTimer: this.bannerTimer,
        taunt: this.farmer.taunt,
      });
      if (this.state === 'paused') drawPaused(ctx);
    } else if (this.endResult) {
      drawHud(ctx, {
        score: this.score,
        hearts: this.hearts,
        yardsLeft: this.world.yardsLeft,
        stageName: this.world.stage.name,
        farmerGap: this.farmer.gap,
        farmerClose: this.farmer.gap < 110,
        speed: 0,
        corn: this.corn,
        banner: '',
        bannerTimer: 0,
        taunt: '',
      });
      drawEnd(ctx, this.endResult);
    }

    // A quiet credit line, always on screen.
    ctx.fillStyle = 'rgba(58, 36, 21, 0.6)';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('GOBBLE DASH — an original Thanksgiving escape', VIEW.width - 12, VIEW.height - 10);
    ctx.textAlign = 'left';
  }
}
