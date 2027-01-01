/* v151: báo cáo so cùng số ngày, màn Sửa giao dịch gọn, Tổng quan 5 giao dịch mới nhất, nhãn và nút dễ đọc dễ bấm */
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
  const pr = (today, per, ref) => p.evaluate(([t, per, ref]) => { const o = window.todayStr, sp = reportPeriod, sr = reportRef; window.todayStr = () => t; reportPeriod = per; reportRef = new Date(ref + 'T12:00:00'); const r = prevRange(); window.todayStr = o; reportPeriod = sp; reportRef = sr; const f = d => d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(); return f(r.start) + '-' + f(r.end) + (r.part ? '*' : ''); }, [today, per, ref]);
  const R = [await pr('2027-01-10', 'month', '2027-01-10'), await pr('2027-01-31', 'month', '2027-01-31'), await pr('2027-01-10', 'month', '2026-12-05'), await pr('2027-03-30', 'month', '2027-03-30'), await pr('2027-01-06', 'week', '2027-01-06'), await pr('2028-02-29', 'year', '2028-02-29'), await pr('2027-01-10', 'day', '2027-01-10')];
  ok(R.join(' ') === '1/12/2026-10/12/2026* 1/12/2026-31/12/2026 1/11/2026-30/11/2026 1/2/2027-28/2/2027 28/12/2026-30/12/2026* 1/1/2027-28/2/2027* 9/1/2027-9/1/2027', '1 kỳ đang chạy so cùng số ngày, kỳ đã xong so cả kỳ', R);
  await go('home');
  const h = await p.evaluate(() => { const n = () => document.querySelectorAll('#recentList .tx-item').length, x = n(), ids = [...document.querySelectorAll('#recentList .tx-item .tx-amt')].length; const b = document.querySelector('#recentList .load-more'), t = b.textContent; b.click(); const y = n(); setHomeRange('week'); return { x, ids, t, y, z: n(), all: txs.length }; });
  ok(h.x === 5 && h.z === 5 && h.y === 40 && h.t.includes(h.all), '3a Tổng quan 5 giao dịch mới nhất, bấm Xem tất cả thì mở thêm', h);
  const few = await p.evaluate(() => { const o = txs.splice(3); setHomeRange('week'); const r = [document.querySelectorAll('#recentList .tx-item').length, !!document.querySelector('#recentList .load-more')]; txs.push(...o); setHomeRange('week'); return r; });
  ok(few.join() === '3,false', '3b ít hơn 5 giao dịch thì không hiện nút thừa', few);
  const vis = () => p.evaluate(() => ['saveTxBtn', 'cancelEditBtn', 'saveNextBtn', 'addTools'].map(i => +!!document.getElementById(i).getClientRects().length).join(''));
  await go('add'); const v0 = await vis(); await go('history'); await p.click('#historyList .tx-item'); await p.waitForTimeout(400); const v1 = await vis();
  const row = await p.evaluate(() => document.getElementById('saveTxBtn').getBoundingClientRect().top === document.getElementById('cancelEditBtn').getBoundingClientRect().top);
  await p.click('#cancelEditBtn'); await p.waitForTimeout(300); await go('add'); const v2 = await vis();
  ok(v0 === '1011' && v1 === '1100' && row && v2 === '1011', '2 sửa giao dịch chỉ còn Cập nhật và Huỷ cùng hàng; thêm mới đủ nút', [v0, v1, row, v2]);
  const small = {}; for (const [s, q] of [['recurring', '.rc2-x'], ['cats', '.cm-item,.cm-acts button']]) { await go(s); small[s] = await p.evaluate(q => [...document.querySelectorAll(q)].map(e => e.getBoundingClientRect()).filter(r => r.height < 40).length + '/' + document.querySelectorAll(q).length, q); }
  ok(/^0\/[1-9]/.test(small.recurring) && /^0\/[1-9]/.test(small.cats), '4a nút ✕ định kỳ và ô hạng mục cao từ 40px', small);
  const bad4 = []; for (const k of ['gold', 'sky', 'red', 'mono', 'apple', 'dem', 'ngoc']) { await p.evaluate(k => localStorage.setItem('tc_skin', k), k); await p.reload(); await p.waitForTimeout(900); await go('debts');
    const c = await p.evaluate(() => { const e = document.querySelector('.debt-badge.pending'), s = getComputedStyle(e), L = x => { const v = x.match(/[\d.]+/g).slice(0, 3).map(n => (n /= 255) <= .03928 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }; const a = L(s.color), b = L(s.backgroundColor); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); }); if (c < 4.5) bad4.push([k, c]); }
  ok(!bad4.length, '4b nhãn hẹn trả rõ chữ ở mọi giao diện', bad4);
  ok(!errs.length, 'không lỗi JS', errs);
  console.log('✔ Đạt: ' + good + '   ✘ Lỗi: ' + bad); await b.close(); process.exit(bad ? 1 : 0);
})();
