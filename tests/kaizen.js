/* Kiểm thử v116 (kaizen): chi phí lãi vay, nhắc hạn từng khoản vay, ghi định kỳ một chạm, cảnh báo chi bất thường, thông báo nhắc nợ.
   Chạy: python3 -m http.server 8765  rồi  node tests/kaizen.js */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/index.html';
let pass = 0, fail = 0; const fails = [];
function ok(c, n, x) { if (c) pass++; else { fail++; fails.push(n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 700) : '')); } }
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.dismiss());
  await p.addInitScript(() => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1'); localStorage.clear(); ['tc_cloud_gate_skip', 'tc_onboarded', 'tc_swipe_hint'].forEach(k => localStorage.setItem(k, '1')); localStorage.setItem('tc_last_backup', String(Date.now()));
    const D = k => { const x = new Date(); x.setDate(x.getDate() + k); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
    const M = (k, day) => { const x = new Date(); x.setDate(1); x.setMonth(x.getMonth() + k); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0'); };
    localStorage.setItem('tc_wallets', JSON.stringify([{ id: 1, name: 'Tiền mặt', type: 'cash', balance: 5000000 }, { id: 2, name: 'VCB', type: 'bank', balance: 90000000 }]));
    const T = []; let id = 1;
    /* 3 tháng trước: Ăn uống ~3tr/tháng, Mua sắm ~1tr; tháng này Ăn uống 6tr (bất thường), Mua sắm 1,1tr (bình thường) */
    for (const k of [-1, -2, -3]) { T.push({ id: id++, type: 'chi', amount: 3000000, group: 'Ăn uống', item: 'Ăn trưa', walletId: 1, date: M(k, 10) }); T.push({ id: id++, type: 'chi', amount: 1000000, group: 'Mua sắm', item: 'Mua sắm khác', walletId: 1, date: M(k, 12) }); }
    T.push({ id: id++, type: 'chi', amount: 6000000, group: 'Ăn uống', item: 'Ăn trưa', walletId: 1, date: M(0, 1) });
    T.push({ id: id++, type: 'chi', amount: 1100000, group: 'Mua sắm', item: 'Mua sắm khác', walletId: 1, date: M(0, 1) });
    T.push({ id: id++, type: 'chi', amount: 200000, group: 'Ngân hàng', item: 'Trả lãi vay', walletId: 2, date: M(0, 1), note: 'lãi thẻ' }); /* tự ghi tay */
    localStorage.setItem('tc_txs', JSON.stringify(T));
    /* khoản vay có lịch sử trả lãi */
    const L = { v: 2, id: 9, type: 'overdraft', name: 'Thấu chi VCB', principal: 1e9, paidBefore: 0, balance: 1e9, startDate: M(-4, 15), termMonths: 12, rate: 5.4, rateChanges: [], interestDay: new Date(D(3) + 'T00:00:00').getDate(), iPaid: 0, status: 'active', autoPay: '',
      history: [{ id: 'h1', date: M(-2, 1), principal: 0, interest: 4500000, iCount: 1, external: true, markOnly: true }, { id: 'h2', date: M(-1, 1), principal: 0, interest: 4400000, iCount: 1, external: true, markOnly: true }] };
    localStorage.setItem('tc_loans', JSON.stringify([L]));
    /* khoản định kỳ đến hạn trong 7 ngày */
    localStorage.setItem('tc_recurring', JSON.stringify([{ id: 77, type: 'chi', name: 'Tiền internet', amount: 250000, group: 'Hóa đơn', item: 'Internet', walletId: '1', day: new Date(D(2) + 'T00:00:00').getDate(), lastLoggedYm: D(2).slice(0, 7) === D(0).slice(0, 7) ? null : D(0).slice(0, 7) }]));
  });
  await p.goto(BASE); await p.waitForTimeout(1800);
  /* ---- 1. chi phí lãi vay ---- */
  const lc = await p.evaluate(() => { loans[0].iPaid = loanSchedule(loans[0]).filter(s => s.due < todayStr()).length; showScreen('loans'); renderLoans(); const d = loanCostData(); const box = document.getElementById('loanCost'); box.querySelector('.lc-tog').click(); return { d: { month: d.month, year: d.year, all: d.all, remain: d.remain, per: d.per.map(x => [x.name, x.paid, x.remain > 0]), manual: d.manual, bars: d.months.length }, txt: box && box.innerText, shown: box && box.style.display !== 'none' }; });
  ok(lc.shown && lc.d.all === 9100000 && lc.d.manual === 200000 && lc.d.per[0][1] === 8900000 && lc.d.per[0][2] && lc.d.remain > 0 && lc.d.bars === 12, '1 chi phí lãi vay: đã trả 8,9tr (lịch sử) + 200k tự ghi = 9,1tr; dự báo lãi còn lại > 0; biểu đồ 12 tháng', lc.d);
  ok(/Chi phí lãi vay/.test(lc.txt) && /Tổng lãi còn phải trả từ nay đến đáo hạn/.test(lc.txt) && /Thấu chi VCB/.test(lc.txt) && /200\.000 VND bạn tự ghi/.test(lc.txt), '2 thẻ "Chi phí lãi vay" hiện ở màn Vay: tháng/năm, dự báo, từng khoản, phần tự ghi', lc.txt && lc.txt.slice(0, 300));
  /* ---- 3. nhắc hạn: từng khoản vay một dòng + nút Đã trả riêng ---- */
  const rm = await p.evaluate(() => { showScreen('home'); renderHome(); const el = document.getElementById('remindCard'); const lines = [...el.querySelectorAll('.rc-line')].map(x => ({ t: x.innerText.replace(/\s+/g, ' '), b: x.querySelector('.rc-pay') && x.querySelector('.rc-pay').getAttribute('onclick') })); return { shown: el.style.display !== 'none', lines }; });
  const loanLine = rm.lines.find(l => /Thấu chi VCB/.test(l.t)), recLine = rm.lines.find(l => /Tiền internet/.test(l.t));
  ok(rm.shown && loanLine && /lãi ≈[\d.]+/.test(loanLine.t) && /openLoanDuePay\(9,/.test(loanLine.b), '3 thẻ Sắp đến hạn: dòng riêng "🏦 Thấu chi VCB: lãi ≈…" với nút Đã trả của đúng khoản đó', rm.lines);
  /* ---- 4. ghi định kỳ một chạm ---- */
  const rc = await p.evaluate(() => { const el = document.getElementById('remindCard'); const line = [...el.querySelectorAll('.rc-line')].find(x => /Tiền internet/.test(x.innerText)); const btn = line && line.querySelector('.rc-pay');
    const n = txs.length, w0 = wallets[0].balance; if (btn) btn.click(); const t = txs[0];
    const still = [...document.querySelectorAll('#remindCard .rc-line')].some(x => /Tiền internet/.test(x.innerText) && x.closest('.rc-day') && !/Tháng/.test(x.innerText));
    const r = recurring[0]; return { btn: btn && btn.innerText, added: txs.length === n + 1, item: t.item, amt: t.amount, rid: t.recurringId, date: t.date, today: todayStr(), bal: w0 - wallets[0].balance, logged: r.lastLoggedYm, toast: document.getElementById('miniToast').innerText }; });
  ok(recLine && rc.btn === 'Ghi' && rc.added && rc.item === 'Internet' && rc.amt === 250000 && rc.rid === 77 && rc.bal === 250000 && rc.date === rc.today && /Đã ghi Tiền internet/.test(rc.toast), '4 bấm "Ghi" ở khoản định kỳ: ghi luôn 250.000 vào ví Tiền mặt (một chạm), báo đã ghi', rc);
  const rc2 = await p.evaluate(() => [...document.querySelectorAll('#remindCard .rc-line')].filter(x => /Tiền internet/.test(x.innerText)).length);
  ok(rc2 === 0, '4b ghi xong thì khoản định kỳ tháng này biến khỏi thẻ nhắc', rc2);
  /* ---- 5. cảnh báo chi bất thường ---- */
  const an = await p.evaluate(() => { const a = spendAnomalies(); const el = document.getElementById('anomCard'); return { a: a.map(x => [x.g, x.cur, x.avg]), txt: el && el.innerText, shown: el && el.style.display !== 'none' }; });
  ok(an.a.length === 1 && an.a[0][0] === 'Ăn uống' && an.a[0][1] === 6000000 && an.a[0][2] === 3000000 && an.shown && /Ăn uống/.test(an.txt) && /cao hơn 100%/.test(an.txt), '5 cảnh báo: chỉ "Ăn uống" (6tr so với TB 3tr, +100%); Mua sắm tăng ít không báo; trả lãi vay không tính', an);
  const dis = await p.evaluate(() => { dismissAnom('Ăn uống'); const el = document.getElementById('anomCard'); renderHome(); return { hidden: el.style.display === 'none', a: spendAnomalies().length }; });
  ok(dis.hidden && dis.a === 0, '6 bấm "Đã biết" → ẩn cảnh báo đó trong tháng này', dis);
  const fresh = await p.evaluate(() => { const keep = txs; txs = txs.filter(t => t.date.slice(0, 7) === todayStr().slice(0, 7)); const n = spendAnomalies().length; txs = keep; return n; });
  ok(fresh === 0, '7 người mới (chưa đủ 2 tháng ghi chép) không bị báo bất thường', fresh);
  /* ---- 8. thông báo nhắc nợ trên điện thoại: mỗi khoản một dòng, có ngày hợp đồng + số tiền đầy đủ; v148 có thêm khoản loại khác thì kèm biểu tượng ---- */
  const nt = await p.evaluate(async () => { let msg = ''; const o = window.showMiniToast; window.showMiniToast = m => { msg = m; }; localStorage.setItem('tc_loan_notify', '40'); localStorage.removeItem('tc_loan_notified'); checkLoanNotify(); await new Promise(r => setTimeout(r, 300)); window.showMiniToast = o; return msg; });
  ok(/\d\d\/\d\d.* · (🏦 )?Thấu chi VCB: lãi [\d.]+ đ – (còn \d+ ngày|ngày mai|hôm nay)/.test(nt), '8 nhắc nợ: "dd/mm · Thấu chi VCB: lãi 4.xxx.xxx đ – còn N ngày"', nt);
  ok(errs.length === 0, '9 không lỗi JS', errs);
  await browser.close();
  console.log('✔ Đạt: ' + pass + '   ✘ Lỗi: ' + fail); fails.forEach(f => console.log('  ✗ ' + f)); process.exit(fail ? 1 : 0);
})();
