# Level 2: The Undercroft

Act II. Shipped. Files: `crypt.js`, `game.js`. Group: `W.crypt`.

## Purpose

Teaches finishing a kill (the buried get up once), picking targets (cantors), and reading a heavy blow (wardens).

## Story

Three founders built the church to keep a door shut. The player breaks their coffins, takes what they held, and meets the saint who has leaned on that door for eight hundred years.

## Mood and look

Green-black stone, bones, corpse-lights, a flooded vault. A bronze gate, and a tomb hung with chains.

## Map

```text
  -250           ..............
  -246           ..............
  -242           .......B......
  -238           .....g........
  -234           ..............
  -230           ..............
  -226           ..............
  -222                 ..
  -218                 .f
  -214           ..............
  -210           ..............
  -206           ..............
  -202 ..................................
  -198 ...d..*........c.*.........e*.....
  -194 ..................................
  -190           ..............
  -186           ..............
  -182                ..*.
  -178                ....
  -174                b...
  -170                .*..
  -166                ....
  -162                ....
  -158                ..a.
  -154                ..S.
  -150                ....
```

North is up. One letter is 2 m wide and 4 m deep. S start, B boss, * a pack.

| | Room | x0, x1, z0, z1 |
| --- | --- | --- |
| a | `stair` | -3.4, 3.4, -161, -149.5 |
| b | `bones` | -4.4, 4.4, -183, -160 |
| c | `hall` | -15, 15, -214, -182 |
| d | `west` | -34, -14, -204, -190 |
| e | `east` | 14, 34, -204, -190 |
| f | `gate` | -2.4, 2.4, -221, -213 |
| g | `tomb` | -13.5, 13.5, -250, -220 |

Start (0, -153). Coffins: Matei (0, -206), Radu (-29, -197), Iustina (29, -197). The anchoress's cell: (-4.4, -171). `gate` and `tomb` open with the third coffin.

## Flow as shipped

| Pack | Wakes when | Who |
| --- | --- | --- |
| 7 | `p.z < -161.5` | 4 buried |
| 8 | `p.z < -172` | 1 cantor, 2 buried, 1 templar |
| 9 | `p.z < -184` | 1 warden, 4 buried, 1 cantor |
| 10 | `p.x < -14` | 2 templar, 1 cantor, 2 buried |
| 11 | `p.x > 14` | 4 buried, 2 cantor |

1. Stair and ossuary: two packs, and the whispering cell.
2. Hall and two vaults, in any order. Breaking a coffin brings its founder (`FOUNDERS`); killing everyone who came with them gives the gift.
3. The gate sinks. The saint wakes when the player passes z -227.

## Choices as shipped

| Where | Options |
| --- | --- |
| The anchoress, `anchoress` | Ask what he says: the saint loses 15% of his life 5 s into the fight. Break the wall: +35 life and heal. Stop up the slot: 90 experience |
| Coffins, `GIFTS` | 0: damage +18%, or 15% less taken. 1: +40 life and heal, or rites back 20% sooner. 2: +5% life from damage, or crits +14% |

## Boss as shipped: Saint Aurel

9,400 life, 46 damage. Chained until 66%. Attacks: sweep (cone 5.8 m), slams (3 to 5 pillars, 36 each), cross (four arms of light, 44), call (buried climb out), weigh (a pull, then 54 within 6.4 m, from phase 2).

## Changes

| Nr | Change | Where |
| --- | --- | --- |
| 1 | A buried enemy woken behind the camera must still climb out. Today it waits until it is drawn | `visuals` to `update`, see `../TECH.md`, B3 |
| 2 | Nothing else changes | none |

## Sound

As shipped: `CH2`, in E, and dripping water.

## Render budget

Measured: 380k to 560k triangles.

## Bot route

As in `test/bot.js`.

## Done when

- `test/crypt.py` passes, plus one new check: a buried enemy woken 16 m behind the player climbs out within 2 s.
