#!/usr/bin/env bash
# Formula: cut from Berkay's own recording of the game (1994x1128, 30 frames a second; the first 8 rows are the window's edge). The aerial picture is docs/media/silverstone-aerial.jpg in the repository.
# design/shots/formula-racing.sh <recording> <out folder>, then make.mjs on each: race and race-close (quality 22), corner, corner-close, and the aerial as silverstone-aerial.
set -eu; in=$1 out=$2; mkdir -p "$out"
ffmpeg -nostdin -v error -y -ss 12.6 -t 11.6 -i "$in" -an -filter_complex "[0:v]crop=1994:1120:0:8,split[a][b];[b]crop=1494:1120:0:0[c]" -map "[a]" -c:v libx264 -preset veryfast -crf 6 "$out/race.mp4" -map "[c]" -c:v libx264 -preset veryfast -crf 6 "$out/race-close.mp4"
ffmpeg -nostdin -v error -y -ss 44.5 -i "$in" -frames:v 1 -vf crop=1994:1120:0:8 "$out/corner.png"
magick "$out/corner.png" -crop 1494x1120+0+0 +repage "$out/corner-close.png"
