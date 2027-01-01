/* Kiểm thử v150: nút Hoàn tác không làm mất khoản vừa ghi, sửa giao dịch gửi tiết kiệm, sửa lần trả dần lên đủ số nợ. Chạy: node tests/fix150.js */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/index.html';
let pass = 0, fail = 0; const fails = [];
function ok(c, n, x) { if (c) pass++; else { fail++; fails.push(n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 500) : '')); } }
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
  await p.addInitScript(() => { const T = new Date().toISOString().slice(0, 10), S = { tc_cloud_gate_skip: '1', tc_onboarded: '1', tc_swipe_hint: '1', tc_last_backup: String(Date.now()),
    tc_wallets: [{ id: 1, name: 'A', type: 'cash', balance: 1e6 }, { id: 2, name: 'B', type: 'bank', balance: 9e6 }, { id: 3, name: 'Thẻ', type: 'credit', balance: 0 }],
    tc_txs: [1, 2, 3].map(i => ({ id: i, type: 'chi', amount: i * 1e5, group: 'Ăn uống', item: 'Cafe', walletId: 1, date: T, time: '08:00' })),
    tc_debts: [{ id: 9, dir: 'out', person: 'Lan', amount: 1e6, date: '2026-01-01', dueDate: '', status: 'pending' }] };
    Object.entries(S).forEach(([k, v]) => localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v))); });
  await p.goto(BASE); await p.waitForTimeout(1200);
  const q = f => p.evaluate(f), S = () => q(() => ({ n: txs.length, a: wallets[0].balance, b: wallets[1].balance }));
  await q(() => { showScreen('history'); deleteTx(2); }); ok(await p.isVisible('#undoBar.show'), 'xoá xong có nút Hoàn tác');
  await q(() => { saveAll(); renderHome(); }); ok(await p.isVisible('#undoBar.show'), 'lưu lại mà sổ không đổi thì nút vẫn còn');
  await p.click('#undoBtn'); let r = await S(); ok(r.n === 3 && r.a === 1e6, 'hoàn tác ngay thì trở lại như cũ', r);
  await q(() => { deleteTx(1); showScreen('add'); setType('chi'); document.getElementById('amountInput').value = '50.000'; selectedGroup = 'Ăn uống'; selectedItem = 'Cafe'; document.getElementById('accSelect').value = '1'; saveTx(); });
  ok(await q(() => !document.getElementById('undoBar').classList.contains('show')), 'ghi khoản mới thì nút Hoàn tác tự ẩn');
  await q(() => document.getElementById('undoBtn').click()); r = await S(); ok(r.n === 3 && r.a === 1.05e6 && await q(() => txs.some(t => t.amount === 50000)), 'khoản mới ghi không bị mất, số dư đúng', r);
  /* gửi tiết kiệm */
  await q(() => { showScreen('accounts'); toggleAccForm(); selectWType('saving'); const s = (i, v) => { document.getElementById(i).value = v; }; s('accNameInput', 'Sổ 1'); s('accBalInput', '2.000.000'); s('savSourceWallet', '2'); saveAccount(); });
  await q(() => { const w = wallets.find(x => x.name === 'Sổ 1'); openEditTx(w.depTxId); document.getElementById('xferTo').value = '1'; saveTx(); });
  r = await S(); const so = await q(() => wallets.find(x => x.name === 'Sổ 1').balance); ok(r.b === 7e6 && r.a === 3.05e6 && so === 0, 'chuyển giao dịch gửi sang ví A', { r, so });
  await q(() => { openWalletEdit(wallets.find(x => x.name === 'Sổ 1').id); document.getElementById('weBal').value = '500.000'; document.getElementById('weSrc').value = '2'; saveWalletEdit(); });
  r = await S(); ok(r.b === 6.5e6 && r.a === 3.05e6, 'sửa sổ sau đó chỉ trừ đúng số tiền mới, ví A không đổi', r);
  /* sửa lần trả dần lên đủ */
  await q(() => { openDebtPart(9); document.getElementById('dpA').value = '400.000'; document.getElementById('dpW').value = '1'; saveDebtPart(9); openEditTx(debts[0].pays[0].txId); document.getElementById('amountInput').value = '1.000.000'; saveTx(); });
  r = await q(() => ({ s: debts[0].status, n: debts[0].pays.length, in: txs.some(t => t.id === debts[0].inTxId) })); ok(r.s === 'paid' && r.n === 0 && r.in, 'sửa lần trả dần lên đủ số nợ thì khoản đó xong', r);
  ok(!errs.length, 'không lỗi JS', errs); await b.close();
  console.log('fix150: đạt ' + pass + ', lỗi ' + fail); fails.forEach(f => console.log('  ✗ ' + f)); process.exit(fail ? 1 : 0);
})();
