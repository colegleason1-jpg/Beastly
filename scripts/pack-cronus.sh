#!/usr/bin/env bash
# From the repository root after npm run portable and node scripts/observe-cronus.mjs
set -euo pipefail
stage=$(mktemp -d)
trap 'rm -rf -- "$stage"' EXIT
name=node-linux-x64-24.22.3.tgz
if [ "$#" -gt 0 ]; then
  runtime=$1
else
  npm pack --ignore-scripts --pack-destination "$stage" node-linux-x64@24.22.3
  runtime="$stage/$name"
fi
printf '%s  %s\n' 6d747cda21df616c78e9ed4f8a816cbacd25f24c1abb4d9aa26773d000e24bd9 "$runtime" | sha256sum --check
tar -xzf "$runtime" -C "$stage" package/bin/node package/LICENSE
kit="$stage/Cronus"
mkdir -p "$kit/station/runtime" "$kit/web/engines" "$kit/examples"
cp "$stage/package/bin/node" "$stage/package/LICENSE" "$kit/station/runtime/"
chmod 755 "$kit/station/runtime/node"
cp station/{start.sh,install.sh,service.mjs,cronus.service} "$kit/station/"
cp web/engines/{cronus.js,cronus-mind.js,cronus-archive.js} "$kit/web/engines/"
printf '%s\n' '{"type":"module"}' > "$kit/web/engines/package.json"
cp web/cronus.html "$kit/web/"
cp dist/Cronus-{Before,Silence}.json "$kit/examples/"
cp THINKPAD.md CRONUS.md "$kit/"
tar --sort=name --owner=0 --group=0 --numeric-owner --mtime='@0' -C "$stage" -c Cronus | gzip -9n > dist/Cronus-Linux-x64.tar.gz
(cd dist && sha256sum Cronus-Linux-x64.tar.gz > Cronus-Linux-x64.sha256)
cat dist/Cronus-Linux-x64.sha256
