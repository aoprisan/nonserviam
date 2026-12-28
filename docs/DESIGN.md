# Nonserviam: the full design

Every number marked "new" is a starting value, derived from the shipped tables. Numbers not marked are in the code today.

## Vision

You are one of the damned. In one night you climb to heaven, find nobody there, and have to walk home. The game is about who does the work when nobody answers.

### Pillars

1. **Weight.** Few enemies, each one readable, each hit felt.
2. **One rule per place.** Every level has one idea of its own, taught in its first room and used by its boss.
3. **Nobody is a monster.** Every enemy and boss believes in something and says so in one line.
4. **Choices are small and are remembered.** The game never says which was right.
5. **It runs anywhere, alone.** Phone or laptop, offline, nothing from outside.

## Scope: seven acts

| Act | Level | Hour | State | Its one rule |
| --- | --- | --- | --- | --- |
| I | The Cathedral | Compline | shipped | altars open the way |
| II | The Undercroft | deep night | shipped | the dead get up once |
| III | The Empty Chair | no hour | shipped | hold ground, hide from the sun |
| IV | The Unanswered | no hour | new | carry fire |
| V | The Furnace | no hour | new | the floor keeps time |
| VI | The Village | Lauds | new | be quiet or be loud |
| VII | Morning | Prime | new | light hurts, bells raise |

Why seven, and why here:

- The shipped acts are a climb: church, tomb, heaven. Act III already says that the door is open and a bell is ringing for morning. The new acts answer that: who is ringing?
- So all new levels come after Act III, as the way back down. Nothing shipped moves, and no save changes meaning.
- Four is what it takes: what heaven left (IV), what hell burns (V), who prayed (VI), who rings (VII). A fifth new act would have no question left.
- Act VII uses the first church again. It is right for the story and it is cheap.
- No branching levels: every player sees everything built. Branches live in choices and in level 6's two solutions.
- Length: the test bot, which reads nothing, finishes the three shipped acts in 290 to 656 s of game time (12 runs). Each new act is sized like one of those. A person's time is not measured.

## Core loop

1. Walk into a room; a pack wakes.
2. Strike to fill malice; spend it on rites; dash out of rings.
3. Take blood orbs, experience, a sin.
4. Meet the level's rule; use it on the next pack.
5. Make a choice; take a gift; it becomes the place you return to.
6. Kill the boss; hear the door; go on.

## Combat

As shipped, kept:

| Thing | Value |
| --- | --- |
| Strike | Fallen and Strigoi in combos of 3 and 2; the Fallen's third blow is x1.7 with 1.2 x reach. Apostate shoots, homing |
| Malice | 0 to 100. +3.2 per second, +5 and 3 per enemy hit by a strike, +5 when hurt. The Apostate gets +6 per shot that hits |
| Dash | .22 s, .34 s untouchable, 1.05 s wait |
| Crit | x2. Base chance 8% |
| Downed enemy | takes x1.6 |
| Armour | from the front, only while not attacking, not against rites |
| Death | back to the last altar, full life; living enemies heal 30% |

Changes (new):

| Nr | Change | Why |
| --- | --- | --- |
| C1 | Caps, applied where used, never to the stored stat: crit chance 75%, life from damage 25%, damage taken at least 40%, rite wait at least 40% | in bot runs crit reached 71% by the end of Act III; four more acts would remove all risk |
| C2 | A hit is shown before it lands, always. Ring = here, lane = along this line. Nothing new may break that | pillar 1 |
| C3 | Enemies killed by the level itself (lanes, blaze) pay full experience | using the rule must never cost anything |

## Characters

All as shipped (`CL`).

| | Life | Speed | Damage | Strike every | Reach | Special |
| --- | --- | --- | --- | --- | --- | --- |
| Azkarel, The Fallen | 150 | 5 | 24 | 0.56 s | 3.1 m | widest blow |
| Lady Ruxandra, The Strigoi | 110 | 6 | 14 | 0.33 s | 2.5 m | heals for 8% of damage |
| Bishop Osric, The Apostate | 100 | 4.8 | 19 | 0.5 s | 13 m | shoots |

| | Rite 1 | Rite 2 |
| --- | --- | --- |
| Fallen | Hellfire: 52 within 5.6 m | Wing of ash: a wave, 42 |
| Strigoi | Bats: 9, 17 each, homing | Blood tide: 2.2 s, 15 every .32 s within 6.5 m, heals 3.5 per enemy |
| Apostate | Raise the dead: 2 servants, 22 s | Black mass: 5 s, 13 every .4 s within 3.5 m, slows |

