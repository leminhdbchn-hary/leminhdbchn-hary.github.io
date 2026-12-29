/* Kiểm thử v133 (năm tuổi, sân 6 bé từ v135): màn Nuôi bầy rồng 3D, chỉ chủ app. Chạy: python3 -m http.server 8765  rồi  node tests/nuoirong.js */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/index.html';
let pass = 0, fail = 0; const fails = [];
function ok(c, n, x) { if (c) pass++; else { fail++; fails.push(n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 500) : '')); } }
const GIEO = chu => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1'); localStorage.clear(); ['tc_cloud_gate_skip', 'tc_onboarded', 'tc_swipe_hint'].forEach(k => localStorage.setItem(k, '1')); localStorage.setItem('tc_last_backup', String(Date.now()));
  if (chu) localStorage.setItem('tc_owner', '1');
  const d = n => { const x = new Date(); x.setDate(x.getDate() - n); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  localStorage.setItem('tc_wallets', JSON.stringify([{ id: 1, name: 'Tiền mặt', type: 'cash', balance: 9000000 }]));
  localStorage.setItem('tc_goals', JSON.stringify([{ id: 5, name: 'Du lịch', emoji: '🏖️', target: 10000000, saved: 3000000, deadline: '', history: [] }]));
  localStorage.setItem('tc_txs', JSON.stringify([{ id: 100, type: 'chi', amount: 50000, group: 'Ăn uống', item: 'Cafe', icon: 'e:☕', walletId: 1, date: d(3), time: '08:00', note: '' }])); };
