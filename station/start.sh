#!/usr/bin/env bash
set -eu
cd -- "$(dirname -- "$0")"
umask 077
export CRONUS_HOME="${CRONUS_HOME:-$HOME/.local/share/cronus}"
mkdir -p "$CRONUS_HOME"
exec 9>"$CRONUS_HOME/lock"
flock -n 9 || { echo "This universe already has an observer service."; exit 1; }
if [ -x ./runtime/node ]; then
  exec ./runtime/node service.mjs
else
  exec node service.mjs
fi