No fourth character. The three already differ in reach, speed and healing, and each new one would need its own body, double, and fifteen texts.

### Vows (new)

One change to each rite, chosen once. Rite 1 on arrival in Act IV, rite 2 on arrival in Act VI. Dialog title "A vow". Saved in `vows: [a, b]`, 0 for none, 1 or 2 for the option.

| Rite | Option 1 | Option 2 |
| --- | --- | --- |
| Hellfire | "Further": radius 7.5, damage -15% | "Longer": leaves fire for 3 s, 12 x rite power every .5 s within 4 m |
| Wing of ash | "Two wings": two waves, .25 rad to each side, 70% each | "It returns": the wave comes back and can hit again |
| Bats | "A cloud": 13 bats, 13 each | "Fed": each bat that hits heals 3 |
| Blood tide | "High water": radius 9 | "Slow water": 3.6 s |
| Raise the dead | "A third": 3 servants, 80% life and damage each; the limit rises from 4 to 6 | "A captain": 1 servant with the templar's body, x3 life, x2 damage |
| Black mass | "Procession": the circle follows its target at 3 m/s | "Full church": radius 5 |

Rite power is `P.pow * P.rite`.

## Growth

### Levels

As shipped: +8 life, +40 healed, +5% damage, one sin. Change (new): from level 10 the experience needed grows by 120 per level instead of 32%. Below 10 nothing changes. Without this the curve would give no levels in the last acts.

Projection from the tables, if every pack is killed and nothing else is counted (mobs, extra waves and `greed` come on top):

| Act | Experience | Level at the end |
| --- | --- | --- |
| 1 | 646 | 6 |
| 2 | 860 | 8 |
| 3 | 1,250 | 10 |
| 4 | 1,905 | 12 |
| 5 | 2,561 | 14 |
| 6 | 2,890 | 16 |
| 7 | 2,964 | 18 |

Act II includes the founders, Act V the ride, Act III four waves per choir. In the 12 bot runs the level at the end of Act III was 10 to 12.

### Sins

| Sin | Each time |
| --- | --- |
| Wrath | All damage +18% |
| Pride | Gain 30 life and heal fully |
| Gluttony | Heal for 6% more of the damage you deal |
| Envy | Critical hits +12% |
| Sloth | The faithful move and strike 12% slower |
| Greed | Gain 40% more malice and experience |
| Lust | The slain have a 20% greater chance to rise and serve you |

Mortal sins (new): the third time the same sin is taken it also gains this. Read from `P.sins`, so nothing new is saved.

| Sin | Mortal |
| --- | --- |
| Wrath | every third strike that hits deals x1.5 |
| Pride | above 80% life, damage +20% |
| Gluttony | blood orbs heal twice as much and drop 40% of the time instead of 28% |
| Envy | a critical hit gives 4 malice |
| Sloth | enemies within 4 m are a further 20% slower |
| Greed | rites cost 25% less |
| Lust | two more servants allowed, and they last 10 s longer |

The choice shows 3 of 7 at random, as now. If a sin stands at 2, it is always among the three (new), so a build can be finished.

### Gifts

One per altar, coffin, choir and choice. All tables are in the level files. New gifts are in the same range as shipped ones: 12 to 25%, or 30 to 45 life.

No items, money, or skill tree. The sins and gifts already carry growth, and they fit a phone screen.

### Servants

Thralls and the novice are weak late in the game. New: from Act IV on their life and damage are multiplied by `RANK` for the act.

## Ranks (new, extends the shipped rule)

Shipped: an enemy from an earlier act gets +60% life and +45% damage per act, to Act III. That stays exact for Acts I to III. After that:

`RANK = { hp: [1, 1.6, 2.2, 2.9, 3.6, 4.2, 4.8], dmg: [1, 1.45, 1.9, 2.1, 2.35, 2.6, 2.9] }`, by act.

- Home act 1 to 3: the shipped factor for Act III, times `RANK[act] / RANK[3]`.
- Home act 4 to 7: `RANK[act] / RANK[home]`.
- In Acts IV to VII experience is multiplied by the life factor.
- The home act is `home` in `FOE`. Shipped values: hollow, elect, wheel and the echoes 3; buried, cantor, warden 2; the rest 1. Bosses and servants are never ranked by this rule.

Returning enemies, computed:

