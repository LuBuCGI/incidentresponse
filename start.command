#!/bin/bash
# Incident Response Simulator – Start am Messestand (macOS)
# Öffnet Spiel (Touchscreen) und Ranking (Hochkant-Monitor) in Chrome und verhindert den Ruhezustand.
cd "$(dirname "$0")"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PROFILE="$HOME/Library/Application Support/irsim-kiosk"

if [ ! -x "$CHROME" ]; then
  echo "Google Chrome nicht gefunden – öffne im Standardbrowser."
  open "index.html"; open "board.html"; exit 0
fi

# Eigenes Profil: keine Tabs/Erweiterungen, keine „Wiederherstellen?“-Dialoge
"$CHROME" --user-data-dir="$PROFILE" --no-first-run --no-default-browser-check --disable-session-crashed-bubble \
  --disable-infobars --overscroll-history-navigation=0 --disable-pinch --autoplay-policy=no-user-gesture-required \
  --new-window "file://$PWD/index.html" >/dev/null 2>&1 &
sleep 2
"$CHROME" --user-data-dir="$PROFILE" --new-window "file://$PWD/board.html" >/dev/null 2>&1 &

echo "Fenster geöffnet. Jedes Fenster auf sein Display ziehen und mit ⌃⌘F in den Vollbildmodus schalten."
echo "Admin: 5× auf das CGI-Logo tippen (PIN 2026). Ruhezustand ist blockiert, solange dieses Fenster offen ist."
caffeinate -dimsu
