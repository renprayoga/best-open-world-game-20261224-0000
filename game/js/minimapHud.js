// minimapHud.js — everything a still frame must prove at a glance: the quest
// panel (the task), the minimap with the dotted route ribbon (the route), the
// wind dial (the system), the clock, and the full atlas map on M (the map).
'use strict';
const KWh = window.KW;
const rrH = KWh.roundRect;

KWh.panel = function (ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(30,24,16,0.86)'; rrH(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(227,198,106,0.85)'; ctx.lineWidth = 2; rrH(ctx, x, y, w, h, 14); ctx.stroke();
  if (title) {
    ctx.fillStyle = '#e3c66a'; ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(title, x + 14, y + 20);
  }
};

KWh.drawQuestPanel = function (ctx, S) {
  const q = KWh.QUESTS[S.questIndex];
  KWh.panel(ctx, 14, 14, 452, 118, 'KITEWARDEN OF THE HUNDRED FIELDS');
  ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(q ? ('Task ' + (S.questIndex + 1) + '/6 — ' + q.title) : 'The roads are open. Free roam!', 28, 58);
  ctx.font = '14.5px Georgia, serif'; ctx.fillStyle = '#e8dcc0';
  const target = q ? KWh.landmarkById(q.at) : null;
  if (q) {
    ctx.fillText(q.text, 28, 80);
    const d = Math.round(Math.hypot(target.x - S.px, target.y - S.py) / 10);
    ctx.fillStyle = '#ffdf7a'; ctx.font = 'bold 14.5px Georgia, serif';
    ctx.fillText('◆ ' + target.name + '  ·  ' + d + ' m  ·  reward: ' + q.reward, 28, 104);
  } else {
    ctx.fillText('All six errands done before dusk. The Crown kite flies.', 28, 80);
    ctx.fillStyle = '#ffdf7a'; ctx.font = 'bold 14.5px Georgia, serif';
    ctx.fillText('◆ Explore: 9 landmarks, 12 keepers, one valley', 28, 104);
  }
  // quest pips
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i < S.questIndex ? '#8fbf6a' : (i === S.questIndex ? '#ffdf7a' : 'rgba(255,255,255,0.25)');
    ctx.beginPath(); ctx.arc(330 + i * 0, 0, 0, 0, 7); ctx.fill(); // placeholder no-op guard
    rrH(ctx, 28 + i * 26, 112, 20, 7, 3); ctx.fill();
  }
};