| Enemy | In act | Life | Damage |
| --- | --- | --- | --- |
| `hollow` | 4 | 316 | 40 |
| `scribe` | 5 | 372 | 43 |
| `templar` | 6 | 798 | 68 |
| `proctor` | 7 | 927 | 75 |
| `scribe` | 7 | 497 | 52 |
| `elect` | 7 | 916 | 67 |
| `wheel` | 7 | 1,135 | 73 |
| `cantor` | 7 | 733 | 62 |

## Enemies

Act 1, shipped:

| Type | Body | Gear | Life | Damage | Speed | Reach | Wind-up | Exp. |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `zealot` | zealot | own | 64 | 14 | 3.3 | 1.7 | 0.62 | 12 |
| `templar` | templar | own | 190 | 26 | 2.7 | 2.2 | 0.85 | 26 |
| `priest` | priest | own | 78 | 17 | 2.5 | 10 | 0.9 | 18 |
| `angel` | angel | own | 135 | 22 | 4.4 | 5.5 | 0.75 | 28 |

Act 2, shipped:

| Type | Body | Gear | Life | Damage | Speed | Reach | Wind-up | Exp. |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `buried` | thrall | as body | 135 | 25 | 4.1 | 1.7 | 0.5 | 13 |
| `cantor` | priest | cantor | 210 | 28 | 2.7 | 10 | 0.85 | 30 |
| `warden` | templar | warden | 640 | 52 | 2.5 | 3.1 | 1.05 | 55 |

Act 3, shipped:

| Type | Body | Gear | Life | Damage | Speed | Reach | Wind-up | Exp. |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `hollow` | angel | as body | 240 | 36 | 4.8 | 5.5 | 0.7 | 34 |
| `elect` | templar | as body | 420 | 44 | 3.6 | 2.4 | 0.62 | 46 |
| `wheel` | own rig | own | 520 | 48 | 2.6 | 11 | 0.8 | 60 |

Act 4, new:

| Type | Body | Gear | Life | Damage | Speed | Reach | Wind-up | Exp. |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `scribe` | priest | quill | 300 | 38 | 2.6 | 11 | 0.9 | 70 |
| `folio` | `pagesRig` | own | 150 | 34 | 5.6 | 4.5 | 0.6 | 40 |
| `proctor` | templar | proctor | 560 | 54 | 2.9 | 2.6 | 0.8 | 110 |

Act 5, new:

| Type | Body | Gear | Life | Damage | Speed | Reach | Wind-up | Exp. |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `penitent` | zealot | chain | 380 | 56 | 3.6 | 1.8 | 0.55 | 62 |
| `jailer` | templar | hook | 700 | 62 | 2.7 | 2.4 | 0.8 | 130 |
| `cinder` | thrall | as body | 200 | 64 | 5.4 | 1.8 | 0.9 | 44 |

Act 6, new:

| Type | Body | Gear | Life | Damage | Speed | Reach | Wind-up | Exp. |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `villager` | zealot | fork | 420 | 62 | 3.9 | 2.6 | 0.6 | 62 |
| `hunter` | zealot | bow | 360 | 74 | 3 | 15 | 1.2 | 84 |
| `crier` | priest | horn | 480 | 50 | 3.4 | 10 | 0.9 | 100 |

Act 7, new:

| Type | Body | Gear | Life | Damage | Speed | Reach | Wind-up | Exp. |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `risen_zealot` | zealot | as body | 420 | 64 | 3.8 | 1.7 | 0.55 | 60 |
| `risen_templar` | templar | as body | 900 | 78 | 3 | 2.2 | 0.8 | 120 |
| `risen_angel` | angel | as body | 620 | 72 | 4.8 | 5.5 | 0.7 | 110 |
| `monstrance` | priest | monstrance | 680 | 70 | 2.4 | 9 | 1 | 140 |

"Bodies" are in `models.json`. New gear is code in `rig.js` (`GEAR`). No new body needs `tools/models.py`.

### New gear and bodies

| Key | What it is |
| --- | --- |
| `quill` | a 1.6 m steel pen on a staff, black tip |
| `proctor` | short mace (`weap`), brass lantern in place of the shield (`shield`), glowing |
| `stylus` | a 2 m brass pen, red wax seal on a chain |
| `chain` | a shackle and 5 links hanging from the hand |
| `hook` | a pole of 1.8 m with an iron hook |
| `shovel` | a coal shovel of 1.7 m, blade glowing at the edge |
| `fork` | a three-pronged hayfork |
| `bow` | a crossbow held level |
| `horn` | a curved cow horn, brass rim |
| `rood` | a wooden wayside cross of 2 m, held as a club |
| `handlamp` | a lantern on a short pole |
| `monstrance` | the priest's staff with a sunburst disc, glowing |
| `pagesRig` | no bones: 28 loose sheets turning round a point; at most 600 triangles; animated like `wheelRig` |
| `bellRig` | no bones: bell, clapper, yoke |

