# Level 6: The Village

Act VI. New. File to create: `village.js`. Group: `W.village`. All numbers here are starting values.

## Purpose

- Teaches: attention. The player chooses how loud to be, and who to talk to.
- Unlike the others: open ground with a loop, ordinary people, doors to knock on, and two ways to finish.

## Story

You climb out of the well in the village under the cathedral, just before dawn. These people prayed the letters. They have heard the bells go wrong all night and nobody has told them why. The great bell is ringing again up the hill.

## Mood and look

- The blue hour. Frost, thatch, timber and plaster, yellow windows. Breath in the air. The cathedral black on the hill to the north.
- The first level with a horizon that is getting lighter: '#1a2440' above, '#5a5a70' at the northern edge.
- Light: `moon` '#8fa8d8' at 1.9 from (10, 24, -18); `hemi` '#5a6a90' at 1.5; fog '#141a28', density .020. `W.mist` visible.

## Map

```text
  -966                  ................
  -962                  ................
  -958                  ................
  -954                  ........B.......
  -950                  ......k.........
  -946                  ................
  -942                  ................
  -938                  ................
  -934                  ................
  -930                         ..
  -926                         .j
  -922                         ..
  -918                 ..................
  -914                 .........*........
  -910   .....................i..........
  -906   .......e........................
  -902   ...*          ..................
  -898   ....          ..................
  -894   ....                 ....
  -890   ..d.                 ....
  -886   ....                 ..*.
  -882   ....                 h...
  -878   ....                 ....
  -874   ....                 ....
  -870   ....                 ....
  -866 ........         ................         ........
  -862 ........         ........*.......         ........
  -858 ..c.........................................g.....
  -854 .........*.b...........a...........f.......*......
  -850 ........         ................         ........
  -846 ........         ................         ........
  -842                  ........S.......
```

North is up. One letter is 2 m wide and 4 m deep. S start, B boss, * a pack.

| | Room | x0, x1, z0, z1 |
| --- | --- | --- |
| a | `square` | -16, 16, -866, -838 |
| b | `laneW` | -34, -15, -858, -848 |
| c | `millyard` | -50, -33, -868, -842 |
| d | `ropewalk` | -46, -38, -910, -867 |
| e | `pond` | -39, -17, -910, -901 |
| f | `laneE` | 15, 34, -858, -848 |
| g | `smithy` | 33, 50, -868, -842 |
| h | `street` | -5, 5, -894, -865 |
| i | `green` | -18, 18, -920, -893 |
| j | `hillgate` | -3, 3, -932, -919 |
| k | `calvary` | -16, 16, -966, -931 |

## Data

