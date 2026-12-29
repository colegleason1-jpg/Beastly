#!/usr/bin/env bash
# Optional per-user installation after testing on a persistent Linux system.
set -eu
cd -- "$(dirname -- "$0")/.."
dest="$HOME/.local/opt/cronus"
unit="$HOME/.config/systemd/user/cronus.service"
if [ -e "$dest" ] || [ -e "$unit" ]; then
 echo 'An installation already exists. Your files are unchanged.'
 exit 1
fi
[ -r web/cronus.html ] && [ -x station/runtime/node ] || { echo 'Extract the full Linux kit to your Home folder first.'; exit 1; }
systemctl --user show-environment >/dev/null
mkdir -p "$dest" "$(dirname -- "$unit")"
cp -R web station "$dest/"
cp station/cronus.service "$unit"
systemctl --user daemon-reload
systemctl --user enable --now cronus.service
echo 'Open http://127.0.0.1:4173/ in your browser. This service starts at sign-in.'
