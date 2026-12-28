# Nonserviam: engineering

What the code needs before or alongside the new levels. Plain scripts, no bundler, nothing from other sites.

## Bugs to fix first

**All fixed in phase 0**, each with a test. The line numbers are from before.

Found by reading and, where noted, by running the game.

| Nr | Where | What | Fix |
| --- | --- | --- | --- |
| B1 | `game.js:355`, `die` | If the player dies and a servant or a rite then kills the boss, the revival timer sets the mode from `won` back to `play`. After the ending the cleared save is then written again. Reproduced in Act III | In the timer, if `G.mode !== 'dead'` only restore the body and return. In `finish`, set `G.over = true`; `save` returns if it is set; `reset` clears it |
| B2 | `game.js:367`, `save` | `G.falls` is not saved. Closing the game undoes the easing of a boss after three deaths. Reproduced | Save `falls`, default 0. Restore it. `descend` already clears it |
| B3 | `game.js:443`, `visuals` | `e.rise` grows only while the enemy is drawn. A buried enemy woken behind the camera stays frozen. Reproduced. `CLAUDE.md` says game logic is in `update` | Advance `e.rise` in `update`, for every entity that has it |
| B4 | `justfile:11`, `check` | The loop returns the result of the last file only, so a syntax error in `art.js` passes | `for f in *.js; do node --check "$f" || exit 1; done` |
| B5 | `game.js:371`, `load` | Every `KEEP` field must be a number in the save. Adding one to `KEEP`, as `CLAUDE.md` advises, would throw away every existing save | See T4: fill defaults before the check |

Text that no longer matched, corrected in phase 0: `README.md:31` says that a fight with "the seraph" starts over; it is any boss. `index.html:4` and `manifest.json:4` describe only the cathedral. `CLAUDE.md` says that tuning lives at the top of `game.js`; the rites, the bosses' attacks, the level curve and the sun's damage are written inside functions.

## T1. Act registry

Today each act is written by name into `inRoom`, `spawn`, `usable`, `update`, `visuals`, `objective`, `save`, `load`, `restore`, `reset`, `setAct`, `descend` and `die`. Four more that way would not be manageable.

- `world.js` declares `const ACT = {}` beside `ROOMS`, and `OBST = {}` once an act needs it (T2).
- Each act file adds `ACT[n] = { ... }`. It is loaded before `game.js`.
- `game.js` builds one object `A` with what acts need and passes it in:
  `A = { G, W, get P, say, dialog, spawn, hurt, kill, after, emit, mark, slash, burst, stain, sfx, tone, hiss, pillar, blaze, shoot, near, foes, dist, ang, wrap, move, step, inRoom, inLine, gainXP, guard, camSnap, descend, toll }`.
- `window.__c` gets `A` too, for tests.

| Field of `ACT[n]` | Called from | Does |
| --- | --- | --- |
| `group` | `setAct` | name of the group in `W` to show |
| `build(W, kit)` | T2 | builds geometry, lights, obstacles |
| `look` | `visuals` | `{ moon, moonI, moonAt, hemi, hemiI, fog, fogD, lightK, mist, sin }` |
| `chords` | `music` | eight arrays of five numbers |
| `locked(room)` | `inRoom` | true if that room is shut now |
| `enter(A)` | `play`, `descend` | first lines, start state |
| `objective(A)` | `objective` | `[text, target or null]` |
| `usable(A)` | `usable` | the prompt, or null |
| `update(A, dt)` | `update` | the level's rule |
| `visuals(A, dt, t)` | `visuals` | the level's moving parts |
| `boss: { type: fn }` | `think` | one function per boss type, `(A, e, dt, sl)` |
| `died(A)` | the timer in `die` | what a death resets |
| `save(A)` | `save` | a plain object, stored in `st[n]` |
| `restore(A, s)` | `restore` | `s` may be `{}`; must give a playable start |
| `reset(A)` | `reset` | back to the untouched level |

Move Acts I to III first, with no change in play. The five test scripts are the proof. `ROOMS`, `PACKS`, `BOSS`, `DOORS`, `ACTS` and `FOE` stay where they are; new acts append from their own data. `PACKS` is only ever appended to, in the order 4, 5, 6, 7.

