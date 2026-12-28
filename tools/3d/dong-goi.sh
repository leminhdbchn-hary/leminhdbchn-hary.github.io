#!/bin/bash
# Gộp Three.js (chỉ phần cần dùng) và nhúng mô hình vào thu-3d/.
# Cần: npm i three@0.170.0 esbuild (đặt NODE_PATH tới node_modules chứa 2 gói này).
set -e
cd "$(dirname "$0")/../../thu-3d"
echo "export * from 'three'; export {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'; export {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';" > /tmp/three-lite-src.js
"${ESBUILD:-esbuild}" /tmp/three-lite-src.js --bundle --format=esm --minify --legal-comments=inline --outfile=three-lite.js
{ echo "/* Tệp sinh tự động bởi tools/3d/dong-goi.sh từ meo-xu.glb, heo-dat.glb, heo-xu.json */"
  echo "export const MEO='$(base64 -w0 meo-xu.glb)';"
  echo "export const HEO='$(base64 -w0 heo-dat.glb)';"
  echo "export const XU=$(cat heo-xu.json);"; } > mo-hinh.js
