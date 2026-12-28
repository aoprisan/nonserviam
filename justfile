# list recipes
default:
    @just --list

# run the game at http://localhost:8123
serve:
    python3 -m http.server 8123

# syntax-check the scripts
check:
    for f in *.js; do node --check "$f" || exit 1; done

# the syntax check itself; then a bot plays the whole game as each character; then installing, offline play, saves and updates; then controls and pausing; then the undercroft, the third act, the archive, the furnace and the village; then building and throwing away acts, the rules acts share, and whether the tables fit the world; then how the player grows and how dark the night is; then the settings; then the player's own save and starting over; then god mode; then the gamepad and the left hand; then the teaching lines; then whether it can be read and heard; then the map and the camera
test:
    python3 test/check.py
    python3 test/play.py
    python3 test/pwa.py
    python3 test/ui.py
    python3 test/crypt.py
    python3 test/heaven.py
    python3 test/act4.py
    python3 test/act5.py
    python3 test/act6.py
    python3 test/act7.py
    python3 test/acts.py
    python3 test/rules.py
    python3 test/data.py
    python3 test/growth.py
    python3 test/night.py
    python3 test/settings.py
    python3 test/keep.py
    python3 test/god.py
    python3 test/pad.py
    python3 test/tips.py
    python3 test/access.py
    python3 test/map.py

# how hard each act is for the bot: time, deaths and growth per act (python3 test/balance.py 10 fallen for more runs of one, `vespers` or `tenebrae` for another night, `fast`, `vigil`, `haste` for penances)
balance:
    python3 test/balance.py

# build the published site in _site/, with offline support switched on
site:
    python3 tools/build_site.py

# redraw the app icons
icons:
    python3 tools/icons.py

# install Python dependencies and the test browser
setup:
    pip install -r requirements.txt
    playwright install chromium

# download the CC0 source material (about 400 MB)
fetch:
    tools/fetch-assets.sh

# rebuild models.json and tex/ (models first: it writes the eyebrow guide)
assets:
    python3 tools/models.py
    python3 tools/tex.py
