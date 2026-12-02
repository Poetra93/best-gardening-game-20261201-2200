// main.js — Kebon Lega: wires state, input, rendering and the HUD together.
// One garden, one loop, one honest day at a time.
import { CROPS, CROP_ORDER, growthStage, isRipe, daysLeft, sellPrice } from './crops.js';
import { SEASONS, WEATHERS } from './weather.js';
import { newGame, seasonOf, xpNeeded, harvestValue, sellAll, endDay, buyUpgrade,
  logEvent, saveGame, loadGame, UPGRADES, DAYS_PER_SEASON } from './state.js';
import { render, bedRect } from './render.js';
import { bindInput, TOOLS } from './input.js';
import { applyShot, shotTitle } from './shots.js';
import { sfx, startMusic, stopMusic, setMuted, isMuted, unlockAudio } from './audio.js';

const $ = (id) => document.getElementById(id);
const canvas = $('garden');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const shotMode = Boolean(shotName);

let state = newGame();
if (shotMode) {
  applyShot(state, shotName);
  document.title = shotTitle(shotName);
} else {
  const saved = loadGame();
  if (saved) {
    state = { ...newGame(), ...saved };
    logEvent(state, '🌱 Welcome back! Your garden kept growing while you were away.');
  }
}

const game = {
  state,
  canvas,
  view: {
    hoverBed: -1,
    mouse: { x: 0, y: 0, inside: false },
    particles: [],
    floaters: [],
  },
  toastTimer: null,
  dayCardTimer: null,
};

game.toast = (msg) => {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(game.toastTimer);
  game.toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
};

game.burst = (bedIndex, color, n) => {
  const r = bedRect(bedIndex);
  for (let i = 0; i < n; i++) {
    game.view.particles.push({
      x: r.x + r.w / 2 + (Math.random() - 0.5) * 60,
      y: r.y + r.h / 2 + (Math.random() - 0.5) * 30,
      vx: (Math.random() - 0.5) * 1.6, vy: -Math.random() * 1.8 - 0.4,
      life: 40 + Math.random() * 20, maxLife: 60, size: 2 + Math.random() * 3, color,
    });
  }
};

game.floatText = (bedIndex, text) => {
  const r = bedRect(bedIndex);
  game.view.floaters.push({
    x: r.x + r.w / 2, y: r.y + 6, text, life: 70, maxLife: 70, color: '#fff8e6',
  });
};

game.selectTool = (toolId) => {
  state.selectedTool = toolId;
  game.refreshHud();
  game.updateHint();
};

game.selectSeed = (seedId) => {
  const crop = CROPS[seedId];
  if (crop.unlockLevel > state.level) {
    game.toast(`${crop.name} unlocks at level ${crop.unlockLevel}. Keep gardening!`);
    sfx.error();
    return;
  }
  state.selectedSeed = seedId;
  state.selectedTool = 'seed';
  game.refreshHud();
  game.updateHint();
};

game.toggleSound = () => {
  setMuted(!isMuted());
  $('btn-sound').textContent = isMuted() ? '🔇' : '🔊';
  if (!isMuted()) { unlockAudio(); startMusic(); }
  else stopMusic();
};

game.toggleHelp = () => {
  const el = $('help');
  el.hidden = !el.hidden;
};

game.endDay = () => {
  if ($('daycard').hidden === false) return;
  const before = state.level;
  const result = endDay(state, Math.random);
  sfx.day();
  const lines = [];
  if (result.grew) lines.push(`🌱 ${result.grew} crop${result.grew > 1 ? 's' : ''} grew overnight.`);
  if (result.wilted) lines.push(`🥀 ${result.wilted} crop${result.wilted > 1 ? 's' : ''} wilted — water them!`);
  if (result.died) lines.push(`💀 ${result.died} crop${result.died > 1 ? 's' : ''} withered away.`);
  if (!lines.length) lines.push('A quiet night in the garden.');
  lines.push(`${WEATHERS[result.weather].emoji} Tomorrow: ${WEATHERS[result.weather].name} in ${result.season.name}.`);
  if (state.level > before) { lines.push(`⭐ Level ${state.level}!`); sfx.levelup(); }
  const card = $('daycard');
  card.innerHTML = `<div class="card"><h3>🌙 Day ${state.day - 1} ends — Day ${state.day} begins</h3>` +
    lines.map((l) => `<p>${l}</p>`).join('') +
    `<p class="big">${seasonOf(state).emoji} ${seasonOf(state).name}, day ${state.dayInSeason} of ${DAYS_PER_SEASON}</p></div>`;
  card.hidden = false;
  game.refreshHud();
  saveGame(state);
  clearTimeout(game.dayCardTimer);
  game.dayCardTimer = setTimeout(() => { card.hidden = true; }, 2600);
  card.onclick = () => { card.hidden = true; clearTimeout(game.dayCardTimer); };
};

