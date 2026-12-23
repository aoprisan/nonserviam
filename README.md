# Nonserviam

A dark gothic 3D action RPG for the browser. You play one of the damned and take a cathedral.
Plain scripts, no build step, no framework. three.js r160 is included in `vendor/`.

## Run

    just serve        # or: python3 -m http.server 8123

Open http://localhost:8123. It must be served over HTTP; opening index.html as a file will not load the models.
All paths are relative, so the folder can go on GitHub Pages as it is. Fonts come from Google Fonts, with a fallback offline.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Page, HUD, styles |
| `art.js` | Geometry builder, texture loading, materials, reflections, post-processing |
| `rig.js` | Model loading, wings, weapons, skeleton, animation |
| `world.js` | Graveyard, cathedral, lights, flames, mist, sky |
| `game.js` | Characters, enemies, combat, boss, story, input, sound, camera, loop |
| `models.json`, `tex/` | Built assets |
| `tools/` | Scripts that build those assets |
| `test/` | A bot that plays the game through |

## Controls

Phone: drag left to walk, drag right to turn the camera, buttons to fight.
Computer: WASD, click to strike, right-drag to turn, Q and E rites, Space dash, F act, M sound.

## Rebuild the assets

    just setup && just fetch && just assets

Asset sources are in `credits.txt`. All are CC0; three.js is MIT.

## Put it on GitHub

    git init -b main && git add . && git commit -m "Nonserviam: first playable demo"
    gh repo create nonserviam --private --source=. --push

To deploy, set Settings > Pages > Source to "GitHub Actions". Each push to `main` then publishes the game.
Pages from a private repository needs a paid GitHub plan; otherwise make the repository public.
A Pages site is normally public even when the repository is private.
