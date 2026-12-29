/* Kiểm thử v139: kho từ tiếng Anh, cách ra câu hỏi, thưởng mở app đều, 10 trận có ngọc, giá lai mới. Chạy: node tests/tienganh.js (cần máy chủ 8765) */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/index.html';
let pass = 0; const fails = []; const ok = (c, n, x) => { if (c) pass++; else fails.push(n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 500) : '')); };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ serviceWorkers: 'block' }), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await ctx.clock.install({ time: new Date('2027-01-10T14:00:00') });
  await p.addInitScript(() => { if (sessionStorage.s) return; sessionStorage.s = 1; localStorage.clear(); ['tc_cloud_gate_skip', 'tc_onboarded', 'tc_swipe_hint', 'tc_owner'].forEach(k => localStorage.setItem(k, '1')); localStorage.setItem('tc_wallets', JSON.stringify([{ id: 1, name: 'Tiền mặt', type: 'cash', balance: 9e6 }]));
    localStorage.setItem('tc_rong', JSON.stringify({ v: 2, rong: [{ m: 0, d: 90 }], ngay: { d: '' }, qua: { n: 0, moc: '' }, ngoc: { '2027-01-04': 1, '2027-01-05': 1, '2027-01-06': 1, '2027-01-07': 1, '2027-01-08': 1, '2027-01-09': 1 } })); });
  await p.goto(BASE); await p.waitForTimeout(1200);
  const k = await p.evaluate(async () => {
    const { TU, NOI, CHU_DE } = await import('./rong3d/tu-vung.js'), H = await import('./rong3d/hoc.js'), o = { n: TU.length, noi: NOI.length, cd: CHU_DE.length };
    o.hong = TU.filter(t => t.cau.split('~').length !== 2 || !'nvadp'.includes(t.loai) || !t.vi || !/^[A-Za-z][A-Za-z' -]{0,40}$/.test(t.en)).map(t => t.en); o.trung = TU.length - new Set(TU.map(t => t.en)).size; o.viTrung = TU.length - new Set(TU.map(t => t.vi)).size;
    /* 300 ngày × 40 câu: đủ kiểu, 4 lựa chọn khác nhau, không có đáp án thứ hai */
    const so = {}, kieu = {}; o.xau = []; o.lap = 0; let sai = 0;
    for (let d = 20000; d < 20060; d++) { const L = new H.LopHoc(so, d, true), da = new Set(); for (let i = 0; i < 60; i++) { const c = L.ra(); kieu[c.kieu] = (kieu[c.kieu] || 0) + 1;
      if (c.lua.length !== 4 || new Set(c.lua).size !== 4 || c.dung < 0) o.xau.push(c.hoi);
      if (c.t) c.lua.forEach((l, j) => { if (j === c.dung) return; const x = TU.find(t => t.en === l || t.vi === l); if (H.dung_do(x, c.t)) o.xau.push(c.t.en + '/' + x.en); });
      if (da.has(c.t ? c.t.en : c.hoi)) o.lap++; da.add(c.t ? c.t.en : c.hoi); if (Math.random() < .2) { sai++; L.tra((c.dung + 1) % 4); } else L.tra(c.dung); } if (d === 20009) o.muoi = H.thongKe(so); }
    o.kieu = kieu; o.sai = sai; o.cuoi = H.thongKe(so); o.khoa = Object.keys(so).length;
    /* sai thì hỏi lại sau 3 câu; trả lời hai lần không tính; máy không có giọng thì không ra câu nghe */
    const L = new H.LopHoc({}, 20000, false, () => .3), c = L.ra(); L.tra((c.dung + 1) % 4); o.lan2 = L.tra(c.dung); const sau = [1, 2, 3].map(() => { const x = L.ra(); L.tra(x.dung); return x.t && x.t.en; }); o.hoiLai = sau[2] === c.t.en && sau[0] !== c.t.en; o.nghe = c.kieu !== 'nghe';
    const M = new H.LopHoc({}, 20000, false); o.khongNghe = [...Array(300)].every(() => M.ra().kieu !== 'nghe'); return o; });
  ok(k.n >= 500 && k.noi >= 50 && k.cd >= 12, '1 đủ 500 từ, 50 tình huống', k); ok(!k.hong.length && !k.trung && !k.viTrung, '2 từ nào cũng đủ nghĩa và câu ví dụ, không trùng', [k.hong, k.trung, k.viTrung]);
  ok(!k.xau.length, '3 câu nào cũng 4 lựa chọn và chỉ một đáp án đúng', k.xau); ok(Object.keys(k.kieu).length === 6 && k.kieu.nghia > Math.max(...Object.entries(k.kieu).filter(x => x[0] !== 'nghia').map(x => x[1])) * 2, '4 đủ 6 kiểu, đoán nghĩa nhiều nhất', k.kieu);
  ok(k.muoi.gap > 180 && k.cuoi.gap === k.n && k.cuoi.thuoc > 200, '5 từ mới ra đều, càng học càng thuộc', [k.muoi, k.cuoi]); ok(k.hoiLai && !k.lan2, '6 sai thì được hỏi lại sau ba câu, không trả lời hai lần', k); ok(k.khongNghe, '7 máy không có giọng tiếng Anh thì không ra câu nghe');
  /* mở app 7 ngày liền: 1+2+3+3+3+3+(3+5) = 23, cộng 20 ngọc đầu */
  const ng = () => p.evaluate(() => Rong.ngoc()); ok(await ng() === 43, '8 mở app 7 ngày liền được 23 ngọc', await ng());
  const nhan = o => p.evaluate(o => { const a = JSON.parse(JSON.stringify(buildCloudPayload())); Object.assign(a.rong, o); applyCloudPayload(a); return Rong.trangThai(); }, o), n0 = await ng();
  let s = await nhan({ dt: { '2027-01-10': 7, '2027-01-09': 99, x: 3 }, av: { agenda: 208003, 'on track': 208011, '<b>': 208011, sai: 'a' } }); ok(await ng() === n0 + 7 && s.dt['2027-01-10'] === 7 && !s.dt['2027-01-09'] && s.av.agenda === 208003 && !s.av['<b>'] && !('sai' in s.av), '9 mỗi trận thắng 1 ngọc, dữ liệu hỏng bị bỏ', s);
  s = await nhan({ dt: { '2027-01-10': 4 }, av: { agenda: 207995, budget: 208001 } }); ok(s.dt['2027-01-10'] === 7 && s.av.agenda === 208003 && s.av.budget === 208001, '10 gộp hai máy: giữ số trận lớn hơn và lần học gần hơn', [s.dt, s.av]);
  /* giá lai: bé có trước v139 vẫn tính 10, bé mới 20 */
  const bl = m => ({ m, g: 0, bm: [0, 3], sungL: 'nai', canhL: 'doi', tuS: -1, tuC: -1, tuK: 0, kieu: 0, mau: { than: '#c86432', sang: '#ffe0b0', lua: '#d02020', ngon: '#ffb040' }, no: '2027-01-12', pk: {} }), n1 = await ng();
  await nhan({ trungLai: [bl(Date.UTC(2026, 11, 28))] }); const n2 = await ng(); await nhan({ trungLai: [bl(Date.UTC(2027, 0, 9))] }); ok(n2 === n1 - 10 && await ng() === n2 - 20, '11 bé lai cũ tốn 10, bé mới tốn 20', [n1, n2, await ng()]);
  ok(/Còn 3 trận/.test(await p.evaluate(() => { renderHome(); return document.getElementById('nrHomeNg').textContent; })), '12 thẻ Tổng quan nói còn mấy trận');
  /* nghỉ một ngày thì đếm lại, ngọc cũ còn nguyên */
  const n3 = await ng(); await p.clock.setSystemTime(new Date('2027-01-12T09:00:00')); await p.evaluate(() => renderHome()); await p.waitForTimeout(200); ok(await ng() === n3 + 1, '13 nghỉ một ngày thì đếm lại từ 1', [n3, await ng()]);
  ok(!errs.length, '90 không có lỗi trang', errs); await b.close(); console.log(`Đạt ${pass}, hỏng ${fails.length}`); fails.forEach(f => console.log('✗ ' + f)); process.exit(fails.length ? 1 : 0);
})();