### Behaviours

New fields in `FOE`. "Hit" means `e.atk` passes .5, as in `think`.

| Field | Rule |
| --- | --- |
| `home` | the act it belongs to, for ranks |
| `volley: n` | a ranged hit fires n shots, .16 rad apart, each at 70% damage |
| `pages`, `bell` | which rig to build instead of a body |
| `paper` | takes x3 from `blaze` |
| `lantern` | leaves a lantern when it dies (level 4) |
| `link` | set per enemy in `PACKS`. While both live, each takes half of what hits either. When one dies the other moves 30% faster and winds up 25% faster. A thin chain is drawn between them; if more than 5 m apart, both are pulled together at 3 m/s |
| `hook: d` | between 3.5 and d metres, instead of a blow: lane 1.2 x d. On hit, the player in the lane takes 40% damage and is pulled to 1.6 m: set `P.kx, P.kz` to the direction x 11 x (distance - 1.6). Not while untouchable |
| `fuse: r` | at 2 m it stops; ring r; on hit it bursts for its damage to the player and servants within r, twice that to enemies, and dies without paying. Killed earlier, it pays and does not burst |
| `call: s` | every s seconds with the player within 16 m it lifts the horn for 3 s. Any hit stops it and it waits 8 s. If it finishes, the alarm rises by one, and it waits 20 s |
| `aimed` | during the wind-up a thin line follows the player until `e.atk` is .25, then stays. On hit one bolt flies along it, 22 m/s, 15 m |
| `rises` | as shipped: gets up once unless a rite kills it |
| `tolls` | with `rises`: lies still for 12 s. `toll()` within that time gets it up at 40% life. After 12 s it dies and pays |
| `ray: d` | a beam d metres long sweeps from .8 rad left to .8 rad right of the player's place, from `e.atk` .35 to .95. Hits once per cast. The first .35 shows a thin line where it starts |
| `member` | part of a group boss: cannot be hurt during the intro; its death is counted by the group |

## Bosses

| Act | Boss | Life | Damage | Idea | State |
| --- | --- | --- | --- | --- | --- |
| 1 | Ithiriel, the last seraph | 4,000 | 33 | sweeps and charges; falls back on its host | shipped |
| 2 | Saint Aurel | 9,400 | 46 | chained, then not | shipped |
| 3 | Your double | 11,500 | 48 | your own rites | shipped |
| 4 | The Recorder | 15,500 | 54 | burn his paper | new |
| 5 | The Stoker | 20,000 | 60 | burst a cinder beside him | new |
| 6 | The vigil: three people | 25,000 | 66, 58, 60 | choose who falls first | new |
| 7 | Old Mercy, the bell | 32,000 | 72 | light, and the dead that rise | new |

Shared rules: phases at 66% and 33% (the vigil by deaths). From the third death on the same boss, its life is 10% lower for each death, never below 40%, as shipped. Every new attack uses a marked ring or lane of at least .55 s. Full tables are in the level files.

## Difficulty (new)

Chosen when a night begins. It can be changed in the pause menu at any time, both ways; Tenebrae only once it is open.

| Name | Enemy damage | Enemy life | Boss life | Open |
| --- | --- | --- | --- | --- |
| Vespers | x.7 | x.85 | x.85 | always |
| Compline | x1 | x1 | x1 | always, the default |
| Tenebrae | x1.25 | x1.2 | x1.2 | after any ending in level 7 |

Compline is exactly the shipped game. No person's results exist yet; the bot dodges little, its Strigoi rarely dies, and its Fallen dies mostly to the seraph. Tune after real play (phase 7), not before.

## Replay (new)

- **Record**: which of the 15 endings have been seen, and the best level and time per character. Shown on the title screen under each character as five small candles.
- **Penances**, open after any ending in level 7, chosen at the start, any mix: "Fast": no blood orbs. "Vigil": bosses never weaken. "Haste": enemies are 15% faster (`spd` and wind-up). The candle of an ending reached with all three burns red.
- Nothing else is locked. No daily tasks, no online lists.

