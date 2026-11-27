// Gobble Dash — all the pictures, drawn in code with the canvas.
// One job: turn game objects into shapes a player reads at a glance — the
// turkey, the farmer, every obstacle, and the three stages' scenery.
// Nothing here is loaded from a file; every pixel is drawn by these functions.

import { GROUND_Y, VIEW } from './config.js';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

// Giblet the turkey, facing right. `pose` picks the run frame (0..2),
// `air` true while jumping, `sliding` true while ducking low.
export function drawTurkey(ctx, x, y, scale, pose, air, sliding) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const bob = air ? 0 : Math.sin(pose * Math.PI * 2) * 2;
  // Tail fan: five brown feathers fanned behind.
  ctx.fillStyle = '#6b3f1d';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(-0.5 + (i + 2) * 0.28);
    ctx.beginPath();
    ctx.ellipse(-26, -16 - bob, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(-26, -30 - bob, 4, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6b3f1d';
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#7a4a22';
  ellipse(ctx, 0, -22 - bob, 26, 24);
  ctx.fillStyle = '#a06a35';
  ellipse(ctx, 4, -18 - bob, 20, 17);
  // Wing.
  ctx.fillStyle = '#5d3418';
  ctx.save();
  ctx.translate(-4, -24 - bob);
  ctx.rotate(air ? -0.5 : Math.sin(pose * Math.PI * 2) * 0.25);
  ellipse(ctx, 0, 0, 16, 9);
  ctx.restore();
  if (!sliding) {
    // Head and neck, up high.
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(14, -52 - bob, 10, 26);
    ctx.fillStyle = '#c98a5e';
    circle(ctx, 20, -56 - bob, 13);
    // Beak.
    ctx.fillStyle = '#ff8c1a';
    ctx.beginPath();
    ctx.moveTo(30, -58 - bob);
    ctx.lineTo(46, -53 - bob);
    ctx.lineTo(30, -48 - bob);
    ctx.closePath();
    ctx.fill();
    // Wattle.
    ctx.fillStyle = '#d9382b';
    ctx.beginPath();
    ctx.ellipse(28, -44 - bob, 4, 8, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Eye.
    ctx.fillStyle = '#fff';
    circle(ctx, 24, -60 - bob, 4);
    ctx.fillStyle = '#1a1a1a';
    circle(ctx, 25, -60 - bob, 2);
    // Red head cap.
    ctx.fillStyle = '#d9382b';
    ctx.beginPath();
    ctx.arc(20, -62 - bob, 8, Math.PI, 0);
    ctx.fill();
  } else {
    // Sliding: head tucked low, beak forward.
    ctx.fillStyle = '#c98a5e';
    circle(ctx, 26, -30 - bob, 11);
    ctx.fillStyle = '#ff8c1a';
    ctx.beginPath();
    ctx.moveTo(34, -32 - bob);
    ctx.lineTo(48, -28 - bob);
    ctx.lineTo(34, -24 - bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    circle(ctx, 29, -34 - bob, 3.5);
    ctx.fillStyle = '#1a1a1a';
    circle(ctx, 30, -34 - bob, 1.8);
  }
  // Legs, pumping when running.
  ctx.strokeStyle = '#ff8c1a';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const legSwing = air ? 0.5 : Math.sin(pose * Math.PI * 2) * 0.6;
  ctx.beginPath();
  ctx.moveTo(-8, -2);
  ctx.lineTo(-8 + Math.sin(legSwing) * 12, 0);
  ctx.moveTo(8, -2);
  ctx.lineTo(8 - Math.sin(legSwing) * 12, 0);
  ctx.stroke();
  ctx.restore();
}

// Farmer Barnaby Brine, chasing from the left with his pitchfork.
export function drawFarmer(ctx, x, y, scale, pose, angry) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const bob = Math.sin(pose * Math.PI * 2) * 2;
  const legSwing = Math.sin(pose * Math.PI * 2) * 0.7;
  // Legs: blue overalls.
  ctx.strokeStyle = '#2b4d8f';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -52);
  ctx.lineTo(-6 + Math.sin(legSwing) * 16, 0);
  ctx.moveTo(8, -52);
  ctx.lineTo(8 - Math.sin(legSwing) * 16, 0);
  ctx.stroke();
  // Body: red shirt, overall straps.
  ctx.fillStyle = '#c0392b';
  roundRect(ctx, -18, -104 - bob, 40, 56, 10);
  ctx.fillStyle = '#2b4d8f';
  ctx.fillRect(-14, -104 - bob, 8, 56);
  ctx.fillRect(8, -104 - bob, 8, 56);
  // Arms pumping, one gripping the pitchfork.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(16, -96 - bob);
  ctx.lineTo(34, -78 - bob + Math.sin(legSwing) * 6);
  ctx.moveTo(-16, -96 - bob);
  ctx.lineTo(-30, -80 - bob - Math.sin(legSwing) * 6);
  ctx.stroke();
  // Pitchfork held high.
  ctx.save();
  ctx.translate(36, -84 - bob);
  ctx.rotate(0.5);
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -64);
  ctx.stroke();
  ctx.strokeStyle = '#d9d9d9';
  ctx.lineWidth = 3;
  for (const dx of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.moveTo(dx, -64);
    ctx.lineTo(dx, -82);
    ctx.stroke();
  }
  ctx.restore();
  // Head, beard and straw hat.
  ctx.fillStyle = '#f0c08a';
  circle(ctx, 2, -122 - bob, 17);
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.ellipse(2, -108 - bob, 14, 10, 0, 0, Math.PI);
  ctx.fill();
  // Angry brows.
  ctx.strokeStyle = '#3a2415';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-8, -130 - bob);
  ctx.lineTo(0, -126 - bob);
  ctx.moveTo(12, -130 - bob);
  ctx.lineTo(4, -126 - bob);
  ctx.stroke();
  ctx.fillStyle = '#1a1a1a';
  circle(ctx, -4, -124 - bob, 2);
  circle(ctx, 8, -124 - bob, 2);
  // Straw hat.
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.ellipse(2, -134 - bob, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2, -140 - bob, 14, 10, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-12, -138 - bob, 28, 5);
  if (angry) {
    ctx.fillStyle = '#d9382b';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 34, -150 - bob);
  }
  ctx.restore();
}

