/* Kiểm thử v144: xem nhanh ví nói rõ số dư không gồm sổ tiết kiệm, liệt kê sổ đã trừ / chưa trừ ví.
   Chạy: python3 -m http.server 8765  rồi  node tests/walletsav144.js   (ANH=<thư mục> để chụp màn hình) */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/index.html';
let pass = 0, fail = 0; const fails = [];
function ok(c, n, x) { if (c) pass++; else { fail++; fails.push(n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 600) : '')); } }
const so = (id, name, balance, x) => Object.assign({ id, name, type: 'saving', balance, rate: 5, termMonths: 12, depositDate: '2026-12-01', maturityDate: '2027-12-01', payTiming: 'end', maturityAction: 'renew_all' }, x);
const SEED = (wallets, skin) => Object.assign({ tc_cloud_gate_skip: '1', tc_onboarded: '1', tc_swipe_hint: '1', tc_last_backup: String(Date.now()), tc_wallets: JSON.stringify(wallets),
  tc_txs: JSON.stringify([{ id: 91, type: 'transfer', amount: 20000000, fromName: 'Vietcombank', toName: 'Sổ A', note: 'Gửi tiết kiệm: Sổ A', date: '2026-12-01', time: '09:00', savOf: 11 }]) }, skin ? { tc_skin: skin } : {});
const VI = [{ id: 1, name: 'Tiền mặt', type: 'cash', balance: 2038000 }, { id: 2, name: 'Vietcombank', type: 'bank', code: 'VCB', balance: 63911350 }, { id: 3, name: 'Techcombank', type: 'bank', code: 'TCB', balance: 1000000 }, { id: 4, name: 'Thẻ TD', type: 'credit', balance: -500000 }];
const SO = [so(11, 'Sổ A', 20500000, { bankCode: 'VCB', depTxId: 91 }), so(12, 'Sổ B', 30000000, { bankCode: 'VCB' }), so(13, 'Sổ hết', 0, { bankCode: 'VCB' })];
(async () => {
  const browser = await chromium.launch();
  const open = async (ws, skin) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), p = await ctx.newPage(); p.errs = [];
    p.on('pageerror', e => p.errs.push(e.message)); p.on('dialog', d => d.accept());
    await p.addInitScript(s => { localStorage.clear(); Object.entries(s).forEach(([k, v]) => localStorage.setItem(k, v)); }, SEED(ws, skin));
    await p.goto(BASE); await p.waitForTimeout(1000); await p.evaluate(() => showScreen('accounts')); return p;
  };
  const box = (p, id) => p.evaluate(i => { openWalletQuick(i); const b = document.querySelector('#appModalBody .wq-sav'); return b && { t: b.textContent, rows: [...b.querySelectorAll('.wq-sv')].map(r => r.textContent), loose: b.querySelectorAll('.loose').length }; }, id);

  let p = await open([...VI, ...SO]);
  const before = await p.evaluate(() => JSON.stringify([wallets, txs]));
  await p.locator('.acc-row', { hasText: 'Vietcombank' }).first().click();
  let r = await box(p, 2);
  ok(r && /Không gồm sổ tiết kiệm/.test(r.t) && r.rows.length === 2, '1 Vietcombank: ghi rõ không gồm sổ, 2 sổ liên quan', r);
  ok(r && /Sổ A.*Đã trừ 20\.000\.000.*01\/12\/2026.*20\.500\.000/.test(r.rows[0]), '2 sổ đã trừ: số tiền đã trừ, ngày, số trong sổ', r);
  ok(r && r.loose === 1 && /Sổ B.*Chưa trừ khỏi ví nào.*30\.000\.000/.test(r.rows[1]) && /đếm hai lần/.test(r.t), '3 sổ chưa trừ ví: nhắc kiểm tra đếm hai lần', r);
  if (process.env.ANH) await p.screenshot({ path: process.env.ANH + '/vi-vcb.png' });
  r = await box(p, 3); ok(r && !r.rows.length && /Không gồm/.test(r.t) && !/đếm hai lần/.test(r.t), '4 ngân hàng khác: chỉ ghi không gồm sổ', r);
  ok(await box(p, 1) === null && await box(p, 4) === null && await box(p, 11) === null, '5 tiền mặt không liên quan, thẻ tín dụng, sổ: không có khung');
  await box(p, 2); await p.locator('.wq-sv').first().click();
  ok(await p.evaluate(() => /Sổ A/.test(document.querySelector('#appModalBody h3').textContent)), '6 bấm dòng sổ thì mở sổ');
  ok(await p.evaluate(() => JSON.stringify([wallets, txs])) === before, '7 chỉ xem, không đổi số liệu');
  r = await p.evaluate(() => { hideBal = true; openWalletQuick(2); return document.querySelector('.wq-sav').textContent; });
  ok(!/\d\.\d{3}\.\d{3}/.test(r), '8 đang ẩn số dư thì khung cũng ẩn số tiền', r);
  ok(!p.errs.length, '9 không lỗi JS', p.errs); await p.context().close();

  p = await open(VI); ok(await box(p, 2) === null, '10 chưa có sổ nào thì không hiện khung'); await p.context().close();
  p = await open([...VI, so(14, 'Sổ nhà', 9000000)]); r = await box(p, 2); ok(r && r.loose === 1, '11 sổ không ghi ngân hàng, chưa trừ ví: vẫn nhắc', r); await p.context().close();

  for (const sk of ['gold', 'sky', 'red', 'mono', 'apple', 'dem', 'ngoc']) {
    p = await open([...VI, ...SO], sk); await box(p, 2); await p.waitForTimeout(400);
    r = await p.evaluate(() => {
      const n = c => c.match(/[\d.]+/g).map(Number), L = a => a.slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
      const bgOf = e => { for (; e; e = e.parentElement) { const b = n(getComputedStyle(e).backgroundColor); if (b.length < 4 || b[3] >= .9) return b; } return [255, 255, 255]; };
      const m = [...document.querySelectorAll('.wq-sav-t,.wq-sav p,.wq-sv b,.wq-sv small,.wq-sv em')].map(e => { const cs = getComputedStyle(e), bg = bgOf(e), fg = n(cs.color).slice(0, 3).map((v, i) => v * +cs.opacity + bg[i] * (1 - cs.opacity)), a = L(fg), b = L(bg); return [e.className || e.tagName, +((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(2)]; });
      return { low: m.filter(x => x[1] < 4.5), wide: document.querySelector('.wq-sav').scrollWidth > document.querySelector('.wq-sav').clientWidth + 1 };
    });
    ok(!r.low.length && !r.wide, '12 ' + sk + ': chữ đủ rõ, không tràn ngang', r);
    if (process.env.ANH && sk === 'red') await p.screenshot({ path: process.env.ANH + '/vi-vcb-red.png' });
    await p.context().close();
  }
  await browser.close();
  console.log((fail ? '❌' : '✅') + ' walletsav144: ' + pass + ' đạt, ' + fail + ' lỗi'); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fail ? 1 : 0);
})();
