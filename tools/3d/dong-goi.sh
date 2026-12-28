#!/bin/bash
# Gộp Three.js (chỉ phần cần dùng) và nhúng mô hình vào meo3d/ (nguồn: tools/3d/nguon/).
# Cần: npm i three@0.170.0 esbuild (đặt NODE_PATH tới node_modules chứa 2 gói này).
set -e
cd "$(dirname "$0")/nguon"
RA=../../../meo3d
TAM="$(mktemp -d)"; trap 'rm -rf "$TAM"' EXIT
echo "export * from 'three'; export {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'; export {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';" > "$TAM/three-lite-src.js"
"${ESBUILD:-esbuild}" "$TAM/three-lite-src.js" --bundle --format=esm --minify --legal-comments=inline --outfile="$RA/three-lite.js"
{ echo "/* Tệp sinh tự động bởi tools/3d/dong-goi.sh từ tools/3d/nguon/ */"
  echo "export const MEO='$(base64 -w0 meo-hoat-hinh.glb)';"
  echo "export const HU='$(base64 -w0 hu-kinh.glb)';"
  echo "export const ANH_SANG={ngay:'$(base64 -w0 phong-ngay.bin)',dem:'$(base64 -w0 phong-dem.bin)'};"
  echo "export const XU=$(cat hu-xu.json);"; } > "$RA/mo-hinh.js"
