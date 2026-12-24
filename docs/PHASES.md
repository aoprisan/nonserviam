# Nonserviam: phases

In order. Each task fits one building session. Every phase ends with a game that can be published. No dates: none are known.

Phases 0 to 6 are built, and 7.2 and 7.3 of phase 7. Of phase 8, 8.2 to 8.4 are built. Left are 7.1 and 8.1, which need the owner and a phone.

## Phase 0: Solid ground

**Goal:** the shipped game has no known bugs and has been seen on a real phone.

| Task | What | Reference |
| --- | --- | --- |
| 0.1 | Fix B1 to B4, each with a test that fails first | TECH, Bugs |
| 0.2 | `KEEP_DEF` in `load` (B5), and three old saves in `test/saves/` | TECH, T4 |
| 0.3 | `test/lib.py`; move the five scripts onto it | TECH, T6 |
| 0.4 | `?seed=`, `test/balance.py`; keep its first table in the pull request | TECH, T6 |
| 0.5 | Correct the texts that no longer match | TECH, Bugs |

- Depends on: nothing.
- Done when: all tests pass; `just check` fails on a broken file; old saves load.
- Risk: B1 touches the end of the game. Test the ending with the player dead.
- **Owner:** play Acts I to III on your phone with `?perf` and send the screenshot. Say which character you played and where you died.

**Built.** First table of `test/balance.py`, for comparison (the bot, seeds 1 to 5; deaths are the total of five runs):

| Character | Act | time s | deaths | boss s | level | life | pow | crit |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| fallen | 1 | 147 | 9 | 79 | 7 | 228 | 1.54 | 0.2 |
| fallen | 2 | 182 | 6 | 79 | 9 | 314 | 2 | 0.42 |
| fallen | 3 | 224 | 15 | 103 | 11 | 398 | 2.65 | 0.49 |
| strigoi | 1 | 89 | 1 | 39 | 7 | 188 | 1.66 | 0.3 |
| strigoi | 2 | 124 | 0 | 46 | 9 | 266 | 2.06 | 0.44 |
| strigoi | 3 | 149 | 0 | 54 | 11 | 322 | 2.86 | 0.45 |
| apostate | 1 | 134 | 6 | 47 | 7 | 186 | 1.62 | 0.3 |
| apostate | 2 | 159 | 0 | 51 | 10 | 264 | 2.16 | 0.34 |
| apostate | 3 | 231 | 11 | 109 | 12 | 288 | 2.65 | 0.49 |

**First human result:** the owner played Lady Ruxandra on a phone and died twice to the seraph. The bot died once in five runs in all of Act I with her, so the bot is not a measure of how hard she is for a person. Use this when tuning in phase 7. Still open from the owner: `?perf` from Acts II and III.

## Phase 1: Room for seven acts

**Goal:** the same game, built so that an act is one file.

| Task | What | Reference |
| --- | --- | --- |
| 1.1 | `data.js`; tables moved, values unchanged. Built | T1 |
| 1.2 | `ACT` registry and `A`; move Act I. Built | T1 |
| 1.3 | Move Acts II and III. Built | T1 |
| 1.4 | Build acts when needed; dispose of old ones. Built | T2 |
| 1.5 | `RANK`, `home`, `blaze`, `toll`, fourth pack value. Built | T3 |
| 1.6 | `test/data.py`; bot routes as a table. Built | T6 |

- Depends on: phase 0.
- Done when: all tests pass without a change to what they expect; `game.js` names no room of Acts I to III; the title appears no later than before.
- Risk: the largest change to working code. One act per session; never together with new content.
- **Owner:** play ten minutes. Nothing should feel different.

## Phase 2: Growth and comfort

**Goal:** the systems that the second half needs, useful in the first half already.

| Task | What | Reference |
| --- | --- | --- |
| 2.1 | Caps, the level curve, mortal sins, pips. Built | DESIGN, Combat, Growth |
| 2.2 | Difficulty: Vespers and Compline. Built | DESIGN, Difficulty |
| 2.3 | Settings, two volumes, pause menu. Built | DESIGN, Screen; T8 |
| 2.4 | Gamepad, left hand. Built | DESIGN, Controls |
| 2.5 | Teaching lines. Built | level 1 |
| 2.6 | Quality can rise again. Built. The one phone measurement so far showed nothing to fix; more are needed | T9 |

