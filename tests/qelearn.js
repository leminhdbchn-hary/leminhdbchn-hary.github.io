/* Kiểm thử v114: nhập nhanh tự học theo thói quen (ví, hạng mục, số tiền). Chạy: python3 -m http.server 8765  rồi  node tests/qelearn.js */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/index.html';
let pass = 0, fail = 0; const fails = [];
function ok(c, n, x) { if (c) pass++; else { fail++; fails.push(n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 600) : '')); } }
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
  await p.addInitScript(() => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1'); localStorage.clear(); ['tc_cloud_gate_skip', 'tc_onboarded', 'tc_swipe_hint'].forEach(k => localStorage.setItem(k, '1')); localStorage.setItem('tc_last_backup', String(Date.now()));
    const W = [{ id: 1, name: 'Tiền mặt', type: 'cash', balance: 5000000 }, { id: 2, name: 'Vietcombank', type: 'bank', balance: 50000000 }, { id: 3, name: 'MoMo', type: 'ewallet', balance: 1000000 }];
    const d = k => { const x = new Date(); x.setDate(x.getDate() - k); return x.toISOString().slice(0, 10); };
    const T = []; let id = 1; const add = (o, k) => T.push(Object.assign({ id: id++, type: 'chi', date: d(k), time: '12:00' }, o));
    for (let k = 1; k <= 4; k++) add({ amount: 40000 + k * 1000, group: 'Ăn uống', item: 'Ăn trưa', walletId: 1, note: 'cơm văn phòng' }, k);   /* ăn trưa → Tiền mặt */
    add({ amount: 50000, group: 'Ăn uống', item: 'Ăn trưa', walletId: 2, note: 'bún bò' }, 6);
    for (let k = 1; k <= 3; k++) add({ amount: 45000, group: 'Ăn uống', item: 'Ăn trưa', walletId: 3, note: 'bún chả' }, 7 + k); /* "bún chả" → Ăn trưa, MoMo, 45k */
    for (let k = 1; k <= 4; k++) add({ amount: 5000, group: 'Đi lại', item: 'Gửi xe', walletId: 1, note: '' }, 10 + k);         /* gửi xe luôn 5k */
    T.sort((a, b) => b.date.localeCompare(a.date));
    localStorage.setItem('tc_wallets', JSON.stringify(W)); localStorage.setItem('tc_txs', JSON.stringify(T)); });
  await p.goto(BASE); await p.waitForTimeout(1500);
  await p.evaluate(() => { showScreen('add'); setType('chi'); });
  const A = s => p.evaluate(s => { const r = qeAnalyze(s); return { a: r.amount, it: r.item, w: r.walletId, L: r.learned }; }, s);
  let r = await A('ăn trưa 40k');
  ok(r.it === 'Ăn trưa' && r.w === 1 && r.L.includes('wallet'), '1 "ăn trưa 40k" (không nói ví) → ví Tiền mặt theo thói quen', r);
  r = await A('bún chả');
  ok(r.it === 'Ăn trưa' && r.a === 45000 && r.w === 3 && r.L.includes('item') && r.L.includes('amount') && r.L.includes('wallet'), '2 "bún chả" → Ăn trưa · 45.000 · MoMo (học cả hạng mục, số tiền, ví)', r);
  r = await A('gửi xe');
  ok(r.a === 5000 && r.it === 'Gửi xe' && r.w === 1, '3 "gửi xe" → điền sẵn 5.000, ví Tiền mặt', r);
  r = await A('ăn trưa 40k vcb');
  ok(r.w === 2 && !r.L.includes('wallet'), '4 có nói ví ("vcb") thì ưu tiên ví bạn nói', r);
  r = await A('gửi xe 10k');
  ok(r.a === 10000 && !r.L.includes('amount'), '5 có nói số tiền thì dùng số bạn nói', r);
  r = await A('bún bò 50k');
  ok(!r.L.includes('wallet'), '6 chỉ 1 lần dùng → chưa đủ để đoán ví', r);
  r = await A('xăng 80k');
  ok(r.it === 'Xăng xe' && !r.w, '7 hạng mục chưa có lịch sử → không đoán ví bừa', r);
  /* 8. gõ vào ô + bấm Xong: "bún chả" lưu luôn với số tiền/ví học được, gợi ý ghi "(thói quen)" */
  const s = await p.evaluate(async () => {
    if (document.getElementById('qeBar').classList.contains('qe-collapsed')) toggleQuickEntry();
    const i = document.getElementById('qeInput'); i.value = 'bún chả'; i.dispatchEvent(new Event('input')); await new Promise(r => setTimeout(r, 400));
    const hint = document.getElementById('qeHint').innerText, n = txs.length;
    i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await new Promise(r => setTimeout(r, 300));
    const t = txs[0]; return { hint, saved: txs.length === n + 1, t: t && [t.amount, t.item, String(t.walletId), t.note] };
  });
  ok(/thói quen/.test(s.hint) && s.saved && s.t[0] === 45000 && s.t[1] === 'Ăn trưa' && s.t[2] === '3', '8 gõ "bún chả" + Xong: lưu 45.000 · Ăn trưa · MoMo, gợi ý ghi "(thói quen)"', s);
  ok(errs.length === 0, '9 không lỗi JS', errs);
  await browser.close();
  console.log('✔ Đạt: ' + pass + '   ✘ Lỗi: ' + fail); fails.forEach(f => console.log('  ✗ ' + f)); process.exit(fail ? 1 : 0);
})();
