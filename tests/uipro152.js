/* v152: soi theo UI UX Pro Max – mọi chữ ở mọi màn hình và hộp thoại đạt tương phản 4,5:1 (chữ lớn 3:1) ở cả 7 giao diện; nút Lưu luôn thấy trong hộp dài; hộp sao lưu; nhãn biểu mẫu.
   Chạy: node tests/uipro152.js [giao diện ...] */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/index.html';
const SKINS = process.argv.slice(2).length ? process.argv.slice(2) : ['gold', 'sky', 'red', 'mono', 'apple', 'dem', 'ngoc'];
const D=k=>{const x=new Date();x.setDate(x.getDate()+k);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const J=JSON.stringify;
const seed=sk=>{
 const txs=[];let id=1000;
 const add=(k,type,amount,group,item,w,note,time)=>txs.push({id:id++,type,amount,group,item,walletId:w,note:note||'',date:D(k),time:time||'12:00'});
 for(let m=0;m<6;m++){const b=-30*m;
  add(b,'thu',28000000,'Lương','Lương',2,'Lương tháng','09:00');
  add(b-1,'chi',65000,'Ăn uống','Ăn trưa',1,'Cơm văn phòng');add(b-1,'chi',35000,'Ăn uống','Cafe',1,'Cafe sáng','08:10');
  add(b-2,'chi',850000+m*40000,'Ăn uống','Đi chợ/Siêu thị',2,'WinMart','18:30');add(b-3,'chi',300000,'Đi lại','Xăng xe',3,'Đổ xăng');
  add(b-5,'chi',5000000,'Nhà cửa','Thuê nhà',2);add(b-8,'chi',1250000,'Mua sắm','Quần áo',3,'Áo khoác mùa đông');add(b-10,'chi',420000,'Sức khoẻ','Thuốc',1);}
 add(0,'chi',55000,'Ăn uống','Ăn trưa',1,'Bún chả','12:05');add(0,'chi',120000,'Đi lại','Taxi/Grab',2,'Grab đi họp','14:20');
 txs.push({id:2001,type:'transfer',amount:1000000,fromName:'Vietcombank',toName:'Tiền mặt',date:D(-1),time:'10:00'});
 txs.push({id:2002,type:'family',amount:500000,dir:'out',person:'Vợ',walletId:1,date:D(-5),repay:true,dueDate:D(3)});
 return {tc_skin:sk,tc_cloud_gate_skip:'1',tc_onboarded:'1',tc_swipe_hint:'1',tc_last_backup:String(Date.now()),
 tc_wallets:J([{id:1,name:'Tiền mặt',type:'cash',balance:3250000},{id:2,name:'Vietcombank',type:'bank',balance:42680000,bankCode:'VCB'},{id:3,name:'Thẻ Techcombank',type:'credit',balance:-4500000,limit:30000000,stmtDay:20,dueDay:5,bankCode:'TCB'},{id:5,name:'MoMo',type:'ewallet',balance:780000},{id:4,name:'Sổ tiết kiệm VCB',type:'saving',balance:50000000,rate:5.2,termMonths:6,depositDate:D(-175),maturityDate:D(5),payTiming:'end',maturityAction:'renew_all'}]),
 tc_txs:J(txs),
 tc_debts:J([{id:501,dir:'out',person:'Nam',amount:2000000,date:D(-12),dueDate:D(5),status:'pending'},{id:502,dir:'in',person:'Tuấn',amount:500000,date:D(-13),dueDate:D(-1),status:'pending'},{id:503,dir:'out',person:'Hoa',amount:300000,date:D(-20),status:'done'}]),
 tc_loans:J([{v:2,id:601,type:'consumer',name:'Vay mua xe',principal:320000000,paidBefore:0,balance:320000000,startDate:D(-60),termMonths:48,rate:9.5,interestDay:15,iPaid:1,status:'active',history:[]},{v:2,id:602,type:'overdraft',name:'Thấu chi',principal:50000000,paidBefore:0,balance:50000000,startDate:D(-20),termMonths:12,rate:12,interestDay:25,iPaid:0,status:'active',history:[]}]),
 tc_budgets:J({'Ăn uống':4000000,'Mua sắm':1000000,'Đi lại':1500000}),tc_goals:J([{id:1,name:'Du lịch Đà Lạt',target:10000000,saved:4200000,emoji:'✈️'}]),
 tc_recurring:J([{id:1,name:'Tiền nhà',type:'chi',amount:5000000,day:10,group:'Nhà cửa',item:'Thuê nhà',walletId:2},{id:2,name:'Internet',type:'chi',amount:250000,day:1,group:'Nhà cửa',item:'Internet',walletId:2}]),
 tc_templates:J([{id:1,name:'Cafe 30k',type:'chi',group:'Ăn uống',item:'Cafe',amount:30000,walletId:'1'}])}};
const S=n=>[n,`showScreen('${n}')`,'#screen-'+n];
const M=(n,js)=>[n,js,'modal'];
const states=[...['home','accounts','add','history','report','budget','recurring','family','debts','loans','more','goals','year','cats'].map(S),
 ['home-hết',`showScreen('home');document.querySelectorAll('.rc-more').forEach(b=>b.click())`,'#screen-home'],
 ['accounts-form',`showScreen('accounts');toggleAccForm()`,'#screen-accounts'],['recurring-form',`showScreen('recurring');toggleRecurForm()`,'#screen-recurring'],
 ['debts-form',`showScreen('debts');toggleDebtForm()`,'#screen-debts'],['loans-form',`showScreen('loans');toggleLoanForm(true)`,'#screen-loans'],
 ['loans-chi tiết',`showScreen('loans');toggleLoanMore(601);document.querySelector('.lc-tog')&&document.querySelector('.lc-tog').click()`,'#screen-loans'],
 ['budget-sửa',`showScreen('budget');document.querySelector('[onclick*="toggleBudEdit"]').click()`,'#screen-budget'],
 ['report-chi tiết',`showScreen('report');toggleRepDetail('chi')`,'#screen-report'],
 ['edit',`openEditTx(1001)`,'#screen-add'],
 M('hạng mục',`showScreen('add');openCatSheet()`),M('sửa ví',`openWalletEdit(2)`),M('sửa sổ TK',`openWalletEdit(4)`),M('xoá sổ',`openSavDelete(4)`),M('trả thẻ',`openCreditPay(3)`),M('giá trị ròng',`openNetWorthInfo()`),M('chi tiết tài sản',`openAssetDetail()`),
 M('trả một phần',`openDebtPart(501)`),M('sửa nợ',`openDebtEdit(501)`),['sửa vay',`showScreen('loans');openEditLoan(601)`,'#screen-loans'],M('trả nợ vay',`openLoanDuePay(601)`),
 M('hồ sơ',`openProfileSheet()`),M('sao lưu',`openBackups()`),M('thêm nhóm',`openCatGroupAdd()`),M('thêm mục',`openCatItemAdd('Ăn uống')`),M('menu mục',`openCatItemMenu('chi','Ăn uống','Cafe')`),M('mục tiêu',`openGoalEdit(1)`),M('chia tiền',`openSplitBill()`),
 M('nhắc hạn',`openDueNotify()`),M('xem nhanh ví',`(window.openWalletQuick||window.openWalletPeek||window.walletQuick)(2)`),M('xác nhận',`window.__proOn=1;showScreen('home');window.alert('Đã lưu giao dịch');`)];
async function open(b,sk,base,vp={width:390,height:844},dsf=1,extra={}){const c=await b.newContext({viewport:vp,hasTouch:vp.width<800,isMobile:vp.width<800,deviceScaleFactor:dsf,...extra});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('dialog',d=>d.dismiss());
 await p.addInitScript(s=>{if(sessionStorage.getItem('s'))return;sessionStorage.setItem('s','1');localStorage.clear();Object.entries(s).forEach(([a,v])=>localStorage.setItem(a,v));},seed(sk));
 await p.goto(base);await p.waitForTimeout(1500);return p;}
async function go(p,js){return p.evaluate(async js=>{try{closeAppModal()}catch(e){}try{closeWalletEdit()}catch(e){}try{closeProfileSheet()}catch(e){}document.querySelectorAll('#catSheet').forEach(x=>x.classList.remove('show'));(document.getElementById('appDlgOk')||{click(){}}).click();window.__proOn=0;
  let er='';try{(0,eval)(js)}catch(e){er=e.message}await new Promise(r=>setTimeout(r,420));scrollTo(0,0);return er},js);}
const probe=([root,skin])=>{
 const vis=e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height)return false;const c=getComputedStyle(e);return c.visibility!=='hidden'&&+c.opacity>.3};
 let R=root==='modal'?[...document.querySelectorAll('#appModal.show,#walletEditModal.show,#walletEditModal[style*="flex"],#walletEditModal[style*="block"],#catSheet.show,#profileView.show,#appDlg.show')].filter(vis)[0]:document.querySelector(root);
 if(!R||!vis(R))return {none:1};
 const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};const L=o=>.2126*f(o.r)+.7152*f(o.g)+.0722*f(o.b);
 const P=c=>{const m=c.match(/[\d.]+/g).map(Number);return{r:m[0],g:m[1],b:m[2],a:m.length>3?m[3]:1}};const B=(t,b)=>({r:t.r*t.a+b.r*(1-t.a),g:t.g*t.a+b.g*(1-t.a),b:t.b*t.a+b.b*(1-t.a),a:1});
 const bgs=el=>{const lay=[];let e=el;while(e){const c=getComputedStyle(e);if(/url\(/.test(c.backgroundImage)&&!/gradient/.test(c.backgroundImage))return null;let s=[];if(/gradient/.test(c.backgroundImage)){const gi=c.backgroundImage,k=gi.indexOf('linear-gradient');s=(gi.slice(k<0?0:k).match(/rgba?\([^)]*\)/g)||[]).map(P);if(k<0&&!s.every(x=>x.a>=.99))s=[];}const b=P(c.backgroundColor);
   if(s.length){lay.push(s);if(s.every(x=>x.a>=.99))break;}if(b.a>0){lay.push([b]);if(b.a>=.99)break;}e=e.parentElement}
   let base=[{r:skin==='x'?0:255,g:255,b:255,a:1}];for(let i=lay.length-1;i>=0;i--){const n=[];for(const t of lay[i])for(const b of base)n.push(B(t,b));base=n.slice(0,24)}return base};
 const ct=[],tap=[],small={},name=[],lab=[];let nt=0;
 const sel=e=>{let s=e.tagName.toLowerCase();if(e.id)s+='#'+e.id;if(e.className&&typeof e.className==='string')s+='.'+e.className.trim().split(/\s+/).slice(0,2).join('.');const p=e.parentElement;if(!e.className&&!e.id&&p)s=(p.id?'#'+p.id:'.'+String(p.className).split(' ')[0])+'>'+s;return s};
 R.querySelectorAll('*').forEach(e=>{if(!vis(e)||e.closest('svg'))return;const t=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.nodeValue.trim()).join('').trim();const c=getComputedStyle(e);
  if(/[\p{L}\d]/u.test(t)){nt++;const fs=parseFloat(c.fontSize);if(fs<11)small[sel(e)]=[fs,t.slice(0,24)];
   const b=bgs(e);if(b){const fg=P(c.color);const r=Math.min(...b.map(x=>{const a=L(fg.a<1?B(fg,x):fg),d=L(x);return(Math.max(a,d)+.05)/(Math.min(a,d)+.05)}));const need=fs>=24||(fs>=18.66&&+c.fontWeight>=700)?3:4.5;if(r<need&&!e.disabled)ct.push([sel(e),t.slice(0,26),+r.toFixed(2),c.color,fs])}}
  const act=e.matches('button,a[href],input:not([type=hidden]),select,textarea,summary,[onclick],[role=button]');if(act){const r=e.getBoundingClientRect();
   if(!e.matches('input[type=checkbox],input[type=radio],input[type=file]')&&(r.height<36||r.width<32))tap.push([sel(e),(e.innerText||e.getAttribute('aria-label')||'').trim().slice(0,20),Math.round(r.width)+'x'+Math.round(r.height)]);
   if(e.matches('button,a,[onclick],[role=button]')&&!/[\p{L}\d]/u.test(e.innerText||'')&&!e.getAttribute('aria-label')&&!e.title&&!e.querySelector('input,select'))name.push([sel(e),(e.innerText||'').slice(0,8),(e.getAttribute('onclick')||'').slice(0,40)]);
   if(e.matches('input:not([type=hidden]),select,textarea')&&!(e.labels&&e.labels.length)&&!e.getAttribute('aria-label')&&!e.title&&!e.getAttribute('aria-labelledby'))lab.push([sel(e),e.placeholder||''])}});
 const wide=[...R.querySelectorAll('*')].filter(e=>vis(e)&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflowX==='hidden'&&getComputedStyle(e).textOverflow==='ellipsis').map(e=>[sel(e),e.innerText.slice(0,40)]);
 return{nt,ct,tap,small,name,lab,wide,ov:document.documentElement.scrollWidth-innerWidth}};
