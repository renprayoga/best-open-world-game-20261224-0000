# Kitewarden of the Hundred Fields

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/renprayoga/best-open-world-game-20261224-0000/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/renprayoga/best-open-world-game-20261224-0000/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

An original open-world crossing game that runs in a desktop browser from
static files, with no network requests. You are the kitewarden of a patchwork
valley: **nine named landmarks, twelve roads, one river with a single bridge,
a lake port and a summit** — crossed **on foot** through the fields or by
**sail-cart** along the roads.

## The one system: the wind

The wind veers slowly through the day, and the whole valley answers to it:

- The **sail-cart** runs at ×2.1 before a fair wind and crawls at ×0.55 into a
  headwind — its sail visibly fills or luffs. Downwind by road, or walk the
  fields and ignore the wind entirely. That trade-off is the game.
- **Kite winches** at the East Shrine and the Crown only turn on a fair wind.
- **Wind-seeds** gather where gusts drop them; Tollkeeper Rue accepts them,
  never coin, at Reedwater Bridge.
- The **day clock** runs dawn to dusk; the Crown kite must fly before dark.

## The task

Six errands chain the landmarks into one crossing: the kite-bell at
Bramblewick Village → sailcloth at the Old Mill of Tern → Rue's toll at
Reedwater Bridge → raise the East Kite → chart the storm road at the Sunken
Observatory → the Crown Kite on the summit. Twelve named keepers talk, a
dotted **route ribbon** follows real roads on the minimap and in the world,
and the **atlas (M)** shows the whole valley with every landmark named.

Landmarks: Bramblewick Village · Old Mill of Tern · Reedwater Bridge · Kite
Shrine of the East Wind · Sunken Observatory · Pinewatch Tower · Amber
Quarry · Gullmarket Port · Crown of the Hundred Fields.

## Controls

| Input | Action |
|---|---|
| WASD / arrow keys | Move (walk or drive) |
| Mouse | Aim reticle |
| E | Talk, board / leave the sail-cart, work a kite winch |
| Shift | Run on foot |
| Space | Gust-dash |
| M / Esc | Atlas map |
| R | Restart |

## Run it

Open `game/index.html` in desktop Chrome — that is all. No build, no server,
no assets, no network: every field, roof, tree, kite and sail is drawn in
code on one canvas, deterministically, so the valley is identical every load.

`main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` and writes
`dossier.json` via `vendor/makefun-game.ts`; two runs write the same bytes.

## Layout

- `game/js/landmarkLore.js` — the nine landmarks, road graph, six errands, twelve keepers, route-finding
- `game/js/windSystem.js` — veering wind, sail multiplier, day clock and phases
- `game/js/worldRenderer.js` — fields, river, lake, highlands, roads, landmark silhouettes, warden, sail-cart
- `game/js/minimapHud.js` — quest panel, minimap with route ribbon, wind dial, atlas map
- `game/js/game.js` — state, input, movement, quests, discovery, staged screenshot scenes (`?scene=1..4`)
- `screenshots/` — four real renders of the game's own code at 1280×480

MIT licensed. Original idea, art, names and code.
