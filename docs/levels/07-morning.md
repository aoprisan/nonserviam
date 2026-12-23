# Level 7: Morning

Act VII. New, in the old church. File to create: `prime.js`. Groups: `W.church` (dressed again) and `W.belfry`. All numbers here are starting values.

## Purpose

- Closes the circle: the first level again, by day, with everything the player has learned.
- Teaches nothing new until the boss. It asks for all of it, against light.
- Unlike level 1: the danger is the sun, the dead answer the bell, and every altar may be left alone.

## Story

The great bell is ringing for morning. Nobody alive should be up there. The player walks the same path as at Compline and finds the person who rings: an old woman, deaf since she was a child, who has heard nothing of the night, or of heaven. She rings because it is time.

## Mood and look

- Low gold sun from the east (+x). Long shadows, dust in the air, open doors. The blood of last night is still on the floor.
- Light in the church: `moon` '#ffd8a0' at 3.0 from (26, 16, 4); `hemi` '#9a8a78' at 1.3; fog '#2a221a', density .018. `W.sky` with a new uniform `uDay` = 1: no moon, horizon '#e8b070', top '#4a6890'.
- `G.sin` is held at .15, so nothing turns red.
- Belfry: open arches on four sides, clouds below, the sun level with the floor.

## Map

The church rooms are those of level 1. New rooms:

```text
 -1040 .............
 -1036 .............
 -1032 .............
 -1028 .....bB......
 -1024 .............
 -1020 .............
 -1016      ...
 -1012      .a.
 -1008      .S.
```

North is up. One letter is 2 m wide and 4 m deep. S start, B boss, * a pack.

| | Room | x0, x1, z0, z1 |
| --- | --- | --- |
| a | `ladder` | -3, 3, -1015, -1006 |
| b | `belfry` | -13, 13, -1040, -1014 |

## Data

```js
// data: act 7
Object.assign(ROOMS, { ladder: [-3, 3, -1015, -1006], belfry: [-13, 13, -1040, -1014] });
ACTS[7] = { x: 0, z: 40.5 };
Object.assign(FOE, {
  risen_zealot: { home: 7, model: 'zealot', bleach: .6, hp: 420, dmg: 64, spd: 3.8, reach: 1.7, wind: .55, xp: 60, r: .45, rim: '#fff0c8', rises: true, tolls: true },
  risen_templar: { home: 7, model: 'templar', bleach: .6, hp: 900, dmg: 78, spd: 3, reach: 2.2, wind: .8, xp: 120, r: .55, sc: 1.12, rim: '#fff0c8', armor: .5, rises: true, tolls: true },
  risen_angel: { home: 7, model: 'angel', bleach: .6, hp: 620, dmg: 72, spd: 4.8, reach: 5.5, wind: .7, xp: 110, r: .5, sc: 1.1, rim: '#fff0c8', fly: true, dive: true, rises: true, tolls: true },
  monstrance: { home: 7, model: 'priest', gear: 'monstrance', halo: 1, hp: 680, dmg: 70, spd: 2.4, reach: 9, wind: 1, xp: 140, r: .45, rim: '#ffe6a8', ranged: true, ray: 9 },
  mercy: { home: 7, bell: true, hp: 32000, dmg: 72, spd: 3.2, reach: 6, wind: 1, xp: 0, r: 1.7, rim: '#ffd890', boss: true, heavy: true }
});
PACKS.push(
  { act: 7, at: p => p.z < 35, u: [['risen_zealot', -3, 26], ['risen_zealot', 3, 26], ['risen_zealot', 0, 23], ['risen_zealot', -5, 21], ['risen_zealot', 5, 21]] },
  { act: 7, at: p => p.z < 24, altar: 10, u: [['monstrance', 0, 13.5], ['risen_templar', -3, 15], ['risen_templar', 3, 15]] },
  { act: 7, at: p => p.z < 3, u: [['risen_zealot', -1.5, -4], ['risen_zealot', 1.5, -4], ['risen_templar', 0, -11]] },
  { act: 7, at: p => p.z < -12, u: [['monstrance', 0, -24], ['risen_templar', -1.5, -18], ['risen_templar', 1.5, -18], ['risen_angel', -8.5, -27], ['risen_angel', 8.5, -27]] },
  { act: 7, at: p => p.x < -10 && p.z < -34, altar: 11, u: [['risen_templar', -19, -40], ['risen_templar', -19, -44], ['risen_angel', -22, -42], ['monstrance', -27.5, -38]] },
  { act: 7, at: p => p.x > 10 && p.z < -34, altar: 12, u: [['risen_angel', 19, -39], ['risen_angel', 19, -45], ['proctor', 23, -42], ['scribe', 27.5, -45]] },
  { act: 7, at: p => p.z < -52, u: [['elect', -3, -60], ['elect', 3, -60], ['wheel', 0, -67], ['cantor', 0, -72]] });
BOSS[7] = { type: 'mercy', x: 0, z: -1027, back: -1013, cp: { x: 0, z: -1008 }, open: () => W.tower, at: -1017, name: 'Old Mercy, the great bell', say: ['She does not hear you come in', 'She has her back to you, and both hands on the rope. The bell turns its mouth toward the stairs.'] };
const SUN = { nave: { x: [-11, 11], w: 3.2, sets: [[-.8, -13.8, -26.8], [-7.2, -20.2]] }, sanct: { x: [-11, 11], w: 3.2, sets: [[-56.5, -70.5], [-63.5]] }, belfry: { x: [-13, 13], w: 4, sets: [[-1019, -1035], [-1027]] } }; // bands of light: their middle z, by turns
const TOWER = { x: -10, z: -70 }; // the stair, in the west wall of the sanctuary
const RINGER = { x: 0, z: -1037.5 };
OBST[7] = [[-9, -1018, .1, .1, .6], [9, -1018, .1, .1, .6], [-9, -1036, .1, .1, .6], [9, -1036, .1, .1, .6]]; // belfry posts; the church keeps its own
```

