/* Kiểm thử v120: bộ icon đẹp hơn (hạng mục tô màu theo nhóm, ví thường ô trắng + 3D, Cài đặt có ô nền)
   + làm đẹp 5 màn: Ngân sách, Thu chi định kỳ, Lịch sử liền khối, nút ảnh hoá đơn, Mục tiêu.
   Chạy: python3 -m http.server 8765  rồi  node tests/ui120.js */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/index.html';
let pass = 0, fail = 0; const fails = [];
function ok(c, n, x) { if (c) pass++; else { fail++; fails.push(n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 500) : '')); } }
const SEED = sk => {
  const D = k => { const x = new Date(); x.setDate(x.getDate() + k); return x.toISOString().slice(0, 10); };
  const ymNow = new Date().toISOString().slice(0, 7), day = new Date().getDate();
  return {
    tc_skin: sk, tc_cloud_gate_skip: '1', tc_onboarded: '1', tc_swipe_hint: '1', tc_last_backup: String(Date.now()),
    tc_wallets: JSON.stringify([{ id: 1, name: 'Tiền mặt', type: 'cash', balance: 2000000 }, { id: 2, name: 'Vietcombank', type: 'bank', balance: 9000000, bankCode: 'VCB' },
      { id: 3, name: 'ZaloPay', type: 'ewallet', balance: 100000 }, { id: 4, name: 'ShopeePay', type: 'ewallet', balance: 50000 }, { id: 5, name: 'VNPay', type: 'ewallet', balance: 0 },
      { id: 6, name: 'Ví lẻ', type: 'ewallet', balance: 10000 }, { id: 7, name: 'Thẻ TD', type: 'credit', balance: 0, limit: 10000000 }, { id: 8, name: 'Sổ TK', type: 'saving', balance: 5e7 },
      { id: 9, name: 'Ngân hàng A', type: 'bank', balance: 1000, bankCode: 'NHA', color: '#00733e' }]),
    tc_txs: JSON.stringify([{ id: 1, type: 'chi', amount: 1800000, group: 'Ăn uống', item: 'Ăn trưa', walletId: 1, date: D(0), time: '12:00' },
      { id: 2, type: 'chi', amount: 980000, group: 'Đi lại', item: 'Xăng xe', walletId: 1, date: D(0), time: '11:00' },
      { id: 3, type: 'chi', amount: 450000, group: 'Trang phục', item: 'Quần áo', walletId: 2, date: D(0), time: '10:00' },
      { id: 4, type: 'chi', amount: 650000, group: 'Dịch vụ sinh hoạt', item: 'Điện', walletId: 2, date: D(0), time: '09:00' }]),
    tc_budgets: JSON.stringify({ 'Ăn uống': 3000000, 'Đi lại': 1000000, 'Trang phục': 300000 }),
    tc_recurring: JSON.stringify([{ id: 11, type: 'chi', name: 'Tiền nhà', amount: 5000000, group: 'Nhà cửa', item: 'Thuê nhà', walletId: 2, day: 1, lastLoggedYm: null },
      { id: 12, type: 'thu', name: 'Lương', amount: 25000000, group: 'Lương', item: 'Lương', walletId: 2, day: 1, lastLoggedYm: ymNow },
      { id: 13, type: 'chi', name: 'Internet', amount: 220000, group: 'Dịch vụ sinh hoạt', item: 'Internet', walletId: 1, day: day < 28 ? day + 1 : 28, lastLoggedYm: day < 28 ? null : ymNow }]),
    tc_goals: JSON.stringify([{ id: 1, name: 'Du lịch', emoji: '✈️', target: 10000000, saved: 2500000, history: [] }])
  };
};
async function page(browser, sk) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.type() === 'prompt' ? d.accept('500.000') : d.type() === 'confirm' ? d.dismiss() : d.accept());
  await p.addInitScript(s => { if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded', '1'); localStorage.clear(); Object.entries(s).forEach(([k, v]) => localStorage.setItem(k, v)); }, SEED(sk));
  await p.goto(BASE); await p.waitForTimeout(1300); return { p, ctx, errs };
}
const CR = `(el,bgEl)=>{const L=c=>{const m=c.match(/[\\d.]+/g).map(Number);return m.slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);};const a=L(getComputedStyle(el).color),b=L(getComputedStyle(bgEl||el).backgroundColor);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);}`;
(async () => {
  const browser = await chromium.launch();
  let { p, ctx, errs } = await page(browser, 'gold');

  /* 1. icon hạng mục: tab Vay nợ cũng có ô màu riêng từng dòng */
  const vn = await p.evaluate(() => { showScreen('add'); openCatSheet(); csType = 'vayno'; renderCatSheet(); const b = [...document.querySelectorAll('#csBody .cs-row .cat-emoji')].map(e => getComputedStyle(e).backgroundColor); closeCatSheet(); return b; });
  ok(vn.length === 6 && new Set(vn).size === 6 && vn.every(c => !/rgba\(0, 0, 0, 0\)/.test(c)), '1 Chọn hạng mục › Vay nợ: mỗi dòng một ô màu nhạt riêng', vn);
  const ts = await p.evaluate(() => { showScreen('home'); const e = [...document.querySelectorAll('#topSpendList .ts-row .tx-icon')]; return e.map(x => getComputedStyle(x).backgroundColor); });
  ok(ts.length >= 3 && new Set(ts).size === ts.length, '2 Chi tiêu lớn nhất: icon từng nhóm có màu nền riêng theo nhóm', ts);

  /* 2. ví thường: ô trắng + biểu tượng 3D; ví điện tử quen thuộc = ô màu thương hiệu */
  await p.evaluate(c => { window.__CR = c; }, CR);
  const wl = await p.evaluate(() => new Promise(res => { showScreen('accounts'); setAccView('list'); setTimeout(() => {
    const rows = [...document.querySelectorAll('#accList .acc-row')].map(r => { const n = r.querySelector('.acc-n').textContent, im = r.querySelector('.bk-logo img'), tx = r.querySelector('.bk-txt'), code = r.querySelector('.acc-ic.wb-txt');
      return n + ':' + (im ? im.getAttribute('src').split('/').pop().replace('.webp', '') : tx ? tx.textContent : code ? 'mã ' + code.textContent : '-'); });
    const sizes = [...new Set([...document.querySelectorAll('#accList .acc-row')].map(r => { const b = r.querySelector('.bk-logo,.acc-ic').getBoundingClientRect(); return Math.round(b.width) + 'x' + Math.round(b.height); }))];
    const d3 = [...document.querySelectorAll('#accList .bk-3d')], bg3 = d3.map(e => getComputedStyle(e).backgroundColor);
    const loaded = [...document.querySelectorAll('#accList .bk-logo img')].every(i => i.complete && i.naturalWidth > 0);
    const crs = [...document.querySelectorAll('#accList .bk-2l')].map(e => Math.round(eval(window.__CR)(e) * 10) / 10);
    setAccView('card'); const cards = document.querySelectorAll('#accList .wcard').length, cardIc = document.querySelectorAll('#accList .wcard .wc-logo').length, cardCode = document.querySelectorAll('#accList .wcard .wc-ic').length; setAccView('list');
    openWalletQuick(1); const q = !!document.querySelector('#appModal .wq-h .bk-3d img[src$="dollar-banknote.webp"]'); closeAppModal();
    res({ rows, sizes, bg3, loaded, crs, cards, cardIc, cardCode, q }); }, 700); }).catch(e => ({ err: e.message })));
  ok(wl.rows && wl.rows.join('|') === 'Tiền mặt:dollar-banknote|Vietcombank:vcb|ZaloPay:ZaloPay|ShopeePay:ShopeePay|VNPay:VNPAY|Ví lẻ:purse|Ngân hàng A:mã NHA|Thẻ TD:credit-card|Sổ TK:money-bag', '3 ví thường: tiền mặt 💵, ví khác 👛, thẻ 💳, tiết kiệm 💰; ZaloPay/ShopeePay/VNPay ô chữ; ngân hàng chưa có logo giữ ô mã', wl);
  ok(wl.sizes && wl.sizes.length === 1 && wl.sizes[0] === '38x38' && wl.loaded && wl.bg3.every(c => c === 'rgb(255, 255, 255)') && wl.crs.length === 3 && wl.crs.every(x => x >= 4.5), '4 mọi ô ví cùng cỡ 38×38, ảnh 3D tải được, nền trắng như logo ngân hàng, ô chữ ví điện tử đủ rõ', wl);
  ok(wl.cards === 9 && wl.cardIc === 8 && wl.cardCode === 1 && wl.q, '5 dạng thẻ + xem nhanh cũng dùng biểu tượng mới', wl);

  /* 3. Cài đặt (v123): icon trắng trong ô vuông màu đậm, mỗi mục một màu */
  const st = await p.evaluate(() => { showScreen('more'); const sp = [...document.querySelectorAll('#screen-more .more-item>span:first-child:not(.pf-av)')].filter(s => s.offsetParent && s.querySelector('svg'));
    const sz = [...new Set(sp.map(s => { const b = s.getBoundingClientRect(); return Math.round(b.width) + 'x' + Math.round(b.height); }))];
    const lum = c => { const l = c.match(/\d+/g).slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * l[0] + .7152 * l[1] + .0722 * l[2]; };
    return { n: sp.length, sz, cr: Math.min(...sp.map(s => 1.05 / (lum(getComputedStyle(s).backgroundColor) + .05))), bg: [...new Set(sp.map(s => getComputedStyle(s).backgroundColor))], col: getComputedStyle(document.querySelector('#more-acc svg.si')).color }; });
  ok(st.n >= 15 && st.sz.join() === '34x34' && st.bg.length >= 8 && st.cr >= 3 && st.col === 'rgb(255, 255, 255)', '6 Cài đặt (v123): icon trắng trong ô 34×34 màu đậm, đủ nổi (≥3:1)', st);

  /* 4. Ngân sách */
  const bd = await p.evaluate(() => { showScreen('budget'); renderBudget(); const s = document.querySelector('#budgetList .bd-sum');
    return { sum: s && s.innerText.replace(/\s+/g, ' '), today: !!s.querySelector('.bd-today'), cards: [...document.querySelectorAll('#budgetList .bd-card .bd-n')].map(e => e.textContent), pills: [...document.querySelectorAll('#budgetList .bd-pill')].map(e => e.textContent + ':' + e.className.split(' ').pop()),
      over: (document.querySelector('#budgetList .bd-card .bd-line .neg') || {}).textContent, unset: document.querySelectorAll('#budgetList .bd-list .bd-r').length, hidden: getComputedStyle(document.querySelector('#screen-budget .summary-total')).display }; });
  const dim = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate(), left = dim - new Date().getDate() + 1, perDay = Math.floor((4300000 - 3230000) / left / 1000) * 1000;
  ok(bd.sum && /Đã chi tháng \d+ 3\.230\.000 Ngân sách 4\.300\.000/.test(bd.sum) && bd.sum.includes('Nhóm chưa đặt ngân sách: đã chi thêm 650.000') && (left === 1 ? bd.sum.includes('Còn lại 1.070.000 cho hôm nay') : bd.sum.includes('Còn lại 1.070.000 cho ' + left + ' ngày') && bd.sum.includes(perDay.toLocaleString('vi-VN') + '/ngày')) && bd.today && bd.hidden === 'none', '7 Ngân sách: thẻ tổng có đã chi / ngân sách / còn lại / nên chi tối đa mỗi ngày + vạch hôm nay', bd);
  ok(bd.cards.join() === 'Trang phục,Đi lại,Ăn uống' && bd.pills.join() === '150%:bad,98%:bad,60%:ok' && bd.over === 'Vượt 150.000', '8 Ngân sách: "Đang theo dõi" xếp theo % đã dùng, vượt mức báo đỏ', bd);
  const bd2 = await p.evaluate(() => { const r = [...document.querySelectorAll('#budgetList .bd-list .bd-r')].find(x => x.innerText.includes('Dịch vụ sinh hoạt')); const sub = r.querySelector('small').textContent;
    const inp = r.querySelector('.bd-in'); inp.value = '800000'; inp.dispatchEvent(new Event('input')); const shown = inp.value; inp.dispatchEvent(new Event('change'));
    return { sub, shown, b: budgets['Dịch vụ sinh hoạt'], cards: document.querySelectorAll('#budgetList .bd-card').length, unset: document.querySelectorAll('#budgetList .bd-list .bd-r').length }; });
  ok(bd2.sub === 'Tháng này đã chi 650.000' && bd2.shown === '800.000' && bd2.b === 800000 && bd2.cards === 4 && bd2.unset === bd.unset - 1, '9 Ngân sách: đặt mức ở danh sách "Chưa đặt" → nhảy lên "Đang theo dõi", ô nhập tự chấm nghìn', bd2);

  const bd3 = await p.evaluate(() => { budgets['item:Con cái|Học phí'] = 500000; renderBudget(); const c = [...document.querySelectorAll('#budgetList .bd-card')].find(x => x.innerText.includes('Con cái'));
    const pill = c && !!c.querySelector('.bd-pill'); toggleBudEdit('Con cái'); const c2 = [...document.querySelectorAll('.bd-card')].find(x => x.innerText.includes('Con cái'));
    const r = { card: !!c, pill, tog: c2 && c2.querySelector('.ib-toggle').textContent, inUnset: [...document.querySelectorAll('#budgetList .bd-list .bd-r')].some(x => x.innerText.includes('Con cái')) }; delete budgets['item:Con cái|Học phí']; renderBudget(); return r; });
  ok(bd3.card && !bd3.pill && /theo từng mục \(1\)/.test(bd3.tog) && !bd3.inUnset, '9b Ngân sách: nhóm chỉ đặt mức theo từng mục vẫn hiện ở "Đang theo dõi" (không mất mức đã đặt)', bd3);
  /* 5. Thu chi định kỳ */
  const rc = await p.evaluate(() => { showScreen('recurring'); renderRecurring(); const rows = [...document.querySelectorAll('#recurList .rc2')];
    return { sum: document.querySelector('#recurList .rc2-sum').innerText.replace(/\s+/g, ' '), rows: rows.map(r => r.querySelector('.rc2-m b').textContent + ':' + (r.querySelector('.rc2-go') ? 'nút ' + r.querySelector('.rc2-go').textContent : r.querySelector('.rc2-st').textContent)),
      tint: rows.map(r => getComputedStyle(r.querySelector('.tx-icon')).backgroundColor) }; });
  ok(rc.sum === 'Thu cố định / tháng +25.000.000 Chi cố định / tháng −5.220.000', '10 Định kỳ: tổng thu / chi cố định mỗi tháng', rc);
  ok(rc.rows[0] === 'Tiền nhà:nút Ghi 01/' + new Date().toISOString().slice(5, 7) && /^Lương:✓ Đã ghi T\d+$/.test(rc.rows[1]) && /^Internet:(còn 1 ngày|✓ Đã ghi T\d+)$/.test(rc.rows[2]) && new Set(rc.tint).size === 3, '11 Định kỳ: trạng thái tháng này (nút Ghi / đã ghi / còn N ngày), icon theo hạng mục', rc);
  const rc2 = await p.evaluate(() => { const n = txs.length, bal = wallets.find(w => w.id === 2).balance; document.querySelector('#recurList .rc2-go').click();
    return { add: txs.length - n, t: txs[0].item + ':' + txs[0].amount + ':' + txs[0].date.slice(8), bal: bal - wallets.find(w => w.id === 2).balance, st: document.querySelector('#recurList .rc2 .rc2-st').textContent }; });
  ok(rc2.add === 1 && rc2.t === 'Thuê nhà:5000000:01' && rc2.bal === 5000000 && /Đã ghi/.test(rc2.st), '12 Định kỳ: bấm "Ghi" → ghi đúng ngày đến hạn, trừ ví, chuyển sang "Đã ghi"', rc2);

  /* 6. Lịch sử: giao dịch cùng ngày liền một khối */
  const hs = await p.evaluate(() => { showScreen('history'); renderHistory(); const g = document.querySelector('#historyList .day-group'), it = [...g.querySelectorAll('.tx-item')], r = e => getComputedStyle(e);
    return { n: it.length, first: r(it[0]).borderTopLeftRadius + '/' + r(it[0]).borderBottomLeftRadius, mid: r(it[1]).borderTopLeftRadius, last: r(it[it.length - 1]).borderBottomLeftRadius, gap: Math.round(it[1].getBoundingClientRect().top - it[0].getBoundingClientRect().bottom) }; });
  ok(hs.n >= 3 && hs.first === '14px/0px' && hs.mid === '0px' && hs.last === '14px' && hs.gap === 0, '13 Lịch sử: giao dịch cùng ngày liền một khối (bo góc đầu/cuối, không hở)', hs);

  /* 7. nút ảnh hoá đơn thay ô "Choose File" */
  const rb = await p.evaluate(() => { showScreen('add'); const i = document.getElementById('receiptInput'), b = document.querySelector('#receiptField .rcpt-btn'); return { btn: !!b && b.offsetHeight > 30, txt: b && b.textContent, inW: i.getBoundingClientRect().width }; });
  const [fc] = await Promise.all([p.waitForEvent('filechooser', { timeout: 3000 }).catch(() => null), p.click('#receiptField .rcpt-btn')]);
  ok(rb.btn && /Chụp hoặc chọn ảnh hoá đơn/.test(rb.txt) && rb.inW <= 1 && !!fc, '14 Ảnh hoá đơn: nút gọn mở hộp chọn ảnh, ẩn ô "Choose File" mặc định', rb);

  /* 8. Mục tiêu */
  const gl = await p.evaluate(() => { showScreen('goals'); renderGoals(); const c = document.querySelector('#goalList .goal-card'), ring = c.querySelector('.gl-ring');
    return { ring: ring && ring.style.backgroundImage, emo: ring && ring.querySelector('.gl-emo').textContent, btns: [...c.querySelectorAll('.gl-acts button')].map(b => b.textContent || b.getAttribute('aria-label')).join('|') }; });
  ok(/conic-gradient/.test(gl.ring) && /90deg/.test(gl.ring) && gl.emo === '✈️' && gl.btns === '+ Góp thêm|− Rút bớt|Sửa|Xoá mục tiêu', '15 Mục tiêu: vòng tiến độ 25% quanh biểu tượng + hàng nút', gl);
  const gl2 = await p.evaluate(() => { document.querySelector('#goalList .gl-add').click(); return { saved: goals[0].saved, ring: document.querySelector('#goalList .gl-ring').style.backgroundImage }; });
  ok(gl2.saved === 3000000 && /108deg/.test(gl2.ring), '16 Mục tiêu: "+ Góp thêm" cộng tiền, vòng cập nhật (30%)', gl2);
  ok(!errs.length, '17 không lỗi JS (giao diện vàng)', errs); await ctx.close();

  /* 9. giao diện sáng: nút mới chữ đủ rõ, ô Cài đặt theo màu chủ đạo */
  for (const sk of ['sky', 'apple', 'red', 'mono', 'dem', 'ngoc']) {
    ({ p, ctx, errs } = await page(browser, sk));
    const c = await p.evaluate(cr => { const f = eval(cr); showScreen('recurring'); renderRecurring(); const go = document.querySelector('#recurList .rc2-go');
      showScreen('goals'); renderGoals(); const add = document.querySelector('#goalList .gl-add'); showScreen('budget'); renderBudget(); const pill = document.querySelector('#budgetList .bd-pill');
      showScreen('more'); const s = document.querySelector('#more-acc>span:first-child');
      return { go: Math.round(f(go) * 10) / 10, add: Math.round(f(add) * 10) / 10, pill: Math.round(f(pill, document.querySelector('#budgetList .bd-card')) * 10) / 10, tile: getComputedStyle(s).backgroundColor, icon: getComputedStyle(s.querySelector('svg')).color }; }, CR);
    ok(c.go >= 4.5 && c.add >= 4.5 && c.pill >= 3 && !/rgba\(0, 0, 0, 0\)/.test(c.tile), '18 ' + sk + ': nút Ghi / Góp thêm chữ rõ (≥4,5:1), ô icon Cài đặt có nền', c);
    ok(!errs.length, '19 ' + sk + ': không lỗi JS', errs); await ctx.close();
  }
  await browser.close();
  console.log('✔ Đạt: ' + pass + '   ✘ Lỗi: ' + fail); fails.forEach(f => console.log('  ✗ ' + f)); process.exit(fail ? 1 : 0);
})();
