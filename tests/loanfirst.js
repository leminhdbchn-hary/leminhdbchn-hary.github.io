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
  ok(html.length === 13 && html[0][2] === '—' && html[3][2] !== '—' && html[0][3] === 'chưa', '7 bảng lịch trả nợ: 3 kỳ đầu chỉ trả lãi (gốc "—"), từ kỳ 4 có gốc', html.slice(0, 5));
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
  ok(errs.length === 0, '12 không lỗi JS', errs);
  await browser.close();
  console.log('✔ Đạt: ' + pass + '   ✘ Lỗi: ' + fail); fails.forEach(f => console.log('  ✗ ' + f)); process.exit(fail ? 1 : 0);
})();
