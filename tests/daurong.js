/* Kiểm thử v137, v139 (câu hỏi tiếng Anh, 10 trận có ngọc): trận đấu mỗi ngày, đá ấp, bụi sao, báo ngọc khi ghi sổ, thẻ Tổng quan. Chạy: node tests/daurong.js (cần máy chủ 8765) */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/index.html';
let pass = 0, fail = 0; const fails = [];
function ok(c, n, x) { if (c) pass++; else { fail++; fails.push(n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 600) : '')); } }
const GIEO = rong => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1'); localStorage.clear(); ['tc_cloud_gate_skip', 'tc_onboarded', 'tc_swipe_hint', 'tc_owner'].forEach(k => localStorage.setItem(k, '1')); localStorage.setItem('tc_last_backup', String(Date.now()));
  localStorage.setItem('tc_wallets', JSON.stringify([{ id: 1, name: 'Tiền mặt', type: 'cash', balance: 9000000 }]));
  localStorage.setItem('tc_txs', JSON.stringify([{ id: 1, type: 'chi', amount: 50000, group: 'Ăn uống', item: 'Cafe', icon: 'e:☕', walletId: 1, date: '2026-11-20', time: '08:00', note: '' }]));
  localStorage.setItem('tc_rong', JSON.stringify(rong)); };