`altar: 10` to `12` are the morning altars 0 to 2. They must differ from Act I's numbers because `guard` looks through all of `PACKS`.

## Flow

The bell strikes nine times, at beats, never by the clock.

| Stroke | Where | What happens |
| --- | --- | --- |
| 1 | yard, on arrival | Say: "Somebody is ringing" / "The ones you left here heard it too." First pack |
| 2 | yard, z < 24 | Second pack, at the shrine, with the first monstrance |
| 3 | altar 0 answered | The church doors open |
| 4 | nave, z < -12 | Sun bands from here on. Say: "Morning" / "It comes in by the windows. Cross while they are dark." |
| 5 | altar 1 or 2, first answered | |
| 6 | the other one answered | The way to the sanctuary opens, as in Act I |
| 7 | sanctuary, z < -52 | What followed you home: an elect pair, a wheel, a cantor |
| 8 | tower stair | Prompt "Climb", once that pack is dead. Fade, then (0, -1008), and `G.cp` there |
| 9 | belfry | The last stroke, at 33% of the boss's life |

Every stroke calls `toll()`: the risen who lie on the ground within 40 m get up. See "Behaviours" in `../DESIGN.md`.

## The mechanic: sun

- Runs in `SUN` rooms while the player is in them, in turns of 3.5 s per set: 1 s warning (a thin gold edge), 2.5 s light. Sets alternate.
- A band covers the full width of the room and `w` metres of z.
- In a lit band the player takes 14 every .4 s. Not while `P.inv > 0`. Multiplied by .75 for each altar left burning.
- Risen enemies in a lit band heal 3% of their life per second. Other enemies ignore it.

## Objects

| Object | Where | How to build |
| --- | --- | --- |
| Church | as level 1 | `W.church`; altars lit again (`A.on = true`), doors shut, seal back |
| Sun bands | `SUN` | one additive plane per band and one shaft per window, reusing the shaft shader with colour '#ffd090' |
| Stains | yard and nave | 14 fixed `stain` calls at the places of Act I's first four packs |
| Tower stair | `TOWER` | dark arch in the wall, `mL`, rope of light when open |
| Belfry | `belfry` | plank floor `mO`, 4 posts, 12 arches `mL`, roof beams; `W.sky3`-like cloud floor below |
| Old Mercy | centre | `bellRig` in `rig.js`: lathe body 2.2 m high, 1.7 m radius, bronze, a clapper, a yoke; at most 3,000 triangles |
| The rope | (0, -1036) | thin cylinder. If `G.mercy === 'spare'` a knot of new rope sits at 1.6 m |
| The ringer | `RINGER` | body `priest`, tint cloth '#4a4640', no weapon, `neutral: true`, bends with each stroke |

## Enemies here

