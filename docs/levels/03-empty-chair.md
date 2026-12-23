# Level 3: The Empty Chair

Act III. Shipped. Files: `heaven.js`, `game.js`. Group: `W.heaven`.

## Purpose

Teaches holding ground (the choirs) and using cover (the black sun). It is the middle of the game: the top of the climb, and the first place where it can end.

## Story

Behind the last door is heaven. It is empty. Two choirs sing to a chair that nobody sits in. The player silences them and meets the one they would have been.

## Mood and look

Bleached broken islands over cloud, a black sun, no roof on anything.

## Map

```text
  -404                ..............
  -400                ..............
  -396                .......B......
  -392                ..............
  -388                .....i........
  -384                ..............
  -380                ..............
  -376                ..............
  -372                      ..
  -368                      .h
  -364                      ..
  -360                      ..
  -356                ..............
  -352 ........       ..............       ........
  -348 ........       .......*......       ........
  -344 ..f..*....d.........c.........e.......g.*...
  -340 ........       ..............       ........
  -336                ..............
  -332                      ..
  -328                      ..
  -324                      .b
  -320                      ..
  -316                   ....*...
  -312                   ..a.....
  -308                   ........
  -304                   ....S...
```

North is up. One letter is 2 m wide and 4 m deep. S start, B boss, * a pack.

| | Room | x0, x1, z0, z1 |
| --- | --- | --- |
| a | `sill` | -8, 8, -318, -300.5 |
| b | `span1` | -1.7, 1.7, -331, -317 |
| c | `quire` | -14, 14, -357, -330 |
| d | `spanL` | -28, -13, -344.7, -341.3 |
| e | `spanR` | 13, 28, -344.7, -341.3 |
| f | `isleL` | -44, -27, -352, -334 |
| g | `isleR` | 27, 44, -352, -334 |
| h | `span2` | -1.7, 1.7, -373, -356 |
| i | `throne` | -15, 15, -404, -372 |

Start (0, -302.5). Choirs at (-35.5, -343) and (35.5, -343); the circle is 5.6 m. `span2` and `throne` open when both are silent.

## Flow as shipped

| Pack | Wakes when | Who |
| --- | --- | --- |
| 12 | `p.z < -304.5` | 2 elect, 1 hollow |
| 13 | `p.z < -328` | 3 hollow, 1 wheel, 2 elect |
| 14 | `p.x < -17` | 1 wheel, 2 elect |
| 15 | `p.x > 17` | 2 hollow, 1 cantor, 1 wheel |

1. The sill: three enemies. The hymn is already audible.
2. The quire: six enemies. From here the sun looks every 13 s (`GAZE`): 60 damage unless behind one of eight stones or dashing.
3. Two choirs, in any order. Speaking takes 20 s inside the circle; `CHORUS` sends company every 4.6 s, up to five at a time.
4. The bridge, then the double, when the player passes z -377.

## Choices as shipped

| Where | Options |
| --- | --- |
| Choirs, `VOICES` | Left: crits +15%, or damage +20%. Right: 15% less damage taken, or +50 life and heal |
| The chair | Sit down, break it, or go back. Each ends the game |

## Boss as shipped: the double

11,500 life, 48 damage. The player's own character, bleached. Attacks: flurry (3 blows), lunge (30 m/s, 11 m), fan (9 shots, two fans from phase 2), rite (one per character). Echoes at each phase. The sun looks from phase 2.

## Changes

| Nr | Change | Where |
| --- | --- | --- |
| 1 | The chair is no longer the end for everyone. See below | `win`, `finish` in `game.js` |
| 2 | Closing the game at the chair brings the player back to the chair. Today it brings back the fight | save field `chair`, `../TECH.md`, T4 |
| 3 | The rooms, packs, choirs and the double do not change | none |

### The chair, exactly

The dialog "The empty chair" keeps its text. Its options become:

| Option | Under it | What happens |
| --- | --- | --- |
| Sit down | Somebody should | ending text `ENDS[cls].sit`, then the end dialog below |
| Break it | Nobody should | ending text `ENDS[cls].smash`, then the end dialog below |
| Go back | The bell is still ringing | `DOORS[4]`, then level 4. `told.chair = 'back'` |

End dialog, title "Compline is over", text as today. Two buttons:

- "Rise again" / "Choose another of the damned": clears the save, back to the title, as today.
- "Get up" / "The bell is still ringing": `told.chair = 'sit'` or `'smash'`, then `DOORS[4]` and level 4.

So both old endings stay whole and final for whoever wants them. Nobody has to replay three acts to see the rest. The save is cleared by "Rise again", not when the text appears.

The text of `CL[i].end` is no longer shown here. It moves to the end of level 7, "Cut the rope". Until level 7 exists it is shown when the last act that exists is won.

One more line in the end dialog of level 7, by `told.chair`: sit, "Far above there is a chair with somebody's warmth still in it."; smash, "Far above there is a floor, and some wood."; back, nothing.

## Sound

As shipped: `CH3`, in D major.

## Render budget

Measured: 130k to 240k triangles.

## Bot route

As in `test/bot.js`; at the chair the bot always picks the third option.

## Done when (`test/heaven.py`)

- "Rise again" after sitting or breaking clears the save; before it the save is still there.
- "Get up" and "Go back" both lead to level 4 with stats, sins and servants kept.
- A reload at the chair shows the chair dialog again, with no boss.
- A save made in Act III before this change still loads.