(async () => {
  const browser = await chromium.launch(), errs = [], bad = [];
  const mo = async (rong, ngay = '2026-12-16') => { const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await ctx.newPage(); await ctx.clock.install({ time: new Date(ngay + 'T14:00:00') });
    p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (r.url().startsWith('http://localhost') && r.status() >= 400) bad.push(r.url()); });
    await p.addInitScript(GIEO, rong); await p.goto(BASE); await p.waitForTimeout(1500); return p; };
  const tt = p => p.evaluate(() => Rong.trangThai()), ngoc = p => p.evaluate(() => Rong.ngoc());
  const ghi = (p, o) => p.evaluate(o => { o.forEach((x, i) => txs.unshift(Object.assign({ id: Date.now() + i + Math.floor(Math.random() * 1e6), type: 'chi', amount: 20000, group: 'Ăn uống', item: 'Cafe', walletId: 1, date: todayStr(), time: '09:00', note: '' }, x))); saveAll(); }, o);
  const sang = async (p, ngay) => { await p.evaluate(() => {}); await p.clock.setSystemTime(new Date(ngay + 'T14:00:00')); await p.evaluate(() => renderHome()); };

  const ANH = process.env.ANH, chup = async (p, n) => { if (ANH) await p.screenshot({ path: ANH + '/' + n + '.png' }); };
  const RONG = (o = {}) => Object.assign({ v: 2, rong: [{ m: 0, d: 90 }, { m: 4, d: 250 }, { m: 1, d: 3 }, { m: 2, d: 90 }, { m: 3, d: 500 }, { m: 5, d: 30 }], ngay: { d: '' }, qua: { n: 3, moc: '2026-12-15' } }, o);
  const TL = { m: 1700000000001, g: 0, bm: [0, 3], sungL: 'nai', canhL: 'doi', tuS: -1, tuC: -1, tuK: 0, kieu: 0, mau: { than: '#c86432', sang: '#ffe0b0', lua: '#d02020', ngon: '#ffb040' }, no: '2026-12-18', pk: {} };

  const luat = async () => {   /* luật thuần, không cần 3D */
    const p = await mo(RONG());
    const k = await p.evaluate(async () => { const d = await import('./rong3d/dau.js'), g = await import('./rong3d/giong.js'), o = {}, h = [0, 1, 2];
      const s = await (await fetch('nuoirong.js')).text(), th = Function('return ' + s.split('const THUONG=')[1].split(',thuMay')[0])();
      o.khop = JSON.stringify(th) === JSON.stringify(d.QUAI.map(q => q.thuong)); o.thu = ['2026-12-14', '2026-12-20'].map(x => d.quaiNgay(x)).join() === '0,6' && d.quaiNgay('2026-12-20', 1) === 0;
      o.khac = h.every(a => h.filter(b => d.khac(a, b)).length === 1 && !d.khac(a, a));
      o.he = g.GIONG.every(x => { const l = d.heDau(x.goc); return l.length > 0 && l.every(y => d.HE_DAU[y]); });
      /* chơi hợp lý: thấy sắp đánh mạnh thì thủ, đủ năng lượng thì tung tài */
      const choi = (suc, he, q, th) => { let w = 0; for (let i = 0; i < 600; i++) { const t = d.vaoTran(suc, he, q, th); let n = 0; while (!t.xong && n++ < 60) d.danh(t, Math.random() > .7 ? { k: 'hut' } : d.sapDanh(t) === 'manh' ? { k: 'thu' } : t.nl >= d.CAN ? { k: 'tai' } : { k: 'don', he: he[0] }, Math.random); if (t.xong > 0) w++; } return w / 300; };
      o.yeu = [0, 1, 2, 3, 4, 5].map(q => choi({ ghi: 0, chi: 0, tk: 0 }, [(d.QUAI[q].he + 2) % 3], q, 0)); o.manh = choi({ ghi: 5, chi: 5, tk: 5 }, [3], 6, 40); o.kem = choi({ ghi: 0, chi: 0, tk: 0 }, [3], 6, 40);
      const t = d.vaoTran({ ghi: 0, chi: 0, tk: 0 }, [0], 0), v = d.danh(t, { k: 'hut' }, () => .5); o.hut = t.mauQ === t.mauQMax && t.nl === 1 && t.mau < t.mauMax && v[0].k === 'hut';
      return o; });
    ok(k.khop && k.thu, '1 quái theo thứ, thưởng khớp giữa hai tệp', k); ok(k.hut, '2b trả lời sai thì quái không mất máu, quái vẫn đánh'); ok(k.khac && k.he, '2 vòng khắc hệ kín, giống nào cũng có hệ', k);
    ok(k.yeu.every(x => x > .6), '3 chưa có sức mạnh, đúng 7 trên 10 câu vẫn hay thắng', k.yeu); ok(k.manh > .8 && k.manh > k.kem, '4 chăm sổ thì thắng cả quái Chủ nhật cấp cao', [k.manh, k.kem]);
    /* bụi sao: tổng vẫn 1, giống hiếm tăng */
    const b = await p.evaluate(async () => { const g = await import('./rong3d/giong.js'), l = [0, 1, 2, 3, 4, 5, 6].map(m => ({ m, goc: g.gocCua ? g.gocCua({ m }) : [m] })); let kq = [];
      for (const x of l) for (const y of l) if (x.m < y.m) { let a, c; try { a = g.tiLe(x, y, new Set(), 0); c = g.tiLe(x, y, new Set(), 0, true); } catch (e) { return String(e); } const T = t => t.reduce((s, q) => s + q[1], 0), H = t => t.filter(q => g.GIONG[q[0]].bac).reduce((s, q) => s + q[1], 0); kq.push([T(c), H(a), H(c)]); } return kq; });
    ok(Array.isArray(b) && b.every(([t, a, c]) => Math.abs(t - 1) < 1e-6 && (a === 0 || a > .999 || c > a)), '5 bụi sao tăng cơ hội giống hiếm, tổng vẫn 100%', b);
    /* trạng thái: thắng một lần mỗi ngày, đồ tính ra, gộp hai máy */
    const g = await p.evaluate(TL => { const a = buildCloudPayload(), x = JSON.parse(JSON.stringify(a)), y = JSON.parse(JSON.stringify(a));
      x.rong.tran = ['2026-12-14', '2026-12-15', '2026-12-14', 'hỏng']; x.rong.trungLai = [Object.assign({}, TL, { da: 1, no: '2026-12-17' })]; y.rong.tran = ['2026-12-13', '2026-12-15']; y.rong.trungLai = [Object.assign({}, TL, { bs: 1 })];
      applyCloudPayload(x); applyCloudPayload(y); applyCloudPayload(x); const c = JSON.parse(JSON.stringify(a)); delete c.rong.tran; applyCloudPayload(c); return Rong.trangThai(); }, TL);
    ok(g.tran.join() === '2026-12-13,2026-12-14,2026-12-15' && g.trungLai.length === 1 && g.trungLai[0].da === 1 && g.trungLai[0].bs === 1 && g.trungLai[0].no === '2026-12-17', '6 gộp hai máy: ngày thắng hợp lại, đồ đã dùng không quay lại', [g.tran, g.trungLai]);
    /* báo ngọc khi ghi sổ, dòng tóm tắt ở thẻ */
    await p.evaluate(() => showScreen('home')); const t1 = await p.innerText('#nrHomeNg'); ok(/Trứng nở ngày mai/.test(t1) && /đủ để lai/.test(t1) && /Còn 10 trận có ngọc/.test(t1), '7 thẻ Tổng quan nói trứng, ngọc, trận đấu', t1);
    await ghi(p, [{}]); await p.waitForTimeout(300); await p.clock.runFor(500); ok(await p.isVisible('#nrChip') && /\+3 ngọc rồng/.test(await p.innerText('#nrChip')), '8 ghi khoản đầu tiên báo +3 ngọc', await p.innerText('#nrChip').catch(() => 0)); await chup(p, 'chip');
    await p.clock.runFor(4500); await p.waitForSelector('#nrChip', { state: 'hidden', timeout: 5000 }).catch(() => 0); ok(!await p.isVisible('#nrChip'), '9 báo ngọc tự ẩn');
    await ghi(p, [{}]); await ghi(p, [{}]); await p.clock.runFor(5000); await p.waitForTimeout(400); await ghi(p, [{}]); await p.clock.runFor(200); await p.waitForTimeout(200); ok(!await p.isVisible('#nrChip'), '10 hết ngọc trong ngày thì không báo nữa');
    /* người khác không thấy gì */
    const q = await browser.newContext({ serviceWorkers: 'block' }), n = await q.newPage(), tai = []; n.on('request', r => { if (/rong3d/.test(r.url())) tai.push(r.url()); });
    await n.addInitScript(r => { localStorage.clear(); ['tc_cloud_gate_skip', 'tc_onboarded'].forEach(k => localStorage.setItem(k, '1')); localStorage.setItem('tc_wallets', JSON.stringify([{ id: 1, name: 'Tiền mặt', type: 'cash', balance: 9e6 }])); }, 0); await n.goto(BASE); await n.waitForTimeout(1200); await ghi(n, [{}]); await n.waitForTimeout(300);
    ok(!await n.$('#nrChip') && !await n.$('#nrHome') && !tai.length, '11 người khác ghi sổ không thấy ngọc hay rồng');
  };

  const tran = async () => {   /* trận thật trong app, thứ Tư 16/12: Trà sữa */
    const p = await mo(RONG({ trungLai: [TL], tran: [] })); const buoc = n => p.evaluate(async n => { for (let i = 0; i < n && window.__rong; i++) { for (let j = 0; j < 15; j++) __rong.step(1 / 30); await Promise.resolve(); } }, n);
    await p.evaluate(() => { budgets['Ăn uống'] = 5e6; showScreen('rong'); }); await p.waitForFunction(() => window.__rong, null, { timeout: 40000, polling: 100 }); await p.clock.runFor(500);
    await p.click('#screen-rong [data-t="dau"]'); await p.waitForTimeout(400); const v = await p.innerText('#nrTran') + await p.innerText('#nrSuc');
    ok(/đã thắng 0\/10 trận/.test(v) && /0\/504 từ/.test(v) && /Lợi/.test(v) && /7 ngày qua ghi/.test(v) && /ngân sách/.test(v), '20 mục Đấu có quái, hệ lợi, sức mạnh kèm lý do', v); if (ANH) await p.screenshot({ path: ANH + '/dau.png', fullPage: true });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#nrTran img')].every(i => i.loading === 'lazy' || i.naturalWidth > 0)), '21 không tràn ngang, có ảnh quái');
    const hong = [], tra = (p, dung) => p.evaluate(dung => { const c = __lop.cau, q = s => document.querySelector('#nrTran ' + s), bam = e => { if (!e || e.disabled) return false; e.click(); return true; };   /* trả lời qua giao diện thật, ở mọi kiểu câu */
        if (c.kieu === 'go') { const o = q('#nrGo'); o.value = dung ? c.t.en : 'zzz'; o.dispatchEvent(new Event('input', { bubbles: true })); return bam(q('.nr-go button')); }
        if (c.kieu === 'xep') { const s = []; (dung ? c.b.manh : c.b.manh.slice().reverse()).forEach(m => { const i = c.manh.findIndex((x, j) => x === m && !s.includes(j)); s.push(i); bam(q('[data-them="' + i + '"]')); }); return bam(q('[data-kt]')); }
        const d = c.kieu === 'sua' ? c.b.vt : c.dung, n = (c.lua || c.tu).length; return bam(q('[data-a="' + (dung ? d : (d + 1) % n) + '"]')); }, dung);
    const danhXong = async (chup_) => { for (let i = 0; i < 80 && await p.evaluate(() => !document.querySelector('#nrTran [data-a]:not(:disabled),#nrTran [data-them],#nrGo:not(:disabled),[data-tiep]') && __rong.dangDau); i++) { await buoc(1); if (chup_ && i === 2) await chup(p, chup_); await p.clock.runFor(120); } };
    await p.click('#nrTran [data-vao]'); for (let i = 0; i < 60 && !await p.$('#nrTran [data-a]:not(:disabled),#nrTran [data-them],#nrGo:not(:disabled)'); i++) { await buoc(2); await p.clock.runFor(200); await p.waitForTimeout(30); }
    ok(await p.isVisible('#nrVs') && await p.isHidden('#screen-rong .nr-tab') && await p.evaluate(() => __rong.dangDau), '22 vào trận: có thanh máu, ẩn các mục khác'); ok(await p.isHidden('.tabbar'), '22a đang đấu thì thanh dưới nhường chỗ'); await chup(p, 'vao');
    ok(await p.evaluate(() => !!__lop.cau && !__lop.cau.xong) && await p.locator('.nr-don [aria-pressed=true]').count() === 1 && /Đòn/.test(await p.innerText('.nr-don [aria-pressed=true]')), '22b có câu hỏi, chọn sẵn một chiêu');
    { const m0 = await p.innerText('#nrVs div:nth-child(2) small'); await tra(p, false); await danhXong(); ok(await p.innerText('#nrVs div:nth-child(2) small') === m0 && await p.isVisible('[data-tiep]') && /Chưa đúng/.test(await p.innerText('.nr-giai')) && await p.evaluate(() => __lop.cau.ok === false), '22c trả lời sai thì quái không mất máu, hiện đáp án đúng'); await chup(p, 'sai'); await p.click('[data-tiep]'); }
    ok(await p.isDisabled('.nr-don [data-d="tai"]') && /Năng lượng 1\/3/.test(await p.innerText('.nr-don [data-d="tai"]')), '23 tài riêng cần đủ năng lượng');
    const bo = await p.evaluate(() => { const nut = () => document.querySelector('[data-bo]'); nut().click(); const con = __rong.dangDau, chu = nut().innerText; nut().click(); return con && /Bấm lại/.test(chu); }); ok(bo, '23b bỏ trận phải bấm hai lần'); await p.clock.runFor(300); ok(!await p.evaluate(() => __rong.dangDau) && !await p.$('#nrVs') && !(await tt(p)).tran.length && await p.isVisible('#nrTran [data-vao]'), '24 bỏ trận không mất gì, đánh lại được'); await buoc(10);
    await p.evaluate(() => { Math.random = () => .5; }); await p.click('#nrTran [data-vao]'); for (let i = 0; i < 60 && !await p.$('#nrTran [data-a]:not(:disabled),#nrTran [data-them],#nrGo:not(:disabled)'); i++) { await buoc(2); await p.clock.runFor(200); await p.waitForTimeout(30); }
    const n0 = await ngoc(p); let n = 0; while (n++ < 25 && !(await tt(p)).tran.length && await p.evaluate(() => __rong.dangDau)) { if (await p.$('[data-tiep]')) await p.click('[data-tiep]'); const y = await p.innerText('.nr-y'), d = /đòn mạnh/.test(y) ? 'thu' : await p.isEnabled('.nr-don [data-d="tai"]') ? 'tai' : 'don'; await p.click('.nr-don [data-d="' + d + '"]'); await chup(p, 'hoi' + n); const kq = await tra(p, true); if (!kq) { hong.push(n); break; } await danhXong(ANH && 'luot' + n + d); if (n === 1) { ok(await p.evaluate(() => __lop.cau.ok && !!document.querySelector('[data-tiep]')) && /Đúng rồi/.test(await p.innerText('.nr-giai')), '24b trả lời đúng cũng dừng lại để đọc lời giải'); await chup(p, 'dung'); } await p.waitForTimeout(20); }
    for (let i = 0; i < 40 && await p.evaluate(() => __rong.dangDau); i++) { await buoc(2); await p.clock.runFor(200); await p.waitForTimeout(20); if (i === 3) await chup(p, 'thang'); } await p.waitForTimeout(200);
    const s = await tt(p); ok(s.tran.join() === '2026-12-16' && s.dt['2026-12-16'] === 1 && await ngoc(p) === n0 + 1 && Object.keys(s.av).length > 0 && await p.isVisible('[data-vao]') && /Thắng rồi[^]*1 ngọc và 1 đá ấp[^]*Vừa học[^]*1\/10/.test(await p.innerText('#nrTran')) && /Đá ấp: 1/.test(await p.innerText('#nrSuc')), '25 thắng: ghi ngày, được 1 ngọc và đá ấp, có trận tiếp theo', [n, s.tran, await p.innerText('#nrTran')]); if (ANH) await p.screenshot({ path: ANH + '/xong.png', fullPage: true });
    ok(await p.isVisible('.tabbar'), '25a hết trận thanh dưới hiện lại'); ok(!hong.length, '25b câu nào cũng có đúng một đáp án', hong); ok(await p.isVisible('#screen-rong .nr-tab') && !await p.$('#nrVs'), '26 hết trận trả lại màn bình thường'); await buoc(10);
    await p.click('#screen-rong [data-t="lai"]'); await p.click('[data-da]'); const s2 = await tt(p); ok(s2.trungLai[0].no === '2026-12-17' && s2.trungLai[0].da === 1 && !await p.$('[data-da]'), '27 dùng đá ấp: trứng nở sớm một ngày, một lần', s2.trungLai);
    /* hôm sau thắng được bụi sao rồi rắc khi lai */
    await p.evaluate(() => { const a = buildCloudPayload(); a.rong.tran.push('2026-12-15'); applyCloudPayload(a); }); await p.evaluate(() => { showScreen('home'); showScreen('rong'); }); await p.click('#screen-rong [data-t="lai"]'); await p.click('#nrLai [data-m="0"]'); await p.click('#nrLai [data-m="3"]'); await p.waitForTimeout(200);
    const t0 = await p.innerText('#nrLai'); await p.click('[data-bui]'); const t1 = await p.innerText('#nrLai'); ok(await p.getAttribute('[data-bui]', 'aria-pressed') === 'true' && t0 !== t1, '28 rắc bụi sao đổi tỉ lệ hiện ra'); if (ANH) await p.screenshot({ path: ANH + '/bui.png', fullPage: true });
    await p.click('#nrLai [data-lai]'); await p.waitForFunction(() => Rong.trangThai().trungLai.length === 2, null, { timeout: 20000, polling: 100 }).catch(() => 0); const s3 = await tt(p); ok(s3.trungLai.some(t => t.bs === 1), '29 lai xong thì bụi sao đã dùng', s3.trungLai);
    /* rời màn giữa trận */
    await p.clock.setSystemTime(new Date('2026-12-17T14:00:00')); for (let i = 0; i < 60 && await p.evaluate(() => __rong.dangNo); i++) { await buoc(4); await p.clock.runFor(450); } await p.evaluate(() => { showScreen('home'); showScreen('rong'); }); await p.clock.runFor(500); await p.click('#screen-rong [data-t="dau"]'); await p.click('#nrTran [data-vao]'); for (let i = 0; i < 60 && !await p.$('#nrTran [data-a]:not(:disabled),#nrTran [data-them],#nrGo:not(:disabled)'); i++) { await buoc(2); await p.clock.runFor(200); await p.waitForTimeout(30); }
    await p.evaluate(() => showScreen('home')); await p.clock.runFor(60000); await p.waitForTimeout(300); await p.evaluate(() => showScreen('rong')); await p.waitForFunction(() => window.__rong && !__rong.dangDau, null, { timeout: 40000, polling: 100 }).catch(() => 0); await p.waitForTimeout(300);
    ok(await p.isVisible('#screen-rong .nr-tab') && !await p.$('#nrVs') && !(await tt(p)).tran.includes('2026-12-17'), '30 rời màn giữa trận thì quay lại vẫn dùng bình thường');
  };
  const nhom = process.argv[2]; await Promise.all([['luat', luat], ['tran', tran]].filter(x => !nhom || x[0] === nhom).map(async ([t, f]) => { try { await f(); } catch (e) { ok(false, t + ' dừng giữa chừng: ' + e.message.slice(0, 700)); } }));
  ok(!errs.length, '90 không có lỗi trang', errs); ok(!bad.length, '91 không thiếu tệp', bad);
  await browser.close(); console.log(`Đạt ${pass}, hỏng ${fail}`); fails.forEach(f => console.log('✗ ' + f)); process.exit(fail ? 1 : 0);
})();
