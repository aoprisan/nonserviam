# Nonserviam

A dark gothic 3D action RPG for the browser. You play one of the damned, for one night in seven acts, and choose how it ends.

- Act I: the graveyard and the Cathedral of Saint Aurel.
- Act II: the undercroft. The buried get up once, cantors heal and wake them, wardens break the floor; three founders hold the gate to the saint.
- Act III: behind the last door. Hold your ground to silence two choirs, hide behind the stones when the black sun looks, and meet the one you would have been. The night can end in the empty chair; or get up and go on.
- Act IV: under the chair, an archive of every prayer that nobody opened. Paper shuts the way, and paper burns: take a lantern, and choose what to spend it on.
- Act V: down the chute, to what the paper is burned for. The floor breathes fire in time, a barge crosses the river, and everyone you have killed tonight is standing in line.
- Act VI: out of the well, into the village, before light. Knock at the doors or break them, be quiet or be heard, and find a way up the hill.
- Act VII: the first church again, by day. The dead get up when the bell rings, and the sun burns. Somebody is ringing it. Three more endings.

Plain scripts, no build step, no framework. three.js r160 is included in `vendor/`.

## Run

    just serve        # or: python3 -m http.server 8123

Open http://localhost:8123. It must be served over HTTP; opening index.html as a file will not load the models.
All paths are relative, so it works from any folder of a site.

## Install and play offline

The published site is an installable app. Once the title screen has loaded, the whole game (about 10 MB) is stored in the background; after that it runs with no network.

- Android, Chrome or Edge: menu > Install app (or Add to Home screen).
- iPhone, iPad: Share > Add to Home Screen. Open it once from the icon while online; there the app keeps its own storage, separate from Safari's.

An update is fetched on the next online visit and takes over after the game has been closed and opened again.
Installing needs HTTPS; localhost is exempt.

## Saves

Each character has one save that the game keeps, in the browser's local storage. It updates after every kill, sin, altar and choice, and when the page is hidden or closed.
It also updates when a boss dies, at the start of the next act.
Continuing works like coming back from a death: you return to the last altar with full life, the dead stay dead, and a fight with a boss starts over. Finishing the game clears that character's save.
Under "Save and load" in the pause menu, and on the title screen, there is more:

- **Save** makes a second save of your own, one per character. It stays as it is until you save again, also after the night has ended. Like any other it brings you back to the last altar.
- **Load** goes back to it. The night as it stands now is lost.
- **Start this act again** goes back to how you were when you came into the act. The difficulty stays as it is now. For a night begun in an older version this is there from the next act on.
- **Start the night again** begins at level 1 in the graveyard and asks again how dark it should be.

A night is Compline, the usual one, or Vespers, which is easier. You choose when it begins and can change it at any time under "Difficulty" in the pause menu. The first ending of the last act opens Tenebrae, which is harder, and three penances; those are chosen only when a night begins. The candles under each name on the title screen are the endings that character has seen.
The settings (volumes, shaking, brighter warnings, larger text, left hand, picture, god mode) are kept in the same place, once for all characters.
Clearing the site's data deletes saves and settings. They do not move between devices.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Page, HUD, styles |
| `art.js` | Geometry builder, texture loading, materials, reflections, post-processing |
| `rig.js` | Model loading, wings, weapons, skeleton, animation |
| `data.js` | Tables: characters, enemies, encounters, bosses, gifts, sins, and what is said |
| `world.js` | The first act and its rules: graveyard, cathedral, lights, flames, mist, sky |
| `crypt.js` | The undercroft and its rules |
| `heaven.js` | The islands behind the last door and their rules |
| `archive.js` | The archive under the chair and its rules |
| `pit.js` | The furnace and its rules |
| `village.js` | The village and its rules |
| `prime.js` | The church by day, the belfry and their rules |
| `map.js` | Draws the map |
| `game.js` | Combat, how enemies and bosses fight, story, input, sound, camera, loop |
| `sw.js`, `manifest.json`, `icons/` | Offline support and app install |
| `models.json`, `tex/` | Built assets |
| `tools/` | Scripts that build those assets, the icons and the published site |
| `test/` | A bot that plays the game through, tests of offline play, saves and updates, of controls and pausing, and of the second to seventh acts; `lib.py` is what they share, `saves/` holds old saves that must keep loading |
| `docs/` | The design of the full game and the plan for building it |

## Controls

Phone: drag left to walk, drag right to turn the camera, buttons to fight.
Computer: WASD, J or click to strike, right-drag to turn, Q and E rites, Space dash, F act, M sound, Esc or P pause.
Gamepad: left stick to walk, right stick to turn, A or the right trigger to strike, X and Y rites, B dash, right shoulder to act, Start to pause. In dialogs the D-pad moves and A chooses.
The map: tap the small one in the corner, or press Tab (View on a gamepad). It shows the floors of the act, what is shut, the goal and the way there, never the enemies. Tap or click to set a mark of your own; the arrow on the ground then leads to it, round by the doors. Drag, pinch or use the wheel, + and -, or the arrow keys and Enter.
The camera: wheel, + and -, or two fingers beside the stick bring it nearer or farther. The cube button (V, or press the right stick) looks from above and across, as in the old isometric games, and puts that view straight again once it has been turned or zoomed; pressed again it goes back to the low camera.
J aims at the nearest enemy; a click aims at the pointer. The game also pauses by itself when its page is hidden.

## Repeat a run, compare the balance

`?seed=5` at the end of the address makes chance run the same way every time. `test/play.py` prints the seed of each run; give it back to repeat that run: `python3 test/play.py strigoi 77`.
`just balance` plays every character five times and prints time, deaths and growth per act. Run it before and after changing a number.

## Measure it on a phone

**God mode** is for testing. Switch it on in the settings, or open the game with `?god` at the end of the address. Blows still land but take no life, and rites cost nothing, and "Choose an act" in the pause menu goes to any of the seven, at about the level a player has by then. It has saves and a record of its own, so real nights are not touched; settings are shared. Switched on in the middle of a night, it goes on with a copy of that night, in place of the last one in god mode; switched off, it goes back to the title, where the real night waits. The pause menu says when it is on.

Open the game with `?perf` at the end of the address. A panel shows frame times, draw calls, and each time the game lowered its quality to keep pace. Play for a few minutes, then take a screenshot.

## Rebuild the assets

    just setup && just fetch && just assets

Asset sources are in `credits.txt`. All are CC0; three.js is MIT and the fonts are under the Open Font License.

## Put it on GitHub

    git init -b main && git add . && git commit -m "Nonserviam: first playable demo"
    gh repo create nonserviam --private --source=. --push

To deploy, set Settings > Pages > Source to "GitHub Actions". Each push to `main` then runs all the tests and, if they pass, publishes the game. Pull requests run the tests only.
On another host, upload the `_site/` folder that `just site` builds. Uploading the source folder also runs, but then only files already fetched once through the service worker are there offline.
Pages from a private repository needs a paid GitHub plan; otherwise make the repository public.
A Pages site is normally public even when the repository is private.
