#!/bin/sh
# สร้างไอคอนแอปใหม่จาก tools/icon.html (macOS + Chrome, เปิด node serve.mjs ก่อน)
# ใช้: sh tools/icon.sh [port]
set -e
cd "$(dirname "$0")/.."
out=games/yellow-tag
shot() { "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --use-angle=swiftshader --enable-unsafe-swiftshader \
  --window-size=1024,1024 --virtual-time-budget=8000 --screenshot="$PWD/$out/$1" "http://127.0.0.1:${PORT}/tools/icon.html$2" 2>/dev/null; }
PORT=${1:-5210}
shot icon-1024.png
shot icon-maskable.png '?mask'
for s in 512 192; do sips -z $s $s $out/icon-1024.png --out $out/icon-$s.png >/dev/null; done
sips -z 180 180 $out/icon-1024.png --out $out/apple-touch-icon.png >/dev/null
sips -z 512 512 $out/icon-maskable.png >/dev/null
rm $out/icon-1024.png
