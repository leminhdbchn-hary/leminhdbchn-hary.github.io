/* Kiểm thử v117: giao diện đẹp hơn – biểu đồ Thu–Chi 6 tháng (chú thích đúng màu, số trên cột, tóm tắt),
   "Chi tiêu lớn nhất" có thanh tỷ lệ, biểu tượng ví có màu (mã ngân hàng, chữ đủ rõ ở mọi giao diện).
   Chạy: python3 -m http.server 8765  rồi  node tests/ui117.js */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/index.html';
let pass = 0, fail = 0; const fails = [];
function ok(c, n, x) { if (c) pass++; else { fail++; fails.push(n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 600) : '')); } }
(async () => {
  const browser = await chromium.launch();
  for (const sk of ['gold', 'red', 'apple', 'mono', 'dem', 'ngoc']) {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 } }); const p = await c.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.dismiss());
    await p.addInitScript(s => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1'); localStorage.setItem('tc_skin', s); ['tc_cloud_gate_skip', 'tc_onboarded', 'tc_swipe_hint'].forEach(k => localStorage.setItem(k, '1')); localStorage.setItem('tc_last_backup', String(Date.now()));
      const M = (k, day) => { const x = new Date(); x.setDate(1); x.setMonth(x.getMonth() + k); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0'); };
      localStorage.setItem('tc_wallets', JSON.stringify([{ id: 1, name: 'Tiền mặt', type: 'cash', balance: 2000000 }, { id: 2, name: 'Ngân hàng A', type: 'bank', balance: 9000000, bankCode: 'NHA', color: '#00733e' }, { id: 3, name: 'Quỹ tín dụng', type: 'bank', balance: 1000000, bankCode: 'QTDND', color: '#f5c400' }, { id: 4, name: 'ShopeePay', type: 'ewallet', balance: 500000 }, { id: 5, name: 'Thẻ TD', type: 'credit', balance: 0, limit: 20000000 }]));
      const T = [{ id: 1, type: 'chi', amount: 600000, group: 'Ăn uống', item: 'Ăn trưa', walletId: 1, date: M(0, 1) }, { id: 2, type: 'chi', amount: 300000, group: 'Ăn uống', item: 'Cafe', walletId: 1, date: M(0, 1) }, { id: 3, type: 'chi', amount: 600000, group: 'Đi lại', item: 'Xăng xe', walletId: 1, date: M(0, 1) },
        { id: 4, type: 'thu', amount: 25000000, group: 'Lương', item: 'Lương', walletId: 2, date: M(0, 1) }, { id: 5, type: 'thu', amount: 25000000, group: 'Lương', item: 'Lương', walletId: 2, date: M(-1, 5) }, { id: 6, type: 'chi', amount: 9700000, group: 'Ăn uống', item: 'Ăn trưa', walletId: 1, date: M(-1, 6) }];
      localStorage.setItem('tc_txs', JSON.stringify(T)); }, sk);
    await p.goto(BASE); await p.waitForTimeout(1500);
    const tr = await p.evaluate(() => { showScreen('report'); const b = [...document.querySelectorAll('.period-tabs button')].find(x => x.textContent.trim() === 'Tháng'); setPeriod('month', b);
      const bg = el => getComputedStyle(el).backgroundColor, R = document.getElementById('repTrend'); const cols = [...R.querySelectorAll('.trend-col')];
      const bt = R.querySelector('.trend-col.cur .tb-t'), bc = R.querySelector('.trend-col.cur .tb-c');
      return { n: cols.length, legT: bg(R.querySelector('.trend-leg i.tb-t')), legC: bg(R.querySelector('.trend-leg i.tb-c')), barT: bg(bt), barC: bc && bg(bc), leg: R.querySelector('.trend-leg').innerText,
        v: cols.map(c => c.querySelector('.trend-v').textContent), zeroH: R.querySelector('.trend-col .tb-t.z') ? R.querySelector('.trend-col .tb-t.z').getBoundingClientRect().height : -1,
        cur: cols[5].classList.contains('cur'), sum: R.querySelector('.trend-sum').innerText.replace(/\s+/g, ' '), tap: R.querySelectorAll('.trend-tap').length }; });
    ok(tr.n === 6 && tr.legT === tr.barT && tr.legC === tr.barC && tr.barT !== tr.barC && !/🟩|🟥/.test(tr.leg), sk + ': chú thích biểu đồ đúng màu cột, Thu khác màu Chi', tr);
    ok(tr.v[5] === '1,5tr' && tr.v[4] === '9,7tr' && tr.v[0] === '' && tr.zeroH === 0 && tr.cur, sk + ': số chi trên cột, tháng trống không có vạch, tháng đang xem in đậm', tr);
    ok(/Thu 25tr/.test(tr.sum) && /Chi 1,5tr/.test(tr.sum) && /Còn lại 24tr/.test(tr.sum) && tr.tap === 6, sk + ': dòng tóm tắt tháng + cột vẫn bấm được', tr.sum);
    const ts = await p.evaluate(() => { showScreen('home'); const r = [...document.querySelectorAll('#topSpendList .ts-row')];
      return r.map(x => ({ n: x.querySelector('.ts-n').textContent, a: x.querySelector('.ts-a').textContent, w: x.querySelector('.ts-bar i').style.width, sub: x.querySelector('.ts-sub').innerText.replace(/\s+/g, ' ') })); });
    ok(ts.length === 2 && ts[0].n === 'Ăn uống' && ts[0].w === '60%' && /2 giao dịch 60% chi tháng/.test(ts[0].sub) && /1 giao dịch 40% chi tháng/.test(ts[1].sub), sk + ': Chi tiêu lớn nhất có thanh tỷ lệ + số giao dịch', ts);
    const wb = await p.evaluate(() => { showScreen('accounts'); if (typeof setAccView === 'function') setAccView('list');
      const L = c => { const m = c.match(/\d+(\.\d+)?/g).map(Number); return m.slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0); };
      const cr = el => { const a = L(getComputedStyle(el).color), b = L(getComputedStyle(el).backgroundColor); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
      const ics = [...document.querySelectorAll('#accList .acc-ic')];
      return { txt: ics.map(i => i.textContent.trim()), crs: ics.filter(i => i.classList.contains('wb-txt')).map(i => Math.round(cr(i) * 10) / 10), bgs: new Set(ics.map(i => getComputedStyle(i).backgroundColor)).size,
        d3: [...document.querySelectorAll('#accList .bk-3d img')].map(i => i.getAttribute('src').split('/').pop()).join(','), sp: (() => { const e = document.querySelector('#accList .bk-2l'); return e ? Math.round(cr(e) * 10) / 10 : 0; })(), sq: [...new Set([...document.querySelectorAll('#accList .acc-row')].map(r => { const b = r.querySelector('.bk-logo,.acc-ic').getBoundingClientRect(); return Math.round(b.width) + 'x' + Math.round(b.height); }))].join(),
        svgCol: ics.filter(i => i.querySelector('svg')).map(i => getComputedStyle(i.querySelector('svg')).color === getComputedStyle(i).getPropertyValue('--wbfg').trim().replace('#fff', 'rgb(255, 255, 255)').replace('#161616', 'rgb(22, 22, 22)')) }; });
    ok(wb.txt.includes('NHA') && wb.txt.includes('QTDND') && wb.crs.every(x => x >= 4.5), sk + ': ví ngân hàng chưa có logo hiện mã, chữ đủ rõ (≥4,5:1)', wb);
    ok(wb.d3 === 'dollar-banknote.webp,credit-card.webp' && wb.sp >= 4.5 && wb.sq === '38x38', sk + ': v120 ví thường = ô trắng + biểu tượng 3D, ShopeePay ô màu chữ rõ, mọi ô cùng cỡ', wb);
    ok(!errs.length, sk + ': không lỗi JS', errs);
    await c.close();
  }
  await browser.close();
  console.log('✔ Đạt: ' + pass + '   ✘ Lỗi: ' + fail); fails.forEach(f => console.log('  ✗ ' + f)); process.exit(fail ? 1 : 0);
})();
