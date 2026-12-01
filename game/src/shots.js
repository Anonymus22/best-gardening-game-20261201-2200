// Sunglow Hollow — deterministic staged scenes behind ?shot=.
// Each scene composes one mid-action moment with a FIXED state (no randomness),
// and every scene shows all four required elements: beds with crops at several
// growth stages, the watering can in hand, the seed & harvest inventory, and
// the season calendar on screen.
const Shots = {
  name: null,

  apply() {
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    if (!shot) return false;
    this.name = shot;
    worldReset();
    World.phase = 'play';
    World.selectedTool = 'can';
    if (shot === 'cover') this.cover();
    else if (shot === 'planting') this.planting();
    else if (shot === 'harvest') this.harvest();
    else if (shot === 'finale') this.finale();
    else return false;
    return true;
  },

  // Set one plot by index: crop id, watered days, moisture.
  setPlot(i, cropId, wateredDays, moisture) {
    const plot = World.plots[i];
    plot.crop = cropById(cropId);
    plot.wateredDays = wateredDays;
    plot.moisture = moisture;
  },

  // Cover: Day 6, Summer, every crop at a different stage, can in hand.
  cover() {
    World.day = 6;
    World.coins = 87;
    World.seeds = { dawnpea: 3, glowgourd: 2, starplum: 2, mistroot: 1 };
    World.harvest = { dawnpea: 4, glowgourd: 1, starplum: 0, mistroot: 1 };
    this.setPlot(0, 'dawnpea', 2, 82);   // ready
    this.setPlot(1, 'dawnpea', 1, 64);   // sprout
    this.setPlot(2, 'glowgourd', 3, 71); // growing
    this.setPlot(3, 'glowgourd', 0, 48); // seed
    this.setPlot(4, 'starplum', 4, 77);  // growing
    this.setPlot(5, 'mistroot', 2, 58);  // growing
    this.setPlot(6, 'dawnpea', 2, 90);   // ready
    this.setPlot(7, 'starplum', 1, 44);  // sprout
    this.setPlot(8, 'glowgourd', 4, 85); // ready
    this.setPlot(9, 'mistroot', 0, 52);  // seed
    this.setPlot(10, 'dawnpea', 1, 66);  // sprout
    this.setPlot(11, 'starplum', 3, 60); // growing
    this.setPlot(12, 'glowgourd', 2, 40); // growing, drying
    this.setPlot(13, 'mistroot', 3, 88); // ready
    this.setPlot(14, 'dawnpea', 0, 30);  // seed, dry
    this.setPlot(15, 'starplum', 2, 70); // growing
    this.setPlot(16, 'glowgourd', 1, 55); // sprout
    this.setPlot(17, 'dawnpea', 2, 76);  // ready
    this.setPlot(18, 'mistroot', 1, 62); // sprout
    this.setPlot(19, 'starplum', 5, 92); // ready
    this.setPlot(20, 'dawnpea', 1, 47);  // sprout
    this.setPlot(21, 'glowgourd', 3, 68); // growing
    this.setPlot(22, 'mistroot', 2, 73); // growing
    this.setPlot(23, 'starplum', 0, 35); // seed, dry
    World.message = 'Summer! Glowgourd pays DOUBLE in Summer — water and harvest!';
    World.messageUntil = 1e12;
    Input.mouseX = 300;
    Input.mouseY = 330;
    Input.mouseIn = true;
    spawnDroplets(plotCenter(World.plots[8]));
  },

  // Planting: Day 2, Spring, fresh seeds going in, can in hand.
  planting() {
    World.day = 2;
    World.coins = 52;
    World.seeds = { dawnpea: 5, glowgourd: 3, starplum: 2, mistroot: 2 };
    World.harvest = { dawnpea: 0, glowgourd: 0, starplum: 0, mistroot: 0 };
    this.setPlot(0, 'dawnpea', 1, 80);
    this.setPlot(1, 'dawnpea', 0, 75);
    this.setPlot(2, 'dawnpea', 1, 70);
    this.setPlot(6, 'dawnpea', 0, 68);
    this.setPlot(7, 'glowgourd', 0, 72);
    this.setPlot(8, 'dawnpea', 1, 66);
    this.setPlot(12, 'mistroot', 0, 60);
    this.setPlot(13, 'dawnpea', 0, 64);
    this.setPlot(14, 'starplum', 0, 58);
    this.setPlot(18, 'glowgourd', 0, 62);
    this.setPlot(19, 'dawnpea', 1, 78);
    this.setPlot(20, 'mistroot', 0, 55);
    World.selectedTool = 'dawnpea';
    World.message = 'Spring! Dawnpea pays DOUBLE in Spring — plant it now!';
    World.messageUntil = 1e12;
    Input.mouseX = 260;
    Input.mouseY = 300;
    Input.mouseIn = true;
    addFloater(plotCenter(World.plots[1]), 'Dawnpea planted', '#2f6b2f');
  },

  // Harvest: Day 10, Autumn, baskets filling, can in hand.
  harvest() {
    World.day = 10;
    World.coins = 148;
    World.seeds = { dawnpea: 1, glowgourd: 1, starplum: 3, mistroot: 2 };
    World.harvest = { dawnpea: 8, glowgourd: 4, starplum: 2, mistroot: 3 };
    this.setPlot(0, 'starplum', 5, 80);  // ready
    this.setPlot(1, 'dawnpea', 2, 65);   // ready
    this.setPlot(2, 'starplum', 4, 72);  // growing
    this.setPlot(3, 'glowgourd', 4, 70); // ready
    this.setPlot(4, 'starplum', 5, 88);  // ready
    this.setPlot(5, 'mistroot', 2, 60);  // growing
    this.setPlot(6, 'dawnpea', 2, 74);   // ready
    this.setPlot(7, 'starplum', 3, 66);  // growing
    this.setPlot(8, 'mistroot', 3, 82);  // ready
    this.setPlot(9, 'glowgourd', 2, 58); // growing
    this.setPlot(10, 'starplum', 5, 90); // ready
    this.setPlot(11, 'dawnpea', 1, 62);  // sprout
    this.setPlot(12, 'mistroot', 1, 55); // sprout
    this.setPlot(13, 'starplum', 4, 76); // growing
    this.setPlot(14, 'dawnpea', 2, 68);  // ready
    this.setPlot(15, 'glowgourd', 4, 84); // ready
    this.setPlot(16, 'starplum', 2, 64); // growing
    this.setPlot(17, 'mistroot', 0, 50); // seed
    this.setPlot(18, 'dawnpea', 0, 48);  // seed
    this.setPlot(19, 'starplum', 5, 86); // ready
    this.setPlot(20, 'glowgourd', 3, 70); // growing
    this.setPlot(21, 'mistroot', 3, 78); // ready
    this.setPlot(22, 'dawnpea', 2, 72);  // ready
    this.setPlot(23, 'starplum', 1, 60); // sprout
    World.message = 'Autumn! Starplum pays DOUBLE in Autumn — harvest them all!';
    World.messageUntil = 1e12;
    Input.mouseX = 420;
    Input.mouseY = 330;
    Input.mouseIn = true;
    addFloater(plotCenter(World.plots[0]), '+60 coins ★ ×2 SEASON BONUS', '#b8860b');
    spawnParticles(plotCenter(World.plots[4]), '#b678e0', 10);
  },

  // Finale: the win screen after a full season, stars lit.
  finale() {
    World.day = 14;
    World.coins = 214;
    World.seeds = { dawnpea: 0, glowgourd: 1, starplum: 0, mistroot: 1 };
    World.harvest = { dawnpea: 9, glowgourd: 5, starplum: 3, mistroot: 4 };
    this.setPlot(0, 'mistroot', 3, 70);
    this.setPlot(1, 'dawnpea', 2, 66);
    this.setPlot(2, 'starplum', 5, 82);
    this.setPlot(6, 'glowgourd', 4, 76);
    this.setPlot(7, 'mistroot', 2, 64);
    this.setPlot(8, 'dawnpea', 1, 60);
    this.setPlot(12, 'starplum', 3, 68);
    this.setPlot(13, 'mistroot', 3, 80);
    this.setPlot(14, 'glowgourd', 2, 62);
    World.result = { won: true, stars: 3, label: 'Legend of the Hollow', coins: 214 };
    World.phase = 'won';
    World.message = '';
    // watering can still in hand, visible below the result panel
    Input.mouseX = 740;
    Input.mouseY = 630;
    Input.mouseIn = true;
  },
};