```js
// data: act 6
Object.assign(ROOMS, { square: [-16, 16, -866, -838], laneW: [-34, -15, -858, -848], millyard: [-50, -33, -868, -842], ropewalk: [-46, -38, -910, -867], pond: [-39, -17, -910, -901], laneE: [15, 34, -858, -848], smithy: [33, 50, -868, -842], street: [-5, 5, -894, -865], green: [-18, 18, -920, -893], hillgate: [-3, 3, -932, -919], calvary: [-16, 16, -966, -931] });
ACTS[6] = { x: 0, z: -842 };
Object.assign(FOE, {
  villager: { home: 6, model: 'zealot', gear: 'fork', tint: { cloth: '#6a5a48', leather: '#5a4838' }, hp: 420, dmg: 62, spd: 3.9, reach: 2.6, wind: .6, xp: 62, r: .45, rim: '#ffc890' },
  hunter: { home: 6, model: 'zealot', gear: 'bow', tint: { cloth: '#3a4438', leather: '#4a3c2c' }, hp: 360, dmg: 74, spd: 3, reach: 15, wind: 1.2, xp: 84, r: .45, rim: '#c8d8a0', ranged: true, aimed: true },
  crier: { home: 6, model: 'priest', gear: 'horn', tint: { cloth: '#5a2a20', gold: '#a08048' }, hp: 480, dmg: 50, spd: 3.4, reach: 10, wind: .9, xp: 100, r: .45, rim: '#ffb070', ranged: true, call: 5 },
  vigil_petru: { home: 6, model: 'templar', gear: 'rood', tint: { cloth: '#7a6a58', metal: '#6a5a48', mail: '#5a5048' }, hp: 9500, dmg: 66, spd: 3.1, reach: 3.4, wind: .9, xp: 0, r: .8, sc: 1.5, rim: '#ffd8a0', armor: .6, heavy: true, member: true },
  vigil_ana: { home: 6, model: 'priest', gear: 'handlamp', tint: { cloth: '#8a8a98', gold: '#8a7a58' }, hp: 8500, dmg: 58, spd: 3, reach: 11, wind: .9, xp: 0, r: .6, sc: 1.35, rim: '#fff0c8', ranged: true, heavy: true, member: true },
  vigil_toma: { home: 6, model: 'zealot', gear: 'fork', tint: { cloth: '#4a3a30', skin: '#d0b8a0' }, hp: 7000, dmg: 60, spd: 5, reach: 3, wind: .55, xp: 0, r: .55, sc: 1.3, rim: '#ffb890', heavy: true, member: true }
});
PACKS.push(
  { act: 6, at: p => p.z < -852, u: [['villager', -5, -861], ['villager', 5, -861], ['crier', 0, -863]] },
  { act: 6, at: p => p.x < -18, u: [['villager', -30, -851], ['villager', -30, -855], ['hunter', -36, -846]] },
  { act: 6, at: p => p.x < -30 && p.z < -870, u: [['villager', -42, -890], ['villager', -40, -894], ['hunter', -42, -906], ['crier', -30, -905]] },
  { act: 6, at: p => p.x > 18, u: [['villager', 30, -851], ['villager', 30, -855], ['hunter', 44, -846], ['templar', 40, -862]] },
  { act: 6, at: p => p.z < -868 && Math.abs(p.x) < 8, u: [['hunter', 0, -889], ['villager', -3, -880], ['villager', 3, -882]] },
  { act: 6, at: p => p.z < -895 && Math.abs(p.x) < 20, u: [['crier', 0, -914], ['villager', -8, -906], ['villager', 8, -906], ['villager', -4, -911], ['villager', 4, -911], ['hunter', -14, -915], ['hunter', 14, -915], ['templar', 0, -908]] });
BOSS[6] = { group: [['vigil_petru', 0, -950], ['vigil_ana', -6, -956], ['vigil_toma', 6, -956]], x: 0, z: -953, xp: 1000, back: -930, cp: { x: 0, z: -917 }, open: () => W.hillOpen, at: -936, name: 'The vigil: Petru, Ana and Toma', say: ['Three people with a lamp', '“That is far enough,” says the woman. She has flour on her sleeves.'] };
const HOUSES = [{ id: 0, x: -16, z: -862, name: 'The widow' }, { id: 1, x: 26, z: -858, name: 'The novice’s mother' }, { id: 2, x: 5, z: -880, name: 'The baker' }, { id: 3, x: -50, z: -855, name: 'The miller' }, { id: 4, x: 50, z: -855, name: 'The smith' }];
const MOB = [[['villager'], ['villager'], ['villager'], ['hunter']], [['villager'], ['villager'], ['villager'], ['villager'], ['hunter'], ['hunter']], [['templar'], ['templar'], ['villager'], ['villager'], ['villager'], ['crier']]]; // who comes at the first, second and third alarm
const MOBAT = [[0, -886], [-30, -853], [30, -853], [-42, -900], [0, -912], [0, -860]]; // they come from the nearest of these that is at least 12 m away
OBST[6] = [[0, -850, .1, .1, 1.5], [-10, -845, 2, 1.2, 0], [10, -846, 1.4, 1.4, 0], [-42, -855, .1, .1, 1.6], [42, -853, 1.2, .8, 0], [-10, -900, .1, .1, .6], [11, -899, 1.6, 1, 0], [-9, -944, .1, .1, .4], [9, -944, .1, .1, .4], [-11, -962, .1, .1, .4], [11, -962, .1, .1, .4]];
```

## Flow

| Beat | Where | What happens |
| --- | --- | --- |
| 1 | square | Out of the well. Quiet for 10 m. Say: "Lauds" / "The windows are lit. They are awake, and they are afraid." |
| 2 | square | First pack, with a crier. Kill or interrupt it, or the first alarm sounds. |
| 3 | anywhere | Free order: west to the mill and round by the ropewalk, east to the smithy, or straight up the street. |
| 4 | houses | Five doors. Each can be spoken to, broken, or left alone. |
| 5 | green | The largest pack, before the hill gate. |
| 6 | hillgate | Opens with the miller's key, or by itself at the third alarm. |
| 7 | calvary | The vigil. |

## The mechanic: the alarm

State: `G.alarm` 0 to 3, saved. Shown in the HUD as three small horns under the objective.

