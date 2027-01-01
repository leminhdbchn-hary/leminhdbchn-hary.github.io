/* v146: năm ý gọn giao diện (Tổng quan, Lịch sử, Báo cáo, Thêm, Ngân sách/Vay/Cho vay) */
const { chromium } = require('playwright');
const D = k => { const x = new Date(); x.setDate(x.getDate() + k); return x.toISOString().slice(0, 10); };
const day = k => new Date(D(k)).getDate();
function seed(){ const T=[]; let id=1; let r=7; const rnd=()=>(r=(r*1103515245+12345)%2147483648)/2147483648;
 const C=[['Ăn uống','Ăn trưa',60000],['Ăn uống','Cafe',45000],['Ăn uống','Đi chợ/siêu thị',400000],['Đi lại','Xăng xe',90000],['Con cái','Sữa',500000],['Trang phục','Quần áo',600000],['Sức khỏe','Thuốc men',200000]];
 for(let k=0;k>-400;k--){ const d=D(k); const n=1+Math.floor(rnd()*3); for(let i=0;i<n;i++){const c=C[Math.floor(rnd()*C.length)];T.push({id:id++,type:'chi',amount:Math.round(c[2]*(0.6+rnd())/1000)*1000,group:c[0],item:c[1],walletId:rnd()<.4?6:rnd()<.5?1:2,date:d,time:'1'+i+':20',note:''});}
  if(d.endsWith('-05'))T.push({id:id++,type:'thu',amount:45000000,group:'Lương',item:'Lương',walletId:2,date:d,time:'08:00'});
  if(d.endsWith('-02'))T.push({id:id++,type:'chi',amount:650000,group:'Dịch vụ sinh hoạt',item:'Điện',walletId:2,date:d,time:'08:00'});}
 return {tc_skin:'gold',tc_cloud_gate_skip:'1',tc_onboarded:'1',tc_swipe_hint:'1',tc_last_backup:String(Date.now()),tc_txs:JSON.stringify(T),
 tc_wallets:JSON.stringify([{id:1,name:'Tiền mặt',type:'cash',balance:2350000},{id:2,name:'Vietcombank',type:'bank',balance:68500000,bankCode:'VCB'},{id:3,name:'Techcombank',type:'bank',balance:12400000,bankCode:'TCB'},{id:4,name:'MoMo',type:'ewallet',balance:320000},{id:6,name:'Visa VPBank',type:'credit',balance:-8700000,limit:50000000,dueDay:day(2)},
  {id:7,name:'Sổ Vikki 6 tháng',type:'saving',balance:200000000,rate:6,termMonths:6,depositDate:D(-181),maturityDate:D(3),payTiming:'end',maturityAction:'renew_all'},{id:8,name:'Sổ VCB 12 tháng',type:'saving',balance:100000000,rate:4.7,termMonths:12,depositDate:D(-100),maturityDate:D(265),payTiming:'end',maturityAction:'renew_all'}]),
 tc_budgets:JSON.stringify({'Ăn uống':6000000,'Đi lại':1000000,'Trang phục':1500000}),
 tc_recurring:JSON.stringify([{id:11,type:'chi',name:'Internet',amount:220000,group:'Dịch vụ sinh hoạt',item:'Internet',walletId:2,day:day(3),lastLoggedYm:null},{id:12,type:'thu',name:'Lương',amount:45000000,group:'Lương',item:'Lương',walletId:2,day:5,lastLoggedYm:null}]),
 tc_goals:JSON.stringify([{id:1,name:'Du lịch Nhật',emoji:'✈️',target:80000000,saved:32000000,history:[]}]),
 tc_debts:JSON.stringify([{id:1,person:'Lan',amount:5000000,status:'pending',date:D(-40),dueDate:D(4)}]),
 tc_loans:JSON.stringify([{id:1,name:'Masteri A',bankName:'Vietcombank',type:'consumer',principal:2.45e9,rate:8.5,termMonths:300,startDate:D(-900),interestDay:day(3),history:[],paidBefore:0,balance:2.45e9,status:'active'},{id:2,name:'Thấu chi TCB',bankName:'Techcombank',type:'overdraft',principal:1e9,rate:5.4,termMonths:12,startDate:D(-120),interestDay:day(6),history:[],paidBefore:0,balance:1e9,status:'active'}])}; }

