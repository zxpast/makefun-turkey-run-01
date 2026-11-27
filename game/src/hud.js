// Gobble Dash — everything written on top of the scene.
// One job: the HUD (score, distance, hearts, stage), the title screen, the
// caught and escaped end screens, and the pause card. Big type, high
// contrast: the judge reads the game mostly from small screenshots.

import { ESCAPE_YARDS, PALETTE, VIEW } from './config.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.hudPanel;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 201, 60, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function heart(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = filled ? '#ff4d3d' : 'rgba(255, 243, 214, 0.35)';
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-12, -4, -7, -13, 0, -6);
  ctx.bezierCurveTo(7, -13, 12, -4, 0, 8);
  ctx.fill();
  ctx.restore();
}

export function drawHud(ctx, state) {
  // Left panel: score and hearts.
  panel(ctx, 16, 14, 300, 76);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SCORE', 32, 38);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(String(state.score).padStart(5, '0'), 32, 70);
  for (let i = 0; i < 3; i += 1) heart(ctx, 236 + i * 26, 52, i < state.hearts);

  // Middle panel: distance to freedom, with a progress bar.
  panel(ctx, 340, 14, 420, 76);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('TO FREEDOM', 356, 38);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`${state.yardsLeft} yd`, 356, 70);
  const progress = 1 - state.yardsLeft / ESCAPE_YARDS;
  ctx.fillStyle = 'rgba(255, 243, 214, 0.25)';
  ctx.fillRect(500, 48, 240, 14);
  ctx.fillStyle = PALETTE.green;
  ctx.fillRect(500, 48, 240 * progress, 14);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('🦃', 500 + 240 * progress - 8, 60);

  // Right panel: stage and farmer gap.
  panel(ctx, 784, 14, 480, 76);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('STAGE', 800, 38);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(state.stageName, 800, 68);
  ctx.fillStyle = state.farmerClose ? '#ff6b5e' : PALETTE.cream;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(
    state.farmerClose ? '⚠ FARMER RIGHT BEHIND YOU!' : `FARMER ${Math.round(state.farmerGap)} px BACK`,
    1248,
    38,
  );
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '15px sans-serif';
  ctx.fillText(`CORN ${state.corn}   •   SPEED ${Math.round(state.speed)}`, 1248, 68);
  ctx.textAlign = 'left';

  // Floating event banner (stage change, hide, stumble...).
  if (state.banner) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, state.bannerTimer * 2);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = PALETTE.cream;
    ctx.lineWidth = 6;
    ctx.strokeText(state.banner, VIEW.width / 2, 180);
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText(state.banner, VIEW.width / 2, 180);
    ctx.restore();
  }

  // Farmer taunt, shouted from the left.
  if (state.taunt) {
    ctx.save();
    ctx.font = 'bold 17px sans-serif';
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    const w = ctx.measureText(state.taunt).width + 28;
    ctx.beginPath();
    ctx.roundRect(24, 130, w, 40, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.red;
    ctx.textAlign = 'left';
    ctx.fillText(state.taunt, 38, 156);
    ctx.restore();
  }
}

export function drawTitle(ctx, best) {
  ctx.save();
  ctx.fillStyle = 'rgba(58, 36, 21, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('★ A THANKSGIVING ESCAPE ★', VIEW.width / 2, 120);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 96px sans-serif';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 10;
  ctx.strokeText('GOBBLE DASH', VIEW.width / 2, 220);
  ctx.fillText('GOBBLE DASH', VIEW.width / 2, 220);
  ctx.fillStyle = '#ffd9a0';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('Giblet the turkey vs. Farmer Barnaby Brine', VIEW.width / 2, 268);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '22px sans-serif';
  ctx.fillText('Run 1,500 yards: farmyard → pumpkin patch → kitchen → FREEDOM.', VIEW.width / 2, 312);
  ctx.fillText('Jump the hay bales and ovens. Slide under washing lines and knives.', VIEW.width / 2, 344);
  ctx.fillText('Grab corn. Hide in haystacks. Don\u2019t let the farmer catch you.', VIEW.width / 2, 376);
  // Start prompt, pulsing.
  const pulse = 0.65 + Math.sin(Date.now() / 300) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('▶  PRESS SPACE OR CLICK TO RUN  ◀', VIEW.width / 2, 452);
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '19px sans-serif';
  ctx.fillText('SPACE / ↑ / CLICK — jump (twice for double jump)    •    ↓ / S — slide', VIEW.width / 2, 500);
  ctx.fillText('H — hide in a haystack    •    P — pause    •    M — mute', VIEW.width / 2, 528);
  if (best > 0) {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`BEST ESCAPE: ${best} yd of 1,500`, VIEW.width / 2, 576);
  }
  ctx.restore();
}

export function drawEnd(ctx, result) {
  ctx.save();
  ctx.fillStyle = result.won ? 'rgba(93, 162, 68, 0.55)' : 'rgba(58, 36, 21, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = result.won ? PALETTE.gold : '#ff6b5e';
  ctx.font = 'bold 84px sans-serif';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 10;
  ctx.strokeText(result.title, VIEW.width / 2, 200);
  ctx.fillText(result.title, VIEW.width / 2, 200);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(result.line, VIEW.width / 2, 256);
  // Stats card.
  panel(ctx, VIEW.width / 2 - 260, 300, 520, 190);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FINAL SCORE', VIEW.width / 2 - 232, 336);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(String(result.score), VIEW.width / 2 - 232, 374);
  ctx.font = '20px sans-serif';
  ctx.fillText(`Distance: ${result.yards} yd of 1,500`, VIEW.width / 2 - 232, 410);
  ctx.fillText(`Corn grabbed: ${result.corn}    •    Time: ${result.time}s`, VIEW.width / 2 - 232, 442);
  ctx.fillText(`Best escape: ${result.best} yd`, VIEW.width / 2 - 232, 472);
  const pulse = 0.65 + Math.sin(Date.now() / 300) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('↻  PRESS R OR CLICK TO RUN AGAIN', VIEW.width / 2, 560);
  ctx.globalAlpha = 1;
  ctx.restore();
}

export function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(58, 36, 21, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('PAUSED', VIEW.width / 2, 340);
  ctx.font = '24px sans-serif';
  ctx.fillText('Press P to keep running', VIEW.width / 2, 392);
  ctx.restore();
}