`ACT` files cannot see `P` or `spawn` directly: those live in the block of `game.js`. That is why `A` exists. `FOE`, `PACKS`, `BOSS`, `ACTS` and `DOORS` are inside that block today. Move them to a new `data.js`, loaded before `world.js`, so that act files can add to them. The functions in `BOSS` use `W` and `P`: change them to take `A`.

**Built (1.2, 1.3):** `ACT` in `world.js`, with Act I in `ACT[1]` below its geometry; `A` in `game.js`, also on `window.__c`. Act II's is in `crypt.js`, Act III's in `heaven.js` (1.3). Differences from the plan: `locked` takes `(A, room)`; `group` is a list; `look` has colours as `[from, to, how far]` turned by `G.sin`, and entries may be functions of `(A, f)`, `f` being where the player is; `woke(A, boss)` is called when the boss appears; what the first three acts save goes straight into the save, not into `st`, so that old saves stay valid; `enter` gets the save as its second argument and is called by `play` and `descend`. `sounds(A, s, d)` adds to the music between bosses; `end(A)` is what the last act shows when its boss is dead; `look.mist` shows the ground mist. `A` also has `finish`, `cam` and `calm`. `build(W, kit)` and `init(W)` came with 1.4 (T2).

**Built (1.1):** `data.js` holds those five and `CL`, `CHORUS`, `FOUNDERS`, `GIFTS`, `VOICES`, `ENDS`, `BOONS`, `SINS`. `BOSS` takes `A`.

Load order afterwards: three, art, rig, data, world, crypt, heaven, archive, pit, village, prime, game.

**In the level files the data block is written for that arrangement.** `W` in `open: () => W...` and `p` in `at: p => ...` are as in the code today; when `BOSS` takes `A`, write `open: A => A.W...`.

## T2. Build an act when it is needed

**Built (1.4).** `buildWorld` makes the church and, for every act with a `build`, an empty group (`W.crypt`). `W.raise(n)` fills it, `W.raze(n)` empties it and frees what is not shared; `ready(n)` in `game.js` raises and compiles, and `setAct(n)` does both, so an act is there whenever it is live. `win` calls `ready` 3 s after a boss dies. Each act has its own `W.own[n]` with `lights` and `obst`; `W.lights` and `W.obst` are the live act's, so there is no `act` field. A new act's `build` passes its table `OBST[n]` to `ob`; `const OBST = {}` goes beside `ACT` with the first act that has one. What must outlast the stone (`W.coffins`, `W.hymns`, `W.bridge`) is made by `ACT[n].init(W)`; all a `build` puts on `W` is removed by `raze`. A return to the title also throws the act away. On the test machine the title comes after 0.96 s instead of 1.11 s, and an act takes about 0.1 s to build; not measured on a phone. One picture changed: chandelier flames in front of the far rose window are no longer painted over by it. An act that uses the church again (Act VII) must have the church's `own[1]` as its lights and obstacles, which `setAct` does not do yet.

Before, `buildWorld` built all acts before the title appeared. Seven would make every start slow and hold memory on phones for nothing.

- Build Act I's church at start: the title needs it.
- Build another act on `play` with a save in it, or when a boss dies. The 4.2 s before the door dialog hide it. Call `R.compile(scene, cam)` after it.
- When a new act is entered, dispose of the one before it (geometry, own materials, own textures), except the church, which Act VII uses. Shared `pbr` textures stay.
- `W.flames` becomes one `Points` object per act.
- `W.lights` and `W.obst` get an `act` field, and only the live act's are searched. This also makes `move` cheaper.
- `seed` is set at the top of each build, as now, so an act looks the same whenever it is built.
- `reset` must rebuild nothing: it returns to the title with the church.

## T3. Shared additions in `game.js`

| Piece | Notes |
| --- | --- |
| `RANK` and `home` | replaces the list of names in `spawn`. Same results for Acts I to III: test it for each shipped enemy |
| `CAP` | `{ crit: .75, leech: .25, ward: .4, cdr: .4 }`, applied where the value is used |
| `NEED(l, need)` | the new curve; `l < 10 ? Math.round(need * 1.32 + 10) : need + 120` |
| `MORTAL`, `VOWS`, `TIPS`, `DIFF`, `MORNING` | tables beside `SINS` |
| `blaze(x, z, r, t, o)` | zone kind: `{ foe: 45, me: 14, tick: .5 }`. Counts as a rite, so a buried or risen enemy killed by it stays down |
| `toll()` | finds downed `tolls` enemies within 40 m and sets `down = .01` |
| `fill` | merges a fourth value of a pack entry into the enemy, as `FOUNDERS` already does |
| `kill` | a boss with `xp` pays before `win()` |
| Ring zone | takes `dmg`, default 34 |
| Rites, level curve, gaze damage | move the plain numbers into tables at the top; no change in value |

