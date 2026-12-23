# Nonserviam: notes for Claude Code

- Plain browser scripts loaded in order: three, art, rig, world, crypt, game. Top-level names are shared globals; `game.js` is wrapped in a block. No bundler.
- Units are metres, north is -z, characters face +z at rotation 0.
- Tuning lives at the top of `game.js`: `CL` (players), `FOE` (enemies), `PACKS` (encounters), `BOONS`, `SINS`; for the undercroft also `FOUNDERS` (coffin ambushes), `GIFTS`, `BOSS`, `ACTS`.
- Walkable space is the union of `ROOMS` in `world.js`; the porch, sanctuary, gate and tomb count only when opened. Obstacles are `W.obst`.
- Two acts share one space: the church (`W.church`, z > -80) and the undercroft (`W.crypt`, `crypt.js`, z < -149). `G.act` says which is live, `setAct` shows one and hides the other, and only the live act's `PACKS` (those with its `act`; none means 1) are spawned. Another act needs an entry in `ACTS` and `BOSS`, its rooms, and a branch in `objective`, `usable` and `visuals`.
- A new enemy can reuse a body: `model`, `gear`, `tint` and `halo` in `FOE`.
- `update(dt)` is game logic and never draws; `visuals(dt)` does cameras, lights and animation. `window.__c` exposes both for tests.
- Every surface of a creature shares one uniform set through `CharSet`, so hit flash and dissolve affect all of it.
- `models.json` is generated. Change `tools/models.py`, never the file. Bones and their order are `BONES` in `rig.js` and `B` in `models.py`; keep them equal.
- Walls between camera and player are cut in the shader (`cutaway` in `art.js`).
- Phones: the loop lowers resolution, then ambient occlusion, then shadows. Keep enemies near 15k triangles.
- Saves: `save()`/`load()`/`restore()` in `game.js`, one per character. Set `G.dirty = true` after changing anything that must last. A new lasting player stat goes in `KEEP`. Enemies are saved by their place in `PACKS`; only append to it. New save fields need a default for saves without them; raise `SAVE_V` only if an old save cannot be read (it is then ignored).
- `sw.js` in the repo has an empty `FILES` and is network-first, so edits show at once. `tools/build_site.py` builds `_site/` and fills in the hashes; only that build is cache-first. A new kind of shipped file or folder goes in `SHIP` there. Load nothing from other sites: it would be missing offline.
- In the story, "Compline" is the name of the prayer hour, not the game. Leave it in the dialogue.
- After changing logic run `just check` and `just test`.

## Known gaps

- Animation is procedural; there are no motion-capture clips and faces do not move.
- Not yet measured on a real phone; `?perf` in the address shows the numbers to collect.