let pass = 0; const fails = []; const ok = (c, t, x) => { if (c) pass++; else fails.push(t + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
(async () => {
  const b = await chromium.launch(); const q = [...SKINS];
  const one = async sk => { const p = await open(b, sk, BASE); let bad = [], none = [], n = 0;
    for (const [name, js, root] of states) { const er = await go(p, js); let r = await p.evaluate(probe, [root, sk]); if (r.none) { await p.waitForTimeout(700); r = await p.evaluate(probe, [root, sk]); } if (r.none || er) none.push(name + ' ' + er); else { n += r.nt; r.ct.forEach(x => bad.push(name + ' › ' + x[0] + ' "' + x[1] + '" ' + x[2])); if (r.ov > 1) bad.push(name + ' tràn ngang'); } }
    ok(!none.length, sk + ' mở được mọi màn', none); ok(n > 1800 && !bad.length, sk + ' chữ đủ rõ (' + n + ' chỗ)', [...new Set(bad)].slice(0, 12));
    if (sk === 'gold') {
      await go(p, 'openGoalEdit(1)'); const s = await p.evaluate(() => { const r = document.querySelector('#appModal .edit-modal-save').getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { b: r.bottom, h: innerHeight, hit: !!e && e.matches('.edit-modal-save') }; }); ok(s.hit && s.b <= s.h, 'nút Lưu luôn thấy khi hộp thoại dài', s);
      await go(p, 'openBackups()'); const k = await p.evaluate(() => [...document.querySelectorAll('.bk-act button')].map(e => e.getBoundingClientRect().height)); ok(k.length >= 2 && k.every(h => h >= 40), 'hộp sao lưu: nút dễ bấm', k);
      const l = await p.evaluate(() => ['recName', 'recAmount', 'recGroup', 'recWallet', 'recDay', 'debtPerson', 'debtAmount', 'debtNote'].filter(i => !document.getElementById(i).labels.length)); ok(!l.length, 'biểu mẫu có nhãn', l);
    }
    ok(!p.errs.length, sk + ' không lỗi JS', p.errs); await p.context().close(); };
  await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) await one(q.shift()); }));
  console.log((fails.length ? fails.map(f => '✘ ' + f).join('\n') + '\n' : '') + '✔ Đạt: ' + pass + '   ✘ Lỗi: ' + fails.length); await b.close(); process.exit(fails.length ? 1 : 0);
})();
