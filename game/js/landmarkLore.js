// landmarkLore.js — the named places, people and errands of the Hundred Fields.
// Every landmark is a real destination: it has a sign in the world, a dot and a
// name on the atlas, a keeper who talks, and a reason the road bends toward it.
'use strict';
const KW = window.KW || (window.KW = {});

KW.WORLD = { w: 3600, h: 2600, name: 'The Hundred Fields' };

KW.LANDMARKS = [
  { id:'bramblewick', name:'Bramblewick Village', short:'Bramblewick', x:520,  y:1980, kind:'village',    keeper:'Elder Marrow',   lore:'Hedge-walled start of every road. The kite-bell rings when the wind turns.' },
  { id:'ternmill',    name:'Old Mill of Tern',    short:'Tern Mill',   x:980,  y:1520, kind:'mill',       keeper:'Miller Tern',    lore:'Its four sails read the wind before any warden can. Sailcloth is woven here.' },
  { id:'reedwater',   name:'Reedwater Bridge',     short:'Reedwater',   x:1560, y:1780, kind:'bridge',     keeper:'Tollkeeper Rue', lore:'The only dry crossing of the Reedwater. Rue accepts wind-seeds, never coin.' },
  { id:'eastshrine',  name:'Kite Shrine of the East Wind', short:'East Shrine', x:2080, y:1240, kind:'shrine', keeper:'Sister Vela', lore:'A kite raised here at the right wind can be seen from the whole valley.' },
  { id:'observatory', name:'Sunken Observatory',   short:'Observatory', x:2500, y:1820, kind:'observatory',keeper:'Chartist Odo',   lore:'Half-drowned dome where the valley charts its storms and its roads.' },
  { id:'pinewatch',   name:'Pinewatch Tower',      short:'Pinewatch',   x:1120, y:720,  kind:'tower',      keeper:'Watcher Bram',   lore:'From its top, all nine landmarks fit in one slow turn of the head.' },
  { id:'amberquarry', name:'Amber Quarry',         short:'Amber Quarry',x:2320, y:680,  kind:'quarry',     keeper:'Foreman Gilda',  lore:'Amber pulled from the cliff is ground into the resin that stiffens kite spars.' },
  { id:'gullmarket',  name:'Gullmarket Port',      short:'Gullmarket',  x:3080, y:1980, kind:'port',       keeper:'Harbormaster Ivo',lore:'Lake barges trade seed, sailcloth and gossip. Gulls audit every cargo.' },
  { id:'crown',       name:'Crown of the Hundred Fields', short:'The Crown', x:3120, y:480, kind:'summit', keeper:'The Last Warden', lore:'The summit kite, once raised, tells every village the roads are open.' },
];

// The road graph: the route ribbon walks these edges, so the dotted line on the
// minimap always follows a road a cart can actually drive.
KW.ROADS = [
  ['bramblewick','ternmill'], ['ternmill','pinewatch'], ['bramblewick','reedwater'],
  ['ternmill','reedwater'], ['reedwater','eastshrine'], ['reedwater','observatory'],
  ['eastshrine','amberquarry'], ['eastshrine','observatory'], ['amberquarry','crown'],
  ['observatory','gullmarket'], ['gullmarket','crown'], ['pinewatch','amberquarry'],
];

KW.QUESTS = [
  { id:'q1', title:'The Kite-Bell Rings',      giver:'Elder Marrow',    at:'bramblewick',  text:'Speak with Elder Marrow by the kite-bell.', reward:'Sail-cart key' },
  { id:'q2', title:'Sailcloth for the Shrine', giver:'Miller Tern',     at:'ternmill',     text:'Collect woven sailcloth at the Old Mill of Tern.', reward:'Sailcloth bundle' },
  { id:'q3', title:'Rue\u2019s Toll',          giver:'Tollkeeper Rue',  at:'reedwater',    text:'Pay Rue 3 wind-seeds and cross Reedwater Bridge.', reward:'Bridge pass' },
  { id:'q4', title:'Raise the East Kite',      giver:'Sister Vela',     at:'eastshrine',   text:'Hold E at the shrine winch while the wind favours you.', reward:'East wind chart' },
  { id:'q5', title:'Chart the Storm Road',     giver:'Chartist Odo',    at:'observatory',  text:'Deliver the wind chart to the Sunken Observatory.', reward:'Storm resin' },
  { id:'q6', title:'The Crown Kite',           giver:'The Last Warden', at:'crown',        text:'Climb to the Crown and raise the summit kite before dusk.', reward:'Roads reopened' },
];

