/* Kiểm thử v115: đã dọn ảnh/video Tu tiên – app không còn tải tệp linh thú/nhân vật, không 404, không lỗi JS.
   Chạy: python3 -m http.server 8765  rồi  node tests/tuclean.js */
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = process.env.BASE || 'http://localhost:8765/index.html';
let pass = 0, fail = 0; const fails = [];
function ok(c, n, x) { if (c) pass++; else { fail++; fails.push(n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 600) : '')); } }
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const errs = [], reqs = [], bad = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
  p.on('request', r => { const u = r.url(); if (u.startsWith('http://localhost')) reqs.push(u.replace(/^http:\/\/localhost:\d+\//, '')); });
  p.on('response', r => { if (r.url().startsWith('http://localhost') && r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
  await p.addInitScript(() => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1'); localStorage.clear(); ['tc_cloud_gate_skip', 'tc_onboarded', 'tc_swipe_hint'].forEach(k => localStorage.setItem(k, '1')); localStorage.setItem('tc_last_backup', String(Date.now()));
    localStorage.setItem('tc_mode', 'tutien'); localStorage.setItem('tc_owner', '1'); /* người từng bật Tu tiên */
    localStorage.setItem('tc_wallets', JSON.stringify([{ id: 1, name: 'Tiền mặt', type: 'cash', balance: 1000000 }])); });
  await p.goto(BASE); await p.waitForTimeout(1800);
  await p.evaluate(async () => { for (const s of ['home', 'add', 'accounts', 'history', 'report', 'more', 'loans', 'budget', 'reward', 'chars']) { try { showScreen(s); } catch (e) { } await new Promise(r => setTimeout(r, 250)); } showScreen('home'); });
  await p.waitForTimeout(600);
  const tt = reqs.filter(u => /^(pets|characters)\//.test(u));
  ok(tt.length === 0, '1 không còn tải tệp linh thú/nhân vật (pets/, characters/)', tt);
  ok(bad.length === 0, '2 không có tệp nào lỗi 404', bad);
  ok(await p.evaluate(() => !document.documentElement.classList.contains('tt') && !localStorage.getItem('tc_mode')), '3 người từng bật Tu tiên vẫn về chế độ thường');
  ok(!fs.existsSync('pets') && !fs.existsSync('characters'), '4 đã xoá thư mục pets/ và characters/');
  const sw = fs.readFileSync('sw.js', 'utf8'), idx = fs.readFileSync('index.html', 'utf8');
  ok(!/pets\/|characters\//.test(sw + idx), '5 index.html và sw.js không còn nhắc tới tệp đã xoá');
  ok(errs.length === 0, '6 không lỗi JS', errs);
  await browser.close();
  console.log('✔ Đạt: ' + pass + '   ✘ Lỗi: ' + fail); fails.forEach(f => console.log('  ✗ ' + f)); process.exit(fail ? 1 : 0);
})();
