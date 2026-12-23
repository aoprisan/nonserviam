# list recipes
default:
    @just --list

# run the game at http://localhost:8123
serve:
    python3 -m http.server 8123

# syntax-check the scripts
check:
    for f in art rig world game; do node --check $f.js; done

# a bot plays the whole game as each character
test:
    python3 test/play.py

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
