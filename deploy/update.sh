#!/bin/bash
# Copies new game files from GitHub to /opt/sleepdefense/game.
# Goes to /opt/sleepdefense/update.sh, started by sleepdefense-update.timer.
# Never touches server.js: whatever is pushed to GitHub would otherwise run
# as a program on this server. Links are skipped, so a file can't point elsewhere.
set -euo pipefail
repo=https://github.com/mariofuest/krea-vibe-ceres.git
src="$STATE_DIRECTORY/repo"
game=/opt/sleepdefense/game

if [ ! -d "$src/.git" ]; then
  rm -rf "$src"
  git clone -q --depth 1 --branch main "$repo" "$src"
else
  git -C "$src" fetch -q --depth 1 origin main
  git -C "$src" reset -q --hard FETCH_HEAD
fi

# Don't replace the game with something broken
for f in index.html style.css js/game.js js/scores.js; do
  [ -f "$src/$f" ] && [ -s "$src/$f" ] || { echo "$f is missing on GitHub, keeping the current game"; exit 1; }
done

# Same list as PUBLIC in server.js
rsync -rc --delete --delay-updates --chmod=D755,F644 --out-format='updated %n' \
  --include=/index.html --include=/style.css --include=/game.json \
  --include='/js/***' --include='/assets/***' --include='/lib/***' --include='/tests/***' \
  --exclude='*' "$src/" "$game/"

if ! cmp -s "$src/server.js" /opt/sleepdefense/server.js; then
  echo "NOTE: server.js on GitHub is different. Review it, then install it by hand (see GAME.md)."
fi
