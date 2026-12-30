#!/bin/zsh
# Installs a LaunchAgent that syncs new bessmislennost posts from
# ann_bot_2.0/database/content.json into this site, commits and pushes to main.
# Re-run after moving the site or ann_bot folder.
set -euo pipefail

REPO="$(cd "$(dirname "$0")/../.." && pwd)"
LABEL="com.arsenynn.bessmislennost-sync"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
NODE_BIN="$(command -v node)"
ANN_BOT="${ANN_BOT_ROOT:-$HOME/Local documents/ann_bot_2.0}"
CONTENT_JSON="$ANN_BOT/database/content.json"
ENV_FILE="$ANN_BOT/.env"
PYTHON_BIN="${BESS_PYTHON:-$HOME/.venvs/ann_bot_2.0_studio/bin/python}"
LOG_DIR="$HOME/Library/Logs"

mkdir -p "$HOME/Library/LaunchAgents" "$LOG_DIR"

cat > "$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>$LABEL</string>
  <key>ProgramArguments</key>
  <array>
    <string>$NODE_BIN</string>
    <string>$REPO/scripts/telegram/sync-bessmislennost.mjs</string>
    <string>--auto</string>
  </array>
  <key>WorkingDirectory</key>
  <string>$REPO</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>HOME</key>
    <string>$HOME</string>
    <key>PATH</key>
    <string>/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin</string>
    <key>BESS_CONTENT_JSON</key>
    <string>$CONTENT_JSON</string>
    <key>ANN_BOT_ENV</key>
    <string>$ENV_FILE</string>
    <key>BESS_PYTHON</key>
    <string>$PYTHON_BIN</string>
    <key>CWEBP</key>
    <string>/opt/homebrew/bin/cwebp</string>
  </dict>
  <key>WatchPaths</key>
  <array>
    <string>$CONTENT_JSON</string>
  </array>
  <key>StartInterval</key>
  <integer>300</integer>
  <key>RunAtLoad</key>
  <true/>
  <key>ThrottleInterval</key>
  <integer>15</integer>
  <key>StandardOutPath</key>
  <string>$LOG_DIR/arsenynn-bessmislennost-sync.log</string>
  <key>StandardErrorPath</key>
  <string>$LOG_DIR/arsenynn-bessmislennost-sync.err.log</string>
</dict>
</plist>
EOF

plutil -lint "$PLIST" >/dev/null
UID_NUM="$(id -u)"
launchctl bootout "gui/$UID_NUM/$LABEL" 2>/dev/null || true
launchctl bootstrap "gui/$UID_NUM" "$PLIST"
launchctl enable "gui/$UID_NUM/$LABEL"
echo "Установлено: $PLIST"
echo "Лог: $LOG_DIR/arsenynn-bessmislennost-sync.log"
