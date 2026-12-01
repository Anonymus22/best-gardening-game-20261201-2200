// Sunglow Hollow — mouse + keyboard input.
// Tools: keys 1-4 pick a seed, 5 or W picks the watering can, click a bed to
// plant / water / harvest, Space or N ends the day, R restarts, M mutes.
// Every action answers in the same frame with a sound and a visible change.
const Input = {
  mouseX: 640,
  mouseY: 360,
  mouseIn: false,
  hoverPlot: null,
};

function canvasPos(evt) {
  const canvas = document.getElementById('game');
  const r = canvas.getBoundingClientRect();
  return {
    x: ((evt.clientX - r.left) / r.width) * CONFIG.canvasWidth,
    y: ((evt.clientY - r.top) / r.height) * CONFIG.canvasHeight,
  };
}

function pointInRect(x, y, rect) {
  return rect && x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function inputAttach() {
  const canvas = document.getElementById('game');

  canvas.addEventListener('mousemove', function (evt) {
    const p = canvasPos(evt);
    Input.mouseX = p.x;
    Input.mouseY = p.y;
    Input.mouseIn = true;
    Input.hoverPlot = Layout.plotAtPoint(p.x, p.y);
  });
  canvas.addEventListener('mouseleave', function () {
    Input.mouseIn = false;
    Input.hoverPlot = null;
  });

  canvas.addEventListener('mousedown', function (evt) {
    AudioSys.unlocked = true;
    const p = canvasPos(evt);
    Input.mouseX = p.x;
    Input.mouseY = p.y;
    inputClick(p.x, p.y);
  });

  window.addEventListener('keydown', function (evt) {
    AudioSys.unlocked = true;
    inputKey(evt.key);
    if (evt.key === ' ' || evt.key === 'ArrowUp' || evt.key === 'ArrowDown') evt.preventDefault();
  });
}

function inputClick(x, y) {
  if (World.phase === 'title') {
    AudioSys.ensure();
    AudioSys.click();
    worldStart();
    return;
  }
  if (World.phase === 'won' || World.phase === 'lost') {
    if (pointInRect(x, y, Layout.restartButton)) {
      AudioSys.click();
      worldRestart();
    }
    return;
  }
  if (World.phase !== 'play') return;

  // End Day button.
  if (pointInRect(x, y, Layout.endDayButton)) {
    worldEndDay();
    return;
  }
  // Tool belt: watering can.
  if (pointInRect(x, y, Layout.canButton)) {
    World.selectedTool = 'can';
    AudioSys.click();
    return;
  }
  // Seed rows: click selects, the BUY chip buys one.
  for (const row of Layout.seedRows) {
    if (pointInRect(x, y, row.buyRect)) {
      worldBuySeed(row.crop.id);
      return;
    }
    if (pointInRect(x, y, row.rect)) {
      World.selectedTool = row.crop.id;
      AudioSys.click();
      return;
    }
  }
  // Garden beds.
  const hit = Layout.plotAtPoint(x, y);
  if (hit) {
    const plot = hit.plot;
    if (plotIsReady(plot)) {
      worldHarvest(plot);
    } else if (World.selectedTool === 'can') {
      worldWater(plot);
    } else {
      worldPlant(plot, World.selectedTool);
    }
  }
}

function inputKey(key) {
  const k = key.length === 1 ? key.toLowerCase() : key;
  if (k === 'm') {
    const muted = AudioSys.toggleMute();
    World.message = muted ? 'Sound off (M to turn back on)' : 'Sound on';
    World.messageUntil = World.time + 1500;
    return;
  }
  if (k === 'r') {
    if (World.phase !== 'title') worldRestart();
    return;
  }
  if (World.phase === 'title') {
    if (k === 'enter' || k === ' ') {
      AudioSys.ensure();
      worldStart();
    }
    return;
  }
  if (World.phase === 'won' || World.phase === 'lost') {
    if (k === 'enter' || k === ' ') worldRestart();
    return;
  }
  if (World.phase !== 'play') return;
  if (k === '5' || k === 'w') {
    World.selectedTool = 'can';
    AudioSys.click();
    return;
  }
  for (const crop of CROPS) {
    if (k === crop.key) {
      World.selectedTool = crop.id;
      AudioSys.click();
      return;
    }
  }
  if (k === ' ' || k === 'n' || k === 'enter') worldEndDay();
}
