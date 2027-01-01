/* Kiểm thử v121: gửi tiết kiệm phải chọn ví lấy tiền; sửa sổ (đổi số tiền / đổi ví) tự trừ – hoàn ví;
   xoá sổ: rút tiền về ví hoặc huỷ hẳn vì nhập nhầm (hoàn tiền về ví đã trừ).
   Chạy: python3 -m http.server 8765  rồi  node tests/savings121.js */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/index.html';
let pass = 0, fail = 0; const fails = [];
function ok(c, n, x) { if (c) pass++; else { fail++; fails.push(n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 600) : '')); } }
const D = k => { const x = new Date(); x.setDate(x.getDate() + k); return x.toISOString().slice(0, 10); };
const SEED = extra => Object.assign({
  tc_cloud_gate_skip: '1', tc_onboarded: '1', tc_swipe_hint: '1', tc_last_backup: String(Date.now()),
  tc_wallets: JSON.stringify([{ id: 1, name: 'Tiền mặt', type: 'cash', balance: 5000000 }, { id: 2, name: 'Vietcombank', type: 'bank', balance: 100000000, bankCode: 'VCB' },
    { id: 3, name: 'Thẻ TD', type: 'credit', balance: 0 },
    { id: 4, name: 'Sổ cũ', type: 'saving', balance: 30000000, rate: 5, termMonths: 6, depositDate: D(-20), maturityDate: D(160), payTiming: 'end', maturityAction: 'renew_all' }]),
  tc_txs: '[]'
}, extra || {});
async function page(browser, extra, dlg) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); const errs = [], msgs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('dialog', d => { msgs.push(d.message()); (dlg && dlg(d)) || (d.type() === 'confirm' ? d.dismiss() : d.accept()); });
  await p.addInitScript(s => { if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded', '1'); localStorage.clear(); Object.entries(s).forEach(([k, v]) => localStorage.setItem(k, v)); }, SEED(extra));
  await p.goto(BASE); await p.waitForTimeout(1200); return { p, ctx, errs, msgs };
}
const W = `n=>wallets.find(w=>w.name===n)`;
(async () => {
  const browser = await chromium.launch();
  let { p, ctx, errs, msgs } = await page(browser);

  /* 1. form thêm sổ: ô "Lấy tiền gửi từ ví" ở đầu, có lựa chọn "Sổ đã có từ trước", không có sổ/thẻ tín dụng */
  let r = await p.evaluate(() => {
    showScreen('accounts'); toggleAccForm(); selectWType('saving');
    const sf = document.getElementById('savingFields'), s = document.getElementById('savSourceWallet');
    return { first: sf.querySelector('select') === s, req: /\*/.test(sf.querySelector('.sav-src-l').textContent), opts: [...s.options].map(o => o.value + ':' + o.textContent), def: s.value,
      vis: s.getBoundingClientRect().height > 20 };
  });
  ok(r.first && r.req && r.vis, '1 ô ví lấy tiền đứng đầu phần tiết kiệm, có dấu bắt buộc', r);
  ok(r.def === '' && r.opts.some(o => /^1:Tiền mặt/.test(o)) && r.opts.some(o => /^2:Vietcombank/.test(o)) && r.opts.some(o => /^__none:Sổ đã có từ trước/.test(o)) && !r.opts.some(o => /Thẻ TD|Sổ cũ/.test(o)), '1b lựa chọn ví đúng (không có thẻ TD, sổ khác)', r.opts);

  /* 2. chưa chọn ví → báo lỗi, không tạo sổ */
  r = await p.evaluate(() => {
    const set = (i, v) => { document.getElementById(i).value = v; };
    set('accNameInput', 'Sổ VCB 6T'); set('accBalInput', '20.000.000'); set('savRate', '5.5'); set('savTerm', '6');
    const n0 = wallets.length; saveAccount(); return { n: wallets.length - n0 };
  });
  ok(r.n === 0 && msgs.some(m => /chọn ví lấy tiền/.test(m)), '2 chưa chọn ví lấy tiền → nhắc, không tạo sổ', { r, msgs });

  /* 3. chọn Vietcombank → gợi ý số dư còn lại; lưu → trừ ví, có giao dịch Gửi tiết kiệm gắn với sổ */
  r = await p.evaluate(() => {
    const s = document.getElementById('savSourceWallet'); s.value = '2'; s.dispatchEvent(new Event('change', { bubbles: true }));
    const hint = document.getElementById('savSrcHint').textContent;
    saveAccount();
    const so = wallets.find(w => w.name === 'Sổ VCB 6T'), t = txs.find(x => x.note === 'Gửi tiết kiệm: Sổ VCB 6T');
    return { hint, vcb: wallets.find(w => w.id === 2).balance, so: so && so.balance, src: so && so.sourceWalletId, link: !!(t && so && so.depTxId === t.id && t.savOf === so.id && t.fromName === 'Vietcombank' && t.amount === 20000000) };
  });
  ok(/Vietcombank còn 100\.000\.000( VND)?.*còn 80\.000\.000( VND)?/.test(r.hint), '3 gợi ý: ví còn bao nhiêu sau khi gửi', r.hint);
  ok(r.vcb === 80000000 && r.so === 20000000 && r.src === '2' && r.link, '3b gửi tiết kiệm trừ Vietcombank 20tr, giao dịch gắn với sổ', r);

  /* 4. ví không đủ tiền → hỏi xác nhận (Huỷ = không tạo) */
  msgs.length = 0;
  r = await p.evaluate(() => {
    toggleAccForm(); selectWType('saving');
    const set = (i, v) => { document.getElementById(i).value = v; };
    set('accNameInput', 'Sổ lớn'); set('accBalInput', '9.000.000'); set('savSourceWallet', '1'); savSrcHint();
    const hint = document.getElementById('savSrcHint'); const h = { t: hint.textContent, bad: hint.classList.contains('bad') };
    const n0 = wallets.length; saveAccount(); return { h, n: wallets.length - n0, cash: wallets.find(w => w.id === 1).balance };
  });
  ok(r.h.bad && /thiếu 4\.000\.000( VND)?/.test(r.h.t) && r.n === 0 && r.cash === 5000000 && msgs.some(m => /chỉ còn 5\.000\.000( VND)?/.test(m)), '4 ví thiếu tiền → cảnh báo đỏ + hỏi lại, Huỷ thì không tạo', { r, msgs });

  /* 5. "Sổ đã có từ trước" → không trừ ví nào */
  r = await p.evaluate(() => {
    document.getElementById('accNameInput').value = 'Sổ nhà'; document.getElementById('accBalInput').value = '9.000.000'; document.getElementById('savSourceWallet').value = '__none';
    const tot0 = wallets.filter(w => w.type !== 'saving').reduce((s, w) => s + w.balance, 0); saveAccount();
    const so = wallets.find(w => w.name === 'Sổ nhà');
    return { so: so && so.balance, same: wallets.filter(w => w.type !== 'saving').reduce((s, w) => s + w.balance, 0) === tot0, src: so && so.sourceWalletId, tx: txs.some(t => /Sổ nhà/.test(t.note || '')) };
  });
  ok(r.so === 9000000 && r.same && r.src === null && !r.tx, '5 sổ đã có từ trước: không trừ ví, không ghi giao dịch', r);

  /* 6. sửa sổ: tăng 20tr → 25tr (cùng ví) → báo trước "trừ 5.000.000 từ Vietcombank", lưu xong trừ thêm 5tr, giao dịch thành 25tr */
  r = await p.evaluate(() => {
    const so = wallets.find(w => w.name === 'Sổ VCB 6T'); openWalletEdit(so.id);
    const out = { title: document.querySelector('#appModalBody h3').textContent, src: document.getElementById('weSrc').value, fx0: document.getElementById('weSavFx').textContent,
      del: !!document.querySelector('#appModalBody .we-del[onclick^="openSavDelete"]') };
    const b = document.getElementById('weBal'); b.value = '25.000.000'; b.dispatchEvent(new Event('input', { bubbles: true }));
    out.fx = document.getElementById('weSavFx').textContent; saveWalletEdit();
    const t = txs.find(x => x.id === so.depTxId);
    return Object.assign(out, { vcb: wallets.find(w => w.id === 2).balance, so: so.balance, tx: t && t.amount, n: txs.filter(x => x.savOf === so.id).length });
  });
  ok(r.title === 'Sửa sổ tiết kiệm' && r.src === '2' && /Đã trừ 20\.000\.000( VND)? từ Vietcombank/.test(r.fx0) && r.del, '6 màn sửa sổ: tiêu đề, ví lấy tiền đang chọn, đã trừ bao nhiêu, có nút xoá sổ', r);
  ok(/trừ 5\.000\.000( VND)? từ Vietcombank/.test(r.fx) && r.vcb === 75000000 && r.so === 25000000 && r.tx === 25000000 && r.n === 1, '6b tăng tiền sổ → báo trước và trừ thêm 5tr, vẫn 1 giao dịch gửi', r);

  /* 7. sửa sổ: đổi ví lấy tiền Vietcombank → Tiền mặt (giảm còn 4tr) → hoàn 25tr về VCB, trừ 4tr tiền mặt */
  r = await p.evaluate(() => {
    const so = wallets.find(w => w.name === 'Sổ VCB 6T'); openWalletEdit(so.id);
    document.getElementById('weBal').value = '4.000.000'; const s = document.getElementById('weSrc'); s.value = '1'; s.dispatchEvent(new Event('change', { bubbles: true }));
    const fx = document.getElementById('weSavFx').textContent; saveWalletEdit();
    const t = txs.find(x => x.id === so.depTxId);
    return { fx, vcb: wallets.find(w => w.id === 2).balance, cash: wallets.find(w => w.id === 1).balance, so: so.balance, from: t && t.fromName, amt: t && t.amount, n: txs.filter(x => /Gửi tiết kiệm: Sổ VCB 6T/.test(x.note || '')).length };
  });
  ok(/hoàn 25\.000\.000( VND)? về Vietcombank, trừ 4\.000\.000( VND)? từ Tiền mặt/.test(r.fx) && r.vcb === 100000000 && r.cash === 1000000 && r.so === 4000000 && r.from === 'Tiền mặt' && r.amt === 4000000 && r.n === 1, '7 đổi ví lấy tiền: hoàn ví cũ, trừ ví mới, giao dịch chuyển theo', r);

  /* 8. mở sửa rồi lưu không đổi gì → không cộng trừ ví nào; đổi tên vẫn giữ liên kết giao dịch */
  r = await p.evaluate(() => {
    const so = wallets.find(w => w.name === 'Sổ VCB 6T'); const b0 = wallets.map(w => w.balance).join(',');
    openWalletEdit(so.id); const fx = document.getElementById('weSavFx').textContent; document.getElementById('weName').value = 'Sổ tiền mặt'; saveWalletEdit();
    const t = txs.find(x => x.id === so.depTxId);
    return { fx, same: wallets.map(w => w.balance).join(',') === b0, to: t && t.toName, note: t && t.note };
  });
  ok(r.same && r.to === 'Sổ tiền mặt' && r.note === 'Gửi tiết kiệm: Sổ tiền mặt', '8 lưu không đổi tiền → không cộng trừ ví; đổi tên sổ, giao dịch theo tên mới', r);

  /* 9. sổ cũ chưa trừ ví nào: mặc định "không trừ"; chọn Vietcombank → trừ 30tr, ghi giao dịch ngày gửi */
  r = await p.evaluate(() => {
    const so = wallets.find(w => w.name === 'Sổ cũ'); openWalletEdit(so.id);
    const out = { def: document.getElementById('weSrc').value, fx0: document.getElementById('weSavFx').textContent };
    const s = document.getElementById('weSrc'); s.value = '2'; s.dispatchEvent(new Event('change', { bubbles: true })); out.fx = document.getElementById('weSavFx').textContent; saveWalletEdit();
    const t = txs.find(x => x.id === so.depTxId);
    return Object.assign(out, { vcb: wallets.find(w => w.id === 2).balance, date: t && t.date, dep: so.depositDate, amt: t && t.amount });
  });
  ok(r.def === '__none' && /chưa trừ tiền ví nào/.test(r.fx0) && /trừ 30\.000\.000( VND)? từ Vietcombank/.test(r.fx) && r.vcb === 70000000 && r.amt === 30000000 && r.date === r.dep, '9 sổ cũ: chọn ví lấy tiền → trừ đúng số tiền sổ, ghi theo ngày gửi', r);

  /* 9b. ví đã trừ tiền gửi bị xoá khỏi app: mở sổ rồi lưu → giữ nguyên giao dịch gửi cũ, không cộng trừ ví nào */
  r = await p.evaluate(() => {
    wallets.push({ id: 77, name: 'Ví tạm', type: 'cash', balance: 1000000 }, { id: 78, name: 'Sổ mồ côi', type: 'saving', balance: 2000000, rate: 5, termMonths: 3, depositDate: todayStr(), maturityDate: addMonths(todayStr(), 3), payTiming: 'end', maturityAction: 'renew_all', depTxId: 7701 });
    txs.unshift({ id: 7701, type: 'transfer', amount: 2000000, fromName: 'Ví tạm', toName: 'Sổ mồ côi', note: 'Gửi tiết kiệm: Sổ mồ côi', date: todayStr(), time: '09:00', savOf: 78 });
    wallets = wallets.filter(w => w.id !== 77);
    const b0 = wallets.map(w => w.balance).join(','); openWalletEdit(78);
    const out = { def: document.getElementById('weSrc').value, fx0: document.getElementById('weSavFx').textContent }; savEditFx(); out.fx = document.getElementById('weSavFx').textContent; saveWalletEdit();
    return Object.assign(out, { kept: txs.some(t => t.id === 7701), same: wallets.map(w => w.balance).join(',') === b0 });
  });
  ok(r.def === '__none' && /không còn trong app/.test(r.fx0) && /không cộng, trừ/.test(r.fx) && r.kept && r.same, '9b ví nguồn đã xoá: lưu sổ không làm mất giao dịch gửi cũ', r);
  await p.evaluate(() => { const so = wallets.find(w => w.id === 78); wallets = wallets.filter(w => w !== so); txs = txs.filter(t => t.id !== 7701); saveAll(); });

  /* 10. xem nhanh sổ: có nút Sửa sổ + Xoá sổ */
  r = await p.evaluate(() => {
    closeAppModal(); const so = wallets.find(w => w.name === 'Sổ cũ'); openWalletQuick(so.id);
    const b = [...document.querySelectorAll('#appModalBody .wq-acts button')].map(x => x.textContent);
    document.querySelector('#appModalBody .wq-del').click();
    return { b, h: document.querySelector('#appModalBody h3').textContent, opts: [...document.querySelectorAll('input[name="sdMode"]')].map(i => i.value + (i.checked ? '*' : '')), w: document.getElementById('sdWallet') && document.getElementById('sdWallet').value };
  });
  ok(r.b.some(x => /Sửa sổ/.test(x)) && r.b.some(x => /Xoá sổ/.test(x)) && !r.b.some(x => /Chuyển tiền/.test(x)), '10 xem nhanh sổ: nút Sửa sổ, Xoá sổ', r.b);
  ok(/Xoá sổ "Sổ cũ"/.test(r.h) && r.opts.join() === 'out*,undo' && r.w === '2', '10b hộp xoá sổ: 2 cách, mặc định rút về ví đã lấy tiền (VCB)', r);

  /* 11. xoá – rút tiền về ví: tiền mặt +30tr, sổ mất, có giao dịch Rút sổ */
  r = await p.evaluate(() => {
    document.getElementById('sdWallet').value = '1'; const so = wallets.find(w => w.name === 'Sổ cũ'); doSavDelete(so.id);
    const t = txs.find(x => x.note === 'Rút sổ tiết kiệm: Sổ cũ');
    return { gone: !wallets.some(w => w.name === 'Sổ cũ'), cash: wallets.find(w => w.id === 1).balance, vcb: wallets.find(w => w.id === 2).balance, tx: t && t.amount + ':' + t.toName, modal: document.getElementById('appModal').classList.contains('show') };
  });
  ok(r.gone && r.cash === 31000000 && r.vcb === 70000000 && r.tx === '30000000:Tiền mặt' && !r.modal, '11 xoá sổ – rút về ví: tiền về Tiền mặt, ghi giao dịch, đóng hộp', r);

  /* 12. xoá – nhập nhầm: hoàn tiền về ví đã trừ, bỏ giao dịch gửi */
  r = await p.evaluate(() => {
    const so = wallets.find(w => w.name === 'Sổ tiền mặt'); openSavDelete(so.id);
    const u = document.querySelector('input[name="sdMode"][value="undo"]'); u.checked = true; u.dispatchEvent(new Event('change', { bubbles: true }));
    const out = { dis: document.getElementById('sdWallet').disabled, txt: u.closest('label').textContent };
    doSavDelete(so.id);
    return Object.assign(out, { gone: !wallets.some(w => w.name === 'Sổ tiền mặt'), cash: wallets.find(w => w.id === 1).balance, dep: txs.some(x => /Gửi tiết kiệm: Sổ tiền mặt/.test(x.note || '')) });
  });
  ok(r.dis && /Hoàn 4\.000\.000( VND)? về Tiền mặt/.test(r.txt) && r.gone && r.cash === 35000000 && !r.dep, '12 xoá vì nhập nhầm: hoàn 4tr về Tiền mặt, bỏ giao dịch gửi', r);

  /* 13. xoá sổ "đã có từ trước" (chưa trừ ví) – nhập nhầm: không cộng tiền vào ví nào */
  r = await p.evaluate(() => {
    const so = wallets.find(w => w.name === 'Sổ nhà'); const tot0 = wallets.filter(w => w.type !== 'saving').reduce((s, w) => s + w.balance, 0);
    openSavDelete(so.id); const txt = document.querySelector('input[name="sdMode"][value="undo"]').closest('label').textContent;
    document.querySelector('input[name="sdMode"][value="undo"]').checked = true; doSavDelete(so.id);
    return { txt, gone: !wallets.some(w => w.name === 'Sổ nhà'), same: wallets.filter(w => w.type !== 'saving').reduce((s, w) => s + w.balance, 0) === tot0 };
  });
  ok(/chưa trừ tiền ví nào/.test(r.txt) && r.gone && r.same, '13 xoá sổ chưa trừ ví: chỉ xoá, không cộng tiền', r);

  /* 14. sổ trả lãi đầu kỳ, xoá vì nhập nhầm → hoàn cả tiền gửi và thu hồi lãi trả trước */
  r = await p.evaluate(() => {
    toggleAccForm(); selectWType('saving'); const set = (i, v) => { document.getElementById(i).value = v; };
    set('accNameInput', 'Sổ lãi trước'); set('accBalInput', '10.000.000'); set('savRate', '6'); set('savTerm', '12'); set('savPayTiming', 'start'); set('savSourceWallet', '2'); set('savPayoutWallet', '2');
    const v0 = wallets.find(w => w.id === 2).balance; saveAccount(); const v1 = wallets.find(w => w.id === 2).balance;
    const so = wallets.find(w => w.name === 'Sổ lãi trước'); openSavDelete(so.id); document.querySelector('input[name="sdMode"][value="undo"]').checked = true; doSavDelete(so.id);
    return { v0, v1, v2: wallets.find(w => w.id === 2).balance, left: txs.filter(t => /Sổ lãi trước/.test(t.note || '')).length };
  });
  ok(r.v1 < r.v0 - 9000000 && r.v1 > r.v0 - 10000000 && r.v2 === r.v0 && r.left === 0, '14 lãi trả trước: xoá vì nhập nhầm → ví về đúng số cũ, không còn giao dịch của sổ', r);

  ok(!errs.length, '15 không lỗi JS', errs);
  await ctx.close();

  /* 16. giao diện sáng (sky) + apple: chữ hộp xoá / gợi ý đủ rõ, không lỗi */
  for (const sk of ['sky', 'apple', 'dem', 'ngoc']) {
    ({ p, ctx, errs } = await page(browser, { tc_skin: sk }));
    r = await p.evaluate(() => {
      const L = c => { const m = c.match(/[\d.]+/g).map(Number); return m.slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0); };
      const bgOf = e => { while (e) { const b = getComputedStyle(e).backgroundColor; const a = /rgba/.test(b) ? +b.match(/[\d.]+/g)[3] : 1; if (a >= .9) return b; e = e.parentElement; } return 'rgb(255,255,255)'; };
      const rgb = c => c.match(/[\d.]+/g).map(Number).slice(0, 3); const cr = e => { const cs = getComputedStyle(e), op = +cs.opacity, bg = rgb(bgOf(e)), fg = rgb(cs.color).map((v, i) => v * op + bg[i] * (1 - op)); const a = L('rgb(' + fg.join(',') + ')'), b = L('rgb(' + bg.join(',') + ')'); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
      openSavDelete(4); const go = document.querySelector('.sd-go'), sm = document.querySelector('.sd-opt small');
      return { go: cr(go), sm: cr(sm) };
    });
    ok(r.go >= 4.5 && r.sm >= 4.5 && !errs.length, '16 ' + sk + ': nút Xoá sổ và chữ mô tả đủ rõ', { r, errs });
    await ctx.close();
  }

  await browser.close();
  console.log((fail ? '❌' : '✅') + ' savings121: ' + pass + ' đạt, ' + fail + ' lỗi'); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fail ? 1 : 0);
})();
