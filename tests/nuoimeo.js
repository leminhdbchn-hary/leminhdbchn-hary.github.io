/* Kiểm thử v127: màn Nuôi Mèo Xu 3D. Chạy: python3 -m http.server 8765  rồi  node tests/nuoimeo.js */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/index.html';
let pass = 0, fail = 0; const fails = [];
function ok(c, n, x) { if (c) pass++; else { fail++; fails.push(n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 500) : '')); } }
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
  const p = await ctx.newPage(); const errs = [], reqs = [], bad = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('request', r => reqs.push(r.url())); p.on('response', r => { if (r.url().startsWith('http://localhost') && r.status() >= 400) bad.push(r.url()); });
  await p.addInitScript(() => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1'); localStorage.clear(); ['tc_cloud_gate_skip', 'tc_onboarded', 'tc_swipe_hint'].forEach(k => localStorage.setItem(k, '1')); localStorage.setItem('tc_last_backup', String(Date.now()));
    const d = n => { const x = new Date(); x.setDate(x.getDate() - n); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
    localStorage.setItem('tc_wallets', JSON.stringify([{ id: 1, name: 'Tiền mặt', type: 'cash', balance: 9000000 }]));
    localStorage.setItem('tc_goals', JSON.stringify([{ id: 5, name: 'Du lịch', emoji: '🏖️', target: 10000000, saved: 3000000, deadline: '', history: [] }]));
    localStorage.setItem('tc_txs', JSON.stringify([{ id: 100, type: 'chi', amount: 50000, group: 'Ăn uống', item: 'Cafe', icon: 'e:☕', walletId: 1, date: d(3), time: '08:00', note: '' }])); });
  await p.goto(BASE); await p.waitForTimeout(1800);
  const in3d = () => reqs.filter(u => u.includes('/meo3d/')).length;
  const nha = () => p.evaluate(() => { const b = document.getElementById('nmHome'); return b ? b.innerText.trim() : null; });
  ok(in3d() === 0, '1 mở app không tải cảnh 3D', in3d());
  ok(/đói, đã 3 ngày/i.test(await nha()), '2 thẻ ở Tổng quan báo mèo đói khi 3 ngày chưa ghi', await nha());
  const vt = await p.evaluate(() => { const b = document.getElementById('nmHome'), r = b.getBoundingClientRect(), d = document.querySelector('.balance-card').getBoundingClientRect(), i = b.querySelector('img'); return { dau: b === document.querySelector('#screen-home > .inner').firstElementChild, duoi: r.top >= d.bottom - 1, thay: r.bottom < innerHeight - 90, cao: r.height, anh: i.complete && i.naturalWidth > 0 }; });
  ok(vt.dau && vt.duoi && vt.thay && vt.cao >= 90 && vt.anh, '2b thẻ lớn có hình, ngay dưới Tổng số dư, thấy ngay không cần cuộn', vt);
  const s0 = await p.evaluate(() => meoState());
  ok(s0.no < 25 && Math.abs(s0.hu.pct - .3) < .001, '3 no bụng, hũ xu tính từ sổ thật', s0);

  const truoc = await p.evaluate(() => JSON.stringify([txs, wallets, goals]));
  await p.click('#nmHome'); await p.waitForFunction(() => window.__meo, null, { timeout: 60000 });
  const m1 = await p.evaluate(() => ({ cv: !!document.querySelector('#nmSan canvas'), cho: document.getElementById('nmCho').hidden, tt: document.getElementById('nmTt').textContent, hu: document.getElementById('nm-s-hu').textContent, xu: __meo.hu.have / __meo.hu.N, ov: document.documentElement.scrollWidth - innerWidth }));
  ok(m1.cv && m1.cho && /^Mèo Xu /.test(m1.tt) && m1.hu === '30%' && Math.abs(m1.xu - .3) < .05 && m1.ov <= 1, '4 mở màn: mèo hiện, hũ có 30% xu, không tràn ngang', m1);
  const hong = await p.evaluate(() => { let n = 0; for (let i = 0; i < 300; i++) __meo.step(.05); __meo.scene.traverse(o => { if (!o.position.toArray().every(Number.isFinite)) n++; }); return n; });
  ok(hong === 0, '5 chạy 15 giây không có vị trí hỏng', hong);
  await p.evaluate(() => { for (let i = 0; i < 3; i++) __meo.S.onDoi(); });
  ok(await p.evaluate(() => meoState().vui) === s0.vui + 5 || await p.evaluate(() => meoState().vui) === s0.vui + 4, '6 vuốt ve làm mèo vui hơn');
  ok(await p.evaluate(() => JSON.stringify([txs, wallets, goals])) === truoc, '7 màn mèo không đổi dữ liệu sổ');

  /* ghi khoản mới từ màn mèo → quay lại, mèo ăn */
  await p.evaluate(() => { meoGhi(); setType('chi'); document.getElementById('amountInput').value = '50000'; selectedGroup = 'Ăn uống'; selectedItem = 'Cafe'; document.getElementById('accSelect').value = '1'; saveTx(); });
  await p.waitForTimeout(900);
  const an = await p.evaluate(() => ({ man: currentScreen(), tt: document.getElementById('nmTt').textContent, no: meoState().no, ban: __meo.ban }));
  ok(an.man === 'meo' && an.ban && /bát|hạt/.test(an.tt) && an.no === 70, '8 lưu khoản mới thì quay lại màn mèo và mèo ra bát ăn', an);

  /* góp mục tiêu → xu rơi, tiền về → nhảy, chi lớn → giật mình */
  const chuyen = f => p.evaluate(f + ';saveAll();showScreen("home");');
  const loai = () => p.evaluate(() => meoChuyenMoi().map(x => x.k + (x.k === 'hu' ? (x.vao ? '+' : '-') : '')));
  await chuyen('goals[0].saved=6000000'); ok((await loai()).join() === 'hu+' && /xu rơi/.test(await nha()), '9 góp mục tiêu: có chuyện mới', [await loai(), await nha()]);
  await p.evaluate(() => showScreen('meo')); await p.waitForTimeout(700);
  const hu = await p.evaluate(() => { const tt = document.getElementById('nmTt').textContent; for (let i = 0; i < 400; i++) __meo.step(.05); return { tt, xu: __meo.hu.have / __meo.hu.N }; });
  ok(/hũ/.test(hu.tt) && Math.abs(hu.xu - .6) < .05, '10 xu rơi thêm tới 60%', hu);
  ok((await loai()).length === 0, '11 đã xem thì không diễn lại');
  await chuyen('goals[0].saved=1000000'); ok((await loai()).join() === 'hu-', '12 rút mục tiêu', await loai()); await p.evaluate(() => showScreen('meo')); await p.waitForTimeout(700);
  await chuyen('txs.unshift({id:Date.now()+1000,type:"thu",amount:15000000,group:"Lương",item:"Lương",walletId:1,date:todayStr(),time:"09:00"})'); ok((await loai()).join() === 'luong,ghi', '13 tiền về', await loai());
  await p.evaluate(() => showScreen('meo')); await p.waitForTimeout(700); await p.evaluate(() => showScreen('home'));
  await chuyen('txs.unshift({id:Date.now()+2000,type:"chi",amount:5000000,group:"Khác",item:"Khác",walletId:1,date:todayStr(),time:"09:10"})'); ok((await loai()).join() === 'chiLon,ghi', '14 chi lớn', await loai());

  /* tắt / bật lại */
  await p.evaluate(() => showScreen('meo')); await p.waitForTimeout(500);
  p.once('dialog', d => d.accept()); await p.click('.nm-tat'); await p.waitForTimeout(400);
  const off = await p.evaluate(() => ({ man: currentScreen(), cv: !!document.querySelector('#nmSan canvas'), g: window.__meo, t: document.getElementById('more-meo').innerText }));
  await p.evaluate(() => showScreen('home'));
  ok(off.man === 'more' && !off.cv && !off.g && /đang tắt/.test(off.t) && await nha() === null, '15 tắt: ẩn thẻ, trả bộ nhớ, Cài đặt ghi "đang tắt"', off);
  await p.evaluate(() => { showScreen('more'); document.getElementById('more-meo').click(); }); await p.waitForFunction(() => window.__meo, null, { timeout: 60000 });
  await p.evaluate(() => showScreen('home')); ok(!!(await nha()), '16 bật lại từ Cài đặt');

  /* máy không có WebGL: báo rõ, app vẫn chạy */
  const p2 = await ctx.newPage(); const e2 = []; p2.on('pageerror', e => e2.push(e.message));
  await p2.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t) { return /webgl/.test(t) ? null : g.apply(this, arguments); }; });
  await p2.goto(BASE); await p2.waitForTimeout(1200); await p2.evaluate(() => { localStorage.setItem('tc_cloud_gate_skip', '1'); showScreen('meo'); });
  await p2.waitForFunction(() => /Chưa mở được/.test(document.getElementById('nmCho').innerText), null, { timeout: 60000 }).then(() => ok(e2.length === 0, '17 máy không có 3D: báo rõ, không lỗi', e2), () => ok(false, '17 máy không có 3D'));
  ok(errs.length === 0 && bad.length === 0, '18 không lỗi JS, không thiếu tệp', [errs, bad]);
  await browser.close();
  console.log('✔ Đạt: ' + pass + '   ✘ Lỗi: ' + fail); fails.forEach(f => console.log('  ✗ ' + f)); process.exit(fail ? 1 : 0);
})();
