# Level 5: The Furnace

Act V. New. File to create: `pit.js`. Group: `W.pit`. All numbers here are starting values.

## Purpose

- Teaches: rhythm. The floor itself attacks, on a beat the player can learn, and it hurts enemies more.
- Unlike the others: one straight road, with a ride in the middle where the ground is the only safe place.

## Story

The unread letters go somewhere: down a chute, into the fire. Hell is kept warm with what heaven did not read. The people who run it were never told to stop. Everyone the player has killed tonight is standing in line.

## Mood and look

- Black basalt, iron plates, orange light from below, ash like snow. No gold, no white.
- A river of burning paper. Chains as thick as a man.
- Light: `moon` '#ff7a3a' at 1.5 from (-4, 30, -14); `hemi` '#4a2a20' at 1.0; fog '#140604', density .032. `W.mist` visible.

## Map

```text
  -782  ................
  -778  ................
  -774  ........B.......
  -770  ................
  -766  ......h.........
  -762  ................
  -758  ................
  -754  ................
  -750  ................
  -746         ..
  -742         .g
  -738         ..
  -734 ..................
  -730 ..................
  -726 ..................
  -722 .......f.*........
  -718 ..................
  -714 ..................
  -710 ..................
  -706 ..................
  -702        ....
  -698        ..e.
  -694        ....
  -690       ......
  -686       .d....
  -682       ......
  -678       ......
  -674         ..
  -670         .c
  -666         ..
  -662   ..............
  -658   ......*.......
  -654   ..............
  -650   .....b........
  -646   .......*......
  -642   ..............
  -638   ..............
  -634   ..............
  -630       ......
  -626       .a.S..
  -622       ......
```

North is up. One letter is 2 m wide and 4 m deep. S start, B boss, * a pack.

| | Room | x0, x1, z0, z1 |
| --- | --- | --- |
| a | `vent` | -7, 7, -632, -620 |
| b | `terrace` | -14, 14, -662, -631 |
| c | `jetty` | -3, 3, -674, -661 |
| d | `barge` | -6, 6, -692, -673 |
| e | `shore` | -4, 4, -704, -691 |
| f | `queue` | -18, 18, -734, -703 |
| g | `throat` | -3, 3, -746, -733 |
| h | `mouth` | -16, 16, -782, -745 |

## Data