| Type | Body | Gear | Life | Damage | Speed | Reach | Wind-up | Exp. |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `risen_zealot` | zealot | as body | 420 | 64 | 3.8 | 1.7 | 0.55 | 60 |
| `risen_templar` | templar | as body | 900 | 78 | 3 | 2.2 | 0.8 | 120 |
| `risen_angel` | angel | as body | 620 | 72 | 4.8 | 5.5 | 0.7 | 110 |
| `monstrance` | priest | monstrance | 680 | 70 | 2.4 | 9 | 1 | 140 |
| `mercy` | `bellRig` | own | 32,000 | 72 | 3.2 | 6 | 1 | 0 |

Proctor, scribe, elect, wheel and cantor come back stronger: see "Ranks" in `../DESIGN.md`.

## Choice: three altars again

`MORNING[id]`. Prompt "Stand at the altar", guard rule as in Act I. Text for all three: "They have lit it again. The wick is new. It is the same light as last night, and it is only a candle."

| Altar | Put it out | Leave it burning |
| --- | --- | --- |
| 0, the pilgrims | All damage +15% (`pow`) | Gain 40 life, heal fully |
| 1, the martyrs | Rites deal 25% more damage (`rite`) | Take 12% less damage (`ward *= .88`) |
| 2, the choir | Critical hits +12% (`crit`) | Heal for 5% more of the damage you deal (`leech`) |

Leaving one burning also makes the sun 25% weaker, multiplied for each. Say it in the label: "and the sun is kinder". Saved in `told.altars` as `{ id: 'out' | 'left' }`. Both count as answered.

## Boss: Old Mercy

The bell hangs at (0, -1027) and swings. The ringer cannot be hurt and does not turn round. Phases at 66% and 33%.

| Attack | From | Telegraph | Effect | Answer |
| --- | --- | --- | --- | --- |
| swing | 1, 2 | lane 4.4 x 24 m through the centre toward the player, 1.0 s | the bell passes out and back in 1.6 s, 72 once each way | leave the lane, strike it as it passes |
| toll | 1 | the bell lifts, .9 s | the existing `ring` zone, R 14, 1.7 s, 48; then `toll()` | dash through the ring |
| shafts | 1 | five pillars near the player, .16 s apart, 1.05 s, r 1.8 | 46 | move |
| call | 2 | ring r 9, .9 s | 2 risen zealots, and 1 risen templar in phase 3; not if 4 risen are up or down | finish them with a rite |
| sun | 2 | the bands of `SUN.belfry` run without pause | see above | read the floor |
| roll | 3 | three lanes one after another at the player, 3.6 x 13 m, .7 s each | 72 per lane | step aside three times |

- Phase 1 `[swing, swing, toll, shafts]`. Phase 2 adds `call`. Phase 3 `[roll, roll, toll, call, shafts]`.
- Phase 3: stroke nine. The yoke breaks. The bell is on the floor and moves at speed 3.2. The ringer takes a hand bell and rings it every 9 s: `toll()` with no ring.
- Attack length 1.6 s; `roll` 3.4 s. Rest .6 to 1.1 s.
- The four posts stop the player, not the bell.

| Moment | Lines |
| --- | --- |
| 66% | "It is lighter now" / "She does not look round. She is counting." |
| 33% | "The ninth" / "The yoke goes. She looks at the rope in her hands, and picks up a smaller bell." |
| Death | "It cracks" / "It is a long time before the sound stops." |

## Last words

4.2 s after the bell dies: dialog "The ringer".

"She sees you at last. She is very old. She points at her ear, and shakes her head. Then she points at the window, where it is getting light, and holds out the end of the rope."

If `told.letter === 'keep'`, first this, with one button "Give it to her": "You find that you are holding out the letter. She breaks the seal with her thumb. She reads it all the way to the end, moving her lips. Then she folds it and nods, as if it were a reasonable thing to have asked." It sets `told.letter = 'read'`.

| Option | Under it | Ending |
| --- | --- | --- |
| Take the rope | Somebody has to | `ring` |
| Cut the rope | Let it be night a little longer | `end`, the text each character already has in `CL` |
| Let her ring | Go down, and out | `leave` |

New texts, added to `ENDS`:

