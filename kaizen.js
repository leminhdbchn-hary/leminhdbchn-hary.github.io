/* Sổ Thu Chi – kaizen (v116)
   1. Chi phí lãi vay: lãi đã trả theo tháng/năm, từng khoản, và dự báo lãi còn phải trả đến đáo hạn (màn Vay ngân hàng)
   2. Cảnh báo chi bất thường: nhóm chi tháng này cao hơn hẳn trung bình 3 tháng trước (Tổng quan) */
(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* số tiền dạng chữ đầy đủ: 828,5 triệu · 2,59 tỷ */
const kw=v=>{v=Math.round(+v||0);if(v>=1e9)return (Math.round(v/1e7)/100).toString().replace('.',',')+' tỷ';if(v>=1e6)return (Math.round(v/1e5)/10).toString().replace('.',',')+' triệu';return fmtShort(v);};
const kf=v=>{v=+v||0;if(v>=1e9)return (Math.round(v/1e8)/10).toString().replace('.',',')+' tỷ';if(v>=1e6)return (Math.round(v/1e5)/10).toString().replace('.',',')+'tr';if(v>=1000)return Math.round(v/1000)+'k';return String(v);};
function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function lsSet(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function ymAdd(ymStr,d){const y=+ymStr.slice(0,4),m=+ymStr.slice(5,7)-1+d;const dt=new Date(y,m,1);return dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0');}

/* =====================================================================
   1. CHI PHÍ LÃI VAY
   ===================================================================== */
/* Mọi khoản lãi đã trả: lịch sử trả nợ của từng khoản vay + giao dịch "Trả lãi vay" tự ghi tay (không gắn khoản vay) */
function interestPaidList(){
  const out=[];
  (typeof loans!=='undefined'?loans:[]).forEach(l=>(l.history||[]).forEach(h=>{if(h.interest>0&&h.date)out.push({date:h.date,amount:h.interest,loanId:l.id,name:l.name});}));
  (typeof txs!=='undefined'?txs:[]).forEach(t=>{if(t&&t.type==='chi'&&t.item==='Trả lãi vay'&&!t.loanHistId&&!t.loanId&&t.date)out.push({date:t.date,amount:t.amount||0,loanId:null,name:t.note||'Trả lãi vay'});});
  return out;
}
window.interestPaidList=interestPaidList;
/* Lãi còn phải trả đến đáo hạn (ước tính theo dư nợ và lãi suất hiện tại) */
function loanRemainInterest(l){
  try{if(l.status==='closed'||!l.termMonths)return 0;const sch=loanSchedule(l);let s=0;for(let j=l.iPaid||0;j<sch.length;j++)s+=loanPeriodInterest(l,j).amount||0;return s;}catch(e){return 0;}
}
window.loanCostData=function(){
  const today=todayStr(),cur=today.slice(0,7),yr=today.slice(0,4),list=interestPaidList();
  const months=[];for(let i=11;i>=0;i--){const m=ymAdd(cur,-i);months.push({ym:m,v:0});}
  const byM={};months.forEach(m=>byM[m.ym]=m);
  let month=0,year=0,all=0;
  list.forEach(x=>{const m=x.date.slice(0,7);all+=x.amount;if(m===cur)month+=x.amount;if(x.date.slice(0,4)===yr)year+=x.amount;if(byM[m])byM[m].v+=x.amount;});
  const per=(typeof loans!=='undefined'?loans:[]).map(l=>{const paid=list.filter(x=>x.loanId===l.id).reduce((s,x)=>s+x.amount,0);const remain=loanRemainInterest(l);
    let mat='';try{mat=l.termMonths?loanMaturity(l):'';}catch(e){}return {id:l.id,name:l.name,paid,remain,total:paid+remain,closed:l.status==='closed',mat};}).filter(x=>x.paid>0||x.remain>0);
  const manual=list.filter(x=>!x.loanId).reduce((s,x)=>s+x.amount,0);
  return {month,year,all,months,per,manual,remain:per.reduce((s,x)=>s+x.remain,0),yr};
};
/* Thẻ mặc định thu gọn (2 số chính); bấm "Xem chi tiết" mới hiện bảng số, biểu đồ, từng khoản. Trạng thái giữ khi vẽ lại */
let lcOpen=false;
window.toggleLoanCost=function(){lcOpen=!lcOpen;renderLoanCost();};
function renderLoanCost(){
  const scr=$('screen-loans');if(!scr)return;
  let box=$('loanCost');
  if(!box){const ref=scr.querySelector('.loan-summary');if(!ref)return;box=document.createElement('div');box.id='loanCost';box.className='loan-cost';const after=$('loanNotify')||ref;after.parentNode.insertBefore(box,after.nextSibling);}
  const d=loanCostData();
  if(!d.all&&!d.remain){box.style.display='none';return;}
  box.style.display='';
  const mx=Math.max(1,...d.months.map(m=>m.v));
  const bars=d.months.map(m=>'<div class="lc-bar" title="Tháng '+(+m.ym.slice(5))+'/'+m.ym.slice(0,4)+': '+fmtShort(m.v)+' VND"><i style="height:'+(m.v?Math.max(4,Math.round(m.v/mx*100)):0)+'%"></i><span>'+(+m.ym.slice(5))+'</span></div>').join('');
  /* v122: ghi rõ từng con số (người dùng nhầm "còn ~1,9 tỷ" là dư nợ): lãi đã trả / lãi còn phải trả đến ngày đáo hạn, còn bao lâu, TB mỗi tháng */
  const rows=d.per.map(x=>{let more='';
    if(x.remain){const mo=x.mat?Math.max(1,Math.round(daysBetween(todayStr(),x.mat)/30.44)):0;
      more='<small>Lãi còn phải trả'+(x.mat?' đến '+dmy(x.mat)+' (còn '+(mo>=12?Math.floor(mo/12)+' năm'+(mo%12?' '+mo%12+' tháng':''):mo+' tháng')+')':'')+': khoảng <b>'+kw(x.remain)+'</b>'+(mo?' · TB '+kw(x.remain/mo)+'/tháng':'')+'</small>';}
    return '<div class="lc-row lc2"><span class="n">'+esc(x.name)+(x.closed?' <small>(đã tất toán)</small>':'')+'</span><span class="v">Lãi đã trả <b>'+kw(x.paid)+'</b>'+more+'</span></div>';}).join('');
  box.innerHTML='<div class="lc-head"><span>📊 Chi phí lãi vay</span><button type="button" class="lc-tog" aria-expanded="'+lcOpen+'" aria-controls="lcMore" onclick="toggleLoanCost()">'+(lcOpen?'Thu gọn ▴':'Xem chi tiết ▾')+'</button></div>'+
    (lcOpen?'':'<div class="lc-mini"><div>Lãi đã trả tháng này: <b>'+fmtShort(d.month)+'</b></div>'+(d.remain?'<div>Lãi còn phải trả đến đáo hạn: khoảng <b>'+kw(d.remain)+'</b></div>':'')+'</div>')+
    '<div class="lc-more" id="lcMore"'+(lcOpen?'':' hidden')+'>'+
    '<div class="lc-grid"><div><span>Tháng này đã trả</span><b>'+fmtShort(d.month)+'</b></div><div><span>Năm '+d.yr+' đã trả</span><b>'+fmtShort(d.year)+'</b></div>'+
    '<div class="lc-wide"><span>Tổng lãi còn phải trả từ nay đến đáo hạn (mọi khoản, dự báo)</span><b class="lc-red">'+fmtShort(d.remain)+' VND</b></div></div>'+
    '<div class="lc-chart" aria-label="Lãi đã trả 12 tháng gần nhất">'+bars+'</div><div class="lc-cap">Lãi đã trả 12 tháng gần nhất</div>'+
    (rows?'<div class="lc-rows">'+rows+'</div>':'')+
    (d.manual?'<div class="loan-hint" style="margin:6px 0 0">Gồm '+fmtShort(d.manual)+' VND bạn tự ghi "Trả lãi vay" ở màn Thêm.</div>':'')+
    '<div class="loan-hint" style="margin:6px 0 0">Đây là tiền LÃI dự kiến (không phải dư nợ), tính theo dư nợ giảm dần nếu trả đúng lịch và giữ lãi suất hiện tại; trả bớt gốc hoặc đổi lãi suất thì số này tự tính lại.</div></div>';
}
window.renderLoanCost=renderLoanCost;
const _rl=window.renderLoans;
if(typeof _rl==='function')window.renderLoans=function(){const r=_rl.apply(this,arguments);try{renderLoanCost();}catch(e){console.error(e);}return r;};

/* =====================================================================
   2. CẢNH BÁO CHI BẤT THƯỜNG
   Nhóm chi tháng này ≥ 1,3 lần trung bình 3 tháng trước và cao hơn ít nhất 300.000 đ
   (cần ít nhất 2 tháng trước có ghi chép; không tính trả nợ vay, khoản "không tính thu chi")
   ===================================================================== */
const DK='tc_anom_dismiss';
function anomDismissed(){try{return JSON.parse(lsGet(DK)||'{}')||{};}catch(e){return {};}}
window.spendAnomalies=function(){
  const today=todayStr(),cur=today.slice(0,7),prev=[ymAdd(cur,-1),ymAdd(cur,-2),ymAdd(cur,-3)];
  const sums={};const active=new Set();
  (typeof txs!=='undefined'?txs:[]).forEach(t=>{
    if(!t||t.type!=='chi'||!t.date||t.loanId||t.debtId)return;
    let cf=true;try{cf=isCashFlow(t);}catch(e){}if(!cf)return;
    const m=t.date.slice(0,7);if(m!==cur&&!prev.includes(m))return;
    if(m!==cur)active.add(m);
    const g=t.group||'Khác';(sums[g]=sums[g]||{})[m]=(sums[g][m]||0)+(t.amount||0);
  });
  const n=prev.filter(m=>active.has(m)).length;if(n<2)return [];
  const dis=anomDismissed()[cur]||[];
  const out=[];
  Object.keys(sums).forEach(g=>{
    const c=sums[g][cur]||0;if(!c)return;
    const avg=prev.filter(m=>active.has(m)).reduce((s,m)=>s+(sums[g][m]||0),0)/n;
    if(avg<=0)return;
    if(c>=avg*1.3&&c-avg>=300000&&!dis.includes(g))out.push({g,cur:c,avg:Math.round(avg),ratio:c/avg,over:c-avg});
  });
  return out.sort((a,b)=>b.over-a.over).slice(0,3);
};
window.dismissAnom=function(g){
  const cur=todayStr().slice(0,7),d=anomDismissed();Object.keys(d).forEach(k=>{if(k!==cur)delete d[k];});
  (d[cur]=d[cur]||[]).push(g);lsSet(DK,JSON.stringify(d));renderAnom();
};
function renderAnom(){
  const home=$('screen-home');if(!home)return;
  let el=$('anomCard');
  if(!el){const ref=$('topSpendTitle');if(!ref)return;el=document.createElement('div');el.id='anomCard';el.className='anom-card';ref.parentNode.insertBefore(el,ref);}
  const a=spendAnomalies();
  if(!a.length){el.style.display='none';el.innerHTML='';return;}
  const pct=r=>Math.round((r-1)*100);
  el.innerHTML='<div class="an-title">⚠ Chi tiêu tăng bất thường tháng này</div>'+a.map(x=>
    '<div class="an-row"><span class="an-txt" onclick="showScreen(\'report\')"><b>'+esc(x.g)+'</b>: đã chi '+kf(x.cur)+' — cao hơn '+pct(x.ratio)+'% so với trung bình 3 tháng trước ('+kf(x.avg)+')</span>'+
    '<button type="button" class="an-ok" data-g="'+esc(x.g)+'" onclick="dismissAnom(this.dataset.g)">Đã biết</button></div>').join('');
  el.style.display='block';
}
window.renderAnom=renderAnom;
const _rh=window.renderHome;
if(typeof _rh==='function')window.renderHome=function(){const r=_rh.apply(this,arguments);try{renderAnom();}catch(e){console.error(e);}return r;};
setTimeout(()=>{try{renderAnom();}catch(e){}},0);
})();
