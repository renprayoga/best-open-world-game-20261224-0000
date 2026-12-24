// worldRenderer.js — draws the Hundred Fields: patchwork fields, the Reedwater,
// the lake, pine hills, amber cliffs, roads, roofs, trees, signs, the warden
// and the sail-cart. Everything is vector shapes on one canvas; no images,
// no network. Deterministic scatter (hash2) keeps the valley identical.
'use strict';
const KWr = window.KW;

KWr.FIELD_COLOURS = ['#8fbf6a','#a8cc72','#7db35e','#c9d977','#96c46f','#b5d184','#86b96a','#d8e29a','#a3c978','#79ad5f'];
KWr.ROOF_COLOURS = ['#b5542d','#a34a38','#c06a3a','#8a4a5a','#5a6b8a','#7a5a2d'];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
KWr.roundRect = rr;

KWr.drawFields = function (ctx, cam, vw, vh) {
  const T = 300;
  const x0 = Math.max(0, Math.floor(cam.x / T)), x1 = Math.min(KWr.WORLD.w / T, Math.ceil((cam.x + vw) / T));
  const y0 = Math.max(0, Math.floor(cam.y / T)), y1 = Math.min(KWr.WORLD.h / T, Math.ceil((cam.y + vh) / T));
  for (let ty = y0; ty < y1; ty++) for (let tx = x0; tx < x1; tx++) {
    const h = KWr.hash2(tx, ty);
    ctx.fillStyle = KWr.FIELD_COLOURS[Math.floor(h * KWr.FIELD_COLOURS.length)];
    ctx.fillRect(tx * T - cam.x, ty * T - cam.y, T + 1, T + 1);
    // crop rows
    ctx.strokeStyle = 'rgba(60,90,40,0.13)'; ctx.lineWidth = 3;
    ctx.beginPath();
    if (h > 0.5) { for (let i = 1; i < 6; i++) { ctx.moveTo(tx * T - cam.x, ty * T + i * 50 - cam.y); ctx.lineTo(tx * T + T - cam.x, ty * T + i * 50 - cam.y); } }
    else { for (let i = 1; i < 6; i++) { ctx.moveTo(tx * T + i * 50 - cam.x, ty * T - cam.y); ctx.lineTo(tx * T + i * 50 - cam.x, ty * T + T - cam.y); } }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(70,100,50,0.35)'; ctx.lineWidth = 4;
    ctx.strokeRect(tx * T - cam.x, ty * T - cam.y, T, T);
  }
};

