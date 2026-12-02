// input.js — mouse and keyboard for Kebon Lega. Click a bed to use the active tool;
// keys pick tools and seeds, Space ends the day, R refills the can at the well.
import { bedAt } from './render.js';
import { CROP_ORDER } from './crops.js';
import { plantSeed, waterBed, harvestBed, tillBed, fertilizeBed, shooPest, refillCan } from './state.js';
import { sfx } from './audio.js';

export const TOOLS = [
  { id: 'hoe', name: 'Hoe', emoji: '⛏️', key: '1', desc: 'Till bare soil' },
  { id: 'water', name: 'Watering can', emoji: '🚿', key: '2', desc: 'Wet soil so crops grow' },
  { id: 'harvest', name: 'Harvest hand', emoji: '✋', key: '3', desc: 'Pick ripe crops' },
  { id: 'fertilizer', name: 'Compost', emoji: '🪱', key: '4', desc: '+1 growth tonight' },
];

export function applyToolToBed(game, bedIndex) {
  const { state } = game;
  const bed = state.beds[bedIndex];
  if (!bed) return;
  if (bed.pest) {
    const r = shooPest(state, bedIndex);
    if (r.ok) { game.toast(r.msg); sfx.pest(); game.burst(bedIndex, '#8bc34a', 10); }
    return;
  }
  let result;
  const tool = state.selectedTool;
  if (tool === 'hoe') result = tillBed(state, bedIndex);
  else if (tool === 'water') result = waterBed(state, bedIndex);
  else if (tool === 'harvest') result = harvestBed(state, bedIndex);
  else if (tool === 'fertilizer') result = fertilizeBed(state, bedIndex);
  else result = plantSeed(state, bedIndex, state.selectedSeed);

  if (result.ok) {
    game.toast(result.msg);
    if (tool === 'water') { sfx.water(); game.burst(bedIndex, '#4dabff', 14); }
    else if (tool === 'harvest' && result.crop) { sfx.harvest(); game.burst(bedIndex, '#ffd94d', 16); game.floatText(bedIndex, '+1 🧺'); }
    else if (tool === 'hoe') { sfx.till(); game.burst(bedIndex, '#a9805a', 8); }
    else if (tool === 'fertilizer') { sfx.plant(); game.burst(bedIndex, '#7ed957', 10); }
    else { sfx.plant(); game.burst(bedIndex, '#7ed957', 10); }
  } else {
    game.toast(result.msg);
    sfx.error();
  }
  game.refreshHud();
}

export function plantAtBed(game, bedIndex) {
  const { state } = game;
  const result = plantSeed(state, bedIndex, state.selectedSeed);
  if (result.ok) {
    game.toast(result.msg);
    sfx.plant();
    game.burst(bedIndex, '#7ed957', 10);
  } else {
    game.toast(result.msg);
    sfx.error();
  }
  game.refreshHud();
}

// A click on a bed: with a seed tool active, plant; otherwise use the tool.
export function clickBed(game, bedIndex) {
  if (bedIndex < 0) return;
  const { state } = game;
  const bed = state.beds[bedIndex];
  if (bed && bed.pest) { applyToolToBed(game, bedIndex); return; }
  if (state.selectedTool === 'seed') { plantAtBed(game, bedIndex); return; }
  applyToolToBed(game, bedIndex);
}

export function bindInput(game) {
  const canvas = game.canvas;
  const toCanvas = (e) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  canvas.addEventListener('mousemove', (e) => {
    const p = toCanvas(e);
    game.view.mouse = { x: p.x, y: p.y, inside: true };
    game.view.hoverBed = bedAt(p.x, p.y);
    game.updateHint();
  });
  canvas.addEventListener('mouseleave', () => {
    game.view.mouse.inside = false;
    game.view.hoverBed = -1;
    game.updateHint();
  });
  canvas.addEventListener('click', (e) => {
    const p = toCanvas(e);
    const bed = bedAt(p.x, p.y);
    if (bed >= 0) clickBed(game, bed);
    else if (p.x > 740 && p.y > 150 && p.y < 290) {
      // clicked the well: refill the can
      const r = refillCan(game.state);
      game.toast(r.msg);
      if (r.ok) sfx.water();
      game.refreshHud();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    const tool = TOOLS.find((t) => t.key === k);
    if (tool) { game.selectTool(tool.id); return; }
    const seedIdx = ['5', '6', '7', '8', '9', '0'].indexOf(k);
    if (seedIdx >= 0 && seedIdx < CROP_ORDER.length) { game.selectSeed(CROP_ORDER[seedIdx]); return; }
    if (k === 'r') {
      const r = refillCan(game.state);
      game.toast(r.msg);
      if (r.ok) sfx.water();
      game.refreshHud();
    } else if (k === ' ') {
      e.preventDefault();
      game.endDay();
    } else if (k === 'm') {
      game.toggleSound();
    } else if (k === 'h') {
      game.toggleHelp();
    }
  });
}
