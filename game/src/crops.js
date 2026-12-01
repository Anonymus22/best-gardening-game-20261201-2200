// Sunglow Hollow — crop definitions and growth stages.
// Every crop is original: its own name, colours, shape and schedule. A crop grows
// one stage per watered day and is ready after growDays watered days.
const CROPS = [
  {
    id: 'dawnpea',
    name: 'Dawnpea',
    key: '1',
    seedCost: 3,
    sellPrice: 7,
    growDays: 2,
    favSeason: 'spring',
    favLabel: 'loves Spring',
    seedColor: '#8a5a2b',
    leafColor: '#4da34d',
    fruitColor: '#ffcf3d',
    blurb: 'Quick 2-day sprout',
  },
  {
    id: 'glowgourd',
    name: 'Glowgourd',
    key: '2',
    seedCost: 6,
    sellPrice: 16,
    growDays: 4,
    favSeason: 'summer',
    favLabel: 'loves Summer',
    seedColor: '#6b4a1f',
    leafColor: '#3e8f3e',
    fruitColor: '#ff8c1a',
    blurb: 'Steady 4-day gourd',
  },
  {
    id: 'starplum',
    name: 'Starplum',
    key: '3',
    seedCost: 10,
    sellPrice: 30,
    growDays: 5,
    favSeason: 'autumn',
    favLabel: 'loves Autumn',
    seedColor: '#4a2b5a',
    leafColor: '#7a3fa0',
    fruitColor: '#b678e0',
    blurb: 'Prized 5-day plum',
  },
  {
    id: 'mistroot',
    name: 'Mistroot',
    key: '4',
    seedCost: 5,
    sellPrice: 12,
    growDays: 3,
    favSeason: 'winter',
    favLabel: 'loves Winter',
    seedColor: '#2b4a5a',
    leafColor: '#5a9db5',
    fruitColor: '#d7ecff',
    blurb: 'Hardy 3-day root',
  },
];

function cropById(id) {
  for (const c of CROPS) if (c.id === id) return c;
  return null;
}

// Growth stage 0..3 from watered days so far: seed, sprout, growing, ready.
function growthStage(crop, wateredDays) {
  if (wateredDays <= 0) return 0;
  if (wateredDays >= crop.growDays) return 3;
  if (wateredDays >= Math.ceil(crop.growDays * 0.66)) return 2;
  return 1;
}

function stageName(stage) {
  return ['Seed', 'Sprout', 'Growing', 'READY'][stage] || 'Seed';
}

// Harvest value: double when harvested inside the crop's favoured season.
function harvestValue(crop, seasonId) {
  return crop.sellPrice * (seasonId === crop.favSeason ? 2 : 1);
}
