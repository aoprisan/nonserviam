# Level 4: The Unanswered

Act IV. New. File to create: `archive.js`. Group: `W.archive`. All numbers here are starting values.

## Purpose

- First level of the way back. It opens the second half of the game.
- Teaches: carry one thing and choose where to spend it. Fire is a weapon and a key.
- Unlike the others: a winding indoor route with no hub, and the arena can be burned.

## Story

Behind the chair is a letterbox. Everything anybody ever prayed is here, stamped and shelved. Nothing was opened. One angel is still filing. The player finds their own letter.

## Mood and look

- Shelves of pigeonholes to 9 m, stuffed with ivory paper. Walnut wood, brass, red wax.
- Warm amber lamps on cream and dark brown. No sky, no windows. Paper falls slowly, in place of ash.
- Light: `moon` '#ffd9a0' at 1.2 from (6, 30, 9); `hemi` '#6a5a48' at 1.1; fog '#0c0906', density .030. `W.mist` hidden.

## Map

```text
  -564             ..............
  -560             ..............
  -556             ..............
  -552             .......B......
  -548             .....i........
  -544             ..............
  -540             ..............
  -536             ..............
  -532                   ..
  -528                   .h
  -524                   ..
  -520       .......g...*.....
  -516       .................
  -512       ....
  -508       ..f.
  -504       ....
  -500       ....
  -496 .e..........*....d...*..........
  -492 ................................
  -488                             ....
  -484                             ..*.
  -480                             ....
  -476                             ....
  -472                  .....b.*.......
  -468                  ...............
  -464                  ....
  -460                  a...
  -456                  ..S.
  -452                  ....
```

North is up. One letter is 2 m wide and 4 m deep. S start, B boss, * a pack.

| | Room | x0, x1, z0, z1 |
| --- | --- | --- |
| a | `chute` | -5, 5, -464, -450 |
| b | `rowA` | -5, 26, -474, -463 |
| c | `turnA` | 18, 26, -488, -473 |
| d | `rowB` | -26, 26, -498, -487 |
| e | `carrel` | -38, -25, -497, -488 |
| f | `turnB` | -26, -18, -512, -497 |
| g | `rowC` | -26, 8, -522, -511 |
| h | `wicket` | -3, 3, -533, -521 |
| i | `registry` | -15, 15, -564, -532 |

## Data

