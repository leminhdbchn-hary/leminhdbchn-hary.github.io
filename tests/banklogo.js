/* Kiểm thử v118–v119: logo ngân hàng / ví điện tử (banklogos/*.webp).
   Nhận theo mã ngân hàng, theo tên ví; đủ logo cho mọi ngân hàng trong danh sách của app; hiện ở danh sách ví, dạng thẻ, xem nhanh.
   v119: chỉ còn biểu tượng (ảnh vuông), mọi ô cùng cỡ; logo toàn chữ → ô màu + chữ viết tắt.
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
    localStorage.setItem('tc_wallets', JSON.stringify([{ id: 1, name: 'Tiền mặt', type: 'cash', balance: 1000000 }, { id: 2, name: 'Lương', type: 'bank', balance: 9000000, bankCode: 'VCB' }, { id: 3, name: 'Vikki', type: 'bank', balance: 1000000 }, { id: 4, name: 'MoMo', type: 'ewallet', balance: 500000 }, { id: 5, name: 'ZaloPay', type: 'ewallet', balance: 1000 }, { id: 6, name: 'Thẻ TD Techcombank', type: 'credit', balance: 0, limit: 2e7 }, { id: 7, name: 'ACB', type: 'bank', balance: 2000000, bankCode: 'ACB' }])); });
  await p.goto(BASE); await p.waitForTimeout(1500);
  const files = fs.readdirSync(path.join(__dirname, '..', 'banklogos')).filter(f => f.endsWith('.webp')).map(f => f.slice(0, -5));
  const r = await p.evaluate(files => {
    const K = w => bankLogoKey(w);
    const img = BANK_LOGOS.filter(k => !BANK_LOGO_TXT[k]); return { list: img.length, missFile: img.filter(k => !files.includes(k)), txtFile: Object.keys(BANK_LOGO_TXT).filter(k => files.includes(k) || !BANK_LOGOS.includes(k)),
      appBanks: BANKS.filter(b => !K({ type: 'bank', bankCode: b.code })).map(b => b.code),
      byCode: ['VCB', 'AGB', 'CTG', 'DAB', 'OJB', 'TCB', 'MB'].map(c => K({ type: 'bank', bankCode: c })).join(','),
      byName: ['Vikki', 'MoMo', 'Thẻ TD VCB', 'Viettel Money', 'Ví Cake', 'Sổ tiết kiệm Agribank', 'Tài khoản Đông Á'].map(n => K({ type: /momo|viettel/i.test(n) ? 'ewallet' : 'bank', name: n })).join(','),
      none: ['Tiền mặt VCB|cash', 'ZaloPay|ewallet', 'Thẻ tín dụng quốc tế|credit', 'Quỹ gia đình|bank', 'Hana|bank'].map(x => { const [n, t] = x.split('|'); return K({ type: t, name: n }); }).join(',') };
  }, files);
  ok(r.list === files.length && !r.missFile.length && !r.txtFile.length, '1 có đủ tệp ảnh cho mọi logo có biểu tượng; logo toàn chữ không cần tệp', r);
  ok(!r.appBanks.length, '2 mọi ngân hàng trong danh sách chọn của app đều có logo', r.appBanks);
  ok(r.byCode === 'vcb,vba,icb,vikki,mbv,tcb,mb', '3 nhận logo theo mã ngân hàng (Agribank, VietinBank, DongA→Vikki, Oceanbank→MBV)', r.byCode);
  ok(r.byName === 'vikki,momo,vcb,vtlmoney,cake,vba,vikki', '4 nhận logo theo tên ví (Vikki, MoMo, Thẻ TD VCB, Viettel Money…)', r.byName);
  ok(r.none === ',,,,', '5 không gán nhầm: tiền mặt, ZaloPay, "quốc tế", tên thường', r.none);
  const all = await p.evaluate(async files => { const out = []; for (const f of files) { const im = new Image(); im.src = 'banklogos/' + f + '.webp'; try { await im.decode(); const W = im.naturalWidth, cv = document.createElement('canvas'); cv.width = cv.height = W; const cx = cv.getContext('2d'); cx.drawImage(im, 0, 0); const d = cx.getImageData(0, 0, W, W).data; let edge = 0;
        for (let i = 0; i < W; i++) for (const [x, y] of [[i, 0], [i, W - 1], [0, i], [W - 1, i]]) edge = Math.max(edge, d[(y * W + x) * 4 + 3]);
        out.push(W >= 24 && W === im.naturalHeight && edge < 40 ? '' : f + ':' + W + 'x' + im.naturalHeight + ' mép=' + edge); } catch (e) { out.push(f + ':lỗi'); } } return out.filter(Boolean); }, files);
  ok(!all.length, '6 cả ' + files.length + ' biểu tượng đều mở được, ảnh vuông, có lề – không lẹm mép', all);
  const ui = await p.evaluate(() => new Promise(res => { showScreen('accounts'); setAccView('list'); setTimeout(() => {
    const rows = [...document.querySelectorAll('#accList .acc-row')].map(r => r.querySelector('.acc-n').textContent + ':' + ((r.querySelector('.bk-logo img') || {}).src || (r.querySelector('.bk-txt') || {}).textContent || '-').split('/').pop());
    const sizes = [...new Set([...document.querySelectorAll('#accList .acc-row')].map(r => { const e = r.querySelector('.bk-logo,.acc-ic'), b = e.getBoundingClientRect(); return Math.round(b.width) + 'x' + Math.round(b.height); }))];
    const tx = document.querySelector('#accList .bk-txt'), cs0 = tx && getComputedStyle(tx), cs = cs0 && { color: cs0.color, backgroundColor: cs0.backgroundColor };
    const loaded = [...document.querySelectorAll('#accList .bk-logo img')].every(i => i.complete && i.naturalWidth > 0);
    const has = document.getElementById('accList').classList.contains('acc-has-logo');
    setAccView('card'); const cards = document.querySelectorAll('.wcard .bk-logo.wc-logo').length; setAccView('list');
    openWalletQuick(2); const q = !!document.querySelector('#appModal .wq-h .bk-logo img[src$="vcb.webp"]'); closeAppModal();
    res({ rows, loaded, has, cards, q, sizes, txt: cs && [cs.color, cs.backgroundColor] }); }, 600); }));
  ok(ui.rows.join('|') === 'Tiền mặt:dollar-banknote.webp|Lương:vcb.webp|Vikki:vikki.webp|MoMo:momo|ZaloPay:ZaloPay|ACB:ACB|Thẻ TD Techcombank:tcb.webp' && ui.loaded && ui.has, '7 danh sách ví hiện logo đúng từng ví (v120: tiền mặt = 💵 3D, ZaloPay = ô chữ)', ui);
  ok(ui.cards === 7 && ui.q, '8 dạng thẻ và hộp xem nhanh cũng có logo', ui);
  const lum = c => { const m = c.match(/\d+/g).slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * m[0] + .7152 * m[1] + .0722 * m[2]; };
  const cr = ui.txt ? (Math.max(lum(ui.txt[0]), lum(ui.txt[1])) + .05) / (Math.min(lum(ui.txt[0]), lum(ui.txt[1])) + .05) : 0;
  ok(ui.sizes.length === 1 && ui.sizes[0] === '38x38', '10 mọi biểu tượng ví (logo, ô chữ, ví thường) cùng cỡ vuông', ui.sizes);
  ok(cr >= 4.5, '11 ngân hàng logo toàn chữ (ACB): ô màu + chữ viết tắt đủ rõ', cr);
  ok(!errs.length && !bad.length, '9 không lỗi JS, không thiếu tệp', errs.concat(bad));
  await browser.close();
  console.log('✔ Đạt: ' + pass + '   ✘ Lỗi: ' + fail); fails.forEach(f => console.log('  ✗ ' + f)); process.exit(fail ? 1 : 0);
})();
