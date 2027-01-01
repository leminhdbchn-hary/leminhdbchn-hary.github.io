/* Kiểm thử v126: (1) nhắc hạn thẻ tín dụng + đáo hạn sổ tiết kiệm, (2) Lịch sử hiện dần, (3) Tổng quan bỏ Thu/Chi lặp,
   (4) ngân sách tách nhóm chưa đặt, (5) số trên biểu đồ 12 tháng không đè nhau, tên khoản vay không bị cắt.
   Chạy: python3 -m http.server 8765  rồi  node tests/kaizen126.js */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/index.html';
let pass = 0, fail = 0; const fails = [];
function ok(c, n, x) { if (c) pass++; else { fail++; fails.push(n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 700) : '')); } }
const NOW = '2026-12-28T10:00:00+07:00';
const D = k => new Date(Date.UTC(2026, 11, 28) + k * 864e5).toISOString().slice(0, 10);
const chi = (id, amount, group, item, walletId, date) => ({ id, type: 'chi', amount, group, item, walletId, date, time: '08:00' });
const sav = (id, name, mat, x) => Object.assign({ id, name, type: 'saving', balance: 2e8, rate: 6, termMonths: 6, depositDate: '2026-07-01', maturityDate: mat, payTiming: 'end', maturityAction: 'renew_all' }, x);
const card = (id, name, balance, dueDay, x) => Object.assign({ id, name, type: 'credit', balance, limit: 5e7, dueDay }, x);
const CASH = [{ id: 1, name: 'Tiền mặt', type: 'cash', balance: 5e6 }, { id: 2, name: 'VCB', type: 'bank', balance: 1e7 }];
(async () => {
  const browser = await chromium.launch(), errs = [];
  const open = async (s) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' }), p = await ctx.newPage();
    p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.dismiss());
    await p.clock.install({ time: new Date(NOW) });
    await p.addInitScript(o => { if (sessionStorage.getItem('z')) return; sessionStorage.setItem('z', '1'); Object.entries(o).forEach(([k, v]) => localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v))); },
      Object.assign({ tc_cloud_gate_skip: '1', tc_onboarded: '1', tc_swipe_hint: '1' }, s));
    await p.goto(BASE); await p.clock.runFor(1500); return p;
  };
  const lines = p => p.evaluate(() => { remindOpen = true; showScreen('home'); const c = document.getElementById('remindCard'); return { shown: c.style.display !== 'none', l: [...c.querySelectorAll('.rc-line')].map(x => x.innerText.replace(/\s+/g, ' ')), txt: c.innerText.replace(/\s+/g, ' ') }; });

  /* ---- 1. nhắc hạn ---- */
  let p = await open({
    tc_wallets: CASH.concat([card(3, 'Visa', -8700000, 2), card(4, 'JCB', -3000000, 30, { stmtDay: 15 }), card(5, 'Xa hạn', -1000000, 20), card(6, 'Hết nợ', 0, 30), card(7, 'Không ngày', -500000, 0),
      sav(8, 'Sổ gần', '2027-01-01'), sav(9, 'Sổ xa', '2027-03-01'), sav(10, 'Sổ về ví', '2027-01-02', { maturityAction: 'no_renew', payoutWalletId: '2' })]),
    tc_txs: [chi(1, 1200000, 'Ăn uống', 'Cafe', 4, '2026-12-20')] });
  let r = await lines(p); const find = re => r.l.find(x => re.test(x)) || '';
  ok(/dư nợ 8\.700\.000 Trả thẻ/.test(find(/Visa/)) && /02\/01\/2027/.test(r.txt), '1 thẻ hạn ngày 2 → nhắc 02/01 tháng sau, đủ dư nợ', r);
  ok(/sao kê 1\.800\.000 Trả thẻ/.test(find(/JCB/)), '1b có ngày sao kê: chỉ nhắc nợ đến ngày sao kê (3tr − 1,2tr quẹt sau)', r.l);
  ok(!find(/Xa hạn|Hết nợ|Không ngày|Sổ xa/), '1c không nhắc thẻ xa hạn / hết nợ / không đặt ngày, sổ chưa sắp đáo hạn', r.l);
  ok(/đáo hạn 200\.000\.000 lãi ≈6\.049\.315 · tự gửi tiếp cả gốc và lãi/.test(find(/Sổ gần/)) && /tất toán về VCB/.test(find(/Sổ về ví/)), '1d sổ sắp đáo hạn: gốc, lãi dự tính, cách xử lý', r.l);
  ok(/Cả 7 ngày cần chuẩn bị 10\.500\.000 VND/.test(r.txt) && /Ví chi tiêu đủ tiền \(15\.000\.000\)/.test(r.txt), '1e tổng cần chuẩn bị gồm thẻ (không gồm sổ); tiền có = ví thật, không trừ nợ thẻ hai lần', r.txt);
  r = await p.evaluate(() => { [...document.querySelectorAll('#remindCard .rc-line')].find(x => /JCB/.test(x.innerText)).querySelector('.rc-pay').click();
    const v = document.getElementById('ccPayAmt').value; document.getElementById('ccPaySrc').value = '2'; saveCreditPay(4); return { v, card: wallets.find(w => w.id === 4).balance, vcb: wallets.find(w => w.id === 2).balance, left: /JCB/.test(document.getElementById('remindCard').innerText) }; });
  ok(r.v === '1.800.000' && r.card === -1200000 && r.vcb === 8200000 && !r.left, '1f Trả thẻ: điền sẵn số sao kê, trừ ví, hết nhắc', r);
  await p.context().close();

  /* ---- 2. Lịch sử hiện dần ---- */
  const many = Array.from({ length: 400 }, (_, i) => chi(i + 1, 10000, 'Ăn uống', i % 2 ? 'Cafe' : 'Ăn trưa', 1, D(-Math.floor(i / 40))));
  p = await open({ tc_wallets: CASH, tc_txs: many });
  r = await p.evaluate(() => { showScreen('history'); const n = () => document.querySelectorAll('#historyList .tx-item').length; return { n: n(), sum: document.getElementById('historySum').innerText, res: histRes.length, day2: document.querySelectorAll('#historyList .dh-sum')[1].innerText, more: document.getElementById('histMore').textContent }; });
  ok(r.n === 60 && r.res === 400 && /400 giao dịch/.test(r.sum) && /4\.000\.000/.test(r.sum) && /400\.000/.test(r.day2) && /340 giao dịch cũ hơn/.test(r.more), '2 mở Lịch sử chỉ vẽ 60, tổng cả kỳ và tổng từng ngày vẫn đủ', r);
  let n = 0; for (let i = 0; i < 25 && n < 400; i++) { await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await p.clock.runFor(100); await new Promise(z => setTimeout(z, 60)); n = await p.evaluate(() => document.querySelectorAll('#historyList .tx-item').length); }
  ok(n === 400 && await p.evaluate(() => !document.getElementById('histMore')), '2b cuộn xuống tự hiện hết 400', n);
  r = await p.evaluate(() => { const n = () => document.querySelectorAll('#historyList .tx-item').length; deleteTx(400); const a = n(); setHistF('q', 'cafe'); const b = n(), c = histRes.length; clearHistF(); setSelMode(true); selAll(); histShowMore(); return { a, b, c, sel: document.querySelectorAll('#historyList .tx-item.sel').length, n: n(), cnt: document.getElementById('selCount').textContent }; });
  ok(r.a === 399 && r.b === 60 && r.c === 199, '2c xoá giữa chừng không bị thu lại; đổi bộ lọc thì về đợt đầu, vẫn tìm trên toàn bộ', r);
  ok(r.cnt === 'Đã chọn 399' && r.sel === r.n, '2d Chọn › Tất cả: chọn cả phần chưa hiện, hiện thêm vẫn giữ dấu chọn', r);
  await p.context().close();

  /* ---- 3, 4, 5 ---- */
  const W = [{ id: 1, name: 'Tiền mặt', type: 'cash', balance: 383600000 }];
  const inc = Array.from({ length: 11 }, (_, i) => ({ id: 900 + i, type: 'thu', amount: 33300000, group: 'Lương', item: 'Lương', walletId: 1, date: '2026-' + String(i + 2).padStart(2, '0') + '-05', time: '08:00' }));
  p = await open({ tc_wallets: W, tc_budgets: { 'Ăn uống': 6000000 }, tc_txs: [chi(1, 3000000, 'Ăn uống', 'Cafe', 1, '2026-12-10'), chi(2, 5900000, 'Con cái', 'Sữa', 1, '2026-12-28')].concat(inc),
    tc_loans: [{ id: 1, name: 'Masteri West Heights', type: 'consumer', principal: 2.45e9, rate: 8.5, termMonths: 300, startDate: '2024-06-30', interestDay: 30, history: [], paidBefore: 0, balance: 2.45e9, status: 'active' }] });
  r = await p.evaluate(() => { showScreen('home'); const t = document.getElementById('screen-home').innerText; return { mini: !!document.querySelector('.minibar-row'), thu: document.getElementById('mThu').textContent, bar: document.getElementById('homeBudget').innerText.replace(/\s+/g, ' '), cls: document.getElementById('homeBudget').className, today: document.getElementById('todayLine').innerText, tk: /Tiết kiệm\n33/.test(t) }; });
  ok(!r.mini && r.thu === '33.300.000' && !r.tk, '3 Tổng quan chỉ còn một chỗ hiện Thu/Chi/Còn lại', r);
  ok(/50% · 3\.000\.000 \/ 6\.000\.000/.test(r.bar) && !/over/.test(r.cls) && /5,9tr/.test(r.today) && /còn 750k theo ngân sách/.test(r.today), '4 thanh ngân sách + dòng Hôm nay chỉ tính nhóm có ngân sách', r);
  r = await p.evaluate(() => { showScreen('budget'); return document.querySelector('.bd-sum').innerText.replace(/\s+/g, ' '); });
  ok(/Đã chi tháng 12 3\.000\.000 Ngân sách 6\.000\.000 Còn lại 3\.000\.000/.test(r) && /Nhóm chưa đặt ngân sách: đã chi thêm 5\.900\.000/.test(r), '4b màn Ngân sách ghi riêng nhóm chưa đặt', r);
  r = await p.evaluate(() => { showScreen('report'); const v = [...document.querySelectorAll('.bh-chart:not(.sv-chart) .bh-v')], b = v.map(e => e.getBoundingClientRect()); return { n: v.length, over: b.filter((x, i) => i && x.left < b[i - 1].right).length, last: v[v.length - 1].textContent, t: [...document.querySelectorAll('.rep-est')].map(e => e.textContent).join() }; });
  ok(r.n === 12 && r.over === 0 && r.last === '384' && /triệu đồng/.test(r.t), '5 biểu đồ 12 tháng: số không đè nhau, đơn vị ở tiêu đề', r);
  r = await p.evaluate(() => { showScreen('loans'); const e = document.querySelector('#loanMonthBox .ls-row .n'); return { t: e.textContent, w: e.clientWidth, s: e.scrollWidth, v: e.parentNode.querySelector('.v').textContent }; });
  ok(/Masteri West Heights/.test(r.t) && r.s <= r.w && /Gốc.*Lãi/.test(r.v), '5b ô Tổng dư nợ: tên khoản vay hiện đủ khi có cả gốc và lãi', r);
  ok(!errs.length, '6 không lỗi JS', errs);
  await browser.close();
  console.log('✔ Đạt: ' + pass + '   ✘ Lỗi: ' + fail); fails.forEach(f => console.log('  ✘ ' + f)); process.exit(fail ? 1 : 0);
})();