- Depends on: phase 1 for 2.1; the rest only on phase 0.
- Done when: `test/settings.py`, `test/pad.py` and `test/tips.py` cover each setting, the gamepad, and each teaching line; `test/balance.py` shows no character with more deaths than in phase 0.
- Risk: mortal sins may be too strong. The balance table shows it.
- 2.1, measured with the bot, which picks its sins at random (deaths over seeds 1 to 10, before and after): fallen 56 and 43, strigoi 2 and 1, apostate 27 and 50. Over 40 other seeds the apostate had 3.2 deaths a night before and 4.0 after, with an error of about 0.9 on the difference, so no change is shown either way. Fights with the last boss are at most 13 s shorter for the first two. The bot never builds around one sin, so this does not show whether that is too strong.
- 2.2, measured the same way: Compline gives the same table as before the change, to the last digit. On Vespers the deaths over seeds 1 to 10 are fallen 18 (Compline 43), strigoi 0 (1), apostate 14 (50).
- **Owner:** try to build around one sin. Is the third one worth waiting for?

## Phase 3: Level 4, The Unanswered

**Goal:** the game goes on after the chair.

| Task | What |
| --- | --- |
| 3.1 | The chair: three ways on, save field `chair` (level 3, Changes). Built |
| 3.2 | `archive.js`: rooms, shelves, light, sound. Built |
| 3.3 | Lantern, falls, drifts, blaze, carrel. Built |
| 3.4 | Scribe, folio, proctor: gear, `pagesRig`, `volley`. Built |
| 3.5 | The Recorder. Built |
| 3.6 | Bot route; `test/act4.py`. Built. The vow for rite 1 |

- Depends on: phases 1 and 2.1.
- Done when: the criteria in `levels/04-unanswered.md`.
- Risk: the lantern may feel like an errand. If so, shorten the walk before changing the rule.
- Measured with the bot (seeds 1 to 10, Compline): one death in Act IV in 30 nights, in 80 to 100 s for the act and 30 to 40 s for the Recorder. For each minute with him the player loses 0.9 to 1.8 lives' worth of damage; with the double it is 2.7 to 3.2, with the saint 1.8 to 2.3. So he may be too weak for a fourth boss. The numbers are the ones from the plan, unchanged; tune them after a person has played.
- **Owner:** play from the chair on. Is it clear, without being told, that paper burns?

## Phase 4: Level 5, The Furnace

| Task | What |
| --- | --- |
| 4.1 | `pit.js`: rooms, lanes, light, sound. Built |
| 4.2 | `breath` on the terrace. Built |
| 4.3 | The ride. Built |
| 4.4 | Penitents, jailer, cinder: gear, `link`, `hook`, `fuse`. Built |
| 4.5 | The line and its choice. Built |
| 4.6 | The Stoker; bot route; `test/act5.py`. Built |

- **Goal:** a level with a beat.
- Depends on: phase 3 (`blaze`, chapter order).
- Done when: the criteria in `levels/05-furnace.md`.
- Risk: the ride is the most unusual piece. Build 4.3 with plain boxes first and play it.
- Measured with the bot (seeds 1 to 10, Compline): two deaths in Act V in 30 nights, both as the Fallen; 140 to 155 s for the act, 70 of them the ride, and 30 to 45 s for the Stoker. For each minute with him the player loses 1.2 to 2 lives' worth of damage (the double: 2.7 to 3.2). The bot steps off the grates in time and does not know that a cinder opens him. The numbers are the plan's, unchanged.
- **Owner:** play it with the sound off, then on. Can you feel the beat both ways?

## Phase 5: Level 6, The Village

| Task | What |
| --- | --- |
| 5.1 | `village.js`: rooms, houses, light, sound. Built |
| 5.2 | Alarm, mobs, the gate. Built |
| 5.3 | Villager, hunter, crier: gear, `call`, `aimed`. Built |
| 5.4 | Five doors and the four texts of the mother. Built |
| 5.5 | Group boss, the vigil. Built |
| 5.6 | Vow for rite 2; bot routes, quiet and loud; `test/act6.py`. Built |

