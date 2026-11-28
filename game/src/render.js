// Everything the eye sees, painted on one canvas in flat autumn colours:
// a farmyard that turns into the kitchen as the run goes on, then the
// forest when the turkey gets away. No images, no fonts from the network.
import { ESCAPE_DISTANCE, LANE_COUNT, LIVES } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_ESCAPED = 'escaped';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(canvas.clientWidth * dpr);
    canvas.height = Math.floor(canvas.clientHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  function laneY(height, lane) {
    const top = height * 0.42;
    const gap = height * 0.16;
    return top + lane * gap;
  }

  function drawBackground(width, height, distance) {
    // The kitchen zone starts past 600 m; the forest shows on escape.
    const kitchen = distance >= 600;
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    if (kitchen) {
      sky.addColorStop(0, '#f7e8c8');
      sky.addColorStop(1, '#e8b96a');
    } else {
      sky.addColorStop(0, '#ffd98a');
      sky.addColorStop(1, '#ff9d5c');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
    // Sun.
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(width - 90, 70, 42, 0, Math.PI * 2);
    ctx.fill();
    // Barn on the horizon, then the ground the turkey runs on.
    ctx.fillStyle = kitchen ? '#b06a3b' : '#a33d2e';
    ctx.fillRect(40, height * 0.16, 120, height * 0.18);
    ctx.fillStyle = kitchen ? '#8a4f2a' : '#7c2d20';
    ctx.beginPath();
    ctx.moveTo(30, height * 0.16);
    ctx.lineTo(100, height * 0.07);
    ctx.lineTo(170, height * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = kitchen ? '#d9a066' : '#c98a4b';
    ctx.fillRect(0, height * 0.36, width, height * 0.64);
    // Lane lines, dashed like a farm track.
    ctx.strokeStyle = 'rgba(90, 50, 20, 0.35)';
    ctx.lineWidth = 3;
    ctx.setLineDash([18, 16]);
    for (let i = 1; i < LANE_COUNT; i++) {
      const y = height * 0.42 + (i - 0.5) * height * 0.16;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  function drawTurkey(x, y, scale, blink) {
    // A plump brown turkey, drawn from circles: body, fanned tail, head,
    // beak, wattle and two scrawny legs mid-stride.
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.globalAlpha = blink ? 0.4 : 1;
    ctx.fillStyle = '#8a5a2b';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.ellipse(-26 + i * 2, -14 - Math.abs(i) * -6, 9, 18, i * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.ellipse(0, 0, 30, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a06a35';
    ctx.beginPath();
    ctx.ellipse(0, 6, 24, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4a259';
    ctx.beginPath();
    ctx.arc(26, -22, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e07b39';
    ctx.beginPath();
    ctx.moveTo(36, -24);
    ctx.lineTo(50, -19);
    ctx.lineTo(36, -15);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.ellipse(38, -12, 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(29, -25, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e8b04b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-8, 20);
    ctx.lineTo(-14, 32);
    ctx.moveTo(8, 20);
    ctx.lineTo(14, 32);
    ctx.stroke();
    ctx.restore();
  }

  function drawTrap(trap, y) {
    const x = trap.x;
    if (trap.kind === 'hay') {
      ctx.fillStyle = '#e0a83c';
      ctx.beginPath();
      ctx.arc(x + 26, y - 18, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b9822a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x + 26, y - 18, 18, 0, Math.PI * 2);
      ctx.stroke();
    } else if (trap.kind === 'fence') {
      ctx.fillStyle = '#7a4a21';
      ctx.fillRect(x, y - 44, 8, 44);
      ctx.fillRect(x + 44, y - 44, 8, 44);
      ctx.fillRect(x - 4, y - 40, 60, 8);
      ctx.fillRect(x - 4, y - 20, 60, 8);
    } else if (trap.kind === 'oven') {
      ctx.fillStyle = '#4a4a52';
      ctx.fillRect(x, y - 84, 64, 84);
      ctx.fillStyle = '#ff7b2f';
      ctx.fillRect(x + 10, y - 70, 44, 34);
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(x + 16, y - 62, 32, 18);
      ctx.fillStyle = '#2c2c33';
      ctx.fillRect(x + 10, y - 26, 44, 8);
    } else {
      // The carving knife, stuck blade-down in the track.
      ctx.fillStyle = '#c0c8d0';
      ctx.beginPath();
      ctx.moveTo(x + 26, y - 70);
      ctx.lineTo(x + 40, y - 8);
      ctx.lineTo(x + 12, y - 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3b2a1a';
      ctx.fillRect(x + 18, y - 88, 16, 20);
    }
  }

  function drawCorn(x, y) {
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.ellipse(x, y - 12, 11, 17, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3f9e4d';
    ctx.beginPath();
    ctx.ellipse(x - 6, y - 26, 7, 5, -0.6, 0, Math.PI * 2);
    ctx.ellipse(x + 6, y - 26, 7, 5, 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFarmer(gap, height) {
    const x = 140 - gap;
    const y = height * 0.58;
    ctx.fillStyle = '#2f6db3';
    ctx.fillRect(x - 16, y - 30, 32, 44);
    ctx.fillStyle = '#e8c39e';
    ctx.beginPath();
    ctx.arc(x, y - 44, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.ellipse(x, y - 54, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5b3a1a';
    ctx.fillRect(x - 10, y - 66, 20, 14);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE FARMER', x, y - 76);
  }

  function drawHud(state, width, best) {
    ctx.fillStyle = 'rgba(40, 20, 8, 0.55)';
    ctx.fillRect(0, 0, width, 44);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${Math.floor(state.score)}`, 16, 29);
    ctx.fillText(`${Math.floor(state.distance)} m / ${ESCAPE_DISTANCE} m`, 200, 29);
    ctx.textAlign = 'right';
    ctx.fillText(`BEST ${Math.max(best, Math.floor(state.score))}`, width - 16, 29);
    for (let i = 0; i < LIVES; i++) {
      ctx.fillStyle = i < state.lives ? '#e63946' : 'rgba(255,255,255,0.25)';
      const hx = width - 190 + i * 26;
      ctx.beginPath();
      ctx.arc(hx, 20, 7, 0, Math.PI * 2);
      ctx.arc(hx + 11, 20, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(hx - 6, 22);
      ctx.lineTo(hx + 16, 22);
      ctx.lineTo(hx + 5, 34);
      ctx.closePath();
      ctx.fill();
    }
  }

  function panel(width, height, title, lines, hint) {
    ctx.fillStyle = 'rgba(30, 16, 6, 0.72)';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#fff3d6';
    ctx.fillRect(width / 2 - 320, height / 2 - 170, 640, 340);
    ctx.fillStyle = '#7c2d12';
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, width / 2, height / 2 - 96);
    ctx.fillStyle = '#3b2a1a';
    ctx.font = '20px sans-serif';
    lines.forEach((line, i) => ctx.fillText(line, width / 2, height / 2 - 40 + i * 32));
    ctx.fillStyle = '#b45309';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(hint, width / 2, height / 2 + 132);
  }

  function draw(state, screen, best) {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (canvas.width !== Math.floor(width * Math.min(window.devicePixelRatio || 1, 2))) resize();
    drawBackground(width, height, state.distance);
    if (screen === SCREEN_TITLE) {
      drawTurkey(width / 2, height * 0.55, 2.2, false);
      panel(width, height, 'GOBBLE DASH', [
        'Thanksgiving is coming and the farmer is sharpening the knife.',
        'Run 1000 m through the farmyard and the kitchen to the forest.',
        'Up / Down or W / S to change lanes, Space to jump, P to pause.',
        'Dodge hay, fences, ovens and knives. Grab corn for +50.',
      ], 'Press Enter or click to start running');
      return;
    }
    for (const corn of state.corns) drawCorn(corn.x, laneY(height, corn.lane));
    for (const trap of state.traps) drawTrap(trap, laneY(height, trap.lane));
    drawFarmer(state.farmerGap, height);
    const blink = state.mercy > 0 && Math.floor(state.time / 6) % 2 === 0;
    drawTurkey(140, laneY(height, state.lane) + state.jump, 1.15, blink);
    drawHud(state, width, best);
    if (screen === SCREEN_PAUSED) {
      panel(width, height, 'PAUSED', ['The turkey catches its breath.', 'The farmer waits. He is patient.'], 'Press P or Enter to keep running');
    } else if (screen === SCREEN_OVER) {
      panel(width, height, 'CAUGHT!', [
        `The farmer got you at ${Math.floor(state.distance)} m.`,
        `Score ${Math.floor(state.score)} — best ${Math.max(best, Math.floor(state.score))}.`,
        'The oven was already warm. Better luck next Thanksgiving.',
      ], 'Press Enter or R to run again');
    } else if (screen === SCREEN_ESCAPED) {
      panel(width, height, 'ESCAPED!', [
        '1000 m! The turkey made it to the forest, feathers intact.',
        `Score ${Math.floor(state.score)} — best ${Math.max(best, Math.floor(state.score))}.`,
        'Somewhere behind, the farmer is still looking for his dinner.',
      ], 'Press Enter or R to run again');
    }
  }

  return { draw, laneY };
}
