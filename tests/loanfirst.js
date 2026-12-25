/* Kiểm thử v105: khoản vay có "ngày trả lãi đầu tiên" và "ngày trả gốc đầu tiên". Chạy: python3 -m http.server 8765  rồi  node tests/loanfirst.js */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/index.html';
let pass = 0, fail = 0; const fails = [];
function ok(c, n, x) { if (c) pass++; else { fail++; fails.push(n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 700) : '')); } }
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const errs = [], dialogs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => { dialogs.push(d.message()); d.accept(); });
  await p.addInitScript(() => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); ['tc_cloud_gate_skip', 'tc_onboarded', 'tc_swipe_hint'].forEach(k => localStorage.setItem(k, '1')); localStorage.setItem('tc_last_backup', String(Date.now()));
    localStorage.setItem('tc_wallets', JSON.stringify([{ id: 1, name: 'VCB', type: 'bank', balance: 1000000 }])); localStorage.setItem('tc_txs', '[]'); localStorage.setItem('tc_loans', '[]'); } });
  await p.goto(BASE); await p.waitForTimeout(1500);
  const fill = (o) => p.evaluate(o => { showScreen('loans'); toggleLoanForm(true); setLoanType(o.type || 'consumer');
    const set = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')); };
    set('loanName', o.name); set('loanPrincipal', o.principal); set('loanStartDate', o.start); set('loanTerm', o.term); set('loanRate', '10');
    set('loanInterestDay', o.day || ''); if (o.fi !== undefined) set('loanFirstIDate', o.fi); if (o.fp !== undefined) set('loanFirstPDate', o.fp);
    return document.getElementById('loanPreview').innerText; }, o);
  /* 1. vay tiêu dùng: lãi từ 25/03, gốc ân hạn – từ 25/06 */
  const pv = await fill({ name: 'Vay mua xe', principal: '120000000', start: '2027-03-10', term: '12', fi: '2027-03-25', fp: '2027-06-25' });
  ok(/Kỳ trả lãi đầu tiên: 25\/03\/2027/.test(pv) && /Kỳ trả gốc đầu tiên: 25\/06\/2027/.test(pv) && /13 kỳ lãi/.test(pv) && /10 kỳ gốc/.test(pv) && /12\.000\.000/.test(pv), '1 xem trước: lãi đầu 25/03, gốc đầu 25/06, 13 kỳ lãi, 10 kỳ gốc, gốc mỗi kỳ 12.000.000', pv);
  ok(await p.evaluate(() => document.getElementById('loanInterestDay').value === '25'), '1b chọn ngày trả lãi đầu tiên → tự điền ngày trả lãi hàng tháng = 25');
  const r = await p.evaluate(() => { saveLoan(); const l = loans[loans.length - 1]; const sch = loanSchedule(l).map(s => s.nominal), ps = loanPSchedule(l).map(s => s.nominal);
    return { fi: l.firstIDate, fp: l.firstPDate, sch, ps, mp: loanMonthlyPrincipal(l), np: nextPrincipalDue(l), ni: nextInterestDue(l), mat: loanMaturity(l) }; });
  ok(r.fi === '2027-03-25' && r.fp === '2027-06-25', '2 lưu được 2 ngày đầu tiên', r);
  ok(r.sch[0] === '2027-03-25' && r.sch[1] === '2027-04-25' && r.sch.length === 13 && r.sch[12] === '2028-03-25', '3 lịch lãi: 25/03/2027, 25/04/2027 … đáo hạn 25/03/2028', r.sch);
  ok(r.ps[0] === '2027-06-25' && r.ps[1] === '2027-07-25' && r.ps.length === 10 && r.ps[9] === '2028-03-25', '4 lịch gốc: 25/06/2027, 25/07/2027 … 25/03/2028', r.ps);
  ok(r.mp === 12000000 && r.np.nominal === '2027-06-25' && r.np.amount === 12000000 && r.ni.nominal === '2027-03-25' && r.ni.from === '2027-03-10', '5 kỳ gốc tiếp theo 25/06 (12tr), kỳ lãi tiếp theo 25/03 tính từ ngày giải ngân', { mp: r.mp, np: r.np, ni: r.ni });
  const due = await p.evaluate(() => { const l = loans[loans.length - 1]; const a = loanDueUntil(l, '2027-05-31'), b = loanDueUntil(l, '2027-06-30'); return { p1: a.p, i1: a.iCount, p2: b.p, i2: b.iCount }; });
  ok(due.p1 === 0 && due.i1 === 3 && due.p2 === 12000000 && due.i2 === 4, '6 đến 31/05 chỉ có 3 kỳ lãi, chưa có gốc; đến 30/06 có thêm kỳ gốc đầu', due);
  const html = await p.evaluate(() => { renderLoans(); const l = loans[loans.length - 1]; toggleLoanSched(l.id); const rows = [...document.querySelectorAll('#loanSched_' + l.id + ' tr')].slice(1).map(tr => [...tr.children].map(td => td.innerText)); return rows; });
  ok(html.length === 13 && html[0][2] === '—' && html[3][2] !== '—' && /^chưa/.test(html[0][3]), '7 bảng lịch trả nợ: 3 kỳ đầu chỉ trả lãi (gốc "—"), từ kỳ 4 có gốc', html.slice(0, 5));
  /* 8. sửa khoản vay: mở lại thấy 2 ngày; xoá ngày gốc → gốc trả cùng ngày lãi */
  const e = await p.evaluate(() => { const l = loans[loans.length - 1]; openEditLoan(l.id); const a = document.getElementById('loanFirstIDate').value, b = document.getElementById('loanFirstPDate').value;
    document.getElementById('loanFirstPDate').value = ''; saveLoan(); return { a, b, fp: l.firstPDate, n: loanPSchedule(l).length, mp: loanMonthlyPrincipal(l), first: loanPSchedule(l)[0].nominal }; });
  ok(e.a === '2027-03-25' && e.b === '2027-06-25' && !e.fp && e.n === 13 && e.first === '2027-03-25', '8 sửa khoản vay: hiện lại 2 ngày; bỏ ngày gốc → gốc trả theo lịch lãi', e);
  /* 9. không nhập ngày đầu tiên → như cũ */
  await fill({ name: 'Vay cũ', principal: '12000000', start: '2027-03-10', term: '12', day: '25', fi: '', fp: '' });
  const o = await p.evaluate(() => { saveLoan(); const l = loans[loans.length - 1]; return { n: loanSchedule(l).length, f: loanSchedule(l)[0].nominal, mp: loanMonthlyPrincipal(l), same: loanPSchedule(l) === loanSchedule(l) }; });
  ok(o.n === 12 && o.f === '2027-04-25' && o.mp === 1000000 && o.same, '9 để trống: kỳ đầu tháng sau ngày giải ngân, 12 kỳ, gốc cùng ngày lãi (như cũ)', o);
  /* 10. thấu chi: ẩn ô ngày trả gốc; lãi đầu tiên vẫn dùng được */
  const od = await fill({ name: 'Thấu chi', principal: '50000000', start: '2027-03-10', term: '6', type: 'overdraft', fi: '2027-03-20', day: '20' });
  const odr = await p.evaluate(() => { const hidden = getComputedStyle(document.getElementById('loanFirstPWrap')).display === 'none'; saveLoan(); const l = loans[loans.length - 1]; const s = loanSchedule(l); return { hidden, first: s[0].nominal, last: s[s.length - 1].nominal, fp: l.firstPDate, np: nextPrincipalDue(l).nominal }; });
  ok(odr.hidden && odr.first === '2027-03-20' && odr.last === '2027-09-10' && !odr.fp && odr.np === '2027-09-10', '10 thấu chi: ẩn ngày trả gốc, lãi đầu 20/03, gốc trả 1 lần ngày đáo hạn', odr);
  /* 11. kiểm tra ngày sai */
  await fill({ name: 'Sai', principal: '10000000', start: '2027-03-10', term: '12', day: '25', fi: '2027-03-01', fp: '' });
  const n0 = await p.evaluate(() => loans.length); dialogs.length = 0;
  await p.evaluate(() => saveLoan());
  ok(await p.evaluate(n => loans.length === n, n0) && dialogs.some(d => /sau ngày giải ngân/.test(d)), '11 ngày trả lãi đầu tiên trước ngày giải ngân → báo lỗi, không lưu', dialogs);
  /* 13. v107: ngày trả gốc hàng tháng khác ngày trả lãi */
  await fill({ name: 'Gốc ngày 10', principal: '90000000', start: '2027-03-10', term: '12', fi: '2027-03-25', fp: '2027-06-15' });
  const pd = await p.evaluate(() => { const auto = document.getElementById('loanPrincipalDay').value; document.getElementById('loanPrincipalDay').value = '10'; saveLoan(); const l = loans[loans.length - 1]; const ps = loanPSchedule(l); return { auto, d: l.pDayM, p0: ps[0].nominal, p1: ps[1].nominal, p2: ps[2].nominal, last: ps[ps.length - 1].nominal, prev: ps[ps.length - 2].nominal, n: ps.length, mp: loanMonthlyPrincipal(l), i1: loanSchedule(l)[1].nominal }; });
  ok(pd.auto === '15' && pd.d === 10 && pd.p0 === '2027-06-15' && pd.p1 === '2027-07-10' && pd.p2 === '2027-08-10' && pd.last === '2028-03-25' && pd.prev === '2028-02-10' && pd.n === 10 && pd.mp === 9000000 && pd.i1 === '2027-04-25', '13 gốc đầu 15/06, các kỳ sau ngày 10; tháng đáo hạn không có kỳ 10/03 mà gộp vào ngày đáo hạn 25/03 (10 kỳ × 9tr); lãi vẫn ngày 25', pd);
  /* 14. có ngày trả gốc hàng tháng nhưng không có ngày đầu tiên → kỳ gốc đầu là ngày đó của tháng sau ngày giải ngân */
  await fill({ name: 'Gốc ngày 5', principal: '12000000', start: '2027-03-10', term: '12', day: '25', fi: '', fp: '' });
  const pd2 = await p.evaluate(() => { document.getElementById('loanPrincipalDay').value = '5'; saveLoan(); const l = loans[loans.length - 1]; const ps = loanPSchedule(l); return { p0: ps[0].nominal, n: ps.length, i0: loanSchedule(l)[0].nominal }; });
  ok(pd2.p0 === '2027-04-05' && pd2.i0 === '2027-04-25' && pd2.n === 12, '14 gốc ngày 5, lãi ngày 25: kỳ gốc đầu 05/04/2027, kỳ 05/03/2028 gộp vào đáo hạn (12 kỳ)', pd2);
  /* 15. mọi ngày trả (lãi + gốc) đều là ngày làm việc; ngày rơi vào T7/CN/lễ được lùi sang ngày làm việc kế tiếp */
  const wd = await p.evaluate(() => { const bad = [], shifted = []; loans.forEach(l => [loanSchedule(l), loanPSchedule(l)].forEach(a => a.forEach(s => { if (!isWorkday(s.due) || s.due < s.nominal || s.due !== nextWorkday(s.nominal)) bad.push(l.name + ' ' + s.nominal + '→' + s.due); if (s.due !== s.nominal) shifted.push(s.nominal + '→' + s.due); }))); return { bad, shifted: shifted.length, ex: shifted.slice(0, 3) }; });
  ok(wd.bad.length === 0 && wd.shifted > 0, '15 mọi kỳ lãi/gốc đều là ngày làm việc, ngày nghỉ tự lùi sang ngày làm việc tiếp theo', wd);
  /* 16. Tết: kỳ gốc ngày 26 tháng 1/2028 (nghỉ Tết) lùi ra sau Tết */
  const tet = await p.evaluate(() => { const l = { v: 2, id: 99, type: 'consumer', name: 'Tết', principal: 12000000, paidBefore: 0, startDate: '2027-03-10', termMonths: 12, rate: 10, interestDay: 26, firstPDate: '2027-04-26', pDayM: 26, history: [], iPaid: 0 }; recalcLoan(l);
    const s = loanPSchedule(l).find(x => x.nominal === '2028-01-26'); return s && { nominal: s.nominal, due: s.due, hol: !isWorkday('2028-01-26') }; });
  ok(tet && tet.hol && tet.due > tet.nominal && tet.due !== '2028-01-26', '16 kỳ trả 26/01/2028 trùng nghỉ Tết → lùi sang ngày làm việc sau Tết', tet);
  /* 17. khoản vay cũ có trường principalDay (dữ liệu cũ) không bị đổi lịch */
  const legacy = await p.evaluate(() => { const l = { v: 2, id: 98, type: 'consumer', name: 'Cũ', principal: 12000000, paidBefore: 0, startDate: '2027-03-10', termMonths: 12, rate: 10, interestDay: 25, principalDay: 3, history: [], iPaid: 0 }; recalcLoan(l); return loanPSchedule(l) === loanSchedule(l); });
  ok(legacy, '17 dữ liệu cũ (principalDay) giữ nguyên lịch: gốc cùng ngày lãi');
  ok(errs.length === 0, '12 không lỗi JS', errs);
  await browser.close();
  console.log('✔ Đạt: ' + pass + '   ✘ Lỗi: ' + fail); fails.forEach(f => console.log('  ✗ ' + f)); process.exit(fail ? 1 : 0);
})();