```js
// data: act 4
Object.assign(ROOMS, { chute: [-5, 5, -464, -450], rowA: [-5, 26, -474, -463], turnA: [18, 26, -488, -473], rowB: [-26, 26, -498, -487], carrel: [-38, -25, -497, -488], turnB: [-26, -18, -512, -497], rowC: [-26, 8, -522, -511], wicket: [-3, 3, -533, -521], registry: [-15, 15, -564, -532] });
ACTS[4] = { x: 0, z: -453 };
Object.assign(FOE, {
  scribe: { home: 4, model: 'priest', gear: 'quill', tint: { cloth: '#2c2834', gold: '#8a8070' }, hp: 300, dmg: 38, spd: 2.6, reach: 11, wind: .9, xp: 70, r: .45, rim: '#e8e0ff', ranged: true, volley: 3 },
  folio: { home: 4, pages: true, hp: 150, dmg: 34, spd: 5.6, reach: 4.5, wind: .6, xp: 40, r: .5, rim: '#fff4dc', fly: true, dive: true, paper: true },
  proctor: { home: 4, model: 'templar', gear: 'proctor', tint: { cloth: '#3a2c20', metal: '#8a7040', mail: '#5a4a38' }, hp: 560, dmg: 54, spd: 2.9, reach: 2.6, wind: .8, xp: 110, r: .6, sc: 1.22, rim: '#ffb860', armor: .5, lantern: true },
  recorder: { home: 4, model: 'priest', gear: 'stylus', halo: 2, tint: { cloth: '#e8dcc0', gold: '#b08a45' }, hp: 15500, dmg: 54, spd: 3, reach: 5, wind: .9, xp: 600, r: 1.1, sc: 2.3, rim: '#fff0c8', boss: true, heavy: true }
});
PACKS.push(
  { act: 4, at: p => p.z < -462, u: [['scribe', 12, -468], ['folio', 6, -470], ['folio', 9, -466], ['proctor', 20, -469]] },
  { act: 4, at: p => p.z < -476 && p.x > 17, u: [['folio', 22, -482], ['folio', 24, -484]] },
  { act: 4, at: p => p.z < -486, u: [['scribe', 10, -495], ['proctor', 6, -491], ['folio', 2, -493], ['folio', 0, -496]] },
  { act: 4, at: p => p.z < -486 && p.x < 2, u: [['scribe', -14, -490], ['scribe', -14, -496], ['proctor', -19, -493], ['folio', -9, -493]] },
  { act: 4, at: p => p.z < -505, u: [['scribe', -6, -519], ['proctor', -12, -516], ['proctor', 3, -514], ['folio', -2, -517], ['folio', -8, -513], ['hollow', 5, -519]] });
BOSS[4] = { type: 'recorder', x: 0, z: -552, back: -531, cp: { x: 0, z: -518 }, open: () => W.falls[2].burnt, at: -537, name: 'The Recorder, who filed it', say: ['Somebody is still writing', '“Name. Date. Nature of request. Do not lean on the desk.”'] };
const FALLS = [{ id: 0, room: 'turnA', x: 22, z: -473 }, { id: 1, room: 'turnB', x: -22, z: -497.5 }, { id: 2, room: 'wicket', x: 0, z: -521.5 }]; // paper that blocks the way; the room behind is shut until it burns
const DRIFTS = [[9, -471], [16, -466], [23, -493], [8, -489], [-4, -496], [-16, -488.5], [-22, -506], [-14, -520], [2, -517], [-9, -541], [9, -541], [-9, -556], [9, -556]]; // piles that can be set on fire once
const LAMPS = [[-13, -535], [13, -535], [-13, -561], [13, -561]]; // in the registry only: each gives a lantern once per fight
const CARREL = { x: -36, z: -493 }; // the reader's desk
OBST[4] = [[-36, -493, .9, .6, 0], [0, -468, .6, .6, 0], [14, -493, 1.6, .5, 0], [-6, -490.5, 1.6, .5, 0], [-18, -517, .5, 1.6, 0], [0, -561.5, 4, 1, 0], [-6, -548, .1, .1, .7], [6, -548, .1, .1, .7]];
```

`OBST[n]` lists `[x, z, hx, hz, r]`; `archive.js` passes each to `ob()`.

## Flow

| Beat | Where | What happens |
| --- | --- | --- |
| 1 | chute | You slide out of a brass letterbox. No enemies for 9 m. Say: "Everything is here" / "Every prayer there ever was. Nobody has opened one." |
| 2 | rowA | First pack. The proctor carries a lantern. When it dies the lantern stays on the floor. |
| 3 | rowA, east end | A fall of paper shuts turnA. Taking the lantern shows: "Paper burns" / "Carry it to the fall. Or to something you do not like." |
| 4 | turnA | Two folios in a narrow place. They hate fire. |
| 5 | rowB | Two packs, seven drifts in reach across the level so far. The carrel opens off the west end. |
| 6 | carrel | The choice. No enemies here. |
| 7 | turnB, rowC | Second fall, then the largest pack, with two proctors. |
| 8 | wicket | Third fall. The boss waits behind it. |
| 9 | registry | The Recorder. |

## The mechanic: lantern and paper

State: `G.lantern` (0 or 1, not saved), `W.falls[i].burnt`, `W.drifts[i].burnt`, `G.lamps` (lanterns lying on the floor: `{x, z, t}`).

1. A dying proctor drops a lantern where it stood. It lies there for 20 s.
2. Within 2.6 m the prompt is "Take the lantern". The player can hold one. Holding it changes nothing else.
3. With a lantern, within 3.2 m of a fall or 2.6 m of a drift, the prompt is "Set fire to it". That uses the lantern.
4. A fall burns for 2.5 s, then its room opens, `G.cp` moves to 3 m in front of it and `G.dirty = true`.
5. A drift becomes a `blaze` zone: radius 3, 6 s, a hit every .5 s. 45 to enemies (135 to `paper: true`), 14 to the player.
6. The Fallen's two rites set fire to any fall or drift they touch, with no lantern. He is fire; that is his advantage here.
7. No dead ends: if a fall is unburnt, the player is within 14 m of it, no proctor is alive, none holds or lies as a lantern, then after 8 s a proctor steps out of the shelves 6 m from the fall.
8. Death drops the lantern. Burnt falls stay burnt.