export function drawHayBale(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = '#d9a441';
  roundRect(ctx, x, y, w, h, 12);
  ctx.strokeStyle = '#a67c2e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 10);
  ctx.lineTo(x + w - 8, y + 10);
  ctx.moveTo(x + 8, y + h - 10);
  ctx.lineTo(x + w - 8, y + h - 10);
  ctx.moveTo(x + w / 2, y + 4);
  ctx.lineTo(x + w / 2, y + h - 4);
  ctx.stroke();
  ctx.fillStyle = '#c08a2e';
  for (let i = 0; i < 6; i += 1) {
    ctx.fillRect(x + 10 + i * 11, y + h - 22, 3, 12);
  }
  ctx.restore();
}

export function drawFence(ctx, x, y, w, h) {
  // A washing line with a sheet hanging down to knee height: slide under it.
  // y is the top of the line (100 above the ground); the sheet ends at y + 60.
  ctx.save();
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x, y, 8, h);
  ctx.fillRect(x + w - 8, y, 8, h);
  ctx.strokeStyle = '#5d3418';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y + 4);
  ctx.lineTo(x + w, y + 4);
  ctx.stroke();
  // The hanging sheet.
  ctx.fillStyle = '#fff3d6';
  ctx.fillRect(x + 10, y + 4, w - 20, 56);
  ctx.fillStyle = '#e56b6b';
  for (let i = 0; i < 3; i += 1) {
    ctx.fillRect(x + 16 + i * 22, y + 12, 12, 12);
  }
  ctx.strokeStyle = '#d9c49a';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 10, y + 4, w - 20, 56);
  ctx.fillStyle = '#c0392b';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SLIDE!', x + w / 2, y - 8);
  ctx.restore();
}

export function drawPuddle(ctx, x, y, w) {
  ctx.save();
  ctx.fillStyle = '#6b4a2f';
  ellipse(ctx, x + w / 2, y + 8, w / 2, 8);
  ctx.fillStyle = '#8a6a4f';
  ellipse(ctx, x + w / 2, y + 6, w / 2 - 10, 5);
  ctx.restore();
}

export function drawPumpkin(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = '#e56b1e';
  ellipse(ctx, x + w / 2, y + h / 2, w / 2, h / 2);
  ctx.fillStyle = '#d1541a';
  ellipse(ctx, x + w / 2 - 14, y + h / 2, 8, h / 2 - 6);
  ellipse(ctx, x + w / 2 + 14, y + h / 2, 8, h / 2 - 6);
  ctx.strokeStyle = '#5da244';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 4);
  ctx.quadraticCurveTo(x + w / 2 + 8, y - 8, x + w / 2 + 16, y - 6);
  ctx.stroke();
  ctx.restore();
}

export function drawHaystack(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.quadraticCurveTo(x + w / 2, y - 20, x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b8933f';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i += 1) {
    const px = x + 12 + i * ((w - 24) / 6);
    ctx.beginPath();
    ctx.moveTo(px, y + h - 8);
    ctx.quadraticCurveTo(px + 6, y + h / 2, px, y + 14);
    ctx.stroke();
  }
  ctx.fillStyle = '#3a2415';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIDE!', x + w / 2, y - 10);
  ctx.restore();
}

