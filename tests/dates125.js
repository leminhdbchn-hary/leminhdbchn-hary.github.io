/* Kiểm thử v125: ngày tháng theo giờ Việt Nam – Tổng quan sáng sớm ngày 1 không lấy nhầm số tháng cũ;
   Báo cáo ngày 31: lùi/tiến đúng từng tháng, "So với kỳ trước" so đúng tháng trước.
   Chạy: python3 -m http.server 8765  rồi  node tests/dates125.js */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/index.html';
let pass = 0, fail = 0; const fails = [];
function ok(c, n, x) { if (c) pass++; else { fail++; fails.push(n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 500) : '')); } }
const tx = (id, type, amount, group, item, date) => ({ id, type, amount, group, item, walletId: 1, date, time: '00:30' });
const SEED = { tc_cloud_gate_skip: '1', tc_onboarded: '1', tc_swipe_hint: '1',
  tc_wallets: JSON.stringify([{ id: 1, name: 'Tiền mặt', type: 'cash', balance: 5000000 }]),
  tc_txs: JSON.stringify([tx(1, 'chi', 9000000, 'Con cái', 'Sữa', '2026-12-10'), tx(2, 'thu', 45000000, 'Lương', 'Lương', '2026-12-05'),
    tx(3, 'chi', 111000, 'Ăn uống', 'Cafe', '2026-11-12'), tx(4, 'chi', 77000, 'Ăn uống', 'Cafe', '2027-01-01')]) };
(async () => {
  const browser = await chromium.launch(), errs = [];
  const at = async iso => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' }), p = await ctx.newPage();
    p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.dismiss());
    await p.clock.install({ time: new Date(iso) });
    await p.addInitScript(s => Object.entries(s).forEach(([k, v]) => localStorage.setItem(k, v)), SEED);
    await p.goto(BASE); await p.clock.runFor(1500); return p;
  };
  /* 1. Tổng quan quanh giao thừa */
  const home = p => p.evaluate(() => { showScreen('home'); const g = i => document.getElementById(i).textContent; return [g('monthTitle').split(' ')[1], g('mThu'), g('mChi')].join('|'); });
  for (const [iso, want] of [['2026-12-31T23:30:00+07:00', '12/2026|45.000.000|9.000.000'], ['2027-01-01T00:40:00+07:00', '1/2027|0|77.000'],
    ['2027-01-01T06:59:00+07:00', '1/2027|0|77.000'], ['2027-01-01T07:30:00+07:00', '1/2027|0|77.000']]) {
    const p = await at(iso), r = await home(p); ok(r === want, '1 Tổng quan lúc ' + iso, r); await p.context().close();
  }
  /* 2. Báo cáo tháng mở vào ngày 31 */
  const p = await at('2026-12-31T10:00:00+07:00');
  const r = await p.evaluate(() => {
    showScreen('report'); setPeriod('month', document.querySelectorAll('.period-tabs button')[2]);
    const L = () => document.getElementById('rangeLabel').textContent.replace('Tháng ', ''), o = [L()];
    const cmp = document.getElementById('repExtras').innerText.match(/So với kỳ trước[\s\S]*?Chi theo ví/)[0].replace(/\s+/g, ' ');
    for (const d of [-1, -1, -1, 1, 1, 1, 1, 1, 1]) { navPeriod(d); o.push(L()); }
    return { o: o.join(' '), cmp };
  });
  ok(r.o === '12/2026 11/2026 10/2026 9/2026 10/2026 11/2026 12/2026 1/2027 2/2027 3/2027', '2 bấm ‹ › đi đúng từng tháng', r.o);
  ok(/Con cái 9\.000\.000 trước 0/.test(r.cmp) && /Ăn uống 0 trước 111\.000/.test(r.cmp), '3 "So với kỳ trước" so với tháng 11', r.cmp);
  ok(!errs.length, '4 không lỗi JS', errs);
  await browser.close();
  console.log('✔ Đạt: ' + pass + '   ✘ Lỗi: ' + fail); fails.forEach(f => console.log('  ✘ ' + f)); process.exit(fail ? 1 : 0);
})();
