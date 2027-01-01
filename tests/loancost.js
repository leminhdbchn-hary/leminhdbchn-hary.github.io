/* Kiểm thử thẻ "Chi phí lãi vay" thu gọn: mặc định chỉ 2 số chính, chi tiết trong "Xem chi tiết".
   Chạy: python3 -m http.server 8765  rồi  node tests/loancost.js   (SHOT=<thư mục> để chụp màn hình) */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/index.html';
let pass = 0, fail = 0; const fails = [];
function ok(c, n, x) { if (c) pass++; else { fail++; fails.push(n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 600) : '')); } }
const ym = k => { const x = new Date(); x.setDate(1); x.setMonth(x.getMonth() + k); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0'); };
const SEED = sk => ({
  tc_skin: sk, tc_cloud_gate_skip: '1', tc_onboarded: '1', tc_swipe_hint: '1', tc_last_backup: String(Date.now()),
  tc_wallets: JSON.stringify([{ id: 1, name: 'Vietcombank', type: 'bank', balance: 5e8, bankCode: 'VCB' }]),
  tc_loans: JSON.stringify([{ id: 1, name: 'Masteri A', type: 'consumer', principal: 3.2e9, rate: 8.5, termMonths: 300, startDate: ym(-30) + '-15', interestDay: 15, history: [], paidBefore: 0, balance: 3.2e9, status: 'active' }])
});
const state = () => {
  const box = document.getElementById('loanCost'), vis = e => !!e && e.getClientRects().length > 0, tog = box.querySelector('.lc-tog');
  const L = c => c.match(/[\d.]+/g).map(Number).slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
  const cr = e => { if (!e) return null; const a = L(getComputedStyle(e).color), b = L(getComputedStyle(box).backgroundColor); return +((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(2); };
  return { h: Math.round(box.getBoundingClientRect().height), txt: box.innerText, tog: tog.textContent, exp: tog.getAttribute('aria-expanded'), mini: vis(box.querySelector('.lc-mini')),
    grid: vis(box.querySelector('.lc-grid')), chart: vis(box.querySelector('.lc-chart')), rows: vis(box.querySelector('.lc-rows')), over: box.scrollWidth > box.clientWidth,
    cTog: cr(tog), cMini: cr(box.querySelector('.lc-mini')), cB: cr(box.querySelector('.lc-mini b')), month: fmtShort(loanCostData().month) };
};
(async () => {
  const browser = await chromium.launch();
  for (const sk of ['gold', 'sky', 'red', 'mono', 'apple', 'dem', 'ngoc']) {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 800 } }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.dismiss());
    await p.addInitScript(s => { if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded', '1'); localStorage.clear(); Object.entries(s).forEach(([k, v]) => localStorage.setItem(k, v)); }, SEED(sk));
    await p.goto(BASE); await p.waitForTimeout(1300);
    await p.evaluate(() => { showScreen('loans'); renderLoans(); }); await p.waitForTimeout(200);
    let r = await p.evaluate(state);
    const h0 = r.h;
    ok(r.mini && !r.grid && !r.chart && !r.rows && r.h <= 120 && r.tog === 'Xem chi tiết ▾' && r.exp === 'false', sk + ' 1 mặc định thu gọn (≤120px), ẩn bảng số, biểu đồ, từng khoản', r);
    ok(r.txt.includes('Lãi đã trả tháng này: ' + r.month) && /Lãi còn phải trả đến đáo hạn: khoảng [\d,]+ (triệu|tỷ)/.test(r.txt) && !r.over, sk + ' 2 bản gọn có 2 số chính, không tràn ngang', r);
    ok(r.cTog >= 4.5 && r.cMini >= 4.5 && r.cB >= 4.5, sk + ' 3 chữ đủ rõ (≥4,5)', r);
    if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '/' + sk + '-gon.png' });
    await p.click('#loanCost .lc-tog'); await p.evaluate(() => renderLoans());
    r = await p.evaluate(state);
    ok(!r.mini && r.grid && r.chart && r.rows && r.h > h0 * 2 && r.tog === 'Thu gọn ▴' && r.exp === 'true' && /Masteri A/.test(r.txt), sk + ' 4 Xem chi tiết: hiện đủ, vẽ lại vẫn mở', r);
    if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '/' + sk + '-mo.png' });
    await p.click('#loanCost .lc-tog'); r = await p.evaluate(state);
    ok(r.h === h0 && r.mini && !r.grid, sk + ' 5 Thu gọn: về như cũ', r);
    ok(!errs.length, sk + ' 6 không lỗi JS', errs);
    await ctx.close();
  }
  await browser.close();
  console.log((fail ? '❌' : '✅') + ' loancost: ' + pass + ' đạt, ' + fail + ' lỗi'); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fail ? 1 : 0);
})();
