#!/usr/bin/env bash
# Đưa link https://noel-ptspbl-2026.web.app lên Firebase Hosting. Chạy trong Google Cloud Shell.
# Chỉ đăng 1 trang nhỏ, không đụng tới dữ liệu hay luật Firestore.
set -euo pipefail
P=noel-ptspbl-2026
D=$(mktemp -d); mkdir "$D/public"; cd "$D"
cat > firebase.json <<'J'
{ "hosting": { "public": "public", "rewrites": [ { "source": "**", "destination": "/index.html" } ],
  "headers": [ { "source": "**", "headers": [ { "key": "Cache-Control", "value": "no-cache" } ] } ] } }
J
cat > public/index.html <<'H'
<!doctype html>
<html lang="vi">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#031c2e">
<meta name="description" content="Mở món quà Giáng sinh dành riêng cho bạn.">
<meta property="og:title" content="Chuyến xe Giáng sinh • PTSPBL">
<meta property="og:description" content="Mở món quà Giáng sinh dành riêng cho bạn.">
<title>Chuyến xe Giáng sinh • PTSPBL</title>
<style>html,body{margin:0;height:100%;background:#031c2e;overflow:hidden}iframe{position:fixed;inset:0;width:100%;height:100%;border:0}</style>
<iframe src="https://leminhdbchn-hary.github.io/ChristmasPTSPBL/" title="Chuyến xe Giáng sinh" allow="autoplay; fullscreen"></iframe>
</html>
H
if command -v firebase >/dev/null; then F=(firebase); else F=(npx -y firebase-tools); fi
echo "Đang kiểm tra đăng nhập…"
if ! "${F[@]}" hosting:sites:list --project "$P" >/dev/null 2>&1; then
  echo "Cần đăng nhập Google: mở đường link hiện ra, chọn tài khoản đã tạo dự án, rồi dán mã vào đây."
  "${F[@]}" login --no-localhost --reauth
fi
"${F[@]}" deploy --only hosting --project "$P"
echo; echo "XONG. Link mới: https://$P.web.app"
