#!/usr/bin/env bash
# Đưa link https://noel-ptspbl-2026.web.app lên Firebase Hosting. Chạy trong Google Cloud Shell.
# Chỉ đăng 1 trang nhỏ, không đụng tới dữ liệu hay luật Firestore.
set -euo pipefail
P=noel-ptspbl-2026
trap 'echo; echo "LỖI: lệnh dừng giữa chừng. Chụp màn hình này gửi lại nhé."' ERR
D=$(mktemp -d); mkdir "$D/public"; cd "$D"
cat > firebase.json <<'J'
{ "hosting": { "site": "noel-ptspbl-2026", "public": "public", "rewrites": [ { "source": "**", "destination": "/index.html" } ],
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
if ! "${F[@]}" hosting:sites:list --project "$P" | grep -qw "$P.web.app"; then
  echo "Chưa có chỗ đăng trang, đang tạo…"
  "${F[@]}" hosting:sites:create "$P" --project "$P"
fi
"${F[@]}" deploy --only hosting --project "$P"
echo; echo "Đang kiểm tra link…"
for _ in 1 2 3 4 5 6; do
  if curl -fsS "https://$P.web.app/" 2>/dev/null | grep -q ChristmasPTSPBL; then
    echo "XONG. Link mới chạy rồi: https://$P.web.app"; exit 0
  fi
  sleep 5
done
echo "Đã đăng nhưng link chưa mở được. Chụp màn hình này gửi lại nhé."
