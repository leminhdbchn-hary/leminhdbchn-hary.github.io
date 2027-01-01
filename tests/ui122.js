/* Kiểm thử v122: thẻ khoản vay gọn (tóm tắt + "Kỳ tới", chi tiết trong "Xem chi tiết") và thẻ "Chi phí lãi vay" ghi rõ.
   Chạy: python3 -m http.server 8765  rồi  node tests/ui122.js */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/index.html';
let pass = 0, fail = 0; const fails = [];
function ok(c, n, x) { if (c) pass++; else { fail++; fails.push(n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 600) : '')); } }
const ym = k => { const x = new Date(); x.setDate(1); x.setMonth(x.getMonth() + k); return x.toISOString().slice(0, 7); };
const SEED = sk => ({
  tc_skin: sk, tc_cloud_gate_skip: '1', tc_onboarded: '1', tc_swipe_hint: '1', tc_last_backup: String(Date.now()),
  tc_wallets: JSON.stringify([{ id: 1, name: 'Vietcombank', type: 'bank', balance: 5e8, bankCode: 'VCB' }]),
  tc_loans: JSON.stringify([
    /* vay mua nhà 25 năm – tự đánh dấu đã trả các kỳ đã qua → lịch sử dài */
    { id: 1, name: 'Masteri A', bankName: 'Vietcombank', type: 'consumer', principal: 3.2e9, rate: 8.5, termMonths: 300, startDate: ym(-30) + '-15', interestDay: 15, history: [], paidBefore: 0, balance: 3.2e9, status: 'active' },
    /* thấu chi quá hạn 2 kỳ (tắt tự thu) */
    { id: 2, name: 'Thấu chi TCB', bankName: 'Techcombank', type: 'overdraft', principal: 1e8, rate: 10, termMonths: 12, startDate: ym(-3) + '-10', interestDay: 10, history: [], paidBefore: 0, balance: 1e8, status: 'active', autoPay: '' },
    { id: 3, name: 'Vay cũ', type: 'consumer', principal: 5e7, rate: 9, termMonths: 12, startDate: ym(-14) + '-05', interestDay: 5, history: [], paidBefore: 0, balance: 0, status: 'closed' },
    { id: 4, name: 'Vay thiếu kỳ hạn', type: 'consumer', principal: 2e7, rate: 9, history: [], paidBefore: 0, balance: 2e7, status: 'active' }])
});
async function page(browser, sk) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.dismiss());
  await p.addInitScript(s => { if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded', '1'); localStorage.clear(); Object.entries(s).forEach(([k, v]) => localStorage.setItem(k, v)); }, SEED(sk));
  await p.goto(BASE); await p.waitForTimeout(1300);
  await p.evaluate(() => { showScreen('loans'); renderLoans(); }); await p.waitForTimeout(200);
  return { p, ctx, errs };
}
const VIS = `e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden'`;
(async () => {
  const browser = await chromium.launch();
  let { p, ctx, errs } = await page(browser, 'gold');

  /* 1. thẻ gọn mặc định */
  let r = await p.evaluate(VIS => { const vis = eval(VIS); const it = document.getElementById('loanItem_1');
    return { h: Math.round(it.getBoundingClientRect().height), hist: (loans.find(l => l.id === 1).history || []).length, txt: it.innerText,
      sum: vis(it.querySelector('.ld-sum')), next: vis(it.querySelector('.ld-next')), more: vis(it.querySelector('.ld-more')), grid: vis(it.querySelector('.loan-grid')), bar: vis(it.querySelector('.bar-bg')),
      acts: [...it.querySelectorAll('.ld-acts button')].map(b => b.textContent) }; }, VIS);
  ok(r.hist >= 20 && r.h < 330, '1 thẻ Masteri A gọn (<330px) dù có ' + r.hist + ' lần trả', r.h);
  ok(r.sum && r.next && r.bar && !r.more && !r.grid, '1b chỉ hiện tóm tắt, thanh % và "Kỳ tới"; chi tiết ẩn', r);
  ok(/Đã trả gốc \d+% · lãi suất 8\.5%\/năm/.test(r.txt) && /Gốc\/tháng 10\.666\.667/.test(r.txt) && /Kỳ tới \d\d\/\d\d: gốc 10\.666\.667 · lãi [\d.]+/.test(r.txt) && /còn \d+ ngày/.test(r.txt) && !/Gốc 10\.666\.667 VND • Lãi/.test(r.txt), '1c dòng tóm tắt đúng, không liệt kê từng lần trả', r.txt.slice(0, 400));
  ok(r.acts.join('|') === 'Xem chi tiết ▾|Ghi nhận trả nợ', '1d hai nút: Xem chi tiết, Ghi nhận trả nợ', r.acts);

  /* 2. Xem chi tiết → hiện đủ; lịch sử 3 lần gần nhất + "Xem cả N lần trả" */
  r = await p.evaluate(VIS => { const vis = eval(VIS); const it = document.getElementById('loanItem_1'); it.querySelector('.ld-tog').click();
    const rows = [...it.querySelectorAll('.loan-hist-row')]; const out = { tog: it.querySelector('.ld-tog').textContent, grid: vis(it.querySelector('.loan-grid')), acts: vis(it.querySelector('.loan-actions')),
      head: (it.querySelector('.ld-hist-h') || {}).textContent, shown: rows.filter(vis).length, n: rows.length, all: (it.querySelector('.lh-all') || {}).textContent, txt: it.innerText };
    it.querySelector('.lh-all').click(); out.shown2 = [...it.querySelectorAll('.loan-hist-row')].filter(vis).length; return out; }, VIS);
  ok(r.tog === 'Thu gọn ▴' && r.grid && r.acts && /Lãi cộng dồn đến hôm nay/.test(r.txt) && /Lịch trả nợ/.test(r.txt) && /Sửa khoản vay/.test(r.txt), '2 Xem chi tiết: hiện số liệu, Lịch trả nợ, Sửa/Xoá', r.tog);
  ok(r.head === 'Lịch sử trả nợ (' + r.n + ' lần)' && r.shown === 3 && r.all === 'Xem cả ' + r.n + ' lần trả' && r.shown2 === r.n, '2b lịch sử: 3 lần gần nhất, bấm "Xem cả" hiện hết', r);

  /* 3. vẽ lại vẫn giữ trạng thái mở; Thu gọn thì ẩn lại */
  r = await p.evaluate(() => { renderLoans(); const a = document.getElementById('loanItem_1').classList.contains('ld-open'); document.querySelector('#loanItem_1 .ld-tog').click(); renderLoans();
    return { a, b: document.getElementById('loanItem_1').classList.contains('ld-open'), t: document.querySelector('#loanItem_1 .ld-tog').textContent }; });
  ok(r.a && !r.b && r.t === 'Xem chi tiết ▾', '3 giữ trạng thái mở khi vẽ lại; Thu gọn thì đóng', r);

  /* 4. "Ghi nhận trả nợ" mở hộp trả nợ ngay cả khi thẻ đang thu gọn */
  r = await p.evaluate(VIS => { const vis = eval(VIS); document.querySelector('#loanItem_1 .ld-pay').click(); return { box: vis(document.getElementById('loanPayBox_1')), open: document.getElementById('loanItem_1').classList.contains('ld-open') }; }, VIS);
  ok(r.box && !r.open, '4 Ghi nhận trả nợ: mở hộp trả nợ, không cần mở chi tiết', r);

  /* 5. khoản quá hạn: "Chưa trả từ", cộng đủ các kỳ quá hạn, nền đỏ */
  r = await p.evaluate(() => { const l = loans.find(x => x.id === 2), it = document.getElementById('loanItem_2'), n = it.querySelector('.ld-next');
    const od = loanDueUntil(l, addDays(todayStr(), -1)); return { od: n.classList.contains('od'), t: n.innerText, i: od.i, cnt: od.iCount, sm: getComputedStyle(n.querySelector('small')).color }; });
  ok(r.od && /^Chưa trả từ \d\d\/\d\d: lãi /.test(r.t) && r.t.includes('lãi ' + new Intl.NumberFormat('vi-VN').format(r.i)) && r.cnt >= 2 && /⚠ quá hạn \d+ ngày/.test(r.t), '5 quá hạn: "Chưa trả từ", tổng lãi ' + r.cnt + ' kỳ, cảnh báo', r);

  /* 6. khoản đã tất toán / thiếu kỳ hạn: nhãn vẫn hiện ngoài phần chi tiết */
  r = await p.evaluate(VIS => { const vis = eval(VIS); const b3 = document.querySelector('#loanItem_3 .loan-badge'), b4 = document.querySelector('#loanItem_4 .loan-badge');
    return { c: vis(b3) && /Đã tất toán/.test(b3.textContent), m: vis(b4) && /Thiếu kỳ hạn/.test(b4.textContent), pay3: !!document.querySelector('#loanItem_3 .ld-pay') }; }, VIS);
  ok(r.c && r.m && !r.pay3, '6 nhãn Đã tất toán / Thiếu kỳ hạn hiện ngay; khoản tất toán không có nút trả nợ', r);

  /* 7. thẻ Chi phí lãi vay ghi rõ */
  r = await p.evaluate(() => { document.querySelector('#loanCost .lc-tog').click(); const box = document.getElementById('loanCost'), d = loanCostData(), x = d.per.find(y => y.id === 1);
    const row = [...box.querySelectorAll('.lc-row')].find(e => /Masteri A/.test(e.innerText));
    return { wide: box.querySelector('.lc-wide span').textContent, row: row && row.innerText, mat: x && dmy(x.mat), txt: box.innerText }; });
  ok(r.wide === 'Tổng lãi còn phải trả từ nay đến đáo hạn (mọi khoản, dự báo)', '7 tiêu đề tổng ghi rõ "từ nay đến đáo hạn"', r.wide);
  ok(r.row && /^Masteri A\n/.test(r.row) && /Lãi đã trả [\d,]+ (triệu|tỷ)/.test(r.row) && r.row.includes('Lãi còn phải trả đến ' + r.mat) && /\(còn \d+ năm( \d+ tháng)?\): khoảng [\d,]+ tỷ · TB [\d,]+ triệu\/tháng/.test(r.row), '7b từng khoản: lãi đã trả, lãi còn phải trả đến ngày đáo hạn, còn bao lâu, TB mỗi tháng', r.row);
  ok(!/~|Tổng lãi cả khoản/.test(r.txt) && /không phải dư nợ/.test(r.txt), '7c bỏ dấu "~" dễ nhầm, ghi rõ là tiền lãi không phải dư nợ', r.txt.slice(0, 500));
  ok(!errs.length, '8 không lỗi JS (gold)', errs);
  await ctx.close();

  /* 9. giao diện sáng / tối giản: nút đủ rõ, không lỗi */
  for (const sk of ['sky', 'apple', 'mono', 'dem', 'ngoc']) {
    ({ p, ctx, errs } = await page(browser, sk));
    r = await p.evaluate(() => {
      const L = c => { const m = c.match(/[\d.]+/g).map(Number); return m.slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0); };
      const bgOf = e => { while (e) { const b = getComputedStyle(e).backgroundColor; const a = /rgba/.test(b) ? +b.match(/[\d.]+/g)[3] : 1; if (a >= .9) return b; e = e.parentElement; } return 'rgb(255,255,255)'; };
      const cr = e => { const a = L(getComputedStyle(e).color), b = L(bgOf(e)); return +((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(2); };
      return { pay: cr(document.querySelector('.ld-pay')), tog: cr(document.querySelector('.ld-tog')), next: cr(document.querySelector('.ld-next .t')), sum: cr(document.querySelector('.ld-sum b')) };
    });
    ok(r.pay >= 4.5 && r.tog >= 4.5 && r.next >= 4.5 && r.sum >= 4.5 && !errs.length, '9 ' + sk + ': chữ nút và tóm tắt đủ rõ (≥4,5)', { r, errs });
    await ctx.close();
  }
  await browser.close();
  console.log((fail ? '❌' : '✅') + ' ui122: ' + pass + ' đạt, ' + fail + ' lỗi'); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fail ? 1 : 0);
})();