**Built (1.5):** `rank(home, act)` with `RANK` in `data.js`, `home`, `blaze`, `toll` with `tolls`, `paper`, and the fourth value of a pack entry; `test/rules.py` covers them. `blaze(x, z, r, t, { foe: 0 })` hurts only the player, `{ me: 0 }` only enemies; servants are left alone. A cantor's song also gets up one who waits for the bell (`rouse`). Not built then: the higher ranks of servants from Act IV (DESIGN, Servants), which come with Act IV, and the other rows of the table, which come with the task that needs them.

**Built (2.1):** `CAP`, `NEED` and `MORTAL` in `data.js`; `mortal(k)`, `cost(i)`, `wait(i)` and `fury()` in `game.js`. Bats do not count as strikes for Wrath; Osric's bolts count when they hit. A servant already standing keeps its time when Lust becomes mortal. `test/growth.py` covers them.

**Built (2.2):** `DIFF` in `data.js`, from the easiest; `G.diff`; `tough(e)`, `nights()`, `darkness()`, `ease(to)` and `night()` in `game.js`. The damage counts for everything that hurts the player or a servant, the sun and flat attacks too. It can be changed both ways during a night, and each enemy keeps its share of life. A save without `diff`, or with a name the game does not know, is Compline. `test/night.py` covers it.

**Built (7.2, 7.3):** Tenebrae in `DIFF`, `PENANCE` and `ENDINGS` in `data.js`; `dark()`, `penance()`, `candles()` and `seenBy()` in `game.js`. Any ending of the last act, as anyone, opens Tenebrae and the penances for all three characters; the closing words say so the first time. Haste is applied in `spawn` (`spd` and `wind`), so the attacks of bosses that keep their own time are not shorter, only their steps are quicker. A penance cannot be put down again before the night is over. The record has a fourth field, `red`: endings reached with all three.

## T4. Saves

`SAVE_V` stays 1. Every old save must still load.

| Field | Default if missing | From |
| --- | --- | --- |
| `falls` | 0 | B2, built |
| `told` | `{}` | all new choices, by name |
| `vows` | `[0, 0]` | vows |
| `diff` | `'compline'` | difficulty |
| `took` | `[]` | gifts taken, as `'boon.1.0'`: table, place, choice; built. A night from before it lists only its choices |
| `pen` | `[]` | penances |
| `chair` | 0 | 1 while the chair dialog waits |
| `st` | `{}` | one object per new act, from `ACT[n].save` |
| `time` | 0 | seconds played, for the record |

- Built in phase 0: `falls`, `KEEP_DEF`, `test/saves/`.
- `KEEP` gets a companion `KEEP_DEF = {}`. `load` does `s.p = { ...KEEP_DEF, ...s.p }` before it checks. A later stat gets its default there.
- `load` accepts any `act` for which `ACTS` has an entry. If the game is ever older than the save (an update rolled back), the save is ignored, not deleted. Keep it so.
- The old fields `open`, `hymns`, `cell`, `snuffed`, `inside` stay as they are. Do not move them into `st`.
- In Act VII `W.altars` is lit again. There `save` must write `snuffed: [0, 1, 2]` as before, and the morning answers go to `told.altars`.
- `st[4] = { falls: [ids burnt], drifts: [ids burnt], boss: 0 }`. `st[5] = { ride: 0 | 1 }`; a ride in progress is stored as 0. `st[6] = { alarm, mobs: n sent }`. `st[7] = { stroke, tower: 0 | 1 }`.
- Living mob members and waves are not saved. They are gone after a reload.
- The chair: `win` in Act III sets `G.chair = 1`, clears `G.dirty` handling as for `G.next`, and saves. `save` also runs when `G.chair` is set. `play` with `chair: 1` starts at (0, -396), spawns nobody, and opens the dialog.
- Not per character: `nonserviam.settings` `{ v, music, sfx, shake, bright, large, left, picture, god, tips: [] }` and `nonserviam.record` `{ v, seen: { fallen: [], ... }, best: {} }`. Each has its own version and falls back to defaults if it cannot be read.