| | `ring` | `leave` |
| --- | --- | --- |
| Fallen | He takes the rope. It is heavy, and it is only a rope. Down in the valley the doors open one after another. So that is all it ever was, he thinks: somebody getting up first. | He walks out past the graves with his wings folded. Nobody throws him down. At the bend in the road he asks his question again, aloud, and goes on without waiting. |
| Strigoi | She rings with her sleeves over her hands, out of the light. They come up the hill for Mass, and one old man looks at the tower and says her name. He says it right. | She stands in the door until the sun reaches the step. Then she puts up her hood and goes home, to the house with her name on it. She knocks. |
| Apostate | He rings it as he was taught, eighty strokes and then a rest. He has no idea who it is for. It is the first honest office he has said in thirty years. | He leaves the ring and the mitre on the lowest step, where a child will find them. On the road he catches himself humming. He lets it finish. |

End dialog: title "Compline is over" as today. The text is the ending, then one line for each choice made, in this order, then the level and the number of the dead:

| Choice | Value | Line |
| --- | --- | --- |
| `mercy`, `cell` | as now | the lines in `finish` stay |
| `told.letter` | open | One letter has been read. |
| | burn | One letter is missing, and has not been missed. |
| | read | One letter has been answered, with a nod. |
| `told.line` | open | Under the ground a gate stands open. |
| | burn | The fire will last the winter. |
| | stand | Somebody is keeping your place. |
| `told.doors` | three or more broken | In the village they are mending doors. |
| | none broken | In the village they say that somebody knocked. |

`devour` and the like keep their lines. If a value is missing its line is left out. Then the save is cleared and the record is written (see `../DESIGN.md`, "Replay").

## Way in

`DOORS[7]`:

- Title "The hill road". Button "Go up", "Act VII: morning". On arrival: "Prime" / "It is almost day."
- Fallen: "The road goes up between the crosses to a gate that you know. It is still on its hinges from last night. The bell is very loud here. You find that you are walking in time to it, and stop."
- Strigoi: "The road goes up between the crosses to a gate that you know. It will be light soon. You could be under the ground by then. You go up."
- Apostate: "The road goes up between the crosses to a gate that you know. You have come this way every morning for thirty years, and you have never been late."

## Sound

- Chords: `[[73.42, 146.83, 220, 293.66, 369.99], [49, 146.83, 246.94, 293.66, 392], [55, 164.81, 220, 277.18, 329.63], [73.42, 220, 293.66, 369.99, 440], [61.74, 146.83, 185, 246.94, 369.99], [49, 146.83, 196, 246.94, 329.63], [55, 146.83, 220, 293.66, 329.63], [73.42, 146.83, 220, 293.66, 369.99]]`
- The same tune as Act I's bars, turned to major. At stroke nine the music stops; after that only the bell and the drum.
- `toll` = the existing `bell`, louder, with `G.shake = .3`.

## Code touch points

`prime.js` (`W.belfry`, dressing, `ACT[7]`), `world.js` (sky uniform `uDay`), `rig.js` (`bellRig`, `GEAR.monstrance`), `game.js` (tables, `tolls`, `ray`, `finish`, `ENDS`), `index.html`, `test/bot.js`, `test/act7.py`, `pages.yml`. No `tools/models.py` work.

## Render budget

The nave already costs about 700k triangles with shadows, the most in the game. So here: at most 6 creatures with bones awake in the nave, no shadow from the sun shafts, and no more than 700k in all. Belfry: at most 350k.

## Bot route

As Act I to the altars and the sanctuary, answering each with a coin toss; then (0, -58), (-8, -70), use the stair; (0, -1012), (0, -1021). Rule for bands: if the next step enters a lit or warning band, wait.

## Done when (`test/act7.py`)

- `descend(7)`: 28 enemies, church visible and lit for day, all three altars burning, doors shut.
- A risen one struck down lies still; `toll()` gets it up once; with no stroke for 12 s it dies and pays; a rite ends it at once.
- A monstrance's ray hits a player who stands still, once per cast.
- A lit band hurts the player and not during a dash; each altar left burning cuts it by a quarter.
- Each altar's two answers change what they should; three answers open the sanctuary; all survive a reload.
- The stair works only after the last pack; a reload in the belfry starts in the belfry.
- Old Mercy uses every attack of each phase; the ringer cannot be hurt.
- A death in the belfry returns the player to (0, -1008) with the bell whole.
- The three endings for each character show the right text and the right lines for a full set of choices and for an empty one; the save is cleared; the record is written.
- The bot finishes the whole game, Acts I to VII, as each character. No script errors.
