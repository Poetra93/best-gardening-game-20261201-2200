// render.js — all canvas art for Kebon Lega. Plants are drawn, never loaded:
// every crop is recognisable at every stage, and the beds stay the hero.
import { CROPS, growthStage, isRipe } from './crops.js';
import { seasonOf } from './state.js';
import { WEATHERS } from './weather.js';

export const BED_W = 150;
export const BED_H = 82;
export const BED_GAP_X = 14;
export const BED_GAP_Y = 12;
export const BED_OX = 30;
export const BED_OY = 150;

export function bedRect(index) {
  const col = index % 4;
  const row = Math.floor(index / 4);
  return {
    x: BED_OX + col * (BED_W + BED_GAP_X),
    y: BED_OY + row * (BED_H + BED_GAP_Y),
    w: BED_W, h: BED_H,
  };
}

export function bedAt(px, py) {
  for (let i = 0; i < 16; i++) {
    const r = bedRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
  }
  return -1;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// One plant, drawn at (x, baseY) with height h. Stage 0 seed .. 3 ripe, 4 dead.
function drawPlant(ctx, crop, stage, x, baseY, h, t) {
  const sway = Math.sin(t / 700 + x) * 1.5;
  if (stage === 4) {
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x - 6 + sway, baseY - h * 0.5, x - 10, baseY - h * 0.7);
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + 7, baseY - h * 0.45, x + 9, baseY - h * 0.6);
    ctx.stroke();
    return;
  }
  if (stage === 0) {
    ctx.strokeStyle = crop.stem;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, baseY); ctx.lineTo(x, baseY - 7); ctx.stroke();
    leaf(ctx, x, baseY - 8, 9, -0.7, crop.leaf);
    leaf(ctx, x, baseY - 8, 9, -2.4, crop.leaf);
    return;
  }
  const s = stage === 1 ? 0.45 : stage === 2 ? 0.75 : 1;
  const ph = h * s;
  ctx.save();
  ctx.translate(sway, 0);
  if (crop.id === 'jagong') {
    // tall stalk, long leaves, yellow cob when ripe
    ctx.strokeStyle = crop.stem; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, baseY); ctx.lineTo(x, baseY - ph); ctx.stroke();
    leaf(ctx, x, baseY - ph * 0.4, 30, -0.9, crop.leaf);
    leaf(ctx, x, baseY - ph * 0.55, 30, -2.2, crop.leaf);
    leaf(ctx, x, baseY - ph * 0.75, 26, -0.6, crop.leaf);
    leaf(ctx, x, baseY - ph * 0.85, 26, -2.5, crop.leaf);
    if (stage === 3) {
      ctx.fillStyle = crop.fruit;
      roundRect(ctx, x + 3, baseY - ph * 0.62, 13, 24, 6);
      ctx.fill();
      ctx.fillStyle = '#fff3bf';
      ctx.fillRect(x + 7, baseY - ph * 0.62, 2, 24);
    }
  } else if (crop.id === 'wortel') {
    // feathery tops; the orange root tip shows at the soil when ripe
    ctx.strokeStyle = crop.stem; ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(x, baseY);
      ctx.quadraticCurveTo(x + i * 8, baseY - ph * 0.6, x + i * 13, baseY - ph);
      ctx.stroke();
    }
    leaf(ctx, x - 12, baseY - ph * 0.9, 18, -1.1, crop.leaf);
    leaf(ctx, x + 12, baseY - ph * 0.9, 18, -2.0, crop.leaf);
    if (stage === 3) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.moveTo(x - 7, baseY - 2); ctx.lineTo(x + 7, baseY - 2); ctx.lineTo(x, baseY + 9); ctx.closePath(); ctx.fill();
    }
  } else if (crop.id === 'bonteng') {
    // sprawling vine with tendrils and long green fruit
    ctx.strokeStyle = crop.stem; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x - 14, baseY - ph * 0.5, x - 18, baseY - ph * 0.8);
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + 14, baseY - ph * 0.5, x + 18, baseY - ph * 0.75);
    ctx.stroke();
    leaf(ctx, x - 10, baseY - ph * 0.55, 22, -1.2, crop.leaf);
    leaf(ctx, x + 10, baseY - ph * 0.55, 22, -1.9, crop.leaf);
    leaf(ctx, x, baseY - ph * 0.85, 20, -1.57, crop.leaf);
    if (stage === 3) {
      ctx.fillStyle = crop.fruit;
      roundRect(ctx, x - 14, baseY - 14, 10, 18, 5); ctx.fill();
      roundRect(ctx, x + 5, baseY - 16, 10, 18, 5); ctx.fill();
    }
  } else {
    // bushy crops: kangkung, cabe, tomat — leaves plus coloured fruit when ripe
    ctx.strokeStyle = crop.stem; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, baseY); ctx.lineTo(x, baseY - ph * 0.7); ctx.stroke();
    leaf(ctx, x, baseY - ph * 0.45, 26, -0.8, crop.leaf);
    leaf(ctx, x, baseY - ph * 0.45, 26, -2.3, crop.leaf);
    leaf(ctx, x, baseY - ph * 0.7, 24, -1.1, crop.leaf);
    leaf(ctx, x, baseY - ph * 0.7, 24, -2.0, crop.leaf);
    ellipse(ctx, x, baseY - ph * 0.62, 15, 11, crop.leaf);
    if (stage === 3) {
      const fruits = crop.id === 'cabe' ? 5 : crop.id === 'tomat' ? 3 : 0;
      for (let i = 0; i < fruits; i++) {
        const fx = x + (i - (fruits - 1) / 2) * 11;
        const fy = baseY - ph * (0.45 + (i % 2) * 0.22);
        ellipse(ctx, fx, fy, 5.5, crop.id === 'cabe' ? 8 : 6.5, crop.fruit);
        if (crop.id === 'cabe') { ctx.fillStyle = '#7f1d1d'; ctx.fillRect(fx - 1, fy - 10, 2, 4); }
      }
      if (crop.id === 'kangkung') {
        ellipse(ctx, x, baseY - ph * 0.6, 20, 13, '#7ed957');
      }
    }
  }
  ctx.restore();
}