- +1 when a crier finishes its call. +1 when the player breaks down a door.
- Each step sends the matching `MOB`, already awake, marked `mob: true`. They give full experience.
- At 3 the mob comes down from the hill and leaves the gate open: `W.hillOpen = true`. Say: "They have opened the gate" / "They are coming down to you."
- It never goes down and never goes past 3. A death does not change it. Living mobs stay.
- So a quiet player looks for the key and a loud one does not need it. Neither can get stuck.

A crier's call: see "Behaviours" in `../DESIGN.md`.

## Objects

| Object | Where | How to build |
| --- | --- | --- |
| Houses | 14 blocks outside the room edges, 2 m back, never inside a room | box walls in `mW` (plaster '#d8ccb4'), timber bars in `mO`, thatch roof as a 4-sided prism in `mD`-like brown |
| Doors | `HOUSES` | `mO` box 1.2 x 2.2 m; a lit window beside each, `glow`; it goes dark after the choice |
| Well | (0, -850) | stone ring r 1.4, `mR` |
| Millstone, anvil, carts, pond | see `OBST[6]` | `Geo` boxes and cylinders. The pond is a plane north-west of room `pond`, water as in `crypt.js` |
| Hill gate | (0, -920) | two `mO` leaves, turn like `W.doors` |
| Crosses | four at the calvary | wood, 3.4 m |
| Cathedral | (0, 0, -1010), as a flat dark shape 60 m wide | one plane with a canvas texture, no fog |

## Enemies here

| Type | Body | Gear | Life | Damage | Speed | Reach | Wind-up | Exp. |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `villager` | zealot | fork | 420 | 62 | 3.9 | 2.6 | 0.6 | 62 |
| `hunter` | zealot | bow | 360 | 74 | 3 | 15 | 1.2 | 84 |
| `crier` | priest | horn | 480 | 50 | 3.4 | 10 | 0.9 | 100 |
| `vigil_petru` | templar | rood | 9,500 | 66 | 3.1 | 3.4 | 0.9 | 0 |
| `vigil_ana` | priest | handlamp | 8,500 | 58 | 3 | 11 | 0.9 | 0 |
| `vigil_toma` | zealot | fork | 7,000 | 60 | 5 | 3 | 0.55 | 0 |

Templars from level 1 come back stronger: see "Ranks" in `../DESIGN.md`.

## Choice: five doors

Prompt within 2.6 m: "Knock". Not while an awake enemy is within 9 m. Three options each: speak, break it down, leave. "Leave" can be undone by knocking again. The other two are final.

Breaking: +1 alarm, and the reward in the last column. Speaking: no alarm.

| House | At the door | Speak | Break it down |
| --- | --- | --- | --- |
| Widow | "I buried him Tuesday. Was it you up there tonight, making that noise?" | "The miller has the key to the hill gate. He will not give it. He will sell it." Marks the mill as the objective | Gain 30 life and heal fully |
| Novice's mother | by `G.mercy`, below | by `G.mercy`, below | All damage +12% |
| Baker | "It is not ready. Nothing is ready. Come back when it is light." | She gives you a loaf. Heal fully | Rites come back 12% sooner |
| Miller | "The key? It is not for sale. What are you offering?" | Pay with 25 of your greatest life: the key | The key, and he does not get up |
| Smith | "I made the nails for that door. I made them well. What went wrong?" | "Nothing," you tell him. He looks relieved. Critical hits +8% | Take his hammer: all damage +10%, move 4% slower |

Effects in code: `p.max += 30`; `p.pow *= 1.12`; `p.cdr *= .88`; `p.max -= 25` (never below 60; `p.hp` is cut to fit); `p.crit += .08`; `p.pow *= 1.1, p.spd *= .96`. The key sets `told.key = 1` and `W.hillOpen = true`.

The novice's mother:

| `G.mercy` | She says | Speak |
| --- | --- | --- |
| `spare` | "He came home an hour ago. He will not say what he saw. He said to leave the door open." | She gives you his cloak: take 10% less damage |
| `turn` | She looks past you, at him. "You have grown," she says. | She lets him in for a moment. Your servant's life is doubled |
| `devour` | "My boy sings at the big church. Did you hear him?" | You say that you did. Gain experience, 250 |
| none | "My boy is up there. Is it over? Did you see him?" | You say that it is nearly over. Gain experience, 120 |

If `mercy` is `turn` and the servant is dead, use the text for none. Saved in `told.doors` as `{ id: 'speak' | 'break' }`.

## Boss: the vigil

Three people, one life bar: the sum of the three. They are not `boss: true`; they are `member: true` and `G.boss` is a group (see `../TECH.md`, T7).

