// Sunglow Hollow — all tuning in one place. Change numbers here, never in logic.
// One season lasts SEASON_DAYS days and is split into four short seasons; each
// crop pays double when it is harvested in the season it loves.
const CONFIG = {
  title: 'SUNGLOW HOLLOW',
  subtitle: 'a four-season garden',
  canvasWidth: 1280,
  canvasHeight: 720,

  seasonDays: 14,
  targetCoins: 120,
  startCoins: 40,
  startSeeds: { dawnpea: 4, glowgourd: 2, starplum: 1, mistroot: 2 },

  // Day ranges (1-based) for each season of the run.
  seasons: [
    { id: 'spring', name: 'Spring', firstDay: 1, lastDay: 3, color: '#7ec850', sky: '#bfe8a8' },
    { id: 'summer', name: 'Summer', firstDay: 4, lastDay: 7, color: '#f2b705', sky: '#ffe9a8' },
    { id: 'autumn', name: 'Autumn', firstDay: 8, lastDay: 10, color: '#e07840', sky: '#ffd9b0' },
    { id: 'winter', name: 'Winter', firstDay: 11, lastDay: 14, color: '#7fb2e0', sky: '#d7ecff' },
  ],

  // Moisture 0..100. A crop only grows on a day it ends with moisture above the bar.
  moistureStart: 55,
  moistureWaterAdd: 55,
  moistureDailyLoss: 34,
  moistureGrowthBar: 25,
  rainDays: [4, 9],
  rainAdd: 50,

  // Garden geometry.
  bedCols: 6,
  bedRows: 4,
  bedX: 36,
  bedY: 148,
  bedGap: 10,
  plotW: 112,
  plotH: 92,

  // Star grades at the end of day 14.
  stars: [
    { coins: 120, stars: 1, label: 'Garden Keeper' },
    { coins: 160, stars: 2, label: 'Season Master' },
    { coins: 210, stars: 3, label: 'Legend of the Hollow' },
  ],

  // Juice.
  particleMax: 240,
  floaterLife: 900,
  shakeOnHarvest: 3,
};

// Season lookup: which season owns a given day number.
function seasonForDay(day) {
  for (const s of CONFIG.seasons) {
    if (day >= s.firstDay && day <= s.lastDay) return s;
  }
  return CONFIG.seasons[CONFIG.seasons.length - 1];
}

// Coins shown with a little coin glyph.
function coinText(n) {
  return '◉ ' + n;
}