KWh.drawMinimap = function (ctx, S, vw) {
  const w = 252, h = 182, x = vw - w - 14, y = 14;
  KWh.panel(ctx, x, y, w, h, 'MAP — M for atlas');
  const mx = x + 12, my = y + 30, mw = w - 24, mh = h - 44;
  ctx.fillStyle = '#a8cc72'; rrH(ctx, mx, my, mw, mh, 8); ctx.fill();
  const sx = mw / KWh.WORLD.w, sy = mh / KWh.WORLD.h;
  // river + lake
  ctx.strokeStyle = '#4a90b8'; ctx.lineWidth = 5; ctx.beginPath();
  for (let wy = 0; wy <= KWh.WORLD.h; wy += 120) {
    const px = mx + KWh.riverX(wy) * sx, py = my + wy * sy;
    wy === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.fillStyle = '#4a90b8'; ctx.beginPath();
  ctx.ellipse(mx + 3220 * sx, my + 2150 * sy, 430 * sx, 300 * sy, 0.3, 0, 7); ctx.fill();
  // highlands
  ctx.fillStyle = 'rgba(120,100,70,0.55)';
  [[1050,620,420],[2350,560,460],[3120,430,300]].forEach(([hx,hy,hr]) => {
    ctx.beginPath(); ctx.ellipse(mx + hx * sx, my + hy * sy, hr * sx, hr * sy * 0.72, 0, 0, 7); ctx.fill();
  });
  // roads
  ctx.strokeStyle = 'rgba(255,246,221,0.9)'; ctx.lineWidth = 2.4;
  for (const [a, b] of KWh.ROADS) {
    const A = KWh.landmarkById(a), B = KWh.landmarkById(b);
    ctx.beginPath(); ctx.moveTo(mx + A.x * sx, my + A.y * sy); ctx.lineTo(mx + B.x * sx, my + B.y * sy); ctx.stroke();
  }
  // route ribbon to the objective
  const q = KWh.QUESTS[S.questIndex];
  if (q) {
    const near = KWh.nearestLandmark(S.px, S.py).landmark;
    const route = KWh.routeBetween(near.id, q.at);
    ctx.strokeStyle = '#d64550'; ctx.lineWidth = 3.4; ctx.setLineDash([7, 6]); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(mx + S.px * sx, my + S.py * sy);
    route.forEach(id => { const L = KWh.landmarkById(id); ctx.lineTo(mx + L.x * sx, my + L.y * sy); });
    ctx.stroke(); ctx.setLineDash([]);
  }
  // landmarks
  ctx.font = 'bold 10.5px Georgia, serif'; ctx.textAlign = 'center';
  for (const l of KWh.LANDMARKS) {
    const px = mx + l.x * sx, py = my + l.y * sy;
    const isObj = q && q.at === l.id;
    ctx.fillStyle = isObj ? '#ffdf7a' : (S.discovered.has(l.id) ? '#fff6dd' : 'rgba(255,255,255,0.55)');
    ctx.beginPath(); ctx.arc(px, py, isObj ? 6 : 4, 0, 7); ctx.fill();
    ctx.strokeStyle = '#4a3520'; ctx.lineWidth = 1.6; ctx.stroke();
    if (isObj || S.discovered.has(l.id)) {
      ctx.fillStyle = 'rgba(43,32,20,0.92)';
      ctx.fillText(l.short, px, py - 9);
    }
  }
  // player arrow
  const px = mx + S.px * sx, py = my + S.py * sy;
  ctx.save(); ctx.translate(px, py); ctx.rotate(S.heading);
  ctx.fillStyle = '#d64550'; ctx.beginPath();
  ctx.moveTo(10, 0); ctx.lineTo(-7, -6); ctx.lineTo(-3, 0); ctx.lineTo(-7, 6); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.restore();
  // compass
  ctx.fillStyle = '#e3c66a'; ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('N ↑', x + w - 34, y + 20);
};

KWh.drawWindDial = function (ctx, S, vw, vh) {
  const w = 330, h = 118, x = vw - w - 14, y = vh - h - 14;
  KWh.panel(ctx, x, y, w, h, 'WIND & DAY');
  const cx = x + 52, cy = y + 68, r = 34;
  ctx.fillStyle = 'rgba(255,246,221,0.12)'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(227,198,106,0.7)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#e8dcc0'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('N', cx, cy - r + 12); ctx.fillText('S', cx, cy + r - 4);
  ctx.fillText('W', cx - r + 10, cy + 4); ctx.fillText('E', cx + r - 10, cy + 4);
  // wind arrow (blowing toward)
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(S.windAngle);
  ctx.strokeStyle = '#7fd4f2'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-r + 8, 0); ctx.lineTo(r - 12, 0); ctx.stroke();
  ctx.fillStyle = '#7fd4f2'; ctx.beginPath();
  ctx.moveTo(r - 4, 0); ctx.lineTo(r - 16, -7); ctx.lineTo(r - 16, 7); ctx.closePath(); ctx.fill();
  ctx.restore();
  // heading tick
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(S.heading);
  ctx.fillStyle = '#d64550'; ctx.beginPath();
  ctx.moveTo(r - 2, 0); ctx.lineTo(r - 12, -5); ctx.lineTo(r - 12, 5); ctx.closePath(); ctx.fill();
  ctx.restore();
  const favour = KWh.windFavour(S.heading, S.windAngle);
  ctx.textAlign = 'left'; ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(KWh.windName(S.windAngle), x + 100, y + 48);
  ctx.font = '13.5px Georgia, serif'; ctx.fillStyle = favour > 0.2 ? '#a8e08a' : (favour < -0.2 ? '#f2a49b' : '#e8dcc0');
  ctx.fillText(KWh.favourLabel(favour), x + 100, y + 68);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillText('Sail-cart ×' + KWh.sailMultiplier(S.heading, S.windAngle).toFixed(2) +
    '  ·  ' + KWh.clockLabel(S.dayMinutes) + ' ' + KWh.dayPhase(S.dayMinutes), x + 100, y + 88);
  ctx.fillStyle = '#ffdf7a'; ctx.font = 'bold 13.5px Georgia, serif';
  ctx.fillText('✦ wind-seeds ' + S.seeds + '   ·   landmarks ' + S.discovered.size + '/9', x + 100, y + 106);
};

