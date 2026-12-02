// weather.js — four Sundanese seasons of seven days, and the weather that waters the beds.
// Rain is a gift: it wets every bed and refills the can for free.
export const SEASONS = [
  { id: 'semi', name: 'Semi', emoji: '🌸', sky: ['#bfe3ff', '#e8f6d8'], ground: '#8ec06a',
    blurb: 'Spring. Tomat Héjo doubles in value.', rain: 0.25, cloud: 0.35 },
  { id: 'halodo', name: 'Halodo', emoji: '☀️', sky: ['#ffe9a8', '#fff6d8'], ground: '#a8b45e',
    blurb: 'Dry season. Cabé Rawit and Jagong double — water often!', rain: 0.12, cloud: 0.25 },
  { id: 'gugur', name: 'Gugur', emoji: '🍂', sky: ['#ffd9a0', '#f3e2c0'], ground: '#b0924f',
    blurb: 'Autumn. Wortel doubles; leaves drift over the beds.', rain: 0.28, cloud: 0.42 },
  { id: 'hujan', name: 'Hujan', emoji: '🌧️', sky: ['#a8c4d8', '#cfdde8'], ground: '#6da05e',
    blurb: 'Rainy season. Kangkung and Bonténg double — rain waters free.', rain: 0.55, cloud: 0.25 },
];

export const WEATHERS = {
  sunny: { emoji: '☀️', name: 'Sunny', dry: 0.5 },
  cloudy: { emoji: '⛅', name: 'Cloudy', dry: 0.35 },
  rainy: { emoji: '🌧️', name: 'Rainy', dry: 0 },
};

// Roll one day of weather for a season. `rnd` is a () => [0,1) function (seedable).
export function rollWeather(season, rnd) {
  const r = rnd();
  if (r < season.rain) return 'rainy';
  if (r < season.rain + season.cloud) return 'cloudy';
  return 'sunny';
}

export function seasonById(id) {
  return SEASONS.find((s) => s.id === id) || SEASONS[0];
}