game.updateHint = () => {
  const hint = $('hint');
  const i = game.view.hoverBed;
  if (i < 0) {
    const tool = TOOLS.find((t) => t.id === state.selectedTool);
    if (state.selectedTool === 'seed') {
      const c = CROPS[state.selectedSeed];
      hint.textContent = `🌱 ${c.name} selected — click a tilled bed to plant (free). ${c.blurb}`;
    } else if (tool) {
      hint.textContent = `${tool.emoji} ${tool.name} — ${tool.desc}.`;
    }
    return;
  }
  if (i >= state.bedsUnlocked) { hint.textContent = '🔒 Locked bed — buy the extra bed row in the shop.'; return; }
  const bed = state.beds[i];
  if (bed.pest) { hint.textContent = '🐛 A pest! Click it to shoo it away.'; return; }
  if (!bed.crop) {
    hint.textContent = bed.tilled
      ? '🟤 Tilled and ready — pick a seed and click to plant.'
      : '🌿 Wild grass — use the hoe (1) to till this bed.';
    return;
  }
  const crop = CROPS[bed.crop];
  const stage = growthStage(bed);
  const stageName = ['seed', 'sprout', 'growing', 'ripe'][stage] || 'withered';
  hint.textContent = bed.dead
    ? `💀 ${crop.name} withered — harvest to clear it.`
    : isRipe(bed)
      ? `✨ ${crop.name} is RIPE! Harvest it (3) — sells for ${sellPrice(bed.crop, seasonOf(state).id)} coins${crop.loves === seasonOf(state).id ? ' (season ×2!)' : ''}.`
      : `${crop.emoji} ${crop.name} — ${stageName}, ${daysLeft(bed)} day(s) left. Soil ${Math.round(bed.moisture * 100)}% wet${bed.moisture < 0.2 ? ' — water it!' : '.'}`;
};

// --- HUD ------------------------------------------------------------------
function toolButton(t) {
  const sel = state.selectedTool === t.id ? ' selected' : '';
  return `<button class="tool-btn${sel}" data-tool="${t.id}">
    <span class="ico">${t.emoji}</span>
    <span><span class="nm">${t.name}</span> <span class="ds">— ${t.desc}</span></span>
    <kbd>${t.key}</kbd></button>`;
}

function seedButton(id, idx) {
  const c = CROPS[id];
  const locked = c.unlockLevel > state.level;
  const sel = state.selectedTool === 'seed' && state.selectedSeed === id ? ' selected' : '';
  const key = ['5', '6', '7', '8', '9', '0'][idx];
  return `<button class="seed-btn${sel}${locked ? ' locked' : ''}" data-seed="${id}">
    <span class="ico">${c.emoji}</span>
    <span><span class="nm">${c.name}</span>${c.loves === seasonOf(state).id ? ' <span class="tag">★ ×2</span>' : ''} <span class="ds">· ${c.days}d · ${c.value}c${c.loves === seasonOf(state).id ? '→' + c.value * 2 : ''} · FREE${locked ? ` · Lv ${c.unlockLevel}` : ''}</span></span>
    <kbd>${key}</kbd></button>`;
}

function shopButton(id) {
  const u = UPGRADES[id];
  const owned = u.once && state.upgrades[id];
  const afford = state.coins >= u.price;
  return `<button class="shop-btn" data-shop="${id}" ${owned || !afford ? 'disabled' : ''}>
    <span class="ico">${u.emoji}</span>
    <span><span class="nm">${u.name}</span> <span class="ds">— ${u.blurb}</span></span>
    <span class="price">${owned ? '✓ Owned' : '🪙 ' + u.price}</span></button>`;
}

