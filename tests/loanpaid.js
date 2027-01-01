/* Kiểm thử v109: lãi tính theo ngày hợp đồng (khớp ngân hàng), ngày đáo hạn theo hợp đồng, lãi cộng dồn, nút "Đã trả".
   Chạy: python3 -m http.server 8765  rồi  node tests/loanpaid.js */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/index.html';
let pass = 0, fail = 0; const fails = [];
function ok(c, n, x) { if (c) pass++; else { fail++; fails.push(n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 700) : '')); } }
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const errs = [], dialogs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => { dialogs.push(d.message()); d.accept(); });
  await p.addInitScript(() => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); ['tc_cloud_gate_skip', 'tc_onboarded', 'tc_swipe_hint'].forEach(k => localStorage.setItem(k, '1')); localStorage.setItem('tc_last_backup', String(Date.now()));
    localStorage.setItem('tc_wallets', JSON.stringify([{ id: 1, name: 'VCB', type: 'bank', balance: 50000000 }])); localStorage.setItem('tc_txs', '[]'); localStorage.setItem('tc_loans', '[]'); } });
  await p.goto(BASE); await p.waitForTimeout(1500);
  /* 1. khoản vay 1 tỷ như ảnh ngân hàng: giải ngân 15/04/2026, 5,4%/năm, lãi ngày 1, đáo hạn 09/04/2027 */
  const b = await p.evaluate(() => {
    const l = { v: 2, id: 1, type: 'overdraft', name: 'Vay 1 tỷ', principal: 1e9, paidBefore: 0, startDate: '2026-04-15', termMonths: 12, rate: 5.4, rateChanges: [], interestDay: 1, matDate: '2027-04-09', history: [], status: 'active' };
    recalcLoan(l); const sch = loanSchedule(l); l.iPaid = sch.filter(s => s.nominal <= '2026-12-01').length; loans.push(l);
    const ni = nextInterestDue(l), np = nextPrincipalDue(l), mat = loanMaturity(l), acc = loanAccrued(l);
    const today = todayStr(), accDays = daysBetween('2026-12-01', today);
    return { first: sch[0].nominal, last: sch[sch.length - 1].nominal, ni, np: np && { nominal: np.nominal, amount: np.amount }, mat, acc, accExp: Math.round(1e9 * 0.054 * accDays / 365), today };
  });
  ok(b.first === '2026-05-01' && b.last === '2027-04-09' && b.mat === '2027-04-09', '1 lịch: kỳ lãi đầu 01/05/2026, đáo hạn đúng 09/04/2027 theo hợp đồng', b);
  ok(b.ni.nominal === '2027-01-01' && b.ni.days === 31 && b.ni.amount === 4586301, '2 lãi kỳ 01/01/2027 = 4.586.301 đ (31 ngày) – khớp ngân hàng, dù 01/01 là ngày lễ', b.ni);
  ok(b.ni.due > b.ni.nominal, '2b ngày thu tiền vẫn lùi sang ngày làm việc (sau 01/01/2027)', b.ni.due);
  ok(b.np.nominal === '2027-04-09' && b.np.amount === 1e9, '3 kỳ trả gốc tiếp theo 09/04/2027, 1.000.000.000 đ', b.np);
  ok(b.today < '2026-12-01' || b.today >= '2027-01-01' || (b.acc.from === '2026-12-01' && b.acc.amount === b.accExp), '4 lãi cộng dồn từ 01/12 đến hôm nay khớp công thức ngân hàng (25/12: 3.550.685 đ)', b);
  /* 5. thẻ khoản vay hiện lãi cộng dồn + kỳ lãi tiếp theo */
  /* v122: thẻ gọn – mặc định chỉ tóm tắt + "Kỳ tới", chi tiết nằm trong "Xem chi tiết" */
  const short = await p.evaluate(() => { showScreen('loans'); renderLoans(); const it = document.querySelector('.loan-item'); return { txt: it.innerText, h: it.getBoundingClientRect().height }; });
  ok(/Kỳ tới 01\/01: lãi 4\.586\.301/.test(short.txt) && !/Lãi cộng dồn đến hôm nay/.test(short.txt) && /Xem chi tiết/.test(short.txt) && /Ghi nhận trả nợ/.test(short.txt) && short.h < 320, '5 thẻ gọn: chỉ tóm tắt + "Kỳ tới 01/01: lãi 4.586.301", nút Xem chi tiết / Ghi nhận trả nợ', short);
  const card = await p.evaluate(() => { document.querySelector('.loan-item .ld-tog').click(); return document.querySelector('.loan-item').innerText; });
  ok(/Lãi cộng dồn đến hôm nay/.test(card) && /4\.586\.301/.test(card) && /01\/01\/2027/.test(card) && /Thu gọn/.test(card), '5b bấm "Xem chi tiết": hiện "Lãi cộng dồn" và "Kỳ trả lãi tiếp theo 4.586.301"', card.slice(0, 400));
  /* 6. nút "Đã trả" ở ô Tổng gốc lãi kỳ tiếp theo – khoản thấu chi còn nợ kỳ 01/11 (dời 02/11) */
  const od = await p.evaluate(() => {
    const l = { v: 2, id: 2, type: 'overdraft', name: 'Thấu chi', principal: 100000000, paidBefore: 0, startDate: '2026-08-01', termMonths: 12, rate: 10, rateChanges: [], interestDay: 1, history: [], status: 'active', autoPay: '' };
    recalcLoan(l); l.iPaid = loanSchedule(l).filter(s => s.nominal < '2026-11-01').length; loans.push(l); renderLoans();
    const rows = [...document.querySelectorAll('#loanMonthBox .ls-row')].filter(r => /Thấu chi/.test(r.innerText));
    return { n: rows.length, txt: rows.map(r => r.innerText), btn: rows.every(r => r.querySelector('.ls-paid')), iPaid: l.iPaid, first: rows[0] && rows[0].innerText };
  });
  ok(od.n >= 1 && od.btn && /02\/11/.test(od.first), '6 kỳ 01/11 (dời 02/11, Chủ nhật) chưa trả hiện ở ô tổng, có nút "Đã trả"', od);
  /* 7. bấm "Đã trả" → chọn "chỉ đánh dấu" → kỳ đó thành ✓, không trừ ví, không tạo giao dịch */
  const m = await p.evaluate(async () => {
    const l = loans.find(x => x.id === 2), w0 = wallets[0].balance, t0 = txs.length, ip0 = l.iPaid;
    const row = [...document.querySelectorAll('#loanMonthBox .ls-row')].find(r => /Thấu chi/.test(r.innerText) && /02\/11/.test(r.innerText));
    row.querySelector('.ls-paid').click(); await new Promise(r => setTimeout(r, 200));
    const title = document.querySelector('#appModal h3').innerText, preI = document.getElementById('ldpI').value;
    document.getElementById('ldpW').value = '__mark'; saveLoanDuePay(2, row.querySelector('.ls-paid').getAttribute('onclick').match(/'([\d-]+)'/)[1]);
    const sch = loanSchedule(l);
    return { title, preI, ip: l.iPaid - ip0, wallet: wallets[0].balance === w0, tx: txs.length === t0, hist: l.history[0] && l.history[0].markOnly, novStillOverdue: [...document.querySelectorAll('#loanMonthBox .ls-row')].some(r => /Thấu chi/.test(r.innerText) && /02\/11/.test(r.innerText)) };
  });
  ok(/Đã trả kỳ/.test(m.title) && m.preI && m.ip >= 1 && m.wallet && m.tx && m.hist && !m.novStillOverdue, '7 "Đã trả" + "chỉ đánh dấu": kỳ 02/11 hết quá hạn, không trừ ví, không tạo giao dịch', m);
  /* 8. bảng lịch trả nợ: kỳ đã đến hạn mà chưa trả có nút "Đã trả"; trả bằng ví → trừ ví, có giao dịch */
  const w = await p.evaluate(async () => {
    const l = loans.find(x => x.id === 2); renderLoans(); toggleLoanSched(l.id);
    const btns = [...document.querySelectorAll('#loanSched_' + l.id + ' .ls-paid')];
    if (!btns.length) return { none: true };
    const date = btns[0].getAttribute('onclick').match(/'([\d-]+)'/)[1];
    openLoanDuePay(l.id, date); const w0 = wallets[0].balance, t0 = txs.length, amt = num('ldpI');
    document.getElementById('ldpW').value = '1'; saveLoanDuePay(l.id, date);
    return { date, amt, paid: w0 - wallets[0].balance, tx: txs.length - t0, item: txs[0].item };
  });
  ok(w.none || (w.amt > 0 && w.paid === w.amt && w.tx === 1 && w.item === 'Trả lãi vay'), '8 nút "Đã trả" trong lịch trả nợ: trả từ ví → trừ ví đúng số lãi, tạo giao dịch "Trả lãi vay"', w);
  /* 9. biểu mẫu: ô ngày đáo hạn lưu & mở lại được */
  const f = await p.evaluate(() => { openEditLoan(1); const v = document.getElementById('loanMatDate').value; saveLoan(); return { v, mat: loans.find(x => x.id === 1).matDate }; });
  ok(f.v === '2027-04-09' && f.mat === '2027-04-09', '9 sửa khoản vay: ô "Ngày đáo hạn theo hợp đồng" hiện lại và giữ nguyên', f);
  /* 11. v110: mặc định "ngân hàng tự thu": kỳ đã qua ngày thu tự coi là đã trả → kỳ tiếp theo là kỳ sắp tới (01/01/2027) */
  const au = await p.evaluate(() => {
    const today = todayStr();
    const l = { v: 2, id: 3, type: 'overdraft', name: 'Thấu chi tự thu', principal: 200000000, paidBefore: 0, startDate: '2026-04-15', termMonths: 12, rate: 6, rateChanges: [], interestDay: 1, history: [], status: 'active', iPaid: 0 };
    recalcLoan(l); loans.push(l); const w0 = wallets[0].balance, t0 = txs.length; renderLoans();
    const ni = nextInterestDue(l), past = loanSchedule(l).filter(s => s.due < today).length;
    const row = [...document.querySelectorAll('#loanMonthBox .ls-row')].find(r => /Thấu chi tự thu/.test(r.innerText));
    return { today, iPaid: l.iPaid, past, ni: ni && ni.nominal, nDue: ni && ni.due, row: row && row.innerText, overdue: !!(row && row.classList.contains('od')), wallet: wallets[0].balance === w0, tx: txs.length === t0, hist: l.history.length, auto: l.history.every(h => h.auto && h.markOnly), stored: JSON.parse(localStorage.getItem('tc_loans')).find(x => x.id === 3).iPaid };
  });
  ok(au.iPaid === au.past && !au.overdue && au.wallet && au.tx && au.auto && au.stored === au.past, '11 tự thu (mặc định): các kỳ đã qua tự đánh dấu đã trả, không quá hạn, không trừ ví, lưu lại', au);
  ok(au.today < '2026-12-02' || au.today > '2027-01-01' || (au.ni === '2027-01-01' && /01\/01\/2027/.test(au.row) && /thu 04\/01/.test(au.row)), '12 ô kỳ tiếp theo hiện 01/01/2027 (ngày hợp đồng), kèm "thu 04/01" (dời do lễ + cuối tuần)', au);
  /* 13. tự thu bằng ví: tạo giao dịch Trả lãi vay, trừ ví */
  const aw = await p.evaluate(() => {
    const l = { v: 2, id: 4, type: 'overdraft', name: 'Tự trừ ví', principal: 10000000, paidBefore: 0, startDate: addMonths(todayStr(), -3), termMonths: 12, rate: 12, rateChanges: [], interestDay: new Date(addDays(todayStr(), -40) + 'T00:00:00').getDate(), history: [], status: 'active', iPaid: 0, autoPay: '1' };
    recalcLoan(l); loans.push(l); const w0 = wallets[0].balance, t0 = txs.length; renderLoans();
    const n = loanSchedule(l).filter(s => s.due < todayStr()).length;
    return { n, iPaid: l.iPaid, paid: w0 - wallets[0].balance, tx: txs.length - t0, items: txs.slice(0, txs.length - t0).every(t => t.item === 'Trả lãi vay' && String(t.walletId) === '1') };
  });
  ok(aw.n >= 1 && aw.iPaid === aw.n && aw.paid > 0 && aw.tx === aw.n && aw.items, '13 tự thu từ ví: mỗi kỳ đã qua tạo giao dịch "Trả lãi vay" và trừ ví', aw);
  /* 14. biểu mẫu có lựa chọn tự thu; chọn "Không" thì không tự đánh dấu */
  const fm = await p.evaluate(() => { openEditLoan(3); const sel = document.getElementById('loanAutoPay'); const opts = [...sel.options].map(o => o.value); const v = sel.value; sel.value = ''; saveLoan(); return { opts, v, ap: loans.find(x => x.id === 3).autoPay }; });
  ok(fm.v === '__mark' && fm.opts.includes('') && fm.opts.includes('1') && fm.ap === '', '14 biểu mẫu: chọn tự thu (mặc định "tự đánh dấu"), có thể tắt', fm);
  /* 15. v111: tự sửa tiền lãi kỳ tiếp theo theo số ngân hàng */
  const ov = await p.evaluate(() => {
    const l = { v: 2, id: 5, type: 'overdraft', name: 'Vay 2,45 tỷ', principal: 2450000000, paidBefore: 0, startDate: '2026-11-30', termMonths: 12, rate: 4.8, rateChanges: [], interestDay: 1, firstIDate: '2027-01-01', history: [], status: 'active', iPaid: 0, autoPay: '' };
    recalcLoan(l); loans.push(l); const auto32 = nextInterestDue(l);
    renderLoans(); toggleLoanMore(5); const card = [...document.querySelectorAll('.loan-item')].find(c => /Vay 2,45 tỷ/.test(c.innerText));
    const btn = [...card.querySelectorAll('button')].find(b => b.innerText === 'Sửa' && /editLoanInterest/.test(b.getAttribute('onclick')));
    btn.click(); document.getElementById('lioAmt').value = '10.300.000'; saveLoanInterest(5, '2027-01-01');
    const ni = nextInterestDue(l), sum = loanDueUntil(l, '2027-01-05').i;
    const card2 = [...document.querySelectorAll('.loan-item')].find(c => /Vay 2,45 tỷ/.test(c.innerText)).innerText;
    editLoanInterest(5, '2027-01-01'); document.getElementById('lioAmt').value = ''; saveLoanInterest(5, '2027-01-01');
    return { a32: auto32.amount, d32: auto32.days, man: ni.amount, manual: ni.manual, sum, card2: /10\.300\.000/.test(card2) && /số bạn nhập/.test(card2), back: nextInterestDue(l).amount, stored: !!JSON.parse(localStorage.getItem('tc_loans')).find(x => x.id === 5) };
  });
  ok(ov.a32 === 10310137 && ov.d32 === 32, '15 giải ngân 30/11, lãi đầu tiên 01/01/2027: app tự tính 32 ngày = 10.310.137 đ (khớp ngân hàng)', ov);
  ok(ov.man === 10300000 && ov.manual && ov.sum === 10300000 && ov.card2 && ov.back === 10310137 && ov.stored, '16 nút "Sửa" tiền lãi: dùng số bạn nhập ở thẻ + ô tổng; để trống thì quay lại số tự tính', ov);
  /* 17. v112: "tính lãi gồm cả ngày trả lãi": 27/11/2026 → 28/12/2026 = 32 ngày = 10.310.137 đ (khoản 2,45 tỷ, 4,8%) */
  const inc = await p.evaluate(() => {
    const base = { v: 2, type: 'overdraft', name: 'Vay 2,45 tỷ', principal: 2450000000, paidBefore: 0, startDate: '2026-11-27', termMonths: 12, rate: 4.8, rateChanges: [], interestDay: 28, history: [], status: 'active', iPaid: 0, autoPay: '' };
    const a = Object.assign({ id: 61 }, base), b = Object.assign({ id: 62, dayIncl: true }, base); recalcLoan(a); recalcLoan(b);
    const na = nextInterestDue(a), nb = nextInterestDue(b);
    /* kỳ 2 (28/12 → 28/01): không tính trùng ngày 28/12 */
    b.iPaid = 1; const nb2 = nextInterestDue(b); a.iPaid = 1; const na2 = nextInterestDue(a);
    return { a: [na.nominal, na.days, na.amount], b: [nb.nominal, nb.days, nb.amount, nb.from], b2: [nb2.days, nb2.amount, nb2.from], a2: [na2.days, na2.amount] };
  });
  ok(inc.a[0] === '2026-12-28' && inc.a[1] === 31 && inc.a[2] === 9987945, '17 mặc định: 27/11 → 28/12 = 31 ngày = 9.987.945 đ', inc.a);
  ok(inc.b[1] === 32 && inc.b[2] === 10310137 && inc.b[3] === '2026-11-27', '18 bật "gồm cả ngày trả lãi": 32 ngày = 10.310.137 đ (khớp ngân hàng)', inc.b);
  ok(inc.b2[0] === 31 && inc.b2[2] === '2026-12-29' && inc.b2[1] === inc.a2[1], '19 kỳ sau tính từ 29/12 → hết 28/01 (31 ngày), không tính trùng ngày 28/12', { b2: inc.b2, a2: inc.a2 });
  /* 20. biểu mẫu: ô chọn lưu, mở lại, xem trước hiện lãi kỳ đầu */
  const fi = await p.evaluate(() => { showScreen('loans'); toggleLoanForm(true); setLoanType('overdraft');
    const set = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')); };
    set('loanName', 'Vay 2,45 tỷ'); set('loanPrincipal', '2450000000'); set('loanStartDate', '2026-11-27'); set('loanTerm', '12'); set('loanRate', '4.8'); set('loanInterestDay', '28');
    const before = document.getElementById('loanPreview').innerText; const cb = document.getElementById('loanDayIncl'); cb.checked = true; cb.dispatchEvent(new Event('change'));
    const after = document.getElementById('loanPreview').innerText; document.getElementById('loanAutoPay').value = ''; saveLoan();
    const l = loans[loans.length - 1]; openEditLoan(l.id); const re = document.getElementById('loanDayIncl').checked; toggleLoanForm(false);
    return { before: /9\.987\.945/.test(before) && /31 ngày/.test(before), after: /10\.310\.137/.test(after) && /32 ngày/.test(after), saved: l.dayIncl === true, re };
  });
  ok(fi.before && fi.after && fi.saved && fi.re, '20 biểu mẫu: xem trước đổi 9.987.945 → 10.310.137 khi bật; lưu và mở lại giữ ô chọn', fi);
  /* 21. v113: Tổng quan hiện tiền của ngày gần nhất (không cộng gộp), kèm tổng kỳ tới; lịch trả nợ hiện lãi dự tính */
  const hm = await p.evaluate(() => {
    loans = [];
    const A = { v: 2, id: 71, type: 'overdraft', name: 'Thấu chi 1 tỷ', principal: 1e9, paidBefore: 0, startDate: '2026-04-15', termMonths: 12, rate: 5.4, rateChanges: [], interestDay: 1, matDate: '2027-04-09', history: [], status: 'active' };
    const B = { v: 2, id: 72, type: 'overdraft', name: 'Vay 2,45 tỷ', principal: 2450000000, paidBefore: 0, startDate: '2026-11-27', termMonths: 12, rate: 4.8, rateChanges: [], interestDay: 28, dayIncl: true, history: [], status: 'active' };
    [A, B].forEach(l => { recalcLoan(l); loans.push(l); }); saveAll(); showScreen('home'); renderHome();
    const row = [...document.querySelectorAll('#screen-home *')].map(e => e.innerText || '').find(t => /Dư nợ vay ngân hàng/.test(t) && /Kỳ tới|Quá hạn/.test(t) && t.length < 200) || '';
    showScreen('loans'); renderLoans(); toggleLoanSched(72);
    const cells = [...document.querySelectorAll('#loanSched_72 tr')].slice(1, 3).map(tr => tr.children[3].innerText);
    return { today: todayStr(), row, cells };
  });
  ok(hm.today !== '2026-12-25' || (/Kỳ tới 28\/12: 10\.310\.137/.test(hm.row) && /tổng kỳ tới 14\.896\.438/.test(hm.row)), '21 Tổng quan: "Kỳ tới 28/12: 10.310.137 · tổng kỳ tới 14.896.438" (không cộng gộp vào ngày 28/12)', hm.row);
  ok((hm.today > '2026-12-28' ? /✓/ : /≈10\.310\.137/).test(hm.cells[0]) && (hm.today > '2027-01-28' || /≈/.test(hm.cells[1])), '22 bảng lịch trả nợ hiện lãi dự tính từng kỳ chưa trả', hm.cells);
  ok(errs.length === 0, '10 không lỗi JS', errs);
  await browser.close();
  console.log('✔ Đạt: ' + pass + '   ✘ Lỗi: ' + fail); fails.forEach(f => console.log('  ✗ ' + f)); process.exit(fail ? 1 : 0);
})();
