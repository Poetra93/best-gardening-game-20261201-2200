// state.js — the garden's state: beds, coins, seasons, inventory, upgrades.
// Water and soil carry between days: moisture is spent, not reset.
import { CROPS, CROP_ORDER, isRipe, sellPrice } from './crops.js';
import { SEASONS, rollWeather } from './weather.js';

export const BED_COLS = 4;
export const BED_ROWS = 3;
export const BASE_BEDS = 12;
export const DAYS_PER_SEASON = 7;

export const UPGRADES = {
  beds: { id: 'beds', name: 'Extra bed row', emoji: '🛏️', price: 60,
    blurb: '+4 beds', once: true },
  can: { id: 'can', name: 'Big watering can', emoji: '🚿', price: 40,
    blurb: 'Holds 15 water', once: true },
  sprinkler: { id: 'sprinkler', name: 'Bamboo sprinkler', emoji: '🎋', price: 80,
    blurb: 'Waters 3 driest beds', once: true },
  scarecrow: { id: 'scarecrow', name: 'Scarecrow', emoji: '🧑‍🌾', price: 50,
    blurb: 'Pests half as often', once: true },
  fertilizer: { id: 'fertilizer', name: 'Compost sack', emoji: '🪱', price: 25,
    blurb: '+5 uses', once: false },
};

export function newBed() {
  return { tilled: false, crop: null, growth: 0, moisture: 0, dryDays: 0, pest: false, fertilized: false, dead: false, pop: 0 };
}

export function newGame() {
  const state = {
    coins: 20, xp: 0, level: 1,
    day: 1, seasonIndex: 0, dayInSeason: 1,
    weather: 'sunny', forecast: ['sunny', 'cloudy', 'sunny'],
    canWater: 10, canMax: 10, fertilizer: 2,
    beds: Array.from({ length: 16 }, () => newBed()),
    bedsUnlocked: BASE_BEDS,
    inventory: { kangkung: 0, cabe: 0, tomat: 0, bonteng: 0, wortel: 0, jagong: 0 },
    upgrades: { beds: false, can: false, sprinkler: false, scarecrow: false },
    selectedTool: 'water', selectedSeed: 'kangkung',
    log: [], muted: false,
    stats: { planted: 0, harvested: 0, earned: 0, pestsShooed: 0 },
  };
  logEvent(state, '🌱 Wilujeng sumping! Welcome to Kebon Lega. Seeds are free — plant away.');
  return state;
}

export function seasonOf(state) {
  return SEASONS[state.seasonIndex];
}

export function xpNeeded(level) {
  return 20 * level;
}

export function addXp(state, n) {
  state.xp += n;
  while (state.xp >= xpNeeded(state.level)) {
    state.xp -= xpNeeded(state.level);
    state.level += 1;
    const unlocked = CROP_ORDER.filter((id) => CROPS[id].unlockLevel === state.level);
    logEvent(state, `⭐ Level ${state.level}! ${unlocked.length ? 'New seed: ' + unlocked.map((id) => CROPS[id].name).join(', ') : 'The garden grows with you.'}`);
  }
}

export function logEvent(state, text) {
  state.log.unshift(text);
  if (state.log.length > 6) state.log.length = 6;
}

export function harvestValue(state) {
  let total = 0;
  for (const id of CROP_ORDER) total += state.inventory[id] * sellPrice(id, seasonOf(state).id);
  return total;
}

export function sellAll(state) {
  const total = harvestValue(state);
  if (total <= 0) return 0;
  for (const id of CROP_ORDER) state.inventory[id] = 0;
  state.coins += total;
  state.stats.earned += total;
  logEvent(state, `💰 Sold the harvest for ${total} coins.`);
  return total;
}

