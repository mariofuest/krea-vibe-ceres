#!/bin/bash
# Saves a checked copy of the high score database and deletes copies older than 14 days.
# Goes to /opt/sleepdefense/backup.sh, started by sleepdefense-backup.timer.
set -euo pipefail
db=/var/lib/sleepdefense/highscores.db
dir="$STATE_DIRECTORY"
file="$dir/highscores-$(date +%F).db"

[ -f "$db" ] || { echo "No database at $db"; exit 1; }
rm -f "$file.new"
sqlite3 -cmd '.timeout 5000' "$db" ".backup '$file.new'"
[ "$(sqlite3 "$file.new" 'PRAGMA integrity_check')" = ok ] || { echo "The copy is damaged"; exit 1; }
mv "$file.new" "$file"
# Only runs after a good copy, so old copies stay if backups stop working
find "$dir" -maxdepth 1 -type f -name 'highscores-*.db' -mtime +13 -delete
echo "Saved $file"
