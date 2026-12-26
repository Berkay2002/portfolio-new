#!/usr/bin/env bash
# One picture of the app's own demo: shoot.sh <name> <width>x<height in points> <pixels per point> <page> <show, or -> . Runs on the laptop, on a screen nobody sees.
# The app: spotifast@ee2c3118 with demo.patch, cargo build --no-default-features --features demo.
set -euo pipefail
n=$1 size=$2 k=$3 page=$4 show=$5 app=${APP:-$HOME/pic-shots/native/target-spot/debug/spotifast} out=${OUT:-$HOME/pic-shots/.shots/raw/spotifast}
mkdir -p "$out"; w=${size%x*} h=${size#*x}
WINIT_X11_SCALE_FACTOR=$k xvfb-run -a -s "-screen 0 $((w * k + 40))x$((h * k + 40))x24" timeout 60 "$app" --demo --demo-page "$page" $([ "$show" = - ] || echo --demo-show "$show") --demo-size "$size" --demo-shot "$out/$n.png" --demo-shot-delay 9000 --demo-language en
