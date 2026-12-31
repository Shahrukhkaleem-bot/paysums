#!/bin/bash
# Runs from cron on the Namecheap hosting. When main has a new commit it tests, builds and publishes it.
# A failed test or build leaves the live site as it was. Nothing outside the two folders below is changed,
# and nothing is ever deleted from the live folder.
set -euo pipefail

work="$HOME/paysums-deploy"
site="$HOME/paysums.co.uk"
source_repo="https://github.com/Shahrukhkaleem-bot/paysums.git"
export PATH="/opt/alt/alt-nodejs22/root/usr/bin:$PATH"

cd "$work"
exec 9> lock
flock -n 9 || exit 0
[ -d "$site" ] || { echo "$(date '+%F %T') $site is missing" >> deploy.log; exit 1; }

[ -d repo/.git ] || git clone -q --branch main "$source_repo" repo
cd repo
timeout 60 git fetch -q origin main
new=$(git rev-parse origin/main)
[ "$new" != "$(cat ../last-tried 2>/dev/null || true)" ] || exit 0

git reset -q --hard "$new"
if timeout 240 bash -c 'node --test && node build.mjs' > ../build.log 2>&1 && [ -s dist/index.html ]; then
  # Scripts and images go first, so a new page never points at a missing file.
  rsync -rt --chmod=D755,F644 dist/assets/ "$site/assets/"
  rsync -rt --chmod=D755,F644 --exclude=_headers dist/ "$site/"
  result="published"
else
  result="FAILED, live site not changed, see build.log"
fi
echo "$new" > ../last-tried
echo "$(date '+%F %T') ${new:0:7} $result" >> ../deploy.log