- Built later: `nonserviam.kept.<id>`, a save the player makes, and `nonserviam.start.<id>`, the start of the live act. Same shape, same `SAVE_V`. `kept` also holds `from`, the `start` that belongs to it. A start whose act is not the live one is not offered. Tested in `test/keep.py`.

Test with real old saves: keep three files in `test/saves/`, written by today's game in Acts I, II and III, and load them in `pwa.py saves`.

## T5. Ends of acts

`win` today looks for `BOSS[G.act + 1]`. New order:

1. Act III: chair dialog.
2. Else, if `BOSS[next]` exists: the door, as now.
3. Else, Act VII: "Last words".
4. Else (the next act is not built yet): `finish('back')`, which shows `CL.end`. This keeps every phase shippable.

**Built (3.1):** `win` starts what an act's `won` asks for, then shows its `end` if it has one, else the door (`door`), else `finish('back')`. `G.chair` is saved beside the hymns; `onward(k)` leaves the chair and notes `told.chair`. The save goes with "Rise again", or at once when no further act exists.

**Built (3.2 to 3.6):** `archive.js`; `told`, `st` and `vows` in the save; servants grow by `RANK` from Act IV on (`aid`); a boss with `xp` pays. Differences from the level file: there is one floor under the whole act, because the camera sees through the shelves behind the player; lamps in the middle of the registry hang higher, out of the boss's face; a folio's blow falls at .62 of its attack, not .5, or it would miss who stands still; a proctor counts as a way to a lantern only on the player's side of the fall (rule 7), or one behind the paper would leave the player stuck; a captain counts as two servants. The act has 42k triangles, not 25k, but the most seen in a frame at 390x780 is 290k of the 480k allowed.

**Built (4.1 to 4.6):** `pit.js`. Differences from the level file: `OBST` is called `IRON` there. The line stands nearer the middle (7 m, not 14) and the unlocked gate beside the way north, or neither would be in the picture on a phone held upright; three enemies of that pack moved in with them. The deck burns only while the barge moves. No mist, which is blue, and the light comes from the south, or everybody is a black shape before the fire. The bellows are the warning of the lanes itself (`sfx('breath')`), so that what is heard cannot drift from what is seen. Lanes also hurt servants, for 40. The most seen in a frame at 390x780 is 254k triangles, on the barge.

## T6. Tests

| Piece | What |
| --- | --- |
| `test/lib.py` | built: the server, browser start, `ok`, and the page helpers `pick`, `title`, `clear`, `foes`, `go`, `settle`, `until`, `bare`. `Game(..., still=True)` draws no frames, which makes a test of the rules several times faster |
| `test/act4.py` to `act7.py` | one per new level; the criteria are in the level files |
| `test/bot.js` | a table `ROUTE[act]` of waypoints and rules replaces the one long expression; Acts IV to VII added from the level files. The table is built: rules `[when, where]`, `see` for what they need to know, `must` for what goes before a fight |
| Seeds | `?seed=n` replaces `Math.random` with a small generator, so a failing bot run can be repeated. Built; `play.py` prints its seed and takes it as an argument |
| `test/balance.py` | runs the bot 5 times per character and prints per act: time, deaths, boss time, level, `max`, `pow`, `crit`. Not a pass or fail test. Built; the same code gives the same table |
| `test/data.py` | checks the tables: rooms connect, enemies stand in rooms and not in obstacles, every type exists, `PACKS` of shipped acts unchanged (a stored hash). Built. An enemy may stand up to 25 cm inside an obstacle, because the first step frees it; one zealot in the nave does |
| `test/growth.py` | the level curve, each cap, each mortal sin against the same sin taken twice, what the choice offers, the pips. Built |
| `test/keep.py` | the player's own save, loading it, starting an act or the night again. Built |
| `test/god.py` | god mode, its switch, going to any act, and that it leaves real saves alone. Built |
| `test/night.py` | the difficulties: life and damage in every act, the choice at the title, lowering, saves. Built |
| `test/settings.py` | each setting does what it says, is kept, survives bad values; the list of the night so far. Built |
| `test/pad.py` | a gamepad through the title, the game, every kind of dialog and the settings; the left hand. Built |
| `test/act4.py` | the archive: falls, lanterns, fire, creatures, the vows of the first rites, the letter, the Recorder, saves. Built |
| `test/act5.py` | the furnace: lanes, chained enemies, the hook, the cinders, the ride, the line, the Stoker, saves. Built |
| `test/act6.py` | the village: horns, the alarm and who comes, the gate, the five doors, the hunter's line, the vigil, the second vows, saves. Built |
| `test/act7.py` | the morning: strokes, those who wait for them, the ray, the sun, the altars, the stair, Old Mercy, all nine endings and the record, saves. Built |
| `test/access.py words\|sound` | contrast on the panels and over the brightest scenes, how long words stay, names and values for a screen reader, focus, a sound before every blow of a boss. Built |
| `test/pwa.py last` | updates from the version before this one with a night of each character in progress, then plays on offline. Built |
| `test/tips.py` | each teaching line: when, in which words, once. Built |
| Bot limit | 1,500 s of game time today for three acts; raise to 4,000 |
| CI | in `pages.yml` add each new script to the matrix. Split `play.py` by `character` and `from act`, so that no job plays all seven acts |