// The Reedwater: a river running north-south past the bridge; the lake in the SE.
KWr.riverX = function (y) { return 1560 + Math.sin(y / 420) * 130; };
KWr.drawWater = function (ctx, cam, vw, vh, tick) {
  ctx.strokeStyle = '#4a90b8'; ctx.lineCap = 'round';
  ctx.lineWidth = 92; ctx.beginPath();
  for (let y = -60; y <= KWr.WORLD.h + 60; y += 60) {
    const x = KWr.riverX(y) - cam.x, yy = y - cam.y;
    y === -60 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(160,215,245,0.55)'; ctx.lineWidth = 26; ctx.beginPath();
  for (let y = -60; y <= KWr.WORLD.h + 60; y += 60) {
    const x = KWr.riverX(y) - 14 - cam.x, yy = y - cam.y;
    y === -60 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
  }
  ctx.stroke();
  // sparkle
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 40; i++) {
    const y = KWr.hash2(i, 77) * KWr.WORLD.h, x = KWr.riverX(y) + (KWr.hash2(i, 78) - 0.5) * 60;
    if (x > cam.x - 20 && x < cam.x + vw + 20 && y > cam.y - 20 && y < cam.y + vh + 20)
      ctx.fillRect(x - cam.x, y - cam.y + Math.sin(tick / 300 + i) * 3, 10, 3);
  }
  // lake
  const lx = 3220 - cam.x, ly = 2150 - cam.y;
  ctx.fillStyle = '#4a90b8'; ctx.beginPath(); ctx.ellipse(lx, ly, 430, 300, 0.3, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(160,215,245,0.5)'; ctx.beginPath(); ctx.ellipse(lx - 60, ly - 50, 300, 190, 0.3, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.ellipse(lx - 330, ly + 120, 130, 46, 0.4, 0, 7); ctx.fill();
};

// Pine hills NW, amber cliffs NE, the Crown summit.
KWr.drawHighlands = function (ctx, cam, vw, vh) {
  const hills = [
    { x: 1050, y: 620, r: 420, c: '#5d8a52' }, { x: 700, y: 420, r: 330, c: '#67975a' },
    { x: 2350, y: 560, r: 460, c: '#c99a5b' }, { x: 2750, y: 420, r: 380, c: '#bd8c4e' },
    { x: 3120, y: 430, r: 340, c: '#a8a29a' }, { x: 3120, y: 430, r: 220, c: '#bdb8ae' },
    { x: 3120, y: 430, r: 120, c: '#e8e4da' },
  ];
  for (const h of hills) {
    if (h.x + h.r < cam.x || h.x - h.r > cam.x + vw || h.y + h.r < cam.y || h.y - h.r > cam.y + vh) continue;
    ctx.fillStyle = h.c; ctx.beginPath(); ctx.ellipse(h.x - cam.x, h.y - cam.y, h.r, h.r * 0.72, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.08)'; ctx.lineWidth = 6; ctx.stroke();
  }
};

KWr.drawRoads = function (ctx, cam) {
  ctx.lineCap = 'round';
  for (const [a, b] of KWr.ROADS) {
    const A = KWr.landmarkById(a), B = KWr.landmarkById(b);
    const mx = (A.x + B.x) / 2 + (KWr.hash2(A.x, B.y) - 0.5) * 260;
    const my = (A.y + B.y) / 2 + (KWr.hash2(B.x, A.y) - 0.5) * 260;
    ctx.strokeStyle = '#c9b083'; ctx.lineWidth = 34; ctx.beginPath();
    ctx.moveTo(A.x - cam.x, A.y - cam.y);
    ctx.quadraticCurveTo(mx - cam.x, my - cam.y, B.x - cam.x, B.y - cam.y); ctx.stroke();
    ctx.strokeStyle = '#e2cfa3'; ctx.lineWidth = 24; ctx.beginPath();
    ctx.moveTo(A.x - cam.x, A.y - cam.y);
    ctx.quadraticCurveTo(mx - cam.x, my - cam.y, B.x - cam.x, B.y - cam.y); ctx.stroke();
    ctx.strokeStyle = 'rgba(140,110,70,0.5)'; ctx.lineWidth = 3; ctx.setLineDash([16, 20]);
    ctx.beginPath(); ctx.moveTo(A.x - cam.x, A.y - cam.y);
    ctx.quadraticCurveTo(mx - cam.x, my - cam.y, B.x - cam.x, B.y - cam.y); ctx.stroke();
    ctx.setLineDash([]);
  }
};

KWr.drawTree = function (ctx, x, y, s, pine) {
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(x + 6, y + 8, 20 * s, 8 * s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#6b4a2b'; ctx.fillRect(x - 3 * s, y - 6 * s, 6 * s, 12 * s);
  if (pine) {
    ctx.fillStyle = '#2f5d3a';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); const w = (26 - i * 6) * s, yy = y - 8 * s - i * 16 * s;
      ctx.moveTo(x - w, yy); ctx.lineTo(x + w, yy); ctx.lineTo(x, yy - 30 * s); ctx.closePath(); ctx.fill(); }
  } else {
    ctx.fillStyle = '#3f7d3a'; ctx.beginPath(); ctx.arc(x, y - 22 * s, 24 * s, 0, 7); ctx.fill();
    ctx.fillStyle = '#4c8f44'; ctx.beginPath(); ctx.arc(x - 12 * s, y - 14 * s, 16 * s, 0, 7); ctx.fill();
    ctx.fillStyle = '#5da653'; ctx.beginPath(); ctx.arc(x + 10 * s, y - 30 * s, 14 * s, 0, 7); ctx.fill();
    ctx.fillStyle = '#e86a5a';
    for (let i = 0; i < 4; i++) { const a = KWr.hash2(x + i, y) * 6.28;
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * 15 * s, y - 22 * s + Math.sin(a) * 13 * s, 3.4 * s, 0, 7); ctx.fill(); }
  }
};