// --- day cycle ------------------------------------------------------------
export function endDay(state, rnd) {
  const season = seasonOf(state);
  const weather = state.weather;
  let grew = 0, wilted = 0, died = 0;
  for (const bed of state.beds.slice(0, state.bedsUnlocked)) {
    if (!bed.crop || bed.dead) continue;
    if (bed.pest) { wilted += 0; continue; }
    if (bed.moisture > 0.15) {
      let gain = 1;
      if (CROPS[bed.crop].loves === season.id) gain += 1;
      if (bed.fertilized) { gain += 1; bed.fertilized = false; }
      bed.growth = Math.min(CROPS[bed.crop].days, bed.growth + gain);
      bed.pop = 1;
      grew += 1;
      bed.dryDays = 0;
    } else {
      bed.dryDays += 1;
      if (bed.dryDays >= 3) { bed.dead = true; died += 1; }
      else if (bed.dryDays >= 2) wilted += 1;
    }
    bed.moisture = Math.max(0, bed.moisture - (weather === 'rainy' ? 0 : 0.45));
  }

  // advance the calendar
  state.day += 1;
  state.dayInSeason += 1;
  if (state.dayInSeason > DAYS_PER_SEASON) {
    state.dayInSeason = 1;
    state.seasonIndex = (state.seasonIndex + 1) % SEASONS.length;
    logEvent(state, `🗓️ A new season begins: ${seasonOf(state).name}! ${seasonOf(state).blurb}`);
  }

  // tomorrow's weather
  state.weather = state.forecast[0];
  state.forecast = [state.forecast[1], state.forecast[2], rollWeather(seasonOf(state), rnd)];
  if (state.weather === 'rainy') {
    for (const bed of state.beds.slice(0, state.bedsUnlocked)) bed.moisture = 1;
    state.canWater = state.canMax;
    logEvent(state, '🌧️ Rain! Every bed is watered and the can is full — free.');
  }

  // sprinkler waters the three driest beds
  if (state.upgrades.sprinkler) {
    const dry = state.beds.slice(0, state.bedsUnlocked)
      .filter((b) => b.crop && !b.dead)
      .sort((a, b) => a.moisture - b.moisture).slice(0, 3);
    for (const b of dry) b.moisture = 1;
    if (dry.length) logEvent(state, '🎋 The bamboo sprinkler watered the driest beds.');
  }

  // a pest may visit
  const pestChance = state.upgrades.scarecrow ? 0.18 : 0.35;
  if (rnd() < pestChance) {
    const planted = state.beds.slice(0, state.bedsUnlocked)
      .map((b, i) => ({ b, i })).filter(({ b }) => b.crop && !b.dead && !b.pest);
    if (planted.length) {
      const pick = planted[Math.floor(rnd() * planted.length)];
      pick.b.moisture = pick.b.moisture; // pest does not dry soil
      pick.b.pest = true;
      logEvent(state, `🐛 A pest moved into a ${CROPS[pick.b.crop].name} bed! Click it to shoo it away.`);
    }
  }

  addXp(state, 2);
  return { grew, wilted, died, weather: state.weather, season: seasonOf(state) };
}

// --- player actions -------------------------------------------------------
export function plantSeed(state, bedIndex, seedId) {
  const bed = state.beds[bedIndex];
  if (!bed || bedIndex >= state.bedsUnlocked) return { ok: false, msg: 'That bed is not built yet.' };
  if (!bed.tilled) return { ok: false, msg: 'Till the soil first (hoe).' };
  if (bed.crop) return { ok: false, msg: 'Something already grows here.' };
  if (CROPS[seedId].unlockLevel > state.level) return { ok: false, msg: `${CROPS[seedId].name} unlocks at level ${CROPS[seedId].unlockLevel}.` };
  bed.crop = seedId; bed.growth = 0; bed.dryDays = 0; bed.dead = false; bed.pop = 1;
  state.stats.planted += 1;
  addXp(state, 2);
  return { ok: true, msg: `Planted ${CROPS[seedId].name} — free, as always.` };
}

export function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || bedIndex >= state.bedsUnlocked) return { ok: false, msg: 'That bed is not built yet.' };
  if (state.canWater <= 0) return { ok: false, msg: 'The can is empty — press R at the well to refill (free).' };
  if (!bed.crop) return { ok: false, msg: 'Nothing planted here to water.' };
  if (bed.moisture >= 0.99) return { ok: false, msg: 'This soil is already soaked.' };
  bed.moisture = 1; bed.dryDays = 0;
  state.canWater -= 1;
  addXp(state, 1);
  return { ok: true, msg: 'Splish! Soil watered.' };
}

