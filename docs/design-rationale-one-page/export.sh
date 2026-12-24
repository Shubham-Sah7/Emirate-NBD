#!/bin/sh
# Rebuilds the PNG (2x) and PDF from index.html. Run on macOS with Google Chrome installed.
cd "$(dirname "$0")" || exit 1
C="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
P="$(mktemp -d)"
"$C" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files --user-data-dir="$P/a" --force-device-scale-factor=2 --window-size=1920,2949 --screenshot="$PWD/design-rationale.png" "file://$PWD/index.html" 2>/dev/null &
"$C" --headless=new --disable-gpu --allow-file-access-from-files --user-data-dir="$P/b" --no-pdf-header-footer --print-to-pdf="$PWD/design-rationale.pdf" "file://$PWD/index.html" 2>/dev/null &
wait
rm -rf "$P"
