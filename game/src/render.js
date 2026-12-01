// Sunglow Hollow — every pixel on canvas: beds, plants at each growth stage,
// the watering can in hand, HUD, seed & harvest inventory, season calendar.
// Layout is published here so input.js can hit-test the same rectangles.
const Layout = {
  canButton: { x: 812, y: 118, w: 132, h: 78 },
  seedRows: [],
  endDayButton: { x: 812, y: 612, w: 432, h: 52 },
  restartButton: { x: 470, y: 520, w: 340, h: 64 },
  plotRects: [],
};

(function buildLayout() {
  for (let row = 0; row < CONFIG.bedRows; row++) {
    for (let col = 0; col < CONFIG.bedCols; col++) {
      Layout.plotRects.push({
        x: CONFIG.bedX + col * (CONFIG.plotW + CONFIG.bedGap),
        y: CONFIG.bedY + row * (CONFIG.plotH + CONFIG.bedGap),
        w: CONFIG.plotW,
        h: CONFIG.plotH,
        col: col,
        row: row,
      });
    }
  }
  CROPS.forEach(function (crop, i) {
    const y = 236 + i * 52;
    Layout.seedRows.push({
      crop: crop,
      rect: { x: 812, y: y, w: 432, h: 48 },
      buyRect: { x: 1152, y: y + 7, w: 84, h: 34 },
    });
  });
})();

Layout.plotAtPoint = function (x, y) {
  for (const r of Layout.plotRects) {
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      return { rect: r, plot: plotAt(r.col, r.row), col: r.col, row: r.row };
    }
  }
  return null;
};

