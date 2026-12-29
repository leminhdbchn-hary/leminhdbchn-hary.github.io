#!/bin/bash
# Nhúng mô hình rồng vào rong3d/. Chạy sau: python tools/3d/rong.py <thư_mục>   →   tools/3d/dong-goi-rong.sh <thư_mục>
# Mỗi giai đoạn một tệp gd1..4.js, chỉ tải giai đoạn đang nuôi.
set -e
VAO="$(cd "$1" && pwd)"; cd "$(dirname "$0")/nguon"; RA=../../../rong3d
for i in 1 2 3 4; do echo "export default '$(base64 -w0 "$VAO/rong-$i.glb")';" > "$RA/gd$i.js"; done
{ echo "/* Tệp sinh tự động bởi tools/3d/dong-goi-rong.sh */"
  echo "export const HU='$(base64 -w0 hu-kinh.glb)';"
  echo "export const ANH_SANG={ngay:'$(base64 -w0 phong-ngay.bin)',dem:'$(base64 -w0 phong-dem.bin)'};"
  echo "export const XU=$(cat hu-xu.json);"
  echo "export const GD=$(cat "$VAO/rong.json");"; } > "$RA/mo-hinh.js"
