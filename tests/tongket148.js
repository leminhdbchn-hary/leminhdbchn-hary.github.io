/* Kiểm thử v148: (1) tổng kết năm, (2) cho vay trả từng phần, (3) nhắc đủ mọi khoản đến hạn.
   Chạy: python3 -m http.server 8765  rồi  node tests/tongket148.js   (ANH=<thư mục> để chụp màn hình, SK=<giao diện>) */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/index.html', ANH = process.env.ANH, SK = process.env.SK || 'gold', W = +process.env.W || 390;
let pass = 0, fail = 0; const fails = [];
function ok(c, n, x) { if (c) pass++; else { fail++; fails.push(n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 600) : '')); } }
let id = 1;
const tx = (type, amount, group, item, date, x) => Object.assign({ id: id++, type, amount, group, item, walletId: 2, date, time: '08:00' }, x);
const nam = (y, luong, an, tu = 1) => { const r = []; for (let m = tu; m <= 12; m++) { const k = y + '-' + String(m).padStart(2, '0'); r.push(tx('thu', luong, 'Lương', 'Lương', k + '-05'), tx('chi', an, 'Ăn uống', 'Ăn trưa', k + '-10'), tx('chi', 1e6, 'Đi lại', 'Xăng xe', k + '-12')); } return r; };
const WL = [{ id: 1, name: 'Tiền mặt', type: 'cash', balance: 5e6 }, { id: 2, name: 'VCB', type: 'bank', balance: 5e7 }];
(async () => {
  const browser = await chromium.launch(), errs = [];
  const open = async (s, now, no) => {
    const ctx = await browser.newContext({ viewport: { width: W, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh', deviceScaleFactor: ANH ? 2 : 1 }), p = await ctx.newPage();
    p.dlg = []; p.no = no; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => { p.dlg.push(d.message()); p.no ? d.dismiss() : d.accept(); });
    await p.clock.install({ time: new Date((now || '2027-01-02') + 'T10:00:00+07:00') });
    await p.addInitScript(o => { if (sessionStorage.getItem('z')) return; sessionStorage.setItem('z', '1'); Object.entries(o).forEach(([k, v]) => localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v))); },
      Object.assign({ tc_cloud_gate_skip: '1', tc_onboarded: '1', tc_swipe_hint: '1', tc_skin: SK, tc_last_backup: String(Date.parse('2027-01-01')), tc_wallets: WL }, s));
    p.setDefaultTimeout(5000); await p.goto(BASE); await p.clock.runFor(1500); await p.evaluate(() => closeAppModal()); return p;
  };
  const txt = (p, s) => p.evaluate(s => { const e = document.querySelector(s); return e && e.offsetParent !== null ? e.innerText.replace(/\s+/g, ' ').trim() : ''; }, s);
  const anh = async (p, n, full) => { if (ANH) { await p.clock.runFor(900); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(700); await p.screenshot({ path: ANH + '/' + n + '_' + SK + W + '.png', fullPage: full !== false }); } };

  /* ---- 1. tổng kết năm ---- */
  id = 1;
  const loan = { id: 5, name: 'Vay nhà', type: 'consumer', principal: 1e9, rate: 8, termMonths: 240, startDate: '2026-01-10', interestDay: 10, balance: 1e9, paidBefore: 0, status: 'active', autoPay: '', history: [{ id: 1, date: '2026-03-10', interest: 6e6, principal: 0 }, { id: 2, date: '2026-04-10', interest: 7e6, principal: 0 }] };
  let p = await open({ tc_loans: [loan], tc_txs: nam(2025, 2e7, 5e6).concat(nam(2026, 3e7, 6e6), [tx('chi', 2e7, 'Trang phục', 'Quần áo', '2026-11-20', { note: 'Áo cưới' }), tx('chi', 9e7, 'Khác', 'Cho vay', '2026-05-01', { noCF: true })]) });
  ok(/Tổng kết năm 2026/.test(await txt(p, '#yearCard')), 'Tổng quan đầu tháng 1 có thẻ tổng kết năm vừa xong', await txt(p, '#yearCard'));
  await anh(p, 'nha', false);
  await p.click('#yearCard .yr-go');
  let D = await p.evaluate(() => { const d = yearData(2026); delete d.list; return d; });
  ok(D.thu === 36e7 && D.chi === 12 * 7e6 + 2e7 && D.net === D.thu - D.chi && D.interest === 13e6 && D.cmp === 'sum', 'thu, chi, để dành, lãi vay đúng; khoản không tính thu chi bị bỏ ra', D);
  const body = await txt(p, '#yearBody');
  ok(/Để dành được 256\.000\.000 VND Bằng 71% tổng thu/.test(body) && /so với năm 2025/.test(body), 'màn tổng kết ghi số để dành và năm so sánh', body);
  ok(/Thu 360tr ▲ 50%/.test(body) && /Chi 104tr ▲ 44%/.test(body), 'so với năm trước đúng phần trăm', body.slice(0, 300));
  ok(/^\S* ?Ăn uống 72\.000\.000/.test(await txt(p, '.yr-grp .ts-row')), 'nhóm chi nhiều nhất đứng đầu', await txt(p, '.yr-grp'));
  ok(/Tháng 11/.test(await txt(p, '.yr-facts')) && /Áo cưới/.test(await txt(p, '.yr-facts')), 'tháng chi nhiều nhất và khoản lớn nhất', await txt(p, '.yr-facts'));
  ok(/^T11:/.test(await txt(p, '#yrSum')), 'biểu đồ mở sẵn tháng chi nhiều nhất');
  await p.click('.yr-trend .trend-col:nth-child(3)'); ok(/^T3: Thu 30tr Chi 7tr Còn lại 23tr/.test(await txt(p, '#yrSum')), 'chạm tháng 3 hiện số tháng 3', await txt(p, '#yrSum'));
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'màn tổng kết không tràn ngang');
  await anh(p, 'nam');
  await p.evaluate(() => yearReport()); await p.clock.runFor(1500);
  ok(/Năm 2026/.test(await txt(p, '#rangeLabel')) && await txt(p, '#repThu') === '360.000.000', 'mở Báo cáo đúng năm, số thu khớp', await txt(p, '#repThu'));
  ok(/tổng kết năm 2026/.test(await txt(p, '#repYearBtn')), 'Báo cáo năm có nút mở tổng kết'); await p.click('#repYearBtn'); ok(/Năm 2026/.test(await txt(p, '#yearBody')), 'nút ở Báo cáo mở đúng năm');
  await p.evaluate(() => yearNav(-1)); ok(/Năm 2025/.test(await txt(p, '#yearBody')) && /Chưa có dữ liệu năm 2024/.test(await txt(p, '#yearBody')), 'lùi năm; không có năm trước thì nói rõ');
  await p.evaluate(() => { showScreen('report'); const b = [...document.querySelectorAll('.period-tabs button')]; setPeriod('month', b[2]); }); ok(!await txt(p, '#repYearBtn'), 'xem theo tháng thì không hiện nút');
  await p.evaluate(() => { showScreen('home'); yearHide(2026); showScreen('home'); }); ok(!await txt(p, '#yearCard'), 'ẩn thẻ thì không hiện lại');
  await p.context().close();
  /* năm trước thiếu tháng thì so trung bình; năm trước quá ít thì không so; giữa năm không có thẻ */
  p = await open({ tc_txs: nam(2025, 2e7, 5e6, 7).concat(nam(2026, 2e7, 5e6)) }); D = await p.evaluate(() => { openYear(2026); return yearData(2026).cmp; });
  ok(D === 'avg' && /Thu 240tr không đổi/.test(await txt(p, '#yearBody')) && /trung bình mỗi tháng với năm 2025/.test(await txt(p, '#yearBody')), 'hai năm lệch số tháng thì so mức trung bình', await txt(p, '#yearBody')); await p.context().close();
  p = await open({ tc_txs: nam(2025, 2e7, 5e6, 5).concat(nam(2026, 2e7, 5e6)) }, '2026-06-15'); await p.evaluate(() => showScreen('home'));
  ok(!await txt(p, '#yearCard'), 'giữa năm không có thẻ ở Tổng quan');
  await p.evaluate(() => openYear()); ok(/Năm 2026/.test(await txt(p, '#yearBody')) && /chỉ có 2 tháng dữ liệu/.test(await txt(p, '#yearBody')) && !/▲|▼ \d/.test(await txt(p, '.yr-sum')), 'năm trước quá ít tháng thì không so', await txt(p, '#yearBody')); await p.context().close();
  p = await open({}); await p.evaluate(() => openYear()); ok(/chưa có khoản thu chi/.test(await txt(p, '#yearBody')), 'sổ trống không lỗi'); await p.context().close();

  /* ---- 2. trả từng phần ---- */
  const no = (x) => Object.assign({ id: 1, dir: 'out', person: 'Lan', amount: 1e7, date: '2026-12-01', dueDate: '2027-01-20', note: '', status: 'pending', sourceWalletId: '2', outTxId: null }, x);
  p = await open({ tc_debts: [no({}), no({ id: 2, dir: 'in', person: 'Hùng', amount: 4e6 })] });
  const st = () => p.evaluate(() => ({ b: wallets.map(w => w.balance), d: debts.map(d => ({ s: d.status, l: debtLeft(d), n: (d.pays || []).length })), lent: netWorth().lent, owe: netWorth().owe, n: txs.length }));
  const tra = async (i, a, w) => { await p.evaluate(([i, a, w]) => { openDebtPart(i); const e = document.getElementById('dpA'); e.value = a; e.dispatchEvent(new Event('input')); if (w) document.getElementById('dpW').value = w; }, [i, String(a), w]); };
  await p.evaluate(() => openDebts('out')); await p.click('.debt-actions button:has-text("Trả một phần")'); await p.fill('#dpA', '3000000');
  ok(await txt(p, '#dpHint') === 'Sau lần này còn nợ 7.000.000 VND', 'báo trước số còn nợ', await txt(p, '#dpHint')); await anh(p, 'tramotphan', false);
  await p.click('#appModal .edit-modal-save'); let s = await st();
  ok(s.b[1] === 53e6 && s.d[0].l === 7e6 && s.d[0].s === 'pending' && s.lent === 7e6, 'trả 3 triệu: ví cộng 3 triệu, còn nợ 7 triệu, tài sản theo số còn nợ', s);
  ok(await txt(p, '#debtTotalLine') === '7.000.000 VND' && /còn nợ 7\.000\.000/.test(await txt(p, '#debtList')), 'màn Cho vay hiện số còn nợ', await txt(p, '#debtList'));
  await tra(1, 9e6); await p.evaluate(() => saveDebtPart(1)); ok((await st()).d[0].n === 1 && /nhiều hơn/.test(p.dlg.pop()), 'không cho trả quá số còn nợ');
  await tra(1, 2e6, '1'); await p.evaluate(() => saveDebtPart(1)); s = await st(); ok(s.b[0] === 7e6 && s.d[0].l === 5e6, 'trả lần hai vào ví khác', s);
  await p.evaluate(() => { closeAppModal(); openDebts('out'); toggleDebtPays(1); }); ok((await txt(p, '.db-pays')).match(/Hoàn tác/g).length === 2, 'mở ra thấy hai lần trả'); await anh(p, 'chovay');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'màn Cho vay không tràn ngang');
  await p.evaluate(() => showScreen('home')); ok(/5\.000\.000/.test(await txt(p, '#debtCard')), 'Tổng quan hiện số còn nợ', await txt(p, '#debtCard'));
  /* sửa lần trả trong Lịch sử */
  await p.evaluate(() => { openEditTx(debts[0].pays[1].txId); document.getElementById('amountInput').value = '2.500.000'; saveTx(); }); s = await st(); ok(s.b[0] === 7.5e6 && s.d[0].l === 4.5e6, 'sửa số tiền lần trả thì số còn nợ đổi theo', s);
  await p.evaluate(() => { openEditTx(debts[0].pays[1].txId); document.getElementById('amountInput').value = '9.000.000'; saveTx(); }); s = await st(); ok(s.b[0] === 7.5e6 && s.d[0].l === 4.5e6, 'sửa quá số còn nợ thì bị chặn, ví giữ nguyên', s);
  await p.evaluate(() => { resetEditUI(); openDebtEdit(1); document.getElementById('deA').value = '5.000.000'; saveDebtEdit(); }); ok((await p.evaluate(() => debts[0].amount)) === 1e7, 'không hạ số tiền khoản vay xuống dưới số đã trả');
  /* trả hết, bỏ một lần trả dần, hoàn tác */
  await p.evaluate(() => { closeAppModal(); openDebts('out'); document.getElementById('payWallet_1').value = '2'; markDebtPaid(1); }); s = await st(); ok(s.b[1] === 57.5e6 && s.d[0].s === 'paid' && s.lent === 0, 'Trả hết chỉ thu phần còn lại', s);
  ok(/Đã trả 10\.000\.000 \/ 10\.000\.000/.test(await txt(p, '#debtList')), 'khoản đã xong ghi đủ', await txt(p, '#debtList'));
  await p.evaluate(() => deleteTx(debts[0].pays[0].txId)); s = await st(); ok(s.b[1] === 54.5e6 && s.d[0].s === 'pending' && s.d[0].l === 3e6 && s.d[0].n === 2, 'xoá một lần trả dần của khoản đã xong thì còn nợ lại đúng số đó', s);
  await p.evaluate(() => undoDebtPart(1, debts[0].pays[1].txId)); s = await st(); ok(s.b[1] === 5e7 && s.d[0].l === 7.5e6, 'hoàn tác lần trả thì ví trở lại', s);
  await tra(1, 7.5e6, '1'); await p.evaluate(() => saveDebtPart(1)); s = await st(); ok(s.d[0].s === 'paid' && s.b[0] === 15e6, 'trả đúng phần còn lại thì khoản tự xong', s);
  await p.evaluate(() => undoDebtPaid(1)); s = await st(); ok(s.d[0].s === 'pending' && s.d[0].l === 7.5e6 && s.b[0] === 7.5e6, 'đánh dấu chưa trả chỉ bỏ lần trả cuối', s);
  await p.evaluate(() => { const r = window.confirm; window.confirm = () => true; deleteDebt(1); window.confirm = r; }); s = await st(); ok(s.b[0] === 5e6 && s.b[1] === 5e7 && s.n === 0, 'xoá khoản thì ví trở lại như đầu', s);
  /* vay nợ */
  await tra(2, 1e6, '1'); await p.evaluate(() => saveDebtPart(2)); s = await st(); ok(s.b[0] === 4e6 && s.owe === 3e6, 'trả bớt nợ người khác thì ví trừ, nợ giảm', s);
  ok(await p.evaluate(() => txs.every(t => !isCashFlow(t))), 'trả từng phần không tính vào thu chi'); await p.context().close();

  /* ---- 3. nhắc đến hạn ---- */
  p = await open({
    tc_loan_notify: '2', tc_debts: [no({ dueDate: '2027-01-03', amount: 2e6, pays: [{ txId: 9, date: '2026-12-20', amount: 5e5, walletId: 1 }] }), no({ id: 3, person: 'Chưa hẹn', date: '2027-01-02', dueDate: '2027-01-02' })],
    tc_wallets: WL.concat([{ id: 3, name: 'Visa', type: 'credit', balance: -3e6, limit: 5e7, dueDay: 3 }, { id: 4, name: 'Sổ A', type: 'saving', balance: 1e8, rate: 6, termMonths: 6, depositDate: '2026-07-04', maturityDate: '2027-01-04', payTiming: 'end', maturityAction: 'renew_all' }]),
    tc_recurring: [{ id: 1, type: 'chi', name: 'Internet', amount: 220000, group: 'Dịch vụ sinh hoạt', item: 'Internet', walletId: 2, day: 2, lastLoggedYm: '2026-12' }, { id: 2, type: 'chi', name: 'Đã ghi', amount: 1, group: 'Khác', item: 'Khác', walletId: 2, day: 3, lastLoggedYm: '2027-01' }, { id: 3, type: 'chi', name: 'Còn xa', amount: 1, group: 'Khác', item: 'Khác', walletId: 2, day: 20, lastLoggedYm: '2026-12' }]
  }, null, true);
  const key = () => p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('tc_loan_notified') || '{}')).sort());
  await p.clock.runFor(1500); await p.waitForTimeout(200); const toast = await p.evaluate(() => document.getElementById('miniToast').textContent);
  ok(/^🔔 Hôm nay có khoản đến hạn/.test(toast) && /Internet: 220\.000 đ – hôm nay/.test(toast) && /Trả thẻ Visa: 3\.000\.000 đ – ngày mai/.test(toast) && /Sổ A đáo hạn/.test(toast) && /Lan hẹn trả bạn: 1\.500\.000/.test(toast) && /Tổng phải trả: 3\.220\.000 đ/.test(toast), 'không có vay ngân hàng vẫn nhắc đủ các khoản', toast);
  ok(!/Đã ghi|Còn xa|Chưa hẹn/.test(toast), 'không nhắc khoản đã ghi, còn xa hoặc chưa hẹn ngày', toast);
  ok((await key()).length === 4, 'nhớ khoản đã nhắc để không nhắc lại', await key());
  await p.evaluate(() => { document.getElementById('miniToast').textContent = ''; checkLoanNotify(); }); ok(await p.evaluate(() => document.getElementById('miniToast').textContent) === '', 'mở lại không nhắc trùng');
  await p.evaluate(() => showScreen('more')); ok(/Nhắc đến hạn/.test(await txt(p, '#more-nhac')) && /Tổng kết năm/.test(await txt(p, '#more-year')), 'Cài đặt có hai mục mới'); await anh(p, 'caidat');
  await p.click('#more-nhac'); ok(/Internet/.test(await txt(p, '.dn-list')) && await p.evaluate(() => document.querySelector('#dueNotify select').value) === '2', 'Nhắc đến hạn có lựa chọn và danh sách', await txt(p, '#appModalBody')); await anh(p, 'nhac', false);
  await p.selectOption('#dueNotify select', '0'); ok(await p.evaluate(() => localStorage.getItem('tc_loan_notify')) === '0', 'tắt nhắc lưu lại'); await p.context().close();

  ok(!errs.length, 'không lỗi JS', errs);
  await browser.close();
  console.log('tongket148: đạt ' + pass + ', lỗi ' + fail); fails.forEach(f => console.log('  ✗ ' + f)); process.exit(fail ? 1 : 0);
})();