Prompt order in `usable`: lantern on the floor, then fall, then drift, then carrel.

## Objects

| Object | Where | How to build |
| --- | --- | --- |
| Shelf walls | along both long sides of every row, .6 m outside the room edge | `Geo.box`, `mO`; pigeonholes from one new canvas texture, 512x512, repeated every 3 m |
| Paper in the holes | on the shelf face | part of the same texture, no geometry |
| Drifts | `DRIFTS` | 60 thin tilted boxes each, `glow` material at 0 glow, one merged mesh per drift so it can vanish |
| Falls | `FALLS` | 160 boxes in a slope 3 m high, one mesh each |
| Lamps | every 8 m along the rows, and `LAMPS` | as `lamp` in `crypt.js`, amber '#ffc878' |
| Reader's desk | `CARREL` | `Geo.box`, `mO`, one candle |
| Great desk | (0, -561.5) | 8 x 1.2 x 2 m, `mO`, brass rail in `mI` |
| Falling paper | follows the player | `W.ash` with a second look: square, cream |

## Enemies here

| Type | Body | Gear | Life | Damage | Speed | Reach | Wind-up | Exp. |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `scribe` | priest | quill | 300 | 38 | 2.6 | 11 | 0.9 | 70 |
| `folio` | `pagesRig` | own | 150 | 34 | 5.6 | 4.5 | 0.6 | 40 |
| `proctor` | templar | proctor | 560 | 54 | 2.9 | 2.6 | 0.8 | 110 |
| `recorder` | priest | stylus | 15,500 | 54 | 3 | 5 | 0.9 | 600 |

Behaviour of `volley`, `lantern`, `pages` and `paper`: see `../DESIGN.md`, "Behaviours".

## Choice: your letter

At the carrel, prompt "Read the label". Dialog title "A letter, returned to nobody".

| Character | Text |
| --- | --- |
| Fallen | It is your question. One line, in your own hand. Somebody has filed it under Weather. |
| Strigoi | It is the Mass your family paid for, for the good of your soul. The fee is noted. Your name is spelled wrong. |
| Apostate | Thirty years of mornings, tied in bundles with kitchen string. Each one is stamped as received. |

| Option | Label | Effect | Saved as |
| --- | --- | --- | --- |
| Open it | All damage +18% | `p.pow *= 1.18` | `told.letter = 'open'` |
| Burn it | Rites deal 25% more damage | `p.rite *= 1.25` | `told.letter = 'burn'` |
| Keep it sealed | Gain 45 life and heal fully | `p.max += 45; p.hp = p.max` | `told.letter = 'keep'` |

After: open, "You read it twice" / "It is not as long as you remember."; burn, "It burns like any other" / "The shelf does not notice."; keep, "You put it inside your coat" / "Somebody ought to read it. Not you."

Pays off in level 7: see "Last words" there. The carrel is optional; skipping it stores nothing.

## Boss: the Recorder

Body of the priest at scale 2.3. Moves at speed 3 toward the player and stops at 4.5 m. Phases change at 66% and 33%.

| Attack | From | Telegraph | Effect | Answer |
| --- | --- | --- | --- | --- |
| sweep | 1, if closer than 6 m | gold ring r 3.2 ahead, .8 s | cone 5.2 m, 1.3 rad each side, 54 | step behind |
| stamp | 1 | three pillars on the player, .45 s apart, .9 s each | r 2.1, 44 | keep moving |
| volley | 1 | cast pose, .75 s | two fans of 9 shots, .2 rad apart, speed 9.5, 30 each, .35 s between fans | stand in a gap |
| file | 1 | three lanes along z at P.x - 6, P.x, P.x + 6, width 2.6, 1.0 s | 50 | stand between lanes |
| recall | 2 | ring r 10, .9 s | 3 folios; not if 4 are alive | burn them |
| second file | 3 | after a file, three more lanes shifted 3 m, .8 s | 50 | step into the first lanes |

