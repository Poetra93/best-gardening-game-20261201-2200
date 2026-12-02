// crops.js — every crop in Kebon Lega: its schedule, value, season love and look.
// Seeds are free; the choice is what to plant now versus what the season rewards.
export const CROPS = {
  kangkung: {
    id: 'kangkung', name: 'Kangkung', emoji: '🥬', latin: 'Water spinach',
    days: 1, value: 4, waterNeed: 0.3, unlockLevel: 1,
    loves: 'hujan', blurb: 'Grows in a day. Quick coins, small coins.',
    leaf: '#3fae4a', fruit: '#7ed957', stem: '#2e8b3a',
  },
  cabe: {
    id: 'cabe', name: 'Cabé Rawit', emoji: '🌶️', latin: 'Bird chili',
    days: 2, value: 9, waterNeed: 0.4, unlockLevel: 1,
    loves: 'halodo', blurb: 'Hot little chilies. Fast and feisty.',
    leaf: '#2f9e44', fruit: '#e03131', stem: '#2b7a33',
  },
  tomat: {
    id: 'tomat', name: 'Tomat Héjo', emoji: '🍅', latin: 'Green tomato',
    days: 3, value: 15, waterNeed: 0.5, unlockLevel: 1,
    loves: 'semi', blurb: 'A steady three-day earner.',
    leaf: '#37a34a', fruit: '#f76707', stem: '#2b7a33',
  },
  bonteng: {
    id: 'bonteng', name: 'Bonténg', emoji: '🥒', latin: 'Cucumber',
    days: 3, value: 14, waterNeed: 0.6, unlockLevel: 2,
    loves: 'hujan', blurb: 'Thirsty, but the rainy season loves it back.',
    leaf: '#40a845', fruit: '#69b34c', stem: '#2b7a33',
  },
  wortel: {
    id: 'wortel', name: 'Wortel', emoji: '🥕', latin: 'Carrot',
    days: 4, value: 22, waterNeed: 0.45, unlockLevel: 3,
    loves: 'gugur', blurb: 'Slow, patient, and worth the wait.',
    leaf: '#2f9e44', fruit: '#f76707', stem: '#2b7a33',
  },
  jagong: {
    id: 'jagong', name: 'Jagong', emoji: '🌽', latin: 'Corn',
    days: 5, value: 35, waterNeed: 0.55, unlockLevel: 4,
    loves: 'halodo', blurb: 'Five days tall. The big harvest.',
    leaf: '#4caf50', fruit: '#ffd43b', stem: '#2e8b3a',
  },
};

export const CROP_ORDER = ['kangkung', 'cabe', 'tomat', 'bonteng', 'wortel', 'jagong'];

// Growth stage of a bed: 0 seed, 1 sprout, 2 growing, 3 ripe.
export function growthStage(bed) {
  if (!bed.crop) return -1;
  const crop = CROPS[bed.crop];
  const p = Math.min(1, bed.growth / crop.days);
  if (bed.dead) return 4;
  if (p >= 1) return 3;
  if (p >= 0.62) return 2;
  if (p >= 0.25) return 1;
  return 0;
}

export function isRipe(bed) {
  return bed.crop && !bed.dead && bed.growth >= CROPS[bed.crop].days;
}

export function daysLeft(bed) {
  if (!bed.crop) return 0;
  return Math.max(0, Math.ceil(CROPS[bed.crop].days - bed.growth));
}

// Sell price of one unit, doubled when the crop's loved season is running.
export function sellPrice(cropId, seasonId) {
  const crop = CROPS[cropId];
  return crop.value * (crop.loves === seasonId ? 2 : 1);
}
