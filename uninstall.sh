#!/usr/bin/env bash
set -euo pipefail

TARGET_DIR="$HOME/.local/share/cinnamon/desklets"

for uuid in pixel-clock@antigravity pixel-temperature@antigravity; do
    if [ -d "$TARGET_DIR/$uuid" ]; then
        rm -rf "$TARGET_DIR/$uuid"
        echo "Removed $TARGET_DIR/$uuid"
    else
        echo "Not installed: $uuid"
    fi
done

echo "Done! Restart Cinnamon or remove any remaining desklet instances from Menu -> Desklets."
