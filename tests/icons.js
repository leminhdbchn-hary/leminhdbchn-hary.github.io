/* Kiểm thử v88: bộ biểu tượng Fluent Emoji + Solar. Chạy: python3 -m http.server 8765  rồi  node tests/icons.js */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/index.html';
let pass = 0, fail = 0; const fails = [];
function ok(c, n, x) { if (c) pass++; else { fail++; fails.push(n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 400) : '')); } }
(async () => {
  const browser = await chromium.launch(); const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
  await p.addInitScript(() => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.clear(); localStorage.setItem('tc_cloud_gate_skip', '1'); localStorage.setItem('tc_icon_style', 'flat');
    localStorage.setItem('tc_wallets', JSON.stringify([{ id: 1, name: 'Tiền mặt', type: 'cash', balance: 100000 }]));
    localStorage.setItem('tc_custom_cats', JSON.stringify({ chi: { groups: [{ name: 'Thú cưng', emoji: '🐶', items: [['Thức ăn', '🦴'], ['Lạ', '🫎']] }], add: {}, hidden: [] } }));
    localStorage.setItem('tc_txs', JSON.stringify([{ id: 1, type: 'chi', amount: 50000, group: 'Ăn uống', item: 'Ăn trưa', icon: 'e:🍜', walletId: 1, date: new Date().toISOString().slice(0, 10) }])); } });
  await p.goto(BASE); await p.waitForTimeout(1200);
  const r = await p.evaluate(() => ({ nav: !!document.querySelector('#nav-home svg.si,.tab svg.si'), tx: !!document.querySelector('#recentList .tx-icon svg.fe'),
    sizeOk: (() => { const s = document.querySelector('#recentList .tx-icon svg.fe'); const b = s && s.getBoundingClientRect(); return b && b.width >= 16 && b.width <= 30; })(),
    count: Object.keys(window.FLUENT_EMOJI).length, solar: Object.keys(window.SOLAR_ICONS).length }));
  ok(r.nav && r.tx && r.sizeOk && r.count >= 140 && r.solar >= 26, 'icon giao diện (Solar) và icon hạng mục (Fluent) hiện, đúng cỡ', r);
  const c = await p.evaluate(() => { showScreen('add'); openCatSheet(); const sheet = document.getElementById('catSheet').innerHTML; closeCatSheet();
    return { custom: sheet.includes('Thú cưng'), bone: /Thức ăn/.test(sheet), fallback: (() => { const t = icon('e:🫎', '#000', 20); return /🫎/.test(t) && !/svg/.test(t); })(), sheetSvg: (sheet.match(/svg class="fe"/g) || []).length }; });
  ok(c.custom && c.bone && c.fallback, 'hạng mục tự tạo vẫn hiện; emoji không có trong bộ thì giữ emoji gốc', c);
  await p.waitForTimeout(100);
  ok(await p.evaluate(async () => { showScreen('add'); openCatSheet(); await new Promise(r => setTimeout(r, 50)); const n = document.querySelectorAll('#catSheet .emo-ic svg.fe').length; closeCatSheet(); return n > 20; }), 'bảng chọn hạng mục dùng icon Fluent');
  ok(await p.evaluate(async () => { openCatGroupAdd(); await new Promise(r => setTimeout(r, 50)); const n = document.querySelectorAll('.emo-pick button svg.fe').length; closeAppModal(); return n > 10; }), 'bảng chọn emoji khi tạo hạng mục cũng dùng icon mới');
  ok(await p.evaluate(() => /Fluent Emoji/.test(document.querySelector('.icon-credits').textContent) && /CC BY 4.0/.test(document.querySelector('.icon-credits').textContent)), 'có ghi công tác giả biểu tượng theo giấy phép');
  /* chuyển về emoji của máy */
  ok(await p.evaluate(() => { toggleIconStyle(); const n = document.querySelectorAll('.is-opt').length; closeAppModal(); return n === 4; }), 'bấm Kiểu biểu tượng → bảng chọn 4 kiểu có xem trước');
  /* kiểu 3D: ảnh tải được, mất mạng vẫn hiện */
  await p.evaluate(() => setIconStyle('3d')); await p.waitForTimeout(1500);
  const d3 = await p.evaluate(async () => { const img = document.querySelector('#recentList img.fe3d'); if (!img) return { img: false }; await (img.decode ? img.decode().catch(() => {}) : 0);
    return { img: true, w: img.naturalWidth, size: Math.round(img.getBoundingClientRect().width), sub: document.getElementById('more-iconstyle').innerText }; });
  ok(d3.img && d3.w === 96 && d3.size >= 16 && d3.size <= 34 && /3D/.test(d3.sub), 'kiểu 3D: ảnh 3D hiện đúng cỡ', d3);
  await p.waitForTimeout(4500); await ctx.setOffline(true); await p.reload(); await p.waitForTimeout(1500);
  ok(await p.evaluate(async () => { showScreen('add'); openCatSheet(); await new Promise(r => setTimeout(r, 300)); const imgs = [...document.querySelectorAll('#catSheet img.fe3d')]; await Promise.all(imgs.slice(0, 30).map(i => i.decode().catch(() => {}))); const bad = imgs.slice(0, 30).filter(i => !i.naturalWidth).length; closeCatSheet(); return imgs.length > 20 && bad === 0; }), 'kiểu 3D: mất mạng vẫn hiện đủ ảnh (đã lưu sẵn)');
  await ctx.setOffline(false);
  await p.evaluate(() => setIconStyle('native')); await p.waitForTimeout(1300);
  const n = await p.evaluate(() => ({ native: iconNative(), noFe: !document.querySelector('svg.fe'), noSi: !document.querySelector('svg.si'), emoji: /🍜/.test(document.getElementById('recentList').innerText), sub: document.getElementById('more-iconstyle').innerText }));
  ok(n.native && n.noFe && !n.noSi && n.emoji && /Emoji của máy/.test(n.sub), 'Emoji của máy: hạng mục dùng emoji gốc, icon giao diện vẫn là Solar', n);
  await p.evaluate(() => setIconStyle('flat')); await p.waitForTimeout(1300);
  ok(await p.evaluate(() => !iconNative() && !!document.querySelector('svg.fe')), 'chọn lại kiểu Phẳng → dùng bộ mới');
  /* offline vẫn có icon */
  await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.waitForTimeout(1000); await ctx.setOffline(true); await p.reload(); await p.waitForTimeout(1300);
  ok(await p.evaluate(() => !!window.FLUENT_EMOJI && !!document.querySelector('svg.fe')), 'tắt mạng vẫn có icon mới'); await ctx.setOffline(false);
  /* giao diện Tối giản / sáng không lỗi */
  for (const sk of ['mono', 'sky']) { await p.evaluate(s => chooseSkin(s), sk); await p.waitForTimeout(200); ok(await p.evaluate(() => { showScreen('home'); return !!document.querySelector('svg.fe'); }), 'giao diện ' + sk + ' vẫn hiện icon'); }
  ok(errs.length === 0, 'không lỗi JS', errs);
  /* v91: thanh điều hướng đặc/mảnh + ô màu Cài đặt */
  ok(await p.evaluate(() => { showScreen('report'); const vis = s => getComputedStyle(document.querySelector('.tab[data-s="report"] ' + s)).display !== 'none';
    const a = vis('.ni-on') && !vis('.ni-off'); const h = getComputedStyle(document.querySelector('.tab[data-s="home"] .ni-off')).display !== 'none';
    showScreen('more'); const b = document.querySelectorAll('#screen-more .mi-badge').length; const ic = getComputedStyle(document.querySelector('#more-acc svg.si')).color;
    return a && h && b === 0 && ic === 'rgb(255, 255, 255)'; }), 'thanh điều hướng: mục chọn icon đặc, mục khác nét mảnh; Cài đặt icon trắng trên ô màu (v123)');
  /* v120: ô icon hạng mục tô màu nhạt theo màu NHÓM (bỏ viền vàng v92), icon to hơn */
  const tint = await p.evaluate(() => { showScreen('add'); const t = document.querySelector('#catPicker .cat-emoji'); showScreen('home'); const xs = [...document.querySelectorAll('#recentList .tx-icon')];
    const bg = el => getComputedStyle(el).backgroundColor; const acc = g => { const h = GROUPS.chi.find(x => x.name === g).accent, n = parseInt(h.slice(1), 16); return (n >> 16) + ', ' + (n >> 8 & 255) + ', ' + (n & 255); };
    const rows = xs.map(x => { const it = x.closest('.tx-item'), tx = txs.find(t => it.innerText.includes(t.item)); return { bg: bg(x), g: tx && tx.group, bw: getComputedStyle(x).borderTopWidth }; });
    return { pick: t && bg(t), rows, okAcc: rows.every(r => !r.g || r.bg.includes(acc(r.g))), groups: (() => { openCatSheet(); const n = new Set([...document.querySelectorAll('#csBody .cs-ghead .cat-emoji')].map(bg)).size; closeCatSheet(); return n; })(), ems: parseFloat(getComputedStyle(xs[0].querySelector('.emo-ic')).fontSize) }; });
  ok(!!tint.pick && !/rgba\(0, 0, 0, 0\)|transparent/.test(tint.pick) && tint.okAcc && tint.groups >= 8 && tint.rows.every(r => parseFloat(r.bw) === 0) && tint.ems >= 22, 'icon hạng mục: ô màu nhạt theo màu nhóm, không viền vàng, icon to (≥22px)', tint);
  /* mặc định (chưa chọn gì) = Google Noto (v154) */
  const p3 = await (await browser.newContext()).newPage(); await p3.addInitScript(() => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.clear(); localStorage.setItem('tc_cloud_gate_skip', '1');
    localStorage.setItem('tc_wallets', JSON.stringify([{ id: 1, name: 'A', type: 'cash', balance: 0 }])); localStorage.setItem('tc_txs', JSON.stringify([{ id: 1, type: 'chi', amount: 1, group: 'Ăn uống', item: 'Ăn trưa', icon: 'e:🍜', walletId: 1, date: new Date().toISOString().slice(0, 10) }])); } });
  await p3.goto(BASE); await p3.waitForTimeout(1200);
  const nt = await p3.evaluate(async () => { const im = document.querySelector('#recentList img.fe'); if (im) await im.decode().catch(() => {});
    const thieu = []; await Promise.all(Object.values(FLUENT_3D).map(async n => { const i = new Image(); i.src = iconImg(n, 'noto'); await i.decode().catch(() => thieu.push(n)); }));
    return { st: iconStyle(), src: im && im.getAttribute('src'), w: im && im.naturalWidth, thieu, si: !!document.querySelector('svg.si'), la: /🫎/.test(icon('e:🫎', '#000', 20)), sub: document.getElementById('more-iconstyle').innerText }; });
  ok(nt.st === 'noto' && /^iconsnoto\//.test(nt.src) && nt.w === 96 && !nt.thieu.length && nt.si && nt.la && /Noto/.test(nt.sub), 'mặc định: Google Noto cho hạng mục, đủ 143 ảnh, emoji lạ giữ nguyên, icon giao diện Solar', nt);
  /* chủ app: bật Noto một lần dù trước đó chọn kiểu khác; đổi lại thì giữ */
  await p3.evaluate(() => { localStorage.setItem('tc_owner', '1'); localStorage.removeItem('tc_icon_v154'); localStorage.setItem('tc_icon_style', 'native'); }); await p3.reload(); await p3.waitForTimeout(900);
  const m1 = await p3.evaluate(() => { const s = iconStyle(); localStorage.setItem('tc_icon_style', 'native'); return s; }); await p3.reload(); await p3.waitForTimeout(900);
  ok(m1 === 'noto' && await p3.evaluate(() => iconStyle()) === 'native', 'bật Noto một lần cho máy đã chọn kiểu cũ, đổi lại Emoji của máy thì giữ');
  console.log((fail ? fails.map(f => '✘ ' + f).join('\n') + '\n' : '') + '✔ Đạt: ' + pass + '   ✘ Lỗi: ' + fail);
  await browser.close(); process.exit(fail ? 1 : 0);
})();
