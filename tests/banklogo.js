/* Kiểm thử v118: logo ngân hàng / ví điện tử (banklogos/*.webp).
   Nhận theo mã ngân hàng, theo tên ví; đủ logo cho mọi ngân hàng trong danh sách của app; hiện ở danh sách ví, dạng thẻ, xem nhanh.
   Chạy: python3 -m http.server 8765  rồi  node tests/banklogo.js */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const BASE = process.env.BASE || 'http://localhost:8765/index.html';
let pass = 0, fail = 0; const fails = [];
function ok(c, n, x) { if (c) pass++; else { fail++; fails.push(n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 700) : '')); } }
(async () => {
  const browser = await chromium.launch(); const c = await browser.newContext({ viewport: { width: 390, height: 844 } }); const p = await c.newPage();
  const errs = [], bad = []; p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (r.status() >= 400 && r.url().includes('localhost')) bad.push(r.url()); });
  await p.addInitScript(() => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1'); ['tc_cloud_gate_skip', 'tc_onboarded', 'tc_swipe_hint'].forEach(k => localStorage.setItem(k, '1')); localStorage.setItem('tc_last_backup', String(Date.now()));
    localStorage.setItem('tc_wallets', JSON.stringify([{ id: 1, name: 'Tiền mặt', type: 'cash', balance: 1000000 }, { id: 2, name: 'Lương', type: 'bank', balance: 9000000, bankCode: 'VCB' }, { id: 3, name: 'Vikki', type: 'bank', balance: 1000000 }, { id: 4, name: 'MoMo', type: 'ewallet', balance: 500000 }, { id: 5, name: 'ZaloPay', type: 'ewallet', balance: 1000 }, { id: 6, name: 'Thẻ TD Techcombank', type: 'credit', balance: 0, limit: 2e7 }])); });
  await p.goto(BASE); await p.waitForTimeout(1500);
  const files = fs.readdirSync(path.join(__dirname, '..', 'banklogos')).filter(f => f.endsWith('.webp')).map(f => f.slice(0, -5));
  const r = await p.evaluate(files => {
    const K = w => bankLogoKey(w);
    return { list: BANK_LOGOS.length, missFile: BANK_LOGOS.filter(k => !files.includes(k)),
      appBanks: BANKS.filter(b => !K({ type: 'bank', bankCode: b.code })).map(b => b.code),
      byCode: ['VCB', 'AGB', 'CTG', 'DAB', 'OJB', 'TCB', 'MB'].map(c => K({ type: 'bank', bankCode: c })).join(','),
      byName: ['Vikki', 'MoMo', 'Thẻ TD VCB', 'Viettel Money', 'Ví Cake', 'Sổ tiết kiệm Agribank', 'Tài khoản Đông Á'].map(n => K({ type: /momo|viettel/i.test(n) ? 'ewallet' : 'bank', name: n })).join(','),
      none: ['Tiền mặt VCB|cash', 'ZaloPay|ewallet', 'Thẻ tín dụng quốc tế|credit', 'Quỹ gia đình|bank', 'Hana|bank'].map(x => { const [n, t] = x.split('|'); return K({ type: t, name: n }); }).join(',') };
  }, files);
  ok(r.list === files.length && !r.missFile.length, '1 có đủ tệp ảnh cho mọi logo', r);
  ok(!r.appBanks.length, '2 mọi ngân hàng trong danh sách chọn của app đều có logo', r.appBanks);
  ok(r.byCode === 'vcb,vba,icb,vikki,mbv,tcb,mb', '3 nhận logo theo mã ngân hàng (Agribank, VietinBank, DongA→Vikki, Oceanbank→MBV)', r.byCode);
  ok(r.byName === 'vikki,momo,vcb,vtlmoney,cake,vba,vikki', '4 nhận logo theo tên ví (Vikki, MoMo, Thẻ TD VCB, Viettel Money…)', r.byName);
  ok(r.none === ',,,,', '5 không gán nhầm: tiền mặt, ZaloPay, "quốc tế", tên thường', r.none);
  const all = await p.evaluate(async files => { const out = []; for (const f of files) { const im = new Image(); im.src = 'banklogos/' + f + '.webp'; try { await im.decode(); out.push(im.naturalWidth > 20 && im.naturalHeight >= 20 ? '' : f + ':' + im.naturalWidth); } catch (e) { out.push(f + ':lỗi'); } } return out.filter(Boolean); }, files);
  ok(!all.length, '6 cả ' + files.length + ' logo đều mở được', all);
  const ui = await p.evaluate(() => new Promise(res => { showScreen('accounts'); setAccView('list'); setTimeout(() => {
    const rows = [...document.querySelectorAll('#accList .acc-row')].map(r => r.querySelector('.acc-n').textContent + ':' + ((r.querySelector('.bk-logo img') || {}).src || '-').split('/').pop());
    const loaded = [...document.querySelectorAll('#accList .bk-logo img')].every(i => i.complete && i.naturalWidth > 0);
    const has = document.getElementById('accList').classList.contains('acc-has-logo');
    setAccView('card'); const cards = document.querySelectorAll('.wcard .bk-logo.wc-logo').length; setAccView('list');
    openWalletQuick(2); const q = !!document.querySelector('#appModal .wq-h .bk-logo img[src$="vcb.webp"]'); closeAppModal();
    res({ rows, loaded, has, cards, q }); }, 600); }));
  ok(ui.rows.join('|') === 'Tiền mặt:-|Lương:vcb.webp|Vikki:vikki.webp|MoMo:momo.webp|ZaloPay:-|Thẻ TD Techcombank:tcb.webp' && ui.loaded && ui.has, '7 danh sách ví hiện logo đúng từng ví', ui);
  ok(ui.cards === 4 && ui.q, '8 dạng thẻ và hộp xem nhanh cũng có logo', ui);
  ok(!errs.length && !bad.length, '9 không lỗi JS, không thiếu tệp', errs.concat(bad));
  await browser.close();
  console.log('✔ Đạt: ' + pass + '   ✘ Lỗi: ' + fail); fails.forEach(f => console.log('  ✗ ' + f)); process.exit(fail ? 1 : 0);
})();
