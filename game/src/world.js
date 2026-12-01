// Sunglow Hollow — garden state: beds, soil moisture, days, seasons,
// seed & harvest inventory, coins, particles and floating score text.
// Pure game logic: no drawing and no DOM here.
const World = {
  phase: 'title', // 'title' | 'play' | 'won' | 'lost'
  day: 1,
  coins: CONFIG.startCoins,
  seeds: {},
  harvest: {},
  plots: [],
  selectedTool: 'can', // 'can' | crop id
  particles: [],
  floaters: [],
  shake: 0,
  time: 0,
  rainedToday: false,
  muted: false,
  message: '',
  messageUntil: 0,
  result: null, // { won, stars, label, coins } once the season ends
  rngState: 1234567,
};

function worldReset() {
  World.phase = 'title';
  World.day = 1;
  World.coins = CONFIG.startCoins;
  World.seeds = {};
  World.harvest = {};
  for (const c of CROPS) {
    World.seeds[c.id] = CONFIG.startSeeds[c.id] || 0;
    World.harvest[c.id] = 0;
  }
  World.plots = [];
  for (let i = 0; i < CONFIG.bedCols * CONFIG.bedRows; i++) {
    World.plots.push({ crop: null, wateredDays: 0, moisture: CONFIG.moistureStart, justPlanted: 0 });
  }
  World.selectedTool = 'can';
  World.particles = [];
  World.floaters = [];
  World.shake = 0;
  World.time = 0;
  World.rainedToday = false;
  World.message = '';
  World.messageUntil = 0;
  World.result = null;
  World.rngState = 1234567;
}

function worldStart() {
  World.phase = 'play';
  World.message = 'Plant seeds, water them, harvest before Day 14 ends!';
  World.messageUntil = World.time + 4200;
}

// Small deterministic RNG so staged shots never depend on luck.
function worldRand() {
  World.rngState = (World.rngState * 1664525 + 1013904223) >>> 0;
  return World.rngState / 4294967296;
}

function plotAt(col, row) {
  if (col < 0 || col >= CONFIG.bedCols || row < 0 || row >= CONFIG.bedRows) return null;
  return World.plots[row * CONFIG.bedCols + col];
}

function plotCropStage(plot) {
  if (!plot.crop) return -1;
  return growthStage(plot.crop, plot.wateredDays);
}

function plotIsReady(plot) {
  return plot.crop !== null && plot.wateredDays >= plot.crop.growDays;
}

// Plant the selected seed into an empty plot. Returns true on success.
function worldPlant(plot, cropId) {
  if (World.phase !== 'play' || !plot || plot.crop) return false;
  const crop = cropById(cropId);
  if (!crop || (World.seeds[cropId] || 0) <= 0) return false;
  World.seeds[cropId] -= 1;
  plot.crop = crop;
  plot.wateredDays = 0;
  plot.justPlanted = 1;
  spawnParticles(plotCenter(plot), crop.leafColor, 8);
  addFloater(plotCenter(plot), crop.name + ' planted', '#2f6b2f');
  AudioSys.plant();
  return true;
}

// Water a plot: soil moisture jumps, droplets fly.
function worldWater(plot) {
  if (World.phase !== 'play' || !plot) return false;
  const before = plot.moisture;
  plot.moisture = Math.min(100, plot.moisture + CONFIG.moistureWaterAdd);
  if (plot.moisture === before) return false;
  spawnDroplets(plotCenter(plot));
  addFloater(plotCenter(plot), '+' + Math.round(plot.moisture - before) + ' water', '#2b7fd4');
  AudioSys.water();
  return true;
}

// Harvest a ready crop. Favoured-season crops pay double.
function worldHarvest(plot) {
  if (World.phase !== 'play' || !plot || !plotIsReady(plot)) return false;
  const crop = plot.crop;
  const season = seasonForDay(World.day);
  const value = harvestValue(crop, season.id);
  const bonus = season.id === crop.favSeason;
  World.coins += value;
  World.harvest[crop.id] += 1;
  plot.crop = null;
  plot.wateredDays = 0;
  plot.moisture = Math.max(plot.moisture, 40);
  World.shake = CONFIG.shakeOnHarvest;
  spawnParticles(plotCenter(plot), crop.fruitColor, 16);
  addFloater(plotCenter(plot), '+' + value + ' coins' + (bonus ? '  ★ SEASON BONUS ×2!' : ''), bonus ? '#b8860b' : '#8a6d00');
  AudioSys.harvest(bonus);
  return true;
}

