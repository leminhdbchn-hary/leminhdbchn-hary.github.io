/* Kiểm thử v135: lai giống rồng trong app, Ngọc Rồng tính từ sổ, sưu tập, tủ đồ, cảnh chơi, gộp hai máy. Chạy: node tests/lairong.js (cần máy chủ 8765) */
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

  const soSach = async () => {   /* ngọc từ sổ, không cần mở cảnh 3D */
    const p = await mo({ rong: [{ m: 0, d: 8, n: '2026-12-10', n1: '2026-12-11' }], ngay: { d: '' } });
    const t0 = await tt(p); ok(t0.v === 2 && t0.rong[0].d === 8 && t0.rong[0].n === '2026-12-10' && !t0.rong[0].n1, '1 dữ liệu bản cũ: giữ điểm và ngày nở', t0);
    ok(await ngoc(p) === 21, '2 mở app: 20 ngọc đầu + 1', await ngoc(p));
    await ghi(p, [{}]); ok(await ngoc(p) === 24, '3 khoản đầu tiên +3', await ngoc(p));
    await ghi(p, [{}, {}, {}, {}]); ok(await ngoc(p) === 26, '4 ghi thêm tối đa +2 mỗi ngày', await ngoc(p));
    await ghi(p, [{ type: 'thu', amount: 15e6, group: 'Lương', item: 'Lương' }]); ok(await ngoc(p) === 46, '5 nhận lương +20', await ngoc(p));
    await ghi(p, [{ type: 'thu', amount: 15e6, group: 'Lương', item: 'Lương' }, { amount: 9e6 }]); ok(await ngoc(p) === 46, '6 lương chỉ tính một lần mỗi tháng, chi lớn không trừ ngọc', await ngoc(p));
    await ghi(p, [{ note: 'Gửi tiết kiệm: Sổ A' }]); ok(await ngoc(p) === 51, '7 góp tiết kiệm +5', await ngoc(p));
    await sang(p, '2026-12-17'); await ghi(p, [{ note: 'Gửi tiết kiệm: Sổ A' }]); ok(await ngoc(p) === 56, '8 hôm sau cùng tuần: chỉ +2 (mở app ngày thứ hai) +3, tiết kiệm không tính lại', await ngoc(p));
    await sang(p, '2026-12-21'); await ghi(p, [{ note: 'Gửi tiết kiệm: Sổ A' }]); ok(await ngoc(p) === 65, '9 tuần mới: tiết kiệm lại +5', await ngoc(p));
    for (const d of ['2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27']) { await sang(p, d); await ghi(p, [{}]); }
    ok(await ngoc(p) === 65 + 18 + 22 + 10 + 2, '10 đủ 7 ngày liền +10, nhiệm vụ tuần ghi 5 ngày +2', await ngoc(p));
    await p.evaluate(() => { budgets['Ăn uống'] = 50e6; }); await sang(p, '2027-01-01'); ok(await ngoc(p) === 117 + 1 + 20, '11 sang tháng, tháng trước trong ngân sách +20', await ngoc(p));
    await p.evaluate(() => { for (let i = 0; i < 5; i++) { saveAll(); renderHome(); } }); ok(await ngoc(p) === 138, '12 vẽ lại nhiều lần không cộng thêm');
    const g = await p.evaluate(() => { const a = buildCloudPayload(), b = JSON.parse(JSON.stringify(a)); b.rong.ngoc['2026-12-30'] = 255; b.rong.tu.push('balo'); b.rong.mo.push('co');
      b.rong.trungLai = [{ m: 1700000000001, g: 0, bm: [0, 3], sungL: 'nai', canhL: 'doi', tuS: -1, tuC: -1, tuK: 0, kieu: 0, mau: { than: '#112233', sang: '#112233', lua: '#112233', ngon: '#112233' }, no: '2027-01-02', pk: { dau: 'nonla', mat: '<b>' } }, { m: 1700000000002, g: 99 }];
      applyCloudPayload(b); const n1 = Rong.ngoc(), t = Rong.trangThai(); applyCloudPayload(a); applyCloudPayload(b); const cu = JSON.parse(JSON.stringify(a)); cu.rong = { rong: [{ m: 0, d: 9 }], trung: [1, 2, 3, 4, 5, 6], ngay: { d: '' }, qua: { n: 0, moc: '' } }; applyCloudPayload(cu); return { n1, n2: Rong.ngoc(), t, t2: Rong.trangThai() }; });
    /* ngày 30/12 đủ cờ: 1+3+1+1+2+5 (tuần mới 28/12); lương tháng 12 đã tính, ngân sách tính cho tháng 12 chưa có nên +20; trừ trứng 10, cảnh 30 */
    ok(g.n1 === 138 + 13 + 20 - 40 && g.n2 === g.n1 && g.t.trungLai.length === 1 && g.t.trungLai[0].pk.dau === 'nonla' && !g.t.trungLai[0].pk.mat && g.t.tu.includes('balo'), '13 gộp hai máy: ngọc và trứng hợp lại, gộp nhiều lần không lệch, bỏ dữ liệu hỏng', [g.n1, g.n2, g.t.trungLai]);
    ok(g.t2.trungLai.length === 1 && g.t2.mo.includes('co') && g.t2.rong[0].d >= g.t.rong[0].d, '14 máy còn bản cũ gửi lên không làm mất trứng, cảnh, điểm', g.t2);
    const h = await p.evaluate(async () => { const m = await import('./rong3d/giong.js'), s = await (await fetch('nuoirong.js')).text(), l = (a, b) => s.split(a)[1].split(b)[0]; return { moc: JSON.stringify(m.MOC) === '[' + l('const MOC=[', ']') + ']', tuoi: m.TUOI.join() === l("TUOI=['", "']").split("','").join(), so: m.GIONG.length === +l('SO_GIONG=', ','), pk: Object.keys(m.PK).every(k => s.includes("'" + k + "'")), gia: m.GIA_CANH === +l('GIA_CANH=', ','), kiem: m.KIEM.every(([k, , n]) => k === 'mo' ? n === 3 : k === 'dau' ? s.includes('TRAN_NGOC=10') : k === 'chuoi' ? n === +l('NGOC_CHUOI=', ',') : l('NGOC={', '}').split(',').includes(k + ':' + n)) }; });
    ok(Object.values(h).every(Boolean), '15 các con số trong nuoirong.js khớp giong.js', h);
  };
  const choi = async () => {   /* lai, nở, sưu tập, tủ đồ, cảnh */
    const p = await mo({ v: 2, rong: [{ m: 0, d: 30 }, { m: 4, d: 250 }, { m: 1, d: 3 }, { m: 2, d: 90 }, { m: 3, d: 30 }, { m: 5, d: 30 }], ngay: { d: '' }, qua: { n: 3, moc: '2026-12-15' }, xui: 1 });
    const buoc = n => p.evaluate(async n => { for (let i = 0; i < n && window.__rong; i++) { for (let j = 0; j < 15; j++) __rong.step(1 / 30); await Promise.resolve(); } }, n), cho = (f, a) => p.waitForFunction(f, a, { timeout: 30000, polling: 100 });
    const xong = async () => { for (let i = 0; i < 60 && await p.evaluate(() => __rong.dangNo); i++) { await buoc(4); await p.clock.runFor(450); } await p.clock.runFor(900); };
    await p.evaluate(() => showScreen('rong')); await cho(() => window.__rong); await p.clock.runFor(500);
    await p.click('#screen-rong [data-t="lai"]');
    ok(await p.isDisabled('#nrLai [data-m="1"]') && await p.isDisabled('#nrLai [data-lai]'), '20 bé Rất nhỏ chưa ghép đôi được, chưa chọn đủ hai bé thì nút khoá');
    await p.click('#nrLai [data-m="0"]'); await p.click('#nrLai [data-m="4"]'); const n0 = await ngoc(p);
    await p.click('#nrLai [data-lai]'); await cho(() => Rong.trangThai().trungLai.length === 1);
    ok(await ngoc(p) === n0 - 10 && await p.isDisabled('#nrLai [data-lai]') && await p.evaluate(() => __rong.dangNo), '21 ghép đôi tốn 10 ngọc, đang bay thì khoá nút');
    let bq = false; for (let i = 0; i < 40 && !bq; i++) { await buoc(1); await p.clock.runFor(450); bq = await p.isVisible('#nrBoQua'); } ok(bq, '22 có nút Bỏ qua khi hai bé đang bay'); if (bq) await p.click('#nrBoQua');
    await xong(); const t = await p.evaluate(() => { const D = Rong.trangThai(); return { D, to: __rong.trungs.map(x => x.i), khoa: document.querySelector('#nrToLai button').disabled }; }), e = t.D.trungLai[0];
    ok(t.to.includes(e.m) && t.khoa && e.no > '2026-12-16' && t.D.xui === 0 && e.bm.join() === '0,4', '23 trứng nằm trong tổ, ngày mai mới nở được', t);
    await p.evaluate(m => { const o = buildCloudPayload(); }, 0); await p.clock.setSystemTime(new Date('2026-12-18T14:00:00')); await p.evaluate(() => { renderHome(); showScreen('home'); });
    ok(/trứng sẵn sàng nở|sắp lớn|quà mới/i.test(await p.innerText('#nrHomeTt')), '24 thẻ Tổng quan báo trứng sẵn sàng', await p.innerText('#nrHomeTt'));
    await p.evaluate(() => showScreen('rong')); await p.clock.runFor(1000); await xong(); await p.click('#nrToLai button');
    for (let i = 0; i < 60 && (await tt(p)).trungLai.length; i++) { await p.waitForTimeout(60); if (await p.evaluate(() => __rong.dangNo)) await buoc(3); await p.clock.runFor(100); } await xong();
    const s = await p.evaluate(() => ({ D: Rong.trangThai(), be: __rong.be.length, san: JSON.parse(localStorage.tc_rong_san), moi: document.getElementById('nrMoi').innerText, ngoc: Rong.ngoc() })), c = s.D.rong.find(r => r.m === e.m);
    ok(c && c.g === e.g && c.tg && s.be === 6 && s.san.length === 6 && s.san.includes(e.m) && /Giống mới/.test(s.moi) && /1\/30/.test(s.moi), '25 nở ra giống mới, sân vẫn 6 bé, bé cũ nhất về hang', [s.san, s.moi, c]);
    ok(s.D.rong.length === 7 && s.D.rong.every(r => r.m === e.m || r.d >= [30, 3][r.m === 1 ? 1 : 0]), '26 bé về hang vẫn còn trong bầy');
    await p.click('#screen-rong [data-t="st"]'); ok(await p.innerText('#nrSt .nr-dau b') === '1/30' && await p.locator('#nrSt [data-g]').count() === 30, '27 sưu tập 1/30, đủ 30 ô');
    await p.click('#nrSt [data-g="26"]'); ok(/rồng lai/.test(await p.innerText('#nrCtG')), '28 giống chưa có thì cho gợi ý cách lai');
    await p.click('#screen-rong [data-t="bay"]'); await p.click('#nrCt [data-pk="nonla"]'); const m1 = await tt(p); await p.click('#nrCt [data-pk="nonla"]'); const m2 = await tt(p);
    ok(m1.rong.find(r => r.m === e.m).pk.dau === 'nonla' && !(m2.rong.find(r => r.m === e.m).pk || {}).dau, '29 chạm để mặc, chạm lại để cởi');
    /* v136: cho nghỉ thì bay vào hang, gọi ra thì từ hang bay ra */
    await p.click('#nrCt [data-v="san"]'); await cho(() => __rong.dangBay === 1); await buoc(1); const h1 = await p.evaluate(m => ({ be: __rong.be.length, con: __rong.be.some(b => b.id === m), tt: document.getElementById('nrTt').innerText }), e.m);
    let bay = 0; for (let i = 0; i < 20 && await p.evaluate(() => __rong.dangBay); i++) { await buoc(1); bay++; } await p.waitForTimeout(100);
    ok(h1.be === 5 && !h1.con && /về hang nghỉ/.test(h1.tt) && bay > 2 && bay < 20 && (await p.evaluate(() => JSON.parse(localStorage.tc_rong_san).length)) === 5 && (await tt(p)).rong.length === 7, '34 cho nghỉ: bé bay về hang rồi khuất, vẫn còn trong bầy', [h1, bay]);
    await xong(); await p.click('#nrCt [data-v="san"]'); await cho(m => __rong.be.some(b => b.id === m), e.m); const khoa = await p.evaluate(() => __rong.dangNo && Rong.trangThai().rong.length === 7); await xong(); await p.waitForTimeout(100);
    const h2 = await p.evaluate(m => { const b = __rong.be.find(b => b.id === m), q = b.d.g.position; return { n: __rong.be.length, x: q.x, y: q.y, z: q.z, ban: __rong.dangNo, san: JSON.parse(localStorage.tc_rong_san).includes(m), gan: Math.min(...__rong.be.filter(o => o !== b).map(o => Math.hypot(o.d.g.position.x - q.x, o.d.g.position.z - q.z))) }; }, e.m);
    ok(khoa && h2.n === 6 && !h2.ban && h2.san && h2.y < .3 && h2.z > -.5 && Math.abs(h2.x) < 2.2 && h2.gan > .3, '35 gọi ra: bé từ hang bay ra, đáp xuống sân, nút mở lại', [khoa, h2]);
    await p.click('#nrCanh [data-c="vuon"]'); await cho(() => localStorage.tc_rong_canh === 'vuon'); await p.waitForTimeout(200);
    const n1 = await ngoc(p); await p.click('#nrCanh [data-c="co"]'); const hoi = await ngoc(p) === n1 && /Bấm lại/.test(await p.innerText('#nrCanh [data-c="co"]')); await p.click('#nrCanh [data-c="co"]'); await cho(() => localStorage.tc_rong_canh === 'co');
    ok(hoi && await ngoc(p) === n1 - 30 && (await tt(p)).mo.includes('co'), '30 vườn miễn phí; bãi cỏ hỏi lại rồi mới mở, tốn 30 ngọc', [n1, await ngoc(p)]);
    ok(await p.evaluate(() => __rong.quaDang.length === 0 && document.documentElement.scrollWidth <= innerWidth), '31 ra ngoài trời thì cất quà trang trí phòng, không tràn ngang');
    await p.reload(); await p.waitForTimeout(1200); const l = await tt(p); ok(l.rong.length === 7 && l.mo.includes('co') && await p.evaluate(() => buildCloudPayload().rong.rong.length === 7 && !JSON.stringify(buildCloudPayload().rong).includes('undefined')), '32 tải lại vẫn đủ');
  };
  await Promise.all([soSach(), choi()].map(x => x.catch(e => ok(false, 'dừng giữa chừng', e.message))));
  ok(!errs.length && !bad.length, '33 không lỗi JS, không thiếu tệp', [errs, bad]);
  await browser.close(); console.log('✔ Đạt: ' + pass + '   ✘ Lỗi: ' + fail); fails.forEach(f => console.log('  ✗ ' + f)); process.exit(fail ? 1 : 0);
})();