`tools/build_site.py` ships every `*.js` in the root, so new act files need no change there. `test/` is not shipped.

## T7. Group boss

`G.boss` for Act VI is a plain object, not an entity:

`{ type: 'vigil', group: [e, e, e], get hp() { sum of living }, get max() { sum of all }, get x() / get z() { mean of the living }, dead: false, ph3 }`.

- `bossIn`: if `B.group` exists, spawn each member and build this object. Scale each member's life by `falls` and `diff`.
- `hurt`: treat `e.member` like `e.boss` during the intro.
- `kill`: if `e.member` and all members are dead, set `dead`, pay `B.xp`, call `win()`.
- `die` removes members by place already.
- Check every use of `G.boss` that expects an entity: `live` in `mirror`, `cross`, `gazing`, `win`, the camera.

**Built (5.1 to 5.6):** `village.js`, and `band` in `game.js` for the group boss. Differences from the plan and the level file: `OBST` is `THINGS` there; the alarm is `W.alarm`, and whether the gate is open is not kept but asked (`hillOpen`: the key, or the third alarm). The houses stand against the edge of the rooms, field walls fill the rest. A crowd finds its way round corners (`way`), and nobody appears within 12 m. Which door gave what is kept in `G.told.doors`, and for the pause menu in `G.took`. Knocking also sets the place of return. The cross that Petru plants shelters those near the spot, not near him. With all three of the vigil alive they take turns, 5 s each, at holding back. The moon stands in the south-east, not the north, or every face is black; hunters keep 11 m away. The most seen in a frame at 390x780 is 246k triangles; the village itself has 45k.

**Built (6.1 to 6.6):** `prime.js`. Differences from the plan and the level file: `OBST` is `POSTS`; the last pack has `altar: 13`, so that `guard` also watches the stair. The ringer is not an enemy who cannot be hurt but a figure of the belfry (`W.ringer`), so nothing can aim at her. While Old Mercy lives in her last third the boss music gives way to the drum (`hush`). Closing the game after her death comes back to the ringer, as with the chair. The record is written for every ending, also those of Act III; the shortest time counts only for a whole night. Its candles on the title screen are 7.3. CI is not split: the bot plays all seven acts in about 15 s. The most seen in a frame at 390x780 is 499k triangles, in the graveyard; the belfry has 234k.

## T8. Input, sound, settings

- Gamepad: poll `navigator.getGamepads()` at the top of `update` and in dialogs; write to the same `inp` fields.
- Sound: `bus` splits into `musicBus` and `sfxBus`. `music` uses the first, `sfx` the second.
- Settings dialog: own markup in `index.html`, opened from the title and from pause.

**Built (2.3):** `SET`, `settings()`, `settled()`, `change(k, v)`, `picture()` and `soFar()` in `game.js`, `#set` in `index.html`, `PICTURE`, `GOT` and `CHOSE` in `data.js`. The buses are `chan.music` and `chan.sfx`, each with a dry way and one to the hall; dripping water in Act II counts as music. The volumes run from 0 to 10, 10 is as loud as before, and they act squared. A value that cannot be read falls back alone. Shaking starts off where the device asks for less motion. Picture: sharp never gives up quality. Larger text leaves the title as it is on screens under 520 px high. The mute button is not kept, as before. Vows join the list when they are built. `test/settings.py` covers it; the sounds are measured there, nobody has listened to them.

