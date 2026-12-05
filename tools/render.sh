#!/usr/bin/env bash
# Renders both films at 60 fps from the same timeline and soundtrack:
#   the-line.mp4           1920x1080, for screens
#   the-line-vertical.mp4  1080x1920, for phones held upright
# Each picture is rendered as three parallel segments; the soundtrack is rendered once.
set -euo pipefail
cd "$(dirname "$0")/.."
node tools/build.mjs
W=$(mktemp -d)
DUR=$(node -e "const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('file://'+process.cwd()+'/index.html?render');console.log(await p.evaluate(()=>window.__dur));await b.close()})()")
A=$(node -e "console.log((Math.round($DUR/3*60)/60).toFixed(4))"); B=$(node -e "console.log((Math.round(2*$DUR/3*60)/60).toFixed(4))")
node tools/render.cjs "$W/a.mp4" --audio-only
for F in "" vertical; do
  FLAG=${F:+--vertical}; OUT=the-line${F:+-$F}.mp4
  node tools/render.cjs "$W/s1.mp4" 60 $FLAG --video-only --from 0 --to "$A" &
  node tools/render.cjs "$W/s2.mp4" 60 $FLAG --video-only --from "$A" --to "$B" &
  node tools/render.cjs "$W/s3.mp4" 60 $FLAG --video-only --from "$B" --to "$DUR" &
  wait
  printf "file '%s'\n" "$W/s1.mp4" "$W/s2.mp4" "$W/s3.mp4" > "$W/list.txt"
  ffmpeg -loglevel error -y -f concat -safe 0 -i "$W/list.txt" -i "$W/a.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "$W/master.mp4"
  # two-pass delivery encode, sized to stay under GitHub's 100 MB file limit
  (cd "$W" && ffmpeg -loglevel error -y -i master.mp4 -c:v libx264 -preset slow -b:v 2350k -tune animation -pass 1 -an -f null /dev/null \
    && ffmpeg -loglevel error -y -i master.mp4 -c:v libx264 -preset slow -b:v 2350k -tune animation -pass 2 -pix_fmt yuv420p -c:a copy -movflags +faststart "$OLDPWD/$OUT")
  ls -lh "$OUT"
done
rm -rf "$W"