(async () => {
  const browser = await chromium.launch(); const errs = [], bad = [];
  const mo = async chu => { const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }); const p = await ctx.newPage(); p.reqs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('request', r => p.reqs.push(r.url())); p.on('response', r => { if (r.url().startsWith('http://localhost') && r.status() >= 400) bad.push(r.url()); });
    await p.addInitScript(GIEO, chu); await p.addInitScript(() => { Date.prototype.getHours = () => +(sessionStorage.getItem('gio') || 14); }); await p.goto(BASE); await p.waitForTimeout(1800); return p; };
  const in3d = p => p.reqs.filter(u => u.includes('/rong3d/')).length;

  /* 1. người dùng khác: không có dấu vết nào */
  const k = await mo(false);
  const an = await k.evaluate(() => { showScreen('more'); toggleMoreSort(); const sx = document.getElementById('moreSortList').innerText; toggleMoreSort(); showScreen('rong'); const man = currentScreen();
    return { man, sx: /rồng/i.test(sx), dom: ['nrHome', 'more-rong', 'screen-rong'].filter(i => document.getElementById(i)), tab: !!document.querySelector('.tab[data-s="rong"]'), chu: /nuôi bầy rồng|nuôi mèo/i.test(document.body.textContent.replace(/\s+/g, ' ')) && [...document.body.querySelectorAll('*:not(script)')].some(e => !e.children.length && e.tagName !== 'SCRIPT' && /nuôi bầy rồng|nuôi mèo/i.test(e.textContent)), pl: 'rong' in buildCloudPayload(), luu: localStorage.getItem('tc_rong') }; });
  ok(an.man === 'home' && !an.sx && !an.dom.length && !an.tab && !an.chu && !an.pl && !an.luu, '1 người dùng khác không thấy gì, gọi thẳng màn rồng cũng về Tổng quan', an);
  await k.evaluate(() => { applyCloudPayload(Object.assign(buildCloudPayload(), { rong: { rong: [{ m: 0, d: 500 }] } })); renderHome(); });
  ok(in3d(k) === 0 && await k.evaluate(() => !document.getElementById('nrHome') && Rong.trangThai().rong[0].d === 0), '2 người dùng khác không tải cảnh 3D, không nhận dữ liệu rồng');

  /* 2. chủ app */
  const p = await mo(true);
  const nha = () => p.evaluate(() => { const b = document.getElementById('nrHome'); return b ? b.innerText.trim() : null; });
  const tt = () => p.evaluate(() => Rong.trangThai());
  ok(in3d(p) === 0, '3 mở app không tải cảnh 3D');
  ok(/đói, đã 3 ngày/i.test(await nha()), '4 thẻ Tổng quan báo rồng đói khi 3 ngày chưa ghi', await nha());
  const vt = await p.evaluate(() => { const b = document.getElementById('nrHome'), r = b.getBoundingClientRect(), d = document.querySelector('.balance-card').getBoundingClientRect(), i = b.querySelector('img'); return { dau: b === document.querySelector('#screen-home > .inner').firstElementChild, duoi: r.top >= d.bottom - 1, thay: r.bottom < innerHeight - 90, anh: i.complete && i.naturalWidth > 0, ds: (() => { const g = document.getElementById('more-goals'), m = document.getElementById('more-rong'); return !!(g.compareDocumentPosition(m) & 4); })() }; });
  ok(vt.dau && vt.duoi && vt.thay && vt.anh && vt.ds, '5 thẻ có hình ngay dưới Tổng số dư, có mục trong Cài đặt', vt);
  const t0 = await tt();
  ok(t0.rong.length === 1 && t0.rong[0].m === 0 && t0.rong[0].d === 0 && t0.trung.length === 6, '6 bắt đầu bằng 1 bé và 6 quả trứng', t0);
  const so = () => p.evaluate(() => JSON.stringify([txs, wallets, goals])); const so0 = await so();
  await p.click('#nrHome'); await p.waitForFunction(() => window.__rong, null, { timeout: 60000 });
  const m1 = await p.evaluate(() => ({ cho: document.getElementById('nrCho').hidden, tt: document.getElementById('nrTt').textContent, hu: document.getElementById('nr-s-hu').textContent, be: __rong.be.length, trung: __rong.trungs.length, nut: document.querySelectorAll('#nrTro button:disabled').length, ov: document.documentElement.scrollWidth - innerWidth }));
  ok(m1.cho && m1.tt.length > 5 && m1.hu === '30%' && m1.be === 1 && m1.trung === 6 && m1.nut === 5 && m1.ov <= 1, '7 mở màn: 1 bé, 6 trứng, hũ 30%, trò cần nhiều bé thì khoá', m1);
  const cs = await p.evaluate(() => { const bam = k => document.querySelector('#nrCs [data-k="' + k + '"]').click(), o = [], d = () => o.push(Rong.trangThai().rong[0].d); bam('an'); d(); bam('an'); d(); bam('tam'); d(); bam('ngu'); d(); o.push(__rong.dangNgu); bam('ngu'); o.push(__rong.dangNgu); d(); bam('tai'); d(); return o; });
  ok(JSON.stringify(cs) === '[1,1,2,3,true,false,3,4]', '8 cho ăn, tắm, ngủ, chơi: mỗi việc 1 điểm, một lần mỗi ngày', cs);
  ok(await so() === so0, '9 chăm rồng không đổi dữ liệu sổ');

  /* ghi khoản mới từ màn rồng → quay lại, có điểm ghi sổ */
  await p.click('#nrGhi'); await p.evaluate(() => { setType('chi'); document.getElementById('amountInput').value = '50000'; selectedGroup = 'Ăn uống'; selectedItem = 'Cafe'; document.getElementById('accSelect').value = '1'; saveTx(); });
  await p.waitForTimeout(700);
  const gh = await p.evaluate(() => ({ man: currentScreen(), d: Rong.trangThai(), tt: document.getElementById('nrTt').textContent }));
  ok(gh.man === 'rong' && gh.d.rong[0].d === 6 && gh.d.ngay.ghi === 2 && /ăn/.test(gh.tt), '10 ghi sổ xong quay lại màn rồng, +2 điểm, cả bầy ra ăn', gh);
  await p.evaluate(() => { goals[0].saved = 4000000; saveAll(); showScreen('home'); showScreen('rong'); }); await p.waitForTimeout(500);
  const tk = await p.evaluate(() => ({ d: Rong.trangThai().rong[0].d, h: document.getElementById('nrHomNay').textContent, tt: document.getElementById('nrTt').textContent }));
  ok(tk.d === 8 && /8\/8/.test(tk.h) && /hũ/.test(tk.tt), '11 góp mục tiêu: +2 điểm, đủ 8/8, xu rơi vào hũ', tk);
  await p.evaluate(() => { for (let i = 0; i < 5; i++) { saveAll(); renderHome(); } document.querySelector('#nrCs [data-k="an"]').click(); });
  ok((await tt()).rong[0].d === 8, '12 không vượt 8 điểm mỗi ngày');
  await p.evaluate(() => { showScreen('home'); txs.unshift({ id: Date.now() + 2000, type: 'chi', amount: 5000000, group: 'Khác', item: 'Khác', walletId: 1, date: todayStr(), time: '09:10' }); saveAll(); showScreen('rong'); }); await p.waitForTimeout(500);
  const cl = await p.evaluate(() => ({ d: Rong.trangThai().rong[0].d, tt: document.getElementById('nrTt').textContent }));
  ok(cl.d === 8 && /buồn/.test(cl.tt), '13 chi lớn: rồng buồn nhưng không bị nhỏ lại', cl);

  const nb = await p.evaluate(() => ({ t: document.getElementById('nrNgay').textContent, x: document.querySelectorAll('#nrCs .xong').length }));
  ok(/8\/8/.test(nb.t) && nb.x === 4, '13b thấy ngay điểm hôm nay và việc nào đã làm (✓)', nb);
  const tn = await p.evaluate(() => { showScreen('home'); txs.unshift({ id: Date.now() + 9000, type: 'chi', amount: 30000000, group: 'Trả nợ', item: 'Trả lãi vay', walletId: 1, date: todayStr(), time: '09:20' }); return Rong.chuyenMoi().map(x => x.k); });
  ok(!tn.includes('chiLon'), '13c trả nợ vay lớn không làm rồng buồn', tn);
  await p.evaluate(() => { txs.shift(); showScreen('rong'); });

  /* nở trứng: chỉ khi bấm */
  await p.click('#screen-rong [data-t="lai"]'); await p.click('#nrTo button[data-m="4"]'); ok(/Ngọc/.test(await p.innerText('#nrHoi')) && (await tt()).trung.length === 6, '14 chọn trứng thì hỏi trước, chưa nở');
  await p.click('#nrNo'); await p.waitForFunction(() => __rong.dangNo);
  const nở = await p.evaluate(async () => { for (let i = 0; i < 60 && Rong.trangThai().rong.length < 2; i++) { for (let j = 0; j < 20; j++) __rong.step(1 / 30); await new Promise(r => setTimeout(r, 30)); } for (let j = 0; j < 200; j++) __rong.step(1 / 30); return { d: Rong.trangThai(), be: __rong.be.length, to: document.querySelectorAll('#nrTo button').length, no: __rong.dangNo }; });
  ok(nở.d.rong.length === 2 && nở.d.rong[1].m === 4 && nở.be === 2 && nở.to === 5 && !nở.no, '15 bấm Cho nở: bé Ngọc nhập bầy, còn 5 quả', nở);
  const hong = await p.evaluate(() => { let n = 0; __rong.choi('duoi'); for (let i = 0; i < 400; i++) __rong.step(.04); __rong.scene.traverse(o => { if (!o.position.toArray().every(Number.isFinite)) n++; }); return n; });
  ok(hong === 0, '16 chơi 16 giây không có vị trí hỏng', hong);

  /* lớn lên khi qua mốc; đi cùng sao lưu; gộp không làm mất, không nhỏ lại */
  const lon = await p.evaluate(async () => { const o = buildCloudPayload(); o.rong.rong[0].d = 250; applyCloudPayload(o); for (let i = 0; i < 80 && __rong.be.find(b => b.id === 0).d.gd < 3; i++) { for (let j = 0; j < 10; j++) __rong.step(1 / 30); await new Promise(r => setTimeout(r, 50)); } for (let j = 0; j < 400 && __rong.dangNo; j++) __rong.step(1 / 30); await new Promise(r => setTimeout(r, 900)); return { d: Rong.trangThai().rong[0].d, gd: __rong.be.find(b => b.id === 0).d.gd, ten: (document.querySelector('#nrBe [data-m="0"]').click(), document.getElementById('nrTen').textContent) }; });
  ok(lon.d === 250 && lon.gd === 3 && /Cam · Thiếu niên/.test(lon.ten), '17 qua 240 điểm thì lớn thành thiếu niên', lon);
  const gop = await p.evaluate(() => { const o = buildCloudPayload(); o.rong = { rong: [{ m: 0, d: 10 }, { m: 6, d: 33 }], ngay: { d: '2020-01-01', an: 1 } }; applyCloudPayload(o); const cu = buildCloudPayload(); delete cu.rong; applyCloudPayload(cu); return Rong.trangThai(); });
  ok(gop.rong.map(r => r.m + ':' + r.d).join() === '0:250,4:0,6:33' && gop.trung.join() === '1,2,3,5' && gop.ngay.an === 1 && gop.ngay.d !== '2020-01-01', '18 gộp hai máy: giữ điểm cao hơn, giữ mọi bé đã nở, bản cũ không có rồng thì giữ nguyên', gop);
  await p.waitForFunction(() => window.__rong && __rong.be.length === 3, null, { timeout: 60000 }); ok(true, '19 bầy đổi thì cảnh tự dựng lại');

  /* bản sao lưu JSON mang theo bầy rồng, khôi phục lại được */
  const [tai] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }).catch(() => null), p.evaluate(() => { exportJSON(); })]);
  const tep = tai && await tai.path(); let js = null; try { js = JSON.parse(require('fs').readFileSync(tep, 'utf8')); } catch (e) {}
  ok(js && js.rong && js.rong.rong.length === 3 && Array.isArray(js.txs), '19b tệp sao lưu JSON có bầy rồng', js && Object.keys(js));
  if (js) { js.rong.rong[0].d = 300; const [ch] = await Promise.all([p.waitForEvent('filechooser', { timeout: 5000 }).catch(() => null), p.evaluate(() => triggerImport())]);
    if (ch) { p.once('dialog', d => d.accept().catch(() => {})); await ch.setFiles({ name: 'sao-luu.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(js)) }); await p.waitForTimeout(900); }
    ok((await tt()).rong[0].d === 300, '19c khôi phục tệp JSON lấy lại điểm của bầy', await tt()); }
  await p.evaluate(() => { try { closeAppModal(); } catch (e) {} const n = document.getElementById('appDlgOk'); if (n && n.offsetParent) n.click(); showScreen('rong'); }); await p.waitForFunction(() => window.__rong, null, { timeout: 60000 });
  /* bầy đông: ai cũng nằm trong khung điện thoại, bé lớn to hơn bé nhỏ */
  const khung = await p.evaluate(async () => { const o = buildCloudPayload(); o.rong = { rong: [0, 1, 2, 3, 4, 5, 6].map(m => ({ m, d: m === 0 ? 700 : 5 })) }; applyCloudPayload(o); for (let i = 0; i < 200 && !(window.__rong && __rong.be.length === 6); i++) await new Promise(r => setTimeout(r, 100)); const R = __rong; for (let i = 0; i < 90; i++) R.step(1 / 30); R.draw(); const x = R.be.map(b => { b.d.g.updateMatrixWorld(true); return Math.abs(b.d.dauTG().project(R.cam).x); }); return { x: Math.max(...x), to: Math.max(...R.be.map(b => b.k)) / Math.min(...R.be.map(b => b.k)) }; });
  ok(khung.x < .95 && khung.to > 1.15, '19d ngoài sân tối đa sáu bé, đều trong khung hình, bé lớn to hơn hẳn', khung);

  /* tắt / bật lại, tải lại */
  await p.click('#screen-rong [data-t="bay"]'); p.once('dialog', d => d.accept()); await p.click('#nrTat'); await p.waitForTimeout(400);
  const off = await p.evaluate(() => ({ man: currentScreen(), cv: !!document.querySelector('#nrSan canvas'), g: window.__rong, t: document.getElementById('more-rong').innerText }));
  await p.evaluate(() => showScreen('home')); ok(off.man === 'more' && !off.cv && !off.g && /đang tắt/.test(off.t) && await nha() === null, '20 tắt: ẩn thẻ, trả bộ nhớ, Cài đặt ghi "đang tắt"', off);
  await p.evaluate(() => { showScreen('more'); document.getElementById('more-rong').click(); }); await p.waitForFunction(() => window.__rong, null, { timeout: 60000 });
  await p.reload(); await p.waitForTimeout(1500); ok((await tt()).rong.length === 7 && !!(await nha()), '21 bật lại từ Cài đặt, tải lại app vẫn đủ 7 bé');
  /* v134: đặt tên, quà theo chuỗi 7 ngày, nhật ký, ngủ khuya và chào sáng */
  const moRong = async gio => { await p.evaluate(g => sessionStorage.setItem('gio', g), String(gio)); await p.reload(); await p.waitForTimeout(1500); await p.evaluate(() => showScreen('rong')); await p.waitForFunction(() => window.__rong, null, { timeout: 60000 }); await p.waitForTimeout(600); };
  await moRong(14);
  p.once('dialog', d => d.accept(' <b>Bông</b> bé nhỏ xinh ')); await p.click('#nrDoi'); await p.waitForTimeout(200);
  const dt = await p.evaluate(() => ({ t: Rong.trangThai().rong.map(r => r.t).filter(Boolean), dom: document.querySelectorAll('#nrBe b,#nrNk figcaption b b').length, ten: document.getElementById('nrTen').textContent, pl: buildCloudPayload().rong.rong.some(r => r.t) }));
  ok(dt.t.length === 1 && Array.from(dt.t[0]).length <= 14 && !dt.dom && dt.ten.includes(dt.t[0]) && dt.pl, '25 đặt tên: cắt 14 chữ, không chèn được HTML, đi cùng đồng bộ', dt);
  const q = await p.evaluate(() => { const n0 = Rong.trangThai().qua.n, x = new Date(), out = []; for (let i = 0; i < 7; i++) { const y = new Date(x.getFullYear(), x.getMonth(), x.getDate() - i, 12), d = y.getFullYear() + '-' + String(y.getMonth() + 1).padStart(2, '0') + '-' + String(y.getDate()).padStart(2, '0'); txs.push({ id: 9e5 + i, type: 'chi', amount: 1000, group: 'Ăn uống', item: 'Cafe', icon: 'e:☕', walletId: 1, date: d, time: '08:00', note: '' }); if (i === 5) { saveAll(); out.push(Rong.trangThai().qua.n - n0); } } saveAll(); out.push(Rong.trangThai().qua.n - n0); saveAll(); out.push(Rong.trangThai().qua.n - n0); return out; });
  ok(q.join() === '0,1,1', '26 đủ 7 ngày liên tiếp mới được quà, không tặng hai lần', q);
  await p.waitForFunction(() => Object.keys(JSON.parse(localStorage.getItem('tc_rong_anh') || '{}')).length > 0, null, { timeout: 30000 }).catch(() => {});
  const nk = await p.evaluate(() => ({ a: Object.values(JSON.parse(localStorage.getItem('tc_rong_anh') || '{}')).every(x => /^data:image\/jpeg/.test(x)), n: Object.keys(JSON.parse(localStorage.getItem('tc_rong_anh') || '{}')).length, pl: /data:image/.test(JSON.stringify(buildCloudPayload().rong)), o: document.querySelectorAll('#nrNk figure').length }));
  ok(nk.a && nk.n > 0 && !nk.pl && nk.o === 5, '27 nhật ký tự chụp ảnh, ảnh không vào bản đồng bộ', nk);
  await moRong(14); const qd = await p.evaluate(() => __rong.quaDang.length); await p.click('#nrQua [data-i="0"]');
  ok(qd === 1 && await p.evaluate(() => __rong.quaDang.length === 0 && /Đang cất/.test(document.querySelector('#nrQua [data-i="0"]').innerText)), '28 quà bày trong phòng, bấm để cất', qd);
  await moRong(23); ok(await p.evaluate(() => __rong.dangNgu && __rong.be.every(b => b.d.tu === 'ngu')), '29 khuya mở màn: cả bầy ngủ sẵn');
  await moRong(7); const ch = await p.evaluate(() => localStorage.getItem('tc_rong_chao')); await p.waitForFunction(() => /chào buổi sáng/.test(document.getElementById('nrTt').textContent), null, { timeout: 30000 }).then(() => ok(!!ch, '30'), () => ok(false, '30 sáng: cả bầy dậy chào', ch));
  await moRong(14);
  /* đăng xuất / đổi sang tài khoản khác: gỡ sạch */
  const ra = await p.evaluate(() => { showScreen('rong'); localStorage.removeItem('tc_owner'); window.dispatchEvent(new Event('cloud-auth-changed')); return { man: currentScreen(), dom: ['nrHome', 'more-rong', 'screen-rong'].filter(i => document.getElementById(i)), tab: !!document.querySelector('.tab[data-s="rong"]'), pl: 'rong' in buildCloudPayload() }; });
  ok(ra.man === 'home' && !ra.dom.length && !ra.tab && !ra.pl, '22 không còn là chủ app thì gỡ hết', ra);
  /* máy không có WebGL */
  await p.evaluate(() => { localStorage.setItem('tc_owner', '1'); const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t) { return /webgl/.test(t) ? null : g.apply(this, arguments); }; renderHome(); showScreen('rong'); });
  await p.waitForFunction(() => /Chưa mở được/.test(document.getElementById('nrCho').innerText), null, { timeout: 60000 }).then(() => ok(true, '23'), () => ok(false, '23 máy không có 3D: báo rõ'));
  ok(errs.length === 0 && bad.length === 0, '24 không lỗi JS, không thiếu tệp', [errs, bad]);
  await browser.close();
  console.log('✔ Đạt: ' + pass + '   ✘ Lỗi: ' + fail); fails.forEach(f => console.log('  ✗ ' + f)); process.exit(fail ? 1 : 0);
})();