// Buy one seed of a crop with coins.
function worldBuySeed(cropId) {
  if (World.phase !== 'play') return false;
  const crop = cropById(cropId);
  if (!crop || World.coins < crop.seedCost) {
    World.message = 'Not enough coins for ' + (crop ? crop.name : 'seeds') + '!';
    World.messageUntil = World.time + 1800;
    AudioSys.deny();
    return false;
  }
  World.coins -= crop.seedCost;
  World.seeds[cropId] += 1;
  AudioSys.buy();
  return true;
}

// End the day: crops grow only on plots still moist enough, soil dries,
// rain (fixed days) re-wets everything, then the season may end.
function worldEndDay() {
  if (World.phase !== 'play') return false;
  const raining = CONFIG.rainDays.indexOf(World.day) !== -1;
  World.rainedToday = raining;
  for (const plot of World.plots) {
    if (plot.crop && plot.moisture > CONFIG.moistureGrowthBar) plot.wateredDays += 1;
    plot.moisture = Math.max(0, plot.moisture - CONFIG.moistureDailyLoss);
    if (raining) plot.moisture = Math.min(100, plot.moisture + CONFIG.rainAdd);
    plot.justPlanted = 0;
  }
  AudioSys.endDay();
  if (World.day >= CONFIG.seasonDays) {
    finishSeason();
    return true;
  }
  World.day += 1;
  World.message = raining
    ? 'Day ' + World.day + ' — rain fell overnight, the soil is wet!'
    : 'Day ' + World.day + ' of ' + CONFIG.seasonDays + ' — ' + seasonForDay(World.day).name;
  World.messageUntil = World.time + 2600;
  return true;
}

function finishSeason() {
  const coins = World.coins;
  let stars = 0;
  let label = 'The garden sleeps…';
  for (const s of CONFIG.stars) {
    if (coins >= s.coins) { stars = s.stars; label = s.label; }
  }
  const won = coins >= CONFIG.targetCoins;
  World.result = { won: won, stars: stars, label: label, coins: coins };
  World.phase = won ? 'won' : 'lost';
  if (won) AudioSys.win(); else AudioSys.lose();
}

function worldRestart() {
  const muted = World.muted;
  worldReset();
  World.muted = muted;
  worldStart();
}

// ---- juice: particles and floating text ----

function plotCenter(plot) {
  const i = World.plots.indexOf(plot);
  const col = i % CONFIG.bedCols;
  const row = Math.floor(i / CONFIG.bedCols);
  return {
    x: CONFIG.bedX + col * (CONFIG.plotW + CONFIG.bedGap) + CONFIG.plotW / 2,
    y: CONFIG.bedY + row * (CONFIG.plotH + CONFIG.bedGap) + CONFIG.plotH / 2,
  };
}

function spawnParticles(at, color, n) {
  for (let k = 0; k < n; k++) {
    if (World.particles.length >= CONFIG.particleMax) break;
    const a = worldRand() * Math.PI * 2;
    const sp = 40 + worldRand() * 120;
    World.particles.push({
      x: at.x, y: at.y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
      life: 500 + worldRand() * 400, age: 0,
      color: color, size: 3 + worldRand() * 4,
    });
  }
}

function spawnDroplets(at) {
  for (let k = 0; k < 12; k++) {
    if (World.particles.length >= CONFIG.particleMax) break;
    World.particles.push({
      x: at.x - 30 + worldRand() * 60, y: at.y - 46,
      vx: (worldRand() - 0.5) * 30, vy: 90 + worldRand() * 90,
      life: 420 + worldRand() * 220, age: 0,
      color: '#4aa3df', size: 3 + worldRand() * 2,
    });
  }
}

function addFloater(at, text, color) {
  World.floaters.push({ x: at.x, y: at.y - 30, text: text, color: color, age: 0, life: CONFIG.floaterLife });
  if (World.floaters.length > 12) World.floaters.shift();
}

function worldTick(dtMs) {
  World.time += dtMs;
  if (World.shake > 0) World.shake = Math.max(0, World.shake - dtMs / 60);
  for (const p of World.particles) {
    p.age += dtMs;
    p.x += (p.vx * dtMs) / 1000;
    p.y += (p.vy * dtMs) / 1000;
    p.vy += 260 * (dtMs / 1000);
  }
  World.particles = World.particles.filter((p) => p.age < p.life);
  for (const f of World.floaters) f.age += dtMs;
  World.floaters = World.floaters.filter((f) => f.age < f.life);
}

worldReset();