// ---- small drawing helpers ----

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align, weight) {
  ctx.font = (weight || 'bold') + ' ' + size + 'px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = color || '#2b2118';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function pill(ctx, x, y, w, h, fill, stroke) {
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

// A watering can: body, spout, handle, and a few falling drops. Drawn both in
// the tool belt and at the mouse cursor — the can is always "in hand".
function drawWateringCan(ctx, x, y, s, tilt, drops) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt || 0);
  ctx.scale(s, s);
  // spout
  ctx.strokeStyle = '#5a7d8a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(28, -6);
  ctx.lineTo(58, -26);
  ctx.stroke();
  // rose head
  ctx.fillStyle = '#7fa8b5';
  ctx.beginPath();
  ctx.arc(60, -28, 8, 0, Math.PI * 2);
  ctx.fill();
  // body
  ctx.fillStyle = '#3f8f5f';
  rr(ctx, -28, -22, 58, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#57ab72';
  rr(ctx, -28, -22, 58, 16, 10);
  ctx.fill();
  // handle
  ctx.strokeStyle = '#2f6b2f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-6, -22, 16, Math.PI, Math.PI * 2);
  ctx.stroke();
  // drops
  if (drops) {
    ctx.fillStyle = '#4aa3df';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(66 + i * 7, -14 + i * 12, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// One plant, drawn by growth stage. Big silhouettes, readable at thumbnail size.
function drawPlant(ctx, cx, baseY, crop, stage, t) {
  const sway = Math.sin(t / 500 + cx) * 2;
  ctx.save();
  ctx.translate(cx + sway, baseY);
  if (stage === 0) {
    // seeds in the soil
    ctx.fillStyle = crop.seedColor;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.arc(i * 12, -4, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 1) {
    // sprout: two small leaves
    ctx.strokeStyle = crop.leafColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -16);
    ctx.stroke();
    ctx.fillStyle = crop.leafColor;
    ctx.beginPath();
    ctx.ellipse(-9, -14, 10, 5, -0.6, 0, Math.PI * 2);
    ctx.ellipse(9, -14, 10, 5, 0.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (stage === 2) {
    // growing bush
    ctx.strokeStyle = crop.leafColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -30);
    ctx.stroke();
    ctx.fillStyle = crop.leafColor;
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.45;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 14, -26 + Math.sin(a) * 10, 11, 6, a, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // mature: full plant with fruit, glowing
    ctx.strokeStyle = crop.leafColor;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -38);
    ctx.stroke();
    ctx.fillStyle = crop.leafColor;
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i - 2.5) * 0.42;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 18, -32 + Math.sin(a) * 12, 13, 7, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.fruitColor;
    const fruits = [[-14, -34], [12, -40], [0, -24], [16, -22], [-6, -44]];
    for (const f of fruits) {
      ctx.beginPath();
      ctx.arc(f[0], f[1], 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.arc(f[0] - 2, f[1] - 2, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruitColor;
    }
    // sparkle
    const tw = 0.5 + 0.5 * Math.sin(t / 180 + cx);
    ctx.fillStyle = 'rgba(255,240,150,' + (0.4 + 0.5 * tw) + ')';
    ctx.beginPath();
    ctx.arc(24, -48, 3 + tw * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ---- frame ----

function render() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const t = World.time;
  ctx.save();
  if (World.shake > 0) {
    ctx.translate((Math.random() - 0.5) * World.shake, (Math.random() - 0.5) * World.shake);
  }
  drawSky(ctx, t);
  drawHUD(ctx);
  drawBeds(ctx, t);
  drawToolBelt(ctx);
  drawInventory(ctx);
  drawCalendar(ctx);
  drawEndDay(ctx);
  drawHints(ctx);
  drawParticles(ctx);
  drawFloaters(ctx);
  drawMessage(ctx);
  drawCursorTool(ctx);
  if (World.phase === 'title') drawTitle(ctx, t);
  if (World.phase === 'won' || World.phase === 'lost') drawEnd(ctx, t);
  ctx.restore();
}

function drawSky(ctx, t) {
  const season = seasonForDay(Math.min(World.day, CONFIG.seasonDays));
  const g = ctx.createLinearGradient(0, 0, 0, CONFIG.canvasHeight);
  g.addColorStop(0, season.sky);
  g.addColorStop(0.55, '#f7e8c3');
  g.addColorStop(1, '#e8d5a0');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
  // sun
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(1180, 62, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,217,77,0.35)';
  ctx.beginPath();
  ctx.arc(1180, 62, 48 + Math.sin(t / 700) * 4, 0, Math.PI * 2);
  ctx.fill();
  // drifting clouds
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 3; i++) {
    const cx = ((t / 90 + i * 430) % 1400) - 60;
    const cy = 30 + i * 26;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 42, 14, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 30, cy + 4, 30, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // grass strip behind the beds
  ctx.fillStyle = '#8fc25e';
  ctx.fillRect(0, 132, CONFIG.canvasWidth, 430);
  ctx.fillStyle = '#7db34e';
  for (let x = 0; x < CONFIG.canvasWidth; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, 562);
    ctx.lineTo(x + 8, 548);
    ctx.lineTo(x + 16, 562);
    ctx.fill();
  }
  // wooden fence along the bottom of the garden
  ctx.fillStyle = '#a9804f';
  ctx.fillRect(24, 556, 786, 10);
  ctx.fillStyle = '#8a6a3f';
  for (let x = 30; x < 800; x += 52) ctx.fillRect(x, 540, 10, 34);
}

function drawHUD(ctx) {
  ctx.fillStyle = 'rgba(43,33,24,0.88)';
  rr(ctx, 24, 12, 1232, 92, 14);
  ctx.fill();
  text(ctx, CONFIG.title, 44, 46, 34, '#ffd94d');
  text(ctx, CONFIG.subtitle + '  •  earn ' + CONFIG.targetCoins + ' coins in ' + CONFIG.seasonDays + ' days', 44, 82, 16, '#f7e8c3', 'left', 'normal');
  const season = seasonForDay(Math.min(World.day, CONFIG.seasonDays));
  // day + season
  pill(ctx, 560, 28, 210, 60, season.color, '#2b2118');
  text(ctx, 'DAY ' + World.day + ' / ' + CONFIG.seasonDays, 665, 48, 22, '#ffffff', 'center');
  text(ctx, season.name + (World.rainedToday ? '  ☂ rain' : ''), 665, 74, 15, '#ffffff', 'center', 'normal');
  // coins
  pill(ctx, 790, 28, 180, 60, '#fff3c4', '#b8860b');
  text(ctx, coinText(World.coins), 880, 58, 26, '#8a6d00', 'center');
  // target progress
  const frac = Math.min(1, World.coins / CONFIG.targetCoins);
  ctx.fillStyle = '#5a4632';
  rr(ctx, 990, 40, 220, 18, 9);
  ctx.fill();
  ctx.fillStyle = frac >= 1 ? '#ffd94d' : '#7ec850';
  if (frac > 0) { rr(ctx, 990, 40, Math.max(18, 220 * frac), 18, 9); ctx.fill(); }
  text(ctx, 'TARGET ' + CONFIG.targetCoins, 1100, 72, 14, '#f7e8c3', 'center', 'normal');
}

function drawBeds(ctx, t) {
  text(ctx, '🌱  YOUR GARDEN  —  click a bed to plant, water or harvest', 36, 134, 16, '#2b2118');
  for (const r of Layout.plotRects) {
    const plot = plotAt(r.col, r.row);
    const hovered = Input.hoverPlot && Input.hoverPlot.col === r.col && Input.hoverPlot.row === r.row;
    // soil: dark when wet, pale and cracked when dry
    const wet = plot.moisture / 100;
    const soilR = Math.round(122 - wet * 52);
    const soilG = Math.round(84 - wet * 26);
    const soilB = Math.round(50 - wet * 14);
    ctx.fillStyle = 'rgb(' + soilR + ',' + soilG + ',' + soilB + ')';
    rr(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = hovered ? '#ffd94d' : '#6b4a2a';
    ctx.lineWidth = hovered ? 4 : 2;
    rr(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.stroke();
    if (wet < 0.3) {
      // dry cracks
      ctx.strokeStyle = 'rgba(60,40,20,0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(r.x + 18, r.y + 20);
      ctx.lineTo(r.x + 34, r.y + 34);
      ctx.lineTo(r.x + 28, r.y + 52);
      ctx.moveTo(r.x + 70, r.y + 60);
      ctx.lineTo(r.x + 88, r.y + 44);
      ctx.stroke();
    }
    // moisture bar
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    rr(ctx, r.x + 8, r.y + r.h - 12, r.w - 16, 6, 3);
    ctx.fill();
    ctx.fillStyle = wet > 0.25 ? '#4aa3df' : '#d08a4a';
    if (wet > 0.02) { rr(ctx, r.x + 8, r.y + r.h - 12, (r.w - 16) * wet, 6, 3); ctx.fill(); }
    // plant
    if (plot.crop) {
      const stage = plotCropStage(plot);
      drawPlant(ctx, r.x + r.w / 2, r.y + r.h - 18, plot.crop, stage, t);
      if (stage === 3) {
        pill(ctx, r.x + r.w / 2 - 32, r.y + 6, 64, 20, '#ffd94d', '#8a6d00');
        text(ctx, 'READY!', r.x + r.w / 2, r.y + 17, 12, '#5a3d00', 'center');
      } else {
        text(ctx, plot.crop.name + ' · ' + stageName(stage), r.x + r.w / 2, r.y + 16, 11, 'rgba(255,255,255,0.9)', 'center', 'normal');
      }
    } else {
      text(ctx, 'empty bed', r.x + r.w / 2, r.y + r.h / 2 - 6, 13, 'rgba(255,255,255,0.55)', 'center', 'normal');
      text(ctx, '💧 ' + Math.round(plot.moisture) + '%', r.x + r.w / 2, r.y + r.h / 2 + 12, 12, 'rgba(255,255,255,0.75)', 'center', 'normal');
    }
  }
}

function drawToolBelt(ctx) {
  ctx.fillStyle = 'rgba(255,251,235,0.95)';
  rr(ctx, 800, 108, 456, 96, 12);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  rr(ctx, 800, 108, 456, 96, 12);
  ctx.stroke();
  text(ctx, 'IN HAND', 824, 132, 13, '#8a6d00');
  // watering can button
  const sel = World.selectedTool === 'can';
  ctx.fillStyle = sel ? '#ffe9a8' : '#ffffff';
  rr(ctx, Layout.canButton.x, Layout.canButton.y, Layout.canButton.w, Layout.canButton.h, 10);
  ctx.fill();
  ctx.strokeStyle = sel ? '#b8860b' : '#c9a86a';
  ctx.lineWidth = sel ? 4 : 2;
  rr(ctx, Layout.canButton.x, Layout.canButton.y, Layout.canButton.w, Layout.canButton.h, 10);
  ctx.stroke();
  drawWateringCan(ctx, Layout.canButton.x + 44, Layout.canButton.y + 40, 0.85, -0.25, true);
  text(ctx, 'WATER [5]', Layout.canButton.x + 66, Layout.canButton.y + 40, 13, '#2b2118', 'center');
  text(ctx, sel ? '★ in hand' : 'click to hold', Layout.canButton.x + 66, Layout.canButton.y + 60, 11, '#8a6d00', 'center', 'normal');
  // selected seed display
  const crop = cropById(World.selectedTool);
  text(ctx, crop ? 'SEED: ' + crop.name.toUpperCase() : 'SEED: none — pick below', 968, 140, 15, '#2b2118');
  if (crop) {
    text(ctx, crop.blurb + ' · ' + crop.favLabel + ' = ×2 coins', 968, 164, 13, '#5a4632', 'left', 'normal');
    text(ctx, 'Click a bed to plant · click a READY plant to harvest', 968, 186, 12, '#8a6d00', 'left', 'normal');
  } else {
    text(ctx, 'Pick a seed row below, or press 1-4', 968, 164, 13, '#5a4632', 'left', 'normal');
  }
}

function drawInventory(ctx) {
  ctx.fillStyle = 'rgba(255,251,235,0.95)';
  rr(ctx, 800, 210, 456, 262, 12);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  rr(ctx, 800, 210, 456, 262, 12);
  ctx.stroke();
  text(ctx, '🎒  SEED & HARVEST INVENTORY', 824, 230, 15, '#2b2118');
  for (const row of Layout.seedRows) {
    const crop = row.crop;
    const sel = World.selectedTool === crop.id;
    ctx.fillStyle = sel ? '#ffe9a8' : '#ffffff';
    rr(ctx, row.rect.x, row.rect.y, row.rect.w, row.rect.h, 8);
    ctx.fill();
    ctx.strokeStyle = sel ? '#b8860b' : '#d9c48a';
    ctx.lineWidth = sel ? 3 : 1;
    rr(ctx, row.rect.x, row.rect.y, row.rect.w, row.rect.h, 8);
    ctx.stroke();
    // seed dot
    ctx.fillStyle = crop.seedColor;
    ctx.beginPath();
    ctx.arc(row.rect.x + 20, row.rect.y + 24, 8, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, '[' + crop.key + '] ' + crop.name, row.rect.x + 38, row.rect.y + 16, 15, '#2b2118');
    text(ctx, crop.blurb + ' · sells ' + crop.sellPrice + ' (' + crop.sellPrice * 2 + ' in ' + crop.favSeason + ')', row.rect.x + 38, row.rect.y + 35, 11, '#5a4632', 'left', 'normal');
    // seed count
    text(ctx, '×' + (World.seeds[crop.id] || 0) + ' seeds', row.rect.x + 252, row.rect.y + 24, 14, '#2f6b2f', 'center');
    // harvest count
    text(ctx, '🧺 ×' + (World.harvest[crop.id] || 0), row.rect.x + 318, row.rect.y + 24, 13, '#8a6d00', 'center');
    // buy button
    pill(ctx, row.buyRect.x, row.buyRect.y, row.buyRect.w, row.buyRect.h, '#7ec850', '#3e8f3e');
    text(ctx, 'BUY ◉' + crop.seedCost, row.buyRect.x + row.buyRect.w / 2, row.buyRect.y + row.buyRect.h / 2 + 1, 12, '#ffffff', 'center');
  }
  const totalHarvest = CROPS.reduce(function (s, c) { return s + (World.harvest[c.id] || 0); }, 0);
  text(ctx, 'Harvested this season: ' + totalHarvest + ' crops', 824, 458, 13, '#5a4632', 'left', 'normal');
}

function drawCalendar(ctx) {
  ctx.fillStyle = 'rgba(255,251,235,0.95)';
  rr(ctx, 800, 480, 456, 118, 12);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  rr(ctx, 800, 480, 456, 118, 12);
  ctx.stroke();
  text(ctx, '📅  SEASON CALENDAR — favourite season pays ×2 · ☂ rain D4 & D9', 824, 500, 12, '#2b2118');
  const cellW = 58;
  const cellH = 32;
  for (let d = 1; d <= CONFIG.seasonDays; d++) {
    const season = seasonForDay(d);
    const col = (d - 1) % 7;
    const row = Math.floor((d - 1) / 7);
    const x = 816 + col * (cellW + 4);
    const y = 508 + row * (cellH + 4);
    const isToday = d === World.day;
    const isPast = d < World.day;
    ctx.fillStyle = isToday ? '#ffd94d' : season.color;
    ctx.globalAlpha = isPast ? 0.45 : 1;
    rr(ctx, x, y, cellW, cellH, 7);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = isToday ? '#8a6d00' : 'rgba(43,33,24,0.4)';
    ctx.lineWidth = isToday ? 3 : 1;
    rr(ctx, x, y, cellW, cellH, 7);
    ctx.stroke();
    text(ctx, String(d), x + cellW / 2, y + 12, 13, '#ffffff', 'center');
    const fav = CROPS.find(function (c) { return c.favSeason === season.id; });
    text(ctx, fav ? fav.name.slice(0, 5) : '', x + cellW / 2, y + 25, 9, '#ffffff', 'center', 'normal');
  }
  // season legend
  let lx = 824;
  for (const s of CONFIG.seasons) {
    ctx.fillStyle = s.color;
    ctx.fillRect(lx, 580, 12, 12);
    text(ctx, s.name, lx + 16, 587, 11, '#2b2118', 'left', 'normal');
    lx += 16 + ctx.measureText(s.name).width + 18;
  }
}

function drawEndDay(ctx) {
  const b = Layout.endDayButton;
  ctx.fillStyle = '#e07840';
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#8a4a1f';
  ctx.lineWidth = 2;
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.stroke();
  text(ctx, '☀  END DAY  [Space]  —  Day ' + World.day + ' of ' + CONFIG.seasonDays, b.x + b.w / 2, b.y + b.h / 2 + 1, 19, '#ffffff', 'center');
}

function drawHints(ctx) {
  text(ctx, 'HOW TO PLAY', 36, 580, 14, '#2b2118');
  const lines = [
    '1  Pick a seed (1-4) or the watering can (5/W), then click a bed.',
    '2  Crops grow only on days the soil stays wet — water every day!',
    '3  Harvest in a crop’s favourite season to earn DOUBLE coins.',
    '4  Reach ' + CONFIG.targetCoins + ' coins by the end of Day ' + CONFIG.seasonDays + ' to win.',
    'M mute · R restart · 1-4 seeds · 5/W watering can',
  ];
  lines.forEach(function (line, i) {
    text(ctx, line, 36, 602 + i * 20, 13, '#4a3a28', 'left', 'normal');
  });
}

function drawParticles(ctx) {
  for (const p of World.particles) {
    ctx.globalAlpha = 1 - p.age / p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFloaters(ctx) {
  for (const f of World.floaters) {
    const a = 1 - f.age / f.life;
    const y = f.y - (f.age / f.life) * 34;
    ctx.globalAlpha = a;
    ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
    const w = ctx.measureText(f.text).width + 16;
    // clamp so the pill never runs off the canvas edge
    const cx = Math.max(w / 2 + 4, Math.min(CONFIG.canvasWidth - w / 2 - 4, f.x));
    ctx.fillStyle = 'rgba(255,251,235,0.92)';
    rr(ctx, cx - w / 2, y - 13, w, 24, 12);
    ctx.fill();
    text(ctx, f.text, cx, y, 14, f.color, 'center');
  }
  ctx.globalAlpha = 1;
}

function drawMessage(ctx) {
  if (!World.message || World.time > World.messageUntil) return;
  ctx.font = 'bold 16px "Trebuchet MS", Verdana, sans-serif';
  const w = ctx.measureText(World.message).width + 28;
  ctx.fillStyle = 'rgba(43,33,24,0.9)';
  rr(ctx, 640 - w / 2, 668, w, 34, 17);
  ctx.fill();
  text(ctx, World.message, 640, 686, 15, '#ffe9a8', 'center');
}

// The tool in hand follows the mouse: watering can, or a seed packet.
// Drawn in play and on the end screen, so the can is visible in every shot.
function drawCursorTool(ctx) {
  if (!Input.mouseIn || World.phase === 'title') return;
  const x = Input.mouseX;
  const y = Input.mouseY;
  const crop = cropById(World.selectedTool);
  if (World.selectedTool === 'can') {
    drawWateringCan(ctx, x + 16, y + 6, 0.7, -0.35, false);
  } else if (crop) {
    ctx.fillStyle = '#fff3c4';
    rr(ctx, x + 4, y - 6, 34, 26, 5);
    ctx.fill();
    ctx.strokeStyle = crop.seedColor;
    ctx.lineWidth = 2;
    rr(ctx, x + 4, y - 6, 34, 26, 5);
    ctx.stroke();
    ctx.fillStyle = crop.seedColor;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(x + 13 + i * 8, y + 8, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawTitle(ctx, t) {
  ctx.fillStyle = 'rgba(43,33,24,0.72)';
  ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
  ctx.fillStyle = '#fff8e0';
  rr(ctx, 240, 90, 800, 540, 20);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  rr(ctx, 240, 90, 800, 540, 20);
  ctx.stroke();
  text(ctx, '🌻 ' + CONFIG.title + ' 🌻', 640, 160, 52, '#2f6b2f', 'center');
  text(ctx, CONFIG.subtitle, 640, 205, 22, '#8a6d00', 'center', 'normal');
  const lines = [
    'Tend four beds of crops through 14 days and four seasons.',
    'Plant seeds, keep the soil wet, and harvest in a crop’s',
    'favourite season to earn DOUBLE coins.',
    '',
    'Reach ' + CONFIG.targetCoins + ' coins by the end of Day ' + CONFIG.seasonDays + ' to win.',
    'Dawnpea loves Spring · Glowgourd loves Summer',
    'Starplum loves Autumn · Mistroot loves Winter',
    '',
    'Click a bed to plant / water / harvest.  Keys: 1-4 seeds,',
    '5/W watering can, Space end day, R restart, M mute.',
  ];
  lines.forEach(function (line, i) {
    text(ctx, line, 640, 250 + i * 26, 17, '#4a3a28', 'center', 'normal');
  });
  const pulse = 0.7 + 0.3 * Math.sin(t / 300);
  ctx.globalAlpha = pulse;
  pill(ctx, 470, 540, 340, 56, '#7ec850', '#3e8f3e');
  text(ctx, '▶  CLICK TO START', 640, 569, 22, '#ffffff', 'center');
  ctx.globalAlpha = 1;
}

function drawEnd(ctx, t) {
  ctx.fillStyle = 'rgba(43,33,24,0.72)';
  ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
  const won = World.phase === 'won';
  const r = World.result || { won: won, stars: 0, label: '', coins: World.coins };
  ctx.fillStyle = '#fff8e0';
  rr(ctx, 340, 110, 600, 470, 20);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  rr(ctx, 340, 110, 600, 470, 20);
  ctx.stroke();
  text(ctx, won ? '🎉 HARVEST FESTIVAL! 🎉' : '🥀 SEASON OVER', 640, 170, 38, won ? '#2f6b2f' : '#8a4a1f', 'center');
  text(ctx, won ? r.label : 'The garden sleeps — try a new plan!', 640, 215, 18, '#4a3a28', 'center', 'normal');
  // stars
  for (let i = 0; i < 3; i++) {
    const sx = 640 - 110 + i * 110;
    const lit = i < r.stars;
    ctx.fillStyle = lit ? '#ffd94d' : '#d9c48a';
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const rad = k % 2 === 0 ? 34 : 15;
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const px = sx + Math.cos(a) * rad;
      const py = 290 + Math.sin(a) * rad;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  text(ctx, 'Coins earned: ' + r.coins + '  (target ' + CONFIG.targetCoins + ')', 640, 370, 20, '#2b2118', 'center');
  const totalHarvest = CROPS.reduce(function (s, c) { return s + (World.harvest[c.id] || 0); }, 0);
  text(ctx, 'Crops harvested: ' + totalHarvest + '  ·  Stars: ' + r.stars + ' / 3', 640, 404, 16, '#5a4632', 'center', 'normal');
  text(ctx, won ? 'The Hollow blooms because of you.' : 'Plant in the favourite season next time — ×2 coins!', 640, 438, 15, '#8a6d00', 'center', 'normal');
  const pulse = 0.7 + 0.3 * Math.sin(t / 300);
  ctx.globalAlpha = pulse;
  pill(ctx, Layout.restartButton.x, Layout.restartButton.y, Layout.restartButton.w, Layout.restartButton.h, '#7ec850', '#3e8f3e');
  text(ctx, '↻  PLAY AGAIN  [R]', 640, Layout.restartButton.y + 33, 20, '#ffffff', 'center');
  ctx.globalAlpha = 1;
}
