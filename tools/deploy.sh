#!/bin/bash
# Auto-deploy for Hazel Gardens, run by a cPanel cron job.
# If GitHub has a new commit, the live folder is replaced with site/, so removed files really disappear.
export PATH=/usr/local/bin:/usr/bin:/bin
REPO="$HOME/repositories/hazelgardens"
LIVE="$HOME/public_html/hazelgardens"
LOG="$HOME/deploy-hazelgardens.log"
log() { echo "$(date '+%F %T') $*" >> "$LOG"; }
cd "$REPO" || exit 1

if command -v flock >/dev/null 2>&1; then exec 9>"$HOME/.deploy-hazelgardens.lock"; flock -n 9 || exit 0; fi
T=""; command -v timeout >/dev/null 2>&1 && T="timeout 60"
$T git fetch -q origin main 2>>"$LOG" || { log "fetch failed"; exit 1; }
# The live folder remembers which commit it holds, so a manual pull from cPanel still gets published.
[ "$(cat "$LIVE/.hazelgardens" 2>/dev/null)" = "$(git rev-parse origin/main)" ] && exit 0
git reset -q --hard origin/main || { log "reset failed"; exit 1; }

# Never replace a folder this script did not create.
if [ -e "$LIVE" ] && [ ! -f "$LIVE/.hazelgardens" ]; then log "$LIVE exists and is not ours, leaving it alone"; exit 1; fi
rm -rf "$LIVE.new" "$LIVE.old"
cp -R site "$LIVE.new" && git rev-parse HEAD > "$LIVE.new/.hazelgardens" || { log "copy failed"; exit 1; }
[ -d "$LIVE" ] && mv "$LIVE" "$LIVE.old"
mv "$LIVE.new" "$LIVE" && rm -rf "$LIVE.old" && log "deployed $(git rev-parse --short HEAD): $(git log -1 --format=%s)"