function drawBed(ctx, state, i, t, hover) {
  const r = bedRect(i);
  const bed = state.beds[i];
  const locked = i >= state.bedsUnlocked;
  if (locked) {
    ctx.fillStyle = 'rgba(46, 74, 47, 0.25)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.setLineDash([5, 5]); ctx.lineWidth = 2;
    roundRect(ctx, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 8); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#fff8e6'; ctx.font = 'bold 13px "Segoe UI", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🔒 Buy bed row', r.x + r.w / 2, r.y + r.h / 2 + 5);
    return;
  }
  // soil
  const wet = bed.moisture;
  const base = bed.tilled ? [96 + wet * -20, 66 + wet * -8, 38] : [126, 160, 90];
  ctx.fillStyle = bed.tilled ? `rgb(${Math.round(122 - wet * 42)}, ${Math.round(84 - wet * 22)}, ${Math.round(52 - wet * 8)})` : '#7da95c';
  roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(60, 40, 20, 0.35)'; ctx.lineWidth = 2;
  roundRect(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 9); ctx.stroke();
  if (bed.tilled) {
    // furrows
    ctx.strokeStyle = 'rgba(60, 35, 15, 0.28)'; ctx.lineWidth = 3;
    for (let fy = r.y + 16; fy < r.y + r.h - 6; fy += 15) {
      ctx.beginPath(); ctx.moveTo(r.x + 8, fy); ctx.lineTo(r.x + r.w - 8, fy); ctx.stroke();
    }
  } else {
    // grass tufts on untilled beds
    ctx.strokeStyle = '#5d8a44'; ctx.lineWidth = 2;
    for (let k = 0; k < 5; k++) {
      const gx = r.x + 16 + k * 28, gy = r.y + r.h - 14;
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 3, gy - 9); ctx.moveTo(gx, gy); ctx.lineTo(gx + 3, gy - 10); ctx.stroke();
    }
  }
  // moisture bar
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  roundRect(ctx, r.x + 8, r.y + r.h - 9, r.w - 16, 5, 2); ctx.fill();
  ctx.fillStyle = wet > 0.5 ? '#4dabff' : wet > 0.15 ? '#7ec8ff' : '#d9a05b';
  roundRect(ctx, r.x + 8, r.y + r.h - 9, (r.w - 16) * Math.max(0.04, wet), 5, 2); ctx.fill();

  if (bed.crop) {
    const crop = CROPS[bed.crop];
    const stage = growthStage(bed);
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h - 12;
    // ripe glow
    if (isRipe(bed)) {
      const pulse = 0.5 + Math.sin(t / 280) * 0.2;
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath(); ctx.arc(cx, cy - 26, 34, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.font = 'bold 12px "Segoe UI", sans-serif'; ctx.textAlign = 'center';
      const label = 'READY!';
      const lw = ctx.measureText(label).width + 12;
      ctx.fillStyle = '#fff8e6';
      roundRect(ctx, cx - lw / 2, r.y + 4, lw, 17, 8); ctx.fill();
      ctx.strokeStyle = '#e07840'; ctx.lineWidth = 2;
      roundRect(ctx, cx - lw / 2, r.y + 4, lw, 17, 8); ctx.stroke();
      ctx.fillStyle = '#b3541e';
      ctx.fillText(label, cx, r.y + 16);
    }
    drawPlant(ctx, crop, stage, cx, cy, 46, t);
    if (bed.fertilized) {
      ctx.fillStyle = '#ffd94d'; ctx.font = '13px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText('✦', r.x + 6, r.y + 16);
    }
    if (bed.pest) {
      // caterpillar on the plant + a red alert badge in the bed's corner
      ctx.fillStyle = '#8bc34a';
      ellipse(ctx, cx + 26, cy - 8, 9, 6, '#8bc34a');
      ellipse(ctx, cx + 34, cy - 8, 7, 5, '#7cb342');
      ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(cx + 39, cy - 10, 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e03131';
      ctx.beginPath(); ctx.arc(r.x + r.w - 14, r.y + 14, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 14px "Segoe UI", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('!', r.x + r.w - 14, r.y + 19);
    }
    if (bed.dead) {
      ctx.font = 'bold 12px "Segoe UI", sans-serif'; ctx.textAlign = 'center';
      const label = 'WITHERED';
      const lw = ctx.measureText(label).width + 12;
      ctx.fillStyle = '#fff8e6';
      roundRect(ctx, cx - lw / 2, r.y + 4, lw, 17, 8); ctx.fill();
      ctx.strokeStyle = '#e03131'; ctx.lineWidth = 2;
      roundRect(ctx, cx - lw / 2, r.y + 4, lw, 17, 8); ctx.stroke();
      ctx.fillStyle = '#e03131';
      ctx.fillText(label, cx, r.y + 16);
    }
  }
  if (hover === i) {
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3;
    roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12); ctx.stroke();
  }
}

function drawGardener(ctx, state, t, mouse) {
  // the gardener stands by the well, watering can in hand
  const gx = 800, gy = 470;
  const bob = Math.sin(t / 500) * 1.5;
  const watering = state.selectedTool === 'water';
  ctx.save();
  ctx.translate(gx, gy + bob);
  // legs
  ctx.fillStyle = '#5b4636';
  ctx.fillRect(-14, -58, 11, 58); ctx.fillRect(4, -58, 11, 58);
  // shirt
  ctx.fillStyle = '#e07840';
  roundRect(ctx, -22, -108, 44, 54, 10); ctx.fill();
  // apron
  ctx.fillStyle = '#3f6b3a';
  roundRect(ctx, -16, -92, 32, 40, 6); ctx.fill();
  // arms: one holds the can out front
  ctx.strokeStyle = '#e07840'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-18, -96); ctx.lineTo(-30, -66); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18, -96); ctx.lineTo(34, -72); ctx.stroke();
  // head + straw hat
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath(); ctx.arc(0, -122, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath(); ctx.ellipse(0, -132, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -138, 15, 8, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(-6, -124, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(6, -124, 2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a4d2b'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, -116, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // watering can in the outstretched hand
  ctx.save();
  ctx.translate(38, -70);
  ctx.rotate(watering ? -0.35 : -0.1);
  ctx.fillStyle = '#4dabff';
  roundRect(ctx, -6, -14, 26, 24, 6); ctx.fill();
  ctx.fillStyle = '#2f7fc4';
  ctx.fillRect(16, -10, 16, 5);
  ctx.beginPath(); ctx.moveTo(32, -10); ctx.lineTo(40, -2); ctx.lineTo(32, -2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2f7fc4'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-6, -2, 8, Math.PI * 0.6, Math.PI * 1.5); ctx.stroke();
  ctx.restore();
  // droplets when watering
  if (watering) {
    ctx.fillStyle = '#4dabff';
    const n = 5;
    for (let i = 0; i < n; i++) {
      const p = ((t / 14 + i * 22) % 60) / 60;
      ctx.beginPath(); ctx.arc(84 + i * 3, -58 + p * 46, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
  // name tag
  ctx.fillStyle = 'rgba(44,36,23,0.8)';
  roundRect(ctx, gx - 42, gy + 8, 84, 20, 9); ctx.fill();
  ctx.fillStyle = '#fff8e6'; ctx.font = 'bold 12px "Segoe UI", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('🧑‍🌾 Mang Lega', gx, gy + 22);
  void mouse;
}

function drawWell(ctx, state, t) {
  const wx = 800, wy = 200;
  // stone well with a little roof and a bucket
  ctx.fillStyle = '#8d8d8d';
  roundRect(ctx, wx - 42, wy - 6, 84, 52, 8); ctx.fill();
  ctx.fillStyle = '#6f6f6f';
  for (let i = 0; i < 3; i++) ctx.fillRect(wx - 42, wy + 8 + i * 15, 84, 3);
  ctx.fillStyle = '#1d3a4d';
  ctx.beginPath(); ctx.ellipse(wx, wy - 2, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5b4636'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(wx - 40, wy - 6); ctx.lineTo(wx - 40, wy - 52); ctx.moveTo(wx + 40, wy - 6); ctx.lineTo(wx + 40, wy - 52); ctx.stroke();
  ctx.fillStyle = '#b3541e';
  ctx.beginPath(); ctx.moveTo(wx - 52, wy - 50); ctx.lineTo(wx, wy - 78); ctx.lineTo(wx + 52, wy - 50); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(wx - 8, wy - 34, 16, 12);
  ctx.fillStyle = '#fff8e6'; ctx.font = 'bold 13px "Segoe UI", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('💧 Well — free refill (R)', wx, wy + 72);
  // can water gauge
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  roundRect(ctx, wx - 42, wy + 84, 84, 10, 5); ctx.fill();
  ctx.fillStyle = '#4dabff';
  roundRect(ctx, wx - 42, wy + 84, 84 * (state.canWater / state.canMax), 10, 5); ctx.fill();
  ctx.fillStyle = '#2c2417'; ctx.font = 'bold 12px "Segoe UI", sans-serif';
  ctx.fillText(`Can: ${state.canWater}/${state.canMax}`, wx, wy + 110);
  void t;
}

function drawSky(ctx, state, t, w) {
  const season = seasonOf(state);
  const g = ctx.createLinearGradient(0, 0, 0, 140);
  g.addColorStop(0, season.sky[0]);
  g.addColorStop(1, season.sky[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, 140);
  // sun / clouds
  const weather = WEATHERS[state.weather];
  if (state.weather !== 'rainy') {
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.arc(70, 52, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffedb0';
    ctx.beginPath(); ctx.arc(70, 52, 18, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 3; i++) {
    const cx = ((t / 60 + i * 320) % (w + 240)) - 120;
    const cy = 30 + i * 28;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 44, 15, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 26, cy + 4, 30, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // season label painted on the sky
  ctx.fillStyle = 'rgba(44,36,23,0.75)';
  ctx.font = 'bold 15px "Segoe UI", sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(`${season.emoji} ${season.name} — Day ${state.dayInSeason} of 7  ·  ${weather.emoji} ${weather.name}`, 120, 58);
  ctx.font = '13px "Segoe UI", sans-serif';
  ctx.fillText(season.blurb, 120, 80);
  // fence
  ctx.fillStyle = '#a9805a';
  ctx.fillRect(0, 118, w, 8);
  for (let x = 6; x < w; x += 46) {
    ctx.fillRect(x, 100, 8, 34);
    ctx.beginPath(); ctx.moveTo(x, 100); ctx.lineTo(x + 4, 92); ctx.lineTo(x + 8, 100); ctx.closePath(); ctx.fill();
  }
}

export function render(ctx, state, view, t) {
  const W = 940, H = 560;
  const season = seasonOf(state);
  // ground
  ctx.fillStyle = season.ground;
  ctx.fillRect(0, 0, W, H);
  drawSky(ctx, state, t, W);
  // dirt path along the bottom
  ctx.fillStyle = '#c9a06a';
  ctx.fillRect(0, 528, W, 32);
  ctx.fillStyle = 'rgba(90,60,30,0.25)';
  for (let x = 10; x < W; x += 34) { ctx.beginPath(); ctx.ellipse(x, 544, 7, 3, 0, 0, Math.PI * 2); ctx.fill(); }

  // beds
  for (let i = 0; i < 16; i++) drawBed(ctx, state, i, t, view.hoverBed);

  drawWell(ctx, state, t);
  drawGardener(ctx, state, t, view.mouse);

  // sprinkler + scarecrow props
  if (state.upgrades.sprinkler) {
    ctx.fillStyle = '#6f9e4f';
    ctx.fillRect(688, 170, 6, 60);
    ctx.beginPath(); ctx.arc(691, 168, 10, 0, Math.PI * 2); ctx.fill();
  }
  if (state.upgrades.scarecrow) {
    ctx.strokeStyle = '#5b4636'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(700, 470); ctx.lineTo(700, 520); ctx.moveTo(676, 486); ctx.lineTo(724, 486); ctx.stroke();
    ctx.fillStyle = '#e8c85a'; ctx.beginPath(); ctx.arc(700, 462, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3f6b3a'; ctx.beginPath(); ctx.moveTo(688, 452); ctx.lineTo(700, 440); ctx.lineTo(712, 452); ctx.closePath(); ctx.fill();
  }

  // rain
  if (state.weather === 'rainy') {
    ctx.strokeStyle = 'rgba(120,170,255,0.55)'; ctx.lineWidth = 2;
    for (let i = 0; i < 46; i++) {
      const rx = (i * 67 + (t / 9) % 940) % 940;
      const ry = (i * 131 + (t / 5)) % 560;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 16); ctx.stroke();
    }
  }
  // autumn leaves drift
  if (season.id === 'gugur') {
    for (let i = 0; i < 8; i++) {
      const lx = (i * 173 + t / 40) % 940;
      const ly = 120 + ((i * 97 + t / 22) % 380);
      ctx.fillStyle = i % 2 ? '#e07840' : '#ffd94d';
      ctx.beginPath(); ctx.ellipse(lx, ly, 5, 3, Math.sin(t / 300 + i), 0, Math.PI * 2); ctx.fill();
    }
  }

  // particles
  for (const p of view.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // floating texts
  ctx.textAlign = 'center';
  for (const f of view.floaters) {
    ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
    ctx.font = 'bold 16px "Segoe UI", sans-serif';
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;

  // watering-can cursor when the water tool is active
  if (state.selectedTool === 'water' && view.mouse.inside && view.hoverBed < 0) {
    ctx.save();
    ctx.translate(view.mouse.x, view.mouse.y);
    ctx.rotate(-0.3);
    ctx.fillStyle = '#4dabff';
    roundRect(ctx, -8, -12, 24, 20, 5); ctx.fill();
    ctx.fillStyle = '#2f7fc4';
    ctx.fillRect(12, -8, 14, 4);
    ctx.restore();
  }
}
