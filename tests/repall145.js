/* Kiểm thử v145: ô tích "Gồm cả khoản không tính vào thu chi" ở Báo cáo.
   Chạy: python3 -m http.server 8765  rồi  node tests/repall145.js   (ANH=<thư mục> để chụp màn hình) */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/index.html';
let pass = 0, fail = 0; const fails = [];
function ok(c, n, x) { if (c) pass++; else { fail++; fails.push(n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 600) : '')); } }
const T = (id, type, amount, group, item, date, x) => Object.assign({ id, type, amount, group, item, date, time: '09:00', walletId: 1, note: '' }, x);
const TXS = [
  T(1, 'thu', 10000000, 'Lương', 'Lương', '2026-12-05'), T(2, 'chi', 2000000, 'Ăn uống', 'Cafe', '2026-12-06'),
  T(3, 'chi', 300000, 'Ăn uống', 'Cafe', '2026-12-07', { noCF: true }), T(4, 'chi', 500000, 'Khác', 'Cho vay', '2026-12-08', { debtId: 9 }),
  T(5, 'thu', 400000, 'Thu hồi nợ', 'Thu hồi nợ', '2026-12-09', { walletId: 2 }),
  { id: 6, type: 'family', dir: 'in', person: 'Vợ', amount: 1000000, walletId: 1, date: '2026-12-10', time: '09:00', note: '' },
  { id: 7, type: 'family', dir: 'out', person: 'Mẹ', amount: 700000, walletId: 1, date: '2026-12-11', time: '09:00', note: '' },
  { id: 8, type: 'transfer', amount: 5000000, fromName: 'Tiền mặt', toName: 'Ngân hàng', date: '2026-12-12', time: '09:00' },
  T(9, 'chi', 1000000, 'Ăn uống', 'Cafe', '2026-11-06'), T(10, 'chi', 600000, 'Ăn uống', 'Cafe', '2026-11-07', { noCF: true })];
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
  await p.clock.setFixedTime(new Date('2026-12-20T10:00:00'));
  await p.addInitScript(t => { localStorage.clear(); Object.entries({ tc_cloud_gate_skip: '1', tc_onboarded: '1', tc_swipe_hint: '1', tc_last_backup: String(Date.now()), tc_txs: t,
    tc_wallets: JSON.stringify([{ id: 1, name: 'Tiền mặt', type: 'cash', balance: 9000000 }, { id: 2, name: 'Ngân hàng', type: 'bank', balance: 5000000 }]) }).forEach(([k, v]) => localStorage.setItem(k, v)); }, JSON.stringify(TXS));
  await p.goto(BASE); await p.waitForTimeout(1000);
  await p.evaluate(() => { showScreen('report'); goReportMonth(new Date(2026, 11, 1)); });
  const S = async () => { await p.waitForTimeout(1200); return p.evaluate(() => { const g = i => document.getElementById(i).textContent; return { thu: g('repThu'), chi: g('repChi'), net: g('repNet'), note: g('repAllNote'), cat: g('repCatList'), thuL: g('repThuList'), trend: g('repTrend'), ex: g('repExtras'), donut: g('repDonut'), fam: getComputedStyle(document.getElementById('repFam')).display }; }); };
  const before = await p.evaluate(() => JSON.stringify([txs, wallets]));
  let r = await S();
  ok(r.thu === '10.000.000' && r.chi === '2.000.000', '1 mặc định không tính', r);
  ok(/Đang bỏ ra 5 khoản: thu 1\.400\.000, chi 1\.500\.000/.test(r.note), '2 ghi rõ phần đang bỏ ra', r.note);
  ok(r.fam !== 'none', '3 tắt: vẫn có khung Gia đình hỗ trợ');
  await p.locator('.rep-all-row').click(); r = await S();
  ok(r.thu === '11.400.000' && r.chi === '3.500.000' && r.net === '+7.900.000', '4 tích: cộng cả, không gồm chuyển ví', r);
  ok(/Đang gồm thêm 5 khoản/.test(r.note) && r.fam === 'none', '5 tích: ghi chú đổi, không lặp tiền gia đình', r);
  ok(/Tiền gia đình/.test(r.cat) && /2\.300\.000/.test(r.cat) && /Tiền gia đình/.test(r.thuL) && /Tiền gia đình/.test(r.donut), '6 chi/thu theo nhóm khớp', r);
  ok(/Thu 11(,4)?tr/.test(r.trend) && /Chi 3,5tr/.test(r.trend), '7 biểu đồ 6 tháng khớp', r.trend);
  ok(/trước 1\.600\.000/.test(r.ex) && /đang gồm cả/.test(r.ex) && /để dành được 7\.900\.000/.test(r.ex), '8 so kỳ trước và tỷ lệ tiết kiệm khớp', r.ex);
  if (process.env.ANH) { await p.waitForTimeout(500); await p.screenshot({ path: process.env.ANH + '/bat.png' }); }
  const d = await p.evaluate(() => { toggleRepDetail('chi'); repOpenItems.add('Cafe'); repOpenItems.add('Đưa cho gia đình'); renderRepDetail(repInRange); const b = document.getElementById('repDetail'); return { t: b.textContent, all: [...b.querySelectorAll('.rep-nocf-all')].map(x => x.textContent), one: b.querySelectorAll('.rep-nocf').length, go: [...b.querySelectorAll('.rep-all')].map(x => x.getAttribute('onclick')) }; });
  ok(/tổng 3\.500\.000/.test(d.t) && /Đưa cho Mẹ/.test(d.t) && /Cho vay/.test(d.t), '9 chi tiết liệt kê đủ', d);
  ok(d.all.length === 1 && /1 giao dịch/.test(d.all[0]) && d.one === 2, '10 nút "Không tính" chỉ ở khoản đang được tính', d);
  ok(d.go.some(x => /family/.test(x)), '11 tiền gia đình mở đúng màn', d.go);
  await p.evaluate(() => openRepGroup('Tiền gia đình')); ok(/Đưa cho gia đình/.test(await p.locator('#repDetail').textContent()), '12 bấm nhóm trong biểu đồ tròn');
  await p.evaluate(() => { repWalletId = '2'; renderReport(); }); r = await S(); ok(r.thu === '400.000' && r.chi === '0', '13 lọc ví cùng lúc', r);
  await p.evaluate(() => { repWalletId = ''; navPeriod(-1); }); r = await S(); ok(r.chi === '1.600.000', '14 đổi kỳ vẫn giữ lựa chọn', r);
  ok(await p.evaluate(() => JSON.stringify([txs, wallets])) === before, '15 chỉ xem, không đổi số liệu');
  await p.evaluate(() => { showScreen('home'); renderHome(); }); ok(await p.evaluate(() => document.getElementById('mChi').textContent) === '2.000.000', '16 Tổng quan không đổi');
  await p.evaluate(() => openMonthDetail('chi')); r = await S(); ok(r.chi === '2.000.000' && !await p.locator('#repAllChk').isChecked(), '17 mở từ Tổng quan: tự tắt, khớp số', r);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '18 không tràn ngang');
  ok(!errs.length, '19 không lỗi JS', errs);
  await browser.close(); console.log('repall145: đạt ' + pass + ', lỗi ' + fail); fails.forEach(f => console.log('  ✗ ' + f)); process.exit(fail ? 1 : 0);
})();
