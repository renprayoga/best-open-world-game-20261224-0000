// game.js — KITEWARDEN OF THE HUNDRED FIELDS. An open-world crossing game:
// one valley, nine named landmarks, twelve roads, a river with one bridge, a
// lake port, a summit — crossed on foot through the patchwork fields or by
// sail-cart along the roads, at the mercy of a veering wind. Six errands
// chain the landmarks together; the Crown kite must fly before dusk.
// Keyboard + mouse, static files, no network, no assets.
'use strict';
const KWg = window.KW;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let VW = 1280, VH = 480;
function resize() {
  VW = canvas.width = Math.min(window.innerWidth, 1600);
  VH = canvas.height = Math.min(window.innerHeight, 1000);
}
window.addEventListener('resize', resize); resize();

const SEED_SPOTS = [];
for (let i = 0; i < 60; i++) {
  const x = 200 + KWg.hash2(i, 31) * 3200, y = 200 + KWg.hash2(i, 47) * 2200;
  if (Math.abs(x - KWg.riverX(y)) > 90) SEED_SPOTS.push({ x, y, taken: false });
}

const S = {
  px: 600, py: 2050, heading: -0.6, speed: 0, walkPhase: 0,
  cartX: 690, cartY: 1985, cartHeading: -0.4, inCart: false,
  questIndex: 0, seeds: 2, discovered: new Set(['bramblewick']),
  dayMinutes: 150, windAngle: 0, atlas: false, dialogue: null,
  prompt: '', toast: '', toastUntil: 0, winch: 0, won: false, gustCd: 0,
  mouseX: VW / 2, mouseY: VH / 2, tick: 0, started: performance.now(),
};
const keys = {};
window.addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;
  if (e.key.toLowerCase() === 'm' || e.key === 'Escape') S.atlas = e.key === 'Escape' ? false : !S.atlas;
  if (e.key.toLowerCase() === 'r') location.reload();
  if (e.key.toLowerCase() === 'e') interact();
  if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase())) e.preventDefault();
});
window.addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);
canvas.addEventListener('mousemove', e => { S.mouseX = e.clientX; S.mouseY = e.clientY; });
canvas.addEventListener('mousedown', () => { if (S.dialogue) S.dialogue = null; });

function toast(msg) { S.toast = msg; S.toastUntil = performance.now() + 4200; }

function completeQuest() {
  const q = KWg.QUESTS[S.questIndex];
  if (!q) return;
  S.questIndex++;
  if (S.questIndex >= KWg.QUESTS.length) { S.won = true; toast('★ The Crown kite flies — every village can see it. Roads reopened!'); }
  else toast('✓ ' + q.title + ' complete — reward: ' + q.reward);
}

function interact() {
  if (S.dialogue) { S.dialogue = null; return; }
  const q = KWg.QUESTS[S.questIndex];
  // board / leave the sail-cart
  if (!S.inCart && Math.hypot(S.cartX - S.px, S.cartY - S.py) < 78) {
    S.inCart = true; S.heading = S.cartHeading; toast('Aboard the sail-cart. Downwind is fast; upwind, walk.');
    return;
  }
  if (S.inCart) { S.inCart = false; S.px = S.cartX + 46; S.py = S.cartY + 30; return; }
  // talk to a keeper / finish the current errand at its landmark
  for (const n of KWg.NPCS) {
    if (Math.hypot(n.x - S.px, n.y - S.py) < 92) {
      S.dialogue = n;
      if (q && n.name === q.giver) {
        if (q.id === 'q3' && S.seeds < 3) { toast('Rue wants 3 wind-seeds — you carry ' + S.seeds + '. Gather the glowing seeds.'); return; }
        if (q.id === 'q3') S.seeds -= 3;
        if (q.id !== 'q4') completeQuest();
      }
      return;
    }
  }
  if (q && (q.id === 'q4' || q.id === 'q6')) {
    const L = KWg.landmarkById(q.at);
    if (Math.hypot(L.x - S.px, L.y - S.py) < 130) {
      const favour = KWg.windFavour(-Math.PI / 2, S.windAngle);
      if (favour < -0.25) toast('The wind refuses. Wait for it to veer, warden.');
      else { S.winch = 1; completeQuest(); }
    }
  }
}

