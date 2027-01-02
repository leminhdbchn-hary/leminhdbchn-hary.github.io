/* Kiểm thử v116: bản HTML 1 tệp (tools/bundle-sothuchi.py) mở trực tiếp được, có đủ biểu tượng 3D, ảnh Mèo Xu.
   Chạy: node tests/bundle.js  (không cần máy chủ) */
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const os = require('os'), path = require('path'), fs = require('fs');
let pass = 0, fail = 0; const fails = [];
function ok(c, n, x) { if (c) pass++; else { fail++; fails.push(n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 600) : '')); } }
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stc-bundle-')), out = path.join(dir, 'so-thu-chi.html');
  const log = execFileSync('python3', [path.join(__dirname, '..', 'tools', 'bundle-sothuchi.py'), path.join(__dirname, '..'), out]).toString();
  ok(fs.existsSync(out) && /143 biểu tượng 3D/.test(log) && /143 biểu tượng Noto/.test(log) && /51 logo ngân hàng/.test(log), '1 gộp được 1 tệp HTML kèm 143 biểu tượng 3D + 51 logo ngân hàng', log.trim());
  const browser = await chromium.launch(); const res = {};
  for (const st of ['3d', 'flat', 'native', 'noto']) {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const p = await c.newPage(); const errs = [], miss = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('requestfailed', r => { if (r.url().startsWith('file:')) miss.push(r.url().split('/').slice(-2).join('/')); });
    await p.addInitScript(s => { localStorage.setItem('tc_cloud_gate_skip', '1'); localStorage.setItem('tc_onboarded', '1'); localStorage.setItem('tc_icon_style', s);
      localStorage.setItem('tc_wallets', JSON.stringify([{ id: 1, name: 'Tiền mặt', type: 'cash', balance: 1000000 }, { id: 2, name: 'Vietcombank', type: 'bank', balance: 5000000, bankCode: 'VCB' }, { id: 3, name: 'Techcombank', type: 'bank', balance: 100000, bankCode: 'TCB' }])); }, st);
    await p.goto('file://' + out); await p.waitForTimeout(2200); await p.evaluate(() => showScreen('add')); await p.waitForTimeout(500);
    res[st] = await p.evaluate(() => { const im = [...document.querySelectorAll('img.fe3d')]; return { v: APP_VERSION, n3d: im.length, loaded: im.filter(i => i.complete && i.naturalWidth > 0 && i.src.startsWith('data:')).length, fe: document.querySelectorAll('.fe').length, mx: (document.querySelector('.mx-head') || {}).naturalWidth > 0 }; });
    res[st].logos = await p.evaluate(() => { showScreen('accounts'); return new Promise(r => setTimeout(() => { const im = [...document.querySelectorAll('#accList .bk-logo img')]; r(im.length + ':' + im.filter(i => i.naturalWidth > 0 && i.src.startsWith('data:')).length); }, 400)); });
    res[st].errs = errs; res[st].miss = miss; await c.close();
  }
  ok(res['3d'].n3d > 0 && res['3d'].loaded === res['3d'].n3d, '2 kiểu 3D: mọi biểu tượng 3D hiện từ ảnh nhúng trong tệp', res['3d']);
  ok(res.noto.n3d > 0 && res.noto.loaded === res.noto.n3d, '2b kiểu Google Noto hiện từ ảnh nhúng trong tệp', res.noto);
  ok(res.flat.fe > 0 && res.flat.n3d === 0, '3 kiểu Phẳng hiện đủ', res.flat);
  ok(Object.values(res).every(r => r.mx), '4 ảnh Mèo Xu hiện ở cả 3 kiểu', Object.values(res).map(r => r.mx));
  ok(Object.values(res).every(r => r.logos === '3:3'), '4b logo ngân hàng (VCB, Techcombank) + biểu tượng 3D ví Tiền mặt (v120) hiện từ ảnh nhúng trong tệp', Object.values(res).map(r => r.logos));
  ok(Object.values(res).every(r => !r.errs.length && !r.miss.length), '5 không lỗi JS, không thiếu tệp nào', res);
  await browser.close(); fs.rmSync(dir, { recursive: true, force: true });
  console.log('✔ Đạt: ' + pass + '   ✘ Lỗi: ' + fail); fails.forEach(f => console.log('  ✗ ' + f)); process.exit(fail ? 1 : 0);
})();
