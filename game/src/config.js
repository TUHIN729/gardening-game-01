// Skyroot Garden — crop, season and balance constants.
// A floating sky-island garden: every crop has a favourite season, a growth
// schedule and a coin value. Planting in-season grows fast and pays double.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;
export const COLS = 6;
export const ROWS = 4;
export const DAYS_PER_SEASON = 7;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const SEASON_COLORS = ['#7ec850', '#f2b134', '#e07b39', '#7fb8e8'];
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASONS.length; // 28 days, one year

// seasonIndex -> crops that love it (grow 1 day faster, pay double at harvest)
export const CROPS = [
  { id: 'sunpepper', name: 'Sunpepper', color: '#ff5a3c', leaf: '#2e9e4f', days: 2, cost: 3, value: 8,  season: 1, glyph: '🌶' },
  { id: 'moonmelon', name: 'Moonmelon', color: '#b78cff', leaf: '#3f7d3a', days: 3, cost: 5, value: 16, season: 0, glyph: '🍈' },
  { id: 'starbean',  name: 'Starbean',  color: '#ffd23f', leaf: '#2e9e4f', days: 4, cost: 6, value: 26, season: 1, glyph: '⭐' },
  { id: 'cloudberry', name: 'Cloudberry', color: '#5ec8e8', leaf: '#3a7d5a', days: 3, cost: 5, value: 15, season: 2, glyph: '🫐' },
  { id: 'snowturnip', name: 'Snowturnip', color: '#f4f6ff', leaf: '#4a8f6a', days: 2, cost: 4, value: 11, season: 3, glyph: '🥕' },
];

export const PEST_NAMES = ['Aphid', 'Snail', 'Sky-moth'];
export const WEATHERS = ['sunny', 'cloudy', 'rainy'];
export const START_COINS = 30;
export const START_SEEDS = { sunpepper: 4, moonmelon: 3, starbean: 2, cloudberry: 3, snowturnip: 2 };
export const WATER_PER_CAN = 55;
export const GROW_MOISTURE = 30;
export const PEST_PENALTY_STAGE = 1;
export const COMBO_BONUS = 5; // extra coins per harvest past the 2nd of one crop in a day

export function seasonOfDay(day) {
  return Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length;
}
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}
// Growth days for a crop planted on `day` (in-season crops grow one day faster).
export function growthDays(crop, day) {
  return Math.max(1, crop.days - (crop.season === seasonOfDay(day) ? 1 : 0));
}
// Harvest value: double when the crop's favourite season matches the harvest day.
export function harvestValue(crop, day) {
  return crop.value * (crop.season === seasonOfDay(day) ? 2 : 1);
}