function update(dt) {
  S.tick += dt * 1000;
  S.dayMinutes += dt * 0.55;                       // a full day in ~25 real minutes
  if (S.dayMinutes > 840) S.dayMinutes = 840;      // dusk holds
  S.windAngle = KWg.windAt(S.dayMinutes);
  S.gustCd = Math.max(0, S.gustCd - dt);
  if (S.atlas) { S.speed = 0; return; }

  let mx = (keys['d'] || keys['arrowright'] ? 1 : 0) - (keys['a'] || keys['arrowleft'] ? 1 : 0);
  let my = (keys['s'] || keys['arrowdown'] ? 1 : 0) - (keys['w'] || keys['arrowup'] ? 1 : 0);
  const moving = mx !== 0 || my !== 0;
  if (moving) {
    const target = Math.atan2(my, mx);
    let diff = target - S.heading;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    S.heading += diff * Math.min(1, dt * (S.inCart ? 3.2 : 10));
  }
  const run = keys['shift'];
  let top = S.inCart ? 330 * KWg.sailMultiplier(S.heading, S.windAngle) : (run ? 285 : 195);
  if (keys[' '] && S.gustCd === 0) { top += 260; S.gustCd = 2.4; toast('Gust-dash!'); }
  S.speed += ((moving ? top : 0) - S.speed) * Math.min(1, dt * (S.inCart ? 1.6 : 8));
  if (S.speed > 4) {
    S.px += Math.cos(S.heading) * S.speed * dt;
    S.py += Math.sin(S.heading) * S.speed * dt;
    S.walkPhase += dt * (S.inCart ? 2 : S.speed / 26);
  }
  // the Reedwater is only crossable at the bridge (or by swimming very slowly)
  const inRiver = Math.abs(S.px - KWg.riverX(S.py)) < 46;
  const onBridge = Math.abs(S.py - 1780) < 64 && Math.abs(S.px - 1560) < 190;
  if (inRiver && !onBridge && !S.inCart) S.speed *= 0.985;
  if (inRiver && !onBridge && S.inCart) { S.speed *= 0.9; if (!S._riverWarn || S.tick - S._riverWarn > 4000) { S._riverWarn = S.tick; toast('The cart bogs in the Reedwater — cross at Reedwater Bridge.'); } }
  S.px = Math.max(50, Math.min(KWg.WORLD.w - 50, S.px));
  S.py = Math.max(50, Math.min(KWg.WORLD.h - 50, S.py));
  if (S.inCart) { S.cartX = S.px; S.cartY = S.py; S.cartHeading = S.heading; }

  // wind-seeds
  SEED_SPOTS.forEach((s, i) => {
    if (!s.taken && Math.hypot(s.x - S.px, s.y - S.py) < 44) {
      s.taken = true; S.seeds++; toast('✦ Wind-seed gathered (' + S.seeds + ')');
    }
  });
  // discovery
  for (const l of KWg.LANDMARKS) {
    if (!S.discovered.has(l.id) && Math.hypot(l.x - S.px, l.y - S.py) < 240) {
      S.discovered.add(l.id); toast('Discovered: ' + l.name + ' (' + S.discovered.size + '/9)');
    }
  }
  // context prompt
  S.prompt = '';
  if (!S.inCart && Math.hypot(S.cartX - S.px, S.cartY - S.py) < 78) S.prompt = 'E — board the sail-cart';
  else {
    const near = KWg.NPCS.find(n => Math.hypot(n.x - S.px, n.y - S.py) < 92);
    if (near) S.prompt = 'E — talk to ' + near.name;
    else {
      const q = KWg.QUESTS[S.questIndex];
      if (q && (q.id === 'q4' || q.id === 'q6')) {
        const L = KWg.landmarkById(q.at);
        if (Math.hypot(L.x - S.px, L.y - S.py) < 130) S.prompt = 'E — work the kite winch';
      }
    }
  }
}

function camera() {
  return {
    x: Math.max(0, Math.min(KWg.WORLD.w - VW, S.px - VW / 2)),
    y: Math.max(0, Math.min(KWg.WORLD.h - VH, S.py - VH / 2)),
  };
}