KWh.drawModeBar = function (ctx, S, vh) {
  const w = 372, h = 74, x = 14, y = vh - h - 14;
  KWh.panel(ctx, x, y, w, h, S.inCart ? 'SAIL-CART — riding the wind' : 'ON FOOT — the fields are open');
  ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'left';
  const speed = Math.round(S.speed / 10);
  ctx.fillText(S.inCart ? ('Speed ' + speed + ' m/s · E step down · Space gust-dash')
                        : ('Speed ' + speed + ' m/s · E board sail-cart · Shift run'), x + 14, y + 44);
  ctx.font = '13px Georgia, serif'; ctx.fillStyle = '#e8dcc0';
  ctx.fillText('WASD / arrows move · mouse aim · E talk / use · M atlas · R restart', x + 14, y + 64);
  if (S.prompt) {
    ctx.font = 'bold 15px Georgia, serif';
    const tw = ctx.measureText(S.prompt).width + 28;
    ctx.fillStyle = 'rgba(255,223,122,0.95)'; rrH(ctx, x, y - 44, tw, 34, 17); ctx.fill();
    ctx.fillStyle = '#4a3520'; ctx.fillText(S.prompt, x + 14, y - 22);
  }
  if (S.toast && S.toastUntil > performance.now()) {
    ctx.font = 'bold 16px Georgia, serif';
    const tw = ctx.measureText(S.toast).width + 32;
    ctx.fillStyle = 'rgba(43,32,20,0.92)'; rrH(ctx, x, 142, tw, 38, 19); ctx.fill();
    ctx.strokeStyle = '#8fbf6a'; ctx.lineWidth = 2; rrH(ctx, x, 142, tw, 38, 19); ctx.stroke();
    ctx.fillStyle = '#d8f2c0'; ctx.fillText(S.toast, x + 16, 166);
  }
  if (S.dialogue) {
    const dw = 560, dx = 14, dy = vh - h - 118;
    KWh.panel(ctx, dx, dy, dw, 92, S.dialogue.name.toUpperCase());
    ctx.fillStyle = '#fff6dd'; ctx.font = 'italic 16.5px Georgia, serif';
    ctx.fillText('\u201C' + S.dialogue.line + '\u201D', dx + 16, dy + 52);
    ctx.font = '13px Georgia, serif'; ctx.fillStyle = '#e8dcc0';
    ctx.fillText('E / click to continue', dx + 16, dy + 76);
  }
};

