/* Kiểm thử v138: nhiệm vụ tuần theo tiền thật, gợi ý cặp lai. Chạy: node tests/nhiemvu.js (cần máy chủ 8765) */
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

  const ANH = process.env.ANH;
  /* 28 ngày trước thứ Hai 14/12, ngày nào cũng ăn 50k; thêm một khoản lớn và một lần trả nợ không được tính */
  const lichSu = p => p.evaluate(() => { let id = 5000; for (let i = 1; i <= 28; i++) { const d = new Date(2026, 11, 14 - i, 12), s = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); txs.push({ id: id++, type: 'chi', amount: 50000, group: 'Ăn uống', item: 'Cafe', walletId: 1, date: s, time: '08:00', note: '' }); }
    txs.push({ id: id++, type: 'chi', amount: 5e6, group: 'Ăn uống', item: 'Cafe', walletId: 1, date: '2026-12-01', time: '08:00', note: '' }); const x = JSON.parse(localStorage.tc_rong); delete x.nv; return x; });
  const nv = async (p, k = '2026-12-14') => (await tt(p)).nv[k], thu = p => p.evaluate(() => Rong.trangThai());
  const nhiemVu = async () => {
    const p = await mo({ v: 2, rong: [{ m: 0, d: 30 }, { m: 4, d: 90 }], ngay: { d: '' }, qua: { n: 9, moc: '2027-01-30' } }, '2026-12-13'); await lichSu(p); await p.evaluate(() => saveAll()); await sang(p, '2026-12-14');
    let v = await nv(p); ok(v && v.g === 'Ăn uống' && v.h === 330000 && v.l === 30000 && v.x === 0, '1 đầu tuần ra ba nhiệm vụ theo sổ 4 tuần trước', v);
    const n0 = await ngoc(p); await ghi(p, [{ amount: 20000 }]); await sang(p, '2026-12-15'); await ghi(p, [{ amount: 90000 }]); await sang(p, '2026-12-16'); v = await nv(p); ok(v.x === 0, '2 mới một ngày tiêu ít thì chưa xong', v);
    await ghi(p, [{ amount: 30000 }, { amount: 3e6, group: 'Trả nợ', item: 'Trả nợ' }]); v = await nv(p); ok(v.x === 0, '3 ngày hôm nay chưa qua nên chưa tính', v); const n1 = await ngoc(p); await sang(p, '2026-12-17'); v = await nv(p); ok(v.x === 4 && await ngoc(p) === n1 + 3 + 2, '4 đủ hai ngày tiêu ít: +2 ngọc, khoản lớn và trả nợ không tính', [v, n1, await ngoc(p)]);
    ok(await p.isVisible('#nrChip') && /nhiệm vụ tuần/.test(await p.innerText('#nrChip')), '5 báo xong nhiệm vụ tuần');
    await ghi(p, [{ amount: 60000 }]); await sang(p, '2026-12-18'); await ghi(p, [{ amount: 60000 }]); v = await nv(p); ok(v.x === 6, '6 ghi đủ 5 ngày', v);
    await sang(p, '2026-12-20'); v = await nv(p); ok(v.x === 6, '7 Chủ nhật chưa xét mức chi của tuần', v);
    const tu0 = (await tt(p)).tu.length; await sang(p, '2026-12-21'); const t = await tt(p); ok(t.nv['2026-12-14'].x === 15 && t.tu.length === tu0 + 1, '8 hết tuần giữ được mức: xong cả ba, thêm một phụ kiện', [t.nv, t.tu]); ok(t.nv['2026-12-21'] && t.nv['2026-12-21'].x === 0, '9 tuần mới có nhiệm vụ mới');
    const n2 = await ngoc(p); await p.evaluate(() => { for (let i = 0; i < 5; i++) { renderHome(); saveAll(); } }); ok(await ngoc(p) === n2 && (await tt(p)).tu.length === tu0 + 1, '10 vẽ lại nhiều lần không thưởng thêm');
    /* vượt mức */
    for (const d of ['21', '22', '23', '24']) { await sang(p, '2026-12-' + d); await ghi(p, [{ amount: 9e5 }]); } await sang(p, '2026-12-28'); v = await nv(p, '2026-12-21'); ok(!(v.x & 1), '11 vượt mức thì không được, cũng không bị trừ', v);
    /* ngân sách của người dùng được ưu tiên */
    const b = await p.evaluate(() => { budgets['Ăn uống'] = 1240000; const x = buildCloudPayload(); return x.rong.nv; }); await sang(p, '2027-01-04'); v = await nv(p, '2027-01-04'); ok(v.h === 280000, '12 có ngân sách thì chia theo tuần', v);
    /* gộp hai máy */
    const g = await p.evaluate(() => { const a = buildCloudPayload(), b = JSON.parse(JSON.stringify(a)), c = JSON.parse(JSON.stringify(a)); b.rong.nv['2027-01-04'] = { g: 'A', h: 10000, l: 20000, x: 2 }; c.rong.nv['2027-01-04'] = { g: 'B', h: 10000, l: 20000, x: 4 }; b.rong.nv.hong = { g: '<b>' }; applyCloudPayload(b); applyCloudPayload(c); const r = Rong.trangThai().nv; delete a.rong.nv; applyCloudPayload(a); return [r, Rong.trangThai().nv]; });
    ok(g[0]['2027-01-04'].g === 'A' && g[0]['2027-01-04'].x === 6 && !g[0].hong && JSON.stringify(g[0]) === JSON.stringify(g[1]), '13 gộp hai máy: cờ hợp lại, bản cũ không làm mất', g);
  };
  const goiY = async () => {
    const p = await mo({ v: 2, rong: [{ m: 0, d: 90 }, { m: 4, d: 250 }, { m: 3, d: 30 }, { m: 1, d: 3 }], ngay: { d: '' }, qua: { n: 0, moc: '' } }); await lichSu(p); await p.evaluate(() => { const x = JSON.parse(localStorage.tc_rong); delete x.nv; localStorage.tc_rong = JSON.stringify(x); localStorage.setItem('tc_txs', JSON.stringify(txs)); }); await p.reload(); await p.waitForTimeout(1500);
    await p.evaluate(() => showScreen('rong')); await p.waitForFunction(() => window.__rong, null, { timeout: 40000, polling: 100 }); await p.clock.runFor(500);
    const c = await p.innerText('#nrNv'); ok(/Giữ Ăn uống dưới/.test(c) && /Ghi sổ 5 ngày/.test(c) && /2 ngày chi không quá/.test(c), '20 thẻ nhiệm vụ tuần ở màn rồng', c); if (ANH) { await p.evaluate(() => document.querySelector('#nrNv').scrollIntoView({ block: 'center' })); await p.screenshot({ path: ANH + '/nv.png' }); }
    await p.click('#screen-rong [data-t="st"]'); await p.waitForTimeout(300); ok(/Nên thử tiếp/.test(await p.innerText('#nrSt')) && !/Đào/.test(await p.innerText('#nrSt .nr-goi')), '21 gợi ý chung chỉ dùng bé đủ tuổi', await p.innerText('#nrSt .nr-goi'));
    /* tỉ lệ ghi trong gợi ý của một giống phải bằng tỉ lệ ở màn ghép đôi */
    const g = await p.evaluate(async () => { const m = await import('./rong3d/giong.js'); return m.tiLe({ m: 0 }, { m: 4 })[0][0]; }); await p.click(`#nrSt [data-g="${g}"]`); await p.waitForTimeout(300); const h = await p.innerText('#nrCtG'); ok(/Trong bầy của bạn/.test(h) && !/\bĐào\b(?=.*ra giống này)/.test(h), '22 giống chưa có: gợi ý cặp trong bầy', h); if (ANH) { await p.evaluate(() => document.querySelector('#nrCtG').scrollIntoView({ block: 'center' })); await p.screenshot({ path: ANH + '/goi.png' }); }
    const pc = h.match(/(\d+)% ra giống này/); await p.click('#nrCtG [data-cap]'); await p.waitForTimeout(500); ok(await p.isVisible('#nrLai [data-lai]') && await p.isEnabled('#nrLai [data-lai]') && pc && (await p.innerText('#nrLai .nr-ra')).includes(pc[1] + '%'), '23 bấm chọn cặp là sang Lai giống, đã chọn sẵn, tỉ lệ khớp', [pc && pc[1], await p.innerText('#nrLai .nr-ra')]);
    await p.click('#nrLai [data-i="0"]'); await p.click('#nrLai [data-i="0"]'); await p.waitForTimeout(200); ok(/Gợi ý/.test(await p.innerText('#nrLai')), '24 chưa chọn bé nào thì có gợi ý'); if (ANH) { await p.evaluate(() => document.querySelector('#nrLai').scrollIntoView({ block: 'center' })); await p.screenshot({ path: ANH + '/lai.png' }); } await p.click('#nrLai [data-cap]'); ok(await p.isEnabled('#nrLai [data-lai]'), '25 chọn cặp gợi ý ngay tại chỗ');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '26 không tràn ngang');
  };
  await Promise.all([['nhiệm vụ', nhiemVu], ['gợi ý', goiY]].map(async ([t, f]) => { try { await f(); } catch (e) { ok(false, t + ' dừng giữa chừng: ' + e.message.slice(0, 700)); } }));
  ok(!errs.length, '90 không có lỗi trang', errs); ok(!bad.length, '91 không thiếu tệp', bad);
  await browser.close(); console.log(`Đạt ${pass}, hỏng ${fail}`); fails.forEach(f => console.log('✗ ' + f)); process.exit(fail ? 1 : 0);
})();
