#!/usr/bin/env python3
"""Gộp Sổ Thu Chi thành MỘT tệp HTML mở trực tiếp được (không cần máy chủ).
Nhúng: app.css, mọi tệp JS, icon app, ảnh Mèo Xu (mascot/*.webp), 143 biểu tượng 3D (icons3d/*.webp) và 143 biểu tượng Google Noto (iconsnoto/*.webp).
Dùng:  python3 tools/bundle-sothuchi.py <thư_mục_app> <tệp_ra.html>
VD:    python3 tools/bundle-sothuchi.py . /tmp/so-thu-chi.html
Ghi chú: đăng nhập/đồng bộ Google vẫn cần mạng (tải Firebase từ gstatic); chạy offline (service worker) không có ở bản 1 tệp."""
import base64, os, re, sys

root, out = sys.argv[1], sys.argv[2]
R = lambda f: open(os.path.join(root, f), encoding='utf-8').read()
MIME = {'png': 'image/png', 'jpg': 'image/jpeg', 'jpeg': 'image/jpeg', 'webp': 'image/webp'}
def data_uri(f):
    ext = f.rsplit('.', 1)[1].lower()
    return 'data:%s;base64,%s' % (MIME[ext], base64.b64encode(open(os.path.join(root, f), 'rb').read()).decode())

h = R('index.html')
h = re.sub(r'<link rel="manifest"[^>]*>\n?', '', h)
h = re.sub(r'<link rel="modulepreload"[^>]*>\n?', '', h)
# app.css nhúng thẳng; skin.js nhận ra stylesheet nhúng (id="appcss")
h = re.sub(r'<link rel="stylesheet" href="app\.css\?v=\d+">', lambda m: '<style id="appcss">\n' + R('app.css') + '\n</style>', h)
skin = R('skin.js').replace("if(!sh.href||sh.href.indexOf('app.css')<0)continue;",
                            "if(!(sh.ownerNode&&sh.ownerNode.id==='appcss')&&(!sh.href||sh.href.indexOf('app.css')<0))continue;")
assert 'sh.ownerNode' in skin, 'skin.js đã đổi – cần sửa lại công cụ gộp'

# biểu tượng 3D: bảng tên → data URI, app.js đọc qua __I3()
i3 = {d + '/' + f[:-5]: data_uri(d + '/' + f) for d in ('icons3d', 'iconsnoto') for f in sorted(os.listdir(os.path.join(root, d))) if f.endswith('.webp')}
I3JS = 'window.__I3D=' + repr(i3).replace("'", '"') + ';window.__I3=function(k){return (window.__I3D&&window.__I3D[k])||(k+".webp");};'
# logo ngân hàng (v118): bảng tên → data URI, app.js đọc qua __BLG()
bl = {f[:-5]: data_uri('banklogos/' + f) for f in sorted(os.listdir(os.path.join(root, 'banklogos'))) if f.endswith('.webp')}
I3JS += 'window.__BLD=' + repr(bl).replace("'", '"') + ';window.__BLG=function(k){return (window.__BLD&&window.__BLD[k])||("banklogos/"+k+".webp");};'

def js(f):
    src = skin if f == 'skin.js' else R(f)
    if f == 'app.js':
        old = "return (st==='noto'?'iconsnoto/':'icons3d/')+n+'.webp';"
        assert src.count(old) == 1, 'app.js đổi hàm iconImg – cần sửa lại công cụ gộp'
        src = src.replace(old, "return __I3((st==='noto'?'iconsnoto/':'icons3d/')+n);")
        assert "banklogos/'+k+'.webp" in src, 'app.js đổi cách gọi logo ngân hàng – cần sửa lại công cụ gộp'
        src = src.replace("banklogos/'+k+'.webp", "'+__BLG(k)+'")
    if f == 'mascot.js':
        mp = {n: data_uri('mascot/%s.webp' % n) for n in [x[:-5] for x in os.listdir(os.path.join(root, 'mascot')) if x.endswith('.webp')]}
        old = "const src=n=>'mascot/'+n+'.webp?v='+V;"
        assert old in src, 'mascot.js đã đổi – cần sửa lại công cụ gộp'
        src = src.replace(old, 'const __MX=' + repr(mp).replace("'", '"') + ';const src=n=>__MX[n];')
    return src.replace('</script', '<\\/script')

def inline_js(m):
    mod, f = m.group(1), m.group(2)
    pre = '<script>\n' + I3JS + '\n</script>\n' if f == 'app.js' else ''
    return pre + '<script%s>\n/* ---- %s ---- */\n%s\n</script>' % (' type="module"' if mod else '', f, js(f))
h = re.sub(r'<script( type="module")? src="([a-z0-9]+\.js)\?v=\d+"></script>', inline_js, h)
for img in ['icon-192.png', 'favicon.png', 'apple-touch-icon.png']:
    if os.path.exists(os.path.join(root, img)):
        h = re.sub(re.escape(img) + r'(\?v=\d+)?', data_uri(img), h)
open(out, 'w', encoding='utf-8').write(h)
left = sorted(set(re.findall(r'(?:src|href)="(?!data:|https?:|#|javascript)([^"]+)"', h)))
print('%d KB · %d biểu tượng 3D · %d biểu tượng Noto · %d logo ngân hàng · tham chiếu ngoài còn lại: %s' % (os.path.getsize(out) // 1024, sum(k.startswith('icons3d/') for k in i3), sum(k.startswith('iconsnoto/') for k in i3), len(bl), left or 'không'))
