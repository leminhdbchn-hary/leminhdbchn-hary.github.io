/* Kiểm thử v149: (1) mạng chậm/mất mạng vẫn mở app nhanh, lên bản mới đúng; (2) ngày hẹn trả tuỳ chọn; (3) sửa lần trả hết; (4) máy hẹp 320px.
   Tự dựng máy chủ riêng để đếm và làm chậm. Chạy: node tests/mang149.js */
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), V = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8')).v;
let pass = 0, fail = 0; const fails = [];
function ok(c, n, x) { if (c) pass++; else { fail++; fails.push(n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 500) : '')); } }
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
let hits = [], delay = 0, ver = V;
const srv = http.createServer((q, s) => {
  const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(ROOT, u === '/' ? 'index.html' : u); hits.push(q.url);
  setTimeout(() => fs.readFile(f, (e, d) => {
    if (e) { s.writeHead(404); return s.end(); }
    if (ver !== V && /\.(html|js|json)$/.test(f)) d = Buffer.from(d.toString().replaceAll('?v=' + V, '?v=' + ver).replace("APP_VERSION='" + V + "'", "APP_VERSION='" + ver + "'").replace('stc-v' + V, 'stc-v' + ver).replace('"v":"' + V + '"', '"v":"' + ver + '"'));
    s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'max-age=600' }); s.end(d);
  }), delay);
});
(async () => {
  await new Promise(r => srv.listen(0, r)); const B = 'http://localhost:' + srv.address().port + '/';
  const browser = await chromium.launch(), errs = [];
  const mo = async (seed, w, url) => { const ctx = await browser.newContext({ viewport: { width: w || 390, height: 844 } }), p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
    await p.addInitScript(s => { if (sessionStorage.getItem('z')) return; sessionStorage.setItem('z', '1'); Object.entries(s).forEach(([k, v]) => localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v))); }, Object.assign({ tc_cloud_gate_skip: '1', tc_onboarded: '1', tc_swipe_hint: '1', tc_last_backup: String(Date.now()) }, seed));
    await p.goto(url || B); return p; };
  const W = [{ id: 1, name: 'Tiền mặt', type: 'cash', balance: 5e6 }, { id: 2, name: 'VCB', type: 'bank', balance: 5e7 }];

  /* 1. mạng */
  let p = await mo({ tc_wallets: W }); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(2500);
  hits = []; await p.reload(); await p.waitForTimeout(1200);
  ok(!hits.some(h => /\.(js|css)\?v=/.test(h)) && hits.some(h => h === '/'), 'mở lại app không tải lại JS, CSS; trang chính vẫn hỏi bản mới', hits);
  delay = 20000; let t = Date.now(); await p.reload({ waitUntil: 'domcontentloaded', timeout: 15000 }); t = Date.now() - t;
  ok(t > 2500 && t < 6000 && /55\.000\.000/.test(await p.evaluate(() => { const e = document.getElementById('homeBalance'); return e.dataset.v || walletTotal().toLocaleString('vi-VN'); })), 'mạng treo: sau khoảng 3 giây app mở bằng bản đã lưu', t);
  delay = 0; await p.context().close();
  p = await mo({ tc_wallets: W }); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(2500);
  ver = String(+V + 1); await p.reload(); await p.waitForTimeout(4500);
  ok(await p.evaluate(() => APP_VERSION) === ver, 'có bản mới thì tự lên bản mới', await p.evaluate(() => APP_VERSION));
  await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(2000);
  ok((await p.evaluate(() => caches.keys())).join() === 'stc-v' + ver, 'bộ nhớ chỉ còn bản mới', await p.evaluate(() => caches.keys()));
  await p.context().setOffline(true); await p.reload(); await p.waitForTimeout(800); ok(await p.evaluate(() => APP_VERSION) === ver && await p.evaluate(() => typeof openYear === 'function'), 'tắt mạng vẫn mở được bản mới'); await p.context().close(); ver = V;

  /* 2. ngày hẹn trả tuỳ chọn */
  p = await mo({ tc_wallets: W, tc_debts: [{ id: 1, dir: 'out', person: 'Cũ', amount: 1e6, date: '2026-01-05', dueDate: '2026-01-05', status: 'pending' }, { id: 2, dir: 'out', person: 'Trễ', amount: 1e6, date: '2026-01-05', dueDate: '2026-02-05', status: 'pending' }] });
  await p.waitForTimeout(600); await p.evaluate(() => { closeAppModal(); openDebts('out'); toggleDebtForm(); });
  ok(await p.inputValue('#debtDueDate') === '', 'form mới để trống ngày hẹn'); await p.fill('#debtPerson', 'Lan'); await p.fill('#debtAmount', '3000000'); await p.evaluate(() => { document.getElementById('debtSourceWallet').value = '2'; saveDebt(); });
  const L = await p.evaluate(() => [...document.querySelectorAll('.debt-item')].map(e => e.innerText.replace(/\s+/g, ' ')));
  ok(/Trễ.*Quá hạn/.test(L[0]) && L.slice(1).every(x => /Chưa hẹn ngày trả/.test(x)), 'khoản có hẹn lên đầu, khoản chưa hẹn không báo quá hạn', L);
  await p.evaluate(() => { const d = debts.find(x => x.person === 'Lan'); openDebtEdit(d.id); }); ok(await p.inputValue('#deDue') === '', 'form sửa để trống ngày hẹn'); await p.evaluate(() => { saveDebtEdit(); showScreen('home'); });
  ok(/Trễ quá hạn/.test(await p.evaluate(() => document.getElementById('debtCard').innerText)), 'Tổng quan lấy khoản có hẹn gần nhất');

  /* 3. sửa lần trả hết */
  const s = () => p.evaluate(() => { const d = debts.find(x => x.person === 'Lan'); return { st: d.status, l: debtLeft(d), b: wallets[1].balance, n: (d.pays || []).length }; });
  await p.evaluate(() => { openDebts('out'); const d = debts.find(x => x.person === 'Lan'); document.getElementById('payWallet_' + d.id).value = '2'; markDebtPaid(d.id); openEditTx(d.inTxId); document.getElementById('amountInput').value = '2.000.000'; saveTx(); });
  let r = await s(); ok(r.st === 'pending' && r.l === 1e6 && r.n === 1 && r.b === 49e6, 'sửa lần trả hết từ 3 xuống 2 triệu thì còn nợ 1 triệu', r);
  for (const k of ['family', 'transfer', 'chi']) await p.evaluate(k => { const d = debts.find(x => x.person === 'Lan'); openEditTx(d.pays[0].txId); setType(k); saveTx(); resetEditUI(); }, k);
  r = await s(); ok(r.l === 1e6 && r.b === 49e6 && await p.evaluate(() => txs.find(x => x.id === debts.find(x => x.person === 'Lan').pays[0].txId).type) === 'thu', 'không đổi loại của lần trả được, số dư giữ nguyên', r); await p.context().close();

  /* 4. máy hẹp */
  p = await mo({ tc_wallets: [{ id: 1, name: 'A', type: 'bank', balance: 1234567890 }] }, 320); await p.waitForTimeout(900);
  const o = await p.evaluate(() => { const ra = s => [...document.querySelectorAll(s)].filter(e => e.offsetParent && e.getBoundingClientRect().right > innerWidth + 1).length; closeAppModal(); showScreen('home'); const a = ra('.eye-btn'); showScreen('add'); return [a, ra('#screen-add .field,#screen-add input')]; });
  ok(o.join() === '0,0', '320px: nút mắt và ô Giờ nằm trong màn hình', o); await p.context().close();
  ok(!errs.length, 'không lỗi JS', errs); await browser.close(); srv.close();
  console.log('mang149: đạt ' + pass + ', lỗi ' + fail); fails.forEach(f => console.log('  ✗ ' + f)); process.exit(fail ? 1 : 0);
})();
