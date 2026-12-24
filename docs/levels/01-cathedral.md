# Level 1: The Cathedral of Saint Aurel

Act I. Shipped. Files: `world.js`, `game.js`. Group: `W.church`.

## Purpose

Teaches walking, striking, rites, dashing, altars and choices. Opens the story: the player is what the prayer is against.

## Story

Compline, the last prayer of the day. One of the damned walks up from the graveyard, puts out three altar lights and kills the seraph who guards the altar. Under the altar is a stair.

## Mood and look

Cold moon, mist, ash. Candlelight and stained glass inside. As the altars go out, everything turns red (`G.sin`).

## Map

```text
   -78          ...........
   -74          ...........
   -70          .....B.....
   -66          ....e......
   -62          ...........
   -58          ...........
   -54          ...........
   -50 .............................
   -46 ..........................*..
   -42 ..*..........d...............
   -38 .............................
   -34          .....*.....
   -30          ...........
   -26          ...........
   -22          .....*.....
   -18          ...........
   -14          ....c......
   -10          ...........
    -6          .....*.....
    -2          ...........
     2          ...........
     6               b
    10        ...............
    14        ...............
    18        .......*.......
    22        .......*.......
    26        ......a........
    30        ...............
    34        ...............
    38        .......S.......
    42        ...............
```

North is up. One letter is 2 m wide and 4 m deep. S start, B boss, * a pack.

| | Room | x0, x1, z0, z1 |
| --- | --- | --- |
| a | `yard` | -15.5, 15.5, 9.6, 44 |
| b | `porch` | -1.9, 1.9, 5, 11 |
| c | `nave` | -11, 11, -35, 7 |
| d | `trans` | -29, 29, -49.5, -34.5 |
| e | `sanct` | -11, 11, -78, -48 |

Altars: 0 at (0, 17), 1 at (-25.5, -42), 2 at (25.5, -42). Start (0, 40.5). `porch` opens with altar 0; `sanct` opens with altars 1 and 2.

## Flow as shipped

| Pack | Wakes when | Who |
| --- | --- | --- |
| 0 | `p.z < 35` | 4 zealot |
| 1 | `p.z < 27` | 2 zealot, 1 priest, 1 templar (altar 0) |
| 2 | `p.z < 4` | 4 zealot |
| 3 | `p.z < -9` | 2 templar, 1 priest, 2 zealot |
| 4 | `p.z < -20` | 2 angel, 2 templar, 1 priest |
| 5 | `p.x < -10 && p.z < -34` | 3 templar, 2 priest (altar 1) |
| 6 | `p.x > 10 && p.z < -34` | 4 angel, 2 priest (altar 2) |

1. Graveyard: two packs. Altar 0 opens the cathedral doors.
2. Nave: three packs. The penitent kneels at (-8.6, -18).
3. Transept: a pack at each altar, in either order. Both lights out breaks the seal.
4. Sanctuary: the seraph, when the player passes z -54.

## Choices as shipped

| Where | Options |
| --- | --- |
| Altars, `BOONS` | 0: +30 life and heal, or damage +15%. 1: 18% less damage taken, or rites +30%. 2: rites back 25% sooner, or 10% faster and crits +10% |
| The penitent, `talk` | Devour him: heal, 40 experience. Give him a sword: a servant with 260 life. Break the chain: nothing now, but the seraph loses 15% of its life 5 s into the fight |

## Boss as shipped: Ithiriel, the last seraph

4,000 life, 33 damage. Phases at 66% and 33%. Attacks: sweep (cone 5.3 m), spears (fan of `2 * (phase + 2) + 1` shots, 22 each), charge (26 m/s, 38), pillars (28 each), ring (34, from phase 2 at range, from phase 3 close). Two angels arrive at phase 2, two templars at phase 3.

## Changes

| Nr | Change | Where |
| --- | --- | --- |
| 1 | Three teaching lines, once per browser. First enemy within 6 m: "Hold to strike" / "The red button, or J." Malice at 35 or more with 3 enemies within 6 m: "A rite" / "Q or E, or the small buttons. It costs malice." First enemy attack in progress within 4 m: "Get out of the ring" / "Space, or the arrow button. Nothing can touch you while you move." | `game.js`, new `TIPS` table and a check in `update`; seen flags in `nonserviam.settings` |
| 2 | On touch, the opening line names only walking and striking. With change 1 that is enough; leave it | none |
| 3 | The enemy packs, altars, texts and the seraph do not change | none |

## Sound

As shipped: organ in D minor (`CH`), drum with a boss.

## Render budget

Measured: graveyard about 660k triangles, nave about 700k. Do not add to either.

## Bot route

As in `test/bot.js`.

## Done when

- The existing tests pass unchanged.
- Each teaching line shows once, and never again after a reload (`test/tips.py`).