// The atlas: the whole valley on one parchment — map, route, names, legend.
KWh.drawAtlas = function (ctx, S, vw, vh) {
  ctx.fillStyle = 'rgba(24,18,10,0.72)'; ctx.fillRect(0, 0, vw, vh);
  const pad = 26, x = pad, y = pad, w = vw - pad * 2, h = vh - pad * 2;
  ctx.fillStyle = '#f2e4c4'; rrH(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 3; rrH(ctx, x, y, w, h, 18); ctx.stroke();
  ctx.fillStyle = '#4a3520'; ctx.textAlign = 'left';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('ATLAS OF THE HUNDRED FIELDS', x + 26, y + 40);
  ctx.font = 'italic 15px Georgia, serif'; ctx.fillStyle = '#7a5a34';
  ctx.fillText('Nine landmarks · twelve roads · one river · cross on foot or by sail-cart', x + 26, y + 64);
  const mx = x + 26, my = y + 80, mw = w - 300, mh = h - 110;
  const sx = mw / KWh.WORLD.w, sy = mh / KWh.WORLD.h;
  ctx.save(); rrH(ctx, mx, my, mw, mh, 12); ctx.clip();
  ctx.fillStyle = '#a8cc72'; ctx.fillRect(mx, my, mw, mh);
  for (let ty = 0; ty < 9; ty++) for (let tx = 0; tx < 12; tx++) {
    ctx.fillStyle = KWh.FIELD_COLOURS[Math.floor(KWh.hash2(tx, ty) * 10)];
    ctx.fillRect(mx + tx * 300 * sx, my + ty * 300 * sy, 300 * sx + 1, 300 * sy + 1);
  }
  ctx.fillStyle = 'rgba(120,100,70,0.5)';
  [[1050,620,420],[2350,560,460],[3120,430,300]].forEach(([hx,hy,hr]) => {
    ctx.beginPath(); ctx.ellipse(mx + hx * sx, my + hy * sy, hr * sx, hr * sy * 0.72, 0, 0, 7); ctx.fill();
  });
  ctx.strokeStyle = '#4a90b8'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath();
  for (let wy = 0; wy <= KWh.WORLD.h; wy += 80) {
    const px = mx + KWh.riverX(wy) * sx, py = my + wy * sy;
    wy === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.fillStyle = '#4a90b8'; ctx.beginPath();
  ctx.ellipse(mx + 3220 * sx, my + 2150 * sy, 430 * sx, 300 * sy, 0.3, 0, 7); ctx.fill();
  ctx.strokeStyle = '#fff6dd'; ctx.lineWidth = 4;
  for (const [a, b] of KWh.ROADS) {
    const A = KWh.landmarkById(a), B = KWh.landmarkById(b);
    ctx.beginPath(); ctx.moveTo(mx + A.x * sx, my + A.y * sy); ctx.lineTo(mx + B.x * sx, my + B.y * sy); ctx.stroke();
  }
  const q = KWh.QUESTS[S.questIndex];
  if (q) {
    const route = KWh.routeBetween(KWh.nearestLandmark(S.px, S.py).landmark.id, q.at);
    ctx.strokeStyle = '#d64550'; ctx.lineWidth = 4.5; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.moveTo(mx + S.px * sx, my + S.py * sy);
    route.forEach(id => { const L = KWh.landmarkById(id); ctx.lineTo(mx + L.x * sx, my + L.y * sy); });
    ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();
  ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 2; rrH(ctx, mx, my, mw, mh, 12); ctx.stroke();
  ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
  for (const l of KWh.LANDMARKS) {
    const px = mx + l.x * sx, py = my + l.y * sy;
    const isObj = q && q.at === l.id;
    ctx.fillStyle = isObj ? '#d64550' : '#fff6dd';
    ctx.beginPath(); ctx.arc(px, py, isObj ? 9 : 7, 0, 7); ctx.fill();
    ctx.strokeStyle = '#4a3520'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#4a3520';
    const label = (isObj ? '◆ ' : '') + l.name;
    const tw = ctx.measureText(label).width + 12;
    ctx.fillStyle = 'rgba(255,248,228,0.92)'; rrH(ctx, px - tw / 2, py - 30, tw, 21, 10); ctx.fill();
    ctx.fillStyle = '#4a3520'; ctx.fillText(label, px, py - 15);
  }
  const px = mx + S.px * sx, py = my + S.py * sy;
  ctx.save(); ctx.translate(px, py); ctx.rotate(S.heading);
  ctx.fillStyle = '#d64550'; ctx.beginPath();
  ctx.moveTo(14, 0); ctx.lineTo(-9, -8); ctx.lineTo(-4, 0); ctx.lineTo(-9, 8); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  // legend column
  const lx = mx + mw + 22; let ly = my + 6;
  ctx.textAlign = 'left'; ctx.fillStyle = '#4a3520';
  ctx.font = 'bold 17px Georgia, serif'; ctx.fillText('LEGEND', lx, ly + 14); ly += 34;
  const rows = [
    ['#d64550', 'You, the kitewarden'], ['#ffdf7a', 'Current task ◆'],
    ['#fff6dd', 'Landmark (9 to discover)'], ['#4a90b8', 'Reedwater & the lake'],
    ['#a8cc72', 'Patchwork fields — walkable'], ['#c9b083', 'Road — sail-cart country'],
  ];
  ctx.font = '14.5px Georgia, serif';
  for (const [c, t] of rows) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(lx + 8, ly - 5, 7, 0, 7); ctx.fill();
    ctx.strokeStyle = '#4a3520'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = '#4a3520'; ctx.fillText(t, lx + 24, ly); ly += 26;
  }
  ly += 8; ctx.font = 'bold 17px Georgia, serif'; ctx.fillText('THE ERRANDS', lx, ly); ly += 26;
  ctx.font = '14px Georgia, serif';
  KWh.QUESTS.forEach((qq, i) => {
    ctx.fillStyle = i < S.questIndex ? '#5d8a3a' : (i === S.questIndex ? '#b5343f' : '#7a6a52');
    ctx.fillText((i < S.questIndex ? '✓ ' : (i === S.questIndex ? '◆ ' : '· ')) + qq.title, lx, ly); ly += 22;
  });
  ly += 10; ctx.fillStyle = '#4a3520'; ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('Wind now: ' + KWh.windName(S.windAngle) + ' · ' + KWh.clockLabel(S.dayMinutes), lx, ly); ly += 22;
  ctx.fillText('M / Esc — close atlas', lx, ly);
  // compass rose
  const cx = x + w - 64, cy = y + 58;
  ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, 34, 0, 7); ctx.stroke();
  ctx.fillStyle = '#b5343f'; ctx.beginPath();
  ctx.moveTo(cx, cy - 32); ctx.lineTo(cx - 8, cy); ctx.lineTo(cx + 8, cy); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a3520'; ctx.font = 'bold 16px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('N', cx, cy - 40);
};