function drawWorld() {
  const cam = camera();
  KWg.drawFields(ctx, cam, VW, VH);
  KWg.drawHighlands(ctx, cam, VW, VH);
  KWg.drawWater(ctx, cam, VW, VH, S.tick);
  KWg.drawRoads(ctx, cam);
  KWg.drawScatter(ctx, cam, VW, VH);
  SEED_SPOTS.forEach((s, i) => {
    if (!s.taken && s.x > cam.x - 30 && s.x < cam.x + VW + 30 && s.y > cam.y - 30 && s.y < cam.y + VH + 30)
      KWg.drawWindSeed(ctx, s.x - cam.x, s.y - cam.y, S.tick, i);
  });
  const q = KWg.QUESTS[S.questIndex];
  // route ribbon in the world: dotted red line along the roads to the task
  if (q) {
    const route = KWg.routeBetween(KWg.nearestLandmark(S.px, S.py).landmark.id, q.at);
    ctx.strokeStyle = 'rgba(214,69,80,0.85)'; ctx.lineWidth = 5; ctx.setLineDash([4, 18]);
    ctx.lineCap = 'round'; ctx.lineDashOffset = -S.tick / 24;
    ctx.beginPath(); ctx.moveTo(S.px - cam.x, S.py - cam.y);
    route.forEach(id => { const L = KWg.landmarkById(id); ctx.lineTo(L.x - cam.x, L.y - cam.y); });
    ctx.stroke(); ctx.setLineDash([]);
  }
  for (const l of KWg.LANDMARKS) {
    if (l.x > cam.x - 320 && l.x < cam.x + VW + 320 && l.y > cam.y - 340 && l.y < cam.y + VH + 220)
      KWg.drawLandmark(ctx, l, cam, S.tick, q && q.at === l.id);
  }
  for (const n of KWg.NPCS) {
    if (n.x > cam.x - 120 && n.x < cam.x + VW + 120 && n.y > cam.y - 120 && n.y < cam.y + VH + 120)
      KWg.drawNpc(ctx, n, cam, S.tick);
  }
  if (!S.inCart) KWg.drawSailCart(ctx, S.cartX - cam.x, S.cartY - cam.y, S.cartHeading, S.windAngle, 0, S.tick, false);
  else KWg.drawSailCart(ctx, S.px - cam.x, S.py - cam.y, S.heading, S.windAngle, S.speed, S.tick, true);
  if (!S.inCart) KWg.drawWarden(ctx, S.px - cam.x, S.py - cam.y, S.heading, S.walkPhase, S.speed > 20);
  // mouse aim reticle
  ctx.strokeStyle = 'rgba(255,246,221,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(S.mouseX, S.mouseY, 10, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(S.mouseX - 15, S.mouseY); ctx.lineTo(S.mouseX - 5, S.mouseY);
  ctx.moveTo(S.mouseX + 5, S.mouseY); ctx.lineTo(S.mouseX + 15, S.mouseY); ctx.stroke();
  ctx.fillStyle = KWg.phaseTint(S.dayMinutes); ctx.fillRect(0, 0, VW, VH);
}

function frame(now) {
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
  frame.last = now;
  if (!S.staged) update(dt); else { S.tick += 16; S.windAngle = KWg.windAt(S.dayMinutes); }
  drawWorld();
  KWg.drawQuestPanel(ctx, S);
  KWg.drawMinimap(ctx, S, VW);
  KWg.drawWindDial(ctx, S, VW, VH);
  KWg.drawModeBar(ctx, S, VH);
  if (S.atlas) KWg.drawAtlas(ctx, S, VW, VH);
  requestAnimationFrame(frame);
}

// Staged scenes (?scene=1..4) — the same code the player runs, posed at four
// moments of one crossing so the screenshots tell the story of the game.
function stageScene(n) {
  S.staged = true;
  if (n === 1) { // Bramblewick at morning: warden, cart, elder, first task
    S.px = 655; S.py = 2085; S.heading = -0.85; S.cartX = 800; S.cartY = 1995; S.cartHeading = -0.45;
    S.mouseX = 760; S.mouseY = 190;
    S.questIndex = 0; S.seeds = 2; S.dayMinutes = 150; S.speed = 0;
    S.prompt = 'E — talk to Elder Marrow';
  } else if (n === 2) { // the atlas, mid-crossing, route to the shrine
    S.px = 1560; S.py = 1780; S.heading = -0.7; S.inCart = true; S.speed = 412;
    S.questIndex = 3; S.seeds = 4; S.dayMinutes = 330;
    S.discovered = new Set(['bramblewick','ternmill','pinewatch','reedwater']);
    S.atlas = true;
  } else if (n === 3) { // Reedwater Bridge by sail-cart, toll paid, shrine ahead
    S.px = 1490; S.py = 1772; S.heading = -0.32; S.inCart = true; S.speed = 438;
    S.questIndex = 3; S.seeds = 4; S.dayMinutes = 392;
    S.discovered = new Set(['bramblewick','ternmill','pinewatch','reedwater']);
    S.toast = '✓ Rue\u2019s Toll complete — reward: Bridge pass'; S.toastUntil = performance.now() + 99999;
  } else if (n === 4) { // golden hour at the East Shrine, kite raised, Crown next
    S.px = 1995; S.py = 1215; S.heading = -1.15; S.cartX = 2245; S.cartY = 1335; S.cartHeading = -0.9;
    S.questIndex = 4; S.seeds = 7; S.dayMinutes = 712; S.speed = 0;
    S.discovered = new Set(['bramblewick','ternmill','pinewatch','reedwater','eastshrine','amberquarry']);
    S.dialogue = KWg.NPCS[3];
    S.mouseX = 830; S.mouseY = 150;
  }
  S.windAngle = KWg.windAt(S.dayMinutes);
}
const sceneParam = new URLSearchParams(location.search).get('scene');
if (sceneParam) stageScene(parseInt(sceneParam, 10) || 1);
requestAnimationFrame(frame);
