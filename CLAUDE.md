# Nonserviam: notes for Claude Code

- Plain browser scripts loaded in order: three, art, rig, world, game. Top-level names are shared globals; `game.js` is wrapped in a block. No bundler.
- Units are metres, north is -z, characters face +z at rotation 0.
- Tuning lives at the top of `game.js`: `CL` (players), `FOE` (enemies), `PACKS` (encounters), `BOONS`, `SINS`.
- Walkable space is the union of `ROOMS` in `world.js`; the porch and sanctuary count only when opened. Obstacles are `W.obst`.
- `update(dt)` is game logic and never draws; `visuals(dt)` does cameras, lights and animation. `window.__c` exposes both for tests.
- Every surface of a creature shares one uniform set through `CharSet`, so hit flash and dissolve affect all of it.
- `models.json` is generated. Change `tools/models.py`, never the file. Bones and their order are `BONES` in `rig.js` and `B` in `models.py`; keep them equal.
- Walls between camera and player are cut in the shader (`cutaway` in `art.js`).
- Phones: the loop lowers resolution, then ambient occlusion, then shadows. Keep enemies near 15k triangles.
- In the story, "Compline" is the name of the prayer hour, not the game. Leave it in the dialogue.
- After changing logic run `just check` and `just test`.

## Known gaps

- Animation is procedural; there are no motion-capture clips and faces do not move.
- Progress is not saved. No manifest or service worker yet.
- Not yet measured on a real phone.