export function drawOven(ctx, x, y, w, h, time) {
  ctx.save();
  const glow = 0.5 + Math.sin(time * 6) * 0.3;
  ctx.fillStyle = '#4a4a52';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fillStyle = `rgba(255, 110, 20, ${glow})`;
  roundRect(ctx, x + 12, y + 18, w - 24, h - 50, 6);
  ctx.fillStyle = '#2b2b30';
  roundRect(ctx, x + 18, y + 24, w - 36, h - 62, 4);
  // Flames licking out of the door.
  ctx.fillStyle = '#ff9e1b';
  for (let i = 0; i < 3; i += 1) {
    const fx = x + 26 + i * 28;
    const fh = 18 + Math.sin(time * 9 + i * 2) * 8;
    ctx.beginPath();
    ctx.moveTo(fx, y + h - 34);
    ctx.quadraticCurveTo(fx + 8, y + h - 34 - fh, fx + 16, y + h - 34);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#d9d9d9';
  ctx.fillRect(x + w / 2 - 4, y + h - 16, 8, 8);
  ctx.fillStyle = '#ff3b1f';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', x + w / 2, y - 8);
  ctx.restore();
}

export function drawKnife(ctx, x, y, w, h) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(-0.12);
  // Blade.
  ctx.fillStyle = '#e8ecf0';
  ctx.beginPath();
  ctx.moveTo(-w / 2, -8);
  ctx.lineTo(w / 2 - 18, -8);
  ctx.lineTo(w / 2, 0);
  ctx.lineTo(w / 2 - 18, 8);
  ctx.lineTo(-w / 2, 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9aa4ae';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Handle.
  ctx.fillStyle = '#3a2415';
  roundRect(ctx, -w / 2 - 26, -7, 28, 14, 6);
  ctx.fillStyle = '#d9d9d9';
  circle(ctx, -w / 2 - 2, 0, 3);
  ctx.restore();
}

export function drawRollingPin(ctx, x, y, w, h, spin) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(spin);
  ctx.fillStyle = '#d9b48a';
  roundRect(ctx, -w / 2, -h / 2, w, h, h / 2);
  ctx.fillStyle = '#8a5a2b';
  roundRect(ctx, -w / 2 - 12, -4, 12, 8, 4);
  roundRect(ctx, w / 2, -4, 12, 8, 4);
  ctx.restore();
}

export function drawPot(ctx, x, y, w, h, time) {
  ctx.save();
  ctx.fillStyle = '#5a5a62';
  roundRect(ctx, x, y + 14, w, h - 14, 10);
  ctx.fillStyle = '#2b2b30';
  ellipse(ctx, x + w / 2, y + 16, w / 2, 8);
  // Bubbling boil.
  ctx.fillStyle = '#ff9e1b';
  for (let i = 0; i < 3; i += 1) {
    const bx = x + 16 + i * 26;
    const br = 4 + Math.sin(time * 7 + i * 2.4) * 2.5;
    circle(ctx, bx, y + 12, Math.max(2, br));
  }
  ctx.fillStyle = '#d9382b';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BOILING!', x + w / 2, y - 8);
  ctx.restore();
}

export function drawCorn(ctx, x, y, bob) {
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = '#ffc93c';
  ellipse(ctx, 0, 0, 9, 15);
  ctx.strokeStyle = '#d9a41e';
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 5, -12);
    ctx.lineTo(i * 5, 12);
    ctx.stroke();
  }
  ctx.fillStyle = '#5da244';
  ctx.beginPath();
  ctx.moveTo(-8, 10);
  ctx.quadraticCurveTo(-16, 22, -6, 24);
  ctx.moveTo(8, 10);
  ctx.quadraticCurveTo(16, 22, 6, 24);
  ctx.fill();
  ctx.restore();
}