## Story, start to end

1. **Compline.** The church is at prayer against the damned. The player puts out its lights and kills the seraph. It was guarding what the altar stands on.
2. **The undercroft.** Three founders hold a gate shut. Behind it a saint holds a door. He is tired.
3. **The empty chair.** The door opens on heaven: a hymn, two choirs, no one in the chair. The player kills who they would have been. They may sit, or break it, and stop there.
4. **The unanswered.** Below the chair is every prayer ever sent, unopened, and one clerk. The player finds their own letter.
5. **What keeps it warm.** The letters fuel hell. The Stoker, the first one sent there, has never been told that he may stop. Tonight's dead stand in line at a gate that is not locked.
6. **Lauds.** Out of the well into the village that wrote the letters. Its people fight because they are frightened. Three of them stand on the hill road with a lamp.
7. **Prime.** The church by day. The dead get up at each stroke of the bell. In the tower an old deaf woman has rung for morning all her life. She has never heard an answer, and never thought to wait for one.

### Endings

15 in all, five per character.

| Ending | Where | Text |
| --- | --- | --- |
| Sit | level 3 | shipped, `ENDS.sit` |
| Break it | level 3 | shipped, `ENDS.smash` |
| Cut the rope | level 7 | shipped, `CL.end`, moved from level 3 |
| Take the rope | level 7 | new, in the level file |
| Let her ring | level 7 | new, in the level file |

Whoever has already finished the game saw an ending that is still true. Their save was cleared at the time, so nothing has to be converted.

### What is remembered

| Choice | Set in | Comes back in |
| --- | --- | --- |
| `mercy` (penitent) | 1 | 1 (seraph), 6 (his mother), 7 (rope), end text |
| `cell` (anchoress) | 2 | 2 (saint), end text |
| `told.chair` | 3 | end text |
| `told.letter` | 4 | 7 (ringer), end text |
| `told.line` | 5 | end text |
| `told.doors`, `told.key` | 6 | end text |
| `told.altars` | 7 | 7 (sun) |

### Voice

Plain words, short sentences, dry. No capital letters for importance. Nobody explains the theme. "Compline" stays the name of the hour.

## Controls (new parts marked)

| Action | Keys | Touch | Gamepad (new) |
| --- | --- | --- | --- |
| Walk | WASD, arrows | drag left half | left stick |
| Turn | right-drag | drag right half | right stick |
| Strike | J, click | red button | A or right trigger |
| Rites | Q, E | two buttons | X, Y |
| Dash | Space, Shift | button | B |
| Act | F, Enter | prompt | right shoulder |
| Pause | Esc, P | button | Start |

Gamepad aims like J: at the nearest. In dialogs the D-pad moves and A chooses. New setting "Left hand" mirrors the touch controls.

## Screen (new parts marked)

- As shipped: life, malice, experience, level, objective, sins, boss bar, prompt, damage numbers.
- New: sins show pips, 1 to 3, and glow when mortal. A lantern icon when one is held. Three horns in level 6. A list of gifts, vows and choices so far in the pause menu.
- Pause menu (new): Go on, Settings, Lower the difficulty, Leave.
- Settings (new), saved for all characters in `nonserviam.settings`: music volume, effects volume, shake on or off, brighter warnings, larger text, left hand, picture (automatic, sharp, fast).

## Sound

All synthesised, as now. Each act has eight chords of five notes; the level files give the new ones. Music and effects get their own gain nodes. New effects are listed per level. No recorded audio: it keeps the download small and needs no licences.

## Accessibility

- Shipped: reduced motion lowers shake and flash; pause at any time; labels on buttons.
- New: "brighter warnings" draws rings and lanes in white with a dark edge, 1.5 x as strong. "Larger text" is 120%. Every timed warning has a sound as well as a mark. Vespers for whoever wants the story. No text disappears before it can be read: `say` stays 3.4 s, or what is asked, but never less than 1 s plus 1 s for each 15 letters.
- Text contrast at least 4.5 to 1 on the panel colours.

## Left out on purpose

| Not doing | Why |
| --- | --- |
| Items, shops, crafting | needs screens a phone has no room for; gifts do the job |
| Online play, accounts | must work offline |
| Random levels | each place has one built idea |
| Recorded voices, motion capture | size, licences; the procedural style holds |
| Other languages | not until the text is final; all text already sits in tables |
| Jumping, stairs you walk | the world is flat in code; changes of height are cuts |
