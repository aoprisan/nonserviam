# Nonserviam: notes for Claude Code

- Plain browser scripts loaded in order: three, art, rig, data, world, crypt, heaven, game. Top-level names are shared globals; `game.js` is wrapped in a block. No bundler.
- Units are metres, north is -z, characters face +z at rotation 0.
- Tuning lives in `data.js`: `CL` (players), `FOE` (enemies), `PACKS` (encounters), `BOONS`, `SINS`, `MORTAL` (what a sin gains the third time), `CAP` (limits, applied where a stat is used, never to the stored stat), `NEED` (the level curve), `DIFF` (how hard a night is, `G.diff`; its damage is applied in `hurt`, its life in `spawn`, so attacks need not know of it), `TIPS` (teaching lines, said once per browser); for the undercroft also `FOUNDERS` (coffin ambushes), `GIFTS`, `BOSS`, `ACTS`; for the third act `CHORUS`, `VOICES`, `ENDS`. `DOORS` is what is said between acts. A table entry that depends on the game is a function of `A` (`G`, `W`, `P` and the functions an act may use), built in `game.js`. Not in `data.js` but inside functions: the rites (`rite`), the bosses' attacks (`boss` in each act's `ACT[n]`), what a level gives (`gainXP`) and the damage of the sun (`gaze` in `heaven.js`).
- Walkable space is the union of `ROOMS` in `world.js`; the porch, sanctuary, gate, tomb, last bridge and throne count only when opened. Obstacles are `W.obst`, lights `W.lights`: always the live act's (`W.own[n]`). What an act's `build` puts on `W` goes when the act does; what must last all night (coffins, hymns) goes in its `init`.
- Three acts share one space: the church (`W.church`, z > -80), the undercroft (`W.crypt`, `crypt.js`, z -149 to -251) and the islands (`W.heaven`, `heaven.js`, z < -300). `G.act` says which is live, `setAct` builds one, shows it, and throws the others away except the church, and only the live act's `PACKS` (those with its `act`; none means 1) are spawned. `ACT[n]` holds an act's rules (rooms that are shut, prompts, goal, look, music, boss, save) and gets `A`, what the game offers it; Act I's is in `world.js`, Act II's in `crypt.js`, Act III's in `heaven.js`. `game.js` names no room or act, except that a new game starts in Act I. Another act needs its own file with rooms and `ACT[n]`, and an entry in `ACTS`, `DOORS` and `BOSS`.
- An enemy met after its `home` act is stronger (`rank` in `data.js`); give a new one its `home`. `A.blaze` is fire on the ground, `A.toll` a bell that gets up enemies with `tolls`.
- A new enemy can reuse a body: `model`, `gear`, `tint`, `bleach` and `halo` in `FOE`. The wheel has no bones: `wheelRig` in `rig.js`.
- Work that may happen at any time and uses chance (a build makes three.js ids) goes in `aside()`, or seeded runs stop repeating.
- `test/bot.js` must be able to walk every act; teach it the way in `ROUTE` when you add rooms. `test/data.py` checks rooms, places and names in the tables; when an act ships, add its hash to `SHIPPED` there.
- `update(dt)` is game logic and never draws; `visuals(dt)` does cameras, lights and animation. `window.__c` exposes both for tests.
- Every surface of a creature shares one uniform set through `CharSet`, so hit flash and dissolve affect all of it.
- `models.json` is generated. Change `tools/models.py`, never the file. Bones and their order are `BONES` in `rig.js` and `B` in `models.py`; keep them equal.
- Walls between camera and player are cut in the shader (`cutaway` in `art.js`).
- The page is drawn under the camera cutout (`viewport-fit=cover`). `#hud` stops at the safe area, so place things inside it as usual; what is placed in screen pixels (`#nums`, `#joy`) is `position: fixed`.
- Phones: the loop (`pace`) lowers resolution, then ambient occlusion, then shadows. Keep enemies near 15k triangles.
- Saves: `save()`/`load()`/`restore()` in `game.js`, one per character. Set `G.dirty = true` after changing anything that must last. A new lasting player stat goes in `KEEP`, with its starting value in `KEEP_DEF` so that older saves still load. Enemies are saved by their place in `PACKS`; only append to it. New save fields need a default for saves without them; raise `SAVE_V` only if an old save cannot be read (it is then ignored). `test/saves/` holds real old saves that must keep loading; add to it, never rewrite it.
- Settings are `SET` in `game.js`, one set for all characters in `nonserviam.settings`; a new one goes there with its default and gets an input with its name in `#set`. Sizes of running text are `calc(Npx*var(--k))`, for larger text. A sound goes through `out` (`chan.sfx`, or `chan.music` while `music` runs), never straight to `bus`. A `mark` that warns of a blow is a ring or a lane (`k` 0 or 1), or says `warn: true`.
- `by` says what the player holds (`touch`, `keys` or `pad`); text that names a button asks it and `KEY`. `gamepad(dt)` runs once a frame before `update`; in a dialog, the settings and the title it goes to `menu`. A new dialog that is not `#dlg` or `#set` must be taught there, and to the Esc key.
- A gift that is taken is noted in `G.took`, by its place in `GOT` (`data.js`), for the list in the pause menu: do not reorder `BOONS`, `GIFTS` or `VOICES`.
- `sw.js` in the repo has an empty `FILES` and is network-first, so edits show at once. `tools/build_site.py` builds `_site/` and fills in the hashes; only that build is cache-first. A new kind of shipped file or folder goes in `SHIP` there. Load nothing from other sites: it would be missing offline.
- In the story, "Compline" is the name of the prayer hour, not the game (and of the usual difficulty). Leave it in the dialogue.
- After changing logic run `just check` and `just test`. After changing a number compare `just balance` before and after.
- The design and the build plan are in `docs/`; start at `docs/README.md`.

## Known gaps

- Animation is procedural; there are no motion-capture clips and faces do not move.
- Measured on one real phone only, in one fight (`docs/TECH.md`, T9); `?perf` in the address shows the numbers to collect.
