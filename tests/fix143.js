/* v143: sửa/xoá giao dịch không làm lệch số dư ví; hoàn tác xoá nhiều; tự sao lưu trước khi xoá hết; ví không trùng tên; định kỳ ngày 31 */
const { chromium } = require('playwright');
let dat = 0, hong = 0;
const ok = (c, ten, x) => { if (c) dat++; else { hong++; console.log('✘ ' + ten + ' → ' + JSON.stringify(x)); } };
(async () => {
  const b = await chromium.launch(); const loi = [];
  const mo = async gio => { const c = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await c.newPage();
    p.on('pageerror', e => loi.push(e.message)); if (gio) await p.clock.setFixedTime(new Date(gio));
    await p.addInitScript(() => { localStorage.setItem('tc_cloud_gate_skip', '1'); localStorage.setItem('tc_onboarded', '1'); });
    await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(2000);
    await p.evaluate(() => { window.__al = []; window.alert = m => __al.push(m); window.__cf = []; window.confirm = m => { __cf.push(m); return true; };
      const T = todayStr();
      wallets.push({ id: 1, name: 'Tiền mặt', type: 'cash', balance: 1000000 }, { id: 2, name: 'VCB', type: 'bank', balance: 5000000 },
        { id: 3, name: 'Sổ 1', type: 'saving', balance: 100000000, rate: 5, termMonths: 6, depositDate: T, maturityDate: addDays(T, 100) });
      window.bal = () => wallets.map(w => w.balance); window.G = id => txs.find(t => t.id === id);
      window.add = o => { txs.push(Object.assign({ type: 'chi', amount: 70000, group: 'Ăn uống', item: 'Cafe', walletId: null, date: T, time: '01:00', note: 'x' }, o)); };
      window.suaGhiChu = id => { openEditTx(id); noteInput.value = 'mới'; saveTx(); }; });
    return p; };
  const p = await mo();
  const ev = (f, a) => p.evaluate(f, a);

  let r = await ev(() => { const a = bal(); add({ id: 101, type: 'thu', amount: 500000, group: 'Lãi tiết kiệm', item: 'Lãi tiết kiệm', walletId: 3 }); suaGhiChu(101); return { a, b: bal(), n: G(101).note, w: G(101).walletId }; });
  ok(r.a + '' === r.b + '' && r.n === 'mới' && +r.w === 3, 'sửa ghi chú giao dịch lãi: sổ tiết kiệm giữ nguyên số dư', r);
  r = await ev(() => { const a = bal(); add({ id: 102 }); suaGhiChu(102); const g = G(102).walletId; add({ id: 1021, walletId: 999 }); suaGhiChu(1021); return { a, b: bal(), g, g2: G(1021).walletId }; });
  ok(r.a + '' === r.b + '' && r.g === null && +r.g2 === 999, 'giao dịch không gắn ví / ví đã xoá: sửa không trừ nhầm ví khác', r);
  r = await ev(() => { const a = bal(); add({ id: 103, group: 'Nhóm cũ', item: 'abc', walletId: 2, icon: 'e:🎈' }); suaGhiChu(103); return { a, b: bal(), t: G(103) }; });
  ok(r.a + '' === r.b + '' && r.t.note === 'mới' && r.t.group === 'Nhóm cũ' && r.t.icon === 'e:🎈', 'giao dịch thuộc nhóm đã xoá: sửa được, ví không lệch', r);
  r = await ev(() => { const a = bal(); add({ id: 104, type: 'transfer', amount: 300000, group: undefined, item: undefined, fromName: 'VCB', toName: 'Sổ 1' }); suaGhiChu(104);
    add({ id: 105, type: 'transfer', amount: 200000, fromName: 'Ví cũ', toName: 'VCB' }); suaGhiChu(105); const m = bal(); openEditTx(105); amountInput.value = '250.000'; saveTx(); return { a, m, b: bal(), t: G(104), t2: G(105), al: __al }; });
  ok(r.a + '' === r.m + '' && r.t.toName === 'Sổ 1' && r.t2.fromName === 'Ví cũ' && r.b[1] === r.m[1] + 50000 && !r.al.length, 'chuyển tiền với sổ tiết kiệm / ví đã xoá: sửa giữ đúng hai đầu', r);
  r = await ev(() => { showScreen('add'); return { o: [...accSelect.options].map(o => o.textContent).join(), x: [...xferFrom.options].map(o => o.value) }; });
  ok(!/Không gắn ví|đã xoá|Sổ 1/.test(r.o) && !r.x.includes('') && !r.x.includes('3'), 'lựa chọn thêm tạm không còn khi ghi giao dịch mới', r);

  r = await ev(() => { const T = todayStr(); debts.push({ id: 9, dir: 'out', person: 'Lan <b>', amount: 200000, status: 'pending', date: T, dueDate: T, sourceWalletId: null, outTxId: null }); openDebts('out'); const a = bal();
    const ht = document.getElementById('debtList').innerHTML.includes('Lan &lt;b&gt;'); markDebtPaid(9); const st = debts[0].status, id = debts[0].inTxId; deleteTx(id); const s2 = debts[0].status, c = bal(); undoBtn.click(); return { a, c, ht, st, s2, s3: debts[0].status, d: bal(), tx: !!G(id) }; });
  ok(r.ht && r.st === 'paid' && r.s2 === 'pending' && r.a + '' === r.c + '' && r.s3 === 'paid' && r.tx, 'xoá giao dịch thu hồi nợ: khoản về "chưa trả", hoàn tác thì trả lại', r);
  r = await ev(() => { const d = debts[0]; openDebtEdit(9); deW.value = '2'; saveDebtEdit(); const id = d.outTxId; openEditTx(id); const m = document.getElementById('appModal').classList.contains('show') && !!document.getElementById('deA'); closeAppModal(); return { m, id }; });
  ok(r.m && r.id, 'sửa giao dịch cho vay mở đúng form khoản cho vay', r);

  r = await ev(() => { [201, 202, 203].forEach(i => add({ id: i, walletId: 1 })); const a = bal(); Object.assign(histF, { q: '', type: '', group: '', month: '', wallet: '' }); showScreen('history'); renderHistory(); setSelMode(true); const n = txs.length;
    document.querySelectorAll('#historyList .tx-item').forEach(e => { if (/deleteTx\(20[123]\)/.test(e.innerHTML)) e.click(); }); selDelete(); const n2 = txs.length, m = bal(), sh = undoBar.classList.contains('show'); undoBtn.click(); return { n, n2, n3: txs.length, a, m, b: bal(), sh }; });
  ok(r.n2 === r.n - 3 && r.sh && r.n3 === r.n && r.m[0] === r.a[0] + 210000 && r.b + '' === r.a + '', 'xoá 3 giao dịch rồi Hoàn tác: đủ giao dịch, đúng số dư', r);

  r = await ev(() => { __al.length = 0; const n = wallets.length; showScreen('accounts'); toggleAccForm(); accNameInput.value = ' vcb '; saveAccount(); const n2 = wallets.length, a = __al.length; cancelAccForm(); openWalletEdit(1); weName.value = 'VCB'; saveWalletEdit(); return { n, n2, a, ten: wallets[0].name, a2: __al.length }; });
  ok(r.n === r.n2 && r.a === 1 && r.a2 === 2 && r.ten === 'Tiền mặt', 'không cho hai ví trùng tên', r);

  r = await ev(() => { rebuildGroups(); customCats = { chi: { groups: [{ name: "Quà d'or", emoji: '🎁', items: [["Hộp d'art", '🎁']] }], add: {}, hidden: [] } }; rebuildGroups(); budgets = { "Quà d'or": 100000 }; showScreen('budget'); renderBudget();
    document.querySelector('.bd-ed').click(); const t = [...document.querySelectorAll('.ib-toggle')][0]; t.click(); const i = document.querySelector('.ib-row input'); i.value = '50.000'; i.dispatchEvent(new Event('change')); return { b: budgets }; });
  ok(Object.values(r.b).includes(50000), 'ngân sách từng mục: tên nhóm có dấu nháy vẫn đặt được', r);

  r = await ev(async () => { txTemplates.push({ id: 1, name: 'm', type: 'chi', group: 'Ăn uống', item: 'Cafe', amount: 1 }); const n = txs.length; await clearAll(); const l = await StcStore.listBackups(); const k = l.find(x => x.label === 'Trước khi xoá hết'); const con = [txs.length, wallets.length, txTemplates.length]; if (k) await restoreBackup(k.id); return { n, con, k: k && k.n, sau: txs.length }; });
  ok(r.con + '' === '0,0,0' && r.k === r.n && r.sau === r.n, 'xoá toàn bộ: tự sao lưu trước, khôi phục lại được', r);

  /* tháng 2 chỉ có 28 ngày: khoản định kỳ ngày 31 đến hạn vào ngày cuối tháng */
  const q = await mo('2027-02-28T10:00:00');
  r = await q.evaluate(() => { recurring.push({ id: 5, type: 'chi', name: 'Nhà', amount: 1000, group: 'Ăn uống', item: 'Cafe', walletId: '1', day: 31, lastLoggedYm: null }); checkDueRecurring(); const n = txs.length; window.confirm = () => false; deleteRecurring(5); const c = recurring.length; window.confirm = () => true; deleteRecurring(5); return { n, c, c2: recurring.length }; });
  ok(r.n === 1 && r.c === 1 && r.c2 === 0, 'định kỳ ngày 31 vẫn nhắc ở tháng 2; xoá phải hỏi lại', r);
  /* thưởng ngân sách tháng trước chỉ xét nhóm có ngân sách */
  r = await q.evaluate(() => { budgets = { 'Ăn uống': 100000 }; txs.length = 0; add({ id: 1, date: '2027-01-10' }); add({ id: 2, date: '2027-01-11', group: 'Đi lại', item: 'Xăng xe', amount: 9000000 }); rewardProfile.budget_bonus_month = ''; const h = rewardHistory.length; checkMonthlyBudgetBonus(); return rewardHistory.length - h; });
  ok(r === 1, 'lời khen giữ ngân sách: không tính nhóm chưa đặt ngân sách', r);
  ok(!loi.length, 'không có lỗi JS', loi);
  console.log('✔ Đạt: ' + dat + '   ✘ Lỗi: ' + hong); await b.close(); process.exit(hong ? 1 : 0);
})();
