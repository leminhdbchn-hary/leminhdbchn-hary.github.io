/* v147: hai giao diện mới Đêm vàng (dem), Ngọc sáng (ngoc). Chạy: node tests/skin147.js */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/index.html';
const D = k => { const x = new Date(); x.setDate(x.getDate() + k); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
const SEED = sk => ({ tc_skin: sk, tc_cloud_gate_skip: '1', tc_onboarded: '1', tc_swipe_hint: '1', tc_last_backup: String(Date.now()),
  tc_wallets: JSON.stringify([{ id: 1, name: 'Tiền mặt', type: 'cash', balance: 3000000 }, { id: 2, name: 'VCB', type: 'bank', balance: 20000000, bankCode: 'VCB' }]),
  tc_budgets: JSON.stringify({ 'Ăn uống': 1000000 }),
  tc_txs: JSON.stringify(Array.from({ length: 30 }, (_, i) => ({ id: i + 1, type: 'chi', amount: 900000, group: 'Ăn uống', item: 'Ăn trưa', walletId: 1, date: D(-i), time: '12:00' }))) });
let pass = 0; const fails = []; const ok = (c, t, x) => { if (c) pass++; else fails.push(t + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
(async () => {
  const browser = await chromium.launch();
  const open = async (sk, w, h) => { const ctx = await browser.newContext({ viewport: { width: w, height: h || 844 }, hasTouch: w < 800, isMobile: w < 800 }); const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await p.addInitScript(s => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1'); localStorage.clear(); Object.entries(s).forEach(([a, v]) => localStorage.setItem(a, v)); }, SEED(sk));
    await p.goto(BASE); await p.waitForTimeout(1600); return p; };
  await Promise.all([['dem', 'Đêm vàng', '#0a0b0d'], ['ngoc', 'Ngọc sáng', '#f3f5f2']].map(async ([sk, ten, nen]) => {
    /* 1. chọn trong Cài đặt, tải lại vẫn giữ */
    let p = await open('gold', 390);
    const r = await p.evaluate(s => { showScreen('more'); document.querySelector('.skin-opt[data-skin="' + s + '"]').click(); return { cls: document.documentElement.classList.contains('skin-' + s), css: !!document.getElementById('skinCss-' + s), meta: document.querySelector('meta[name="theme-color"]').content, act: document.querySelector('.skin-opt.active[data-skin]').dataset.skin, val: document.getElementById('more-skin').innerText, toast: document.getElementById('miniToast').textContent }; }, sk);
    ok(r.cls && r.css && r.meta === nen && r.act === sk && r.val.includes(ten) && r.toast.includes(ten), sk + ' 1 chọn trong Cài đặt', r);
    await p.reload(); await p.waitForTimeout(1200); ok(await p.evaluate(s => getSkin() === s, sk), sk + ' 1b tải lại vẫn giữ');
    await p.evaluate(() => chooseSkin('gold')); ok(await p.evaluate(() => !/skin-/.test(document.documentElement.className) && getComputedStyle(document.body, '::after').content === 'none'), sk + ' 1c về Vàng đen không còn dấu vết');
    await p.context().close();
    /* 2. điện thoại: thanh dưới nổi, không tràn ngang, cuộn hết vẫn đọc được dòng cuối */
    for (const w of [320, 390]) {
      p = await open(sk, w);
      const g = await p.evaluate(async () => { const b = document.querySelector('.tabbar').getBoundingClientRect(), out = [];
        for (const s of ['home', 'accounts', 'add', 'history', 'report', 'budget', 'recurring', 'debts', 'loans', 'more', 'goals']) { showScreen(s); await new Promise(r => setTimeout(r, 120)); if (document.documentElement.scrollWidth > innerWidth + 1) out.push(s); }
        showScreen('home'); await new Promise(r => setTimeout(r, 120)); scrollTo(0, 1e6); await new Promise(r => setTimeout(r, 200)); const e = [...document.querySelectorAll('#screen-home button')].filter(x => x.offsetHeight).pop().getBoundingClientRect();
        return { left: b.left, right: innerWidth - b.right, bottom: innerHeight - b.bottom, out, end: e.bottom, top: b.top }; });
      ok(g.left >= 10 && g.right >= 10 && g.bottom >= 10 && !g.out.length && g.end <= g.top, sk + ' 2 thanh nổi, không tràn ở ' + w + 'px', g);
      /* 3. chữ trên thẻ số dư đủ rõ với mọi màu của dải nền */
      const c = await p.evaluate(() => { const L = s => { const m = s.match(/[\d.]+/g).slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * m[0] + .7152 * m[1] + .0722 * m[2]; };
        const q = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05); const bad = [];
        for (const sel of ['#screen-home .balance-card', '.total-card']) { const el = document.querySelector(sel); const bg = getComputedStyle(el).backgroundImage.match(/rgb\([^)]*\)/g).map(L);
          el.querySelectorAll('*').forEach(e => { const t = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.nodeValue.trim()).join(''); if (!t) return; const m = Math.min(...bg.map(b => q(L(getComputedStyle(e).color), b))); if (m < 3) bad.push(t.slice(0, 20) + ' ' + m.toFixed(2)); }); } return bad; });
      ok(!c.length, sk + ' 3 chữ trên thẻ số dư đủ rõ', c);
      ok(!p.errs.length, sk + ' không lỗi JS', p.errs); await p.context().close();
    }
    /* 4. máy tính: thanh bên trái, không có lớp mờ đáy */
    p = await open(sk, 1400, 900);
    const d = await p.evaluate(() => { const b = document.querySelector('.tabbar').getBoundingClientRect(); return { l: b.left, h: b.height, after: getComputedStyle(document.body, '::after').content, of: document.documentElement.scrollWidth > innerWidth + 1 }; });
    ok(d.l === 0 && d.h >= 899 && d.after === 'none' && !d.of, sk + ' 4 máy tính giữ thanh bên', d); await p.context().close();
  }));
  /* 5. thông báo đầu trang ở giao diện sáng: chữ phải khác nền trắng */
  for (const sk of ['sky', 'ngoc']) { const p = await open(sk, 390); const c = await p.evaluate(() => getComputedStyle(document.getElementById('rwToast')).color); ok(await p.evaluate(() => getComputedStyle(document.getElementById('famDirIn')).color === 'rgb(161, 48, 108)'), '5b nút Nhận từ đọc được: ' + sk); ok(c !== 'rgb(255, 255, 255)', '5 thông báo đầu trang đọc được: ' + sk, c); await p.context().close(); }
  console.log((fails.length ? fails.map(f => '✘ ' + f).join('\n') + '\n' : '') + '✔ Đạt: ' + pass + '   ✘ Lỗi: ' + fails.length);
  await browser.close(); process.exit(fails.length ? 1 : 0);
})();