export function drawFeather(ctx, x, y, bob, time) {
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(Math.sin(time * 3) * 0.2);
  ctx.fillStyle = '#ffc93c';
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff8c1a';
  ctx.beginPath();
  ctx.ellipse(0, -6, 4, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b8933f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(0, 18);
  ctx.stroke();
  ctx.restore();
}

// The scenery behind the run, per stage: sky gradient, sun, barn or kitchen
// window, fence posts, pumpkins and corn stalks scrolling past.
export function drawBackdrop(ctx, stage, scroll, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, stage.sky[0]);
  grad.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
  // Sun.
  ctx.fillStyle = '#fff3d6';
  circle(ctx, 1080, 110, 46);
  ctx.fillStyle = '#ffe9a8';
  circle(ctx, 1080, 110, 34);
  // Far clouds.
  ctx.fillStyle = 'rgba(255, 243, 214, 0.85)';
  const cloudX = ((200 - scroll * 0.08) % 1500 + 1500) % 1500 - 120;
  ellipse(ctx, cloudX, 90, 70, 20);
  ellipse(ctx, cloudX + 50, 78, 55, 18);
  ellipse(ctx, cloudX + 900, 150, 80, 22);
  if (stage.name === 'THE KITCHEN') {
    drawKitchenWall(ctx, scroll, time);
  } else {
    drawFarmBackdrop(ctx, stage, scroll);
  }
  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, VIEW.width, 14);
  // Dirt speckles scrolling with the world.
  ctx.fillStyle = 'rgba(58, 36, 21, 0.25)';
  for (let i = 0; i < 24; i += 1) {
    const sx = ((i * 173 - scroll) % 1400 + 1400) % 1400 - 60;
    ctx.fillRect(sx, GROUND_Y + 34 + (i % 5) * 16, 10, 4);
  }
}

function drawFarmBackdrop(ctx, stage, scroll) {
  // Barn, far away.
  const barnX = ((420 - scroll * 0.3) % 1600 + 1600) % 1600 + 226 - 260;
  ctx.fillStyle = '#a83226';
  ctx.fillRect(barnX, 340, 260, 260);
  ctx.fillStyle = '#7a241b';
  ctx.beginPath();
  ctx.moveTo(barnX - 20, 340);
  ctx.lineTo(barnX + 130, 250);
  ctx.lineTo(barnX + 280, 340);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.fillRect(barnX + 100, 470, 60, 130);
  ctx.strokeStyle = '#7a241b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(barnX + 100, 470);
  ctx.lineTo(barnX + 160, 600);
  ctx.moveTo(barnX + 160, 470);
  ctx.lineTo(barnX + 100, 600);
  ctx.stroke();
  // Fence posts.
  ctx.fillStyle = '#8a5a2b';
  for (let i = 0; i < 14; i += 1) {
    const px = ((i * 130 - scroll * 0.6) % 1560 + 1560) % 1560 - 80;
    ctx.fillRect(px, 540, 10, 60);
  }
  ctx.fillRect(0, 552, VIEW.width, 8);
  // Pumpkins and corn stalks near the ground.
  for (let i = 0; i < 8; i += 1) {
    const px = ((i * 317 - scroll * 0.85) % 1500 + 1500) % 1500 - 100;
    if (stage.name === 'THE PUMPKIN PATCH' || i % 2 === 0) {
      drawPumpkin(ctx, px, 556, 44, 38);
    }
    if (stage.name !== 'THE PUMPKIN PATCH' && i % 3 === 0) {
      ctx.strokeStyle = '#5da244';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(px + 60, 600);
      ctx.lineTo(px + 60, 520);
      ctx.moveTo(px + 60, 560);
      ctx.lineTo(px + 40, 540);
      ctx.moveTo(px + 60, 550);
      ctx.lineTo(px + 80, 530);
      ctx.stroke();
    }
  }
}

function drawKitchenWall(ctx, scroll, time) {
  // Tiled kitchen wall with a big window showing the farm outside.
  ctx.fillStyle = '#f2e3c8';
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
  ctx.strokeStyle = '#d9c49a';
  ctx.lineWidth = 2;
  for (let ty = 0; ty < GROUND_Y; ty += 60) {
    ctx.beginPath();
    ctx.moveTo(0, ty);
    ctx.lineTo(VIEW.width, ty);
    ctx.stroke();
  }
  for (let tx = 0; tx < VIEW.width; tx += 80) {
    ctx.beginPath();
    ctx.moveTo(tx, 0);
    ctx.lineTo(tx, GROUND_Y);
    ctx.stroke();
  }
  // Window: the farm outside, the way out.
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(880, 90, 320, 260);
  ctx.fillStyle = '#ffd9a0';
  ctx.fillRect(896, 106, 288, 228);
  ctx.fillStyle = '#7fae4c';
  ctx.fillRect(896, 280, 288, 54);
  ctx.fillStyle = '#3a2415';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM →', 964, 168);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(1032, 106, 16, 228);
  ctx.fillRect(896, 210, 288, 16);
  // Hanging pots and a clock.
  ctx.fillStyle = '#4a4a52';
  circle(ctx, 180, 150, 34);
  circle(ctx, 300, 150, 28);
  ctx.fillStyle = '#fff3d6';
  circle(ctx, 560, 130, 40);
  ctx.strokeStyle = '#3a2415';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(560, 130);
  ctx.lineTo(560, 104);
  ctx.moveTo(560, 130);
  ctx.lineTo(578, 138);
  ctx.stroke();
}
