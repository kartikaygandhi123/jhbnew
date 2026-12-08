#!/usr/bin/env bash
# POC only. Paths and service are fixed here so this script can never touch production (/srv/jhb, jhb).
set -euo pipefail
release="${1:?Release identifier required}"
[[ "$release" =~ ^[a-f0-9]{40}$ ]] || { echo 'Invalid release identifier'; exit 1; }
root=/srv/jhb-poc
service=jhb-poc
port=3100
[[ "$root" != /srv/jhb && "$service" != jhb && "$port" != 3000 ]] || { echo 'Refusing to use production targets'; exit 1; }
previous=$(readlink -f "$root/current" || true)
test -f "$root/releases/$release/.output/server/index.mjs"
ln -s "$root/releases/$release" "$root/current.next"
mv -Tf "$root/current.next" "$root/current"
sudo systemctl restart "$service"
for attempt in {1..20}; do
  if curl --fail --silent "http://127.0.0.1:$port/" >/dev/null; then
    echo 'New POC release is healthy'
    exit 0
  fi
  sleep 2
done
if test -n "$previous"; then
  ln -s "$previous" "$root/current.rollback"
  mv -Tf "$root/current.rollback" "$root/current"
  sudo systemctl restart "$service"
fi
echo 'POC release failed; previous POC release restored where available'
exit 1