export function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || bedIndex >= state.bedsUnlocked) return { ok: false, msg: 'That bed is not built yet.' };
  if (!bed.crop) return { ok: false, msg: 'Nothing grows here yet.' };
  if (bed.dead) {
    bed.crop = null; bed.growth = 0; bed.dead = false; bed.tilled = false;
    return { ok: true, msg: 'Cleared the withered plant. Till again to replant.' };
  }
  if (!isRipe(bed)) return { ok: false, msg: `${CROPS[bed.crop].name} needs ${Math.ceil(CROPS[bed.crop].days - bed.growth)} more day(s).` };
  const id = bed.crop;
  state.inventory[id] += 1;
  state.stats.harvested += 1;
  bed.crop = null; bed.growth = 0; bed.moisture = Math.max(0, bed.moisture - 0.2);
  addXp(state, 5);
  return { ok: true, msg: `Harvested ${CROPS[id].name}! ${sellPrice(id, seasonOf(state).id)} coins when sold${CROPS[id].loves === seasonOf(state).id ? ' (season bonus ×2!)' : ''}.`, crop: id };
}

export function tillBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || bedIndex >= state.bedsUnlocked) return { ok: false, msg: 'That bed is not built yet.' };
  if (bed.crop) return { ok: false, msg: 'A crop grows here — harvest it first.' };
  if (bed.tilled) return { ok: false, msg: 'Already tilled. Pick a seed and plant!' };
  bed.tilled = true; bed.moisture = 0.25;
  addXp(state, 1);
  return { ok: true, msg: 'Soil tilled and ready.' };
}

export function fertilizeBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || bedIndex >= state.bedsUnlocked) return { ok: false, msg: 'That bed is not built yet.' };
  if (state.fertilizer <= 0) return { ok: false, msg: 'No compost left — buy a sack in the shop.' };
  if (!bed.crop || bed.dead) return { ok: false, msg: 'Fertilizer needs a living crop.' };
  if (bed.fertilized) return { ok: false, msg: 'Already fed today.' };
  bed.fertilized = true;
  state.fertilizer -= 1;
  return { ok: true, msg: 'Compost spread — +1 growth tonight.' };
}

export function shooPest(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.pest) return { ok: false };
  bed.pest = false;
  state.stats.pestsShooed += 1;
  addXp(state, 3);
  return { ok: true, msg: 'Pest shooed away! The crop can grow again.' };
}

export function refillCan(state) {
  if (state.canWater >= state.canMax) return { ok: false, msg: 'The can is already full.' };
  state.canWater = state.canMax;
  return { ok: true, msg: 'Can refilled at the well — free, of course.' };
}

export function buyUpgrade(state, id) {
  const up = UPGRADES[id];
  if (!up) return { ok: false, msg: 'No such upgrade.' };
  if (up.once && state.upgrades[id]) return { ok: false, msg: 'Already bought.' };
  if (state.coins < up.price) return { ok: false, msg: `Need ${up.price} coins — sell some harvest first.` };
  state.coins -= up.price;
  if (id === 'beds') state.bedsUnlocked = 16;
  else if (id === 'can') { state.canMax = 15; state.canWater = 15; }
  else if (id === 'fertilizer') state.fertilizer += 5;
  else state.upgrades[id] = true;
  logEvent(state, `🏪 Bought ${up.name} for ${up.price} coins.`);
  return { ok: true, msg: `${up.name} — yours!` };
}

// --- save / load (best effort; the game plays fine without it) -------------
const SAVE_KEY = 'kebon-lega-save-v1';
export function saveGame(state) {
  try {
    const { selectedTool, selectedSeed, ...rest } = state;
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...rest, selectedTool, selectedSeed }));
  } catch (_) { /* storage unavailable; ignore */ }
}
export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.beds)) return null;
    return data;
  } catch (_) { return null; }
}
