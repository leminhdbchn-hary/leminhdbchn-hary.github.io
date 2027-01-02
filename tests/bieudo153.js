/* v153: vòng cơ cấu chi chạm bỏ nhóm, Tiền đi đâu, Lịch chi tiêu 12 tuần, Đường số dư, dự tính ngân sách, trượt xác nhận trả nợ (bieudo.js).
   Chạy: node tests/bieudo153.js   (ANH=<thư mục> để chụp màn hình) */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/index.html', ANH = process.env.ANH;
const J = JSON.stringify, NOW = '2026-12-18T10:00:00';
const D = k => { const x = new Date(NOW); x.setDate(x.getDate() + k); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
const txs = []; let id = 1; const add = (k, type, amount, group, item, walletId, x) => txs.push(Object.assign({ id: id++, type, amount, group, item, walletId, date: D(k), time: '12:00' }, x));
for (let k = 0; k < 120; k++) { if (k % 2 === 0) add(-k, 'chi', 200000, 'Ăn uống', 'Ăn trưa', 1); if (k % 6 === 1) add(-k, 'chi', 50000, 'Đi lại', 'Xăng xe', 1); if (k % 30 === 13) add(-k, 'thu', 20000000, 'Lương', 'Lương', 2); }
add(-9, 'chi', 3000000, 'Con cái', 'Học phí', 2); add(-4, 'chi', 700000, 'Trang phục', 'Quần áo', 2); add(-6, 'chi', 300000, 'Sức khỏe', 'Thuốc', 1); add(-7, 'chi', 900000, 'Hiếu hỉ', 'Mừng cưới', 2); add(-5, 'chi', 800000, 'Nhà cửa', 'Sửa nhà', 3);
txs.push({ id: id++, type: 'transfer', amount: 5000000, fromName: 'VCB', toName: 'Tiền mặt', date: D(-3), time: '09:00' });
txs.push({ id: id++, type: 'transfer', amount: 1000000, fromName: 'VCB', toName: 'Thẻ', date: D(-2), time: '09:00' });
txs.push({ id: id++, type: 'family', amount: 400000, dir: 'out', person: 'Vợ', walletId: 1, date: D(-8) });
const SEED = (sk, x) => Object.assign({ tc_skin: sk, tc_cloud_gate_skip: '1', tc_onboarded: '1', tc_swipe_hint: '1', tc_last_backup: String(+new Date(NOW)), tc_year_hide: '2026',
  tc_wallets: J([{ id: 1, name: 'Tiền mặt', type: 'cash', balance: 3000000 }, { id: 2, name: 'VCB', type: 'bank', balance: 60000000, bankCode: 'VCB' }, { id: 3, name: 'Thẻ', type: 'credit', balance: -800000, limit: 2e7 }, { id: 4, name: 'Sổ', type: 'saving', balance: 2e7, rate: 5, termMonths: 6, depositDate: D(-200), maturityDate: D(60) }]),
  tc_budgets: J({ 'Ăn uống': 2500000, 'Đi lại': 1000000, 'Con cái': 4000000 }), tc_txs: J(txs),
  tc_loans: J([{ v: 2, id: 5, name: 'Vay nhà', type: 'consumer', principal: 1e8, rate: 8, termMonths: 24, startDate: '2026-09-20', interestDay: 20, balance: 1e8, paidBefore: 0, status: 'active', autoPay: '', history: [], iPaid: 2 }]) }, x);
let pass = 0; const fails = []; const ok = (c, t, x) => { if (c) pass++; else fails.push(t + (x !== undefined ? ' ' + J(x) : '')); };
(async () => {
  const b = await chromium.launch();
  const open = async (sk, x, w) => { const c = await b.newContext({ viewport: { width: w || 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: ANH ? 2 : 1 }); const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('dialog', d => d.accept());
    await p.clock.install({ time: new Date(NOW) });
    await p.addInitScript(s => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1'); localStorage.clear(); Object.entries(s).forEach(([a, v]) => localStorage.setItem(a, v)); }, SEED(sk, x));
    await p.goto(BASE); await p.waitForTimeout(1500); await p.evaluate(() => closeAppModal()); await p.waitForTimeout(300); return p; };
  const chinh = async () => {
    const p = await open('dem');
    /* 1. vòng cơ cấu */
    let r = await p.evaluate(async () => { showScreen('report'); await new Promise(r => setTimeout(r, 200)); const g = () => ({ c: document.querySelector('.dn-c').innerText.replace(/\s+/g, ' '), leg: [...document.querySelectorAll('#repDonut .leg-tap')].map(x => x.textContent), n: (document.querySelector('#repDonut .donut').style.background.match(/deg/g) || []).length / 2 });
      const a = g(), L = () => [...document.querySelectorAll('#repDonut .leg-tap')]; const T = () => fmtShort(repInRange.filter(t => t.type === 'chi').reduce((s, t) => s + t.amount, 0)), chi = T(); L()[0].click(); const b = g(); await new Promise(r => setTimeout(r, 200)); const b2 = g(); L()[0].click(); const c = g(); L().forEach(x => x.click()); const d = g(); return { a, b, b2, c, d, chi, chi2: T() }; });
    const tong = s => +s.match(/[\d.]{4,}/)[0].replace(/\./g, '');
    ok(r.a.c.includes(r.chi) && r.a.n === r.a.leg.length, '1 tổng giữa vòng = ô Chi', r.a);
    ok(tong(r.a.c) - tong(r.b.c) === 3000000 && r.b.n === r.a.n - 1 && /Đã bỏ 1 nhóm/.test(r.b.c) && /đã bỏ/.test(r.b.leg[0]) && J(r.b) === J(r.b2), '1b bỏ nhóm lớn nhất thì tính lại', r.b);
    ok(J(r.a) === J(r.c), '1c chạm lại thì về như cũ'); ok(r.d.n === 1 && r.chi === r.chi2, '1d luôn giữ ít nhất một nhóm, số trong báo cáo không đổi', r.d);
    /* 2. tiền đi đâu */
    r = await p.evaluate(() => { const e = document.getElementById('repFlow'); return { t: [...e.querySelectorAll('.wf-c')].map(x => x.title), h: [...e.querySelectorAll('.wf-a i')].map(x => [parseFloat(x.style.bottom), parseFloat(x.style.height)]), thu: repInRange.filter(t => t.type === 'thu').reduce((s, t) => s + t.amount, 0), chi: repInRange.filter(t => t.type === 'chi').reduce((s, t) => s + t.amount, 0) }; });
    const so = r.t.map(x => +x.split(': ').pop().replace(/\D/g, ''));
    ok(so[0] === r.thu && so[so.length - 1] === r.thu - r.chi && so.slice(1, -1).reduce((a, v) => a + v, 0) === r.chi && so.length === 7 && /^Nhóm khác/.test(r.t[5]), '2 thu − các nhóm = còn lại', r.t);
    ok(Math.abs(r.h[1][0] + r.h[1][1] - r.h[0][1]) < .2 && Math.abs(r.h[2][0] + r.h[2][1] - r.h[1][0]) < .2, '2b các nấc nối nhau', r.h);
    r = await p.evaluate(() => { document.querySelector('.wf-c[data-g]').click(); return { d: repDetailType, t: document.getElementById('repDetail').innerText.includes('Học phí') }; }); ok(r.d === 'chi' && r.t, '2c bấm nấc mở chi tiết nhóm', r);
    /* 3. lịch chi tiêu */
    r = await p.evaluate(() => { const B = [...document.querySelectorAll('#repHeat .ht button')], x = B.find(b => b.dataset.d === '2026-12-09'); x.click(); return { n: B.length, last: B.map(b => b.dataset.d).sort().pop(), cls: x.className, v: document.getElementById('htV').textContent, d: document.getElementById('htD').textContent, zero: B.find(b => b.dataset.d === '2026-12-17').className }; });
    ok(r.n === 82 && r.last === '2026-12-18' && /m4/.test(r.cls) && /3\.000\.000/.test(r.v) && r.d === 'Thứ 4, 9/12', '3 ô ngày đúng số chi', r);
    r = await p.evaluate(async () => { document.getElementById('htGo').click(); await new Promise(r => setTimeout(r, 250)); return { s: document.querySelector('.screen.active').id, n: histRes.map(t => t.date + t.item), sum: document.getElementById('historySum').innerText, f: document.getElementById('hfFrom').value }; });
    ok(r.s === 'screen-history' && r.n.length && r.n.every(x => x.startsWith('2026-12-09')) && r.f === '2026-12-09', '3b xem giao dịch của ngày', r);
    r = await p.evaluate(async () => { showScreen('report'); navPeriod(-1); navPeriod(-1); await new Promise(r => setTimeout(r, 200)); const a = [...document.querySelectorAll('#repHeat .ht button')].map(b => b.dataset.d).sort().pop(); navPeriod(1); navPeriod(1); return a; }); ok(r === '2026-10-31', '3c xem tháng cũ thì lịch kết thúc ở tháng đó', r);
    /* 4. đường số dư: so với tính lại bằng hàm hoàn số dư của app */
    r = await p.evaluate(() => { showScreen('accounts'); const S = balSeries(90), keep = wallets, o = []; for (const k of [0, 10, 40, 75, 90]) { const d = S[k].d; wallets = JSON.parse(JSON.stringify(keep)); txs.filter(t => t.date > d).forEach(t => reverseTxBalance(t)); o.push([d, S[k].v, wallets.filter(w => w.type !== 'credit').reduce((s, w) => s + w.balance, 0)]); wallets = keep; } return { o, cuoi: S[90].v, tt: document.getElementById('walletTotal').textContent, v: document.getElementById('sdV').textContent }; });
    ok(r.o.every(x => x[1] === x[2]), '4 số dư từng ngày khớp cách tính của app', r.o); ok(r.tt.includes(r.v), '4b điểm cuối = tổng số dư các ví', [r.tt, r.v]);
    await p.waitForTimeout(600); const g = await p.evaluate(() => { const e = document.getElementById('sdG'); const q = e.getBoundingClientRect(); return [q.left, q.top + q.height / 2, q.width]; });
    await p.mouse.move(g[0] + g[2] * .5, g[1]); await p.mouse.down(); r = await p.evaluate(() => [document.getElementById('sdD').textContent, document.getElementById('sdV').textContent, fmtShort(balSeries(90)[45].v)]); ok(/3\/11|4\/11/.test(r[0]) && r[1] === r[2], '4c rê tới giữa', r);
    if (ANH) await p.screenshot({ path: ANH + '/so-du.png' });
    await p.mouse.up(); await p.mouse.move(5, 5);
    r = await p.evaluate(() => { document.querySelector('.sd-k [data-k="30"]').click(); const n = document.getElementById('sdG').getAttribute('aria-valuemax'); toggleHideBal(); const h = document.getElementById('accTrend').innerText; toggleHideBal(); return { n, h }; }); ok(r.n === '30' && /\*{6}/.test(r.h) && !/\d\.\d{3}/.test(r.h), '4d đổi khoảng, ẩn số dư thì che số', r);
    /* 5. ngân sách */
    r = await p.evaluate(() => { showScreen('budget'); const c = n => { const x = [...document.querySelectorAll('.bd-card')].find(x => x.querySelector('.bd-n').textContent === n); return { f: (x.querySelector('.bd-fc') || {}).textContent, o: !!x.querySelector('.bd-fc.over') }; }; return { a: c('Ăn uống'), b: c('Đi lại'), c: c('Con cái'), F: budForecast('Ăn uống') }; });
    /* ăn uống: 9 bữa × 200k = 1,8tr trong 18 ngày → 100k/ngày → 3,1tr; vượt 2,5tr từ ngày 26 (ngày 25 vừa đủ) */
    ok(r.F.sp === 1800000 && Math.round(r.F.du) === 3100000 && r.F.het === 26 && r.a.o && /26\/12/.test(r.a.f) && /600\.000/.test(r.a.f), '5 dự tính vượt, ngày hết tiền', r);
    ok(r.b.f && !r.b.o, '5b nhóm trong mức', r.b); ok(!r.c.f, '5c học phí một lần không bị nhân lên', r.c);
    r = await p.evaluate(() => { recurring.push({ id: 9, type: 'chi', name: 'Học thêm', amount: 1500000, group: 'Con cái', day: 25, lastLoggedYm: '2026-11' }); const a = budForecast('Con cái'); recurring[0].lastLoggedYm = '2026-12'; const b = budForecast('Con cái'); recurring.pop(); return [a && a.du, a && a.het, b]; }); ok(r[0] === 4500000 && r[1] === 25 && r[2] === null, '5d cộng khoản định kỳ chưa ghi', r);
    /* 6. trượt xác nhận */
    const mo = () => p.evaluate(() => { showScreen('loans'); openLoanDuePay(5, loanSchedule(loans[0])[2].due); document.getElementById('ldpW').value = '2'; document.getElementById('ldpW').dispatchEvent(new Event('change')); return [document.querySelector('.sl-t').textContent, num('ldpP') + num('ldpI'), wallets[1].balance, loans[0].history.length]; });
    const keo = async f => { const q = await p.evaluate(() => { const a = document.querySelector('.sl').getBoundingClientRect(), n = document.querySelector('.sl-n').getBoundingClientRect(); return [n.x + 25, n.y + 25, a.width - 58]; }); await p.mouse.move(q[0], q[1]); await p.mouse.down(); await p.mouse.move(q[0] + q[2] * f / 2, q[1]); await p.mouse.move(q[0] + q[2] * f, q[1]); if (ANH && f < 1) await p.screenshot({ path: ANH + '/truot.png' }); await p.mouse.up(); await p.waitForTimeout(200); await p.waitForFunction(() => !document.querySelector('.sl.xong') || !document.getElementById('appModal').classList.contains('show')); await p.waitForTimeout(400); };
    const st = () => p.evaluate(() => [document.getElementById('appModal').classList.contains('show'), wallets[1].balance, loans[0].history.length, (document.querySelector('.sl') || {}).className]);
    r = await mo(); ok(r[0] === 'Trượt để trả ' + r[1].toLocaleString('vi-VN') && r[1] > 0, '6 chữ trên thanh đúng số tiền', r); const b0 = r[2], t0 = r[1];
    await keo(.5); r = await st(); ok(r[0] && r[1] === b0 && r[2] === 0 && r[3] === 'sl', '6b thả giữa chừng không ghi gì', r);
    await p.evaluate(() => { ['ldpP', 'ldpI'].forEach(i => { const e = document.getElementById(i); e.dataset.cu = e.value; e.value = ''; }); }); await keo(1); await p.waitForFunction(() => document.querySelector('.sl').className === 'sl'); await p.waitForTimeout(500); r = await st(); ok(r[0] && r[1] === b0 && r[2] === 0 && r[3] === 'sl', '6c thiếu số tiền thì thanh bật về', r);
    await p.evaluate(() => ['ldpP', 'ldpI'].forEach(i => { const e = document.getElementById(i); e.value = e.dataset.cu; })); await keo(1); r = await st(); ok(!r[0] && r[1] === b0 - t0 && r[2] === 1, '6d trượt hết thì ghi đúng một lần', r);
    r = await p.evaluate(async () => { loans[0].history = []; loans[0].iPaid = 2; openLoanDuePay(5, loanSchedule(loans[0])[2].due); document.getElementById('ldpW').value = '__mark'; document.getElementById('ldpW').dispatchEvent(new Event('change')); const t = document.querySelector('.sl-t').textContent; document.querySelector('.sl-n').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); await new Promise(r => setTimeout(r, 600)); return [t, loans[0].history.length]; }); ok(/đánh dấu/.test(r[0]) && r[1] === 1, '6e bàn phím, chỉ đánh dấu', r);
    ok(!p.errs.length, 'không lỗi JS', p.errs); await p.context().close();
  };
  const bien = async () => { /* sổ trống; chi nhiều hơn thu; tên nhóm có ký tự lạ */
    let p = await open('gold', { tc_txs: '[]', tc_budgets: '{}', tc_loans: '[]' });
    let r = await p.evaluate(() => { showScreen('report'); showScreen('budget'); showScreen('accounts'); return ['repFlow', 'repHeat', 'accTrend'].map(i => document.getElementById(i).style.display); }); ok(r.every(x => x === 'none') && !p.errs.length, '7 sổ trống thì ẩn', [r, p.errs]); await p.context().close();
    p = await open('ngoc', { tc_txs: J([{ id: 1, type: 'thu', amount: 1e6, group: 'Lương', item: 'Lương', walletId: 1, date: D(-3) }, { id: 2, type: 'chi', amount: 3e6, group: '<b>"x\'</b>', item: 'y', walletId: 1, date: D(-2) }]) });
    r = await p.evaluate(async () => { showScreen('report'); await new Promise(r => setTimeout(r, 200)); const e = document.getElementById('repFlow'); return { t: e.innerText, c: [...e.querySelectorAll('.wf-a i')].map(x => x.className + parseFloat(x.style.bottom)), g: document.querySelector('#repDonut .leg-tap span').textContent }; });
    ok(/Thiếu/.test(r.t) && /−2tr/.test(r.t) && r.c[2] === 'wf-am0' && r.g === '<b>"x\'</b>' && !p.errs.length, '7b chi quá thu, tên lạ', [r, p.errs]); await p.context().close(); };
  const giao = async sk => { /* mọi giao diện: không tràn ngang, chữ đủ rõ */
    for (const w of [320, 390]) { const p = await open(sk, {}, w); const r = await p.evaluate(async () => { const out = []; for (const s of ['report', 'accounts', 'budget']) { showScreen(s); await new Promise(r => setTimeout(r, 350)); if (document.documentElement.scrollWidth > innerWidth + 1) out.push(s); [...document.querySelectorAll('#repFlow b,#repHeat,#accTrend .sd-v,.dn-c b')].filter(e => e.offsetWidth).forEach(e => { const q = e.getBoundingClientRect(); if (q.left < 0 || q.right > innerWidth) out.push(e.textContent.slice(0, 20)); }); } return out; }); ok(!r.length && !p.errs.length, '8 ' + sk + ' ' + w + 'px không tràn', [r, p.errs]);
      if (ANH && w === 390) for (const [s, y] of [['report', 250], ['report', 760], ['accounts', 0], ['budget', 0]]) { await p.evaluate(([s, y]) => { showScreen(s); scrollTo(0, y); }, [s, y]); await p.waitForTimeout(500); await p.screenshot({ path: ANH + '/' + sk + '-' + s + y + '.png' }); }
      await p.context().close(); } };
  await Promise.all([chinh(), bien(), ...['gold', 'sky', 'red', 'mono', 'apple', 'dem', 'ngoc'].map(giao)]);
  console.log((fails.length ? fails.map(f => '✘ ' + f).join('\n') + '\n' : '') + '✔ Đạt: ' + pass + '   ✘ Lỗi: ' + fails.length);
  await b.close(); process.exit(fails.length ? 1 : 0);
})();