game.refreshHud = () => {
  $('coins').textContent = state.coins;
  $('dayLabel').textContent = `Day ${state.day} · ${seasonOf(state).name}`;
  $('weatherLabel').textContent = WEATHERS[state.weather].name;
  $('stat-weather').firstChild.textContent = WEATHERS[state.weather].emoji + ' ';
  $('levelLabel').textContent = `Lv ${state.level}`;
  $('xpFill').style.width = `${Math.min(100, (state.xp / xpNeeded(state.level)) * 100)}%`;

  $('toolList').innerHTML = TOOLS.map(toolButton).join('');
  $('seedList').innerHTML = CROP_ORDER.map(seedButton).join('');

  // season calendar: 4 seasons, 7 day-dots each
  $('calendar').innerHTML = SEASONS.map((s, si) => {
    const dots = Array.from({ length: DAYS_PER_SEASON }, (_, d) => {
      const done = si < state.seasonIndex || (si === state.seasonIndex && d < state.dayInSeason - 1);
      const now = si === state.seasonIndex && d === state.dayInSeason - 1;
      return `<i class="${done ? 'done' : ''} ${now ? 'now' : ''}"></i>`;
    }).join('');
    return `<div class="season-cell${si === state.seasonIndex ? ' active' : ''}">
      <div class="s-name">${s.emoji} ${s.name}</div><div class="s-days">${dots}</div></div>`;
  }).join('');
  const loved = CROP_ORDER.filter((id) => CROPS[id].loves === seasonOf(state).id);
  $('seasonBonus').textContent = `★ ${seasonOf(state).name} rewards: ${loved.map((id) => CROPS[id].name).join(' + ')} sell ×2 and grow +1/day.`;

  // forecast: today + next two days
  const days = [['Today', state.weather], ['Tomorrow', state.forecast[0]], ['Day after', state.forecast[1]]];
  $('forecast').innerHTML = days.map(([label, w], i) =>
    `<div class="fc-day${i === 0 ? ' today' : ''}"><div class="fc-ico">${WEATHERS[w].emoji}</div>${label}<br><b>${WEATHERS[w].name}</b></div>`).join('');

  $('shop').innerHTML = Object.keys(UPGRADES).map(shopButton).join('') +
    `<p class="tip">Compost on hand: ${state.fertilizer} use${state.fertilizer === 1 ? '' : 's'}.</p>`;

  $('log').innerHTML = state.log.slice(0, 4).map((l) => `<li>${l}</li>`).join('');

  const items = CROP_ORDER.filter((id) => state.inventory[id] > 0)
    .map((id) => `${CROPS[id].emoji} ${CROPS[id].name} <b>×${state.inventory[id]}</b>`).join(' · ');
  $('harvestList').innerHTML = items || 'Nothing harvested yet — plant, water, harvest!';
  const value = harvestValue(state);
  $('btn-sell').disabled = value <= 0;
  $('sellValue').textContent = value > 0 ? `Worth ${value} coins now` : '';
};

// --- events ---------------------------------------------------------------
$('toolList').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-tool]');
  if (btn) game.selectTool(btn.dataset.tool);
});
$('seedList').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-seed]');
  if (btn) game.selectSeed(btn.dataset.seed);
});
$('shop').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-shop]');
  if (!btn || btn.disabled) return;
  const r = buyUpgrade(state, btn.dataset.shop);
  game.toast(r.msg);
  if (r.ok) { sfx.coin(); saveGame(state); }
  else sfx.error();
  game.refreshHud();
});
$('btn-sell').addEventListener('click', () => {
  const total = sellAll(state);
  if (total > 0) {
    game.toast(`💰 Sold the harvest for ${total} coins!`);
    sfx.coin();
    saveGame(state);
  }
  game.refreshHud();
});
$('btn-endday').addEventListener('click', () => game.endDay());
$('btn-sound').addEventListener('click', () => game.toggleSound());
$('btn-help').addEventListener('click', () => game.toggleHelp());
$('btn-close-help').addEventListener('click', () => game.toggleHelp());
document.addEventListener('pointerdown', () => { unlockAudio(); if (!isMuted()) startMusic(); }, { once: true });
if (isMuted()) $('btn-sound').textContent = '🔇';

bindInput(game);
game.refreshHud();
game.updateHint();

// --- loop -----------------------------------------------------------------
let last = performance.now();
function frame(now) {
  const t = now;
  // decay the growth-pop flash
  for (const bed of state.beds) if (bed.pop > 0) bed.pop = Math.max(0, bed.pop - 0.02);
  // particles
  for (const p of game.view.particles) { p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.life -= 1; }
  game.view.particles = game.view.particles.filter((p) => p.life > 0);
  for (const f of game.view.floaters) { f.y -= 0.6; f.life -= 1; }
  game.view.floaters = game.view.floaters.filter((f) => f.life > 0);
  render(ctx, state, game.view, t);
  last = now;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