| Who | Role | Attacks |
| --- | --- | --- |
| Petru, the carter | carries the roadside cross. Slow, armoured from the front | `beam`: lane 3 x 11 m, 1.0 s, 66. `plant`: ring r 5, 1.4 s, 60, then for 6 s enemies within 5 m of him take 30% less damage |
| Ana, the midwife | carries the lamp | `light`: .75 s cast pose with a ring r 1.6 at her feet, then a fan of 7 shots, speed 9, 32 each. `mend`: every 9 s, 1.2 s cast, heals the most hurt of the three for 5% of its own greatest life; any hit stops it |
| Toma, the sexton's boy | fast | `rush`: lane 2 x 9 m, .55 s, 60. `trip`: ring r 2 ahead, .55 s, then three quick thrusts, reach 3, 30 each |

Phases follow deaths, not life:

- All three: only two attack at the same time; the third keeps 7 m away.
- One dead: "The others do not run" / "They look at each other, and move closer together." The two left attack 20% faster.
- Two dead: "The last one picks up the lamp" / then by who is left: Petru “I carried it this far.” Ana “I was at most of these births.” Toma “Go on, then.” The last one also uses Ana's `light`, and moves 15% faster.

Order matters: Ana last is a duel with fans; Petru last is slow and hits hard; Toma last is fast. All are fair.

On the last death: "The lamp stays lit" / "It is an ordinary lamp." Then the door to level 7.

## Way in and way on

`DOORS[6]`:

- Title "The way up". Button "Climb", "Act VI: the village". On arrival: "Lauds" / "It is the hour before light."
- Fallen: "Behind the furnace is a shaft, with rungs worn by one pair of hands. Cold air comes down it, and the bell. You were cast down. Nobody said that you could not climb."
- Strigoi: "Behind the furnace is a shaft, with rungs worn by one pair of hands. You know that air. That is the well in the square. You drank from it when you were alive."
- Apostate: "Behind the furnace is a shaft, with rungs worn by one pair of hands. Somebody is ringing for morning. You gave no such order."

`say` for beat 1 follows the arrival line after 5 s.

## Sound

- Chords: `[[98, 146.83, 196, 233.08, 293.66], [65.41, 196, 261.63, 329.63, 392], [98, 146.83, 233.08, 293.66, 349.23], [87.31, 130.81, 220, 261.63, 349.23], [58.27, 174.61, 233.08, 293.66, 349.23], [65.41, 196, 261.63, 329.63, 440], [73.42, 110, 174.61, 220, 293.66], [98, 146.83, 196, 220, 293.66]]`
- Far away, the bell: `bell` at a third of its loudness every 24 s, only here. A dog, once, on the first alarm.
- New `sfx`: `horn` (two saw tones at 220 and 165, 1.4 s), `knock` (three low hisses).

## Code touch points

`village.js` (build, `ACT[6]`), `rig.js` (`GEAR.fork`, `GEAR.bow`, `GEAR.horn`, `GEAR.rood`, `GEAR.handlamp`), `game.js` (tables, `call`, `aimed`, group boss), `index.html` (script tag, horns in the HUD), `test/bot.js`, `test/act6.py`, `pages.yml`. No `tools/models.py` work.

## Render budget

At most 520k triangles with shadows. The village itself at most 45k. Mobs: if more than 9 creatures with bones would be awake, the rest of the mob waits and joins as others die.

## Bot route

(0, -846), (4, -856), (0, -862), then by a coin toss: quiet = (-14, -862) widow, (-24, -853), (-47, -855) miller, speak; (-42, -870), (-42, -900), (-28, -905), (-10, -904); loud = break doors 0, 2 and 4 by (-14, -862), (3, -880), (0, -862), (24, -853), (47, -855) and back the same way. Both: (0, -890), (0, -905), (0, -926), (0, -940).

## Done when (`test/act6.py`)

- `descend(6)`: 25 enemies, only `W.village` visible.
- A crier left alone raises the alarm once per call; one that is hit does not.
- Alarms 1, 2 and 3 each bring their mob; the third opens the gate. A fourth does nothing.
- The miller's key opens the gate with the alarm at 0.
- Each house gives what the table says, once; doors, alarm and gate survive a reload.
- The four texts of the novice's mother appear for the four values of `mercy`.
- A hunter's bolt misses a player who steps aside after the line stops turning.
- The vigil: the bar is the sum; it is won only when all three are dead, in each of the three last-one cases; a death resets all three.
- Their death stores act 7. The bot finishes both ways, as each character. No script errors.