```js
// data: act 5
Object.assign(ROOMS, { vent: [-7, 7, -632, -620], terrace: [-14, 14, -662, -631], jetty: [-3, 3, -674, -661], barge: [-6, 6, -692, -673], shore: [-4, 4, -704, -691], queue: [-18, 18, -734, -703], throat: [-3, 3, -746, -733], mouth: [-16, 16, -782, -745] });
ACTS[5] = { x: 0, z: -623 };
Object.assign(FOE, {
  penitent: { home: 5, model: 'zealot', gear: 'chain', tint: { cloth: '#4a4442', skin: '#8a7a72' }, hp: 380, dmg: 56, spd: 3.6, reach: 1.8, wind: .55, xp: 62, r: .45, rim: '#ff8a50' },
  jailer: { home: 5, model: 'templar', gear: 'hook', tint: { cloth: '#2a1512', metal: '#5a4a44', mail: '#4a3c38' }, hp: 700, dmg: 62, spd: 2.7, reach: 2.4, wind: .8, xp: 130, r: .6, sc: 1.22, rim: '#ff6a30', armor: .5, hook: 8 },
  cinder: { home: 5, model: 'thrall', tint: { skin: '#3a2c28', cloth: '#1c1412' }, hp: 200, dmg: 64, spd: 5.4, reach: 1.8, wind: .9, xp: 44, r: .42, rim: '#ff5a10', fuse: 2.4 },
  stoker: { home: 5, model: 'templar', gear: 'shovel', tint: { cloth: '#1c100c', metal: '#4a3a34', mail: '#3a2e2a' }, hp: 20000, dmg: 60, spd: 2.8, reach: 5.2, wind: 1, xp: 800, r: 1.2, sc: 2.35, rim: '#ff7a30', boss: true, heavy: true }
});
PACKS.push( // a fourth value is merged into the enemy; the same link means chained together
  { act: 5, at: p => p.z < -633, u: [['penitent', -3, -641, { link: 'a' }], ['penitent', 3, -641, { link: 'a' }], ['cinder', -8, -648], ['cinder', 8, -648]] },
  { act: 5, at: p => p.z < -647, u: [['jailer', 0, -656], ['penitent', -6, -655, { link: 'b' }], ['penitent', -9, -655, { link: 'b' }], ['cinder', 9, -655]] },
  { act: 5, at: p => p.z < -705, u: [['jailer', -8, -716], ['jailer', 8, -716], ['penitent', -2, -720, { link: 'c' }], ['penitent', 2, -720, { link: 'c' }], ['cinder', 0, -725], ['cinder', -12, -724], ['cinder', 12, -724], ['scribe', 0, -730]] });
BOSS[5] = { type: 'stoker', x: 0, z: -772, back: -744, cp: { x: 0, z: -730 }, open: () => W.ride.state === 2, at: -750, name: 'The Stoker, who was first', say: ['He does not look up', '“Mind the door. You are letting the heat out.”'] };
const BREATH = { // floor that burns, [x0, x1, z0, z1]; sets take turns
  terrace: [[[-14, 14, -640, -636.5], [-14, 14, -653, -649.5]], [[-14, 14, -646.5, -643], [-14, 14, -659.5, -656]]],
  barge: [[[-6, -2, -692, -674]], [[-2, 2, -692, -674]], [[2, 6, -692, -674]]],
  mouth: [[[-16, -9.6, -782, -746], [-3.2, 3.2, -782, -746], [9.6, 16, -782, -746]], [[-9.6, -3.2, -782, -746], [3.2, 9.6, -782, -746]]] };
const RIDE = { x: 0, z: -689, len: 70, u: [ // the post to cut, seconds, and who climbs aboard when
  { t: 4, u: [['cinder', -4.5, -690], ['cinder', 4.5, -690]] }, { t: 20, u: [['jailer', 0, -690], ['cinder', -4.5, -676]] },
  { t: 38, u: [['penitent', -4, -689, { link: 'd' }], ['penitent', 4, -689, { link: 'd' }], ['cinder', 0, -676]] }, { t: 54, u: [['jailer', 0, -677], ['cinder', -4.5, -690], ['cinder', 4.5, -690]] }] };
const QUEUE = { x: 0, z: -711 }; // the head of the line
OBST[5] = [[-10, -634, .1, .1, .8], [10, -634, .1, .1, .8], [-10, -661, .1, .1, .8], [10, -661, .1, .1, .8], [0, -691, .3, .3, 0], [-14, -711, 2.5, .6, 0], [14, -711, 2.5, .6, 0], [0, -780.5, 5, 1.2, 0], [-13, -778, 1, 1, 0], [13, -778, 1, 1, 0]];
```

## Flow

| Beat | Where | What happens |
| --- | --- | --- |
| 1 | vent | A grate gives way. No enemies. The first breath can be seen ahead before it can be felt. Say: "The floor breathes" / "Watch the grates. Everything here steps in time." |
| 2 | terrace | Two packs over four burning lanes. The safe strips are 3 m wide. |
| 3 | jetty | Quiet. The river. `G.cp` = (0, -670). |
| 4 | barge | Prompt at the post: "Cut the chain". The ride. |
| 5 | shore | The barge docks. `G.cp` = (0, -695). Say: "Nobody was guarding the shore" / "Who would want to come this way?" |
| 6 | queue | The largest pack. Then the choice, once the pack is dead. |
| 7 | mouth | The Stoker. |

## The mechanic: breath

State: `G.breath` = seconds into the cycle, not saved. Runs only while the player is in a room named in `BREATH`.

- One set burns at a time, in order. Each turn is 3.2 s: 1.4 s warning (the lane glows from dark red to orange, `mark` kind 1), .6 s fire, 1.2 s rest.
- Fire: 40 to the player, once per eruption, and not while `P.inv > 0`. 90 to every enemy that is not a boss, once per eruption.
- On the barge the turn is 2.6 s: .9 / .6 / 1.1.
- In the mouth the lanes run only when the Stoker calls them.
- Enemies do not avoid lanes. That is the point: hold them there.

