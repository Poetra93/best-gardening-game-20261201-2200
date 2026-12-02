// shots.js — deterministic garden states for the maker's screenshots.
// ?shot=cover | plant | harvest | rain  — each one stages a complete garden:
// beds at several growth stages, the watering can in hand, seed and harvest
// inventories, and the season calendar on screen.
import { CROPS } from './crops.js';
import { newBed } from './state.js';

function setBed(state, i, { tilled = true, crop = null, growth = 0, moisture = 0.7, pest = false, dead = false, fertilized = false } = {}) {
  const bed = newBed();
  bed.tilled = tilled;
  bed.crop = crop;
  bed.growth = growth;
  bed.moisture = moisture;
  bed.pest = pest;
  bed.dead = dead;
  bed.fertilized = fertilized;
  state.beds[i] = bed;
}

// A mixed garden: every crop at a different stage, so one picture tells the story.
function mixedGarden(state) {
  setBed(state, 0, { crop: 'kangkung', growth: 1, moisture: 0.9 });           // ripe
  setBed(state, 1, { crop: 'cabe', growth: 2, moisture: 0.8 });               // ripe
  setBed(state, 2, { crop: 'tomat', growth: 2.1, moisture: 0.6 });            // growing
  setBed(state, 3, { crop: 'bonteng', growth: 1.2, moisture: 0.7 });          // growing
  setBed(state, 4, { crop: 'wortel', growth: 3.1, moisture: 0.5 });           // growing
  setBed(state, 5, { crop: 'jagong', growth: 3.4, moisture: 0.8, fertilized: true });
  setBed(state, 6, { crop: 'cabe', growth: 0.4, moisture: 0.4 });            // sprout
  setBed(state, 7, { crop: 'tomat', growth: 0.1, moisture: 0.9 });            // seed
  setBed(state, 8, { crop: 'kangkung', growth: 1, moisture: 0.3, pest: true }); // ripe + pest
  setBed(state, 9, { crop: 'wortel', growth: 1.6, moisture: 0.2 });           // thirsty
  setBed(state, 10, { tilled: true, moisture: 0.25 });                        // tilled, empty
  setBed(state, 11, { tilled: false });                                       // untilled
}

