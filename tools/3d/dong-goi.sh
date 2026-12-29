#!/bin/bash
# Gộp Three.js (chỉ phần cần dùng) thành rong3d/three-lite.js. Mô hình rồng: xem dong-goi-rong.sh.
# Cần: npm i three@0.170.0 esbuild (đặt NODE_PATH tới node_modules chứa 2 gói này).
set -e
cd "$(dirname "$0")/nguon"
RA=../../../rong3d
TAM="$(mktemp -d)"; trap 'rm -rf "$TAM"' EXIT
echo "export * from 'three'; export {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'; export {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';" > "$TAM/three-lite-src.js"
"${ESBUILD:-esbuild}" "$TAM/three-lite-src.js" --bundle --format=esm --minify --legal-comments=inline --outfile="$RA/three-lite.js"