## The ride

`W.ride = { state: 0 waiting | 1 moving | 2 arrived, t }`.

1. State 1 starts at the post. The room `jetty` shuts. `shore` stays shut.
2. The barge does not move in the world. `W.river`, a group with the banks and the jetty, slides south at 6 m/s and wraps every 60 m; the river texture scrolls with it. The far shore slides in during the last 8 s.
3. Waves come at the times in `RIDE.u`, climbing over the rail (`rise: 0`). They carry `ride: true`.
4. At 70 s the state is 2 if no `ride` enemy is alive; otherwise the barge waits at the shore until they are dead. `shore` opens. `jetty` stays shut.
5. Death in state 1: remove `ride` enemies, state 0, `jetty` opens. The player returns to (0, -670).

Objective text: "Hold the deck, 42%", then "Clear the deck".

## Objects

| Object | Where | How to build |
| --- | --- | --- |
| Floor plates | all rooms | `mR` darkened with vertex colour '#4a4240'; lanes are inset grates, `mI` |
| Lane glow | each `BREATH` rect | one shader plane each, `uK` 0 to 1, like `W.shadeMat` |
| River | x -60 to 60, z -704 to -661 | one plane, shader: scrolling embers and paper. Not walkable |
| Barge | room `barge` | iron box deck, rails .9 m, post at (0, -691) |
| Chains | terrace corners, barge | torus links as in `crypt.js`, 40 links at most in all |
| The line | queue, x -17 to -10 and 10 to 17, z -731 to -706 | up to 40 standing figures: one merged low figure of at most 220 triangles, `InstancedMesh`. Number shown = `min(40, G.kills)` |
| Furnace door | (0, -780.5) | arch 10 m wide in `mR`, fire shader behind it, `light` 70 |

## Enemies here

| Type | Body | Gear | Life | Damage | Speed | Reach | Wind-up | Exp. |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `penitent` | zealot | chain | 380 | 56 | 3.6 | 1.8 | 0.55 | 62 |
| `jailer` | templar | hook | 700 | 62 | 2.7 | 2.4 | 0.8 | 130 |
| `cinder` | thrall | as body | 200 | 64 | 5.4 | 1.8 | 0.9 | 44 |
| `stoker` | templar | shovel | 20,000 | 60 | 2.8 | 5.2 | 1 | 800 |

## Choice: the line

At `QUEUE`, once pack 3 is dead. Prompt "Look at the line". Title "Everyone from tonight".

"They stand in the order you met them. The torch-bearers from the graveyard are at the front. Nobody is chained. The gate beside them has never been locked. One of them asks if this is the right place."

| Option | Label | Effect | Saved as |
| --- | --- | --- | --- |
| Tell them it is open | They remember. Take 12% less damage | `p.ward *= .88` | `told.line = 'open'` |
| Send them on | The fire is glad of them. All damage +18% | `p.pow *= 1.18` | `told.line = 'burn'` |
| Stand with them a while | Heal for 5% more of the damage you deal | `p.leech += .05` | `told.line = 'stand'` |

After: open, "They look at the gate" / "One goes through. Then the rest, all at once, like birds."; burn, "They go where they are told" / "They always did."; stand, "Nobody moves up" / "The one beside you offers you half a candle."

The first option empties the line; the second empties it slowly toward the furnace; the third leaves it.

## Boss: the Stoker

Body of the templar at scale 2.35. Slow. Phases at 66% and 33%.

| Attack | From | Telegraph | Effect | Answer |
| --- | --- | --- | --- | --- |
| shovel | 1, closer than 6 m | ring r 3.6 ahead, .8 s | cone 5.6 m, 60 | step behind |
| coals | 1 | three rings on the player, .4 s apart, 1.0 s each, r 2 | 46, then a 3 s `blaze` r 1.6 that hurts only the player, 14 per .5 s | move away, not back |
| stoke | 1 | he drives the shovel down; set A of `BREATH.mouth` glows 1.4 s, then set B | 40 per lane | cross once |
| cinders | 2 | bell, ring r 8 | 3 cinders; not if 3 are alive | let them reach him |
| open door | 3 | "The door opens" once; ring r 6.4 around him, 1.7 s, and a pull of 3.3 m/s, as `weigh` | 58 | dash out |