**Built (2.4):** `by`, `hints()`, `gamepad(dt)` and `menu(...)` in `game.js`. It is polled in `tick`, not in `update`, which does not run while a dialog is open. All pads count as one; one without the `standard` mapping is ignored, since its buttons are not known. B and Start go back where Esc does and never answer a choice. A held strike button must be let go after a dialog. PlayStation pads show their own signs. Pulling the pad out pauses. Some browsers allow sound only after a key or a touch, so the next one wakes it. Left hand mirrors the four buttons and the half of the screen for the stick; pause and sound stay. `test/pad.py` covers both with a made-up pad; no real one has been tried.

**Built (2.5):** `TIPS` in `data.js`, `teach()` in `game.js`, asked in `update`; `tips` in the settings. A line names only the button of what the player holds, not all of them. It waits until other words are gone, so in a crowd the three come one after the other. They are said in whichever act they first fit, so someone who continues an old night also hears each once. `test/tips.py` covers them.

**Built (map and camera):** `map.js`, `#map`, `#mini` and `#iso`. The small map is drawn ten times a second and the way to the goal is worked out about three times a second; while the open map covers the screen the scene is not drawn. The view from above stands more than twice as far off with a narrower lens and half the fog. It is a perspective view, not a true isometric one. Not yet measured on a real phone. `test/map.py` covers it.

## T9. Performance

Known, at 390x780 with shadows: graveyard about 660k triangles a frame, nave about 700k, Act II 380k to 560k, Act III 130k to 240k.

Measured on one real phone (2026-12-23, Mali-G715, 411x857 at 2.625, drawn at 616x1285), in the seraph fight only: 57 fps, median frame 16.6 ms, slowest 1% 16.8 ms, script 7.0 ms, 200 draw calls, 381k triangles. Quality had not been lowered. The graveyard, the nave, Acts II and III, and weaker phones are still unmeasured. This one measurement showed nothing to fix (2.6), so the list under the table has not been started.

Fixed after the first play on a phone, each with a test in `test/ui.py`: quality is now lowered below 5 fps too (`pace`); a boss's name no longer touches its life bar; the page asks for the area under the camera cutout, with the HUD kept clear of it. The cutout is tested only in an emulated phone so far.

| Rule | Value |
| --- | --- |
| New level | at most the budget in its file |
| Creature | near 15k triangles; the angel is 20k and the player characters more, so at most 2 angels at once in the nave |
| Lights | the pool stays at 5 on touch, 7 elsewhere |
| Picture setting | "sharp" holds the scale at its start; "fast" starts with occlusion off and scale 1 |
| Recovery | after 20 s of play without a break at 53 fps or more, out of a fight, the loop takes back one step, and later the next, until one has to be given up again; then it stays there for the rest of the act. So one slow moment does not blur the whole game. Built (2.6). The first plan, 14 ms a frame, could never happen on a 60 Hz screen, where the best is 16.7 |

**To measure a whole night (8.1):** open the game with `?perf=new`, then play with `?perf` in the address. The last lines give for each act the median frame, the slowest 1%, the most triangles, and what the picture was lowered to, if it was. They are kept over a reload, so one picture of the screen at the end holds all seven acts.

**Built (8.2):** `warn` in `sfx`, played whenever a boss begins an attack and for the slams, hooks, shots, rays and fuses of others; `veil()` makes what lies behind a dialog inert; `bar()` tells a bar's value. Words said over the scene have a dark ground, since the sky of Acts III and VII is bright.

If the phone measurement shows trouble, do in this order: distant creatures cast no shadow; statues leave the shadow pass; a thinner body for enemies from `tools/models.py` (a second, smaller set of `kinds`); fewer grass blades.

## T10. Files a new act touches

1. `<name>.js`: build and `ACT[n]`.
2. `data.js`: `FOE`, `PACKS`, `BOSS`, `DOORS`, `ACTS`.
3. `rig.js`: gear.
4. `index.html`: script tag.
5. `test/bot.js`, `test/act<n>.py`, `pages.yml`.
6. `README.md`, `CLAUDE.md`, `credits.txt` if a source was added.
