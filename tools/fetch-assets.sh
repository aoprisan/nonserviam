#!/usr/bin/env bash
# Downloads the CC0 source material that models.py and tex.py read. About 400 MB; only needed to rebuild assets.
set -euo pipefail
cd "$(dirname "$0")/.."; mkdir -p assets-src; cd assets-src
[ -d mh ] || git clone --depth 1 https://github.com/makehumancommunity/makehuman mh
[ -d g_tls-textures ] || git clone --depth 1 https://github.com/itz019/tls-textures g_tls-textures
[ -d x_ara3d-data ] || { mkdir x_ara3d-data; tar xzf "$(npm pack ara3d-data@1.4.0 | tail -1)" -C x_ara3d-data; }
pick() { # repo, path, output
  local d="git/$(basename "$1")"; [ -d "$d" ] || git clone -q --depth 1 --filter=blob:none --no-checkout "https://github.com/$1" "$d"
  git -C "$d" show "HEAD:$2" > "$3"
}
mkdir -p git
pick playcanvas/engine examples/assets/textures/terrain/rock_face_03_diff_1k.jpg rockface_d.jpg
pick TokisanGames/Terrain3D project/demo/assets/textures/rock023_alb_ht.png rock023.png
pick perfoon/Abandoned-Spaceship-Godot-Demo Materials/Outside/brown_mud_leaves_01_diff_1k.jpg mud_d.jpg
pick perfoon/Abandoned-Spaceship-Godot-Demo Materials/Outside/brown_mud_leaves_01_nor_gl_1k.png mud_n.png