- **Goal:** a place with people in it, and two ways through.
- Depends on: phase 4.
- Done when: the criteria in `levels/06-village.md`.
- Risk: open ground is the hardest view to keep cheap. Measure after 5.1.
- Measured with the bot (seeds 1 to 10, Compline): about 85 s from the well to the last blow (80 to 87), the vigil 25 to 34 s, no deaths in the middle run.
- **Owner:** go through once quietly and once loudly. Read the five doors aloud: is it the right voice?

## Phase 6: Level 7, Morning

| Task | What |
| --- | --- |
| 6.1 | The church by day: sky, light, sun bands. Built |
| 6.2 | The risen, `tolls`, the strokes, the monstrance. Built |
| 6.3 | Three altars again, the stair, the belfry. Built |
| 6.4 | Old Mercy. Built |
| 6.5 | Last words, six new endings, end lines, the record. Built |
| 6.6 | Bot from Act I to VII; `test/act7.py`; CI split. Built |

- **Goal:** the whole game, from Compline to Prime.
- Depends on: phase 5.
- Done when: the criteria in `levels/07-morning.md`.
- Risk: the nave is already the most expensive view. Check the budget after 6.1.
- Measured with the bot (seeds 1 to 10, Compline): 75 to 105 s for the act, Old Mercy 27 to 42 s, no deaths in the middle run. Life lost against her is a third or less of what the same bot loses against the last boss of Act III, so she is probably too easy (7.1).
- **Owner:** play the whole night once, without stopping. Which level was too long?

## Phase 7: Balance and replay

| Task | What |
| --- | --- |
| 7.1 | Tune from the owner's notes and `test/balance.py`, tables only. First pass built (`WEIGHT` in `data.js`); the rest waits for the owner's notes and their number of tries |
| 7.2 | Tenebrae and the three penances. Built |
| 7.3 | Candles on the title screen; the list of gifts in the pause menu (built with 2.3). Built |

- **Goal:** fair for a person, not for a bot; worth a second night.
- Depends on: phase 6.
- Done when: the owner has finished with each character on Compline; no boss needs more than the tries the owner calls fair; every ending can be reached and is recorded.
- Risk: only one person's play. Ask two or three others to play and write down where they die.
- First pass of 7.1: `WEIGHT` makes Acts IV to VII hit harder and last longer; Acts I to III are untouched. Provisional aim: about three tries at a boss, from the owner's two deaths to the seraph. The bot, seeds 1 to 5, Compline; lives lost per minute against the boss, before (seeds 1 to 4) and after:

  | Act | Fallen | Strigoi | Apostate |
  | --- | --- | --- | --- |
  | I, unchanged | 2.4 | 2.1 | 2.4 |
  | III, unchanged | 3.2 | 3.6 | 2.8 |
  | IV | 1.8, now 3.0 | 1.3, now 1.8 | 0.9, now 1.4 |
  | V | 2.2, now 2.9 | 1.4, now 1.4 | 2.4, now 2.1 |
  | VI | 1.6, now 3.0 | 1.3, now 2.6 | 0.8, now 2.0 |
  | VII | 1.0, now 2.5 | 0.7, now 1.9 | 0.3, now 1.2 |

  In Acts V to VII it still dies only once or not at all in five nights. The Apostate, who keeps away, has it easiest against the bell.
- Known before tuning, from the bot (`balance.py 10`): the seraph and the double cost it the most lives, and from Act IV on it hardly dies. With Tenebrae and all three penances its Fallen may need over twenty tries at one boss.
- **Owner:** give a number of tries per boss that feels right. That number is the target.

## Phase 8: Release

| Task | What |
| --- | --- |
| 8.1 | Phone check of all seven acts with `?perf`; fixes in the order of T9. The panel now sums up each act (`docs/TECH.md`, T9); waits for a phone |
| 8.2 | Accessibility: contrast, screen names of controls, how long text stays; larger text and brighter warnings are built (2.3), check them in the new acts. Built |
| 8.3 | Text pass over every line; page description, manifest, README. Built |
| 8.4 | Install and update test from the last published version, with a save in progress. Built as a test (`pwa.py last`); by hand on a phone still to do |

- **Goal:** something to give to strangers.
- Depends on: phase 7.
- Done when: the owner has played all seven acts on a real phone without a frame rate they call bad; the game installs, updates and plays offline with an old save.
- Risk: phones differ. Test at least one Android phone and one iPhone.
- **Owner:** decide when it is public.
