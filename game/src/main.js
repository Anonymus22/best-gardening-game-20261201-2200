// Sunglow Hollow — game loop, day flow and the self-test hook.
// ?selftest=1 runs a full happy-path cycle headlessly (plant, water, end days,
// harvest, win, restart) and writes PASS/FAIL into #selftest for the playtest.
const Main = {
  lastTs: 0,
  started: false,

  boot() {
    inputAttach();
    const staged = Shots.apply();
    if (!staged && new URLSearchParams(window.location.search).get('selftest') === '1') {
      this.selftest();
      return;
    }
    const loop = (ts) => {
      if (!this.lastTs) this.lastTs = ts;
      const dt = Math.min(100, ts - this.lastTs);
      this.lastTs = ts;
      worldTick(dt);
      render();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    this.started = true;
  },

  // Headless happy-path test: no rendering loop, just the world logic.
  selftest() {
    const out = [];
    const check = (name, ok) => out.push((ok ? 'PASS' : 'FAIL') + ' ' + name);
    try {
      worldReset();
      check('fresh world starts on title', World.phase === 'title');
      worldStart();
      check('start enters play', World.phase === 'play');

      // Plant a Dawnpea in Spring (Day 1), water it, end two days.
      const plot = World.plots[0];
      check('plant dawnpea', worldPlant(plot, 'dawnpea') === true);
      check('seed spent', World.seeds.dawnpea === CONFIG.startSeeds.dawnpea - 1);
      check('plant on occupied bed refused', worldPlant(plot, 'dawnpea') === false);
      check('water plot', worldWater(plot) === true);
      worldEndDay();
      check('day advanced to 2', World.day === 2);
      worldWater(plot);
      worldEndDay();
      check('day advanced to 3', World.day === 3);
      check('dawnpea ready after 2 watered days', plotIsReady(plot) === true);
      const coinsBefore = World.coins;
      check('harvest ready crop', worldHarvest(plot) === true);
      check('spring bonus doubles dawnpea (7 -> 14)', World.coins - coinsBefore === 14);

      // Dry soil stalls growth: plant, never water, end a day.
      const dry = World.plots[1];
      worldPlant(dry, 'glowgourd');
      dry.moisture = 0;
      worldEndDay();
      check('dry soil stalls growth', dry.wateredDays === 0);

      // Buying seeds and the coin check.
      World.coins = 2;
      check('cannot buy with too few coins', worldBuySeed('starplum') === false);
      World.coins = 20;
      check('buy starplum seed', worldBuySeed('starplum') === true && World.seeds.starplum === CONFIG.startSeeds.starplum + 1);

      // Run to the end of the season and force a win.
      World.coins = 130;
      while (World.phase === 'play') worldEndDay();
      check('season ends won at 130 coins', World.phase === 'won');
      check('one star at 130 coins', World.result && World.result.stars === 1);

      // Restart is instant and clean.
      worldRestart();
      check('restart returns to day 1 in play', World.phase === 'play' && World.day === 1);
      check('restart restores coins', World.coins === CONFIG.startCoins);
      check('restart empties beds', World.plots.every((p) => p.crop === null));

      // A losing season.
      World.coins = 10;
      while (World.phase === 'play') worldEndDay();
      check('season ends lost at 10 coins', World.phase === 'lost');
      check('zero stars at 10 coins', World.result && World.result.stars === 0);
    } catch (e) {
      out.push('FAIL exception: ' + e.message);
    }
    const failed = out.some((line) => line.indexOf('FAIL') === 0);
    const summary = (failed ? 'SELFTEST FAIL' : 'SELFTEST PASS') + ' | ' + out.join(' | ');
    window.__selftest = summary;
    const el = document.getElementById('selftest');
    if (el) {
      el.style.display = 'block';
      el.textContent = summary;
    }
    document.title = summary;
  },
};

window.addEventListener('DOMContentLoaded', function () {
  Main.boot();
});