- Choice: closer than 6 m `[shovel, shovel, stoke, coals]`, else `[coals, stoke, coals, stoke]`. Phase 2 adds `cinders`, phase 3 adds `open door` and stoke runs its turns at 2.4 s.
- Attack length 1.6 s. Rest .7 to 1.3 s, divided by 1.25 in phase 3.
- Opening: a cinder that goes off within 2.4 m of him stops him for 3 s, and he takes 40% more damage (`e.open = 3`). Say it once: "He drops the shovel" / "Now."

| Moment | Lines |
| --- | --- |
| 66% | "He puts his back into it" / "“I was the first one they sent. Nobody was here. It was cold.”" |
| 33% | "He opens the door all the way" / "“Nobody told me I could stop.”" |
| Death | "The fire goes on without him" / "It only needed letters." Then the door to level 6 |

## Way in and way on

`DOORS[5]`:

- Title "The chute". Button "Go down", "Act V: what keeps it warm". On arrival: "What keeps it warm" / "You have been here before. Never by this door."
- Fallen: "Under the desk is a chute, and the chute is hot. So this is what they burn. You remember how warm it was, the first time. You thought it was for you."
- Strigoi: "Under the desk is a chute, and the chute is hot. Every Mass your family ever bought went down here. You can smell the wax."
- Apostate: "Under the desk is a chute, and the chute is hot. You told them there was a fire. You did not know that you were feeding it."

## Sound

- Chords: `[[65.41, 98, 130.81, 155.56, 196], [69.3, 103.83, 138.59, 174.61, 207.65], [65.41, 98, 155.56, 196, 261.63], [58.27, 87.31, 138.59, 174.61, 233.08], [51.91, 155.56, 207.65, 261.63, 311.13], [43.65, 130.81, 174.61, 207.65, 261.63], [69.3, 103.83, 174.61, 207.65, 277.18], [49, 146.83, 196, 246.94, 349.23]]`
- Under them: a slow bellows, `hiss` 90 to 200 Hz, one breath per turn of the lanes, so the beat can be heard as well as seen.
- New `sfx`: `breath` (warning, hiss 120 to 400, 1.2 s), `chain` (three short hisses at 2400).

## Code touch points

`pit.js` (build, `ACT[5]`), `rig.js` (`GEAR.chain`, `GEAR.hook`, `GEAR.shovel`), `game.js` (tables, `link`, `hook`, `fuse`, fourth value in `fill`), `index.html`, `test/bot.js`, `test/act5.py`, `pages.yml`. No `tools/models.py` work.

## Render budget

At most 480k triangles with shadows. The line: one draw call, no shadow. River and lanes: under 100 triangles in all. At most 8 creatures with bones awake, 5 on the barge.

## Bot route

(0, -634), (0, -641.5), (0, -648), (0, -654.5), (0, -661), (0, -668), (0, -688), use the post, hold at (0, -684), then (0, -698), (0, -709), use the line, (0, -738), (0, -755). Rule: when a lane under the bot is warning, walk to the nearest point outside it.

## Done when (`test/act5.py`)

- `descend(5)`: 16 enemies, only `W.pit` visible.
- A lane hurts the player for 40 before `ward`, not during a dash; it hurts a penitent for 90.
- Hitting one linked penitent for 100 takes 50 from each; when one dies the other is faster.
- A jailer's hook moves the player toward it; a dash through it does not.
- A cinder goes off and hurts both the player and an enemy beside it.
- The ride: four waves, arrival, `shore` open, `jetty` shut. A death during it resets it.
- After arrival a reload starts at the shore with the ride done.
- Each option of the line changes its stat and survives a reload.
- The Stoker uses every attack; a cinder beside him opens him for 3 s.
- His death stores act 6. The bot finishes as each character. No script errors.