export const SHOTS = {
  cover: {
    title: 'Kebon Lega — a full garden in Semi',
    apply(state) {
      state.day = 6; state.seasonIndex = 0; state.dayInSeason = 6;
      state.weather = 'sunny'; state.forecast = ['sunny', 'cloudy', 'sunny'];
      state.coins = 48; state.level = 3; state.xp = 12;
      state.canWater = 7; state.canMax = 10; state.fertilizer = 2;
      state.inventory = { kangkung: 3, cabe: 2, tomat: 1, bonteng: 0, wortel: 0, jagong: 0 };
      state.upgrades = { beds: false, can: false, sprinkler: false, scarecrow: true };
      mixedGarden(state);
      state.log = [
        '🌧️ Rain! Every bed is watered and the can is full — free.',
        '🐛 A pest moved into a Kangkung bed! Click it to shoo it away.',
        '⭐ Level 3! New seed: Wortel',
        '💰 Sold the harvest for 31 coins.',
      ];
    },
  },
  plant: {
    title: 'Kebon Lega — planting morning',
    apply(state) {
      state.day = 2; state.seasonIndex = 0; state.dayInSeason = 2;
      state.weather = 'cloudy'; state.forecast = ['cloudy', 'rainy', 'sunny'];
      state.coins = 20; state.level = 1; state.xp = 4;
      state.canWater = 10; state.canMax = 10; state.fertilizer = 2;
      state.inventory = { kangkung: 0, cabe: 0, tomat: 0, bonteng: 0, wortel: 0, jagong: 0 };
      state.upgrades = { beds: false, can: false, sprinkler: false, scarecrow: false };
      setBed(state, 0, { crop: 'kangkung', growth: 0.2, moisture: 0.9 });
      setBed(state, 1, { crop: 'cabe', growth: 0.1, moisture: 0.8 });
      setBed(state, 2, { crop: 'tomat', growth: 0, moisture: 0.7 });
      setBed(state, 3, { tilled: true, moisture: 0.25 });
      setBed(state, 4, { tilled: true, moisture: 0.25 });
      setBed(state, 5, { tilled: false });
      setBed(state, 6, { tilled: false });
      setBed(state, 7, { tilled: false });
      setBed(state, 8, { crop: 'kangkung', growth: 1, moisture: 0.6 });
      setBed(state, 9, { tilled: true, moisture: 0.25 });
      setBed(state, 10, { tilled: false });
      setBed(state, 11, { tilled: false });
      state.selectedSeed = 'tomat';
      state.selectedTool = 'seed';
      state.log = [
        '🌱 Wilujeng sumping! Welcome to Kebon Lega. Seeds are free — plant away.',
        'Planted Tomat Héjo — free, as always.',
      ];
    },
  },
  harvest: {
    title: 'Kebon Lega — harvest day in Halodo',
    apply(state) {
      state.day = 12; state.seasonIndex = 1; state.dayInSeason = 5;
      state.weather = 'sunny'; state.forecast = ['sunny', 'sunny', 'cloudy'];
      state.coins = 86; state.level = 4; state.xp = 30;
      state.canWater = 4; state.canMax = 15; state.fertilizer = 5;
      state.inventory = { kangkung: 4, cabe: 5, tomat: 3, bonteng: 2, wortel: 1, jagong: 2 };
      state.upgrades = { beds: true, can: true, sprinkler: true, scarecrow: true };
      state.bedsUnlocked = 16;
      setBed(state, 0, { crop: 'jagong', growth: 5, moisture: 0.7 });
      setBed(state, 1, { crop: 'cabe', growth: 2, moisture: 0.8 });
      setBed(state, 2, { crop: 'tomat', growth: 3, moisture: 0.6 });
      setBed(state, 3, { crop: 'wortel', growth: 4, moisture: 0.5 });
      setBed(state, 4, { crop: 'kangkung', growth: 1, moisture: 0.9 });
      setBed(state, 5, { crop: 'bonteng', growth: 3, moisture: 0.7 });
      setBed(state, 6, { crop: 'jagong', growth: 4.2, moisture: 0.4 });
      setBed(state, 7, { crop: 'cabe', growth: 2, moisture: 0.3 });
      setBed(state, 8, { crop: 'tomat', growth: 1.4, moisture: 0.8 });
      setBed(state, 9, { crop: 'wortel', growth: 2.2, moisture: 0.6 });
      setBed(state, 10, { crop: 'kangkung', growth: 0.3, moisture: 0.9 });
      setBed(state, 11, { crop: 'bonteng', growth: 0.2, moisture: 0.8 });
      setBed(state, 12, { crop: 'jagong', growth: 2.6, moisture: 0.5 });
      setBed(state, 13, { crop: 'cabe', growth: 0.6, moisture: 0.7 });
      setBed(state, 14, { tilled: true, moisture: 0.25 });
      setBed(state, 15, { tilled: true, moisture: 0.25 });
      state.selectedTool = 'harvest';
      state.log = [
        '💰 Sold the harvest for 64 coins.',
        '🎋 The bamboo sprinkler watered the driest beds.',
        '⭐ Level 4! New seed: Jagong',
      ];
    },
  },
  rain: {
    title: 'Kebon Lega — rainy season in Hujan',
    apply(state) {
      state.day = 24; state.seasonIndex = 3; state.dayInSeason = 3;
      state.weather = 'rainy'; state.forecast = ['rainy', 'rainy', 'cloudy'];
      state.coins = 63; state.level = 3; state.xp = 8;
      state.canWater = 10; state.canMax = 10; state.fertilizer = 1;
      state.inventory = { kangkung: 2, cabe: 0, tomat: 0, bonteng: 3, wortel: 0, jagong: 0 };
      state.upgrades = { beds: false, can: false, sprinkler: false, scarecrow: false };
      setBed(state, 0, { crop: 'bonteng', growth: 3, moisture: 1 });
      setBed(state, 1, { crop: 'kangkung', growth: 1, moisture: 1 });
      setBed(state, 2, { crop: 'bonteng', growth: 2.2, moisture: 1 });
      setBed(state, 3, { crop: 'kangkung', growth: 0.5, moisture: 1 });
      setBed(state, 4, { crop: 'tomat', growth: 2.4, moisture: 1 });
      setBed(state, 5, { crop: 'cabe', growth: 1.6, moisture: 1 });
      setBed(state, 6, { crop: 'wortel', growth: 3.2, moisture: 1 });
      setBed(state, 7, { crop: 'jagong', growth: 1.8, moisture: 1 });
      setBed(state, 8, { crop: 'bonteng', growth: 0.4, moisture: 1 });
      setBed(state, 9, { crop: 'kangkung', growth: 1, moisture: 1 });
      setBed(state, 10, { tilled: true, moisture: 1 });
      setBed(state, 11, { tilled: false, moisture: 1 });
      state.selectedTool = 'water';
      state.log = [
        '🌧️ Rain! Every bed is watered and the can is full — free.',
        '🗓️ A new season begins: Hujan! Rainy season. Kangkung and Bonténg double — rain waters free.',
      ];
    },
  },
};

export function applyShot(state, name) {
  const shot = SHOTS[name];
  if (!shot) return false;
  shot.apply(state);
  return true;
}

export function shotTitle(name) {
  return SHOTS[name] ? SHOTS[name].title : 'Kebon Lega';
}

export { CROPS };