KW.NPCS = [
  { name:'Elder Marrow', x:560, y:1920, hue:'#7a4a2b', line:'The bell rang east, warden. The roads are yours again.' },
  { name:'Miller Tern', x:1010, y:1470, hue:'#3f6b4f', line:'Sailcloth, fresh off the loom. Mind the gusts past the bridge.' },
  { name:'Tollkeeper Rue', x:1500, y:1720, hue:'#5b4a8a', line:'Three wind-seeds, or swim. The reeds are lovely this year.' },
  { name:'Sister Vela', x:2040, y:1190, hue:'#b5542d', line:'Wait for the wind to lean your way, then hold the winch.' },
  { name:'Chartist Odo', x:2460, y:1770, hue:'#2d5a7a', line:'Every road is a sentence. You are the punctuation.' },
  { name:'Watcher Bram', x:1150, y:680, hue:'#4a6741', line:'Nine landmarks, one valley. I count them every dawn.' },
  { name:'Foreman Gilda', x:2280, y:640, hue:'#8a6d2d', line:'Amber resin keeps a kite honest in a crosswind.' },
  { name:'Harbormaster Ivo', x:3040, y:1930, hue:'#2d6b6b', line:'Barges in, gossip out. That is the whole economy.' },
  { name:'The Last Warden', x:3080, y:440, hue:'#6b2d3f', line:'Raise it high, and every village will know.' },
  { name:'Pip the Seed-Seller', x:700, y:2050, hue:'#c98a2d', line:'Wind-seeds! Gathered where the gusts drop them!' },
  { name:'Old Fenwick', x:1750, y:1500, hue:'#555f4a', line:'Walk the fields if you like. The cart is faster downwind.' },
  { name:'Moss the Cartwright', x:650, y:1880, hue:'#7a3b2d', line:'Your sail-cart is tuned. E to climb aboard, mind.' },
];

// Deterministic scatter: same valley on every load, no Math.random in the world.
KW.hash2 = function (x, y) {
  let n = (x * 374761393 + y * 668265263) | 0;
  n = (n ^ (n >> 13)) | 0; n = Math.imul(n, 1274126177);
  return ((n ^ (n >> 16)) >>> 0) / 4294967296;
};

KW.landmarkById = function (id) { return KW.LANDMARKS.find(l => l.id === id); };

// Shortest road route (Dijkstra over the 9-node graph) for the route ribbon.
KW.routeBetween = function (fromId, toId) {
  if (fromId === toId) return [fromId];
  const dist = {}, prev = {}, seen = new Set();
  KW.LANDMARKS.forEach(l => dist[l.id] = Infinity);
  dist[fromId] = 0;
  const adj = {};
  KW.ROADS.forEach(([a, b]) => {
    const A = KW.landmarkById(a), B = KW.landmarkById(b);
    const d = Math.hypot(A.x - B.x, A.y - B.y);
    (adj[a] = adj[a] || []).push([b, d]); (adj[b] = adj[b] || []).push([a, d]);
  });
  for (;;) {
    let u = null, best = Infinity;
    for (const id in dist) if (!seen.has(id) && dist[id] < best) { best = dist[id]; u = id; }
    if (u === null || u === toId) break;
    seen.add(u);
    for (const [v, d] of (adj[u] || [])) if (dist[u] + d < dist[v]) { dist[v] = dist[u] + d; prev[v] = u; }
  }
  if (dist[toId] === Infinity) return [fromId, toId];
  const path = [toId]; let cur = toId;
  while (cur !== fromId) { cur = prev[cur]; path.unshift(cur); }
  return path;
};

KW.nearestLandmark = function (x, y) {
  let best = null, bd = Infinity;
  for (const l of KW.LANDMARKS) { const d = Math.hypot(l.x - x, l.y - y); if (d < bd) { bd = d; best = l; } }
  return { landmark: best, distance: bd };
};