let good = 0, bad = 0; const ok = (c, n, x) => { if (c) { good++; console.log('  ✔ ' + n); } else { bad++; console.log('  ✘ ' + n + ' → ' + JSON.stringify(x)); } };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true }); const p = await ctx.newPage(); const errs = [];
  await ctx.route(/gstatic|googleapis/, r => r.abort()); p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(s => { if (sessionStorage.getItem('z')) return; sessionStorage.setItem('z', '1'); localStorage.clear(); Object.entries(s).forEach(([k, v]) => localStorage.setItem(k, v)); }, seed());
  await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(2000);
  const go = async s => { await p.evaluate(s => { showScreen(s); scrollTo(0, 0); }, s); await p.waitForTimeout(350); };
  const top = id => p.evaluate(i => Math.round(document.querySelector(i).getBoundingClientRect().top + scrollY), id);
  await go('home');
  const t = [await top('.balance-card'), await top('#mChi'), await top('#homeBudget'), await top('#remindCard'), await top('#homeExtra .goal-mini'), await top('#debtCard')];
  ok(t.every((v, i) => !i || v > t[i - 1]) && t[2] < 560, '1a thu chi, ngân sách ngay dưới số dư, rồi Sắp đến hạn, mục tiêu, vay nợ', t);
  const vis = () => p.evaluate(() => [...document.querySelectorAll('#remindCard .rc-day')].filter(x => x.getClientRects().length).length);
  const n0 = await vis(), all = await p.evaluate(() => document.querySelectorAll('#remindCard .rc-day').length); await p.click('.rc-more'); const n1 = await vis(); await p.evaluate(() => renderHome()); const n2 = await vis(); await p.click('.rc-more');
  ok(n0 === 1 && all > 2 && n1 === all && n2 === all && await vis() === 1, '1b Sắp đến hạn chỉ hiện ngày gần nhất, mở ra đủ, vẽ lại vẫn mở, thu lại được', [n0, all, n1, n2]);
  const od = await p.evaluate(() => { loans[0].autoPay = ''; loans[0].iPaid = Math.max(0, loanSchedule(loans[0]).filter(s => s.due < todayStr()).length - 1); renderReminders(); return { od: !!document.querySelector('#remindCard .rc-day.od:not(.rc-hide)'), n: document.querySelectorAll('#remindCard .rc-day:not(.rc-hide)').length }; });
  ok(od.od && od.n === 2, '1c có khoản quá hạn thì luôn hiện cùng ngày gần nhất', od);
  await go('history');
  const h = await p.evaluate(() => { const r = document.querySelector('#historyList .tx-item'), a = r.querySelector('.tx-amt').getBoundingClientRect(), i = r.querySelector('.tx-info').getBoundingClientRect(), R = r.getBoundingClientRect(); const S = ['hfType', 'hfMonth', 'hfGroup', 'hfWallet'].map(x => document.getElementById(x).getBoundingClientRect().top); return { h: R.height, same: a.top < i.bottom && a.left >= i.right, edge: R.right - a.right, rows: new Set(S).size, ov: document.documentElement.scrollWidth - innerWidth }; });
  ok(h.h < 66 && h.same && h.edge < 20 && h.rows === 1 && h.ov <= 0, '2a số tiền bên phải cùng hàng, sát mép; bốn ô lọc một hàng', h);
  const f = await p.evaluate(() => { const m = document.getElementById('hfMonth'); m.value = m.options[2].value; m.onchange(); const on = m.classList.contains('on'); clearHistF(); return [on, m.classList.contains('on')]; });
  ok(f[0] && !f[1], '2b ô đang lọc được tô viền, xoá lọc thì hết', f);
  await go('report');
  const r = await p.evaluate(async () => { navPeriod(-1); await new Promise(r => setTimeout(r, 300)); const c = [...document.querySelectorAll('#repDonut .donut-legend i')].map(x => getComputedStyle(x).backgroundColor); return { per: reportPeriod, act: document.querySelector('.period-tabs .active').textContent, n: c.length, u: new Set(c).size, bg: c.every(x => document.querySelector('#repDonut .donut').style.background.includes(x)) }; });
  ok(r.per === 'month' && r.act === 'Tháng' && r.n > 3 && r.u === r.n && r.bg, '3 Báo cáo mở ở Tháng, mỗi nhóm một màu, bánh khớp chú thích', r);
  await go('add');
  const a = await p.evaluate(() => { const box = e => document.querySelector(e).getBoundingClientRect(); return { bar: document.getElementById('tplBar').getClientRects().length, add: document.getElementById('tplAdd').getClientRects().length, top: box('#amountInput').top, w: box('#fxCur').width }; });
  ok(!a.bar && a.add === 1 && a.top < 300 && a.w < 80, '4a chưa có mẫu thì ẩn, ô số tiền lên cao, ô VND nhỏ', a);
  const a2 = await p.evaluate(() => { fxSet('USD', 10, 26000); const big = document.getElementById('fxCur').getBoundingClientRect().width; fxSet('VND'); txTemplates.push({ id: 1, name: 'Cafe', type: 'chi', group: 'Ăn uống', item: 'Cafe', amount: 30000 }); renderTplBar(); return { big, bar: document.getElementById('tplBar').getClientRects().length, add: document.getElementById('tplAdd').getClientRects().length }; });
  ok(a2.big > 100 && a2.bar && !a2.add, '4b đổi sang ngoại tệ thì ô đủ rộng; có mẫu thì hàng mẫu hiện lại', a2);
  await go('budget');
  const g = await p.evaluate(() => { const n = () => document.querySelectorAll('.bd-card .bd-in').length, x = n(); document.querySelector('.bd-ed').click(); const y = n(); const i = document.querySelector('.bd-card .bd-in'); i.value = '2.000.000'; i.onchange(); const z = n(), v = Object.values(budgets).includes(2000000); document.querySelector('.bd-ed[aria-expanded=true]').click(); return [x, y, z, v, n()]; });
  ok(g.join() === '0,1,1,true,0', '5a ô sửa ngân sách chỉ hiện khi bấm Sửa, lưu đúng', g);
  await go('loans');
  const l = await p.evaluate(() => { const n = () => document.querySelectorAll('.ls-undo').length, x = n(); document.querySelector('.ls-undo-tog').click(); const y = n(); document.querySelector('.ls-undo-tog').click(); return [x, y, n()]; });
  ok(l[0] === 0 && l[1] > 0 && l[2] === 0, '5b kỳ đã trả gần đây thu lại, bấm mới mở', l);
  await go('debts');
  const d = await p.evaluate(() => [...document.querySelectorAll('.debt-actions button')].map(x => { const r = x.getBoundingClientRect(); return Math.min(r.width, r.height); }));
  ok(d.length >= 2 && d.every(v => v >= 40), '5c nút Sửa, Xoá ở Cho vay đủ to', d);
  ok(!errs.length, 'không lỗi JS', errs);
  console.log('✔ Đạt: ' + good + '   ✘ Lỗi: ' + bad); await b.close(); process.exit(bad ? 1 : 0);
})();