KWr.drawScatter = function (ctx, cam, vw, vh) {
  const T = 150;
  const x0 = Math.floor(cam.x / T), x1 = Math.ceil((cam.x + vw) / T);
  const y0 = Math.floor(cam.y / T), y1 = Math.ceil((cam.y + vh) / T);
  for (let ty = y0; ty < y1; ty++) for (let tx = x0; tx < x1; tx++) {
    const h = KWr.hash2(tx * 3 + 11, ty * 3 + 7);
    const x = tx * T + h * 110, y = ty * T + KWr.hash2(tx, ty * 5) * 110;
    if (Math.abs(x - KWr.riverX(y)) < 80) continue;
    if (KWr.nearestLandmark(x, y).distance < 150) continue;
    if (h < 0.30) KWr.drawTree(ctx, x - cam.x, y - cam.y, 0.8 + h, y < 950);
    else if (h < 0.38) { // haystack / rock / flowers
      ctx.fillStyle = y < 900 ? '#9a948a' : '#e3c66a';
      ctx.beginPath(); ctx.ellipse(x - cam.x, y - cam.y, 17, 12, 0, 0, 7); ctx.fill();
    } else if (h < 0.46) {
      const cols = ['#e86a8a', '#f2d06b', '#ffffff', '#b58ae0'];
      for (let i = 0; i < 7; i++) { ctx.fillStyle = cols[i % 4];
        ctx.beginPath(); ctx.arc(x - cam.x + (KWr.hash2(tx + i, ty) - 0.5) * 46, y - cam.y + (KWr.hash2(tx, ty + i) - 0.5) * 30, 3.4, 0, 7); ctx.fill(); }
    }
  }
};

KWr.drawHouse = function (ctx, x, y, w, h, roof, label) {
  ctx.fillStyle = 'rgba(0,0,0,0.20)'; rr(ctx, x - w / 2 + 7, y - h / 2 + 9, w, h, 8); ctx.fill();
  ctx.fillStyle = '#f0e2c8'; rr(ctx, x - w / 2, y - h / 2, w, h, 8); ctx.fill();
  ctx.fillStyle = roof; rr(ctx, x - w / 2 - 6, y - h / 2 - 8, w + 12, h * 0.72, 10); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; rr(ctx, x - w / 2 - 6, y - h / 2 - 8, w + 12, 12, 8); ctx.fill();
  ctx.fillStyle = '#5a3d24'; ctx.fillRect(x - 9, y + h / 2 - 26, 18, 26);
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(x - w / 2 + 12, y + 2, 14, 14); ctx.fillRect(x + w / 2 - 26, y + 2, 14, 14);
  if (label) KWr.drawSign(ctx, x, y + h / 2 + 22, label);
};

KWr.drawSign = function (ctx, x, y, text, accent) {
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = 'rgba(43,32,20,0.88)'; rr(ctx, x - w / 2, y - 14, w, 28, 14); ctx.fill();
  ctx.strokeStyle = accent || '#e3c66a'; ctx.lineWidth = 2; rr(ctx, x - w / 2, y - 14, w, 28, 14); ctx.stroke();
  ctx.fillStyle = '#fff6dd'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
};

