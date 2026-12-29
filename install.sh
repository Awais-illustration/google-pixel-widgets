#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET_DIR="$HOME/.local/share/cinnamon/desklets"

mkdir -p "$TARGET_DIR"

for uuid in pixel-clock@antigravity pixel-temperature@antigravity; do
    rm -rf "$TARGET_DIR/$uuid"
    cp -r "$SCRIPT_DIR/$uuid" "$TARGET_DIR/$uuid"
    echo "Installed $uuid -> $TARGET_DIR/$uuid"
done

echo ""
echo "Done! Open Menu -> Desklets -> Manage to add 'Pixel Clock' and 'Pixel Temperature' to your desktop."
