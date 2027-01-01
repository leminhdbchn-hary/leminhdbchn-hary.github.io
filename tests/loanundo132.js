/* Kiểm thử v132: lần trả nợ vay "chỉ đánh dấu" hiện trong Lịch sử giao dịch để sửa/xoá (kể cả lần đã bấm từ trước);
   hoàn tác thì app không tự đánh dấu lại; chỉ hiện và cho trả kỳ quá hạn hoặc đến hạn trong 1 tháng tới. */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/index.html';
let pass = 0, fail = 0; const fails = [];
function ok(c, n, x) { if (c) pass++; else { fail++; fails.push(n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 700) : '')); } }
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
  await p.addInitScript(() => { window.__noAsk = true; if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1'); localStorage.clear();
    ['tc_cloud_gate_skip', 'tc_onboarded', 'tc_swipe_hint'].forEach(k => localStorage.setItem(k, '1')); localStorage.setItem('tc_last_backup', String(Date.now()));
    localStorage.setItem('tc_wallets', JSON.stringify([{ id: 1, name: 'VCB', type: 'bank', balance: 50000000 }])); localStorage.setItem('tc_txs', '[]'); localStorage.setItem('tc_loans', '[]'); });
  await p.goto(BASE); await p.waitForTimeout(1200);
  /* Dữ liệu như bản cũ để lại: 2 khoản vay, kỳ gần nhất đã qua ngày thu, người dùng bấm "Đã trả – chỉ đánh dấu" */
  const s = await p.evaluate(() => {
    const day = +addDays(todayStr(), -12).slice(8, 10);
    [1, 2].forEach(id => { const l = { v: 2, id, type: 'overdraft', name: 'Vay ' + id, principal: 1e9, paidBefore: 0, startDate: addMonths(todayStr(), -4), termMonths: 24, rate: 6, rateChanges: [], interestDay: Math.min(28, day), history: [], status: 'active', iPaid: 0 };
      recalcLoan(l); const past = loanSchedule(l).filter(x => x.due < todayStr()); l.iPaid = past.length - 1; loans.push(l);
      payLoanCore(l, 0, 5000000, '__mark', todayStr(), past[past.length - 1].due); });
    saveAll(); showScreen('history'); renderHistory();
    return { ip: loans.map(l => l.iPaid), rows: [...document.querySelectorAll('#historyList .tx-loanmark')].map(r => r.innerText), sum: document.getElementById('historySum').innerText, days: document.getElementById('historyList').innerText };
  });
  ok(s.rows.length === 2 && s.rows.every(r => /Trả lãi vay/.test(r) && /5\.000\.000/.test(r)), '1 lần trả "chỉ đánh dấu" hiện trong Lịch sử giao dịch', s);
  ok(/2 lần trả vay/.test(s.sum) && /Chi 0/.test(s.sum), '2 không cộng vào tổng chi', s.sum);
  /* sửa */
  const e = await p.evaluate(() => { document.querySelector('.tx-loanmark [aria-label="Sửa"]').click(); const t = document.querySelector('#appModal').innerText; document.getElementById('lmI').value = '4.000.000'; document.querySelector('#appModal .edit-modal-save').click();
    return { t, h: loans.map(l => l.history[0].interest).sort(), ip: loans.map(l => l.iPaid), txt: document.getElementById('historyList').innerText, w: wallets[0].balance }; });
  ok(/Hoàn tác lần trả này/.test(e.t) && e.h[0] === 4000000 && /4\.000\.000/.test(e.txt) && e.ip.join() === s.ip.join() && e.w === 50000000, '3 sửa số tiền tại chỗ', e);
  /* xoá = hoàn tác, bấm nút thật rồi xác nhận trong hộp của app (nếu có) */
  for (let k = 0; k < 2; k++) { await p.evaluate(() => document.querySelector('.tx-loanmark [aria-label="Xoá"]').click()); await p.waitForTimeout(400); }
  const d = await p.evaluate(() => ({ ip: loans.map(l => l.iPaid), h: loans.map(l => l.history.length), n: document.querySelectorAll('.tx-loanmark').length, w: wallets[0].balance }));
  ok(d.ip.every((v, i) => v === s.ip[i] - 1) && d.h.every(x => x === 0) && d.n === 0 && d.w === 50000000, '4 xoá: kỳ về lại chưa trả, ví giữ nguyên', d);
  await p.reload(); await p.waitForTimeout(1200);
  const r = await p.evaluate(() => { showScreen('loans'); renderLoans(); return { ip: loans.map(l => l.iPaid), od: document.querySelectorAll('#loanMonthBox .ls-row.od').length }; });
  ok(r.ip.join() === d.ip.join() && r.od === 2, '5 mở lại app: không tự đánh dấu lại, kỳ vẫn hiện là quá hạn', r);
  /* trả bằng ví rồi hoàn tác từ giao dịch */
  const w = await p.evaluate(() => { const l = loans[0], due = loanSchedule(l)[l.iPaid].due; openLoanDuePay(l.id, due); document.getElementById('ldpI').value = '5.000.000'; document.getElementById('ldpW').value = '1'; saveLoanDuePay(l.id, due);
    const a = { w: wallets[0].balance, hold: l.acHold, ip: l.iPaid }; openEditTx(txs[0].id); [...document.querySelectorAll('#appModal .we-del')].find(b => /Hoàn tác/.test(b.innerText)).click();
    return { a, w: wallets[0].balance, ip: l.iPaid, tx: txs.length }; });
  ok(w.a.w === 45000000 && !w.a.hold && w.w === 50000000 && w.ip === r.ip[0] && w.tx === 0, '6 trả từ ví rồi hoàn tác: hoàn tiền ví, xoá giao dịch, kỳ về chưa trả', w);
  /* giới hạn 1 tháng */
  const g = await p.evaluate(() => { const l = loans[0]; const lim = loanPayLimit(); l.iPaid = loanSchedule(l).filter(x => x.due <= lim).length; loans.splice(1); saveAll(); renderLoans(); renderHome();
    const o = { box: document.getElementById('loanMonthBox').innerText, card: document.querySelector('.loan-item').innerText, btn: document.querySelectorAll('#loanMonthBox .ls-paid').length, ip: l.iPaid };
    toggleLoanPayBox(l.id); o.pre = document.getElementById('loanPayInterest_' + l.id).value; document.getElementById('loanPayInterest_' + l.id).value = '1.000.000'; submitLoanPayment(l.id); o.ip2 = l.iPaid; o.h = l.history.length;
    document.getElementById('appModal') && closeAppModal(); openLoanDuePay(l.id, loanSchedule(l)[l.iPaid].due); o.modal = !!document.getElementById('ldpI') && document.getElementById('ldpI').offsetParent !== null; showScreen('home'); o.home = document.getElementById('screen-home').innerText.match(/.*Dư nợ vay ngân hàng[\s\S]{0,120}/); return o; });
  ok(g.btn === 0 && /1 tháng tới/.test(g.box) && /Không có kỳ nào đến hạn/.test(g.card), '7 kỳ còn hơn 1 tháng: không hiện, không có nút "Đã trả"', g);
  ok(g.pre === '' && g.ip2 === g.ip && g.h === 0 && !g.modal, '8 không cho trả trước kỳ lãi còn hơn 1 tháng', g);
  ok(!/undefined|NaN/.test(String(g.home)), '9 Tổng quan không lỗi khi không có kỳ sắp tới', g.home); console.log(JSON.stringify(g.home));
  /* thẻ Tổng dư nợ: như ảnh người dùng gửi – bấm nhầm 2 kỳ liên tiếp của một khoản, hoàn tác ngay tại thẻ */
  const u = await p.evaluate(() => {
    const due = addDays(todayStr(), 20), l = { v: 2, id: 9, type: 'overdraft', name: 'Vay masteri A', principal: 2e9, paidBefore: 0, startDate: addMonths(due, -3), termMonths: 24, rate: 5.4, rateChanges: [], interestDay: Math.min(28, +due.slice(8, 10)), history: [], status: 'active', iPaid: 0 };
    recalcLoan(l); l.iPaid = loanSchedule(l).filter(x => x.due <= todayStr()).length; loans = [l]; const ip0 = l.iPaid, w0 = wallets[0].balance;
    renderLoans(); const n0 = document.querySelectorAll('#loanMonthBox .ls-paid').length;
    payLoanCore(l, 0, 9000000, '__mark', todayStr(), loanSchedule(l)[l.iPaid].due); payLoanCore(l, 0, 9100000, '__mark', todayStr(), loanSchedule(l)[l.iPaid].due);
    loanRecentOpen = true; saveAll(); showScreen('loans'); renderLoans();
    return { ip0, w0, n0, ip: l.iPaid, exp: [loanSchedule(l)[ip0 + 1].nominal, loanSchedule(l)[ip0].nominal].map(dmy), rows: [...document.querySelectorAll('.ls-undo-row')].map(r => r.innerText), paid: document.querySelectorAll('#loanMonthBox .ls-paid').length, box: document.getElementById('loanMonthBox').innerText };
  });
  ok(u.n0 === 1 && u.ip === u.ip0 + 2 && u.paid === 0 && u.rows.length === 3 && u.exp.every((e, i) => u.rows[i].includes(e)), '11 thẻ Tổng dư nợ: ẩn kỳ sau hơn 1 tháng, hiện 2 lần vừa bấm kèm đúng kỳ', u);
  if (process.env.SHOT2) { await p.waitForTimeout(3500); await p.screenshot({ path: process.env.SHOT2 }); }
  for (let k = 0; k < 2; k++) { await p.click('.ls-undo'); await p.waitForTimeout(500); }
  const v = await p.evaluate(() => ({ ip: loans[0].iPaid, h: loans[0].history.length, undo: document.querySelectorAll('.ls-undo').length, paid: document.querySelectorAll('#loanMonthBox .ls-paid').length, w: wallets[0].balance }));
  ok(v.ip === u.ip0 && v.h === 0 && v.undo === 1 && v.paid === 1 && v.w === u.w0, '12 hoàn tác lần lượt 2 kỳ: kỳ gần nhất hiện lại, ví giữ nguyên', v);
  /* kỳ vừa qua do app tự đánh dấu + 2 kỳ sau bấm nhầm: một lần Hoàn tác ở kỳ vừa qua là cả 3 về chưa trả, tải lại không bị đánh dấu lại */
  const c = await p.evaluate(() => {
    const day = Math.min(28, +addDays(todayStr(), -8).slice(8, 10)), mk = (id, noHist) => { const l = { v: 2, id, type: 'overdraft', name: 'Vay ' + id, principal: 2e9, paidBefore: 0, startDate: addMonths(todayStr(), -4), termMonths: 24, rate: 5.4, rateChanges: [], interestDay: day, history: [], status: 'active', iPaid: 0 };
      recalcLoan(l); const sch = loanSchedule(l), past = sch.filter(x => x.due < todayStr()).length; if (noHist) l.iPaid = past; else { l.iPaid = past - 1; loanAutoCatchUp(l); }
      [0, 1].forEach(() => payLoanCore(l, 0, 9000000, '__mark', todayStr(), sch[l.iPaid].due)); l.want = past - 1; return l; };
    loans = [mk(21, false), mk(22, true)]; loanRecentOpen = true; saveAll(); renderLoans();
    return { ip: loans.map(l => l.iPaid - l.want), auto: loans[0].history[2].auto, rows: [...document.querySelectorAll('.ls-undo-row')].map(r => r.innerText) };
  });
  ok(c.ip.join() === '3,3' && c.auto && c.rows.length === 6 && /app tự đánh dấu/.test(c.rows[2]) && /đã đánh dấu trả/.test(c.rows[5]), '13 thẻ hiện cả kỳ vừa qua (app tự đánh dấu / đánh dấu sẵn)', c);
  await p.evaluate(() => document.querySelectorAll('.ls-undo')[2].click()); await p.waitForTimeout(500);
  await p.evaluate(() => { const b = document.querySelectorAll('.ls-undo'); b[b.length - 1].click(); }); await p.waitForTimeout(500);
  await p.reload(); await p.waitForTimeout(1200);
  const z = await p.evaluate(() => { showScreen('loans'); renderLoans(); const rows = [...document.querySelectorAll('#loanMonthBox .ls-row')]; return { ip: loans.map(l => l.iPaid - l.want), due: loans.map(l => loanSchedule(l)[l.iPaid].due < todayStr()), od: rows.filter(r => r.classList.contains('od')).length, n: rows.length, w: wallets[0].balance }; });
  ok(z.ip.join() === '0,0' && z.due.every(Boolean) && z.od === 2 && z.n === 2 && z.w === u.w0, '14 một lần Hoàn tác: kỳ vừa qua hiện lại "chưa trả", mở lại app vẫn vậy', z);
  ok(errs.length === 0, '10 không lỗi JS', errs);
  if (process.env.SHOT) { await p.evaluate(() => { loans[0].iPaid--; payLoanCore(loans[0], 0, 5000000, '__mark', todayStr()); txs.unshift({ id: 5, type: 'chi', amount: 45000, group: 'Ăn uống', item: 'Cafe', icon: 'e:☕', accent: '#c29a5c', walletId: 1, date: todayStr(), time: '08:00' }); saveAll(); showScreen('history'); renderHistory(); }); await p.waitForTimeout(3500); await p.screenshot({ path: process.env.SHOT }); }
  await browser.close();
  console.log('✔ Đạt: ' + pass + '   ✘ Lỗi: ' + fail); fails.forEach(f => console.log('  ✗ ' + f)); process.exit(fail ? 1 : 0);
})();