- Choice of attack: closer than 6 m `[sweep, sweep, stamp, file, volley]`, else `[volley, file, stamp, file, volley]`. From phase 2 one `volley` becomes `recall`. Never the same twice if a second draw differs, as in `saint`.
- Attack length 1.5 s, hit at half. Rest between attacks .6 to 1.2 s, divided by 1.2 in phase 3.
- Fire: a `blaze` hits him for the full 45. The first tick of each drift also breaks his attack and holds him for 2 s.
- The four `LAMPS` return with each new attempt, and so do the four drifts of the registry.

| Moment | Lines |
| --- | --- |
| 66% | "He turns the page" / "“You are not in order. I will put you in order.”" |
| 33% | "He begins to strike things out" / "“It was never my work to read them.”" |
| Death | then the door to level 5 |

## Way in and way on

`DOORS[4]` (shown after the chair, see level 3):

- Title "Behind the chair". Button "Go down", "Act IV: the unanswered". On arrival: "The unanswered" / "It smells of dust and candle wax."
- Fallen: "There is a slot in the back of the chair, with a brass lip worn smooth. Letters went in here. Nobody ever sat close enough to take them out."
- Strigoi: "There is a slot in the back of the chair, with a brass lip worn smooth. You put your hand in. It is full of paper, and it goes down a long way."
- Apostate: "There is a slot in the back of the chair, with a brass lip worn smooth. You used to tell them that every word arrived. It did."

## Sound

- Chords `chords` for this act, eight bars: `[[55, 164.81, 220, 261.63, 329.63], [43.65, 130.81, 220, 261.63, 349.23], [73.42, 146.83, 220, 293.66, 349.23], [82.41, 123.47, 207.65, 293.66, 329.63], [55, 164.81, 261.63, 329.63, 392], [58.27, 174.61, 233.08, 293.66, 349.23], [73.42, 110, 174.61, 293.66, 440], [82.41, 123.47, 164.81, 207.65, 246.94]]`
- Between chords: a clock, `tone(1900, t, .03, .02, 'square')` every 1.35 s. It stops when the Recorder dies.
- New `sfx`: `paper` (hiss 3000 to 900, .25 s) for drifts and folios; `fire` exists.

## Code touch points

`archive.js` (build, `ACT[4]`), `rig.js` (`GEAR.quill`, `GEAR.proctor`, `GEAR.stylus`, `pagesRig`), `game.js` (tables above, `blaze` zone, `volley`, `lantern`), `index.html` (script tag), `test/bot.js`, `test/act4.py`, `.github/workflows/pages.yml`. No `tools/models.py` work.

## Render budget

At 390x780 with shadows: at most 480k triangles. Shelves are boxes with a texture: at most 25k for the whole act. At most 8 creatures with bones awake. `pagesRig` at most 600 triangles.

## Bot route

Waypoints: (0, -466), (20, -469). Rule: if a lantern lies within 20 m, go to it and take it; if holding one, go to the nearest unburnt fall and use it. Then (22, -480), (22, -492), (0, -493), (-32, -493) for the carrel, (-22, -494), (-22, -505), (-22, -516), (0, -517), (0, -527), (0, -545).

## Done when (`test/act4.py`)

- `play` then `descend(4)`: 20 enemies, only `W.archive` visible.
- turnA, turnB and wicket cannot be entered before their fall burns, and can after.
- A dead proctor leaves a lantern; taking it and using it at fall 0 opens turnA.
- With no proctor and no lantern, one arrives within 9 s near an unburnt fall.
- A folio in a blaze dies; the player in the same blaze loses 14 per tick before `ward`.
- The Fallen's Hellfire within reach of a fall burns it.
- Each letter option changes the stat named and survives a reload.
- Burnt falls survive a reload; an unburnt one does not open.
- The Recorder uses every attack over 80 s of forced phases; a blaze stops his attack.
- His death stores act 5. The bot finishes the act as each character. No script errors.