// Each landmark kind gets its own silhouette so a still reads at a glance.
KWr.drawLandmark = function (ctx, l, cam, tick, isObjective) {
  const x = l.x - cam.x, y = l.y - cam.y;
  if (isObjective) { // beacon pillar of light
    const g = ctx.createLinearGradient(x, y - 260, x, y);
    g.addColorStop(0, 'rgba(255,220,120,0)'); g.addColorStop(1, 'rgba(255,220,120,0.45)');
    ctx.fillStyle = g; ctx.fillRect(x - 26, y - 260, 52, 260);
    ctx.fillStyle = '#ffdf7a'; ctx.beginPath();
    const bob = Math.sin(tick / 280) * 8;
    ctx.moveTo(x, y - 118 + bob); ctx.lineTo(x - 15, y - 146 + bob); ctx.lineTo(x + 15, y - 146 + bob);
    ctx.closePath(); ctx.fill();
  }
  ctx.save(); ctx.translate(x, y);
  if (l.kind === 'village' || l.kind === 'port') {
    const n = l.kind === 'port' ? 5 : 6;
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.28 + 0.4, d = 95 + (i % 2) * 55;
      KWr.drawHouse(ctx, Math.cos(a) * d, Math.sin(a) * d * 0.72, 74, 60, KWr.ROOF_COLOURS[i % 6]);
    }
    if (l.kind === 'village') { // kite-bell tower
      ctx.fillStyle = '#8a6a44'; ctx.fillRect(-14, -92, 28, 92);
      ctx.fillStyle = '#b5542d'; ctx.beginPath(); ctx.moveTo(-26, -92); ctx.lineTo(26, -92); ctx.lineTo(0, -132); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffdf7a'; ctx.beginPath(); ctx.arc(0, -72, 13, 0, 7); ctx.fill();
      ctx.strokeStyle = '#7a5a1d'; ctx.lineWidth = 3; ctx.stroke();
    } else { // dock + barge
      ctx.fillStyle = '#8a6a44'; ctx.fillRect(60, 30, 150, 20);
      ctx.fillStyle = '#6b4a2b'; rr(ctx, 150, 6, 110, 42, 14); ctx.fill();
      ctx.fillStyle = '#f0e2c8'; ctx.beginPath(); ctx.moveTo(205, 8); ctx.lineTo(205, -66); ctx.lineTo(248, 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#c98a2d'; ctx.fillRect(168, 14, 26, 22); ctx.fillRect(198, 14, 26, 22);
    }
  } else if (l.kind === 'mill') {
    KWr.drawHouse(ctx, 0, 26, 96, 76, '#7a5a2d');
    ctx.fillStyle = '#a8895c'; ctx.beginPath(); ctx.moveTo(-30, 30); ctx.lineTo(30, 30); ctx.lineTo(16, -96); ctx.lineTo(-16, -96); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(0, -84); ctx.rotate(tick / 1400);
    ctx.fillStyle = '#f4ecd8';
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(14, -16); ctx.lineTo(14, -88); ctx.lineTo(0, -76); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = '#5a3d24'; ctx.beginPath(); ctx.arc(0, -84, 9, 0, 7); ctx.fill();
  } else if (l.kind === 'bridge') {
    ctx.fillStyle = '#9a7a52'; rr(ctx, -150, -30, 300, 60, 10); ctx.fill();
    ctx.fillStyle = '#b08d5e'; for (let i = -6; i < 7; i++) ctx.fillRect(i * 22 - 8, -28, 15, 56);
    ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-150, -30); ctx.lineTo(150, -30); ctx.moveTo(-150, 30); ctx.lineTo(150, 30); ctx.stroke();
    ctx.fillStyle = '#6b4a2b'; [-130, -45, 45, 130].forEach(px => { ctx.fillRect(px - 6, -46, 12, 26); ctx.fillRect(px - 6, 20, 12, 26); });
    ctx.fillStyle = '#ffdf7a'; [-130, 130].forEach(px => { ctx.beginPath(); ctx.arc(px, -52, 8, 0, 7); ctx.fill(); });
  } else if (l.kind === 'shrine' || l.kind === 'summit') {
    const big = l.kind === 'summit';
    ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.ellipse(0, 16, big ? 110 : 88, 34, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#c9b083'; ctx.beginPath(); ctx.ellipse(0, 8, big ? 84 : 64, 26, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-34, 6); ctx.lineTo(0, -108); ctx.lineTo(34, 6); ctx.stroke();
    // the great kite, straining at its line
    const sway = Math.sin(tick / 500) * 14;
    ctx.strokeStyle = 'rgba(60,40,20,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -60); ctx.quadraticCurveTo(40 + sway, -140, 78 + sway, -208); ctx.stroke();
    ctx.save(); ctx.translate(78 + sway, -208); ctx.rotate(0.35 + Math.sin(tick / 420) * 0.12);
    ctx.fillStyle = big ? '#d64550' : '#e8873a';
    ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(38, 0); ctx.lineTo(0, 66); ctx.lineTo(-38, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffdf7a'; ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(38, 0); ctx.lineTo(0, 0); ctx.lineTo(-38, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7a2d3f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 66); ctx.quadraticCurveTo(16, 104, -6, 140); ctx.stroke();
    ctx.fillStyle = '#3a7ca5'; [-1, 0, 1].forEach(i => { ctx.beginPath(); ctx.arc(i * 8, 96 + Math.abs(i) * 16, 6, 0, 7); ctx.fill(); });
    ctx.restore();
    [-70, 70].forEach(px => { ctx.fillStyle = '#8a6a44'; ctx.fillRect(px - 5, -52, 10, 58);
      ctx.fillStyle = '#ffdf7a'; ctx.beginPath(); ctx.arc(px, -60, 9, 0, 7); ctx.fill(); });
  } else if (l.kind === 'observatory') {
    ctx.fillStyle = '#7a8a9a'; ctx.beginPath(); ctx.arc(0, 30, 78, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#93a5b5'; ctx.beginPath(); ctx.arc(-18, 22, 58, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#2d3a4a'; rr(ctx, -12, -66, 92, 26, 10); ctx.fill(); // telescope slot
    ctx.save(); ctx.translate(6, -52); ctx.rotate(-0.6);
    ctx.fillStyle = '#c98a2d'; rr(ctx, 0, -11, 104, 22, 9); ctx.fill();
    ctx.fillStyle = '#8a5f1d'; rr(ctx, 84, -14, 24, 28, 8); ctx.fill(); ctx.restore();
    KWr.drawHouse(ctx, -104, 52, 66, 52, '#5a6b8a');
  } else if (l.kind === 'tower') {
    ctx.fillStyle = '#8a7a62'; ctx.beginPath(); ctx.moveTo(-30, 40); ctx.lineTo(30, 40); ctx.lineTo(20, -110); ctx.lineTo(-20, -110); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6b5a44'; rr(ctx, -40, -140, 80, 36, 8); ctx.fill();
    ctx.fillStyle = '#3f6b4f'; ctx.beginPath(); ctx.moveTo(-48, -140); ctx.lineTo(48, -140); ctx.lineTo(0, -190); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffdf7a'; ctx.fillRect(-9, -96, 18, 24); ctx.fillRect(-9, -48, 18, 24);
    ctx.strokeStyle = '#7a2d3f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -190); ctx.lineTo(0, -226); ctx.stroke();
    ctx.fillStyle = '#d64550'; ctx.beginPath(); ctx.moveTo(0, -226); ctx.lineTo(38, -216 + Math.sin(tick / 300) * 4); ctx.lineTo(0, -206); ctx.closePath(); ctx.fill();
  } else if (l.kind === 'quarry') {
    ctx.fillStyle = '#b98a52'; ctx.beginPath(); ctx.ellipse(0, 20, 130, 62, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#a1763f'; ctx.beginPath(); ctx.ellipse(0, 14, 96, 44, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#8a6230'; ctx.beginPath(); ctx.ellipse(0, 8, 60, 28, 0, 0, 7); ctx.fill();
    for (let i = 0; i < 9; i++) { const a = i * 2.4, d = 40 + (i % 3) * 34;
      ctx.fillStyle = '#e8a83a'; ctx.beginPath();
      ctx.arc(Math.cos(a) * d, Math.sin(a) * d * 0.45 + 6, 8 + (i % 3) * 3, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,240,200,0.8)'; ctx.beginPath();
      ctx.arc(Math.cos(a) * d - 3, Math.sin(a) * d * 0.45 + 2, 3, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-90, 30); ctx.lineTo(-90, -96); ctx.lineTo(50, -96); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(30, -96); ctx.lineTo(30, -44); ctx.stroke();
    ctx.fillStyle = '#c98a2d'; ctx.fillRect(12, -44, 36, 26);
  }
  ctx.restore();
  KWr.drawSign(ctx, x, y + 86, l.name, isObjective ? '#ffdf7a' : undefined);
};

// The warden: hooded, kite on the back, satchel of wind-seeds.
KWr.drawWarden = function (ctx, x, y, heading, walkPhase, moving) {
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * 4 : Math.sin(walkPhase * 0.4) * 1.2;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x, y + 16, 17, 7, 0, 0, 7); ctx.fill();
  const fx = Math.cos(heading), fy = Math.sin(heading);
  // kite on back
  ctx.save(); ctx.translate(x - fx * 13, y - fy * 13 - 16 - bob); ctx.rotate(heading + Math.PI / 2);
  ctx.fillStyle = '#d64550'; ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(17, 0); ctx.lineTo(0, 30); ctx.lineTo(-17, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffdf7a'; ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(17, 0); ctx.lineTo(0, 0); ctx.lineTo(-17, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
  // cloak
  ctx.fillStyle = '#2d6b6b'; ctx.beginPath(); ctx.ellipse(x, y - 8 - bob, 16, 20, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#35807f'; ctx.beginPath(); ctx.ellipse(x - 4, y - 14 - bob, 11, 14, 0, 0, 7); ctx.fill();
  // hood + face
  ctx.fillStyle = '#1f4d4d'; ctx.beginPath(); ctx.arc(x + fx * 4, y - 30 - bob, 13, 0, 7); ctx.fill();
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(x + fx * 7, y - 28 - bob, 8.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#3a2a1d';
  ctx.beginPath(); ctx.arc(x + fx * 10 - fy * 3.4, y - 29 - bob + fx * 3.4, 1.7, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + fx * 10 + fy * 3.4, y - 29 - bob - fx * 3.4, 1.7, 0, 7); ctx.fill();
  // scarf streaming with the wind
  ctx.strokeStyle = '#e8873a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y - 22 - bob);
  ctx.quadraticCurveTo(x - fx * 20, y - 18 - bob + Math.sin(walkPhase) * 4, x - fx * 34, y - 12 - bob + Math.cos(walkPhase * 1.3) * 6);
  ctx.stroke();
  // boots
  ctx.fillStyle = '#4a3220';
  const step = moving ? Math.sin(walkPhase) * 9 : 0;
  ctx.beginPath(); ctx.ellipse(x + fx * step - fy * 7, y + 15 + fy * step + fx * 7, 6, 4.4, heading, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x - fx * step + fy * 7, y + 15 - fy * step - fx * 7, 6, 4.4, heading, 0, 7); ctx.fill();
};

KWr.drawNpc = function (ctx, n, cam, tick) {
  const x = n.x - cam.x, y = n.y - cam.y;
  const bob = Math.sin(tick / 600 + n.x) * 1.6;
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(x, y + 14, 14, 6, 0, 0, 7); ctx.fill();
  ctx.fillStyle = n.hue; ctx.beginPath(); ctx.ellipse(x, y - 6 - bob, 14, 18, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(x, y - 27 - bob, 9.5, 0, 7); ctx.fill();
  ctx.fillStyle = n.hue; ctx.beginPath(); ctx.arc(x, y - 31 - bob, 10.5, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 13, y - 32 - bob, 26, 4);
  ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center';
  const w = ctx.measureText(n.name).width + 14;
  ctx.fillStyle = 'rgba(255,248,228,0.92)'; rr(ctx, x - w / 2, y - 62 - bob, w, 20, 10); ctx.fill();
  ctx.fillStyle = '#4a3520'; ctx.textBaseline = 'middle'; ctx.fillText(n.name, x, y - 51 - bob);
};

// The sail-cart: a little land-boat. Its sail fills or luffs with the wind.
KWr.drawSailCart = function (ctx, x, y, heading, windAngle, speed, tick, occupied) {
  const favour = KWr.windFavour(heading, windAngle);
  ctx.save(); ctx.translate(x, y); ctx.rotate(heading);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(4, 12, 52, 20, 0, 0, 7); ctx.fill();
  // wheels
  ctx.fillStyle = '#4a3220';
  [[-30, -24], [-30, 24], [34, -24], [34, 24]].forEach(([wx, wy]) => {
    ctx.beginPath(); ctx.arc(wx, wy, 11, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(wx - 8, wy); ctx.lineTo(wx + 8, wy); ctx.moveTo(wx, wy - 8); ctx.lineTo(wx, wy + 8); ctx.stroke();
  });
  // hull
  ctx.fillStyle = '#8a5a34'; rr(ctx, -48, -24, 100, 48, 16); ctx.fill();
  ctx.fillStyle = '#a06a3e'; rr(ctx, -42, -18, 88, 36, 12); ctx.fill();
  ctx.fillStyle = '#6b4a2b'; rr(ctx, 34, -16, 16, 32, 8); ctx.fill(); // prow crate
  ctx.fillStyle = '#c98a2d'; ctx.fillRect(-44, -14, 20, 16); ctx.fillRect(-44, 2, 20, 14); // cargo
  // mast + sail (belly scales with favour; luffs and flaps upwind)
  const belly = 10 + Math.max(0, favour) * 30;
  const flap = favour < 0 ? Math.sin(tick / 60) * 7 : Math.sin(tick / 240) * 3;
  ctx.strokeStyle = '#5a3d24'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(6, -6); ctx.stroke();
  ctx.fillStyle = '#f7efdb';
  ctx.beginPath(); ctx.moveTo(8, -4);
  ctx.quadraticCurveTo(-26, -34 - belly * 0.4 + flap, -52, -16 + flap);
  ctx.quadraticCurveTo(-24, 8 + belly * 0.3, 8, 20);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#d64550'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(8, -4); ctx.quadraticCurveTo(-26, -34 - belly * 0.4 + flap, -52, -16 + flap); ctx.stroke();
  ctx.fillStyle = '#d64550'; ctx.beginPath(); ctx.arc(-16, -8 + flap * 0.5, 8, 0, 7); ctx.fill(); // kite sigil
  ctx.fillStyle = '#ffdf7a'; ctx.beginPath(); ctx.arc(-16, -11 + flap * 0.5, 3.4, 0, 7); ctx.fill();
  if (occupied) { // warden at the tiller
    ctx.fillStyle = '#2d6b6b'; ctx.beginPath(); ctx.ellipse(-34, 0, 12, 14, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#1f4d4d'; ctx.beginPath(); ctx.arc(-34, -4, 10, 0, 7); ctx.fill();
    ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(-31, -4, 6.5, 0, 7); ctx.fill();
  }
  ctx.restore();
  // wind streaks when running fast downwind
  if (speed > 240 && favour > 0.3) {
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const off = (i - 2.5) * 26, back = 70 + ((tick / 4 + i * 37) % 60);
      const sx = x - Math.cos(heading) * back - Math.sin(heading) * off;
      const sy = y - Math.sin(heading) * back + Math.cos(heading) * off;
      ctx.beginPath(); ctx.moveTo(sx, sy);
      ctx.lineTo(sx - Math.cos(heading) * 34, sy - Math.sin(heading) * 34); ctx.stroke();
    }
  }
};

KWr.drawWindSeed = function (ctx, x, y, tick, i) {
  const bob = Math.sin(tick / 320 + i * 1.7) * 4;
  ctx.fillStyle = 'rgba(255,210,90,0.30)'; ctx.beginPath(); ctx.arc(x, y + bob, 15, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffcf4d'; ctx.beginPath(); ctx.arc(x, y + bob, 7, 0, 7); ctx.fill();
  ctx.strokeStyle = '#fff3c8'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let k = 0; k < 5; k++) { const a = tick / 500 + k * 1.257;
    ctx.beginPath(); ctx.moveTo(x, y + bob);
    ctx.lineTo(x + Math.cos(a) * 13, y + bob + Math.sin(a) * 13); ctx.stroke(); }
};
